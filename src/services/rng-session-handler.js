const _ = require('lodash');
const moment = require('moment');
const telegram = require('../lib/telegram');
const esClient = require('../lib/elastic').getESClient();
const redisClient = require('../lib/redis-client');
const COUNT_MESSAGE_REDIS_KEY_EXPIRE_TIME = 2 * 24 * 60 * 60; // 2 days

const userService = require('./user-service');
const logger = require('../lib/logger');
const { ERR_MSG_REASON, TIME_FRAME_FORMAT } = require('../source/subscribe-constants');
const config = require('../config');
const NB_PROCESS_MSG = 50;
const PG_MAX_RUNNING_CONNECTION = config.RNG_SESSION_MAX_CONNECTION || 10;
const queueRNGResult = [];
let isThreadProcessDataRunning = false;
let pgNbOfRunningConnection = 0;
let funcCommitMessage;
let funcEmitErrorMessage;

const INDEX_TIME_FRAME_FORMAT = TIME_FRAME_FORMAT.WEEK;

const INDEX_PREFIX = config.ES_PREFIX + 'rng-session-result-';

function getIndexName(endTime) {
  return INDEX_PREFIX + moment(endTime).format(INDEX_TIME_FRAME_FORMAT);
}

/**
 * Handle the rng session gameLog
 *
 * @param gameLog {Object} The rng session gameLog object
 */
async function processData(gameLog, rawMsg) {
  logger.logDebug(`Received new rngSessionResult %j`, gameLog);
  const rngResultData = await _collectRNGResult(gameLog, rawMsg);

  queueRNGResult.push(rngResultData);
  _startThreadProcessData();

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
  _startThreadProcessData();
  setTimeout(() => { checkStatusHandler(cb); }, 0);
}

