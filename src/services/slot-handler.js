/**
 * Noted:
 * 
 * Cached index:
 *  - memory : docId -> timeStamp format. ex: slot-result-e16bc2fc-9808-4ac2-8e53-230c88500bda -> 202038
 *  - redis : docId -> timeStamp format. ex: slot-result-e16bc2fc-9808-4ac2-8e53-230c88500bda -> 202038
 */

const _ = require('lodash');
const HashMap = require('hashmap');
const indicesNameService = require('./indices-name-service');

const utils = require('../lib/utils');
const userService = require('./user-service');
const logger = require('../lib/logger');
const telegram = require('../lib/telegram');
const redisClient = require('../lib/redis-client');
const moment = require('moment');

const esClient = require('../lib/elastic').getESClient();
const COUNT_MESSAGE_REDIS_KEY_EXPIRE_TIME = 2 * 24 * 60 * 60; // 2 days

const { ERR_MSG_REASON, TIME_FRAME_FORMAT } = require('../source/subscribe-constants');
const config = require('../config');
const MAX_RUNNING_CONNECTION = 1; // slot need sync process -> max connection is 1.
const NB_PROCESS_MSG = config.SLOT_NB_PROCESS_MSG || 50;
const queueSlotResult = [];

const listDeleteCommand = [];
const listUpdateGambleLevel = [];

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

const INDEX_TIME_FRAME_FORMAT = TIME_FRAME_FORMAT.WEEK;

const SLOT_RESULT_INDEX_PREFIX = config.ES_PREFIX + 'slot-result-';
const SLOT_DETAIL_RESULT_INDEX_PREFIX = config.ES_PREFIX + 'slot-detail-result-';

indicesNameService.setMaxSizeCache(5000);

function isNewDocument(slotResult) {
  return slotResult.mode == SLOT_ACTION.NORMAL;
}

function isLastDocument(slotResult) {
  return slotResult.isFinished;
}

function getSlotResultIndexName( timestamp ) {
  return indicesNameService.buildIndexName(SLOT_RESULT_INDEX_PREFIX, timestamp, INDEX_TIME_FRAME_FORMAT);
}

function getSlotDetailResultIndexName( timestamp) {
  return indicesNameService.buildIndexName(SLOT_DETAIL_RESULT_INDEX_PREFIX, timestamp, INDEX_TIME_FRAME_FORMAT);
}

async function buildSlotResultBulkCommand(slotResult) {
  const data = {
    sessionId: slotResult.sessionId,
    serviceId: slotResult.serviceId,
    timestamp: slotResult.timestamp,
    sessionStatus: slotResult.sessionStatus,
    userId: slotResult.userId,
    userType: slotResult.userType,
    userBrand: slotResult.userBrand,
    betId: slotResult.betId,
    totalBetAmount: slotResult.totalBetAmount,
    totalWinAmount: slotResult.totalWinAmount,
    totalWinloss: slotResult.totalWinloss,
    totalNormalWinAmount: slotResult.totalNormalWinAmount,
    totalFreeWinAmount: slotResult.totalFreeWinAmount,
    totalBonusWinAmount: slotResult.totalBonusWinAmount,
    totalJpWinAmount: slotResult.totalJpWinAmount,
    totalJpWinIds: slotResult.totalJpWinIds,
    bettingLines: slotResult.bettingLines,
    betDenom: slotResult.betDenom,
    freeGameTotal: slotResult.freeGameTotal,
    bonusGameTotal: slotResult.bonusGameTotal,
    promotion: slotResult.promotion,
    psRefId : slotResult.psRefId,
    level : slotResult.level
  };
  
  return [
    {
      update: {
        _index: getSlotResultIndexName(data.timestamp),
        _id: slotResult.sessionId,
        routing: slotResult.serviceId,
      },
    },
    {
      script: {
        source: `if (ctx._source.timestamp < params.data.timestamp) { ctx._source = params.data }`,
        lang: "painless",
        params: { data },
      },
      upsert: data
    },
  ];
}

