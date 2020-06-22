const _ = require('lodash');
const format = require('pg-format');
const moment = require('moment');
const pgPool = require('../lib/postgres');
const userService = require('./user-service');
const config = require('../config');
const logger = require('../lib/logger');
const { ERR_MSG_REASON } = require('../source/subscribe-constants');
const PG_MAX_RUNING_CONNECTION = config.FISH_MAX_CONNECTION || 1;
const NB_PROCESS_MSG = config.FISH_NB_PROCESS_MSG || 50;
const queueFishResult = [];
const queueFishResultLazerBoomMap = {};
const queueFishResultDragonMap = {};
let isThreadProcessDataRunning = false;
let pgNbOfRunningConnection = 0;
let forceProcess = false;
let threadProcessDataInterval;
let funcCommitMessage;
let funcEmitErrorMessage;

const FISH_TABLE_TYPE_MAPPING = {
  1: 'normal',
  3: 'vip',
};
const FISH_SESSION_TYPE = {
  LAZER   : 'lazer',
  BOOM    : 'boom',
  DRAGON  : 'dragon',
};

/**
 * Handle the gameresult
 *
 * @param gameresult {Object} The gameresult object
 */
async function processData(gameresult, rawMsg) {
  debug(`Received new fishResult ${JSON.stringify(gameresult)}`);
  const fishResultData = await _collectFishResult(gameresult, rawMsg);
  const validFishResult = fishResultData.msg;

  if (validFishResult.isSkipped) {
    funcEmitErrorMessage(fishResultData, ERR_MSG_REASON.DATA_SKIPPED);
  } else {
    if (validFishResult.sessionType === FISH_SESSION_TYPE.LAZER || validFishResult.sessionType === FISH_SESSION_TYPE.BOOM) {
      _startThreadProcessDataLazerBoom(fishResultData);
    } else if (validFishResult.sessionType === FISH_SESSION_TYPE.DRAGON) {
      _startThreadProcessDataDragon(fishResultData);
    } else {
      queueFishResult.push(fishResultData);
      _startThreadProcessData();
      _startThreadProcessDataInterval();
    }
  }

  info(`Remaining data [length=${queueFishResult.length}]`);

  return fishResultData;
}

function getNbOfMessages() {
  return queueFishResult.length;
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
    info('Fish handler stopped');
    if (_.isFunction(cb)) {
      cb();
    }
  } else {
    info(`Remaining data [length=${queueFishResult.length}]`);
    setTimeout(() => { _checkStatusHandler(cb); }, 2000);
  }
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
 * Start a thread to process data
 */
async function _startThreadProcessData() {
  if (!isThreadProcessDataRunning) {
    debug('Start thread process data');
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
        _pgQueryBatchUpdate(queueFishResult.splice(0, NB_PROCESS_MSG), client, () => {
          info(`Remaining data [length=${queueFishResult.length}]`);
          // a client connection is just released, then continue to analyze/process these remaining data in queue
          pgNbOfRunningConnection--;
          _startThreadProcessData();
        });
      }
    }

    isThreadProcessDataRunning = false;
    debug('Stop thread process data');
  }

  return true;
}

/**
 * Make query database to insert/update data
 *
 * @param arrFishResult {Array}
 */
async function _pgQueryBatchUpdate(arrFishResult, client, onClientReleased) {
  debug(`Handling fishResult ${JSON.stringify(arrFishResult)}`);

  try {
    await _insertFishResult(arrFishResult, client);
    funcCommitMessage(arrFishResult[arrFishResult.length - 1].rawMsg);
    debug(`Successfully handle the fish result.`);
  } catch (err) {
    error(`Error when handling the fish result.`);
    error(`Error data: ${JSON.stringify(arrFishResult)}`);
    console.error(JSON.stringify(err));
    funcEmitErrorMessage(arrFishResult, ERR_MSG_REASON.DATA_INVALID);
  } finally {
    client.release();

    if (_.isFunction(onClientReleased)) {
      onClientReleased();
    }
  }

  return true;
}

