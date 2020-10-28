/**
 * Noted:
 * 
 * Cached index:
 *  - memory : docId -> timeStamp format. ex: wallet-ticket-48f4d50f-26ea-4ad0-8153-fd1e16d02f8f -> wallet-ticket-202038
 *  - redis : docId -> timeStamp format. ex: wallet-ticket-48f4d50f-26ea-4ad0-8153-fd1e16d02f8f -> wallet-ticket-202038
 */

const _ = require('lodash');
const HashMap = require('hashmap');
const moment = require('moment');
const indicesNameService = require('./indices-name-service');

const userService = require('./user-service');
const config = require('../config');
const logger = require('../lib/logger');
const telegram = require('../lib/telegram');

const esClient = require('../lib/elastic').getESClient();
const redisClient = require('../lib/redis-client');

const { ERR_MSG_REASON, TIME_FRAME_FORMAT } = require('../source/subscribe-constants');
const queueWalletResult = [];
const listDeleteCommand = [];
const MAX_RUNNING_CONNECTION = 1; // wallet need sync process -> max connection is 1.
const NB_PROCESS_MSG = config.WALLET_NB_PROCESS_MSG || 50;

const COUNT_MESSAGE_REDIS_KEY_EXPIRE_TIME = 2 * 24 * 60 * 60; // 2 days

let forceProcess = false;
let threadProcessDataInterval;
let isThreadProcessDataRunning = false;
let pgNbOfRunningConnection = 0;
let funcCommitMessage;
let funcEmitErrorMessage;

const ACTION_IGNORE_WINLOSS = ['BET'];
const ACTION_FINISH = ['WIN', 'RESERVE', 'RELEASE', 'CANCEL'];

async function _collectWalletResult(gameResult = {}, rawMsg) {
  const request =
    (gameResult.logInfo &&
      gameResult.logInfo.request &&
      gameResult.logInfo.request.length > 0 &&
      gameResult.logInfo.request[0]) ||
    {};
  const gameData = request.data || {};
  gameResult.userId = gameResult.userId || request.uid;

  if (gameData.game_id == 'ktf_1998') { // Support Prod fish 2.
    gameResult.userType = 'user';
    gameResult.userBrand = config.DEFAULT_USER_BRAND;
  } else {
    await userService.populateBasicUser(gameResult);
  }

  /*
      Special rule for wallet.
  */

  // 1. BET: set winlost = 0, gain = 0.
  if (ACTION_IGNORE_WINLOSS.includes(request.action)) {
    gameData.game_winlost = 0;
    gameData.game_gain = 0;
  }

  // 2. Replace stake by net turnover if it exist
  if (gameData.hasOwnProperty('net_turnover') && parseInt(gameData.net_turnover) > parseInt(gameData.game_stake)) {
    gameData.game_stake = gameData.net_turnover;
  }

  // 3. Reserve: show due amount in game your bet.
  if (request.action === 'RESERVE' && gameResult.logInfo && gameResult.logInfo.response && gameResult.logInfo.response.hasOwnProperty('dues_amount')){
    gameData.game_your_bet += `. Dues amount: ${gameResult.logInfo.response.dues_amount}`;
  }

  // 4. Reserve: set ticket ID = ''. TODO: remove later, hard for game now.
  if (request.action === 'RESERVE'){
    gameData.ticket_id = '';
    gameData.game_stake = 0;
    gameData.game_winlost = 0;
    gameData.game_gain = 0;
  }

  const validWalletResult = {
    service_id: gameData.game_id && gameData.game_id.split('_')[1],
    service_category: gameData.game_id && gameData.game_id.split('_')[0],
    ticket_id: gameData.game_ticket_id,
    game_round_id: gameData.game_round_id,
    transaction_id: request.transaction_id,
    ref_id: request.reference_id,
    session_timestamp: gameResult.timeUTC,
    timestamp: gameResult.timeUTC,
    user_id: request.uid,
    user_type: gameResult.userType,
    user_brand: gameResult.userBrand,
    game_your_bet: gameData.game_your_bet,
    amount: request.amount,
    game_stake: gameData.net_turnover || gameData.game_stake,
    winloss: gameData.game_winlost,
    game_gain: gameData.game_gain,
    tax: gameData.game_tax,
    action: request.action,
    action_option: request.option,
    response: gameResult.logInfo && gameResult.logInfo.response,
    game_reserve: gameData.game_reserve,
    game_detail: gameData.game_detail,
    net_turnover: gameData.net_turnover,
    current_result: gameData.current_result,
    game_ticket_status: gameData.game_ticket_status,
    is_add_on_game: gameData.is_add_on_game,
    responseStatus: gameResult.logInfo && gameResult.logInfo.status,
    isSkipped: _ignoreWalletResult(gameResult),
  };

  return {
    rawMsg,
    gameResult,
    msg               : validWalletResult,
    transformVersion  : '1.0',
  };
}

