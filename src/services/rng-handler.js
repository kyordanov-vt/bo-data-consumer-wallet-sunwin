const _ = require('lodash');
const format = require('pg-format');
const pgPool = require('../lib/postgres');
const userService = require('./user-service');
const PG_MAX_RUNING_CONNECTION = 3;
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
  const validRNGResult = _collectRNGResult(rngResult);

  if (_.isObject(validRNGResult) && !_.isEmpty(validRNGResult)) {
    queueRNGResult.push(validRNGResult);
    _startThreadProcessData();
  } else {
    console.log(`Skip rng data.`);
  }
}

/**
 * Start a thread to process data
 */
async function _startThreadProcessData() {
  if (!isThreadProcessDataRunning) {
    console.log('[RNG] Start thread process data');

    isThreadProcessDataRunning = true;

    while(!_.isEmpty(queueRNGResult) && pgNbOfRunningConnection < PG_MAX_RUNING_CONNECTION) {
      let client;

      try {
        client = await pgPool.connect();
        pgNbOfRunningConnection++;
      } catch (err) {
        console.error(err);
      }

      if (client) {
        await _pgQueryBatchUpdate(queueRNGResult.shift(), client);

        // a client connection is just released, then continue to analyze/process these remaining data in queue
        _startThreadProcessData();
      }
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
    await client.query('BEGIN');

    console.log('[RNG] Creating data.');
    await _insertRNGResult(rngResult, client);

    await client.query('COMMIT');
    console.info(`[RNG] Successfully handle the rng result.`);
  } catch (err) {
    console.error(`[RNG] Error when handling the rng result. Rollback.`);
    console.error(err);
    await client.query('ROLLBACK');
  } finally {
    client.release();
    pgNbOfRunningConnection--;
  }

  return true;
}

async function _insertRNGResult(rngResult, client) {
  const {
    serviceId, sessionId, sessionStartTime, sessionEndTime, sessionResult, sessionStatus
  } = rngResult;

  const insertRNGResultValues = [];

  for (const user of rngResult.users) {
    // if (user.userId) {
    //   try {
    //     const dbUser = await userService.getUserById(user.userId);
    //     user.userBrand = dbUser.brandId;
    //   } catch (err) {
    //     /* do nothing */
    //   }
    // }

    const {
      userId, userType, userBrand,
      totalBetAmount, totalWinAmount, totalWinloss, totalNormalWinAmount,
      totalJpWinAmount, totalJpWinIds, totalJpWinGateIds, betInfo
    } = user;

    insertRNGResultValues.push([
      serviceId, sessionId, sessionStartTime, sessionEndTime, format('{%s}', sessionResult), sessionStatus,
      userId, userType, userBrand,
      totalBetAmount, totalWinAmount, totalWinloss, totalNormalWinAmount,
      totalJpWinAmount, format('{%L}', totalJpWinIds), format('{%L}', totalJpWinGateIds), JSON.stringify(betInfo)
    ]);
  }

  const insertRNGResultQuery =
    format(`INSERT INTO rng_result(service_id, session_id, session_start_time, session_end_time, session_result, session_status,
      user_id, user_type, user_brand,
      total_bet_amount, total_win_amount, total_winloss, total_normal_win_amount,
      total_jp_win_amount, total_jp_win_ids, total_jp_win_gate_ids, bet_info)
    VALUES %L`, insertRNGResultValues);

  return await client.query(insertRNGResultQuery);
}

function _collectRNGResult(gameresult) {
  if (!_.isArray(gameresult.logInfo.result.playerLogs) || _.isEmpty(gameresult.logInfo.result.playerLogs)) {
    return null;
  }

  let users = [];
  let sessionStatus = 'unknown';

  for (const playerLog of gameresult.logInfo.result.playerLogs) {
    const totalBetAmount = playerLog.totalBet;
    const totalWinAmount = playerLog.totalWin;
    const totalJpWinAmount = playerLog.jackpotWinAmount;
    const totalWinloss = totalWinAmount - totalBetAmount;
    const totalNormalWinAmount = totalWinAmount - totalJpWinAmount;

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

    if (!_.isEmpty(gameresult.logInfo.result.jackpotInfo)) {
      for (const jpInfo of gameresult.logInfo.result.jackpotInfo) {
        const plInfo = (jpInfo.playerInfos || []).find(item => item.playerId === playerLog.playerId);
        if (_.isObject(plInfo) && !_.isEmpty(plInfo)) {
          totalJpWinIds.push(jpInfo.jackpotId);
          totalJpWinGateIds.push(jpInfo.gateType);
        }
      }
    }

    if (!_.isEmpty(playerLog.betInfos)) {
      for (const bi of playerLog.betInfos) {
        betInfo.betGates.push({
          gateId    : bi.gate,
          betAmount : bi.moneyBet,
          winAmount : bi.moneyWin,
        });
      }
    }

    users.push({
      userId            : playerLog.playerId,
      userType          : playerLog.playerType,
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

  return {
    serviceId         : gameresult.internal,
    sessionId         : gameresult.logInfo.result.gameNum,
    sessionStartTime  : gameresult.logInfo.result.startTime,
    sessionEndTime    : gameresult.logInfo.result.endTime,
    sessionResult     : (gameresult.logInfo.result.gameResult || []).map(item => item.id),
    sessionStatus,
    users,
  };
}