async function _insertFishResult(arrFishResult, client) {
  /*
   * sample
   *   {
   *      'fish_result_20200621': []
   *   }
   */
  let tableNameAndDataMap = {};

  for (const fishResult of arrFishResult) {
    const {
      serviceId, sessionId, timestamp, sessionStatus, sessionType,
      userId, userType, userBrand, tableId, tableType, ticketId, betIds, fishIds, bulletIds,
      betAmount, winAmount, winloss, winFishIds, jpWinAmount, jpWinIds
    } = fishResult.msg;
    const tablePartitionName = `fish_result_${moment(timestamp).utc().format('YYYYMMDD')}`;
    tableNameAndDataMap[tablePartitionName] = tableNameAndDataMap[tablePartitionName] || [];
    tableNameAndDataMap[tablePartitionName].push([
      serviceId, sessionId, timestamp, sessionStatus, sessionType,
      userId, userType, userBrand, tableId, tableType, ticketId, format('{%s}', betIds), format('{%s}', fishIds), format('{%s}', bulletIds),
      betAmount, winAmount, winloss, format('{%s}', winFishIds), jpWinAmount, format('{%s}', jpWinIds)
    ]);
  }

  for (let tableName in tableNameAndDataMap) {
    const insertFishResultValues = tableNameAndDataMap[tableName];
    const insertFishResultDetailQuery =
      format(`INSERT INTO ${tableName}(service_id, session_id, session_timestamp, session_status, session_type,
        user_id, user_type, user_brand, table_id, table_type, ticket_id, bet_ids, fish_ids, bullet_ids,
        total_bet_amount, total_win_amount, total_winloss, win_fish_ids, total_jp_win_amount, total_jp_win_ids)
      VALUES %L`, insertFishResultValues);
    await client.query(insertFishResultDetailQuery);
  }

  return true;
}

/**
 *
 * @param gameresult
 * @param gameresult.logInfo
 * @param gameresult.logInfo.result
 * @param gameresult.logInfo.result.betAmt            [Bullet] Bet amount
 * @param gameresult.logInfo.result.skillBetAmt       [Lazer/Boom] Bet amount
 * @param gameresult.logInfo.result.totalGoldUserFire [Dragon] Total bet amount
 */
async function _collectFishResult(gameresult, rawMsg) {
  gameresult = gameresult || {};
  gameresult.logInfo = gameresult.logInfo || {};
  gameresult.logInfo.result = gameresult.logInfo.result || {};

  await userService.populateBasicUser(gameresult);

  let serviceId = gameresult.internal || '';
  let sessionStatus = 'unknown';
  let betAmount = gameresult.logInfo.result.betAmt || gameresult.logInfo.result.skillBetAmt || gameresult.logInfo.result.totalGoldUserFire || 0;
  let winAmount = gameresult.logInfo.result.winAmount || gameresult.logInfo.result.totalGoldWin || 0;
  let winloss = (winAmount - betAmount) || 0;
  let tableType = FISH_TABLE_TYPE_MAPPING[gameresult.logInfo.result.gameServerKind] || 'unknown';
  let jpWinAmount = 0;
  let jpWinIds = [];
  let betIds = [];
  let bulletIds = [];
  let fishIds = [];
  let winFishIds = [];
  let ticketId = gameresult.logInfo.result.ticketId2 || 'unknown';
  const sessionType = _getSessionType(gameresult);
  let isFinishedDragon = false;

  /* service id */
  if (serviceId.toString() === '19999') { // hotfix for game
    serviceId = '1999';
  }

  /* session status */
  if (gameresult.logInfo.result.status) {
    sessionStatus = gameresult.logInfo.result.status.toLowerCase();
  } else {
    sessionStatus = winloss > 0   ? 'win'  : sessionStatus;
    sessionStatus = winloss < 0   ? 'lose' : sessionStatus;
    sessionStatus = winloss === 0 ? 'draw' : sessionStatus;
  }

  /* bet id */
  if (gameresult.logInfo.result.betId) {
    betIds.push(gameresult.logInfo.result.betId);
  }

  /* bullet id */
  if (gameresult.logInfo.result.bulletID2) {
    bulletIds.push(gameresult.logInfo.result.bulletID2);
  }

  /* dragon */
  if (sessionType === FISH_SESSION_TYPE.DRAGON) {
    tableType = 'vip';
    fishIds = [32];
  } else {
    fishIds = [gameresult.logInfo.result.fishKind];

    /* winFishIds */
    if (winAmount > 0) {
      winFishIds = fishIds;
    }
  }
  if (gameresult.requestType === 'DragonBallInfo') {
    isFinishedDragon = true;
  }

  /* jackpot -> only dragon */
  if (!_.isEmpty(gameresult.logInfo.result.jackpotInfo)) {
    for (const jpInfo of gameresult.logInfo.result.jackpotInfo) {
      jpWinAmount += jpInfo.jackpotAmount;
      jpWinIds.push(jpInfo.jackpotId);
    }

    winFishIds = fishIds;
  }

  const validFishResult = {
    serviceId,
    sessionId            : gameresult.playSessionId,
    sessionStatus,
    sessionType,
    timestamp            : gameresult.timeUTC,
    ticketId,
    userId               : gameresult.userId,
    userType             : gameresult.userType,
    userBrand            : gameresult.userBrand,
    betIds,
    fishIds,
    winFishIds,
    bulletIds,
    betAmount,
    winAmount,
    winloss,
    tableId              : gameresult.logInfo.result.desk || 'unknown',
    tableType,
    jpWinAmount,
    jpWinIds,
    dragonRound          : gameresult.logInfo.result.dragonRound,
    isFinishedDragon,
    isSkipped            : _ignoreFishResult(gameresult),
  };

  return {
    rawMsg,
    msg               : validFishResult,
    transformVersion  : '0.1',
  };
}

