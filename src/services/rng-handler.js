const _ = require('lodash');
const format = require('pg-format');
const pgPool = require('../lib/postgres');
const userService = require('./user-service');
const logger = require('../lib/logger');
const { ERR_MSG_REASON } = require('../source/subscribe-constants');
const PG_MAX_RUNING_CONNECTION = 10;
const queueRNGResult = [];
let isThreadProcessDataRunning = false;
let pgNbOfRunningConnection = 0;
let funcCommitMessage;
let funcEmitErrorMessage;

const CARD_CODE_ID_MAP = {
  'AH': 0,  '2H': 1,  '3H': 2,  '4H': 3,  '5H': 4,  '6H': 5,  '7H': 6,  '8H': 7,  '9H': 8,  'MH': 9,  'JH': 10, 'QH': 11, 'KH': 12,
  'AD': 13, '2D': 14, '3D': 15, '4D': 16, '5D': 17, '6D': 18, '7D': 19, '8D': 20, '9D': 21, 'MD': 22, 'JD': 23, 'QD': 24, 'KD': 25,
  'AC': 26, '2C': 27, '3C': 28, '4C': 29, '5C': 30, '6C': 31, '7C': 32, '8C': 33, '9C': 34, 'MC': 35, 'JC': 36, 'QC': 37, 'KC': 38,
  'AS': 39, '2S': 40, '3S': 41, '4S': 42, '5S': 43, '6S': 44, '7S': 45, '8S': 46, '9S': 47, 'MS': 48, 'JS': 49, 'QS': 50, 'KS': 51,
};

/**
 * Handle the rng gameresult
 *
 * @param rngResult {Object} The rng gameresult object
 */
async function processData(rngResult, rawMsg) {
  logger.logDebug(`Received new rngResult %j`, rngResult);
  logger.logInfo(`Remaining data [length=%s]`, queueRNGResult.length);
  const rngResultData = await _collectRNGResult(rngResult, rawMsg);

  if (_.isObject(rngResultData) && !_.isEmpty(rngResultData)) {
    queueRNGResult.push(rngResultData);
    _startThreadProcessData();
  } else {
    funcEmitErrorMessage(rngResultData, ERR_MSG_REASON.DATA_SKIPPED);
  }

  return rngResultData;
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
    logger.logInfo('RNG handler stopped');
    if (_.isFunction(cb)) {
      cb();
    }
  } else {
    logger.logInfo(`Remaining data [length=%s]`, queueRNGResult.length);
    setTimeout(() => { checkStatusHandler(cb); }, 2000);
  }
}

