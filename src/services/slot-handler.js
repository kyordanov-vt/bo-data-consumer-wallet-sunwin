const _ = require('lodash');
const format = require('pg-format');
const utils = require('../lib/utils');
const pgPool = require('../lib/postgres');
const userService = require('./user-service');
const PG_MAX_RUNING_CONNECTION = 20;
const NB_PROCESS_MSG = 50;
const queueSlotResult = [];
let isThreadProcessDataRunning = false;
let pgNbOfRunningConnection = 0;
let forceProcess = false;
let threadProcessDataInterval;

const SLOT_MODE_MAPPING = {
  'NormalGame'      : 'normal',
  'FreeGame'        : 'free',
  'FreeGameOption'  : 'free_option',
  'BonusGame'       : 'bonus',
  'GambleGame'      : 'gamble',
  'LightningGame'   : 'lightning',
  'PowerUpGame'     : 'power_up',
};
const SLOT_MODE_MATRIX_FIELD_MAPPING = { // the result by code
  'NormalGame'      : ['normalMatrixCode'],
  'FreeGame'        : ['freeMatrixCode'],
  'FreeGameOption'  : ['selectedOption'],
  'BonusGame'       : ['bonusMatrix'], // specific TXBX, it's in extraData.bonusMatrixCode
  'LightningGame'   : ['extraData', 'lightningMatrixCode'],
  // 'GambleGame'   // not exists in this action
  // 'PowerUpGame'  // not exists in this action
};
const SLOT_MODE_MATRIX_FORMAT_FIELD_MAPPING = { // the format of result
  'NormalGame'      : ['normalGameTableFormat'],
  'FreeGame'        : ['freeGameTableFormat'],
  'BonusGame'       : ['bonusGameTableFormat'],
  'LightningGame'   : ['extraData', 'lightningMatrixFormat'],
  // 'GambleGame'   // not exists in this action
  // 'PowerUpGame'  // not exists in this action
};
const SLOT_MODE_MATRIX_NAME_FIELD_MAPPING = { // the result by name
  'NormalGame'      : ['normalMatrixName'],
  'FreeGame'        : ['freeMatrixName'],
  'BonusGame'       : ['extraData', 'bonusMatrixName'], // not exists in this action, except TXBX
  'LightningGame'   : ['extraData', 'lightningMatrixName'],
  'GambleGame'      : ['extraData', 'sysSelected'],
  // 'PowerUpGame'     : '', // TODO ask QC floor 3
};
const SLOT_MODE_MATRIX_SELECTION_FIELD_MAPPING = { // the selection matrix of user
  'GambleGame'      : ['extraData', 'userSelected'],
};
const SLOT_ACTION = {
  NORMAL_GAME: 'NormalGame'
};

/**
 * Handle the slot gameresult
 *
 * @param slotResult {Object} The slot gameresult object
 */
