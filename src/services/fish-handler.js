const _ = require('lodash');
const pgPool = require('../lib/postgres');
const PG_MAX_RUNING_CONNECTION = 10;
const queueFishResult = [];
let isThreadProcessDataRunning = false;
let pgNbOfRunningConnection = 0;

const FISH_TABLE_TYPE_MAPPING = {
  1: 'normal',
  3: 'vip',
};

/**
 * Handle the fish gameresult
 *
 * @param fishResult {Object} The fish gameresult object
 */
module.exports = (fishResult) => {
  console.log('-------------------');
  console.log('[Fish] Received new fishResult');
  queueFishResult.push(_collectFishResult(fishResult));
  _startThreadProcessData();
}

/**
 * Start a thread to process data
 */
async function _startThreadProcessData() {
  if (!isThreadProcessDataRunning) {
    isThreadProcessDataRunning = true;

    while(!_.isEmpty(queueFishResult) && pgNbOfRunningConnection < PG_MAX_RUNING_CONNECTION) {
      await _pgQueryBatchUpdate(queueFishResult.shift());

      // a client connection is just released, then continue to analyze/process these remaining data in queue
      _startThreadProcessData();
    }

    isThreadProcessDataRunning = false;
  }

  return true;
}

/**
 * Make query database to insert/update data
 *
 * @param fishResult {Object}
 */
async function _pgQueryBatchUpdate(fishResult) {
  console.log(`[Fish] Handling fishResult ${JSON.stringify(fishResult)}`);

  // note: we don't try/catch this because if connecting throws an exception
  // we don't need to dispose of the client (it will be undefined)
  const client = await pgPool.connect();
  pgNbOfRunningConnection++;

  try {
    await client.query('BEGIN');

    console.log(`[Fish] Session Id: ${fishResult.sessionId}`);
    const { rowCount, rows } = await client.query('SELECT * FROM fish_result WHERE session_id = $1', [fishResult.sessionId]);

    if (rowCount === 1) {
      console.log('[Fish] This session is already existed. Updating data.');
      await _updateFishResult(rows[0], fishResult, client);
    } else {
      console.log('[Fish] Detected new session id. Creating data.');
      await _insertFishResult(fishResult, client);
    }

    await client.query('COMMIT');
    console.info(`[Fish] Successfully handle the fish result.`);
  } catch (err) {
    console.error(`[Fish] Error when handling the fish result. Rollback.`);
    await client.query('ROLLBACK');
    throw err;
  } finally {
    client.release();
    pgNbOfRunningConnection--;
  }

  return true;
}

async function _insertFishResult(fishResult, client) {
  const {
    serviceId, sessionId, timestamp, sessionStatus,
    userId, userType, tableId, tableType, betId, betAmount, winAmount, winloss,
    jpWinAmount, jpWinIds
  } = fishResult;
  const insertFishResultQuery =
    `INSERT INTO fish_result(service_id, session_id, session_timestamp, session_status,
      user_id, user_type, table_id, table_type, bet_ids, total_bet_amount, total_win_amount, total_winloss,
      total_jp_win_amount, total_jp_win_ids)
    VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13, $14)`;
  const insertFishResultValues = [serviceId, sessionId, timestamp, sessionStatus,
    userId, userType, tableId, tableType, [betId], betAmount, winAmount, winloss,
    jpWinAmount, jpWinIds];
  return await client.query(insertFishResultQuery, insertFishResultValues);
}

async function _updateFishResult(dbFishResult, fishResult, client) {
  const totalBetAmount = dbFishResult.total_bet_amount + fishResult.betAmount;
  const totalWinAmount = dbFishResult.total_win_amount + fishResult.winAmount;
  const totalWinloss = totalWinAmount - totalBetAmount;
  let sessionStatus = 'unknown';
  sessionStatus = totalWinloss > 0 ? 'win'  : sessionStatus;
  sessionStatus = totalWinloss < 0 ? 'loss' : sessionStatus;
  sessionStatus = totalWinloss === 0 ? 'draw' : sessionStatus;
  const totalJpWinAmount = dbFishResult.total_jp_win_amount + fishResult.jpWinAmount;
  const totalJpWinIds = dbFishResult.total_jp_win_ids.concat(fishResult.jpWinIds);
  const updateFishResultQuery = dbFishResult.total_bet_amount + fishResult.betAmount;
    `UPDATE fish_result
      SET session_status=$2, total_bet_amount=$3, total_win_amount=$4, total_winloss=$5,
      total_jp_win_amount=$6, total_jp_win_ids=$7
      WHERE session_id=$1`;
  const updateFishResultValues = [fishResult.sessionId, sessionStatus, totalBetAmount, totalWinAmount, totalWinloss,
    totalJpWinAmount, totalJpWinIds];
  return await client.query(updateFishResultQuery, updateFishResultValues);
}

function _collectFishResult(gameresult) {
  let jpWinAmount = 0;
  let jpWinIds = [];

  if (!_.isEmpty(gameresult.logInfo.result.jackpotInfo)) {
    for (const jpInfo of gameresult.logInfo.result.jackpotInfo) {
      jpWinAmount += jpInfo.jackpotAmount;
      jpWinIds.push(jpInfo.jackpotId);
    }
  }

  return {
    serviceId            : gameresult.internal,
    sessionId            : gameresult.playSessionId,
    sessionStatus        : gameresult.logInfo.result.status ? gameresult.logInfo.result.status.toLowerCase() : '',
    timestamp            : gameresult.timeUTC,
    userId               : gameresult.userId,
    userType             : gameresult.userType ? gameresult.userType.toLowerCase() : '',
    betId                : gameresult.logInfo.result.betId,
    betAmount            : gameresult.logInfo.result.betAmt,
    winAmount            : gameresult.logInfo.result.winAmount,
    winloss              : gameresult.logInfo.result.winAmount - gameresult.logInfo.result.betAmt,
    tableId              : gameresult.logInfo.result.desk,
    tableType            : FISH_TABLE_TYPE_MAPPING[gameresult.logInfo.result.gameServerKind] || 'Unknown',
    jpWinAmount,
    jpWinIds,
  };
}
