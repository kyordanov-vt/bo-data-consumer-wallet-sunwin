const _ = require('lodash');
const moment = require('moment');
const userService = require('./user-service');
const config = require('../config');
const logger = require('../lib/logger');
const telegram = require('../lib/telegram');

const esClient = require('../lib/elastic').getESClient();
const redisClient = require('../lib/redis-client');
const COUNT_MESSAGE_REDIS_KEY_EXPIRE_TIME = 2 * 24 * 60 * 60; // 2 days

const { ERR_MSG_REASON, TIME_FRAME_FORMAT } = require('../source/subscribe-constants');
const PG_MAX_RUNNING_CONNECTION = config.FISH_MAX_CONNECTION || 1;
const NB_PROCESS_MSG = config.FISH_NB_PROCESS_MSG || 50;
const queueFishResult = [];
const queueEventSanta = [];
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
  BULLET  : 'bullet'
};

const INDEX_TIME_FRAME_FORMAT = TIME_FRAME_FORMAT.WEEK;

const INDEX_PREFIX = config.ES_PREFIX + 'fish-result-';

function getIndexName(timestamp) {
  return INDEX_PREFIX + moment(timestamp).format(INDEX_TIME_FRAME_FORMAT);
}

/**
 * Handle the gameresult
 *
 * @param gameresult {Object} The gameresult object
 */
