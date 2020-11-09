const _ = require('lodash');
const moment = require('moment');
const telegram = require('../lib/telegram');
const esClient = require('../lib/elastic').getESClient();
const redisClient = require('../lib/redis-client');
const COUNT_MESSAGE_REDIS_KEY_EXPIRE_TIME = 2 * 24 * 60 * 60; // 2 days

const userService = require('./user-service');
const logger = require('../lib/logger');
const { ERR_MSG_REASON, TIME_FRAME_FORMAT } = require('../source/subscribe-constants');
const config = require('../config');
const NB_PROCESS_MSG = 50;
const PG_MAX_RUNNING_CONNECTION = config.RNG_MAX_CONNECTION || 10;
const queueRNGResult = [];
let isThreadProcessDataRunning = false;
let pgNbOfRunningConnection = 0;
let funcCommitMessage;
let funcEmitErrorMessage;

const CARD_CODE_ID_MAP = {
  'AH': 0,  '2H': 1,  '3H': 2,  '4H': 3,  '5H': 4,  '6H': 5,  '7H': 6,  '8H': 7,  '9H': 8,  'MH': 9,  'JH': 10, 'QH': 11, 'KH': 12,
  'AD': 13, '2D': 14, '3D': 15, '4D': 16, '5D': 17, '6D': 18, '7D': 19, '8D': 20, '9D': 21, 'MD': 22, 'JD': 23, 'QD': 24, 'KD': 25,
  'AC': 26, '2C': 27, '3C': 28, '4C': 29, '5C': 30, '6C': 31, '7C': 32, '8C': 33, '9C': 34, 'MC': 35, 'JC': 36, 'QC': 37, 'KC': 38,
  'AS': 39, '2S': 40, '3S': 41, '4S': 42, '5S': 43, '6S': 44, '7S': 45, '8S': 46, '9S': 47, 'MS': 48, 'JS': 49, 'QS': 50, 'KS': 51,
};

const INDEX_TIME_FRAME_FORMAT = TIME_FRAME_FORMAT.WEEK;

const INDEX_PREFIX = config.ES_PREFIX + 'rng-result-';

function getIndexName(timestamp) {
  return INDEX_PREFIX + moment(timestamp).format(INDEX_TIME_FRAME_FORMAT);
}

/**
 * Handle the rng gameresult
 *
 * @param gameresult {Object} The rng gameresult object
 */
async function processData(gameresult, rawMsg) {
  logger.logDebug(`Received new rngResult %j`, gameresult);
  const rngResultDataList = await _collectRNGResult(gameresult, rawMsg);

  if (!_.isEmpty(rngResultDataList)) {
    rngResultDataList.forEach( ( rngResultData) => {
      if (rngResultData.msg.isSkipped) {
        // do nothing now
      } else {
        queueRNGResult.push(rngResultData);
      }
    })
    _startThreadProcessData();
  }

  return rngResultDataList;
}

/**
 * Periodically each 2 seconds, check status of handler
 *
 * The queue data is empty and the number of running postgres connection is 0
 *
 * @param cb
 */
function stop(cb) {
  _startThreadProcessData();
  setTimeout(() => { checkStatusHandler(cb); }, 0);
}

function checkStatusHandler(cb) {
  if (_.isEmpty(queueRNGResult) && pgNbOfRunningConnection === 0) {
    logger.logInfo('RNG handler stopped');
    if (_.isFunction(cb)) {
      cb();
    }
  } else {
    logger.logInfo(`Remaining data [length=%s]`, queueRNGResult.length);
    setTimeout(() => { checkStatusHandler(cb); }, 2000);
  }
}

function getNbOfMessages() {
  return queueRNGResult.length;
}

function setCommitMessage(func) {
  funcCommitMessage = func;
}

function setEmitErrorMessage(func) {
  funcEmitErrorMessage = func;
}

module.exports = {
  processData,
  stop,
  getNbOfMessages,
  setCommitMessage,
  setEmitErrorMessage,
};

/**
 * Start a thread to process data
 */
