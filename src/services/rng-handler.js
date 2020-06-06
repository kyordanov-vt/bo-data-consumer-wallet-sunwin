const _ = require('lodash');
const format = require('pg-format');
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
function processData(rngResult) {
  process.nextTick(async () => {
    log(`Received new rngResult ${JSON.stringify(rngResult)}`);
    const validRNGResult = await _collectRNGResult(rngResult);

    if (_.isObject(validRNGResult) && !_.isEmpty(validRNGResult)) {
      queueRNGResult.push(validRNGResult);
      _startThreadProcessData();
    } else {
      // log(`Skip rng data.`);
    }
  });
}

/**
 * Periodically each 2 seconds, check status of handler
 *
 * The queue data is empty and the number of running postgres connection is 0
 *
 * @param cb
 */
function stop(cb) {
  setTimeout(() => { checkStatusHandler(cb); }, 0);
}

function checkStatusHandler(cb) {
  if (_.isEmpty(queueRNGResult) && pgNbOfRunningConnection === 0) {
    error('RNG stopped');
    if (_.isFunction(cb)) {
      cb();
    }
  } else {
    error(`Remaining data [length=${queueRNGResult.length}]`);
    setTimeout(() => { checkStatusHandler(cb); }, 2000);
  }
}

module.exports = {
  processData,
  stop,
};

/**
 * Start a thread to process data
 */
async function _startThreadProcessData() {
  if (!isThreadProcessDataRunning) {
    log('Start thread process data');
    isThreadProcessDataRunning = true;

    while(!_.isEmpty(queueRNGResult) && pgNbOfRunningConnection < PG_MAX_RUNING_CONNECTION) {
      let client;

      try {
        client = await pgPool.connect();
        pgNbOfRunningConnection++;
      } catch (err) {
        error(err);
      }

      if (client) {
        /* run async -> not await */
        log(`Remaining data [length=${queueRNGResult.length}]`);
        _pgQueryBatchUpdate(queueRNGResult.shift(), client, () => {
          // a client connection is just released, then continue to analyze/process these remaining data in queue
          pgNbOfRunningConnection--;
          _startThreadProcessData();
        });
      }
    }

    isThreadProcessDataRunning = false;
    log('Stop thread process data');
  }

  return true;
}

/**
 * Make query database to insert/update data
 *
 * @param rngResult {Object}
 */
async function _pgQueryBatchUpdate(rngResult, client, onClientReleased) {
  log(`Handling rngResult ${JSON.stringify(rngResult)}`);

  try {
    await client.query('BEGIN');
    await _insertRNGResult(rngResult, client);
    await client.query('COMMIT');
    log(`Successfully handle the rng result.`);
  } catch (err) {
    error(`Error when handling the rng result. Rollback.`);
    error(`Error data: ${JSON.stringify(rngResult)}`);
    error(err);
    await client.query('ROLLBACK');
  } finally {
    client.release();

    if (_.isFunction(onClientReleased)) {
      onClientReleased();
    }
  }

  return true;
}

async function _insertRNGResult(rngResult, client) {
  const {
    serviceId, sessionId, sessionStartTime, sessionEndTime, sessionResult
  } = rngResult;

  const insertRNGResultValues = [];

  for (const user of rngResult.users) {
    const {
      userId, userType, userBrand, sessionStatus,
      totalBetAmount, totalWinAmount, totalWinloss, totalNormalWinAmount,
      totalJpWinAmount, totalJpWinIds, totalJpWinGateIds, betInfo, metadata
    } = user;

    insertRNGResultValues.push([
      serviceId, sessionId, sessionStartTime, sessionEndTime, JSON.stringify(sessionResult), sessionStatus,
      userId, userType, userBrand,
      totalBetAmount, totalWinAmount, totalWinloss, totalNormalWinAmount,
      totalJpWinAmount, format('{%s}', totalJpWinIds), format('{%s}', totalJpWinGateIds), JSON.stringify(betInfo), JSON.stringify(metadata)
    ]);
  }

  const insertRNGResultQuery =
    format(`INSERT INTO rng_result_primary(service_id, session_id, session_start_time, session_end_time, session_result, session_status,
      user_id, user_type, user_brand,
      total_bet_amount, total_win_amount, total_winloss, total_normal_win_amount,
      total_jp_win_amount, total_jp_win_ids, total_jp_win_gate_ids, bet_info, metadata)
    VALUES %L`, insertRNGResultValues);

  return await client.query(insertRNGResultQuery);
}

