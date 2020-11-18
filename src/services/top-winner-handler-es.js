const config = require('../config');
const _ = require('lodash');
const esClient = require('../lib/elastic').getESClient();
const indicesNameService = require('./indices-name-service');
const telegram = require('../lib/telegram');
const topwinnerPublisher = require('../publisher/topwinner-pub');
const HashMap = require("hashmap");
const MemoryCache = require('../utils/memory-cache');
const rngCache = new MemoryCache(500);
const cardCache = new MemoryCache(500);
const slotCache = new MemoryCache(3000);
const fishCache = new MemoryCache(3000);
const battleCache = new MemoryCache(3000);
const userService = require('./user-service');
const { ERR_MSG_REASON, TIME_FRAME_FORMAT } = require('../source/subscribe-constants');

const logger = require('../lib/logger');

const FISH_TABLE_TYPE_MAPPING = {
    1: 'normal',
    3: 'vip',
};

const INDEX_TIME_FRAME_FORMAT = TIME_FRAME_FORMAT.MONTH;

const moment = require('moment-timezone');
const listPlayerLog = [];

let funcCommitMessage;
let isThreadProcessDataRunning;
let totalRunning = 0;
let forceProcess = false;

const RNG_SERVICE_ID = [
    '3999', '3998', '3997', '3996', '3995', '3994', '3993', '3992', '3991', '3990',
    '3989', '3988', '3987', '3986', '3985', '3984', '3983', '3982', '3981', '3980',
    '5998'];
const SLOT_SERVICE_ID = [
    '5996', '9980', '9981', '9982', '9983', '9984', '9985', '9986', '9987', '9988', '9989', '9990', '9991', '9992', '9993', '9994', '9995', '9996', '9997', '9998', '9999'
]

const FISH_SERVICE_ID = [
    '1999', '1998', '1997', '1996', '1995', '1994', '1993', '1992', '1991', '1990'
]

const CARD_SERVICE_ID = [
    '7995', '7998'
]

const BATTLE_SERVICE_ID = [
    '6999'
]


const MYSQL_MAX_RUNNING_CONNECTION = config.TOP_WINNER_MAX_CONNECTION || 1;
const NB_PROCESS_MSG = config.TOP_WINNER_NB_PROCESS_MSG || 50;

const processData = async (message, rawMsg) => {
    if (message.timeUTC >= 1601053200000) { // only process log from '2020-09-26T00:00:00+07:00'
        await _collectTopWinner(message, rawMsg);
        _startThreadProcessData();
    }
}

function stop(cb) {
    forceProcess = true;
    _startThreadProcessData();
    setTimeout(() => { _checkStatusHandler(cb); }, 0);
}
function _checkStatusHandler(cb) {
    if (_.isEmpty(listPlayerLog) && totalRunning === 0) {
        logger.logInfo('Top winner handler stopped');
        if (_.isFunction(cb)) {
            cb();
        }
    } else {
        logger.logInfo(`Remaining data [length=%s]`, listPlayerLog.length);
        setTimeout(() => { _checkStatusHandler(cb); }, 2000);
    }
}
function getNbOfMessages() {
    return listPlayerLog.length;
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
        //   logger.logDebug('Start thread process data');
        isThreadProcessDataRunning = true;
        while (!_.isEmpty(listPlayerLog) && (listPlayerLog.length >= NB_PROCESS_MSG || forceProcess) && totalRunning < MYSQL_MAX_RUNNING_CONNECTION) {
            let listInsertPlayerlog = listPlayerLog.splice(0, NB_PROCESS_MSG)

            listInsertPlayerlog.forEach(playerLog => {
                let rawMsg = playerLog.rawMsg;
                playerLog = playerLog.msg;
                if (isNaN(playerLog.totalBet)) {
                    logger.logError('Null totalBet: %j', rawMsg);
                }
                if (isNaN(playerLog.totalWin)) {
                    logger.logError('Null totalWin: %j', rawMsg);
                }
            });

            let groupByType = _.groupBy(listInsertPlayerlog, function (playerLog) {
                return playerLog.msg.logType;
            })
            //Insert list rng
            totalRunning++;
            try {
                const failRngDataList = await functionInsertRNGTopWinner(groupByType.rng);
                const failCardDataList = await functionInsertCardTopWinner(groupByType.card);
                const failSlotDataList = await functionInsertSlotTopWinner(groupByType.slot);
                const failFishDataList = await functionInsertFishTopWinner(groupByType.fish);
                const failBattleDataList = await functionInsertBattleTopWinner(groupByType.battle);

                if (failRngDataList && failRngDataList.length > 0) {
                    listInsertPlayerlog.unshift(...failRngDataList);
                }
                if (failCardDataList && failCardDataList.length > 0) {
                    listInsertPlayerlog.unshift(...failCardDataList);
                }
                if (failSlotDataList && failSlotDataList.length > 0) {
                    listInsertPlayerlog.unshift(...failSlotDataList);
                }
                if (failFishDataList && failFishDataList.length > 0) {
                    listInsertPlayerlog.unshift(...failFishDataList);
                }
                if (failBattleDataList && failBattleDataList.length > 0) {
                    listInsertPlayerlog.unshift(...failBattleDataList);
                }

                funcCommitMessage(listInsertPlayerlog[listInsertPlayerlog.length - 1].rawMsg);

            } catch (err) {
                listPlayerLog.unshift(...listInsertPlayerlog);
                logger.logError(err);
            }
            totalRunning--;
            _startThreadProcessData();
        }
        isThreadProcessDataRunning = false;
        //   logger.logDebug('Stop thread process data');
    }
    return true;
}

