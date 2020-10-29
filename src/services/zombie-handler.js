const _ = require('lodash');
const moment = require('moment');
const momentTz = require('moment-timezone')
const telegram = require('../lib/telegram');
const esClient = require('../lib/elastic').getESClient();
const redisClient = require('../lib/redis-client');
const COUNT_MESSAGE_REDIS_KEY_EXPIRE_TIME = 2 * 24 * 60 * 60; // 2 days

const userService = require('./user-service');
const logger = require('../lib/logger');
const { ERR_MSG_REASON, TIME_FRAME_FORMAT } = require('../source/subscribe-constants');
const config = require('../config');
const NB_PROCESS_MSG = config.ZOMBIE_NB_PROCESS_MSG || 50;
const ZOMBIE_MAX_RUNNING_CONNECTION = config.ZOMBIE_MAX_CONNECTION || 10;
const queueZombieResult = [];
let isThreadProcessDataRunning = false;
let zombieNbOfRunningConnection = 0;
let funcCommitMessage;
let funcEmitErrorMessage;

const INDEX_TIME_FRAME_FORMAT = TIME_FRAME_FORMAT.WEEK;

const INDEX_PREFIX = config.ES_PREFIX + 'zombie-result-';

const ZOMBIE_ACTION = {
  TIME_OUT_ITEM: 'timeoutItem',
  WINGOLD: 'wingold'
}

const SESSION_STATUS = {
  UNKNOWN: 'unknown',
  KILLED: 'killed',
  CONTRIBUTED: 'contributed',
  ITEM_EXPIRED: 'itemExpired'
}

const SPECIAL_BET_ID = {
  MINIGUN: 'minigun',
  BOOM: 'boom'
}

function getIndexName(timestamp) {
  return INDEX_PREFIX + moment(timestamp).format(INDEX_TIME_FRAME_FORMAT);
}

function buildTimeFrame(time, interval, format = 'YYYY-MM-DD hh:mm', timeZone = 'Asia/Ho_Chi_Minh'){
  let minute = momentTz(time).tz(timeZone).get('minute');
  minute = interval * Math.floor(minute/interval);
  let timeFormat = momentTz(time).tz(timeZone).set('minute',minute).format(format);
  return timeFormat
}

/**
 * Handle the zombie gameresult 
 *
 * @param gameresult {Object} The zombie gameresult object
 */
async function processData(gameresult, rawMsg) {
  logger.logDebug(`Received new zombieResult %j`, gameresult);
  const resultData = await _collectZombieResult(gameresult, rawMsg);

  if (!_.isEmpty(resultData)) {
    queueZombieResult.push(resultData);
    _startThreadProcessData();
  }

  return resultData;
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
  if (_.isEmpty(queueZombieResult) && zombieNbOfRunningConnection === 0) {
    logger.logInfo('Zombie handler stopped');
    if (_.isFunction(cb)) {
      cb();
    }
  } else {
    logger.logInfo(`Remaining data [length=%s]`, queueZombieResult.length);
    setTimeout(() => { checkStatusHandler(cb); }, 2000);
  }
}