async function buildSlotDetailBulkCommand(slotResult) {
  return [
    { "index" : {"_index" : getSlotDetailResultIndexName(slotResult.timestamp), "_id" : slotResult.commandId, "routing" : slotResult.serviceId}},
    {
      sessionId : slotResult.sessionId,
      serviceId : slotResult.serviceId,
      commandId : slotResult.commandId,
      mode : slotResult.mode,
      timestamp : slotResult.timestamp,
      matrixFormat : slotResult.matrixFormat,
      matrixName : slotResult.matrixName,
      matrixResult : slotResult.matrixResult, 
      matrix : slotResult.matrix,
      totalWinAmount : slotResult.totalWinAmount,
      totalNormalWinAmount : slotResult.totalNormalWinAmount,
      totalFreeWinAmount : slotResult.totalFreeWinAmount,
      totalBonusWinAmount : slotResult.totalBonusWinAmount,
      winAmount : slotResult.winAmount,
      remainingFreeSpins : slotResult.remainingFreeSpins,
      remainingBonusSpins : slotResult.remainingBonusSpins,
      remainingBonusPlays : slotResult.remainingBonusPlays,
      extraData : slotResult.extraData,
      bettingLines : slotResult.bettingLines,
      betDenom : slotResult.betDenom,
      multiplier : slotResult.multiplier,
      latestWinJackpotInfo : slotResult.latestWinJackpotInfo,
      paylines : slotResult.paylines,
      selectedOption : slotResult.selectedOption
    }
  ]
}

function clearCachedIndexName(sessionId) {
  logger.logDebug('clearCachedIndexName: %s', sessionId);
  indicesNameService.clearCachedIndexName(SLOT_RESULT_INDEX_PREFIX + sessionId);
}

/**
 * Handle the slot gameresult
 *
 * @param slotResult {Object} The slot gameresult object
 */