async function _collectTopWinner(message, rawMsg) {
    if (message.category === "rng" || RNG_SERVICE_ID.includes(message.internal)) {
        let listPlayerLogRNG = await collectTopWinnerRNG(message, rawMsg);
        listPlayerLog.push(...listPlayerLogRNG)
    } else if ((message.category === "slot" || SLOT_SERVICE_ID.includes(message.internal))
        && message.logInfo && message.logInfo.result && message.logInfo.result.isFinish
    ) {
        let listPlayerLogSlot = await collectTopWinnerSlot(message, rawMsg);
        listPlayerLog.push(...listPlayerLogSlot)
    } else if ((message.category === "card" || CARD_SERVICE_ID.includes(message.internal))
    ) {
        if (message.logInfo && message.logInfo.result && message.logInfo.result.playerLogs) {
            let listPlayerLogCard = collectTopWinnerCard(message, rawMsg);
            listPlayerLog.push(...listPlayerLogCard)
        }
    }
    else if (message.category === 'fish' || FISH_SERVICE_ID.includes(message.internal)) {
            let listPlayerLogFish = collectTopWinnerFish(message, rawMsg);
            listPlayerLog.push(...listPlayerLogFish);
    }
    else if (message.category === 'battle' || BATTLE_SERVICE_ID.includes(message.internal)) {
        if (message.logInfo && message.logInfo.result && message.logInfo.result.playerLogs) {
            let listPlayerLogBattle = collectTopWinnerBattle(message, rawMsg);
            listPlayerLog.push(...listPlayerLogBattle);
        }
    }
}

async function collectTopWinnerRNG(message, rawMsg) {
    if (rngCache.exists(message.playSessionId)) {
        logger.logDebug(`Duplicate message with playsession id :%s`, message.playSessionId);
        return [];
    } else {
        rngCache.insert(message.playSessionId);
        let listPlayerLogRNG = [];

        if (message.logInfo && message.logInfo.result && message.logInfo.result.jackpotInfo && Array.isArray(message.logInfo.result.jackpotInfo) && message.logInfo.result.jackpotInfo.length > 0) {
            let timeStampData = moment(message.timeUTC).tz("Asia/Ho_Chi_Minh").format("YYYY-MM-DD");

            for (let i = 0; i < message.logInfo.result.jackpotInfo.length; i++) {
                const jackpotData = message.logInfo.result.jackpotInfo[i];

                if (jackpotData.playerInfos && Array.isArray(jackpotData.playerInfos) && jackpotData.playerInfos.length > 0) {
                    for (let j = 0; j < jackpotData.playerInfos.length; j++) {
                        let userInfo = await userService.populateBasicUser({ userId : jackpotData.playerInfos[j].playerId });
                        let displayName = jackpotData.playerInfos[j].displayName ? jackpotData.playerInfos[j].displayName : userInfo.displayName;
                        let userType = userInfo.userType ? userInfo.userType.toLowerCase() : 'user';
                        listPlayerLogRNG.push({
                            rawMsg,
                            msg: {
                                userId: jackpotData.playerInfos[j].playerId,
                                totalBet: 0,
                                totalWin: jackpotData.playerInfos[j].winAmount,
                                totalWinLoss: jackpotData.playerInfos[j].winAmount,
                                userType,
                                serviceId: message.internal,
                                date: timeStampData,
                                gateId: jackpotData.jackpotId,
                                count: 1,
                                logType: 'rng',
                                countWin: 1,
                                displayName
                            }
                        })
                    }
                } else {
                    let userInfo = await userService.populateBasicUser({ userId : jackpotData.userId });
                    let displayName = jackpotData.displayName ? jackpotData.displayName : userInfo.displayName;
                    let userType = userInfo.userType ? userInfo.userType.toLowerCase() : 'user';
                    listPlayerLogRNG.push({
                        rawMsg,
                        msg: {
                            userId: jackpotData.userId,
                            totalBet: 0,
                            totalWin: jackpotData.jackpotAmount,
                            totalWinLoss: jackpotData.jackpotAmount,
                            userType,
                            serviceId: message.internal,
                            date: timeStampData,
                            gateId: jackpotData.jackpotId,
                            count: 1,
                            logType: 'rng',
                            countWin: 1,
                            displayName
                        }
                    })
                }
            }
        }

        if (message.logInfo && message.logInfo.result && message.logInfo.result.playerLogs) {
            let timeStampData = moment(message.timeUTC).tz("Asia/Ho_Chi_Minh").format("YYYY-MM-DD");
                for (const playerLog of message.logInfo.result.playerLogs) {
                    for (const betInfo of playerLog.betInfos) {
                        if(!playerLog.displayName || !playerLog.userType){
                            let userInfo = await userService.populateBasicUser({ userId : playerLog.playerId });
                            playerLog.displayName = playerLog.displayName ? playerLog.displayName : userInfo.displayName;
                            playerLog.playerType = playerLog.playerType ? playerLog.playerType : userInfo.userType;
                        }
                        listPlayerLogRNG.push({
                            rawMsg,
                            msg: {
                                userId: playerLog.playerId,
                                totalBet: betInfo.moneyBet,
                                totalWin: betInfo.moneyWin,
                                totalWinLoss: betInfo.moneyWin - betInfo.moneyBet,
                                userType: !playerLog.playerType ? 'user' : playerLog.playerType.toLowerCase(),
                                serviceId: message.internal,
                                date: timeStampData,
                                gateId: betInfo.gate,
                                count: 1,
                                logType: 'rng',
                                countWin: betInfo.moneyWin > 0 ? 1 : 0,
                                displayName: playerLog.displayName
                            }
                        })
                    }
            }
        }
        return listPlayerLogRNG
    }
}