async function _startThreadProcessData() {
  if (!isThreadProcessDataRunning) {
    logger.logDebug('Start thread process data');
    isThreadProcessDataRunning = true;

    while(!_.isEmpty(queueRNGResult) && pgNbOfRunningConnection < PG_MAX_RUNNING_CONNECTION) {
      try {
        pgNbOfRunningConnection++;
        /* run async -> not await */
        _batchUpdate(queueRNGResult.splice(0, NB_PROCESS_MSG))
        .finally (() => {
          pgNbOfRunningConnection--;
          _startThreadProcessData();
        })
        logger.logInfo(`Remaining data [length=%s]`, queueRNGResult.length);

      } catch (err) {
        logger.logError('_startThreadProcessData err: %s', err);
      }
    }

    isThreadProcessDataRunning = false;
    logger.logDebug('Stop thread process data');
  }

  return true;
}

/**
 *
 * @param {*} rngGameResult : {rawMsg, msg}
 */
function getDocumentId(rngGameResult) {
  if (rngGameResult.msg.serviceId == '3993') {
    return `${rngGameResult.msg.userId}-${rngGameResult.msg.sessionId}-${rngGameResult.msg.meta['3993'].ticketId}`;
  }
  return `${rngGameResult.msg.userId}-${rngGameResult.msg.sessionId}`;
}

/**
 * Make query database to insert/update data
 *
 * @param arrRngResult  {Array}
 */
async function _batchUpdate(arrRngResult) {
  logger.logDebug(`Handling rngResult %j`, arrRngResult);

  try {
    let response = await esClient.bulk({
      index : '',
      type : 'log',
      body : arrRngResult.flatMap( (result) => {
          return [
            { "index" : { "_index" : getIndexName(result.msg.sessionEndTime), "_id" : getDocumentId(result), "routing" : result.msg.serviceId}},
            result.msg
          ]
      })
    })
    let listMessageSavedSuccess = [];

    if (response.body.errors) {
      let remainingMessageBeforeCollected = queueRNGResult.length;
      let errorList = [];
      response.body.items.forEach( (item, idx) => { // item = { index : {status, error : {type, reason}}}
      let command = item.index || item.update;
        if (command && command.error) {
          if (command.error.type == 'es_rejected_execution_exception') { // over queue capacity, retry message
            arrRngResult[idx].numberRetry = arrRngResult[idx].numberRetry ? arrRngResult[idx].numberRetry++ : 1;
            queueRNGResult.unshift(arrRngResult[idx]);
          } else { // other error will be push to service retry.
            funcEmitErrorMessage([arrRngResult[idx]], ERR_MSG_REASON.DATA_INVALID);
            logger.logError('Index ES has error: %j', command.error);
            errorList.push(command.error);
          }
        } else {
          listMessageSavedSuccess.push(arrRngResult[idx].msg)
        }
      });
      if (errorList.length > 0) {
        telegram.sendMessage(config.TELEGRAM_USER_ID, `BO RNG consumer: Error bulk request ${JSON.stringify(errorList)}`);
      }
      let remainingMessageAfterCollected = queueRNGResult.length;
      logger.logError('Insert result fail. Collect data to retry. Remaining message before collect [%s], after collect [%s]', remainingMessageBeforeCollected, remainingMessageAfterCollected );
    } else {
      logger.logDebug('Insert result success.');
      arrRngResult.forEach(rngResult=>{
        listMessageSavedSuccess.push(rngResult.msg);
      })
    }

    funcCommitMessage(arrRngResult[arrRngResult.length - 1].rawMsg);
    logger.logDebug(`Successfully handle the rng result.`);
    let totalSendingMessage = {};
    listMessageSavedSuccess.forEach( (rngResult) => {
      let timeFrame = 'rng-result-count-' + moment(rngResult.sessionEndTime).format('YYYY-MM-DD-HH');
      if (totalSendingMessage[timeFrame]) {
        totalSendingMessage[timeFrame]++;
      } else {
        totalSendingMessage[timeFrame] = 1;
      }
    })
    Object.keys(totalSendingMessage).forEach( (timeFrame) => {
      redisClient.multi().incrby(timeFrame, totalSendingMessage[timeFrame]).expire(timeFrame, COUNT_MESSAGE_REDIS_KEY_EXPIRE_TIME).execAsync();
    })
  } catch (err) {
    logger.logError(`Error when handling the rng result: %s`, err);
    logger.logError(`Error data: %j`, arrRngResult);
    telegram.sendMessage(config.TELEGRAM_USER_ID, `BO RNG consumer: Error bulk request ${err.message}`);

    arrRngResult.reverse();
    arrRngResult.forEach( (result) => {
      result.numberRetry = result.numberRetry ? result.numberRetry++ : 1;
      queueRNGResult.unshift(result);
    })
  } finally {
    //
  }

  return true;
}