async function processData(slotResult, rawMsg) {
  logger.logDebug(`Received new slotResult %j`, slotResult);
  const slotResultData = await _collectSlotResult(slotResult, rawMsg);
  const validSlotResult = slotResultData.msg;
  if (validSlotResult.isSkipped) {
    // funcEmitErrorMessage([slotResultData], ERR_MSG_REASON.DATA_SKIPPED);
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
  if (_.isEmpty(queueSlotResult) && pgNbOfRunningConnection === 0 && _.isEmpty(listDeleteCommand) && _.isEmpty(listUpdateGambleLevel)) {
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

    // slot queue
    while(!_.isEmpty(queueSlotResult) && (queueSlotResult.length >= NB_PROCESS_MSG || forceProcess) && pgNbOfRunningConnection < MAX_RUNNING_CONNECTION) {
      try {
        pgNbOfRunningConnection++;

        _batchUpdate(queueSlotResult.splice(0, NB_PROCESS_MSG))
        .finally( () => {
          pgNbOfRunningConnection--;
          _startThreadProcessData();
        })
        logger.logInfo(`Remaining data [length=%s]`, queueSlotResult.length);
      } catch (err) {
        logger.logError('_startThreadProcessData err: %s', err);
      }
    }

    _processUpdateSlotData();

    // delete queue
    while (listDeleteCommand.length > 0) {
      try{
        let listBuildDelete = listDeleteCommand.splice(0);
        let body = listBuildDelete.flatMap(data => {
          return buildBulkCommandSlotDelete(data);
        })
        let response = await esClient.bulk({
          index: '',
          type: 'log',
          body
        })
        if (response.body.errors) {
          response.body.items.forEach( (item, idx) =>{
            let command = item.index || item.update || item.delete;
            if(command.error){
              if (command.error.type === 'index_not_found_exception') {
                logger.logDebug('Delete command has error but acceptable: %s', command.error.type);
              } else {
                logger.logError(`Error when delete the slot result: %s`, command.error);
                logger.logError(`Error data: %j`, command.error);
                listDeleteCommand.push(listBuildDelete[idx]);
              }
            }
          })
        }
      } catch(err){
        logger.logError(`Error when delete the slot result: %s`, err);
        logger.logError(`Error data: %j`, listBuildDelete);
        listDeleteCommand.push(...listBuildDelete);
      } finally {
        _startThreadProcessData();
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
async function _batchUpdate(arrSlotResult) {
  logger.logDebug(`Handling slotResult %j`, arrSlotResult);

  try {
    let arrSlotResultSuccess = await _insertOrUpdateSlotResult(arrSlotResult); // arrSlotResultSuccess = [{msg, rawMsg, transformVersion}]
    let arrSlotDetailResultSuccess = await _insertSlotResultDetail(arrSlotResult); // arrSlotDetailResultSuccess = [{msg, rawMsg, transformVersion}]
    _updateLevelGambleSlotResult(arrSlotResult);
    await _deleteSlotResultInOldIndex(arrSlotResult);
    funcCommitMessage(arrSlotResult[arrSlotResult.length - 1].rawMsg);

    arrSlotResultSuccess.forEach( slotResult => {
      if (arrSlotDetailResultSuccess.includes(slotResult) && isLastDocument(slotResult.msg)) {
        clearCachedIndexName(slotResult.msg.sessionId);
      }
    })
    
    logger.logDebug(`Successfully handle the slot result.`);
  } catch (err) {
    logger.logError(`Error when handling the slot result: %s`, err);
    logger.logError(`Error data: %j`, arrSlotResult);

    arrSlotResult.reverse();
    arrSlotResult.forEach( (result) => {
      result.numberRetry = result.numberRetry ? result.numberRetry++ : 1;
      queueSlotResult.unshift(result);
    })
  }

  return true;
}

function _uniqueSlotResult(arrSlotResultData) {
  let mapUniqueSlotResult = new HashMap();

  arrSlotResultData.forEach( (result) => {
    if (mapUniqueSlotResult.has(result.msg.sessionId)) {
      const existingResult = mapUniqueSlotResult.get(result.msg.sessionId);
      if (existingResult.msg.timestamp < result.msg.timestamp) {
        mapUniqueSlotResult.set(result.msg.sessionId, result);
      }
    } else {
      mapUniqueSlotResult.set(result.msg.sessionId, result);
    }
  })

  return mapUniqueSlotResult.values();
}

async function _insertOrUpdateSlotResult(arrSlotResultData) {
  let arrSlotResultDataSuccess = [];
  let listMessageSavedSuccess = [];
  try { 
    arrSlotResultData = _uniqueSlotResult(arrSlotResultData);
    let promisesBuildBulkCommand = arrSlotResultData.map( (result) => {
      return buildSlotResultBulkCommand(result.msg);
    })

    let bulkCommandResultList = await Promise.all(promisesBuildBulkCommand)
    .then( (bulkCommandResultPartialList) => {
      return bulkCommandResultPartialList.flatMap(bulkCommandResultPartial => {
        return bulkCommandResultPartial;
      })
    })


    let response = await esClient.bulk({
      index : '',
      type : 'log',
      body : bulkCommandResultList
    })

    if (response.body.errors) {
      let remainingMessageBeforeCollected = arrSlotResultData.length;
      let errorList = [];

      response.body.items.reverse();
      response.body.items.forEach( (item, idx) => { // item = { index : {status, error : {type, reason}}}
        let command = item.index || item.update;

        if (command && command.error) {
          if (command.error.type == 'es_rejected_execution_exception') { // over queue capacity, retry message
            arrSlotResultData[idx].numberRetry = arrSlotResultData[idx].numberRetry ? arrSlotResultData[idx].numberRetry++ : 1;
            queueSlotResult.unshift(arrSlotResultData[idx]);
          } else { // other error will be push to service retry.
            funcEmitErrorMessage([arrSlotResultData[idx]], ERR_MSG_REASON.DATA_INVALID);
            errorList.push(command.error);
          }
        } else {
          arrSlotResultDataSuccess.push(arrSlotResultData[idx]);
          listMessageSavedSuccess.push(arrSlotResultData[idx].msg)
        }
      });

      if (errorList.length > 0) {
        telegram.sendMessage(config.TELEGRAM_USER_ID, `BO Slot consumer: Error bulk request ${JSON.stringify(errorList)}`);
      }
      let remainingMessageAfterCollected = arrSlotResultData.length;
      logger.logError('Insert result fail. Collect data to retry. Remaining message before collect [%s], after collect [%s]', remainingMessageBeforeCollected, remainingMessageAfterCollected );
    } else {
      logger.logDebug('Insert result success.');
      arrSlotResultDataSuccess = arrSlotResultData;
      arrSlotResultData.forEach(slotResult=>{
        listMessageSavedSuccess.push(slotResult.msg)
      })
    }
  } catch (err) {
    logger.logError(`Error when handling the slot result: %s`, err);
    logger.logError(`Error data: %j`, arrSlotResultData);
    telegram.sendMessage(config.TELEGRAM_USER_ID, `BO Slot consumer: Error bulk request ${err.message}`);

    arrSlotResultData.reverse();
    arrSlotResultData.forEach( (result) => {
      result.numberRetry = result.numberRetry ? result.numberRetry++ : 1;
      queueSlotResult.unshift(result);
    })
  }
  let totalSendingMessage = {};
  listMessageSavedSuccess.forEach( (slotResult) => {
    if(slotResult.mode=='normal'){
      let timeFrame = 'slot-result-count-' + moment(slotResult.timestamp).format('YYYY-MM-DD-HH');
      if (totalSendingMessage[timeFrame]) {
        totalSendingMessage[timeFrame]++;
      } else {
        totalSendingMessage[timeFrame] = 1;
      }
    }
  })
  Object.keys(totalSendingMessage).forEach( (timeFrame) => {
    redisClient.multi().incrby(timeFrame, totalSendingMessage[timeFrame]).expire(timeFrame, COUNT_MESSAGE_REDIS_KEY_EXPIRE_TIME).execAsync();
  })
  return arrSlotResultDataSuccess;
}

async function _insertSlotResultDetail(arrSlotResultData) {
  let arrSlotResultDataSuccess = [];
  let listMessageSavedSuccess = [];
  try { 

    let promisesBuildBulkCommand = arrSlotResultData.map( (result) => {
      return buildSlotDetailBulkCommand(result.msg);
    })

    let bulkCommandResultList = await Promise.all(promisesBuildBulkCommand)
    .then( (bulkCommandResultPartialList) => {
      return bulkCommandResultPartialList.flatMap(bulkCommandResultPartial => {
        return bulkCommandResultPartial;
      })
    })

    let response = await esClient.bulk({
      index : '',
      type : 'log',
      body : bulkCommandResultList
    })

    if (response.body.errors) {
      let remainingMessageBeforeCollected = arrSlotResultData.length;
      let errorList = [];
      
      response.body.items.reverse();
      response.body.items.forEach( (item, idx) => { // item = { index : {status, error : {type, reason}}}
        let command = item.index || item.update;

        if (command && command.error) {
          if (command.error.type == 'es_rejected_execution_exception') { // over queue capacity, retry message
            arrSlotResultData[idx].numberRetry = arrSlotResultData[idx].numberRetry ? arrSlotResultData[idx].numberRetry++ : 1;
            queueSlotResult.unshift(arrSlotResultData[idx]);
          } else { // other error will be push to service retry.
            funcEmitErrorMessage([arrSlotResultData[idx]], ERR_MSG_REASON.DATA_INVALID);
            errorList.push(command.error);
          }
        } else {
          arrSlotResultDataSuccess.push(arrSlotResultData[idx]);
          listMessageSavedSuccess.push(arrSlotResultData[idx].msg);
        }
      });
      if (errorList.length > 0) {
        telegram.sendMessage(config.TELEGRAM_USER_ID, `BO Slot detail consumer: Error bulk request ${JSON.stringify(errorList)}`);
      }
      let remainingMessageAfterCollected = arrSlotResultData.length;
      logger.logError('Insert result fail. Collect data to retry. Remaining message before collect [%s], after collect [%s]', remainingMessageBeforeCollected, remainingMessageAfterCollected );
    } else {
      logger.logDebug('Insert result detail success.');
      arrSlotResultDataSuccess = arrSlotResultData;
      arrSlotResultData.forEach(slotResult=>{
        listMessageSavedSuccess.push(slotResult.msg)
      })
    }
  } catch (err) {
    logger.logError(`Error when handling the slot detail result: %s`, err);
    logger.logError(`Error data: %j`, arrSlotResultData);
    telegram.sendMessage(config.TELEGRAM_USER_ID, `BO Slot detail consumer: Error bulk request ${err.message}`);

    arrSlotResultData.reverse();
    arrSlotResultData.forEach( (result) => {
      result.numberRetry = result.numberRetry ? result.numberRetry++ : 1;
      queueSlotResult.unshift(result);
    })
  }
  let totalSendingMessage = {};
  listMessageSavedSuccess.forEach( (slotResultDetail) => {
    let timeFrame = 'slot-detail-result-count-' + moment(slotResultDetail.timestamp).format('YYYY-MM-DD-HH');
    if (totalSendingMessage[timeFrame]) {
      totalSendingMessage[timeFrame]++;
    } else {
      totalSendingMessage[timeFrame] = 1;
    }
  })
  Object.keys(totalSendingMessage).forEach( (timeFrame) => {
    redisClient.multi().incrby(timeFrame, totalSendingMessage[timeFrame]).expire(timeFrame, COUNT_MESSAGE_REDIS_KEY_EXPIRE_TIME).execAsync();
  })
  return arrSlotResultDataSuccess;
}

async function _deleteSlotResultInOldIndex(arrSlotResultData){
  for (let data of arrSlotResultData) {
    data = data.msg;
    const docId = SLOT_RESULT_INDEX_PREFIX + data.sessionId;
    const cachedTimeStampFormated = await indicesNameService.getCachedIndexName(docId); //get index name in redis. redis store timestamp only. ex result: 202038
    const timeStampFormated = indicesNameService.buildIndexName('', data.timestamp, INDEX_TIME_FRAME_FORMAT) // only build timestamp format => prefix is empty. ex result: 202039
    logger.logDebug('cachedTimeStampFormated vs timeStampFormated: %s - %s - %s', cachedTimeStampFormated, timeStampFormated, docId);

    if(cachedTimeStampFormated && timeStampFormated && cachedTimeStampFormated !== timeStampFormated) {
      const timeStampDeleted = timeStampFormated > cachedTimeStampFormated ? cachedTimeStampFormated : timeStampFormated; // delete timestamp is smaller index.
      const timeStampSaved = timeStampFormated > cachedTimeStampFormated ? timeStampFormated : cachedTimeStampFormated; // save timestamp greater than.
      listDeleteCommand.push({index: SLOT_RESULT_INDEX_PREFIX + timeStampDeleted, id: data.sessionId, routing: data.serviceId});
      await indicesNameService.cachedIndexName(docId, timeStampSaved);
    } else {
      await indicesNameService.cachedIndexName(docId, timeStampFormated);
    }
  }
}

function _updateLevelGambleSlotResult(arrSlotResultData){
  for (let data of arrSlotResultData) {
    if(data.msg.mode == SLOT_MODE_MAPPING.GambleGame) {
      listUpdateGambleLevel.push(data);
    }
  }
}

async function _collectSlotResult(gameresult, rawMsg) {
  gameresult = gameresult || {};
  gameresult.logInfo = gameresult.logInfo || {};
  gameresult.logInfo.result = gameresult.logInfo.result || {};
  gameresult.logInfo.result.extraData = gameresult.logInfo.result.extraData || {};

  await userService.populateBasicUser(gameresult);

  let betId = gameresult.logInfo.result.betId;

  const totalBetAmount = gameresult.logInfo.result.betAmt;
  const totalWinAmount = gameresult.logInfo.result.totalWinAmount;
  const totalWinloss = totalWinAmount - totalBetAmount;
  const multiplier = gameresult.logInfo.result.multiplier || 0;
  let sessionStatus = 'unknown';
  sessionStatus = totalWinloss > 0 ? 'win'  : sessionStatus;
  sessionStatus = totalWinloss < 0 ? 'lose' : sessionStatus;
  sessionStatus = totalWinloss === 0 ? 'draw' : sessionStatus;
  sessionStatus = !gameresult.logInfo.result.isFinish ? 'running' : sessionStatus;
  let totalJpWinAmount = 0;
  let totalJpWinIds = [];

  let latestWinJackpotInfo = null;
  const paylines = gameresult.logInfo.result.latestPaylines;

  /* jackpot */
  if (!_.isEmpty(gameresult.logInfo.result.jackpotInfo)) {
    for (const jpInfo of gameresult.logInfo.result.jackpotInfo) {
      totalJpWinAmount += jpInfo.jackpotAmount;
      totalJpWinIds.push(jpInfo.jackpotId);
    }
  }

  if (!_.isEmpty(gameresult.logInfo.result.latestJackpotInfo)) {
    let latestJackpotInfo = gameresult.logInfo.result.latestJackpotInfo;
    latestWinJackpotInfo = {
      jackpotId : latestJackpotInfo.jackpotId,
      jackpotAmount : latestJackpotInfo.jackpotAmount
    }
  }

  /* last win amount */
  let winAmount = gameresult.logInfo.result.lastWinAmount;
  if (SLOT_ACTION.NORMAL === gameresult.action) {
    winAmount = gameresult.logInfo.result.normalWinAmount;
  }

  let promotion = null;

  if (gameresult.logInfo.result.promotionCode) {
    promotion = {
      code : gameresult.logInfo.result.promotionCode,
      total : gameresult.logInfo.result.promotionTotal,
      remain : gameresult.logInfo.result.promotionRemain,
      betId : gameresult.logInfo.result.promotionBetId,
    }
  }


  const validSlotResult = {
    serviceId            : gameresult.internal,
    sessionId            : gameresult.playSessionId,
    sessionStatus        : sessionStatus,
    timestamp            : gameresult.timeUTC,
    mode                 : SLOT_MODE_MAPPING[gameresult.action] || 'unknown',
    matrixFormat         : utils.getValueField(gameresult.logInfo.result, SLOT_MODE_MATRIX_FORMAT_FIELD_MAPPING[gameresult.action]) || [],
    matrixName           : _getMatrixName(gameresult),
    matrixResult         : _getMatrixCode(gameresult),
    matrix               : _getMatrixByUser(gameresult),
    winAmount,
    remainingFreeSpins   : gameresult.logInfo.result.freeGameRemain,
    remainingBonusSpins  : gameresult.logInfo.result.bonusGameRemain,
    remainingBonusPlays  : gameresult.logInfo.result.bonusGamePlayRemain || 0,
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
    freeGameTotal        : gameresult.logInfo.result.freeGameTotal || 0,
    bonusGameTotal       : gameresult.logInfo.result.bonusGameTotal || 0,
    isFinished           : gameresult.logInfo.result.isFinish,
    extraData            : gameresult.logInfo.result.extraData,
    commandId            : gameresult.logInfo.result.commandId,
    betDenom             : gameresult.logInfo.result.betDenom,
    bettingLines         : _getBettingLines(gameresult),
    multiplier,
    latestWinJackpotInfo,
    paylines,
    promotion,
    psRefId              : gameresult.logInfo.result.extraData.psRefId,
    level                : gameresult.logInfo.result.extraData.level,
    selectedOption       : gameresult.logInfo.result.selectedOption,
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
      matrixByUser = [gameresult.logInfo.result.extraData.userSelected, gameresult.logInfo.result.extraData.sysSelected];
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
      matrixCodeResult = [gameresult.logInfo.result.extraData.userSelected, gameresult.logInfo.result.extraData.sysSelected]
      break;
    }
    case SLOT_ACTION.POWER_UP: {
      // not exists in this action
      break;
    }
  }

  return matrixCodeResult;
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
      matrixNameResult = [gameresult.logInfo.result.extraData.userSelected, gameresult.logInfo.result.extraData.sysSelected];
      break;
    }
    case SLOT_ACTION.POWER_UP: {
      // not exists in this action
      break;
    }
  }

  return (matrixNameResult || []).filter(item => !_.isEmpty(item));
}

function _getBettingLines(gameresult) {
  let bettingLines = gameresult.logInfo.result.bettingLines;
  bettingLines = (_.isString(bettingLines) && !_.isEmpty(bettingLines)) ? bettingLines.trim() : '';

  if (bettingLines.charAt(0) === '[' || bettingLines.charAt(0) === '{') {
    try {
      bettingLines = JSON.parse(bettingLines);
    } catch (err) {
      logger.logDebug('%s', err);
      logger.logError('_getBettingLines error, cannot parse bettingLines=%s', bettingLines);
    }
  }

  return bettingLines || [];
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

function buildBulkCommandSlotDelete(data) { // {id:"a5b08e8f-4d1b-4a59-963b-8d99d6a15cff",index:"slot-result-202040",routing:"9999"}
  return [
      { "delete": { "_index": data.index, "_id": data.id, "routing": data.routing} }
  ]
}

async function buildUpddateGamebleInfoSlotResultBulkCommand(slotResult) {
  if(slotResult.level > 0) {
    const response = await esClient.search({
      index : 'slot-result',
      type : 'log',
      body : {
        "query": {
          "bool": {
            "filter": [{ "term" : { "sessionId": slotResult.psRefId }}],
          }
        },
        "from": 0,
        "size": 1,
      }
    });

    const hits = _.get(response, 'body.hits.hits', []);
    if(hits.length === 0) return [];

    const psRefIdIndex = hits[0]._index;

    const gambleInfo = {
      level: slotResult.level,
      status: slotResult.sessionStatus,
      totalBetAmount: slotResult.totalBetAmount,
      totalWinAmount: slotResult.totalWinAmount,
    }

   return [
    {
      update: {
        _index: psRefIdIndex,
        _id: slotResult.psRefId,
        routing: slotResult.serviceId,
      },
    },
    {
      script: {
        source: `if(ctx._source.gambleInfo == null || ctx._source.gambleInfo != null && (ctx._source.gambleInfo.level == null ||  ctx._source.gambleInfo.level < params.data.level)) {ctx._source.gambleInfo = params.data;}`,
        lang: "painless",
        params: { data: gambleInfo },
      },
    }
   ]
  }
}


async function _processUpdateSlotData() {
  // update queue
  while (listUpdateGambleLevel.length > 0) {
    const listBuildUpdate = listUpdateGambleLevel.splice(0);
    try{

      const promises = listBuildUpdate.map( (slotResult) => {
        return buildUpddateGamebleInfoSlotResultBulkCommand(slotResult.msg);
      });

      let listCommand =  await Promise.all(promises);
      listCommand = listCommand.filter( (command) => {
        return !!command;
      })

      const body = _.flattenDeep(listCommand)

      if(body.length === 0) {
        continue;
      }

      const response = await esClient.bulk({
        index: '',
        type: 'log',
        body
      });

      if (response.body.errors) {
        response.body.items.forEach( (item, idx) =>{
          let command = item.index || item.update;
          if(command.error){
            if (command.error.type === 'index_not_found_exception') {
              logger.logDebug('Update command has error but acceptable: %s', command.error.type);
            } else {
              logger.logError(`Error when update the slot result: %s`, command.error);
              logger.logError(`Error data: %j`, command.error);
              listUpdateGambleLevel.push(listBuildUpdate[idx]);
            }
          }
        })
      }
    } catch(err){
      logger.logError(`Error when update the slot result: %s`, err);
      logger.logError(`Error data: %j`, listBuildUpdate);
      listUpdateGambleLevel.push(...listBuildUpdate);
    } finally {
      _startThreadProcessData();
    }
  }
}
