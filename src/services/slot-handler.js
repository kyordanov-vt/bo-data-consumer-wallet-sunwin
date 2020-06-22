const _ = require('lodash');
const format = require('pg-format');
const utils = require('../lib/utils');
const pgPool = require('../lib/postgres');
const userService = require('./user-service');
const logger = require('../lib/logger');
const { ERR_MSG_REASON } = require('../source/subscribe-constants');
const PG_MAX_RUNING_CONNECTION = 1; // TODO FIXME trigger insert parallel, problem: deadlock detected
const NB_PROCESS_MSG = 50;
const queueSlotResult = [];
let isThreadProcessDataRunning = false;
let pgNbOfRunningConnection = 0;
let forceProcess = false;
let threadProcessDataInterval;
let funcCommitMessage;
let funcEmitErrorMessage;

const SLOT_MODE_MAPPING = {
  'NormalGame'      : 'normal',
  'FreeGame'        : 'free',
  'FreeGameOption'  : 'free_option',
  'BonusGame'       : 'bonus',
  'GambleGame'      : 'gamble',
  'LightningGame'   : 'lightning',
  'PowerUpGame'     : 'power_up',
};
const SLOT_MODE_MATRIX_FORMAT_FIELD_MAPPING = { // the format of result
  'NormalGame'      : ['normalGameTableFormat'],
  'FreeGame'        : ['freeGameTableFormat'],
  'BonusGame'       : ['bonusGameTableFormat'],
  'LightningGame'   : ['extraData', 'lightningMatrixFormat'],
  // 'GambleGame'   // not exists in this action
  // 'PowerUpGame'  // not exists in this action
};
const SLOT_ACTION = {
  NORMAL      : 'NormalGame',
  FREE        : 'FreeGame',
  FREE_OPTION : 'FreeGameOption',
  BONUS       : 'BonusGame',
  GAMBLE      : 'GambleGame',
  LIGHTNING   : 'LightningGame',
  POWER_UP    : 'PowerUpGame',
};

/**
 * Handle the slot gameresult
 *
 * @param slotResult {Object} The slot gameresult object
 */
async function processData(slotResult, rawMsg) {
  logger.logDebug(`Received new slotResult %j`, slotResult);
  logger.logInfo(`Remaining data [length=%s]`, queueSlotResult.length);
  const slotResultData = await _collectSlotResult(slotResult);
  const validSlotResult = slotResultData.msg;

  if (validSlotResult.isSkipped) {
    funcEmitErrorMessage(slotResultData, ERR_MSG_REASON.DATA_SKIPPED);
  } else {
    queueSlotResult.push(slotResultData);
    _startThreadProcessData();
    _startThreadProcessDataInterval();
  }

  return slotResultData;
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
    logger.logInfo('Slot handler stopped');
    if (_.isFunction(cb)) {
      cb();
    }
  } else {
    logger.logInfo(`Remaining data [length=%s]`, queueSlotResult.length);
    setTimeout(() => { _checkStatusHandler(cb); }, 2000);
  }
}

function getNbOfMessages() {
  return queueSlotResult.length;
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
    logger.logDebug('Start thread process data');
    isThreadProcessDataRunning = true;

    while(!_.isEmpty(queueSlotResult) && (queueSlotResult.length >= NB_PROCESS_MSG || forceProcess) && pgNbOfRunningConnection < PG_MAX_RUNING_CONNECTION) {
      let client;

      try {
        client = await pgPool.connect();
        pgNbOfRunningConnection++;
      } catch (err) {
        console.error(err);
      }

      if (client) {
        _pgQueryBatchUpdate(queueSlotResult.splice(0, NB_PROCESS_MSG), client, () => {
          logger.logInfo(`Remaining data [length=%s]`, queueSlotResult.length);
          // a client connection is just released, then continue to analyze/process these remaining data in queue
          pgNbOfRunningConnection--;
          _startThreadProcessData();
        });
      }
    }

    isThreadProcessDataRunning = false;
    logger.logDebug('Stop thread process data');
  }

  return true;
}