function collectTopWinnerCard(message, rawMsg) {
    if (cardCache.exists(message.playSessionId)) {
        logger.logDebug(`Duplicate message with playsession id :%s`, message.playSessionId);
        return [];
    } else {
        cardCache.insert(message.playSessionId);
        let listPlayerLogCard = [];
        if (message.logInfo && message.logInfo.result && message.logInfo.result.playerLogs) {
            let timeStampData = moment(message.timeUTC).tz("Asia/Ho_Chi_Minh").format("YYYY-MM-DD");
            message.logInfo.result.playerLogs.forEach((playerLog) => {
                if (playerLog.betInfos && Array.isArray(playerLog.betInfos)) {
                    playerLog.betInfos.forEach(betInfo => {
                        listPlayerLog.push({
                            rawMsg,
                            msg: {
                                userId: playerLog.playerId,
                                totalBet: betInfo.moneyBet,
                                totalWin: betInfo.moneyWin,
                                totalWinLoss: betInfo.moneyWin - betInfo.moneyBet,
                                userType: !playerLog.playerType ? 'user' : playerLog.playerType.toLowerCase(),
                                serviceId: message.internal,
                                date: timeStampData,
                                gateId: betInfo.gate,
                                count: 1,
                                countWin: betInfo.moneyWin > 0 ? 1 : 0,
                                logType: 'card'
                            }
                        })
                    })
                }
            })
        }
        return listPlayerLogCard
    }
}

async function collectTopWinnerSlot(message, rawMsg) {
    if (slotCache.exists(message.logInfo.result.commandId)) {
        logger.logDebug(`Duplicate message with command id :%s`, message.logInfo.result.commandId);
        return [];
    } else {
        slotCache.insert(message.logInfo.result.commandId);
        let listPlayerLogSlot = [];
        let timeStampData = moment(message.timeUTC).tz("Asia/Ho_Chi_Minh").format("YYYY-MM-DD");

        const betAmt = message.logInfo.result.betAmt;
        const winAmount = message.logInfo.result.totalWinAmount;
        const totalFreeGame = message.logInfo.result.freeGameTotal;
        const totalBonusGame = message.logInfo.result.bonusGameTotal;
        if(!message.userType){
            const userInfo = await userService.populateBasicUser({ userId: message.userId });
            message.userType = userInfo.userType;
        }
        listPlayerLogSlot.push({
            rawMsg,
            msg: {
                userId: message.userId,
                totalBet: betAmt,
                totalWin: winAmount,
                totalWinLoss: winAmount - betAmt,
                userType: !message.userType ? 'user' : message.userType.toLowerCase(),
                serviceId: message.internal,
                date: timeStampData,
                betId: message.logInfo.result.betId,
                count: 1,
                logType: 'slot',
                countWin: winAmount > betAmt ? 1 : 0,
                countDraw: winAmount === betAmt ? 1 : 0,
                countLose: winAmount === 0 ? 1 : 0,
                countDeficit: winAmount > 0 && winAmount < betAmt ? 1 : 0,
                totalBetWin: winAmount > betAmt ? betAmt : 0,
                totalWinWin: winAmount > betAmt ? winAmount : 0,
                totalBetDraw: winAmount === betAmt ? betAmt : 0,
                totalWinDraw: winAmount === betAmt ? winAmount : 0,
                totalBetLose: winAmount === 0 ? betAmt : 0,
                totalWinLose: winAmount === 0 ? winAmount : 0,
                totalBetDeficit: winAmount > 0 && winAmount < betAmt ? betAmt : 0,
                totalWinDeficit: winAmount > 0 && winAmount < betAmt ? winAmount : 0,
                totalFreeGame: totalFreeGame > 0 ? 1 : 0,
                totalBonusGame: totalBonusGame > 0 ? 1 : 0,
                totalFreeWinAmount: totalFreeGame > 0 ? winAmount : 0,
                totalBonusWinAmount: totalBonusGame > 0 ? winAmount : 0,
                totalFreeBetAmount: totalFreeGame > 0 ? betAmt : 0,
                totalBonusBetAmount: totalBonusGame > 0 ? betAmt : 0
            }
        })
        return listPlayerLogSlot
    }
}

