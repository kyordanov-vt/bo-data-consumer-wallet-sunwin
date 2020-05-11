const _ = require('lodash');
const config = require('../config');
const pgPool = require('../lib/postgres');
const PG_MAX_RUNING_CONNECTION = 10;
const queueSlotResult = [];
let isThreadProcessDataRunning = false;
let pgNbOfRunningConnection = 0;

const SLOT_MODE_MAPPING = {
  'Bet'             : 'bet',
  'NormalGame'      : 'normal',
  'FreeGame'        : 'free',
  'FreeGameOption'  : 'free_option',
  'BonusGame'       : 'bonus',
  'GambleGame'      : 'gamble',
  'LightningGame'   : 'lightning',
  'PowerUpGame'     : 'power_up',
};
const SLOT_MODE_MATRIX_FIELD_MAPPING = {
  'NormalGame'      : 'normalMatrixCode',
  'FreeGame'        : 'freeMatrixCode',
  'FreeGameOption'  : 'freeMatrixCode',
  'BonusGame'       : 'bonusMatrix',
};

/**
 * This method will be invoked when there is a new game result data from kafka
 * Then process data if that is slot data
 *
 * @param gameresult {Object} The gameresult object
 */
const processData = (gameresult) => {
  if (_.isObject(gameresult) && !_.isEmpty(gameresult) && config.SLOT_SERVICE_ID.includes(gameresult.internal)) {
    queueSlotResult.push(_collectSlotResult(gameresult));
    _startThreadProcessData();
  }
}

module.exports = {
  processData
}

/**
 * Start a thread to process data
 */