/**
 * Ignore if
 *  - ...
 *
 * @param gameresult
 */
function _ignoreFishResult(gameresult) {
  return false;
}

function _getSessionType(gameresult) {
  let sessionType = '';
  let skillEffect = gameresult.logInfo.result.skillEffect;
  skillEffect = _.isString(skillEffect) ? skillEffect.toLowerCase() : '';

  if (skillEffect) {
    if (skillEffect.startsWith(FISH_SESSION_TYPE.LAZER)) {
      sessionType = FISH_SESSION_TYPE.LAZER;
    } else if (skillEffect.startsWith(FISH_SESSION_TYPE.BOOM)) {
      sessionType = FISH_SESSION_TYPE.BOOM;
    } else {
      sessionType = skillEffect;
    }
  } else if (gameresult.requestType === 'DragonBallInfo' || gameresult.logInfo.result.fishKind === 32) {
    sessionType = FISH_SESSION_TYPE.DRAGON;
  } else {
    sessionType = 'bullet';
  }

  return sessionType;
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

function _startThreadProcessDataLazerBoom(fishResultData) {
  const validFishResult = fishResultData.msg;
  /* lazer/boom, there is one bullet id */
  const bulletId = validFishResult.bulletIds[0];

  queueFishResultLazerBoomMap[bulletId] = queueFishResultLazerBoomMap[bulletId] || {};
  queueFishResultLazerBoomMap[bulletId].queue = queueFishResultLazerBoomMap[bulletId].queue || [];
  queueFishResultLazerBoomMap[bulletId].queue.push(fishResultData);

  if (queueFishResultLazerBoomMap[bulletId].thread) {
    clearTimeout(queueFishResultLazerBoomMap[bulletId].thread);
  }

  queueFishResultLazerBoomMap[bulletId].thread = setTimeout(() => {
    const firstFishResultData = queueFishResultLazerBoomMap[bulletId].queue.shift();
    firstFishResultData.msg.sessionStatus = 'win';
    for (const fishResult of queueFishResultLazerBoomMap[bulletId].queue) {
      firstFishResultData.msg.winAmount += fishResult.msg.winAmount;
      firstFishResultData.msg.winloss += fishResult.msg.winloss;
      firstFishResultData.msg.fishIds = firstFishResultData.msg.fishIds.concat(fishResult.msg.fishIds);
      firstFishResultData.msg.winFishIds = firstFishResultData.msg.winFishIds.concat(fishResult.msg.winFishIds);
    }
    queueFishResultLazerBoomMap[bulletId].queue = [];

    queueFishResult.push(firstFishResultData);
    _startThreadProcessData();
    _startThreadProcessDataInterval();
  }, 2000);
}

function _startThreadProcessDataDragon(fishResultData) {
  const validFishResult = fishResultData.msg;
  /* dragon, the same dragonRound */
  const userId = validFishResult.userId;
  const dragonRound = validFishResult.dragonRound;
  const queueFishResultDragonMapKey = `${userId}_${dragonRound}`;

  queueFishResultDragonMap[queueFishResultDragonMapKey] = queueFishResultDragonMap[queueFishResultDragonMapKey] || {};
  queueFishResultDragonMap[queueFishResultDragonMapKey].queue = queueFishResultDragonMap[queueFishResultDragonMapKey].queue || [];
  queueFishResultDragonMap[queueFishResultDragonMapKey].queue.push(fishResultData);

  if (validFishResult.isFinishedDragon) {
    const lastFishResultData = queueFishResultDragonMap[queueFishResultDragonMapKey].queue.pop();
    for (const fishResult of queueFishResultDragonMap[queueFishResultDragonMapKey].queue) {
      if (!_.isEmpty(fishResult.msg.betIds) && !lastFishResultData.msg.betIds.includes(fishResult.msg.betIds[0])) {
        lastFishResultData.msg.betIds.push(fishResult.msg.betIds[0]);
      }
      lastFishResultData.msg.bulletIds = lastFishResultData.msg.bulletIds.concat(fishResult.msg.bulletIds);
    }
    queueFishResultDragonMap[queueFishResultDragonMapKey].queue = [];

    queueFishResult.push(lastFishResultData);
    _startThreadProcessData();
    _startThreadProcessDataInterval();
  }
}

function info(msg) {
  logger.logInfo(`[Fish] ${msg}`);
}

function error(msg) {
  logger.logError(`[Fish] ${msg}`);
}

function debug(msg) {
  logger.logDebug(`[Fish] ${msg}`);
}