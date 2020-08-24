const _ = require('lodash');
const moment = require('moment');
const userService = require('./user-service');
const config = require('../config');
const logger = require('../lib/logger');
const telegram = require('../lib/telegram');
const redisClient = require('../lib/redis-client');

const esClient = require('../lib/elastic').getESClient();
const COUNT_MESSAGE_REDIS_KEY_EXPIRE_TIME = 2 * 24 * 60 * 60; // 2 days

const { ERR_MSG_REASON, TIME_FRAME_FORMAT } = require('../source/subscribe-constants');
const queueCardResult = [];
const PG_MAX_RUNNING_CONNECTION = config.CARD_MAX_CONNECTION || 10;
const NB_PROCESS_MSG = config.CARD_NB_PROCESS_MSG || 50;

let isThreadProcessDataRunning = false;
let pgNbOfRunningConnection = 0;
let funcCommitMessage;
let funcEmitErrorMessage;

async function transformResultByKTC7995(gameResult, rawMsg) {
  const { logInfo: {result, payload}, playSessionId, timeUTC, service, internal } = gameResult
  let arrCardResult = [];
  for(const playerLog of result.playerLogs) {
    const {totalBet, totalWin, playerId, displayName, pairResults, playerMoney: { tax }} = playerLog;
    const winloss = totalWin - totalBet;
    let sessionStatus = 'unknown';
    sessionStatus = winloss > 0   ? 'win'  : sessionStatus;
    sessionStatus = winloss < 0   ? 'lose' : sessionStatus;
    sessionStatus = winloss === 0 ? 'draw' : sessionStatus;

    const userInfo = await userService.getUserById(playerId);

    let betInfo = {
      betGates: []
    };

    if (!_.isEmpty(playerLog.betInfos)) {
      for (const bi of playerLog.betInfos) {
        betInfo.betGates.push({
          gateId    : bi.gate,
          betAmount : bi.moneyBet,
          winAmount : bi.moneyWin
        });
      }
    }

    arrCardResult.push({
      rawMsg,
      msg: {
        tableId: payload.id,
        sessionId: playSessionId,
        timestamp: timeUTC,
        gameNum: result.gameNum,
        serviceCategory: service,
        serviceId: internal,
        sessionStatus,
        totalBet,
        totalWin,
        winloss,
        userId: playerId,
        userBrand: userInfo.brandId || 'unknown',
        userType: userInfo.type || 'unknown',
        userDisplayName: displayName,
        startTime: result.startTime,
        endTime: result.endTime,
        result: [{
          playerResult: pairResults[0].currentResult,
          competitorResult: pairResults[0].playerResult,
          result: sessionStatus,
          competitorInfo: {
            userId : "dealer",
            userDisplayName : "DEALER"
          }
        }],
        betInfo,
        isSkipped: _ignoreCardResult(gameResult),
        tax,
        isHost: false
      },
      transformVersion  : '1.0'
    });
  }
  return arrCardResult;
}