function collectTopWinnerFish(message, rawMsg) {
    let fishCacheId = message.logInfo.userId + '-' + message.service + '-' + message.timeUTC;
    if (fishCache.exists(fishCacheId)) {
        logger.logDebug(`Duplicate message with id :%s`, fishCacheId)
        return [];
    } else {
        fishCache.insert(fishCacheId)
        let listPlayerLogFish = [];
        const tableId = message.logInfo && message.logInfo.result && message.logInfo.result.gameServerKind;

        if (message.internal == '1995') { // ignore zombie at that time.
            return listPlayerLogFish;
        }

        if (message.requestType === 'Command') {
            let timeStampData = moment(message.timeUTC).tz("Asia/Ho_Chi_Minh").format("YYYY-MM-DD");
            listPlayerLogFish.push({
                rawMsg,
                msg: {
                    userId: message.userId,
                    totalBet: message.logInfo.result.betAmt,
                    totalWin: message.logInfo.result.winAmount,
                    totalWinLoss: message.logInfo.result.winAmount - message.logInfo.result.betAmt,
                    userType: !message.userType ? 'user' : message.userType.toLowerCase(),
                    serviceId: message.internal,
                    date: timeStampData,
                    betId: message.logInfo.result.betId,
                    count: 1,
                    countWin: message.logInfo.result.winAmount > 0 ? 1 : 0,
                    fishId: message.logInfo.result.fishKind,
                    logType: 'fish',
                    roomType: FISH_TABLE_TYPE_MAPPING[tableId]
                }
            })
        } else if (message.requestType === "SkillResult") {
            let timeStampData = moment(message.timeUTC).tz("Asia/Ho_Chi_Minh").format("YYYY-MM-DD");
            listPlayerLogFish.push({
                rawMsg,
                msg: {
                    userId: message.userId,
                    totalBet: message.logInfo.result.betAmount,
                    totalWin: message.logInfo.result.winAmount,
                    totalWinLoss: message.logInfo.result.winAmount - message.logInfo.result.betAmount,
                    userType: !message.userType ? 'user' : message.userType.toLowerCase(),
                    serviceId: message.internal,
                    date: timeStampData,
                    betId: message.logInfo.result.skillBetId,
                    fishId: message.logInfo.result.skillEffect,
                    count: 1,
                    countWin: message.logInfo.result.winAmount > 0 ? 1 : 0,
                    logType: 'fish',
                    roomType: FISH_TABLE_TYPE_MAPPING[tableId]
                }
            })
        } else if (message.requestType === "DragonBallInfo") {
            let timeStampData = moment(message.timeUTC).tz("Asia/Ho_Chi_Minh").format("YYYY-MM-DD");
            listPlayerLogFish.push({
                rawMsg,
                msg: {
                    userId: message.userId,
                    totalBet: 0,
                    totalWin: message.logInfo.result.totalGoldWin,
                    totalWinLoss: message.logInfo.result.totalGoldWin,
                    userType: !message.userType ? 'user' : message.userType.toLowerCase(),
                    serviceId: message.internal,
                    date: timeStampData,
                    betId: "0",
                    fishId: message.logInfo.result.fishKind,
                    count: 0,
                    countWin: message.logInfo.result.totalGoldWin > 0 ? 1 : 0,
                    logType: 'fish',
                    roomType: FISH_TABLE_TYPE_MAPPING[3]
                }
            })
        }
        return listPlayerLogFish
    }
}

function collectTopWinnerBattle(message, rawMsg) {
    if (battleCache.exists(message.playSessionId)) {
        logger.logDebug(`Duplicate message with playsession id :%s`, message.playSessionId);
        return [];
    } else {
        battleCache.insert(message.playSessionId);
        let listPlayerLogBattle = [];
        if (message.logInfo && message.logInfo.result && message.logInfo.result.playerLogs) {
            let timeStampData = moment(message.timeUTC).tz("Asia/Ho_Chi_Minh").format("YYYY-MM-DD");
            message.logInfo.result.playerLogs.forEach((playerLog) => {
                if (playerLog.betInfos && Array.isArray(playerLog.betInfos)) {
                    playerLog.betInfos.forEach(betInfo => {
                        listPlayerLogBattle.push({
                            rawMsg,
                            msg: {
                                userId: playerLog.playerId,
                                totalBet: betInfo.moneyBet,
                                totalWin: betInfo.moneyWin,
                                totalWinLoss: betInfo.moneyWin - betInfo.moneyBet,
                                userType: !playerLog.playerType ? 'user' : playerLog.playerType.toLowerCase(),
                                serviceId: message.internal,
                                date: timeStampData,
                                gateId: betInfo.gate,
                                round: betInfo.round,
                                rate: betInfo.rate,
                                count: 1,
                                countWin: betInfo.moneyWin > 0 ? 1 : 0,
                                logType: 'battle'
                            }
                        })
                    })
                }
            })
        }
        return listPlayerLogBattle
    }
}

async function functionInsertRNGTopWinner(rngData) {
    if (rngData) {
        try {
            let buldDataRNG = await buildBulkDataESRNGCard(rngData)
            let body = buldDataRNG.flatMap((data) => {
                return buildBulkCommandRNG(data);
            });

            let response = await esClient.bulk({
                index: '',
                type: 'log',
                body
            })

            const failDataList = handleBulkESReponse(response, rngData);
            return failDataList;
        } catch (err) {
            logger.logError('functionInsertRNGTopWinner has error: %s', err.message);
            logger.logDebug('functionInsertRNGTopWinner has error: %s', err);
            return rngData;
        }
    }
}