function getNbOfMessages() {
  return queueRNGResult.length;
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

    while(!_.isEmpty(queueRNGResult) && pgNbOfRunningConnection < PG_MAX_RUNING_CONNECTION) {
      let client;

      try {
        client = await pgPool.connect();
        pgNbOfRunningConnection++;
      } catch (err) {
        console.error(err);
      }

      if (client) {
        /* run async -> not await */
        logger.logInfo(`Remaining data [length=%s]`, queueRNGResult.length);
        _pgQueryBatchUpdate(queueRNGResult.shift(), client, () => {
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
 * @param rngResultData         {Object}
 * @param rngResultData.rawMsg  {Object}
 * @param rngResultData.msg     {Object} The transformed data
 */
async function _pgQueryBatchUpdate(rngResultData, client, onClientReleased) {
  logger.logDebug(`Handling rngResult %j`, rngResultData);

  try {
    await _insertRNGResult(rngResultData, client);
    funcCommitMessage(rngResultData.rawMsg);
    logger.logDebug(`Successfully handle the rng result.`);
  } catch (err) {
    logger.logError(`Error when handling the rng result.`);
    console.error(err);
    logger.logError(`Error data: %j`, rngResultData);
    funcEmitErrorMessage(rngResultData, ERR_MSG_REASON.DATA_INVALID);
  } finally {
    client.release();

    if (_.isFunction(onClientReleased)) {
      onClientReleased();
    }
  }

  return true;
}

async function _insertRNGResult(rngResultData, client) {
  const rngResult = rngResultData.msg;
  const {
    serviceCategory, serviceId, sessionId, sessionStartTime, sessionEndTime, sessionResult,gameNum
  } = rngResult;

  const insertRNGResultValues = [];

  for (const user of rngResult.users) {
    const {
      userId, userType, userBrand, sessionStatus,
      totalBetAmount, totalWinAmount, totalWinloss, totalNormalWinAmount,
      totalJpWinAmount, totalJpWinIds, totalJpWinGateIds, betInfo, metadata
    } = user;

    insertRNGResultValues.push([
      serviceCategory, serviceId, sessionId, gameNum, sessionStartTime, sessionEndTime, JSON.stringify(sessionResult), sessionStatus,
      userId, userType, userBrand,
      totalBetAmount, totalWinAmount, totalWinloss, totalNormalWinAmount,
      totalJpWinAmount, format('{%s}', totalJpWinIds), format('{%s}', totalJpWinGateIds), JSON.stringify(betInfo), JSON.stringify(metadata)
    ]);
  }

  const insertRNGResultQuery =
    format(`INSERT INTO rng_result_primary(service_category, service_id, session_id, game_num, session_start_time, session_end_time, session_result, session_status,
      user_id, user_type, user_brand,
      total_bet_amount, total_win_amount, total_winloss, total_normal_win_amount,
      total_jp_win_amount, total_jp_win_ids, total_jp_win_gate_ids, bet_info, metadata)
    VALUES %L`, insertRNGResultValues);

  return await client.query(insertRNGResultQuery);
}

async function _collectRNGResult(gameresult, rawMsg) {
  gameresult = gameresult || {};
  gameresult.logInfo = gameresult.logInfo || {};
  gameresult.logInfo.result = gameresult.logInfo.result || {};
  gameresult.logInfo.result.history = gameresult.logInfo.result.history || {};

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

  let sessionResult = {};

  if (gameresult.logInfo.result.gameResultObj) {
    sessionResult = gameresult.logInfo.result.gameResultObj;
  } else {
    if (serviceId === '5998') { // baucua
      if (_.isArray(gameresult.logInfo.result.history.symbolList)) {
        sessionResult.facesList = gameresult.logInfo.result.history.symbolList.map(symbol => symbol.code);
      }

      sessionResult.facesList = sessionResult.facesList || [];
    } else if (serviceId === '3999') { // llqp
      sessionResult.mainGates = gameresult.logInfo.result.history.mainGates;
    } else if (serviceId === '3997') { // baccarat
      const crBanker = gameresult.logInfo.result.crBanker;
      const crPlayer = gameresult.logInfo.result.crPlayer;

      sessionResult.bCodes = crBanker
                               .substring(crBanker.indexOf('[') + 1, crBanker.indexOf(']'))
                               .replace(/\s/g, '')
                               .split(',');
      sessionResult.bIds = sessionResult.bCodes.map(code => CARD_CODE_ID_MAP[code]);
      sessionResult.bScore = gameresult.logInfo.result.history.bankerScore;
      sessionResult.pCodes = crPlayer
                               .substring(crPlayer.indexOf('[') + 1, crPlayer.indexOf(']'))
                               .replace(/\s/g, '')
                               .split(',');
      sessionResult.pIds = sessionResult.pCodes.map(code => CARD_CODE_ID_MAP[code]);
      sessionResult.pScore = gameresult.logInfo.result.history.playerScore;
    } else if (serviceId === '3998' || serviceId === '3996') { // sicbo, sicbo phoenix
      if (_.isArray(gameresult.logInfo.result.gameResult)) {
        sessionResult.facesList = gameresult.logInfo.result.gameResult.map(symbo => symbo.code);
      }

      sessionResult.facesList = sessionResult.facesList || [];
      sessionResult.resultType = gameresult.logInfo.result.history.resultType;
      sessionResult.score = gameresult.logInfo.result.history.score;
    } else {
      /* do nothing */
    }
  }

  if (_.isArray(users) && !_.isEmpty(users)) {
    return {
      rawMsg,
      msg                 : {
        serviceCategory   : gameresult.service,
        serviceId,
        sessionId         : gameresult.playSessionId,
        gameNum           : gameresult.logInfo.result.gameNum,
        sessionStartTime  : gameresult.logInfo.result.startTime,
        sessionEndTime    : gameresult.logInfo.result.endTime,
        sessionResult,
        users,
      },
      transformVersion  : '1.0',
    };
  } else {
    return null;
  }
}