const INDEX_TIME_FRAME_FORMAT = TIME_FRAME_FORMAT.WEEK;

const INDEX_PREFIX = config.ES_PREFIX + 'wallet-ticket-';
const INDEX_FAIL_PREFIX = config.ES_PREFIX + 'wallet-fail';

indicesNameService.setMaxSizeCache(5000);

function getIndexName(timestamp) {
  return indicesNameService.buildIndexName(INDEX_PREFIX, timestamp, INDEX_TIME_FRAME_FORMAT);
}

function getFailWalletIndexName(timestamp, docId) {
  return INDEX_FAIL_PREFIX;
}


function getDocId(walletResult) {
  return walletResult.ticket_id || walletResult.transaction_id;
}

function isSuccessWalletResult(walletResult) {
  return walletResult.responseStatus == 'success';
}

function clearCachedIndexName(docId) {
  indicesNameService.clearCachedIndexName(INDEX_PREFIX + docId);
}

function buildBulkCommand(walletResult, gameResult) {
  let docId = getDocId(walletResult);
  if (isSuccessWalletResult(walletResult)) {
    return [
      { "index" : {"_index" : getIndexName(walletResult.session_timestamp), "_id" : docId, "routing" : walletResult.service_id }},
      walletResult
    ]
  } else {
    return [
      { "index" : {"_index" : getFailWalletIndexName(walletResult.session_timestamp, docId), "_id" : docId, "routing" : walletResult.service_id }},
      gameResult
    ]
  }
}

function isLastDocument(walletResult) {
  return ACTION_FINISH.includes(walletResult.action);
}

function _uniqueWalletResult(arrWalletResult) {
  let mapUniqueWalletResult = new HashMap();

  arrWalletResult.forEach( (result) => {
    const docId = getDocId(result.msg);
    if (mapUniqueWalletResult.has(docId)) {
      const existingResult = mapUniqueWalletResult.get(docId);
      if (existingResult.msg.timestamp < result.msg.timestamp) {
        mapUniqueWalletResult.set(docId, result);
      }
    } else {
      mapUniqueWalletResult.set(docId, result);
    }
  })

  return mapUniqueWalletResult.values();
}

async function _deleteWalletResultInOldIndex(arrWalletResult) {
  for (let data of arrWalletResult) {
    data = data.msg;
    if (isSuccessWalletResult(data)) {
      const docId = getDocId(data);
      const cachedIndexName = await indicesNameService.getCachedIndexName(INDEX_PREFIX + docId); //get index name in redis. redis store index. ex result: wallet-ticket-202038
      const newIndexName = indicesNameService.buildIndexName(INDEX_PREFIX, data.timestamp, INDEX_TIME_FRAME_FORMAT) // => wallet-ticket-202031
      logger.logDebug('cachedIndexName vs newIndexName: %s - %s - %s', cachedIndexName, newIndexName, docId);
  
      if(cachedIndexName && newIndexName && cachedIndexName !== newIndexName) {
        const indexNameDeleted = newIndexName > cachedIndexName ? cachedIndexName : newIndexName; // delete index is smaller index.
        const indexNameSaved = newIndexName > cachedIndexName ? newIndexName : cachedIndexName; // save index greater than.
        listDeleteCommand.push({index: indexNameDeleted, id: docId, routing: data.service_id});
        await indicesNameService.cachedIndexName(INDEX_PREFIX + docId, indexNameSaved);
      } else {
        await indicesNameService.cachedIndexName(INDEX_PREFIX + docId, newIndexName);
      }
    }
  }
}