async function _collectRNGResult(gameresult) {
  gameresult = gameresult || {};
  gameresult.logInfo = gameresult.logInfo || {};
  gameresult.logInfo.result = gameresult.logInfo.result || {};

  if (_ignoreRNGResult(gameresult)) {
    return null;
  }

  const serviceId = gameresult.internal;
  let users = [];

  for (const playerLog of gameresult.logInfo.result.playerLogs) {
    const userId = playerLog.playerId;
    const totalBetAmount = playerLog.totalBet;
    const totalWinAmount = playerLog.totalWin;
    const totalJpWinAmount = playerLog.jackpotWinAmount || 0;
    const totalWinloss = totalWinAmount - totalBetAmount;
    const totalNormalWinAmount = totalWinAmount - totalJpWinAmount;
    let sessionStatus = 'unknown';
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
    let metadata = {};

    if (!_.isEmpty(gameresult.logInfo.result.jackpotInfo)) {
      for (const jpInfo of gameresult.logInfo.result.jackpotInfo) {
        if (_.isArray(jpInfo.playerInfos)) {
          const plInfo = jpInfo.playerInfos.find(item => item.playerId === userId);
          if (_.isObject(plInfo) && !_.isEmpty(plInfo)) {
            totalJpWinIds.push(jpInfo.jackpotId);
            totalJpWinGateIds.push(jpInfo.gateType);
          }
        }  else if (jpInfo.userId && jpInfo.userId === userId) {
          totalJpWinIds.push(jpInfo.jackpotId);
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

    /* metadata */
    if (serviceId === '5998') { // baucua
      metadata = {
        beginSeqJp : playerLog.beginSeqJp,
        endSeqJp   : playerLog.endSeqJp,
        jpTn       : gameresult.logInfo.result.jpTn,
      };
    }

    const userInfo = await userService.populateBasicUser({ userId });

    users.push({
      userId,
      userType          : userInfo.userType,
      userBrand         : userInfo.userBrand,
      sessionStatus,
      betInfo,
      totalBetAmount,
      totalWinAmount,
      totalWinloss,
      totalNormalWinAmount,
      totalJpWinAmount,
      totalJpWinIds,
      totalJpWinGateIds,
      metadata,
    });
  }

  let sessionResult = [];
  if (gameresult.logInfo.result.gameResult) {
    sessionResult = gameresult.logInfo.result.gameResult;
  } else if (gameresult.logInfo.result.crBankerObj && gameresult.logInfo.result.crPlayerObj) { // baccarat
    sessionResult.push({
      ...gameresult.logInfo.result.crBankerObj,
      name: 'banker'
    });
    sessionResult.push({
      ...gameresult.logInfo.result.crPlayerObj,
      name: 'player'
    });
  }

  return {
    serviceId,
    sessionId         : gameresult.logInfo.result.gameNum,
    sessionStartTime  : gameresult.logInfo.result.startTime,
    sessionEndTime    : gameresult.logInfo.result.endTime,
    sessionResult,
    users,
  };
}

/**
 * Ignore if
 *  - playerLogs is empty
 *  - ...
 *
 * @param gameresult
 */
function _ignoreRNGResult(gameresult) {
  const userType = gameresult.userType ? gameresult.userType.toLowerCase() : '';
  return !_.isArray(gameresult.logInfo.result.playerLogs) || _.isEmpty(gameresult.logInfo.result.playerLogs);
}

function log(msg) {
  console.log(`[RNG] ${msg}`);
}

function error(msg) {
  console.error(`[RNG] ${msg}`);
}