async function transformResultByKTCG7998(gameResult, rawMsg) {
  if (!gameResult || !gameResult.logInfo || !gameResult.logInfo.result || !Array.isArray(gameResult.logInfo.result.playerLogs)) { // ignore old format.
    return [];
  }
  const { logInfo: {result, payload}, playSessionId, timeUTC, service, internal } = gameResult
  let arrCardResult = [];
  for(const playerLog of result.playerLogs) {
    const {totalBet, isHost, playerId, totalWin, displayName, playerMoney: {tax}, pairResults} = playerLog;
    const winloss = totalWin - totalBet;
    let sessionStatus = 'unknown';
    sessionStatus = winloss > 0   ? 'win'  : sessionStatus;
    sessionStatus = winloss < 0   ? 'lose' : sessionStatus;
    sessionStatus = winloss === 0 ? 'draw' : sessionStatus;

    const userInfo = await userService.getUserById(playerId);

    let pairResult = [];

    for(const pResult of pairResults) {
      const pUser = await userService.getUserById(pResult.pairWithPlayerId);
      pairResult.push({
        playerResult: pResult.currentResult,
        competitorResult: pResult.playerResult,
        result: pResult.status,
        competitorInfo: {
          userId: pResult.pairWithPlayerId,
          userBrand: pUser.brandId || 'unknown',
          userType: pUser.type || 'unknown',
          userDisplayName: pUser.displayName
        }
      })
    }

    let betInfo = {
      betGates: []
    };

    if (!_.isEmpty(playerLog.betInfos)) {
      for (const bi of playerLog.betInfos) {
        betInfo.betGates.push({
          gateId    : bi.gate,
          betAmount : bi.moneyBet,
          winAmount : bi.moneyWin
        });
      }
    }

    arrCardResult.push({
      rawMsg,
      msg: {
        tableId: payload.id,
        sessionId: playSessionId,
        timestamp: timeUTC,
        gameNum: result.gameNum || `#${playSessionId}`,
        serviceCategory: service,
        serviceId: internal,
        sessionStatus,
        totalBet,
        totalWin,
        winloss,
        userId: playerId,
        userBrand: userInfo.brandId || 'unknown',
        userType: userInfo.type || 'unknown',
        userDisplayName: displayName,
        startTime: result.startTime,
        endTime: result.endTime,
        result: pairResult,
        betInfo,
        isSkipped: _ignoreCardResult(gameResult),
        tax,
        isHost
      },
      transformVersion  : '1.0'
    });
  }
  return arrCardResult;
}

async function _collectCardResult(gameResult = {}, rawMsg) {
  const request =
    (gameResult.logInfo &&
      gameResult.logInfo.request &&
      gameResult.logInfo.request.length > 0 &&
      gameResult.logInfo.request[0]) ||
    {};
  const gameData = request.data || {};
  gameResult.userId = gameResult.userId || request.uid;

  await userService.populateBasicUser(gameResult);

  let validCardResult = {}
  if (gameResult.service === 'ktcg_7998') {
    validCardResult = await transformResultByKTCG7998(gameResult, rawMsg);
  } else if (gameResult.service === 'ktc_7995'){
    validCardResult = await transformResultByKTC7995(gameResult, rawMsg);
  }
  return validCardResult;
}

const INDEX_TIME_FRAME_FORMAT = TIME_FRAME_FORMAT.WEEK;

const INDEX_PREFIX = config.ES_PREFIX + 'card-result-';

function getIndexName(cardResult) {
  return INDEX_PREFIX + moment(cardResult.timestamp).format(INDEX_TIME_FRAME_FORMAT);
}

function buildBulkCommand(cardResult) {
  return [
    { "index" : {"_index" : getIndexName(cardResult.msg), "_id" : `${cardResult.msg.userId}-${cardResult.msg.sessionId}`, "routing" : cardResult.msg.serviceId}},
    cardResult.msg
  ]
}

/**
 * Make query database to insert/update data
 *
 * @param cardResult {Object}
 */