async function _startThreadProcessData() {
  if (!isThreadProcessDataRunning) {
    isThreadProcessDataRunning = true;

    while(!_.isEmpty(queueSlotResult) && pgNbOfRunningConnection < PG_MAX_RUNING_CONNECTION) {
      await _pgQueryBatchUpdate(queueSlotResult.shift());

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
 * @param slotResult {Object}
 */
async function _pgQueryBatchUpdate(slotResult) {
  console.info('-------------------');
  console.info(`Process data [serviceId=${slotResult.serviceId}, sessionId=${slotResult.sessionId}]`);

  // note: we don't try/catch this because if connecting throws an exception
  // we don't need to dispose of the client (it will be undefined)
  const client = await pgPool.connect();
  pgNbOfRunningConnection++;

  try {
    await client.query('BEGIN');
    const { rowCount } = await client.query('SELECT session_id FROM slot_result WHERE session_id = $1', [slotResult.sessionId]);
    await (rowCount === 1) ? _updateSlotResult(slotResult, client) : _insertSlotResult(slotResult, client);
    await _insertSlotResultDetail(slotResult, client);
    await client.query('COMMIT');
    console.info(`Successfully handle the slot result [serviceId=${slotResult.serviceId}, sessionId=${slotResult.sessionId}]`);
  } catch (err) {
    console.error(`Error when handling the slot result [data=${JSON.stringify(slotResult)}]`);
    await client.query('ROLLBACK');
    throw err;
  } finally {
    client.release();
    pgNbOfRunningConnection--;
  }

  return true;
}

async function _insertSlotResult(slotResult, client) {
  const {
    serviceId, sessionId, timestamp, sessionStatus,
    userId, userType, betId, totalBetAmount, totalWinAmount, totalWinloss, totalNormalWinAmount,
    totalFreeWinAmount, totalBonusWinAmount, totalJpWinAmount, totalJpWinIds
  } = slotResult;
  const insertSlotResultQuery =
    `INSERT INTO slot_result(service_id, session_id, session_timestamp, session_status,
      user_id, user_type, bet_id, total_bet_amount, total_win_amount, total_winloss, total_normal_win_amount,
      total_free_win_amount, total_bonus_win_amount, total_jp_win_amount, total_jp_win_ids)
    VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13, $14)`;
  const insertSlotResultValues = [serviceId, sessionId, timestamp, sessionStatus,
    userId, userType, betId, totalBetAmount, totalWinAmount, totalWinloss, totalNormalWinAmount,
    totalFreeWinAmount, totalBonusWinAmount, totalJpWinAmount, totalJpWinIds];
  return await client.query(insertSlotResultQuery, insertSlotResultValues);
}

async function _updateSlotResult(slotResult, client) {
  const {
    sessionId, sessionStatus, totalWinAmount, totalWinloss, totalNormalWinAmount,
    totalFreeWinAmount, totalBonusWinAmount, totalJpWinAmount, totalJpWinIds
  } = slotResult;
  const updateSlotResultQuery =
    `UPDATE slot_result
      SET session_status=$2, total_win_amount=$3, total_winloss=$4, total_normal_win_amount=$5,
        total_free_win_amount=$6, total_bonus_win_amount=$7, total_jp_win_amount=$8, total_jp_win_ids=$9
      WHERE session_id=$1`;
  const updateSlotResultValues = [sessionId, sessionStatus, totalWinAmount, totalWinloss, totalNormalWinAmount,
    totalFreeWinAmount, totalBonusWinAmount, totalJpWinAmount, totalJpWinIds];
  return await client.query(updateSlotResultQuery, updateSlotResultValues);
}

async function _insertSlotResultDetail(slotResult, client) {
  const {
    sessionId, mode, timestamp, matrixResult,
    matrix, totalWinAmount, winAmount, remainingFreeSpins, remainingBonusSpins
  } = slotResult;
  const insertSlotResultDetailQuery =
    `INSERT INTO slot_result_detail(session_id, mode, timestamp, matrix_result,
      matrix, total_win_amount, win_amount, remaining_free_spins, remaining_bonus_spins)
    VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9)`;
  const insertSlotResultDetailValues = [sessionId, mode, timestamp, matrixResult,
    matrix, totalWinAmount, winAmount, remainingFreeSpins, remainingBonusSpins];
  return await client.query(insertSlotResultDetailQuery, insertSlotResultDetailValues);
}

function _collectSlotResult(gameresult) {
  const totalBetAmount = gameresult.logInfo.result.betAmt;
  const totalWinAmount = gameresult.logInfo.result.totalWinAmount;
  const totalWinloss = totalWinAmount - totalBetAmount;
  let sessionStatus = 'unknown';
  sessionStatus = totalWinloss > 0 ? 'win'  : sessionStatus;
  sessionStatus = totalWinloss < 0 ? 'loss' : sessionStatus;
  sessionStatus = totalWinloss === 0 ? 'draw' : sessionStatus;
  sessionStatus = !gameresult.logInfo.result.isFinish ? 'running' : sessionStatus;
  let totalJpWinAmount = 0;
  let totalJpWinIds = [];

  if (!_.isEmpty(gameresult.logInfo.result.jackpotInfo)) {
    for (const jpInfo of gameresult.logInfo.result.jackpotInfo) {
      totalJpWinAmount += jpInfo.jackpotAmount;
      totalJpWinIds.push(jpInfo.jackpotId);
    }
  }

  return {
    serviceId            : gameresult.internal,
    sessionId            : gameresult.playSessionId,
    sessionStatus        : sessionStatus,
    timestamp            : gameresult.timeUTC,
    mode                 : SLOT_MODE_MAPPING[gameresult.action] || 'unknown',
    matrixResult         : gameresult.logInfo.result[SLOT_MODE_MATRIX_FIELD_MAPPING[gameresult.action]],
    matrix               : [],
    totalWinAmount       : gameresult.logInfo.result.totalWinAmount,
    winAmount            : gameresult.logInfo.result.lastWinAmount,
    remainingFreeSpins   : gameresult.logInfo.result.freeGameRemain,
    remainingBonusSpins  : gameresult.logInfo.result.bonusGameRemain,
    userId               : gameresult.userId,
    userType             : gameresult.userType ? gameresult.userType.toLowerCase() : '',
    betId                : gameresult.logInfo.result.betId,
    totalBetAmount,
    totalWinAmount,
    totalWinloss,
    totalNormalWinAmount : gameresult.logInfo.result.normalWinAmount,
    totalFreeWinAmount   : gameresult.logInfo.result.freeGameWinAmount,
    totalBonusWinAmount  : gameresult.logInfo.result.bonusGameWinAmount,
    totalJpWinAmount,
    totalJpWinIds,
    isFinished           : gameresult.logInfo.result.isFinish,
  };
}