function processData(slotResult) {
  process.nextTick(async () => {
    log(`Received new slotResult ${JSON.stringify(slotResult)}`);
    const validSlotResult = await _collectSlotResult(slotResult);

    if (_.isObject(validSlotResult) && !_.isEmpty(validSlotResult)) {
      queueSlotResult.push(validSlotResult);
      _startThreadProcessData();
      _startThreadProcessDataInterval();
    } else {
      // error(`Skip slot data.`);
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
  if (_.isEmpty(queueSlotResult) && pgNbOfRunningConnection === 0) {
    error('Slot stopped');
    if (_.isFunction(cb)) {
      cb();
    }
  } else {
    error(`Remaining data [length=${queueSlotResult.length}]`);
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

    while(!_.isEmpty(queueSlotResult) && (queueSlotResult.length >= NB_PROCESS_MSG || forceProcess) && pgNbOfRunningConnection < PG_MAX_RUNING_CONNECTION) {
      let client;

      try {
        client = await pgPool.connect();
        pgNbOfRunningConnection++;
      } catch (err) {
        error(err);
      }

      if (client) {
        log(`Remaining data [length=${queueSlotResult.length}]`);
        _pgQueryBatchUpdate(queueSlotResult.splice(0, NB_PROCESS_MSG), client, () => {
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
 * @param arrSlotResult {Array}
 */
async function _pgQueryBatchUpdate(arrSlotResult, client, onClientReleased) {
  log(`Handling slotResult ${JSON.stringify(arrSlotResult)}`);

  try {
    log('Creating/Updating data.');
    await _insertOrUpdateSlotResult(arrSlotResult, client);

    log('Creating detail data.');
    await _insertSlotResultDetail(arrSlotResult, client);
    log(`Successfully handle the slot result.`);
  } catch (err) {
    error(`Error when handling the slot result.`);
    error(`Error data: ${JSON.stringify(arrSlotResult)}`);
    error(err);
  } finally {
    client.release();

    if (_.isFunction(onClientReleased)) {
      onClientReleased();
    }
  }

  return true;
}

async function _insertOrUpdateSlotResult(arrSlotResult, client) {
  let updateSlotResultMap = new Map();
  const insertSlotResultValues = [];

  for (const slotResult of arrSlotResult) {
    updateSlotResultMap.set(slotResult.sessionId, slotResult);
  }

  for (const slotResult of updateSlotResultMap.values()) {
    const {
      sessionId, serviceId, timestamp, timestampInDate, sessionStatus,
      userId, userType, userBrand, betId, totalBetAmount, totalWinAmount, totalWinloss, totalNormalWinAmount,
      totalFreeWinAmount, totalBonusWinAmount, totalJpWinAmount, totalJpWinIds
    } = slotResult;

    insertSlotResultValues.push([
      sessionId, serviceId, timestamp, timestampInDate, sessionStatus,
      userId, userType, userBrand, betId, totalBetAmount,
      totalWinAmount, totalWinloss, totalNormalWinAmount,
      totalFreeWinAmount, totalBonusWinAmount, totalJpWinAmount, format('{%s}', totalJpWinIds)
    ]);
  }

  const insertSlotResultDetailQuery =
    format(`INSERT INTO slot_result_primary (session_id, service_id, session_timestamp, session_timestamp_in_date, session_status,
      user_id, user_type, user_brand, bet_id, total_bet_amount,
      total_win_amount, total_winloss, total_normal_win_amount,
      total_free_win_amount, total_bonus_win_amount, total_jp_win_amount, total_jp_win_ids)
    VALUES %L`, insertSlotResultValues);

  return await client.query(insertSlotResultDetailQuery);
}

async function _insertSlotResultDetail(arrSlotResult, client) {
  const insertSlotResultValues = [];

  for (const slotResult of arrSlotResult) {
    let {
      sessionId, serviceId, mode, timestamp, matrixFormat, matrixName, matrixResult,
      matrix, totalWinAmount, winAmount, remainingFreeSpins, remainingBonusSpins, extraData
    } = slotResult;

    insertSlotResultValues.push([
      sessionId, serviceId, mode, timestamp, format('{%s}', matrixFormat), format('{%s}', matrixName), format('{%s}', matrixResult),
      format('{%s}', matrix), totalWinAmount, winAmount, remainingFreeSpins, remainingBonusSpins, JSON.stringify(extraData)
    ]);
  }

  const insertSlotResultDetailQuery =
    format(`INSERT INTO slot_result_detail_primary(session_id, service_id, mode, timestamp, matrix_format, matrix_name, matrix_result,
      matrix, total_win_amount, win_amount, remaining_free_spins, remaining_bonus_spins, extra_data)
    VALUES %L`, insertSlotResultValues);

  return await client.query(insertSlotResultDetailQuery);
}

async function _collectSlotResult(gameresult) {
  gameresult = gameresult || {};
  gameresult.logInfo = gameresult.logInfo || {};
  gameresult.logInfo.result = gameresult.logInfo.result || {};
  gameresult.logInfo.result.extraData = gameresult.logInfo.result.extraData || {};

  await userService.populateBasicUser(gameresult);

  if (_ignoreSlotResult(gameresult)) {
    return null;
  }

  const totalBetAmount = gameresult.logInfo.result.betAmt;
  const totalWinAmount = gameresult.logInfo.result.totalWinAmount;
  const totalWinloss = totalWinAmount - totalBetAmount;
  let sessionStatus = 'unknown';
  sessionStatus = totalWinloss > 0 ? 'win'  : sessionStatus;
  sessionStatus = totalWinloss < 0 ? 'lose' : sessionStatus;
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

  let winAmount = gameresult.logInfo.result.lastWinAmount;
  if (SLOT_ACTION.NORMAL_GAME === gameresult.action) {
    winAmount = gameresult.logInfo.result.normalWinAmount;
  }

  let matrixResult = getMatrixResult(gameresult);

  let matrixName = utils.getValueField(gameresult.logInfo.result, SLOT_MODE_MATRIX_NAME_FIELD_MAPPING[gameresult.action]) || [];
  if (!_.isArray(matrixName)) { /* action: GambleGame, matrixName is a string type */
    matrixName = [matrixName];
  }

  let matrix = utils.getValueField(gameresult.logInfo.result, SLOT_MODE_MATRIX_SELECTION_FIELD_MAPPING[gameresult.action]) || [];
  if (!_.isArray(matrix)) { /* action: GambleGame, matrix is a string type */
    matrix = [matrix];
  }

  return {
    serviceId            : gameresult.internal,
    sessionId            : gameresult.playSessionId,
    sessionStatus        : sessionStatus,
    timestamp            : gameresult.timeUTC,
    timestampInDate      : utils.parseToDateColumn(gameresult.timeUTC),
    mode                 : SLOT_MODE_MAPPING[gameresult.action] || 'unknown',
    matrixFormat         : utils.getValueField(gameresult.logInfo.result, SLOT_MODE_MATRIX_FORMAT_FIELD_MAPPING[gameresult.action]) || [],
    matrixName,
    matrixResult,
    matrix,
    totalWinAmount       : gameresult.logInfo.result.totalWinAmount,
    winAmount,
    remainingFreeSpins   : gameresult.logInfo.result.freeGameRemain,
    remainingBonusSpins  : gameresult.logInfo.result.bonusGameRemain,
    userId               : gameresult.userId,
    userType             : gameresult.userType,
    userBrand            : gameresult.userBrand,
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
    extraData            : gameresult.logInfo.result.extraData,
  };
}

/**
 * Ignore if
 *  - nothing for now
 *
 * @param gameresult
 */
function _ignoreSlotResult(gameresult) {
  return false;
}

function getMatrixResult(gameresult) {
  let matrixResult = utils.getValueField(gameresult.logInfo.result, SLOT_MODE_MATRIX_FIELD_MAPPING[gameresult.action]) || [];

  /* specific TXBX */
  if (gameresult.internal === '9994') {
    matrixResult = gameresult.logInfo.result.extraData.bonusMatrixCode;
  }

  if (!_.isArray(matrixResult)) { /* action: FreeGameOption, matrixResult is a number type */
    matrixResult = [matrixResult];
  }

  return matrixResult;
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
    if (queueSlotResult.length === 0) {
      clearInterval(threadProcessDataInterval);
    } else {
      forceProcess = true;
      _startThreadProcessData();
      forceProcess = false;
    }
  }, 2000);
}

function log(msg) {
  console.log(`[Slot] ${msg}`);
}

function error(msg) {
  console.error(`[Slot] ${msg}`);
}