async function _batchUpdate(arrCardResult) {
  logger.logDebug(`Handling cardResult %j`, arrCardResult);

  try {
    let response = await esClient.bulk({
      index : '',
      type : 'log',
      body : arrCardResult.flatMap( (result) => {
          return buildBulkCommand(result);
      })
    })

    let listMessageSavedSuccess = [];
    if (response.body.errors) {
      let remainingMessageBeforeCollected = arrCardResult.length;
      let errorList = [];
      response.body.items.forEach( (item, idx) => { // item = { index : {status, error : {type, reason}}}
        let command = item.index || item.update;
        if (command && command.error) {
          if (command.error.type == 'es_rejected_execution_exception') { // over queue capacity, retry message
            arrCardResult[idx].numberRetry = arrCardResult[idx].numberRetry ? arrCardResult[idx].numberRetry++ : 1;
            queueCardResult.unshift(arrCardResult[idx]);
          } else { // other error will be push to service retry.
            funcEmitErrorMessage([arrCardResult[idx]], ERR_MSG_REASON.DATA_INVALID);
            errorList.push(command.error);
          }
        } else {
          listMessageSavedSuccess.push(arrCardResult[idx].msg);
        }
      });

      if (errorList.length > 0) {
        telegram.sendMessage(config.TELEGRAM_USER_ID, `BO Card consumer: Error bulk request ${JSON.stringify(errorList)}`);
      }
      let remainingMessageAfterCollected = arrCardResult.length;
      logger.logError('Insert result fail. Collect data to retry. Remaining message before collect [%s], after collect [%s]. Error : %j', remainingMessageBeforeCollected, remainingMessageAfterCollected, errorList);
    } else {
      logger.logDebug('Insert result success.');
      arrCardResult.forEach(fishResult=>{
        listMessageSavedSuccess.push(fishResult.msg)
      })
    }
    funcCommitMessage(arrCardResult[arrCardResult.length - 1].rawMsg);
    logger.logDebug(`Successfully handle the card result.`);
    let totalSendingMessage = {};
    listMessageSavedSuccess.forEach( (cardResult) => {
      let timeFrame = 'card-result-count-' + moment(cardResult.endTime).format('YYYY-MM-DD-HH');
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
    logger.logError(`Error when handling the card result: %s`, err);
    logger.logError(`Error data: %j`, arrCardResult);
    telegram.sendMessage(config.TELEGRAM_USER_ID, `BO Card consumer: Error bulk request ${err.message}`);

    arrCardResult.reverse();
    arrCardResult.forEach( (result) => {
      result.numberRetry = result.numberRetry ? result.numberRetry++ : 1;
      queueCardResult.unshift(result);
    })
  } finally {
    //
  }

  return true;
}


/**
 * Start a thread to process data
 */
async function _startThreadProcessData() {
  if (!isThreadProcessDataRunning) {
    logger.logDebug('Start thread process data');
    isThreadProcessDataRunning = true;

    while (
      !_.isEmpty(queueCardResult) &&
      pgNbOfRunningConnection < PG_MAX_RUNNING_CONNECTION
    ) {
      try {
        pgNbOfRunningConnection++;
        _batchUpdate(queueCardResult.splice(0, NB_PROCESS_MSG))
        .finally( () => {
          pgNbOfRunningConnection--;
          _startThreadProcessData();
        })
        logger.logInfo(`Remaining data [length=%s]`, queueCardResult.length);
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
 * Handle the card gameresult
 *
 * @param cardResult {Object} The card game result object
 */
async function processData(cardResult, rawMsg) {
  logger.logDebug(`Received new card result %j`, cardResult);
  const validCardList = await _collectCardResult(cardResult, rawMsg);
  
  validCardList.forEach(validCardData => {
    const validCardResult = validCardData.msg;
    if (validCardResult.isSkipped) {
      // funcEmitErrorMessage([validCardData], ERR_MSG_REASON.DATA_SKIPPED);
    } else {
      queueCardResult.push(validCardData);
      _startThreadProcessData();
    }
  })

  return validCardList;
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
  setTimeout(() => { _checkStatusHandler(cb); }, 0);
}

function _checkStatusHandler(cb) {
  if (_.isEmpty(queueCardResult) && pgNbOfRunningConnection === 0) {
    logger.logInfo('Card handler stopped');
    if (_.isFunction(cb)) {
      cb();
    }
  } else {
    logger.logInfo(`Remaining data [length=%s]`, queueCardResult.length);
    setTimeout(() => { _checkStatusHandler(cb); }, 2000);
  }
}

function getNbOfMessages() {
  return queueCardResult.length;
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
 * Ignore if
 *  - user type = BOT
 *
 * @param gameresult
 */
function _ignoreCardResult(gameresult) {
  const userType = gameresult.userType ? gameresult.userType.toLowerCase() : '';
  return userType === 'bot';
}