/**
 * Make query database to insert/update data
 *
 * @param WalletResult {Object}
 */
async function _batchUpdate(arrWalletResult) {
  logger.logDebug(`Handling walletResult %j`, arrWalletResult);

  try {
    arrWalletResult = _uniqueWalletResult(arrWalletResult);
    await _deleteWalletResultInOldIndex(arrWalletResult);
    
    let bulkCommandResultList = arrWalletResult.map( (result) => {
      return buildBulkCommand(result.msg, result.gameResult);
    }).flatMap(bulkCommandResultPartial => {
      return bulkCommandResultPartial;
    })

    let response = await esClient.bulk({
      index : '',
      type : 'log',
      body : bulkCommandResultList
    })

    let listMessageSavedSuccess = [];
    if (response.body.errors) {
      let remainingMessageBeforeCollected = arrWalletResult.length;
      let errorList = [];
      response.body.items.forEach( (item, idx) => { // item = { index : {status, error : {type, reason}}}
        let command = item.index || item.update;
        if (command && command.error) {
          if (command.error.type == 'es_rejected_execution_exception') { // over queue capacity, retry message
            arrWalletResult[idx].numberRetry = arrWalletResult[idx].numberRetry ? arrWalletResult[idx].numberRetry++ : 1;
            queueWalletResult.unshift(arrWalletResult[idx]);
          } else { // other error will be push to service retry.
            funcEmitErrorMessage([arrWalletResult[idx]], ERR_MSG_REASON.DATA_INVALID);
            errorList.push(command.error);
          }
        } else { // has no error => document save success.
          if (isLastDocument(arrWalletResult[idx].msg)) {
            clearCachedIndexName(getDocId(arrWalletResult[idx].msg));
            listMessageSavedSuccess.push(arrWalletResult[idx].msg);
          }
        }
      });
      if (errorList.length > 0) {
        telegram.sendMessage(config.TELEGRAM_USER_ID, `BO Card consumer: Error bulk request ${JSON.stringify(errorList)}`);
      }
      if (errorList.length > 0) {
        telegram.sendMessage(config.TELEGRAM_USER_ID, `BO Wallet consumer: Error bulk request ${JSON.stringify(errorList)}`);
      }
      let remainingMessageAfterCollected = arrWalletResult.length;
      logger.logError('Insert result fail. Collect data to retry. Remaining message before collect [%s], after collect [%s]. Error : %j', remainingMessageBeforeCollected, remainingMessageAfterCollected, errorList);
    } else {
      arrWalletResult.forEach( (result) => {
        if (isLastDocument(result.msg)) {
          clearCachedIndexName(getDocId(result.msg));
          listMessageSavedSuccess.push(result.msg);
        }
      })
      logger.logDebug('Insert result success.');
    }

    funcCommitMessage(arrWalletResult[arrWalletResult.length - 1].rawMsg);

    let totalSendingMessage = {};
    listMessageSavedSuccess.forEach( (walletResult) => {
      let timeFrame = 'wallet-result-count-' + moment(walletResult.timestamp).format('YYYY-MM-DD-HH');

      if (totalSendingMessage[timeFrame]) {
        totalSendingMessage[timeFrame]++;
      } else {
        totalSendingMessage[timeFrame] = 1;
      }
    })

    Object.keys(totalSendingMessage).forEach( (timeFrame) => {
      redisClient.multi().incrby(timeFrame, totalSendingMessage[timeFrame]).expire(timeFrame, COUNT_MESSAGE_REDIS_KEY_EXPIRE_TIME).execAsync();
    })

    logger.logDebug(`Successfully handle the wallet result.`);
  } catch (err) {
    logger.logError(`Error when handling the wallet result. %s`, err);
    logger.logError(`Error data: %j`, arrWalletResult);
    telegram.sendMessage(config.TELEGRAM_USER_ID, `BO Wallet consumer: Error bulk request ${err.message}`);

    arrWalletResult.reverse();
    arrWalletResult.forEach( (result) => {
      result.numberRetry = result.numberRetry ? result.numberRetry++ : 1;
      queueWalletResult.unshift(result);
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
      !_.isEmpty(queueWalletResult) &&
      (queueWalletResult.length >= NB_PROCESS_MSG || forceProcess) &&
      pgNbOfRunningConnection < MAX_RUNNING_CONNECTION
    ) {
      try {
        pgNbOfRunningConnection++;
        _batchUpdate(queueWalletResult.splice(0, NB_PROCESS_MSG))
        .finally( () => {
          pgNbOfRunningConnection--;
          _startThreadProcessData();
        })
        logger.logInfo(`Remaining data [length=%s]`, queueWalletResult.length);
      } catch (err) {
        logger.logError('_startThreadProcessData err: %s', err);
      }
    }

    while (listDeleteCommand.length > 0) {
      try{
        let listBuildDelete = listDeleteCommand.splice(0);
        let body = listBuildDelete.flatMap(data => {
          return buildBulkCommandWalletDelete(data);
        })
        let response = await esClient.bulk({
          index: '',
          type: 'log',
          body
        })
        if (response.body.errors) {
          response.body.items.forEach( (item, idx) =>{
            let command = item.index || item.update || item.delete;
            if(command.error){
              if (command.error.type === 'index_not_found_exception') {
                logger.logDebug('Delete command has error but acceptable: %s', command.error.type);
              } else {
                logger.logError(`Error when delete the slot result: %s`, command.error);
                logger.logError(`Error data: %j`, command.error);
                listDeleteCommand.push(listBuildDelete[idx]);
              }
            }
          })
        }
      } catch(err){
        logger.logError(`Error when delete the slot result: %s`, err);
        logger.logError(`Error data: %j`, listBuildDelete);
        listDeleteCommand.push(...listBuildDelete);
      } finally {
        _startThreadProcessData();
      }
    }

    isThreadProcessDataRunning = false;
    logger.logDebug('Stop thread process data');
  }
  return true;
}

/**
 * Handle the wallet gameresult
 *
 * @param walletResult {Object} The wallet game result object
 */
async function processData(walletResult, rawMsg) {
  logger.logDebug(`Received new walletResult %j`, walletResult);
  const validWalletData = await _collectWalletResult(walletResult, rawMsg);
  const validWalletResult = validWalletData.msg;

  if (validWalletResult.isSkipped) {
    // funcEmitErrorMessage([validWalletData], ERR_MSG_REASON.DATA_SKIPPED);
  } else {
    queueWalletResult.push(validWalletData);
    _startThreadProcessData();
    _startThreadProcessDataInterval();
  }

  return validWalletResult;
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
  if (_.isEmpty(queueWalletResult) && pgNbOfRunningConnection === 0 && _.isEmpty(listDeleteCommand)) {
    logger.logInfo('Wallet handler stopped');
    if (_.isFunction(cb)) {
      cb();
    }
  } else {
    logger.logInfo(`Remaining data [length=%s]`, queueWalletResult.length);
    setTimeout(() => { _checkStatusHandler(cb); }, 2000);
  }
}

function getNbOfMessages() {
  return queueWalletResult.length;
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
    if (queueWalletResult.length === 0) {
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
function _ignoreWalletResult(gameresult) {
  const userType = gameresult.userType ? gameresult.userType.toLowerCase() : '';
  return userType === 'bot';
}

function buildBulkCommandWalletDelete(data) { // {id:"a5b08e8f-4d1b-4a59-963b-8d99d6a15cff",index:"wallet-ticket-202040",routing:"9999"}
  return [
      { "delete": { "_index": data.index, "_id": data.id, "routing": data.routing} }
  ]
}