async function functionInsertCardTopWinner(cardData) {
    if (cardData) {
        try {
            let buldDataCard = await buildBulkDataESRNGCard(cardData)
            let body = buldDataCard.flatMap((data) => {
                return buildBulkCommandCard(data);
            });
            let response = await esClient.bulk({
                index: 'card-top-winner',
                type: 'log',
                body
            })

            const failDataList = handleBulkESReponse(response, cardData);
            return failDataList;

        } catch (err) {
            logger.logError('functionInsertCardTopWinner has error: %s', err.message);
            logger.logDebug('functionInsertCardTopWinner has error: %s', err);
            return cardData;
        }
    }
}

async function functionInsertSlotTopWinner(slotData) {
    if (slotData) {
        try {
            let buldDataSlot = await buildBulkDataESSlot(slotData)
            let body = buldDataSlot.flatMap((data) => {
                return buildBulkCommandSlot(data);
            });
            let response = await esClient.bulk({
                index: 'slot-top-winner',
                type: 'log',
                body
            })

            const failDataList = handleBulkESReponse(response, slotData);
            return failDataList;

        } catch (err) {
            logger.logError('functionInsertSlotTopWinner has error: %s', err.message);
            logger.logDebug('functionInsertSlotTopWinner has error: %s', err);
            return slotData;
        }
    }
}

async function functionInsertFishTopWinner(fishData) {
    if (fishData) {
        try {
            let buldDataFish = await buildBulkDataESFish(fishData)
            let body = buldDataFish.flatMap((data) => {
                return buildBulkCommandFish(data);
            });
            let response = await esClient.bulk({
                index: '',
                type: 'log',
                body
            })

            const failDataList = handleBulkESReponse(response, fishData);
            return failDataList;

        } catch (err) {
            logger.logError('functionInsertFishTopWinner has error: %s', err.message);
            logger.logDebug('functionInsertFishTopWinner has error: %s', err);
            return fishData;
        }
    }
}

async function functionInsertBattleTopWinner(battleData) {
    if (battleData) {
        try {
            let buildDataBattle = await buildBulkDataESBattle(battleData)
            let body = buildDataBattle.flatMap((data) => {
                return buildBulkCommandBattle(data);
            });
            let response = await esClient.bulk({
                index: 'battle-top-winner',
                type: 'log',
                body
            })

            const failDataList = handleBulkESReponse(response, battleData);
            return failDataList;

        } catch (err) {
            logger.logError('functionInsertBattleTopWinner has error: %s', err.message);
            logger.logDebug('functionInsertBattleTopWinner has error: %s', err);
            return battleData;
        }
    }
}

function handleBulkESReponse(response, collectDataList) {
    if (!response.body.errors) {
        (collectDataList || []).forEach((data) => {
            const msg = data.msg;
            topwinnerPublisher.sendMessage({
                userId          : msg.userId,
                userType        : msg.userType,
                serviceId       : msg.serviceId,
                logType         : msg.logType,
                totalBet        : msg.totalBet,
                totalWin        : msg.totalWin,
                count           : msg.count,
                countWin        : msg.countWin,
                lastUpdatedAt   : msg.date
            });
        })
    }

    const failDataList = [];
    if (response.body.errors) {
        let errorList = [];
        response.body.items.forEach((item, idx) => { // item = { index : {status, error : {type, reason}}}
            let command = item.index || item.update;
            if (command && command.error) {
                if (command.error.type == 'es_rejected_execution_exception') { // over queue capacity, retry message
                    failDataList.push(collectDataList[idx]);
                } else {
                    errorList.push(command.error);
                }
            }

            if (command && !command.error) {
                const msgCollectData = collectDataList[idx].msg;
                topwinnerPublisher.sendMessage({
                    userId          : msgCollectData.userId,
                    userType        : msgCollectData.userType,
                    serviceId       : msgCollectData.serviceId,
                    logType         : msgCollectData.logType,
                    totalBet        : msgCollectData.totalBet,
                    totalWin        : msgCollectData.totalWin,
                    count           : msgCollectData.count,
                    countWin        : msgCollectData.countWin,
                    lastUpdatedAt   : msgCollectData.date
                });
            }
        })
        if (errorList.length > 0) {
            telegram.sendMessage(config.TELEGRAM_USER_ID, `BO Top winner consumer: Error bulk request ${JSON.stringify(errorList)}`);
        }
    }
    return failDataList;
}

async function buildBulkDataESRNGCard(collectDataList) {
    let buildListBulkData = [];
    collectDataList.forEach(collectData => {
        collectData = collectData.msg;
        buildListBulkData.push({
            "script": {
                "source": "ctx._source.totalBet = (double) ctx._source.totalBet + (double) params.totalBet; ctx._source.totalWin = (double)  ctx._source.totalWin + (double) params.totalWin; ctx._source.totalWinLoss = (double) ctx._source.totalWinLoss + (double) params.totalWinLoss; ctx._source.count = (double) ctx._source.count + (double) params.count; ctx._source.countWin = (double) ctx._source.countWin + (double) params.countWin",
                "lang": "painless",
                "params": {
                    "totalBet": collectData.totalBet,
                    "totalWin": collectData.totalWin,
                    "totalWinLoss": collectData.totalWinLoss,
                    "count": collectData.count,
                    "countWin": collectData.countWin
                }
            },
            "upsert": {
                "serviceId": collectData.serviceId,
                "userId": collectData.userId,
                "userType": !collectData.userType ? 'user' : collectData.userType.toLowerCase(),
                "dt": collectData.date,
                "totalBet": collectData.totalBet,
                "totalWin": collectData.totalWin,
                "totalWinLoss": collectData.totalWinLoss,
                "gateId": collectData.gateId,
                "count": collectData.count,
                "countWin": collectData.countWin,
                "displayName": collectData.displayName
            }
        })
    })
    return buildListBulkData;
}

