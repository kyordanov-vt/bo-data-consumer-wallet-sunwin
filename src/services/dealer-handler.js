const _ = require('lodash');
const moment = require('moment');
const userService = require('./user-service');
const config = require('../config');
const logger = require('../lib/logger');
const telegram = require('../lib/telegram');

const esClient = require('../lib/elastic').getESClient();

const { ERR_MSG_REASON, TIME_FRAME_FORMAT } = require('../source/subscribe-constants');
const queueDealerResult = [];
const PG_MAX_RUNNING_CONNECTION = config.DEALER_MAX_CONNECTION || 10;
const NB_PROCESS_MSG = config.DEALER_NB_PROCESS_MSG || 50;

let forceProcess = false;
let threadProcessDataInterval;
let isThreadProcessDataRunning = false;
let pgNbOfRunningConnection = 0;
let funcCommitMessage;
let funcEmitErrorMessage;

function transformResultByKTC7995(gameResult) {
  const { logInfo: {result, payload}, playSessionId, timeUTC, service } = gameResult
  const {totalBet, totalWin, playerId, displayName, pairResults} = result.playerLogs[0];
  const winloss = totalWin - totalBet;
  let sessionStatus = 'unknown';
  sessionStatus = winloss > 0   ? 'win'  : sessionStatus;
  sessionStatus = winloss < 0   ? 'lose' : sessionStatus;
  sessionStatus = winloss === 0 ? 'draw' : sessionStatus;

  return {
    ticketId: payload.id,
    sessionId: playSessionId,
    timestamp: timeUTC,
    gameNum: result.gameNum,
    service,
    sessionStatus,
    totalBet,
    totalWin,
    winloss,
    userId: playerId,
    userDisplayName: displayName,
    startTime: result.startTime,
    endTime: result.endTime,
    playerResult: pairResults[0].currentResult.cards,
    pairResult: [{result: pairResults[0].playerResult.cards}],
    isSkipped: _ignoreDealerResult(gameResult),
  };
}

async function transformResultByKTCG7998(gameResult) {
  const { logInfo: {result, payload}, playSessionId, timeUTC, service } = gameResult
  const {betMoney: totalBet, winMoney: totalWin} = result.playerMoney;
  const winloss = totalWin - totalBet;
  let sessionStatus = 'unknown';
  sessionStatus = winloss > 0   ? 'win'  : sessionStatus;
  sessionStatus = winloss < 0   ? 'lose' : sessionStatus;
  sessionStatus = winloss === 0 ? 'draw' : sessionStatus;
  
  const userInfo = await userService.getUserById(payload.userId);

  const playerResult = result.dealCards.concat(result.drawCards);

  let pairResult = [] 
  result.pairResults.forEach(async pResult => {
    const {pairWithplayerId, status, playerResult} = pResult;
    const pairUser = await userService.getUserById(pairWithplayerId || payload.userId);
    const result = playerResult.match(/\{([A-Z0-9]\w)\}*/g).map(item => item.match(/([A-Z0-9]\w)/g)[0]);

    pairResult.push({
      userId: pairWithplayerId,
      userDisplayName: pairUser.displayName,
      status,
      result
    })
  });

  return {
    ticketId: payload.id,
    sessionId: playSessionId,
    timestamp: timeUTC,
    gameNum: '',
    service,
    sessionStatus,
    totalBet,
    totalWin,
    winloss,
    isHost: result.isHost,
    userId: payload.userId,
    userDisplayName: userInfo.displayName,
    startTime: result.startTime,
    endTime: result.endTime,
    userBrand: userInfo.brandId,
    userType: userInfo.type,
    playerResult,
    pairResult,
    isSkipped: _ignoreDealerResult(gameResult),
  };
}

async function _collectDealerResult(gameResult = {}, rawMsg) {
  const request =
    (gameResult.logInfo &&
      gameResult.logInfo.request &&
      gameResult.logInfo.request.length > 0 &&
      gameResult.logInfo.request[0]) ||
    {};
  const gameData = request.data || {};
  gameResult.userId = gameResult.userId || request.uid;

  await userService.populateBasicUser(gameResult);

  let validDealerResult = {}
  if(gameResult.service === 'ktcg_7998') {
    validDealerResult = await transformResultByKTCG7998(gameResult);
  }
  else {
    validDealerResult = transformResultByKTC7995(gameResult);
  }

  return {
    rawMsg,
    msg               : validDealerResult,
    transformVersion  : '1.0',
  };
}

const INDEX_TIME_FRAME_FORMAT = TIME_FRAME_FORMAT.WEEK;

const INDEX_PREFIX = 'dealer-result-';

function getIndexName(dealerResult) {
  return INDEX_PREFIX + moment(dealerResult.timestamp).format(INDEX_TIME_FRAME_FORMAT);
}

function buildBulkCommand(dealerResult) {
  return [
    { "index" : {"_index" : getIndexName(dealerResult), "_id" : dealerResult.ticket_id || dealerResult.transaction_id }},
    dealerResult
  ]
}

/**
 * Make query database to insert/update data
 *
 * @param dealerResult {Object}
 */
