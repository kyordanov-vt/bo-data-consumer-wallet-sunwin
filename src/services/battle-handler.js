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
const NB_PROCESS_MSG = config.BATTLE_NB_PROCESS_MSG || 50;
const BATTLE_MAX_RUNNING_CONNECTION = config.BATTLE_MAX_CONNECTION || 10;
const queueBattleResult = [];
let isThreadProcessDataRunning = false;
let battleNbOfRunningConnection = 0;
let funcCommitMessage;
let funcEmitErrorMessage;

const INDEX_TIME_FRAME_FORMAT = TIME_FRAME_FORMAT.WEEK;

const INDEX_PREFIX = config.ES_PREFIX + 'battle-result-';

function getIndexName(timestamp) {
  return INDEX_PREFIX + moment(timestamp).format(INDEX_TIME_FRAME_FORMAT);
}

/**
 * Handle the battle gameresult 
 *
 * @param gameresult {Object} The battle gameresult object
 */
async function processData(gameresult, rawMsg) {
  logger.logDebug(`Received new battleResult %j`, gameresult);
  const battleResultDataList = await _collectBattleResult(gameresult, rawMsg);

  if (!_.isEmpty(battleResultDataList)) {
    battleResultDataList.forEach( ( battleResultData) => {
      if (battleResultData.msg.isSkipped) {
        // do nothing now
      } else {
        queueBattleResult.push(battleResultData);
      }
    })
    _startThreadProcessData();
  }

  return battleResultDataList;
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
  if (_.isEmpty(queueBattleResult) && battleNbOfRunningConnection === 0) {
    logger.logInfo('Battle handler stopped');
    if (_.isFunction(cb)) {
      cb();
    }
  } else {
    logger.logInfo(`Remaining data [length=%s]`, queueBattleResult.length);
    setTimeout(() => { checkStatusHandler(cb); }, 2000);
  }
}

function getNbOfMessages() {
  return queueBattleResult.length;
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

    while(!_.isEmpty(queueBattleResult) && battleNbOfRunningConnection < BATTLE_MAX_RUNNING_CONNECTION) {
      try {
        battleNbOfRunningConnection++;
        /* run async -> not await */
        _batchUpdate(queueBattleResult.splice(0, NB_PROCESS_MSG))
        .finally (() => {
          battleNbOfRunningConnection--;
          _startThreadProcessData();
        })
        logger.logInfo(`Remaining data [length=%s]`, queueBattleResult.length);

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
 * @param {*} battleGameResult : {rawMsg, msg}
 */
function getDocumentId(battleGameResult) {
  return `${battleGameResult.msg.userId}-${battleGameResult.msg.sessionId}`;
}

/**
 * Make query database to insert/update data
 *
 * @param arrBattleResult  {Array}
 */
async function _batchUpdate(arrBattleResult) {
  logger.logDebug(`Handling battleResult %j`, arrBattleResult);

  try {
    let response = await esClient.bulk({
      index : '',
      type : 'log',
      body : arrBattleResult.flatMap( (result) => {
          return [
            { "index" : { "_index" : getIndexName(result.msg.sessionEndTime), "_id" : getDocumentId(result), "routing" : result.msg.serviceId}},
            result.msg
          ]
      })
    })
    let listMessageSavedSuccess = [];

    if (response.body.errors) {
      let remainingMessageBeforeCollected = queueBattleResult.length;
      let errorList = [];
      response.body.items.forEach( (item, idx) => { // item = { index : {status, error : {type, reason}}}
      let command = item.index || item.update;
        if (command && command.error) {
          if (command.error.type == 'es_rejected_execution_exception') { // over queue capacity, retry message
            arrBattleResult[idx].numberRetry = arrBattleResult[idx].numberRetry ? arrBattleResult[idx].numberRetry++ : 1;
            queueBattleResult.unshift(arrBattleResult[idx]);
          } else { // other error will be push to service retry.
            funcEmitErrorMessage([arrBattleResult[idx]], ERR_MSG_REASON.DATA_INVALID);
            logger.logError('Index ES has error: %j', command.error);
            errorList.push(command.error);
          }
        } else {
          listMessageSavedSuccess.push(arrBattleResult[idx].msg)
        }
      });
      if (errorList.length > 0) {
        telegram.sendMessage(config.TELEGRAM_USER_ID, `BO Battle consumer: Error bulk request ${JSON.stringify(errorList)}`);
      }
      let remainingMessageAfterCollected = queueBattleResult.length;
      logger.logError('Insert result fail. Collect data to retry. Remaining message before collect [%s], after collect [%s]', remainingMessageBeforeCollected, remainingMessageAfterCollected );
    } else {
      logger.logDebug('Insert result success.');
      arrBattleResult.forEach(battleResult=>{
        listMessageSavedSuccess.push(battleResult.msg);
      })
    }

    funcCommitMessage(arrBattleResult[arrBattleResult.length - 1].rawMsg);
    logger.logDebug(`Successfully handle the Battle result.`);
    let totalSendingMessage = {};
    listMessageSavedSuccess.forEach( (battleResult) => {
      let timeFrame = 'battle-result-count-' + moment(battleResult.sessionEndTime).format('YYYY-MM-DD-HH');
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
    logger.logError(`Error when handling the battleResult result: %s`, err);
    logger.logError(`Error data: %j`, arrBattleResult);
    telegram.sendMessage(config.TELEGRAM_USER_ID, `BO Battle consumer: Error bulk request ${err.message}`);

    arrBattleResult.reverse();
    arrBattleResult.forEach( (result) => {
      result.numberRetry = result.numberRetry ? result.numberRetry++ : 1;
      queueBattleResult.unshift(result);
    })
  } finally {
    //
  }

  return true;
}

async function _collectBattleResult(gameresult, rawMsg) {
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

    if (!_.isEmpty(playerLog.betInfos)) {
      for (const bi of playerLog.betInfos) {
        betInfo.betGates.push({
          gateId    : bi.gate,
          betAmount : bi.moneyBet,
          winAmount : bi.moneyWin,
          rate      : bi.rate,
          round     : bi.round
        });
      }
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
    });
  }

  let sessionResult = {};
  let actDetails = "";
  let fighterIds = [];
  if (gameresult.logInfo.result.currentResultObj) {
    sessionResult = gameresult.logInfo.result.currentResultObj;
  }

  if(gameresult.logInfo.result.details && gameresult.logInfo.result.details.acts){
    actDetails = gameresult.logInfo.result.details.acts;
  }

  if(gameresult.logInfo.result.history && gameresult.logInfo.result.history.fighterIds){
    fighterIds = gameresult.logInfo.result.history.fighterIds;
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
        actDetails,
        fighterIds,
        isSkipped: _ignoreBattleResult(user),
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
function _ignoreBattleResult(user) {
  const userType = user.userType ? user.userType.toLowerCase() : '';
  return userType === 'bot';
}