async function buildBulkDataESSlot(collectDataList) {
    let buildListBulkData = [];
    collectDataList.forEach(collectData => {
        collectData = collectData.msg;
        if (collectData.date >= '2020-11-19') { // TODO: support prod: only update with new template from 2020-11-19
            buildListBulkData.push({
                "script": {
                    "source": "ctx._source.totalBet = (double) ctx._source.totalBet + (double) params.totalBet; ctx._source.totalWin = (double) ctx._source.totalWin + (double) params.totalWin; ctx._source.totalWinLoss = (double) ctx._source.totalWinLoss + (double) params.totalWinLoss; ctx._source.count = (double) ctx._source.count + (double) params.count; ctx._source.countWin = (double) ctx._source.countWin + (double) params.countWin; ctx._source.countDraw = (double) ctx._source.countDraw + (double) params.countDraw; ctx._source.countLose = (double) ctx._source.countLose + (double) params.countLose; ctx._source.countDeficit = (double) ctx._source.countDeficit + (double) params.countDeficit; ctx._source.totalBetWin = (double) ctx._source.totalBetWin + (double) params.totalBetWin; ctx._source.totalWinWin = (double) ctx._source.totalWinWin + (double) params.totalWinWin; ctx._source.totalBetDraw = (double) ctx._source.totalBetDraw + (double) params.totalBetDraw; ctx._source.totalWinDraw = (double) ctx._source.totalWinDraw + (double) params.totalWinDraw; ctx._source.totalBetLose = (double) ctx._source.totalBetLose + (double) params.totalBetLose; ctx._source.totalWinLose = (double) ctx._source.totalWinLose + (double) params.totalWinLose; ctx._source.totalBetDeficit = (double) ctx._source.totalBetDeficit + (double) params.totalBetDeficit; ctx._source.totalWinDeficit = (double) ctx._source.totalWinDeficit + (double) params.totalWinDeficit;ctx._source.totalFreeGame = (double) ctx._source.totalFreeGame + (double) params.totalFreeGame;ctx._source.totalBonusGame = (double) ctx._source.totalBonusGame + (double) params.totalBonusGame;ctx._source.totalFreeWinAmount = (double) ctx._source.totalFreeWinAmount + (double) params.totalFreeWinAmount;ctx._source.totalBonusWinAmount = (double) ctx._source.totalBonusWinAmount + (double) params.totalBonusWinAmount;ctx._source.totalFreeBetAmount = (double) ctx._source.totalFreeBetAmount + (double) params.totalFreeBetAmount;ctx._source.totalBonusBetAmount = (double) ctx._source.totalBonusBetAmount + (double) params.totalBonusBetAmount",
                    "lang": "painless",
                    "params": {
                        "totalBet": collectData.totalBet,
                        "totalWin": collectData.totalWin,
                        "totalWinLoss": collectData.totalWinLoss,
                        "count": collectData.count,
                        "countWin": collectData.countWin,
                        "countDraw": collectData.countDraw,
                        "countLose": collectData.countLose,
                        "countDeficit": collectData.countDeficit,
                        "totalBetWin": collectData.totalBetWin,
                        "totalWinWin": collectData.totalWinWin,
                        "totalBetDraw": collectData.totalBetDraw,
                        "totalWinDraw": collectData.totalWinDraw,
                        "totalBetLose": collectData.totalBetLose,
                        "totalWinLose": collectData.totalWinLose,
                        "totalBetDeficit": collectData.totalBetDeficit,
                        "totalWinDeficit": collectData.totalWinDeficit,
                        "totalFreeGame": collectData.totalFreeGame,
                        "totalBonusGame": collectData.totalBonusGame,
                        "totalFreeWinAmount": collectData.totalFreeWinAmount,
                        "totalBonusWinAmount": collectData.totalBonusWinAmount,
                        "totalFreeBetAmount": collectData.totalFreeBetAmount,
                        "totalBonusBetAmount": collectData.totalBonusBetAmount
                    }
                },
                "upsert": {
                    "serviceId": collectData.serviceId,
                    "userId": collectData.userId,
                    "userType": !collectData.userType ? 'user' : collectData.userType.toLowerCase(),
                    "dt": collectData.date,
                    "totalBet": collectData.totalBet,
                    "totalWin": collectData.totalWin,
                    "totalWinLoss": collectData.totalWinLoss,
                    "betId": collectData.betId,
                    "count": collectData.count,
                    "countWin": collectData.countWin,
                    "countDraw": collectData.countDraw,
                    "countLose": collectData.countLose,
                    "countDeficit": collectData.countDeficit,
                    "totalBetWin": collectData.totalBetWin,
                    "totalWinWin": collectData.totalWinWin,
                    "totalBetDraw": collectData.totalBetDraw,
                    "totalWinDraw": collectData.totalWinDraw,
                    "totalBetLose": collectData.totalBetLose,
                    "totalWinLose": collectData.totalWinLose,
                    "totalBetDeficit": collectData.totalBetDeficit,
                    "totalWinDeficit": collectData.totalWinDeficit,
                    "totalFreeGame": collectData.totalFreeGame,
                    "totalBonusGame": collectData.totalBonusGame,
                    "totalFreeWinAmount": collectData.totalFreeWinAmount,
                    "totalBonusWinAmount": collectData.totalBonusWinAmount,
                    "totalFreeBetAmount": collectData.totalFreeBetAmount,
                    "totalBonusBetAmount": collectData.totalBonusBetAmount
                }
            })
        } else {
            buildListBulkData.push({
                "script": {
                    "source": "ctx._source.totalBet = (double) ctx._source.totalBet + (double) params.totalBet; ctx._source.totalWin = (double) ctx._source.totalWin + (double) params.totalWin; ctx._source.totalWinLoss = (double) ctx._source.totalWinLoss + (double) params.totalWinLoss; ctx._source.count = (double) ctx._source.count + (double) params.count; ctx._source.countWin = (double) ctx._source.countWin + (double) params.countWin; ctx._source.countDraw = (double) ctx._source.countDraw + (double) params.countDraw; ctx._source.countLose = (double) ctx._source.countLose + (double) params.countLose; ctx._source.countDeficit = (double) ctx._source.countDeficit + (double) params.countDeficit; ctx._source.totalBetWin = (double) ctx._source.totalBetWin + (double) params.totalBetWin; ctx._source.totalWinWin = (double) ctx._source.totalWinWin + (double) params.totalWinWin; ctx._source.totalBetDraw = (double) ctx._source.totalBetDraw + (double) params.totalBetDraw; ctx._source.totalWinDraw = (double) ctx._source.totalWinDraw + (double) params.totalWinDraw; ctx._source.totalBetLose = (double) ctx._source.totalBetLose + (double) params.totalBetLose; ctx._source.totalWinLose = (double) ctx._source.totalWinLose + (double) params.totalWinLose; ctx._source.totalBetDeficit = (double) ctx._source.totalBetDeficit + (double) params.totalBetDeficit; ctx._source.totalWinDeficit = (double) ctx._source.totalWinDeficit + (double) params.totalWinDeficit;",
                    "lang": "painless",
                    "params": {
                        "totalBet": collectData.totalBet,
                        "totalWin": collectData.totalWin,
                        "totalWinLoss": collectData.totalWinLoss,
                        "count": collectData.count,
                        "countWin": collectData.countWin,
                        "countDraw": collectData.countDraw,
                        "countLose": collectData.countLose,
                        "countDeficit": collectData.countDeficit,
                        "totalBetWin": collectData.totalBetWin,
                        "totalWinWin": collectData.totalWinWin,
                        "totalBetDraw": collectData.totalBetDraw,
                        "totalWinDraw": collectData.totalWinDraw,
                        "totalBetLose": collectData.totalBetLose,
                        "totalWinLose": collectData.totalWinLose,
                        "totalBetDeficit": collectData.totalBetDeficit,
                        "totalWinDeficit": collectData.totalWinDeficit,
                        "totalFreeGame": collectData.totalFreeGame,
                        "totalBonusGame": collectData.totalBonusGame,
                        "totalFreeWinAmount": collectData.totalFreeWinAmount,
                        "totalBonusWinAmount": collectData.totalBonusWinAmount,
                        "totalFreeBetAmount": collectData.totalFreeBetAmount,
                        "totalBonusBetAmount": collectData.totalBonusBetAmount
                    }
                },
                "upsert": {
                    "serviceId": collectData.serviceId,
                    "userId": collectData.userId,
                    "userType": !collectData.userType ? 'user' : collectData.userType.toLowerCase(),
                    "dt": collectData.date,
                    "totalBet": collectData.totalBet,
                    "totalWin": collectData.totalWin,
                    "totalWinLoss": collectData.totalWinLoss,
                    "betId": collectData.betId,
                    "count": collectData.count,
                    "countWin": collectData.countWin,
                    "countDraw": collectData.countDraw,
                    "countLose": collectData.countLose,
                    "countDeficit": collectData.countDeficit,
                    "totalBetWin": collectData.totalBetWin,
                    "totalWinWin": collectData.totalWinWin,
                    "totalBetDraw": collectData.totalBetDraw,
                    "totalWinDraw": collectData.totalWinDraw,
                    "totalBetLose": collectData.totalBetLose,
                    "totalWinLose": collectData.totalWinLose,
                    "totalBetDeficit": collectData.totalBetDeficit,
                    "totalWinDeficit": collectData.totalWinDeficit
                }
            })
        }
    })
    return buildListBulkData;
}