async function _collectRNGResult(gameresult, rawMsg) {
  gameresult = gameresult || {};
  gameresult.logInfo = gameresult.logInfo || {};
  gameresult.logInfo.payload = gameresult.logInfo.payload || {};
  gameresult.logInfo.result = gameresult.logInfo.result || {};
  gameresult.logInfo.result.history = gameresult.logInfo.result.history || {};

  const serviceId = gameresult.internal;
  let users = [];

  for (const playerLog of gameresult.logInfo.result.playerLogs) {
    const userId = playerLog.playerId;
    const totalBetAmount = playerLog.totalBet;
    const totalWinAmount = playerLog.totalWin;
    const totalJpWinAmount = playerLog.jackpotWinAmount || 0;
    const totalWinloss = totalWinAmount - totalBetAmount;
    const totalNormalWinAmount = totalWinAmount - totalJpWinAmount;
    let sessionStatus = 'unknown';
    sessionStatus = totalWinloss > 0   ? 'win'  : sessionStatus;
    sessionStatus = totalWinloss < 0   ? 'lose' : sessionStatus;
    sessionStatus = totalWinloss === 0 ? 'draw' : sessionStatus;

    let betInfo = {
      betStartTime      : playerLog.betStartTime,
      betEndTime        : playerLog.betEndTime,
      betGates: []
    };
    let totalJpWinIds = [];
    let totalJpWinGateIds = [];
    let metadata = {};
    let meta = {};
    let sessionRefId = "";

    if (!_.isEmpty(gameresult.logInfo.result.jackpotInfo)) {
      for (const jpInfo of gameresult.logInfo.result.jackpotInfo) {
        if (_.isArray(jpInfo.playerInfos)) {
          const plInfo = jpInfo.playerInfos.find(item => item.playerId === userId);
          if (_.isObject(plInfo) && !_.isEmpty(plInfo)) {
            totalJpWinIds.push(jpInfo.jackpotId);
            totalJpWinGateIds.push(jpInfo.gateType);
          }
        }  else if (jpInfo.userId && jpInfo.userId === userId) {
          totalJpWinIds.push(jpInfo.jackpotId);
        }
      }
    }

    if (!_.isEmpty(playerLog.betInfos)) {
      for (const bi of playerLog.betInfos) {
        betInfo.betGates.push({
          gateId    : bi.gate,
          betAmount : bi.moneyBet,
          winAmount : bi.moneyWin
        });
      }
    }

    /* metadata */
    if (serviceId === '5998') { // baucua
      metadata = {
        beginSeqJp : playerLog.beginSeqJp,
        endSeqJp   : playerLog.endSeqJp,
        jpTn       : gameresult.logInfo.result.jpTn,
      };
    } else if(serviceId === '3993') { // hilo
      const {firstCard, lastCard} = gameresult.logInfo.result.gameResultObj;
      sessionRefId = playerLog.ticketId ? playerLog.ticketId : "";
      metadata = {
        rate: playerLog.betInfos && playerLog.betInfos.length > 0 ? playerLog.betInfos[0].rate : 0,
        firstCardId: !_.isEmpty(firstCard) ? firstCard.id : '',
        lastCardId: !_.isEmpty(lastCard) ? lastCard.id : '',
        racingPoint: playerLog.racingPoint,
        claimAmount: playerLog.claimAmount
      };

      meta = {
        [serviceId] : {
          isBetting : playerLog.isBetting,
          isClosed : playerLog.isClosed,
          status : playerLog.status,
          ticketId : playerLog.ticketId,
          betLevelAmount : playerLog.betLevelAmount,
          jackpotSessionId : playerLog.jackpotSessionId
        }
      }
    } else if (serviceId === '3999') { // LLQP
      metadata = {
        payoutDynamic: gameresult.logInfo.result.payoutDynamic
      };
    }

    const userInfo = await userService.populateBasicUser({ userId });
    users.push({
      userId,
      userType          : userInfo.userType,
      userBrand         : userInfo.userBrand,
      sessionStatus,
      betInfo,
      totalBetAmount,
      totalWinAmount,
      totalWinloss,
      totalNormalWinAmount,
      totalJpWinAmount,
      totalJpWinIds,
      totalJpWinGateIds,
      metadata,
      meta,
      sessionRefId
    });
  }

  let sessionResult = {};

  if (gameresult.logInfo.result.gameResultObj) {
    sessionResult = gameresult.logInfo.result.gameResultObj;
  } else {
    if (serviceId === '5998') { // baucua
      if (_.isArray(gameresult.logInfo.result.history.symbolList)) {
        sessionResult.facesList = gameresult.logInfo.result.history.symbolList.map(symbol => symbol.code);
      }

      sessionResult.facesList = sessionResult.facesList || [];
    } else if (serviceId === '3999') { // llqp
      sessionResult.mainGates = gameresult.logInfo.result.history.mainGates;
    } else if (serviceId === '3997') { // baccarat
      const crBanker = gameresult.logInfo.result.crBanker;
      const crPlayer = gameresult.logInfo.result.crPlayer;

      sessionResult.bCodes = crBanker
                               .substring(crBanker.indexOf('[') + 1, crBanker.indexOf(']'))
                               .replace(/\s/g, '')
                               .split(',');
      sessionResult.bIds = sessionResult.bCodes.map(code => CARD_CODE_ID_MAP[code]);
      sessionResult.bScore = gameresult.logInfo.result.history.bankerScore;
      sessionResult.pCodes = crPlayer
                               .substring(crPlayer.indexOf('[') + 1, crPlayer.indexOf(']'))
                               .replace(/\s/g, '')
                               .split(',');
      sessionResult.pIds = sessionResult.pCodes.map(code => CARD_CODE_ID_MAP[code]);
      sessionResult.pScore = gameresult.logInfo.result.history.playerScore;
    } else if (serviceId === '3998' || serviceId === '3996') { // sicbo, sicbo phoenix
      if (_.isArray(gameresult.logInfo.result.gameResult)) {
        sessionResult.facesList = gameresult.logInfo.result.gameResult.map(symbo => symbo.code);
      }

      sessionResult.facesList = sessionResult.facesList || [];
      sessionResult.resultType = gameresult.logInfo.result.history.resultType;
      sessionResult.score = gameresult.logInfo.result.history.score;
    } else {
      /* do nothing */
    }
  }

  return users.map( (user) => {
    return {
      rawMsg,
      msg : {
        ...user,
        serviceCategory   : gameresult.service,
        serviceId,
        sessionId         : gameresult.playSessionId,
        gameNum           : gameresult.logInfo.result.gameNum,
        tableId           : gameresult.logInfo.payload.tableId,
        sessionStartTime  : gameresult.logInfo.result.startTime,
        sessionEndTime    : gameresult.logInfo.result.endTime,
        sessionResult,
        isSkipped: _ignoreRngResult(user),
      },
      transformVersion  : '1.0',
    }
  })
}

/**
 * Ignore if
 *  - user type = BOT
 *
 * @param user
 */
function _ignoreRngResult(user) {
  const userType = user.userType ? user.userType.toLowerCase() : '';
  return userType === 'bot';
}