function getNbOfMessages() {
  return queueZombieResult.length;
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

    while(!_.isEmpty(queueZombieResult) && zombieNbOfRunningConnection < ZOMBIE_MAX_RUNNING_CONNECTION) {
      try {
        zombieNbOfRunningConnection++;
        /* run async -> not await */
        _batchUpdate(queueZombieResult.splice(0, NB_PROCESS_MSG))
          .finally (() => {
            zombieNbOfRunningConnection--;
            _startThreadProcessData();
          })
        logger.logInfo(`Remaining data [length=%s]`, queueZombieResult.length);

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
 *
 * @param {*} zombieGameResult : {rawMsg, msg}
 */
function getDocumentId(zombieGameResult) {
  if(zombieGameResult.msg.sessionStatus === SESSION_STATUS.ITEM_EXPIRED) {
    const expiredItemIds = zombieGameResult.msg.expiredBonusDetails.map(({ id }) => id);
    return `${zombieGameResult.msg.userId}-${zombieGameResult.msg.serviceId}-${zombieGameResult.msg.tableId}-${expiredItemIds.join('_')}-${zombieGameResult.msg.timestamp}`;
  }
  return `${zombieGameResult.msg.userId}-${zombieGameResult.msg.serviceId}-${zombieGameResult.msg.zombieId}-${zombieGameResult.msg.timestamp}`;
}

/**
 * Make query database to insert/update data
 *
 * @param arrZombieResult  {Array}
 */
async function _batchUpdate(arrZombieResult) {
  logger.logDebug(`Handling zombieResult %j`, arrZombieResult);

  try {
    let response = await esClient.bulk({
      index : '',
      type : 'log',
      body : arrZombieResult.flatMap( (result) => {
        return [
          { "index" : { "_index" : getIndexName(result.msg.sessionEndTime), "_id" : getDocumentId(result), "routing" : result.msg.serviceId}},
          result.msg
        ]
      })
    })
    let listMessageSavedSuccess = [];

    if (response.body.errors) {
      let remainingMessageBeforeCollected = queueZombieResult.length;
      let errorList = [];
      response.body.items.forEach( (item, idx) => { // item = { index : {status, error : {type, reason}}}
        let command = item.index || item.update;
        if (command && command.error) {
          if (command.error.type == 'es_rejected_execution_exception') { // over queue capacity, retry message
            arrZombieResult[idx].numberRetry = arrZombieResult[idx].numberRetry ? arrZombieResult[idx].numberRetry++ : 1;
            queueZombieResult.unshift(arrZombieResult[idx]);
          } else { // other error will be push to service retry.
            funcEmitErrorMessage([arrZombieResult[idx]], ERR_MSG_REASON.DATA_INVALID);
            logger.logError('Index ES has error: %j', command.error);
            command.error.document = arrZombieResult[idx].msg;
            errorList.push(command.error);
          }
        } else {
          listMessageSavedSuccess.push(arrZombieResult[idx].msg)
        }
      });
      if (errorList.length > 0) {
        telegram.sendMessage(config.TELEGRAM_USER_ID, `BO Zombie consumer: Error bulk request ${JSON.stringify(errorList)}`);
      }
      let remainingMessageAfterCollected = queueZombieResult.length;
      logger.logError('Insert result fail. Collect data to retry. Remaining message before collect [%s], after collect [%s]', remainingMessageBeforeCollected, remainingMessageAfterCollected );
    } else {
      logger.logDebug('Insert result success.');
      arrZombieResult.forEach(zombieResult=>{
        listMessageSavedSuccess.push(zombieResult.msg);
      })
    }

    funcCommitMessage(arrZombieResult[arrZombieResult.length - 1].rawMsg);
    logger.logDebug(`Successfully handle the Zombie result.`);
    let totalSendingMessage = {};
    listMessageSavedSuccess.forEach( (zombieResult) => {
      let timeFrame = 'zombie-result-count-' + moment(zombieResult.sessionEndTime).format('YYYY-MM-DD-HH');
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
    logger.logError(`Error when handling the zombieResult result: %s`, err);
    logger.logError(`Error data: %j`, arrZombieResult);
    telegram.sendMessage(config.TELEGRAM_USER_ID, `BO Zombie consumer: Error bulk request ${err.message}`);

    arrZombieResult.reverse();
    arrZombieResult.forEach( (result) => {
      result.numberRetry = result.numberRetry ? result.numberRetry++ : 1;
      queueZombieResult.unshift(result);
    })
  } finally {
    //
  }

  return true;
}

async function _collectTimeOutItemZombieResult(gameresult) {
  gameresult = gameresult || {};
  gameresult.logInfo = gameresult.logInfo || {};
  gameresult.logInfo.result = gameresult.logInfo.result || {};

  const { userBrand } = await userService.populateBasicUser({ userId: gameresult.userId });
  const { roomKind, itemDetails } = gameresult.logInfo.result;

  return {
    serviceId           : gameresult.internal || '',
    exServiceId         : gameresult.service || '',
    sessionId           : gameresult.playSessionId,
    timestamp           : gameresult.timeUTC,
    userId              : gameresult.userId,
    userType            : (gameresult.userType || 'USER').toLowerCase(),
    userBrand,
    // gameVersion      : undefined,
    // gameServerKind   : undefined,
    // zombieId         : undefined,
    // zombieKind       : undefined,
    // tableId          : undefined,
    roomKind            : roomKind,
    // totalBullet      : undefined,
    // betIds           : [],
    // betIdsCount      : [],
    // bonusDetails     : [],
    // betDetails       : [],
    // winAmount        : undefined,
    // payout           : undefined,
    // betAmount        : undefined,
    // winloss          : undefined,
    sessionStatus       : SESSION_STATUS.ITEM_EXPIRED,
    // totalDamHit      : undefined,
    expiredBonusDetails : (itemDetails || []).map(itemDetail => ({
      id: itemDetail.id,
      totalBullet: itemDetail.bullet,
      createDate: itemDetail.createDate,
      endDate: itemDetail.endDate,
      timeExpired: itemDetail.timeExpired
    }))
  }
}

async function _collectWingoldZombieResult(gameresult) {
  gameresult = gameresult || {};
  gameresult.logInfo = gameresult.logInfo || {};
  gameresult.logInfo.result = gameresult.logInfo.result || {};

  // betAmt, winAmount
  const { betAmt: betAmount, winAmt: winAmount, gameServerKind, payout, betDetails, bonusDetails, totalDamHit, itemInfos } = gameresult.logInfo.result

  // winloss
  const winloss = (winAmount - betAmount) || 0;

  // betDetails
  const betDetailsData = (betDetails || []).map(betDetail => ({
      betAmt        : betDetail.betAmt,
      betId         : (({ betId, isMiniGun, isBomb }) => {
                        if(betId) return betId;
                        if(isMiniGun) return SPECIAL_BET_ID.MINIGUN;
                        if(isBomb) return SPECIAL_BET_ID.BOOM;
                      })({betId: betDetail.betId, isMiniGun: betDetail.isMiniGun, isBomb: betDetail.isBomb }),
      betKind       : betDetail.betKind,
      dam           : betDetail.dam,
      damEffect     : betDetail.damEffect,
      damTarget     : betDetail.damTarget,
      factorDam     : betDetail.factorDam,
      isKillZoombie : betDetail.isKillZoombie,
      isMiniGun     : betDetail.isMiniGun,
      isBomb        : betDetail.isBomb,
      bombId        : betDetail.bombId,
      isSkill       : betDetail.isSkill,
  }))

  // session status, betIdsCount
  const { sessionStatus, betIdsCount } = (betDetailsData || []).reduce((result, betDetail) => {
    // sessionStatus
    if (betDetail.isKillZoombie) {
      result.sessionStatus = SESSION_STATUS.KILLED;
    }
    if (!betDetail.isKillZoombie && result.sessionStatus !== SESSION_STATUS.KILLED) {
      result.sessionStatus = SESSION_STATUS.CONTRIBUTED;
    }

    // betIdsCount
    if (betDetail.betId !== '') {
      result.betIdsCount[betDetail.betId] = result.betIdsCount[betDetail.betId]? (result.betIdsCount[betDetail.betId] +1) : 1;
    }

    return result;
  }, {
    sessionStatus: SESSION_STATUS.UNKNOWN,
    betIdsCount: {},
    totalBullet: 0
  });

  // itemInfos
  let listItemInfo = [];
  listItemInfo = listItemInfo.concat(Object.values(itemInfos.listGoodGun));
  listItemInfo = listItemInfo.concat(Object.values(itemInfos.listSpecialGun));

  const { userBrand } = await userService.populateBasicUser({ userId: gameresult.userId });
  // round down time utc by 5 minute
  let betTimeFrame = buildTimeFrame(gameresult.timeUTC, 5, 'YYYY-MM-DD hh:mm', 'Asia/Ho_Chi_Minh');

  return {
    serviceId       : gameresult.internal || '',
    exServiceId     : gameresult.service || '',
    sessionId       : gameresult.playSessionId,
    timestamp       : gameresult.timeUTC,
    betTimeFrame,
    userId          : gameresult.userId,
    userType        : (gameresult.userType || 'USER').toLowerCase(),
    userBrand,
    gameVersion     : gameresult.game_version,
    gameServerKind,
    zombieId        : gameresult.logInfo.result.zombieId,
    zombieKind      : gameresult.logInfo.result.zombieKind,
    displayZombieId : gameresult.logInfo.result.displayID,
    tableId         : gameresult.logInfo.result.desk,
    roomKind        : gameresult.logInfo.result.roomKind,
    totalBullet     : (betDetailsData || []).length,
    betIds          : Object.keys(_.groupBy(betDetailsData, 'betId')),
    betIdsCount,
    bonusDetails    : (bonusDetails || []).map(bonusDetail => ({
          id            : bonusDetail.id,

          // special item
          itemBoxIndex  : bonusDetail.itemBoxIndex,
          goldReward    : bonusDetail.goldReward,

          // minigun or boom
          bullet        : bonusDetail.bullet,
          timeExpired   : bonusDetail.tmep,
          expireAt      : gameresult.timeUTC + bonusDetail.tmep,
    })),
    betDetails: betDetailsData,
    winAmount,
    payout,
    betAmount,
    winloss,
    sessionStatus,
    totalDamHit,
    // expiredBonusDetails: undefined,
    itemInfos: listItemInfo,
  }
}

async function _collectZombieResult(gameresult, rawMsg) {
  let msg;

  const action = gameresult.action;
  switch (action) {
    case ZOMBIE_ACTION.TIME_OUT_ITEM:
      msg = await _collectTimeOutItemZombieResult(gameresult);
      break;
    case ZOMBIE_ACTION.WINGOLD:
      msg = await _collectWingoldZombieResult(gameresult);
      break;
    default:
      msg = await _collectWingoldZombieResult(gameresult);
      break;
  }

  return {
    rawMsg,
    msg,
    transformVersion: '1.0',
  }
}