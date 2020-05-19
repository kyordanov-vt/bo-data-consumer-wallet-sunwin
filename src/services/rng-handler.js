const _ = require('lodash');
const pgPool = require('../lib/postgres');
const userService = require('./user-service');
const PG_MAX_RUNING_CONNECTION = 10;
const queueRNGResult = [];
let isThreadProcessDataRunning = false;
let pgNbOfRunningConnection = 0;

/**
 * Handle the rng gameresult
 *
 * @param rngResult {Object} The rng gameresult object
 */
module.exports = (rngResult) => {
  console.log('-------------------');
  console.log('[RNG] Received new rngResult');
  queueRNGResult.push(_collectRNGResult(rngResult));
  _startThreadProcessData();
}

/**
 * Start a thread to process data
 */
async function _startThreadProcessData() {
  if (!isThreadProcessDataRunning) {
    console.log('[RNG] Start thread process data');

    isThreadProcessDataRunning = true;

    while(!_.isEmpty(queueRNGResult) && pgNbOfRunningConnection < PG_MAX_RUNING_CONNECTION) {
      await _pgQueryBatchUpdate(queueRNGResult.shift());

      // a client connection is just released, then continue to analyze/process these remaining data in queue
      _startThreadProcessData();
    }

    isThreadProcessDataRunning = false;
    console.log('[RNG] Stop thread process data');
  }

  return true;
}

/**
 * Make query database to insert/update data
 *
 * @param rngResult {Object}
 */
async function _pgQueryBatchUpdate(rngResult) {
  console.log(`[RNG] Handling rngResult ${JSON.stringify(rngResult)}`);

  // note: we don't try/catch this because if connecting throws an exception
  // we don't need to dispose of the client (it will be undefined)
  const client = await pgPool.connect();
  pgNbOfRunningConnection++;

  try {
    console.log(Date.now());
    await client.query('BEGIN');

    const {
      serviceId, sessionId, timestamp, sessionResult
    } = rngResult;

    for (const user of rngResult.users) {
      if (user.userId) {
        try {
          const user = await userService.getUserById(user.userId);
          rngResult.userBrand = user.brandId;
        } catch (err) {
          /* do nothing */
        }
      }

      const {
        userId, userType, userBrand, betStartTime, betEndTime, betGates,
        totalBetAmount, totalWinAmount, totalWinloss, totalNormalWinAmount,
        totalJpWinAmount, totalJpWinIds, totalJpWinGateIds
      } = user;

      console.log('[RNG] Creating data.');
      await _insertRNGResult({
        serviceId, sessionId, timestamp, sessionResult,
        userId, userType, userBrand, betStartTime, betEndTime,
        totalBetAmount, totalWinAmount, totalWinloss, totalNormalWinAmount,
        totalJpWinAmount, totalJpWinIds, totalJpWinGateIds,
        sessionStatus: user.betStatus,
      }, client);

      if (_.isArray(betGates) && !_.isEmpty(betGates)) {
        for (const gate of betGates) {
          console.log('[RNG] Creating detail data.');
          const { gateId, betAmount, winAmount } = gate;
          await _insertRNGResultDetail({
            serviceId, sessionId, userId,
            gateId, betAmount, winAmount
          }, client);
        }
      }
    }

    await client.query('COMMIT');
    console.info(`[RNG] Successfully handle the rng result.`);
    console.log(Date.now());
  } catch (err) {
    console.error(`[RNG] Error when handling the rng result. Rollback.`);
    await client.query('ROLLBACK');
    throw err;
  } finally {
    client.release();
    pgNbOfRunningConnection--;
  }

  return true;
}

