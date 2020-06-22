const _ = require("lodash");
const format = require("pg-format");
const pgPool = require("../lib/postgres");
const userService = require("./user-service");
const PG_MAX_RUNNING_CONNECTION = 10;
const queueWalletResult = [];
const NB_PROCESS_MSG = 10;

let isThreadProcessDataRunning = false;
let pgNbOfRunningConnection = 0;

function log(msg) {
  console.log(`[Wallet INFO] ${msg}`);
}

function error(msg) {
  console.error(`[Wallet ERROR] ${msg}`);
}

async function _collectWalletResult(gameResult = {}) {
  const request =
    (gameResult.logInfo &&
      gameResult.logInfo.request &&
      gameResult.logInfo.request.length > 0 &&
      gameResult.logInfo.request[0]) ||
    {};
  const gameData = request.data || {};

  return {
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
}

/**
 * Make query database to insert/update data
 *
 * @param WalletResult {Object}
 */
async function _pgQueryBatchUpdate(walletResult, client, onClientReleased) {
  log(`Handling wallet Result ${JSON.stringify(walletResult)}`);

  try {
    await _insertWalletResult(walletResult, client);
    log(`Successfully handle the wallet result.`);
  } catch (err) {
    error(`Error when handling the wallet result.`);
    error(`Error data: ${JSON.stringify(walletResult)}`);
    error(err);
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
    log("Start thread process data");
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
        error(err);
      }

      if (client) {
        /* run async -> not await */
        log(`Remaining data [length=${queueWalletResult.length}]`);
        _pgQueryBatchUpdate(
          queueWalletResult.splice(0, NB_PROCESS_MSG),
          client,
          () => {
            // a client connection is just released, then continue to analyze/process these remaining data in queue
            pgNbOfRunningConnection--;
            _startThreadProcessData();
          }
        );
      }
    }

    isThreadProcessDataRunning = false;
    log("Stop thread process data");
  }

  return true;
}

/**
 * Handle the wallet gameresult
 *
 * @param walletResult {Object} The wallet game result object
 */
function processData(walletResult) {
  process.nextTick(async () => {
    log(`Received new Wallet Result ${JSON.stringify(walletResult)}`);
    const validWalletResult = await _collectWalletResult(walletResult);

    if (_.isObject(validWalletResult) && !_.isEmpty(validWalletResult)) {
      queueWalletResult.push(validWalletResult);
      _startThreadProcessData();
    } else {
      // log(`Skip Wallet data.`);
    }
  });
}

module.exports = {
  processData,
};