async function processData(gameresult, rawMsg) {
  logger.logDebug(`Received new fishResult %j`, gameresult);
  const fishResultData = await _collectFishResult(gameresult, rawMsg);
  const validFishResult = fishResultData.msg;


  // Event santa.
  if (validFishResult && validFishResult.eventSanta && validFishResult.eventSanta.goldReward > 0) {
    queueEventSanta.push({
      msg : {
        userId : validFishResult.userId,
        userBrand : validFishResult.userBrand,
        serviceId : validFishResult.serviceId,
        timestamp : validFishResult.timestamp,
        betAmount : validFishResult.betAmount,
        goldReward : validFishResult.eventSanta.goldReward
      },
      rawMsg : fishResultData.rawMsg
    });
  }

  if (validFishResult.isSkipped) {
    // funcEmitErrorMessage([fishResultData], ERR_MSG_REASON.DATA_SKIPPED);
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
    logger.logInfo('Fish handler stopped');
    if (_.isFunction(cb)) {
      cb();
    }
  } else {
    logger.logInfo(`Remaining data [length=%s]`, queueFishResult.length);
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
    logger.logDebug('Start thread process data');
    isThreadProcessDataRunning = true;

    while(!_.isEmpty(queueFishResult) && (queueFishResult.length >= NB_PROCESS_MSG || forceProcess) && pgNbOfRunningConnection < PG_MAX_RUNNING_CONNECTION) {
      try {
        pgNbOfRunningConnection++;
        /* run async -> not await */
        _batchUpdate(queueFishResult.splice(0, NB_PROCESS_MSG))
        .finally (() => {
          pgNbOfRunningConnection--;
          _startThreadProcessData();
        })
        logger.logInfo(`Remaining data [length=%s]`, queueFishResult.length);
      } catch (err) {
        logger.logError('_startThreadProcessData err: %s', err);
      }
    }

    while (!_.isEmpty(queueEventSanta) && pgNbOfRunningConnection < PG_MAX_RUNNING_CONNECTION) {
      try {
        pgNbOfRunningConnection++;
        /* run async -> not await */
        _batchUpdateEventSanta(queueEventSanta.splice(0))
        .finally (() => {
          pgNbOfRunningConnection--;
          _startThreadProcessData();
        })
        logger.logInfo(`Remaining data [length=%s]`, queueFishResult.length);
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
 * @param arrFishResult {Array}
 */
async function _batchUpdate(arrFishResult) {
  logger.logDebug(`Handling FishResult %j`, arrFishResult);

  try {
    let response = await esClient.bulk({
      index : '',
      type : 'log',
      body : arrFishResult.flatMap( (result) => {
          return [
            { "index" : { "_index" : getIndexName(result.msg.timestamp), "_id" : `${result.msg.userId}-${result.msg.serviceId}-${result.msg.timestamp}`, "routing" : result.msg.serviceId}},
            result.msg
          ]
      })
    })
    let listMessageSavedSuccess = [];

    if (response.body.errors) {
      let remainingMessageBeforeCollected = queueFishResult.length;
      let errorList = [];
      response.body.items.forEach( (item, idx) => { // item = { index : {status, error : {type, reason}}}
        let command = item.index || item.update;
        if (command && command.error) {
          if (command.error.type == 'es_rejected_execution_exception') { // over queue capacity, retry message
            arrFishResult[idx].numberRetry = arrFishResult[idx].numberRetry ? arrFishResult[idx].numberRetry++ : 1;
            queueFishResult.unshift(arrFishResult[idx]);
          } else { // other error will be push to service retry.
            funcEmitErrorMessage([arrFishResult[idx]], ERR_MSG_REASON.DATA_INVALID);
            errorList.push(command.error);
          }
        } else {
          listMessageSavedSuccess.push(arrFishResult[idx].msg);
        }
      });
      if (errorList.length > 0) {
        telegram.sendMessage(config.TELEGRAM_USER_ID, `BO Fish consumer: Error bulk request ${JSON.stringify(errorList)}`);
      }
      let remainingMessageAfterCollected = queueFishResult.length;
      logger.logError('Insert result fail. Collect data to retry. Remaining message before collect [%s], after collect [%s]', remainingMessageBeforeCollected, remainingMessageAfterCollected );
    } else {
      logger.logDebug('Insert result success.');
      arrFishResult.forEach(fishResult=>{
        listMessageSavedSuccess.push(fishResult.msg)
      })
    }

    funcCommitMessage(arrFishResult[arrFishResult.length - 1].rawMsg);
    logger.logDebug(`Successfully handle the wallet result.`);
    let totalSendingMessage = {};
    listMessageSavedSuccess.forEach( (fishResult) => {
      let timeFrame = 'fish-result-count-' + moment(fishResult.timestamp).format('YYYY-MM-DD-HH');
      if (totalSendingMessage[timeFrame]) {
        totalSendingMessage[timeFrame]++;
      } else {
        totalSendingMessage[timeFrame] = 1;
      }
    })
    Object.keys(totalSendingMessage).forEach( (timeFrame) => {
      redisClient.multi().incrby(timeFrame, totalSendingMessage[timeFrame]).expire(timeFrame, COUNT_MESSAGE_REDIS_KEY_EXPIRE_TIME).execAsync();
    })
  } catch (err) {
    logger.logError(`Error when handling the fish result: %s`, err);
    logger.logError(`Error data: %j`, arrFishResult);
    telegram.sendMessage(config.TELEGRAM_USER_ID, `BO Fish consumer: Error bulk request ${err.message}`);

    arrFishResult.reverse();
    arrFishResult.forEach( (result) => {
      result.numberRetry = result.numberRetry ? result.numberRetry++ : 1;
      queueFishResult.unshift(result);
    })
  } finally {
    //
  }

  return true;
}

async function _batchUpdateEventSanta(arrFishResult) {
  logger.logDebug(`Handling Event Santa %j`, arrFishResult);

  try {
    let response = await esClient.bulk({
      index : '',
      type : 'log',
      body : arrFishResult.flatMap( (result) => {
          return [
            { "index" : { "_index" : 'fish-santa-event', "_id" : `${result.msg.userId}-${result.msg.serviceId}-${result.msg.timestamp}`, "routing" : result.msg.serviceId}},
            result.msg
          ]
      })
    })

    if (response.body.errors) {
      let remainingMessageBeforeCollected = queueEventSanta.length;
      let errorList = [];
      response.body.items.forEach( (item, idx) => { // item = { index : {status, error : {type, reason}}}
        let command = item.index || item.update;
        if (command && command.error) {
          if (command.error.type == 'es_rejected_execution_exception') { // over queue capacity, retry message
            arrFishResult[idx].numberRetry = arrFishResult[idx].numberRetry ? arrFishResult[idx].numberRetry++ : 1;
            queueEventSanta.unshift(arrFishResult[idx]);
          } else { // other error will be push to service retry.
            errorList.push(command.error);
          }
        }
      });
      if (errorList.length > 0) {
        telegram.sendMessage(config.TELEGRAM_USER_ID, `BO Fish consumer event santa: Error bulk request ${JSON.stringify(errorList)}`);
      }
      let remainingMessageAfterCollected = queueEventSanta.length;
      logger.logError('Insert result fail. Collect data to retry. Remaining message before collect [%s], after collect [%s]', remainingMessageBeforeCollected, remainingMessageAfterCollected );
    } else {
      logger.logDebug('Insert result success.');
    }

    logger.logDebug(`Successfully handle the wallet result.`);
    let totalSendingMessage = {};
    Object.keys(totalSendingMessage).forEach( (timeFrame) => {
      redisClient.multi().incrby(timeFrame, totalSendingMessage[timeFrame]).expire(timeFrame, COUNT_MESSAGE_REDIS_KEY_EXPIRE_TIME).execAsync();
    })
  } catch (err) {
    logger.logError(`Error when handling the event santa: %s`, err);
    logger.logError(`Error data: %j`, arrFishResult);
    telegram.sendMessage(config.TELEGRAM_USER_ID, `BO Fish consumer: Error bulk request ${err.message}`);

    arrFishResult.reverse();
    arrFishResult.forEach( (result) => {
      result.numberRetry = result.numberRetry ? result.numberRetry++ : 1;
      queueEventSanta.unshift(result);
    })
  } finally {
    //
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
  if (gameresult.category !== 'fish') { //ignore category is not fish
    return {msg: { isSkipped: true }};
  }
  gameresult = gameresult || {};
  gameresult.logInfo = gameresult.logInfo || {};
  gameresult.logInfo.result = gameresult.logInfo.result || {};
  
  let serviceId = gameresult.internal || '';
  let externalServiceId = gameresult.service || '';
  if (serviceId == '1998' || externalServiceId == 'ktf_1998') { // special case for fish 2.
    // populate userInfo to game state => do nothing now.
    serviceId = '1998'; //Support prod fish 2. TODO: remove later.
  } else {
    await userService.populateBasicUser(gameresult);
  }

  let sessionStatus = 'unknown';
  let tableType = FISH_TABLE_TYPE_MAPPING[gameresult.logInfo.result.gameServerKind] || 'unknown';
  let jpWinAmount = 0;
  let jpWinIds = [];
  let betIds = [];
  let bulletIds = [];
  let totalBullet = 0;
  let listKindBullet = null;
  let fishIds = [];
  let winFishIds = [];
  let ticketId = gameresult.logInfo.result.ticketId2 || 'unknown';
  const sessionType = _getSessionType(gameresult);

  let betAmount = 0; 
  let winAmount = 0;

  let metaData = null;
  let totalDragonBall = null;

  /*
    betAmount : 
      DRAGON - > totalGoldUserFire
      BULLET -> betAmt
      LAZER & BOOM -> 0
  */
  if (sessionType === FISH_SESSION_TYPE.DRAGON) {
    betAmount = gameresult.logInfo.result.totalGoldUserFire || gameresult.logInfo.result.betAmt;
  } else if (sessionType === FISH_SESSION_TYPE.BULLET) {
    betAmount = gameresult.logInfo.result.betAmt;
  }

  /*
    winAmount
      DRAGON -> totalGoldWin
      BULLET & LAZER & BOOM-> winAmount
  */
  if (sessionType === FISH_SESSION_TYPE.DRAGON) {
    winAmount = gameresult.logInfo.result.totalGoldWin;
  } else {
    winAmount = gameresult.logInfo.result.winAmount;
  }

  let winloss = (winAmount - betAmount) || 0;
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

  /* bullet id */
  if (gameresult.logInfo.result.bulletID2) {
    bulletIds.push(gameresult.logInfo.result.bulletID2);
  }

  /* fishIds */
  if (sessionType === FISH_SESSION_TYPE.DRAGON) {
    tableType = 'vip';
    fishIds = [gameresult.logInfo.result.fishKind || 32];
  } else if (sessionType === FISH_SESSION_TYPE.LAZER || sessionType === FISH_SESSION_TYPE.BOOM) {
    if (gameresult.logInfo.result.fishes) {
      fishIds = gameresult.logInfo.result.fishes.map( (fish) => {
        return fish.fishKind;
      })
    } else {
      fishIds = [gameresult.logInfo.result.fishKind];
    }
  } else {
    fishIds = [gameresult.logInfo.result.fishKind];
  }

  /* winFishIds */
  if (winAmount > 0) {
    if (sessionType === FISH_SESSION_TYPE.DRAGON) {
      winFishIds = [gameresult.logInfo.result.fishKind || 32];
    } else if (sessionType === FISH_SESSION_TYPE.LAZER || sessionType === FISH_SESSION_TYPE.BOOM) {
      if (gameresult.logInfo.result.fishes) {
        winFishIds = gameresult.logInfo.result.fishes
        .filter( (fish) => {
          return fish.winAmount > 0;
        })
        .map( (fish) => {
          return fish.fishKind;
        })
      } else {
        winFishIds = [gameresult.logInfo.result.fishKind];
      }
    } else {
      winFishIds = [gameresult.logInfo.result.fishKind];
    }
  }
  
  /* Count totalBullet */
  if (sessionType === FISH_SESSION_TYPE.DRAGON) { // dragon log.
    totalBullet = 0;
    listKindBullet = gameresult.logInfo.result.listKindBullet;
    if (listKindBullet) {
      Object.keys(listKindBullet).forEach( betId => {
        totalBullet+= listKindBullet[betId];
        betIds.push(betId);
      })
    }
  } else if (sessionType === FISH_SESSION_TYPE.LAZER || sessionType === FISH_SESSION_TYPE.BOOM){
    totalBullet = 0;
    listKindBullet = null;
    betIds.push(gameresult.logInfo.result.skillBetId);
  } else if (sessionType === FISH_SESSION_TYPE.BULLET) {
    if (gameresult.logInfo.result.betId) {
      totalBullet = 1;
      listKindBullet = {[gameresult.logInfo.result.betId] : 1};
      betIds.push(gameresult.logInfo.result.betId);
    }
  }

  /* isFinishedDragon */
  if (gameresult.requestType === 'DragonBallInfo') { // DragonBallInfo -> final dragon log.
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

  /* metaData */
  if (gameresult.requestType === 'DragonBallInfo') { // DragonBallInfo -> final dragon log.
    metaData = {
      totalDragonBall : gameresult.logInfo.result.ballKindWin
    };
    totalDragonBall = gameresult.logInfo.result.ballKindWin;
  }


  const miniBossInfo =  gameresult.logInfo.result.miniBossInfo;

  if (miniBossInfo) {
    if (!miniBossInfo.bonusItems) {
      miniBossInfo.bonusItems = [];
    } else if (miniBossInfo.bonusItems && miniBossInfo.bonusItems.length > 0 && miniBossInfo.bonusItems[0] == 0) {
      miniBossInfo.bonusItems = [];
    }
  }

  const eventSantaInfo = gameresult.logInfo.result.eventSantaInfo;
  let eventSanta = null;
  if (eventSantaInfo) {
    eventSanta = {
      goldReward      : eventSantaInfo.goldReward,
      itemId          : eventSantaInfo.itemId,
      itemIds         : (eventSantaInfo.itemIds || []).reduce((result, itemId) => {
        const itemIndex = _.findIndex(result, { itemId });
        if(itemIndex < 0) {
          result.push({
            itemId,
            count: 1
          });
        } else { 
          result[itemIndex].count += 1;
        }

        return result;
      }, []),
      listCurrentItem : eventSantaInfo.listCurrentItem
    }
  }

  const validFishResult = {
    serviceId,
    sessionId            : gameresult.playSessionId,
    sessionStatus,
    sessionType,
    timestamp            : gameresult.timeUTC,
    ticketId,
    userId               : gameresult.userId,
    userType             : (gameresult.userType || 'USER').toLowerCase(),
    displayName          : gameresult.displayName || 'unknown',
    userBrand            : gameresult.userBrand ? gameresult.userBrand.toLowerCase() : config.DEFAULT_USER_BRAND,
    betIds,
    betIdsCount          : listKindBullet, //{"10" : 45, "20" : 53}
    totalBullet,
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
    metaData,
    totalDragonBall,
    isFinishedDragon,
    miniBossInfo,
    eventSanta,
    isAuto               : gameresult.logInfo.result.isAuto || false,
    isSkipped            : _ignoreFishResult(gameresult),
  };

  return {
    rawMsg,
    msg               : validFishResult,
    transformVersion  : '1.0',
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
    sessionType = FISH_SESSION_TYPE.BULLET;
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
    delete queueFishResultLazerBoomMap[bulletId];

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
    delete queueFishResultDragonMap[queueFishResultDragonMapKey];

    delete lastFishResultData.msg.bulletIds; // delete bulletIds to save disk.

    queueFishResult.push(lastFishResultData);
    _startThreadProcessData();
    _startThreadProcessDataInterval();
  }
}