async function _insertRNGResult(rngResult, client) {
  const {
    serviceId, sessionId, timestamp, sessionStatus, sessionResult,
    userId, userType, userBrand, betStartTime, betEndTime,
    totalBetAmount, totalWinAmount, totalWinloss, totalNormalWinAmount,
    totalJpWinAmount, totalJpWinIds, totalJpWinGateIds
  } = rngResult;
  const insertRNGResultQuery =
    `INSERT INTO rng_result(service_id, session_id, session_timestamp, session_status, session_result,
      user_id, user_type, user_brand, bet_start_time, bet_end_time,
      total_bet_amount, total_win_amount, total_winloss, total_normal_win_amount,
      total_jp_win_amount, total_jp_win_ids, total_jp_win_gate_ids)
    VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13, $14, $15, $16, $17)`;
  const insertRNGResultValues = [serviceId, sessionId, timestamp, sessionStatus, sessionResult,
    userId, userType, userBrand, betStartTime, betEndTime,
    totalBetAmount, totalWinAmount, totalWinloss, totalNormalWinAmount,
    totalJpWinAmount, totalJpWinIds, totalJpWinGateIds];
  return await client.query(insertRNGResultQuery, insertRNGResultValues);
}

async function _insertRNGResultDetail(rngResult, client) {
  const {
    serviceId, sessionId, userId,
    gateId, betAmount, winAmount
  } = rngResult;
  const insertRNGResultDetailQuery =
    `INSERT INTO rng_result_detail(service_id, session_id, user_id,
      gate_id, bet_amount, win_amount)
    VALUES ($1, $2, $3, $4, $5, $6)`;
  const insertRNGResultDetailValues = [serviceId, sessionId, userId,
    gateId, betAmount, winAmount];
  return await client.query(insertRNGResultDetailQuery, insertRNGResultDetailValues);
}

function _collectRNGResult(gameresult) {
  let users = [];

  if (!_.isEmpty(gameresult.logInfo.result.playerLogs)) {
    for (const playerLog of gameresult.logInfo.result.playerLogs) {
      const totalBetAmount = playerLog.totalBet;
      const totalWinAmount = playerLog.totalWin;
      const totalJpWinAmount = playerLog.jackpotWinAmount;
      const totalWinloss = totalWinAmount - totalBetAmount;
      const totalNormalWinAmount = totalWinAmount - totalJpWinAmount;
      let betStatus = 'unknown';
      betStatus = totalWinloss > 0   ? 'win'  : betStatus;
      betStatus = totalWinloss < 0   ? 'lose' : betStatus;
      betStatus = totalWinloss === 0 ? 'draw' : betStatus;
      let betGates = [];
      let totalJpWinIds = [];
      let totalJpWinGateIds = [];

      if (!_.isEmpty(gameresult.logInfo.result.jackpotInfo)) {
        for (const jpInfo of gameresult.logInfo.result.jackpotInfo) {
          const plInfo = jpInfo.playerInfos.find(item => item.playerId === playerLog.playerId);
          if (_.isObject(plInfo) && !_.isEmpty(plInfo)) {
            totalJpWinIds.push(jpInfo.jackpotId);
            totalJpWinGateIds.push(jpInfo.gateType);
          }
        }
      }

      if (!_.isEmpty(playerLog.betInfos)) {
        for (const betInfo of playerLog.betInfos) {
          betGates.push({
            gateId    : betInfo.gate,
            betAmount : betInfo.moneyBet,
            winAmount : betInfo.moneyWin,
          });
        }
      }

      users.push({
        userId            : playerLog.playerId,
        userType          : playerLog.playerType,
        betStartTime      : playerLog.betStartTime,
        betEndTime        : playerLog.betEndTime,
        betStatus,
        betGates,
        totalBetAmount,
        totalWinAmount,
        totalWinloss,
        totalNormalWinAmount,
        totalJpWinAmount,
        totalJpWinIds,
        totalJpWinGateIds,
      });
    }
  }

  return {
    serviceId     : gameresult.internal,
    sessionId     : gameresult.logInfo.result.gameNum,
    timestamp     : gameresult.timeUTC,
    sessionResult : gameresult.logInfo.result.gameResult.map(item => item.id),
    users,
  };
}