async function _batchUpdate(arrDealerResult) {
  logger.logDebug(`Handling dealerResult %j`, arrDealerResult);

  try {
    let response = await esClient.bulk({
      index : '',
      type : 'log',
      body : arrDealerResult.flatMap( (result) => {
          return buildBulkCommand(result.msg);
      })
    })

    if (response.body.errors) {
      let remainingMessageBeforeCollected = arrDealerResult.length;
      let errorList = [];
      response.body.items.forEach( (item, idx) => { // item = { index : {status, error : {type, reason}}}
        let command = item.index || item.update;

        if (command && command.error) {
          if (command.error.type == 'es_rejected_execution_exception') { // over queue capacity, retry message
            arrDealerResult[idx].numberRetry = arrDealerResult[idx].numberRetry ? arrDealerResult[idx].numberRetry++ : 1;
            queueDealerResult.unshift(arrDealerResult[idx]);
          } else { // other error will be push to service retry.
            funcEmitErrorMessage([arrDealerResult[idx]], ERR_MSG_REASON.DATA_INVALID);
            errorList.push(command.error);
          }
        }
      });

      if (errorList.length > 0) {
        telegram.sendMessage(config.TELEGRAM_USER_ID, `BO Dealer consumer: Error bulk request ${JSON.stringify(errorList)}`);
      }
      let remainingMessageAfterCollected = arrDealerResult.length;
      logger.logError('Insert result fail. Collect data to retry. Remaining message before collect [%s], after collect [%s]. Error : %j', remainingMessageBeforeCollected, remainingMessageAfterCollected, errorList);
    } else {
      logger.logDebug('Insert result success.');
    }
    funcCommitMessage(arrDealerResult[arrDealerResult.length - 1].rawMsg);
    logger.logDebug(`Successfully handle the dealer result.`);
  } catch (err) {
    logger.logError(`Error when handling the dealer result.`);
    logger.logError(`Error data: %j`, arrDealerResult);
    telegram.sendMessage(config.TELEGRAM_USER_ID, `BO Dealer consumer: Error bulk request ${err.message}`);

    arrDealerResult.reverse();
    arrDealerResult.forEach( (result) => {
      result.numberRetry = result.numberRetry ? result.numberRetry++ : 1;
      queueDealerResult.unshift(result);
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
      !_.isEmpty(queueDealerResult) &&
      (queueDealerResult.length >= NB_PROCESS_MSG || forceProcess) &&
      pgNbOfRunningConnection < PG_MAX_RUNNING_CONNECTION
    ) {
      try {
        pgNbOfRunningConnection++;
        _batchUpdate(queueDealerResult.splice(0, NB_PROCESS_MSG))
        .finally( () => {
          pgNbOfRunningConnection--;
          _startThreadProcessData();
        })
        logger.logInfo(`Remaining data [length=%s]`, queueDealerResult.length);
      } catch (err) {
        console.error(err);
      }
    }
    isThreadProcessDataRunning = false;
    logger.logDebug('Stop thread process data');
  }
  return true;
}

/**
 * Handle the dealer gameresult
 *
 * @param dealerResult {Object} The dealer game result object
 */
async function processData(dealerResult, rawMsg) {
  logger.logDebug(`Received new dealer result %j`, dealerResult);
  const validDealerData = await _collectDealerResult(dealerResult, rawMsg);
  const validDealerResult = validDealerData.msg;

  if (validDealerResult.isSkipped) {
    // funcEmitErrorMessage([validDealerData], ERR_MSG_REASON.DATA_SKIPPED);
  } else {
    queueDealerResult.push(validDealerData);
    _startThreadProcessData();
    _startThreadProcessDataInterval();
  }

  return validDealerResult;
}

/**
 * Periodically each 2 seconds, check status of handler
 *
 * The queue data is empty and the number of running postgres connection is 0
 *
 * @param cb
 */
function stop(cb) {
  forceProcess = true;
  _startThreadProcessData();
  setTimeout(() => { _checkStatusHandler(cb); }, 0);
}

function _checkStatusHandler(cb) {
  if (_.isEmpty(queueDealerResult) && pgNbOfRunningConnection === 0) {
    logger.logInfo('Dealer handler stopped');
    if (_.isFunction(cb)) {
      cb();
    }
  } else {
    logger.logInfo(`Remaining data [length=%s]`, queueDealerResult.length);
    setTimeout(() => { _checkStatusHandler(cb); }, 2000);
  }
}

function getNbOfMessages() {
  return queueDealerResult.length;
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
 * Start an interval after 2seconds since received the latest data (ignore previous data)
 * For each 2 seconds, force process data until the list data is empty
 */
function _startThreadProcessDataInterval() {
  if (threadProcessDataInterval) {
    clearInterval(threadProcessDataInterval);
  }

  threadProcessDataInterval = setInterval(() => {
    if (queueDealerResult.length === 0) {
      clearInterval(threadProcessDataInterval);
    } else {
      forceProcess = true;
      _startThreadProcessData();
      forceProcess = false;
    }
  }, 2000);
}

/**
 * Ignore if
 *  - user type = BOT
 *
 * @param gameresult
 */
function _ignoreDealerResult(gameresult) {
  const userType = gameresult.userType ? gameresult.userType.toLowerCase() : '';
  return userType === 'bot';
}