function checkStatusHandler(cb) {
  if (_.isEmpty(queueRNGResult) && pgNbOfRunningConnection === 0) {
    logger.logInfo('RNG Session handler stopped');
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

    while(!_.isEmpty(queueRNGResult) && pgNbOfRunningConnection < PG_MAX_RUNNING_CONNECTION) {
      try {
        pgNbOfRunningConnection++;
        /* run async -> not await */
        _batchUpdate(queueRNGResult.splice(0, NB_PROCESS_MSG))
        .finally (() => {
          pgNbOfRunningConnection--;
          _startThreadProcessData();
        })
        logger.logInfo(`Remaining data [length=%s]`, queueRNGResult.length);

      } catch (err) {
        logger.logError('_startThreadProcessData err: %s', err);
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
 * @param arrRngResult  {Array}
 */
async function _batchUpdate(arrRngResult) {
  logger.logDebug(`Handling rngSessionResult %j`, arrRngResult);

  try {
    let response = await esClient.bulk({
      index : '',
      type : 'log',
      body : arrRngResult.flatMap( (result) => {
          return [
            { "index" : { "_index" : getIndexName(result.msg.endTime), "_id" : `${result.msg.sessionId}`, "routing" : result.msg.serviceId}},
            result.msg
          ]
      })
    })
    let listMessageSavedSuccess = [];
    if (response.body.errors) {
      let remainingMessageBeforeCollected = queueRNGResult.length;
      let errorList = [];
      response.body.items.forEach( (item, idx) => { // item = { index : {status, error : {type, reason}}}
      let command = item.index || item.update;  
      if (command && command.error) {
          if (command.error.type == 'es_rejected_execution_exception') { // over queue capacity, retry message
            arrRngResult[idx].numberRetry = arrRngResult[idx].numberRetry ? arrRngResult[idx].numberRetry++ : 1;
            queueRNGResult.unshift(arrRngResult[idx]);
            listMessageSavedSuccess.push(arrRngResult[idx].msg)
          } else { // other error will be push to service retry.
            funcEmitErrorMessage([arrRngResult[idx]], ERR_MSG_REASON.DATA_INVALID);
            errorList.push(command.error);
          }
        } else {
          listMessageSavedSuccess.push(arrRngResult[idx].msg)
        }
      });
      if (errorList.length > 0) {
        telegram.sendMessage(config.TELEGRAM_USER_ID, `BO RNG session consumer: Error bulk request ${JSON.stringify(errorList)}`);
      }
      let remainingMessageAfterCollected = queueRNGResult.length;
      logger.logError('Insert result fail. Collect data to retry. Remaining message before collect [%s], after collect [%s]', remainingMessageBeforeCollected, remainingMessageAfterCollected );
    } else {
      logger.logDebug('Insert result success.');
      arrRngResult.forEach(rngResult=>{
        listMessageSavedSuccess.push(rngResult.msg)
      })
    }
    let totalSendingMessage = {};
    listMessageSavedSuccess.forEach( (rngResult) => {
      let timeFrame = 'rng-session-result-count-' + moment(rngResult.endTime).format('YYYY-MM-DD-HH');
      if (totalSendingMessage[timeFrame]) {
        totalSendingMessage[timeFrame]++;
      } else {
        totalSendingMessage[timeFrame] = 1;
      }
    })
    Object.keys(totalSendingMessage).forEach( (timeFrame) => {
      redisClient.multi().incrby(timeFrame, totalSendingMessage[timeFrame]).expire(timeFrame, COUNT_MESSAGE_REDIS_KEY_EXPIRE_TIME).execAsync();
    })
    funcCommitMessage(arrRngResult[arrRngResult.length - 1].rawMsg);
    logger.logDebug(`Successfully handle the rng session result.`);
  } catch (err) {
    logger.logError(`Error when handling the rng session result: %s`, err);
    logger.logError(`Error data: %j`, arrRngResult);
    telegram.sendMessage(config.TELEGRAM_USER_ID, `BO RNG Session consumer: Error bulk request ${err.message}`);

    arrRngResult.reverse();
    arrRngResult.forEach( (result) => {
      result.numberRetry = result.numberRetry ? result.numberRetry++ : 1;
      queueRNGResult.unshift(result);
    })
  } finally {
    //
  }

  return true;
}

/**
 *
 * @param {*} gameLog
 * @param {*} rawMsg
 *
 * {
    rawMsg,
    msg : {
      serviceCategory,
      serviceId,
      startTime,
      endTime,
      gameNum,
      gameResult,
      users: [
        {
          userId, userName, userType, userBrand,
          betStartTime, betEndTime,
          betGateMap: {
            gateId: {
              betAmount,
              winAmount
            }
          },
          totalBetAmount,
          totalWinAmount,
          totalWinlossAmount,
        }
      ],
      aggregations: {
        totalUsers: 0,
        totalBots: 0,
        totalBetAmount: 0,
        totalWinAmount: 0,
        totalWinlossAmount: 0,
        gateMap: {
          gateId: {
            totalUsers,
            totalBots,

            totalUserBetAmount,
            totalUserWinAmount,
            totalUserWinlossAmount,

            totalBotBetAmount,
            totalBotWinAmount,
            totalBotWinlossAmount,
          }
        }
      },
    },
    transformVersion  : '1.0',
  }
 */
async function _collectRNGResult(gameLog, rawMsg) {
  gameLog = gameLog || {};
  gameLog.logInfo = gameLog.logInfo || {};
  gameLog.logInfo.result = gameLog.logInfo.result || {};
  gameLog.logInfo.result.history = gameLog.logInfo.result.history || {};

  const serviceId = gameLog.internal;
  let gameResult = {};
  let users = [];
  let aggregations = {
    totalUsers: 0,
    totalBots: 0,
    totalUserBetAmount: 0,
    totalUserWinAmount: 0,
    totalUserWinlossAmount: 0,
    totalBotBetAmount: 0,
    totalBotWinAmount: 0,
    totalBotWinlossAmount: 0,
    gateMap: {}
  };
  let gateStatusResult = [];

  /* build result */
  if (gameLog.logInfo.result.gameResultObj) {
    gameResult = gameLog.logInfo.result.gameResultObj;
  } else {
    if (serviceId === '5998') { // baucua
      if (_.isArray(gameLog.logInfo.result.history.symbolList)) {
        gameResult.facesList = gameLog.logInfo.result.history.symbolList.map(symbol => symbol.code);
      }

      gameResult.facesList = gameResult.facesList || [];
    } else if (serviceId === '3999') { // llqp
      gameResult.mainGates = gameLog.logInfo.result.history.mainGates;
    } else if (serviceId === '3997') { // baccarat
      const crBanker = gameLog.logInfo.result.crBanker;
      const crPlayer = gameLog.logInfo.result.crPlayer;

      gameResult.bCodes = crBanker
                               .substring(crBanker.indexOf('[') + 1, crBanker.indexOf(']'))
                               .replace(/\s/g, '')
                               .split(',');
      gameResult.bIds = gameResult.bCodes.map(code => CARD_CODE_ID_MAP[code]);
      gameResult.bScore = gameLog.logInfo.result.history.bankerScore;
      gameResult.pCodes = crPlayer
                               .substring(crPlayer.indexOf('[') + 1, crPlayer.indexOf(']'))
                               .replace(/\s/g, '')
                               .split(',');
      gameResult.pIds = gameResult.pCodes.map(code => CARD_CODE_ID_MAP[code]);
      gameResult.pScore = gameLog.logInfo.result.history.playerScore;
    } else if (serviceId === '3998' || serviceId === '3996') { // sicbo, sicbo phoenix
      if (_.isArray(gameLog.logInfo.result.gameResult)) {
        sessionResult.facesList = gameLog.logInfo.result.gameResult.map(symbo => symbo.code);
      }

      gameResult.facesList = gameResult.facesList || [];
      gameResult.resultType = gameLog.logInfo.result.history.resultType;
      gameResult.score = gameLog.logInfo.result.history.score;
    } else {
      /* do nothing */
    }
  }

  /* build users */
  for (const playerLog of gameLog.logInfo.result.playerLogs) {
    const userId = playerLog.playerId;
    const userInfo = await userService.populateBasicUser({ userId });
    let betGateMap = {};
    let totalBetAmount = 0;
    let totalWinAmount = 0;

    if (playerLog.betInfos && playerLog.betInfos.length > 0) {
      for (const bi of playerLog.betInfos) {
        totalBetAmount += bi.moneyBet;
        totalWinAmount += bi.moneyWin;

        betGateMap[bi.gate] = {
          betAmount: bi.moneyBet,
          winAmount: bi.moneyWin,
        };
      }
    }

    users.push({
      userId,
      displayName         : userInfo.displayName,
      userType            : userInfo.userType,
      userBrand           : userInfo.userBrand,
      betStartTime        : playerLog.betStartTime,
      betEndTime          : playerLog.betEndTime,
      betGateMap,
      totalBetAmount,
      totalWinAmount,
      totalWinlossAmount  : totalWinAmount - totalBetAmount,
    });
  }

  gameLog.logInfo.result.gateLogs.forEach( ({gateId, status}) => {
    aggregations.gateMap[gateId] = {
      totalUsers: 0,
      totalBots: 0,
      totalUserBetAmount: 0,
      totalUserWinAmount: 0,
      totalUserWinlossAmount: 0,
      totalBotBetAmount: 0,
      totalBotWinAmount: 0,
      totalBotWinlossAmount: 0,
      status
    }
    gateStatusResult.push({
      gateId,
      status
    })
  })

  /* build aggregations */
  for (const user of users) {
    const isUser = user.userType !== 'bot';
    const isBot = user.userType === 'bot';
    const nbOfUsers =  isUser ? 1 : 0;
    const nbOfBots = isBot ? 1 : 0;

    aggregations.totalUsers += nbOfUsers;
    aggregations.totalBots += nbOfBots;
    aggregations.totalUserBetAmount += isUser ? user.totalBetAmount : 0;
    aggregations.totalUserWinAmount += isUser ? user.totalWinAmount : 0;
    aggregations.totalUserWinlossAmount += isUser ? user.totalWinlossAmount : 0;
    aggregations.totalBotBetAmount += isBot ? user.totalBetAmount : 0;
    aggregations.totalBotWinAmount += isBot ? user.totalWinAmount : 0;
    aggregations.totalBotWinlossAmount += isBot ? user.totalWinlossAmount : 0;

    for (const gateId in user.betGateMap) {
      const betAmount = user.betGateMap[gateId].betAmount;
      const winAmount = user.betGateMap[gateId].winAmount;
      const winlossAmount = winAmount - betAmount;

      aggregations.gateMap[gateId].totalUsers += nbOfUsers;
      aggregations.gateMap[gateId].totalBots += nbOfBots;
      aggregations.gateMap[gateId].totalUserBetAmount += isUser ? betAmount : 0;
      aggregations.gateMap[gateId].totalUserWinAmount += isUser ? winAmount : 0;
      aggregations.gateMap[gateId].totalUserWinlossAmount += isUser ? winlossAmount : 0;
      aggregations.gateMap[gateId].totalBotBetAmount += isBot ? betAmount : 0;
      aggregations.gateMap[gateId].totalBotWinAmount += isBot ? winAmount : 0;
      aggregations.gateMap[gateId].totalBotWinlossAmount += isBot ? winlossAmount : 0;
    }
  }

  return {
    rawMsg,
    msg : {
      exServiceId       : gameLog.service,
      serviceId,
      sessionId         : gameLog.playSessionId,
      startTime         : gameLog.logInfo.result.startTime,
      endTime           : gameLog.logInfo.result.endTime,
      gameNum           : gameLog.logInfo.result.gameNum,
      gameResult,
      users,
      aggregations,
      gateStatusResult
    },
    transformVersion  : '1.0',
  };
}