async function buildBulkDataESFish(collectDataList) {
    const mapPlayerLog = new HashMap();
    collectDataList.forEach(data => {
        data = data.msg;
        const playerId = data.serviceId + data.userId + data.date + data.betId + data.fishId + data.roomType;
        let playerLog = mapPlayerLog.get(playerId);
        if (!playerLog) {
            playerLog = {
                serviceId: data.serviceId,
                userId: data.userId,
                userType: !data.userType ? 'user' : data.userType.toLowerCase(),
                date: data.date,
                totalBet: data.totalBet,
                totalWin: data.totalWin,
                totalWinLoss: data.totalWinLoss,
                betId: data.betId,
                fishId: data.fishId,
                count: data.count,
                countWin: data.countWin,
                roomType: data.roomType
            }
            mapPlayerLog.set(playerId, playerLog);
        } else {
            playerLog.totalBet += data.totalBet;
            playerLog.totalWin += data.totalWin;
            playerLog.totalWinLoss += data.totalWinLoss;
            playerLog.count += 1;
            playerLog.countWin += data.totalWin > 0 ? 1 : 0;
        }
    })
    let predictData = mapPlayerLog.values();
    mapPlayerLog.clear();

    let buildListBulkData = [];
    predictData.forEach(collectData => {
        buildListBulkData.push({
            "script": {
                "source": "ctx._source.totalBet = (double) ctx._source.totalBet + (double) params.totalBet; ctx._source.totalWin = (double) ctx._source.totalWin + (double) params.totalWin; ctx._source.totalWinLoss = (double) ctx._source.totalWinLoss + (double) params.totalWinLoss; ctx._source.count = (double) ctx._source.count + (double) params.count; ctx._source.countWin = (double) ctx._source.countWin + (double) params.countWin",
                "lang": "painless",
                "params": {
                    "totalBet": collectData.totalBet,
                    "totalWin": collectData.totalWin,
                    "totalWinLoss": collectData.totalWinLoss,
                    "count": collectData.count,
                    "countWin": collectData.countWin,
                }
            },
            "upsert": {
                "serviceId": collectData.serviceId,
                "userId": collectData.userId,
                "userType": !collectData.userType ? 'user' : collectData.userType.toLowerCase(),
                "dt": collectData.date,
                "totalBet": collectData.totalBet,
                "totalWin": collectData.totalWin,
                "totalWinLoss": collectData.totalWinLoss,
                "betId": collectData.betId,
                "fishId": collectData.fishId,
                "count": collectData.count,
                "countWin": collectData.countWin,
                "roomType": collectData.roomType
            }
        })
    })
    return buildListBulkData;
}