/**
 * Make query database to insert/update data
 *
 * @param arrSlotResult {Array}
 */
async function _pgQueryBatchUpdate(arrSlotResult, client, onClientReleased) {
  logger.logDebug(`Handling slotResult %j`, arrSlotResult);

  try {
    await _insertOrUpdateSlotResult(arrSlotResult, client);
    await _insertSlotResultDetail(arrSlotResult, client);
    funcCommitMessage(arrSlotResult[arrSlotResult.length - 1].rawMsg);
    logger.logDebug(`Successfully handle the slot result.`);
  } catch (err) {
    logger.logError(`Error when handling the slot result.`);
    console.error(err);
    logger.logError(`Error data: %j`, arrSlotResult);
  } finally {
    client.release();

    if (_.isFunction(onClientReleased)) {
      onClientReleased();
    }
  }

  return true;
}

async function _insertOrUpdateSlotResult(arrSlotResultData, client) {
  let updateSlotResultMap = new Map();
  const insertSlotResultValues = [];

  for (const slotResultData of arrSlotResultData) {
    updateSlotResultMap.set(slotResultData.msg.sessionId, slotResultData);
  }

  for (const slotResultData of updateSlotResultMap.values()) {
    const {
      sessionId, serviceId, timestamp, timestampInDate, sessionStatus,
      userId, userType, userBrand, betId, totalBetAmount, totalWinAmount, totalWinloss, totalNormalWinAmount,
      totalFreeWinAmount, totalBonusWinAmount, totalJpWinAmount, totalJpWinIds
    } = slotResultData.msg;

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

async function _collectSlotResult(gameresult, rawMsg) {
  gameresult = gameresult || {};
  gameresult.logInfo = gameresult.logInfo || {};
  gameresult.logInfo.result = gameresult.logInfo.result || {};
  gameresult.logInfo.result.extraData = gameresult.logInfo.result.extraData || {};

  await userService.populateBasicUser(gameresult);

  let betId = gameresult.logInfo.result.betId;
  let extraBet = gameresult.logInfo.result.extraData.extraBet;
  if (_.isString(extraBet) && !_.isEmpty(extraBet)) {
    extraBet = extraBet.split(';')[0];

    if (!_.isEmpty(extraBet)) {
      betId = (parseInt(extraBet) + parseInt(betId)).toString();
    }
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

  /* jackpot */
  if (!_.isEmpty(gameresult.logInfo.result.jackpotInfo)) {
    for (const jpInfo of gameresult.logInfo.result.jackpotInfo) {
      totalJpWinAmount += jpInfo.jackpotAmount;
      totalJpWinIds.push(jpInfo.jackpotId);
    }
  }

  /* last win amount */
  let winAmount = gameresult.logInfo.result.lastWinAmount;
  if (SLOT_ACTION.NORMAL === gameresult.action) {
    winAmount = gameresult.logInfo.result.normalWinAmount;
  }

  const validSlotResult = {
    serviceId            : gameresult.internal,
    sessionId            : gameresult.playSessionId,
    sessionStatus        : sessionStatus,
    timestamp            : gameresult.timeUTC,
    timestampInDate      : utils.parseToDateColumn(gameresult.timeUTC),
    mode                 : SLOT_MODE_MAPPING[gameresult.action] || 'unknown',
    matrixFormat         : utils.getValueField(gameresult.logInfo.result, SLOT_MODE_MATRIX_FORMAT_FIELD_MAPPING[gameresult.action]) || [],
    matrixName           : _getMatrixName(gameresult),
    matrixResult         : _getMatrixCode(gameresult),
    matrix               : _getMatrixByUser(gameresult),
    totalWinAmount       : gameresult.logInfo.result.totalWinAmount,
    winAmount,
    remainingFreeSpins   : gameresult.logInfo.result.freeGameRemain,
    remainingBonusSpins  : gameresult.logInfo.result.bonusGameRemain,
    userId               : gameresult.userId,
    userType             : gameresult.userType,
    userBrand            : gameresult.userBrand,
    betId,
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
    isSkipped            : _ignoreSlotResult(gameresult),
  };

  return {
    rawMsg,
    msg               : validSlotResult,
    transformVersion  : '1.0',
  };
}

/**
 * Ignore if
 *  - nothing for now
 *
 * @param gameresult
 */
function _ignoreSlotResult(gameresult) {
  const userId = gameresult.userId ? gameresult.userId.toLowerCase() : '';
  const userType = gameresult.userType ? gameresult.userType.toLowerCase() : '';
  return (userId && userId.includes('botslot')) || (userType === 'bot');
}

function _getMatrixByUser(gameresult) {
  let matrixByUser = [];

  switch (gameresult.action) {
    case SLOT_ACTION.NORMAL: {
      break;
    }
    case SLOT_ACTION.FREE: {
      break;
    }
    case SLOT_ACTION.FREE_OPTION: {
      break;
    }
    case SLOT_ACTION.BONUS: {
      break;
    }
    case SLOT_ACTION.LIGHTNING: {
      break;
    }
    case SLOT_ACTION.GAMBLE: {
      matrixByUser = [gameresult.logInfo.result.extraData.userSelected];
      break;
    }
    case SLOT_ACTION.POWER_UP: {
      break;
    }
  }

  return (matrixByUser || []).filter(item => !_.isEmpty(item));
}

function _getMatrixCode(gameresult) {
  let matrixCodeResult = [];

  switch (gameresult.action) {
    case SLOT_ACTION.NORMAL: {
      matrixCodeResult = gameresult.logInfo.result.normalMatrixCode;
      break;
    }
    case SLOT_ACTION.FREE: {
      matrixCodeResult = gameresult.logInfo.result.freeMatrixCode;
      break;
    }
    case SLOT_ACTION.FREE_OPTION: {
      matrixCodeResult = [gameresult.logInfo.result.selectedOption];
      break;
    }
    case SLOT_ACTION.BONUS: {
      matrixCodeResult = gameresult.logInfo.result.bonusMatrixCode || gameresult.logInfo.result.bonusMatrix;

      /* specific TXBX */
      if (gameresult.internal === '9994') {
        matrixCodeResult = gameresult.logInfo.result.extraData.bonusMatrixCode;
      }
      break;
    }
    case SLOT_ACTION.LIGHTNING: {
      matrixCodeResult = gameresult.logInfo.result.extraData.lightningMatrixCode;
      break;
    }
    case SLOT_ACTION.GAMBLE: {
      // not exists in this action
      break;
    }
    case SLOT_ACTION.POWER_UP: {
      // not exists in this action
      break;
    }
  }

  return (matrixCodeResult || []).filter(item => !_.isEmpty(item));
}

function _getMatrixName(gameresult) {
  let matrixNameResult = [];

  switch (gameresult.action) {
    case SLOT_ACTION.NORMAL: {
      matrixNameResult = gameresult.logInfo.result.normalMatrixName;
      break;
    }
    case SLOT_ACTION.FREE: {
      matrixNameResult = gameresult.logInfo.result.freeMatrixName;
      break;
    }
    case SLOT_ACTION.FREE_OPTION: {
      // not exists in this action
      break;
    }
    case SLOT_ACTION.BONUS: {
      matrixNameResult = gameresult.logInfo.result.bonusMatrixName || gameresult.logInfo.result.extraData.bonusMatrixName;
      break;
    }
    case SLOT_ACTION.LIGHTNING: {
      matrixNameResult = gameresult.logInfo.result.extraData.lightningMatrixName;
      break;
    }
    case SLOT_ACTION.GAMBLE: {
      matrixNameResult = [gameresult.logInfo.result.extraData.sysSelected];
      break;
    }
    case SLOT_ACTION.POWER_UP: {
      // not exists in this action
      break;
    }
  }

  return (matrixNameResult || []).filter(item => !_.isEmpty(item));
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
