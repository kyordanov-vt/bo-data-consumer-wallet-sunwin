const _ = require('lodash');
const format = require('pg-format');
const pgPool = require('../lib/postgres');
const userService = require('./user-service');
const PG_MAX_RUNING_CONNECTION = 10;
const NB_PROCESS_MSG = 5;
const queueFishResult = [];
let isThreadProcessDataRunning = false;
let pgNbOfRunningConnection = 0;
let forceProcess = false;
let threadProcessDataInterval;

const FISH_TABLE_TYPE_MAPPING = {
  1: 'normal',
  3: 'vip',
};

/**
 * Handle the gameresult
 *
 * @param gameresult {Object} The gameresult object
 */
function processData(gameresult) {
  process.nextTick(async () => {
    log(`Received new fishResult ${JSON.stringify(gameresult)}`);
    const validFishResult = await _collectFishResult(gameresult);

    if (_.isObject(validFishResult) && !_.isEmpty(validFishResult)) {
      queueFishResult.push(validFishResult);
      _startThreadProcessData();
      _startThreadProcessDataInterval();
    } else {
      // log(`Skip fish data.`);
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
  forceProcess = true;
  _startThreadProcessData();
  setTimeout(() => { _checkStatusHandler(cb); }, 0);
}

function _checkStatusHandler(cb) {
  if (_.isEmpty(queueFishResult) && pgNbOfRunningConnection === 0) {
    error('Fish stopped');
    if (_.isFunction(cb)) {
      cb();
    }
  } else {
    error(`Remaining data [length=${queueFishResult.length}]`);
    setTimeout(() => { _checkStatusHandler(cb); }, 2000);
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

    while(!_.isEmpty(queueFishResult) && (queueFishResult.length >= NB_PROCESS_MSG || forceProcess) && pgNbOfRunningConnection < PG_MAX_RUNING_CONNECTION) {
      let client;

      try {
        client = await pgPool.connect();
        pgNbOfRunningConnection++;
      } catch (err) {
        error(err);
      }

      if (client) {
        /* run async -> not await */
        log(`Remaining data [length=${queueFishResult.length}]`);
        _pgQueryBatchUpdate(queueFishResult.splice(0, NB_PROCESS_MSG), client, () => {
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
 * @param arrFishResult {Array}
 */
async function _pgQueryBatchUpdate(arrFishResult, client, onClientReleased) {
  log(`Handling fishResult ${JSON.stringify(arrFishResult)}`);

  try {
    await client.query('BEGIN');
    await _insertFishResult(arrFishResult, client);
    await client.query('COMMIT');
    log(`Successfully handle the fish result.`);
  } catch (err) {
    error(`Error when handling the fish result. Rollback.`);
    error(`Error data: ${JSON.stringify(fishResult)}`);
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

async function _insertFishResult(arrFishResult, client) {
  const insertFishResultValues = [];

  for (const fishResult of arrFishResult) {
    const {
      serviceId, sessionId, timestamp, sessionStatus,
      userId, userType, userBrand, tableId, tableType, betId, betAmount, winAmount, winloss,
      jpWinAmount, jpWinIds
    } = fishResult;

    insertFishResultValues.push([
      serviceId, sessionId, timestamp, sessionStatus,
      userId, userType, userBrand, tableId, tableType, format('{%s}', [betId]), betAmount,
      winAmount, winloss,
      jpWinAmount, format('{%s}', jpWinIds)
    ]);
  }

  const insertFishResultDetailQuery =
    format(`INSERT INTO fish_result_primary(service_id, session_id, session_timestamp, session_status,
      user_id, user_type, user_brand, table_id, table_type, bet_ids, total_bet_amount,
      total_win_amount, total_winloss,
      total_jp_win_amount, total_jp_win_ids)
    VALUES %L`, insertFishResultValues);

  return await client.query(insertFishResultDetailQuery);
}

async function _collectFishResult(gameresult) {
  gameresult = gameresult || {};
  gameresult.logInfo = gameresult.logInfo || {};
  gameresult.logInfo.result = gameresult.logInfo.result || {};

  await userService.populateBasicUser(gameresult);

  if (_ignoreFishResult(gameresult)) {
    return null;
  }

  let sessionStatus = 'Unknown';
  let betAmount = gameresult.logInfo.result.betAmt || gameresult.logInfo.result.totalGoldUserFire || 0;
  let winAmount = gameresult.logInfo.result.winAmount || gameresult.logInfo.result.totalGoldWin || 0;
  let winloss = (winAmount - betAmount) || 0;
  let tableType = FISH_TABLE_TYPE_MAPPING[gameresult.logInfo.result.gameServerKind] || 'Unknown';
  let jpWinAmount = 0;
  let jpWinIds = [];

  if (gameresult.logInfo.result.status) {
    sessionStatus = gameresult.logInfo.result.status.toLowerCase();
  } else {
    sessionStatus = winloss > 0   ? 'win'  : sessionStatus;
    sessionStatus = winloss < 0   ? 'lose' : sessionStatus;
    sessionStatus = winloss === 0 ? 'draw' : sessionStatus;
  }

  if (gameresult.requestType === 'DragonBallInfo') {
    tableType = 'vip';
  }

  if (!_.isEmpty(gameresult.logInfo.result.jackpotInfo)) {
    for (const jpInfo of gameresult.logInfo.result.jackpotInfo) {
      jpWinAmount += jpInfo.jackpotAmount;
      jpWinIds.push(jpInfo.jackpotId);
    }
  }

  return {
    serviceId            : gameresult.internal,
    sessionId            : gameresult.playSessionId,
    sessionStatus,
    timestamp            : gameresult.timeUTC,
    ticketId             : gameresult.logInfo.result.ticketId2,
    userId               : gameresult.userId,
    userType             : gameresult.userType,
    userBrand            : gameresult.userBrand,
    betId                : gameresult.logInfo.result.betId || -1,
    fishId               : gameresult.logInfo.result.fishID,
    bulletId             : gameresult.logInfo.result.bulletID2,
    betAmount,
    winAmount,
    winloss,
    tableId              : gameresult.logInfo.result.desk || 'Unknown',
    tableType,
    jpWinAmount,
    jpWinIds,
  };
}

/**
 * Ignore if
 *  - skill effect = lazer or boom AND winAmount <= 0
 *  - ...
 *
 * @param gameresult
 */
function _ignoreFishResult(gameresult) {
  /* skill effect */
  const ignoredSkillEffects = [ 'lazer', 'boom' ];
  const winAmount = gameresult.logInfo.result.winAmount || 0;
  let skillEffect = gameresult.logInfo.result.skillEffect;
  skillEffect = _.isString(skillEffect) ? skillEffect.toLowerCase() : '';
  const isIgnoreSkillEffect = (ignoredSkillEffects.find(ise => skillEffect.startsWith(ise)) || '').length > 0 && winAmount <= 0;
  return isIgnoreSkillEffect;
}

/**
 * Start an interval after 2seconds since received the latest data (ignore previous data)
 * For each 2 seconds, force process data until the list data is empty
 */
function _startThreadProcessDataInterval() {
  if (threadProcessDataInterval) {
    clearInterval(threadProcessDataInterval);
  }

  threadProcessDataInterval = setInterval(() => {
    if (queueFishResult.length === 0) {
      clearInterval(threadProcessDataInterval);
    } else {
      forceProcess = true;
      _startThreadProcessData();
      forceProcess = false;
    }
  }, 2000);
}

function log(msg) {
  console.log(`[Fish] ${msg}`);
}

function error(msg) {
  console.error(`[Fish] ${msg}`);
}
