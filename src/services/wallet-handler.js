const _ = require("lodash");
const format = require("pg-format");
const pgPool = require("../lib/postgres");
const userService = require("./user-service");
const logger = require('../lib/logger');
const { ERR_MSG_REASON } = require('../source/subscribe-constants');
const PG_MAX_RUNNING_CONNECTION = 10;
const queueWalletResult = [];
const NB_PROCESS_MSG = 10;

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

  const validWalletResult = {
    service_id: gameData.game_id && gameData.game_id.split("_")[1],
    service_category: gameData.game_id && gameData.game_id.split("_")[0],
    ticket_id: gameData.game_ticket_id,
    session_id: gameData.game_round_id,
    transaction_id: request.transaction_id,
    ref_id: request.reference_id,
    session_timestamp: gameResult.timeUTC,
    user_id: request.uid,
    bet_description: gameData.game_your_bet,
    amount: request.amount,
    bet_amount: gameData.game_stake,
    winloss: gameData.game_winlost,
    game_gain: gameData.game_gain,
    tax: gameData.game_tax,
    session_action: request.action,
    session_action_option: request.option,
    session_status: gameResult.logInfo && gameResult.logInfo.response,
    game_reserve: gameData.game_reserve,
    net_turnover: gameData.net_turnover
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
  const insertSlotResultValues = [];

  walletResult.forEach((item) => {
    insertSlotResultValues.push([
      item.service_id,
      item.service_category,
      item.ticket_id,
      item.session_id,
      item.transaction_id,
      item.ref_id,
      item.session_timestamp,
      item.user_id,
      item.bet_description,
      item.amount,
      item.bet_amount,
      item.winloss,
      item.game_gain,
      item.tax,
      item.session_action,
      item.session_action_option,
      item.session_status,
      item.game_reserve,
      item.net_turnover,
    ]);
  });

  const insertWalletResultQuery = format(
    `INSERT INTO wallet_primary(service_id, service_category, ticket_id, session_id, transaction_id,
    ref_id, session_timestamp, user_id, bet_description, amount, bet_amount, winloss, game_gain, tax, session_action, session_action_option, session_status, game_reserve, net_turnover) VALUES %L`,
    insertSlotResultValues
  );

  return await client.query(insertWalletResultQuery);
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
      queueWalletResult.length >= NB_PROCESS_MSG &&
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
  logger.logInfo(`Remaining data [length=%s]`, queueWalletResult.length);
  const validWalletResult = await _collectWalletResult(walletResult, rawMsg);

  queueWalletResult.push(validWalletResult);
  _startThreadProcessData();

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
