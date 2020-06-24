const _ = require('lodash');
const format = require('pg-format');
const moment = require('moment');
const pgPool = require('../lib/postgres');
const userService = require('./user-service');
const config = require('../config');
const logger = require('../lib/logger');
const { ERR_MSG_REASON } = require('../source/subscribe-constants');
const queueWalletResult = [];
const PG_MAX_RUNNING_CONNECTION = config.WALLET_MAX_CONNECTION || 10;
const NB_PROCESS_MSG = config.WALLET_NB_PROCESS_MSG || 50;

let forceProcess = false;
let threadProcessDataInterval;
let isThreadProcessDataRunning = false;
let pgNbOfRunningConnection = 0;
let funcCommitMessage;
let funcEmitErrorMessage;

async function _collectWalletResult(gameResult = {}, rawMsg) {
  const request =
    (gameResult.logInfo &&
      gameResult.logInfo.request &&
      gameResult.logInfo.request.length > 0 &&
      gameResult.logInfo.request[0]) ||
    {};
  const gameData = request.data || {};
  gameResult.userId = gameResult.userId || request.uid;

  await userService.populateBasicUser(gameResult);

  const validWalletResult = {
    service_id: gameData.game_id && gameData.game_id.split('_')[1],
    service_category: gameData.game_id && gameData.game_id.split('_')[0],
    ticket_id: gameData.game_ticket_id,
    game_round_id: gameData.game_round_id,
    transaction_id: request.transaction_id,
    ref_id: request.reference_id,
    session_timestamp: gameResult.timeUTC,
    user_id: request.uid,
    user_type: gameResult.userType,
    user_brand: gameResult.userBrand,
    game_your_bet: gameData.game_your_bet,
    amount: request.amount,
    game_stake: gameData.game_stake,
    winloss: gameData.game_winlost,
    game_gain: gameData.game_gain,
    tax: gameData.game_tax,
    action: request.action,
    action_option: request.option,
    response: gameResult.logInfo && gameResult.logInfo.response,
    game_reserve: gameData.game_reserve,
    net_turnover: gameData.net_turnover,
    current_result: gameData.current_result,
    game_ticket_status: gameData.game_ticket_status,
    is_add_on_game: gameData.is_add_on_game,
    responseStatus: gameResult.logInfo && gameResult.logInfo.status,
    isSkipped: _ignoreWalletResult(gameResult),
  };

  return {
    rawMsg,
    msg               : validWalletResult,
    transformVersion  : '1.0',
  };
}

/**
 * Make query database to insert/update data
 *
 * @param WalletResult {Object}
 */
async function _pgQueryBatchUpdate(arrWalletResult, client, onClientReleased) {
  logger.logDebug(`Handling walletResult %j`, arrWalletResult);

  try {
    await _insertWalletResult(arrWalletResult, client);
    funcCommitMessage(arrWalletResult[arrWalletResult.length - 1].rawMsg);
    logger.logDebug(`Successfully handle the wallet result.`);
  } catch (err) {
    logger.logError(`Error when handling the wallet result.`);
    console.error(err);
    logger.logError(`Error data: %j`, arrWalletResult);
    funcEmitErrorMessage(arrWalletResult, ERR_MSG_REASON.DATA_INVALID);
  } finally {
    client.release();

    if (_.isFunction(onClientReleased)) {
      onClientReleased();
    }
  }

  return true;
}

async function _insertWalletResult(walletResult, client) {
  let promises = [];
  let tableNameAndDataMap = {};

  walletResult.forEach((item) => {
    item = item.msg;
    const suffixFail = (item.responseStatus && item.responseStatus.toLowerCase() === 'success') ? '' : '_fail';
    const suffixTime = moment(item.session_timestamp).utc().add(7, 'hours').format('YYYYWW');
    const tablePartitionName = `wallet_ticket${suffixFail}_${suffixTime}`;
    tableNameAndDataMap[tablePartitionName] = tableNameAndDataMap[tablePartitionName] || [];
    tableNameAndDataMap[tablePartitionName].push([
      item.service_id,
      item.service_category,
      item.ticket_id,
      item.game_round_id,
      item.transaction_id,
      item.ref_id,
      item.session_timestamp,
      item.user_id,
      item.user_type,
      item.user_brand,
      item.game_your_bet,
      item.amount,
      item.game_stake,
      item.winloss,
      item.game_gain,
      item.tax,
      item.action,
      item.action_option,
      item.response,
      item.game_reserve,
      item.net_turnover,
      item.current_result,
      item.game_ticket_status,
      item.is_add_on_game,
    ]);
  });

  for (let tableName in tableNameAndDataMap) {
    const insertSlotResultValues = tableNameAndDataMap[tableName];
    const insertWalletResultQuery = format(
      `INSERT INTO ${tableName}(service_id, service_category, ticket_id, game_round_id, transaction_id,
      ref_id, session_timestamp, user_id, user_type, user_brand, game_your_bet, amount, game_stake, winloss, game_gain, tax, action, action_option,
      response, game_reserve, net_turnover, current_result, game_ticket_status, is_add_on_game) VALUES %L`,
      insertSlotResultValues
    );
    promises.push(client.query(insertWalletResultQuery));
  }

  return Promise.all(promises);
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
      pgNbOfRunningConnection < PG_MAX_RUNNING_CONNECTION
    ) {
      let client;

      try {
        client = await pgPool.connect();
        pgNbOfRunningConnection++;
      } catch (err) {
        console.error(err);
      }

      if (client) {
        /* run async -> not await */
        _pgQueryBatchUpdate(
          queueWalletResult.splice(0, NB_PROCESS_MSG),
          client,
          () => {
            logger.logInfo(`Remaining data [length=%s]`, queueWalletResult.length);
            // a client connection is just released, then continue to analyze/process these remaining data in queue
            pgNbOfRunningConnection--;
            _startThreadProcessData();
          }
        );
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
    funcEmitErrorMessage([validWalletData], ERR_MSG_REASON.DATA_SKIPPED);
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
  if (_.isEmpty(queueWalletResult) && pgNbOfRunningConnection === 0) {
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