async function buildBulkDataESBattle(collectDataList) {
    let buildListBulkData = [];
    collectDataList.forEach(collectData => {
        collectData = collectData.msg;
        buildListBulkData.push({
            "script": {
                "source": "ctx._source.totalBet = (double) ctx._source.totalBet + (double) params.totalBet; ctx._source.totalWin = (double) ctx._source.totalWin + (double) params.totalWin; ctx._source.totalWinLoss = (double) ctx._source.totalWinLoss + (double) params.totalWinLoss; ctx._source.count = (double) ctx._source.count + (double) params.count; ctx._source.countWin = (double) ctx._source.countWin + (double) params.countWin",
                "lang": "painless",
                "params": {
                    "totalBet": collectData.totalBet,
                    "totalWin": collectData.totalWin,
                    "totalWinLoss": collectData.totalWinLoss,
                    "count": collectData.count,
                    "countWin": collectData.countWin,
                }
            },
            "upsert": {
                "serviceId": collectData.serviceId,
                "userId": collectData.userId,
                "userType": !collectData.userType ? 'user' : collectData.userType.toLowerCase(),
                "dt": collectData.date,
                "gateId": collectData.gateId,
                "rate": collectData.rate,
                "round": collectData.round,
                "totalBet": collectData.totalBet,
                "totalWin": collectData.totalWin,
                "totalWinLoss": collectData.totalWinLoss,
                "count": collectData.count,
                "countWin": collectData.countWin,
            }
        })
    })
    return buildListBulkData;
}

function buildBulkCommandRNG(data) {
    let index = indicesNameService.buildIndexName('rng-top-winner-', data.upsert.dt, INDEX_TIME_FRAME_FORMAT);
    return [
        { "update": { "_index": index, "_id": data.upsert.serviceId + "-" + data.upsert.userId + "-" + data.upsert.dt + "-" + data.upsert.gateId } },
        data
    ]
}

function buildBulkCommandBattle(data) {
    let index = indicesNameService.buildIndexName('battle-top-winner-', data.upsert.dt, INDEX_TIME_FRAME_FORMAT);
    return [
        { "update": { "_index": index, "_id": data.upsert.serviceId + "-" + data.upsert.userId + "-" + data.upsert.dt + "-" + data.upsert.gateId + "-" + data.upsert.round} },
        data
    ]
}

function buildBulkCommandCard(data) {
    let index = indicesNameService.buildIndexName('card-top-winner-', data.upsert.dt, INDEX_TIME_FRAME_FORMAT);
    return [
        { "update": { "_index": index, "_id": data.upsert.serviceId + "-" + data.upsert.userId + "-" + data.upsert.dt + "-" + data.upsert.gateId } },
        data
    ]
}

function buildBulkCommandSlot(data) {
    let index = indicesNameService.buildIndexName('slot-top-winner-', data.upsert.dt, INDEX_TIME_FRAME_FORMAT);
    return [
        { "update": { "_index": index, "_id": data.upsert.serviceId + "-" + data.upsert.userId + "-" + data.upsert.dt + "-" + data.upsert.betId } },
        data
    ]
}

function buildBulkCommandFish(data) {
    let index = indicesNameService.buildIndexName('fish-top-winner-', data.upsert.dt, INDEX_TIME_FRAME_FORMAT);
    return [
        { "update": { "_index": index, "_id": data.upsert.serviceId + "-" + data.upsert.userId + "-" + data.upsert.dt + "-" + data.upsert.betId + "-" + data.upsert.fishId + "-" + data.upsert.roomType } },
        data
    ]
}