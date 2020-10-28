
const config = require('../config');
const _ = require('lodash');
const esClient = require('../lib/elastic').getESClient();
const indicesNameService = require('./indices-name-service');
const telegram = require('../lib/telegram');
const HashMap = require("hashmap");

const logger = require('../lib/logger');
const { ERR_MSG_REASON, TIME_FRAME_FORMAT } = require('../source/subscribe-constants');

const FISH_TABLE_TYPE_MAPPING = {
    1: 'normal',
    3: 'vip',
};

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

const INDEX_TIME_FRAME_FORMAT = TIME_FRAME_FORMAT.MONTH;



const MYSQL_MAX_RUNNING_CONNECTION = config.TOP_WINNER_MAX_CONNECTION || 1;
const NB_PROCESS_MSG = config.TOP_WINNER_NB_PROCESS_MSG || 50;

const processData = (message, rawMsg) => {
        _collectTopWinner(message, rawMsg);
        _startThreadProcessData();
}

function stop(cb) {
    forceProcess = true;
    _startThreadProcessData();
    setTimeout(() => { _checkStatusHandler(cb); }, 0);
}

function start() {
    forceProcess = false;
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
    start,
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
        isThreadProcessDataRunning = true;
        while (!_.isEmpty(listPlayerLog) && (listPlayerLog.length >= NB_PROCESS_MSG || forceProcess) && totalRunning < MYSQL_MAX_RUNNING_CONNECTION) {
            let listInsertPlayerlog = listPlayerLog.splice(0, NB_PROCESS_MSG);

            let groupByType = _.groupBy(listInsertPlayerlog, function (playerLog) {
                return playerLog.msg.logType;
            })
            totalRunning++;
            try{
                const failRngDataList = await functionInsertRNGTopWinner(groupByType.rng);
                const failCardDataList = await functionInsertCardTopWinner(groupByType.card);
                const failSlotDataList = await functionInsertSlotTopWinner(groupByType.slot);
                const failFishDataList = await functionInsertFishTopWinner(groupByType.fish);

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

                funcCommitMessage(listInsertPlayerlog[listInsertPlayerlog.length - 1].rawMsg);

            } catch (err){
                listPlayerLog.unshift(...listInsertPlayerlog);
                logger.logError(err);
            }
            totalRunning--;
        }
        isThreadProcessDataRunning = false;
    }
    return true;
}

function _collectTopWinner(message, rawMsg) {
    if (message.category === "rng" || RNG_SERVICE_ID.includes(message.serviceId)) {
        let listPlayerLogRNG = collectTopWinnerRNG(message, rawMsg);
        listPlayerLog.push(...listPlayerLogRNG);
    } else if ((message.category === "slot" || SLOT_SERVICE_ID.includes(message.serviceId)) ) {
        let listPlayerLogSlot = collectTopWinnerSlot(message, rawMsg);
        listPlayerLog.push(...listPlayerLogSlot)
    } else if ((message.category === "card" || CARD_SERVICE_ID.includes(message.serviceId))) {
        let listPlayerLogCard = collectTopWinnerCard(message, rawMsg);
            listPlayerLog.push(...listPlayerLogCard)
    } else if (message.category === 'fish' || FISH_SERVICE_ID.includes(message.serviceId)) {
        let listPlayerLogFish = collectTopWinnerFish(message, rawMsg);
        listPlayerLog.push(...listPlayerLogFish);
    }
}

function collectTopWinnerRNG(message, rawMsg) {
    let listPlayerLogRNG = [];

    if (message) {
        let timeStampData = moment(message.sessionEndTime).tz("Asia/Ho_Chi_Minh").format("YYYY-MM-DD");

        if (message.totalJpWinAmount > 0) {
            listPlayerLogRNG.push({
                rawMsg,
                msg: {
                    userId: message.userId,
                    totalBet: 0,
                    totalWin: message.totalJpWinAmount,
                    totalWinLoss: message.totalJpWinAmount,
                    userType: !message.userType ? 'user' : message.userType.toLowerCase(),
                    serviceId: message.serviceId,
                    date: timeStampData,
                    gateId: message.totalJpWinIds[0],
                    count: 1,
                    logType: 'rng',
                    countWin: 1,
                }
            })
        }
        message.betInfo.betGates.forEach(betInfo => {
            if (!_.isEmpty(betInfo)) {
                listPlayerLogRNG.push({
                    rawMsg,
                    msg: {
                        userId: message.userId,
                        totalBet: betInfo.betAmount,
                        totalWin: betInfo.winAmount,
                        totalWinLoss: betInfo.winAmount - betInfo.betAmount,
                        userType: !message.userType ? 'user' : message.userType.toLowerCase(),
                        serviceId: message.serviceId,
                        date: timeStampData,
                        gateId: betInfo.gateId,
                        count: 1,
                        logType: 'rng',
                        countWin: betInfo.winAmount > 0 ? 1 : 0
                    }
                })
            }
        })
    }
    return listPlayerLogRNG
}

function collectTopWinnerCard(message, rawMsg) {
    let listPlayerLogCard = [];
    if (message) {
        let timeStampData = moment(message.endTime).tz("Asia/Ho_Chi_Minh").format("YYYY-MM-DD");
        if (_.isEmpty(message.betInfo)) {
            listPlayerLogCard.push({
                rawMsg,
                msg: {
                    userId: message.userId,
                    totalBet: message.totalBet,
                    totalWin: message.totalWin,
                    totalWinLoss: message.totalWin - message.totalBet,
                    userType: !message.userType ? 'user' : message.userType.toLowerCase(),
                    serviceId: message.serviceId,
                    date: timeStampData,
                    gateId: 1,
                    count: 1,
                    logType: 'card',
                    countWin: message.totalWin > 0 ? 1 : 0
                }
            })
        } else if (message.betInfo.betGates) {
            message.betInfo.betGates.forEach(betInfo => {
                if (!_.isEmpty(betInfo)) {
                    listPlayerLogCard.push({
                        rawMsg,
                        msg: {
                            userId: message.userId,
                            totalBet: betInfo.betAmount,
                            totalWin: betInfo.winAmount,
                            totalWinLoss: betInfo.winAmount - betInfo.betAmount,
                            userType: !message.userType ? 'user' : message.userType.toLowerCase(),
                            serviceId: message.serviceId,
                            date: timeStampData,
                            gateId: betInfo.gateId,
                            count: 1,
                            logType: 'card',
                            countWin: betInfo.winAmount > 0 ? 1 : 0
                        }
                    })
                }
            })
        }
    }
    return listPlayerLogCard;
}

function collectTopWinnerSlot(message, rawMsg) {
    let listPlayerLogSlot = [];
    let timeStampData = moment(message.timestamp).tz("Asia/Ho_Chi_Minh").format("YYYY-MM-DD");

    listPlayerLogSlot.push({
        rawMsg,
        msg: {
            userId: message.userId,
            totalBet: message.totalBetAmount,
            totalWin: message.totalWinAmount,
            totalWinLoss: message.totalWinloss,
            userType: !message.userType ? 'user' : message.userType.toLowerCase(),
            serviceId: message.serviceId,
            date: timeStampData,
            betId: message.betId,
            count: 1,
            logType: 'slot',
            countWin: message.totalWinAmount > message.totalBetAmount ? 1 : 0,
            countDraw: message.totalWinAmount === message.totalBetAmount ? 1 : 0,
            countLose: message.totalWinAmount === 0 ? 1 : 0,
            countDeficit: message.totalWinAmount > 0 && message.totalWinAmount < message.totalBetAmount ? 1 : 0,
            totalBetWin: message.totalWinAmount > message.totalBetAmount ? message.totalBetAmount : 0,
            totalWinWin: message.totalWinAmount > message.totalBetAmount ? message.totalWinAmount : 0,
            totalBetDraw: message.totalWinAmount === message.totalBetAmount ? message.totalBetAmount : 0,
            totalWinDraw: message.totalWinAmount === message.totalBetAmount ? message.totalWinAmount : 0,
            totalBetLose: message.totalWinAmount === 0 ? message.totalBetAmount : 0,
            totalWinLose: message.totalWinAmount === 0 ? message.totalWinAmount : 0,
            totalBetDeficit: message.totalWinAmount > 0 && message.totalWinAmount < message.totalBetAmount ? message.totalBetAmount : 0,
            totalWinDeficit: message.totalWinAmount > 0 && message.totalWinAmount < message.totalBetAmount ? message.totalWinAmount : 0,
        }
    })

    return listPlayerLogSlot
}

function collectTopWinnerFish(message, rawMsg) {
    let listPlayerLogFish = [];

    if (message.serviceId == '1995') { // ignore zombie at that time.
        return listPlayerLogFish; 
    }

    if (message.sessionType === 'bullet') {
        let timeStampData = moment(message.timestamp).tz("Asia/Ho_Chi_Minh").format("YYYY-MM-DD");
        listPlayerLogFish.push({
            rawMsg,
            msg: {
                userId: message.userId,
                totalBet: message.betAmount,
                totalWin: message.winAmount,
                totalWinLoss: message.winAmount - message.betAmount,
                userType: !message.userType ? 'user' : message.userType.toLowerCase(),
                serviceId: message.serviceId,
                date: timeStampData,
                betId: message.betIds && message.betIds.length > 0 ? message.betIds[0] : '0',
                count: 1,
                countWin : message.winAmount > 0 ? 1 : 0,
                fishId: message.fishIds[0],
                logType: 'fish',
                roomType: message.tableType
            }
        })
    } else if (message.sessionType === "lazer") {
        let timeStampData = moment(message.timestamp).tz("Asia/Ho_Chi_Minh").format("YYYY-MM-DD");
        listPlayerLogFish.push({
            rawMsg,
            msg: {
                userId: message.userId,
                totalBet: message.betAmount,
                totalWin: message.winAmount,
                totalWinLoss: message.winAmount - message.betAmount,
                userType: !message.userType ? 'user' : message.userType.toLowerCase(),
                serviceId: message.serviceId,
                date: timeStampData,
                betId: message.betIds && message.betIds.length > 0 ? message.betIds[0] : '0',
                fishId: "Lazer",
                count: 1,
                countWin : message.winAmount > 0 ? 1 : 0,
                logType: 'fish',
                roomType: message.tableType
            }
        })
    } else if (message.sessionType === "boom") {
        let timeStampData = moment(message.timestamp).tz("Asia/Ho_Chi_Minh").format("YYYY-MM-DD");
        listPlayerLogFish.push({
            rawMsg,
            msg: {
                userId: message.userId,
                totalBet: message.betAmount,
                totalWin: message.winAmount,
                totalWinLoss: message.winAmount - message.betAmount,
                userType: !message.userType ? 'user' : message.userType.toLowerCase(),
                serviceId: message.serviceId,
                date: timeStampData,
                betId: message.betIds && message.betIds.length > 0 ? message.betIds[0] : '0',
                fishId: "Boom (Ngu loi)",
                count: 1,
                countWin : message.winAmount > 0 ? 1 : 0,
                logType: 'fish',
                roomType: message.tableType
            }
        })
    } else if (message.sessionType === "dragon") {
        let timeStampData = moment(message.timestamp).tz("Asia/Ho_Chi_Minh").format("YYYY-MM-DD");
        listPlayerLogFish.push({
            rawMsg,
            msg: {
                userId: message.userId,
                totalBet: message.betAmount,
                totalWin: message.winAmount,
                totalWinLoss: message.winloss,
                userType: !message.userType ? 'user' : message.userType.toLowerCase(),
                serviceId: message.serviceId,
                date: timeStampData,
                betId: "0",
                fishId: message.fishIds[0],
                count: message.totalBullet ? message.totalBullet : ( message.bulletIds & message.bulletIds.lenght > 0 ) ? message.bulletIds.length : 1 ,
                countWin : message.winAmount > 0 ? 1 : 0,
                logType: 'fish',
                roomType: message.tableType
            }
        })
    }
    return listPlayerLogFish;
}

async function functionInsertRNGTopWinner(rngData){
    if(rngData){
        try{
            let buldDataRNG = buildBulkDataESRNGCard(rngData)
            let body = buldDataRNG.flatMap( (data) => {
                return buildBulkCommandRNG(data);
            });
            let response = await esClient.bulk({
                index : '',
                type : 'log',
                body
            })
            
            const failDataList = handleBulkESReponse(response, rngData);
            return failDataList;
        } catch(err){
            logger.logError('functionInsertRNGTopWinner has error: %s', err.message);
            logger.logDebug('functionInsertRNGTopWinner has error: %s', err);
            return rngData;
        }
    }
}

async function functionInsertCardTopWinner(cardData){
    if(cardData){
        try{
            let buldDataCard = buildBulkDataESRNGCard(cardData)
            let body = buldDataCard.flatMap( (data) => {
                return buildBulkCommandCard(data);
            });
            let response = await esClient.bulk({
                index : 'card-top-winner',
                type : 'log',
                body
            })

            const failDataList = handleBulkESReponse(response, cardData);
            return failDataList;
        
        } catch(err){
            logger.logError('functionInsertCardTopWinner has error: %s', err.message);
            logger.logDebug('functionInsertCardTopWinner has error: %s', err);
            return cardData;
        }
    }
}

async function functionInsertSlotTopWinner(slotData){
    if(slotData){
        try{
            let buldDataSlot = buildBulkDataESSlot(slotData)
            let body = buldDataSlot.flatMap( (data) => {
                return buildBulkCommandSlot(data);
            });
            let response = await esClient.bulk({
                index : 'slot-top-winner',
                type : 'log',
                body
            })

            const failDataList = handleBulkESReponse(response, slotData);
            return failDataList;
        
        } catch(err){
            logger.logError('functionInsertSlotTopWinner has error: %s', err.message);
            logger.logDebug('functionInsertSlotTopWinner has error: %s', err);
            return slotData;
        }
    }
}

async function functionInsertFishTopWinner(fishData){
    if(fishData){
        try{
            let buldDataFish = buildBulkDataESFish(fishData)
            let body = buldDataFish.flatMap( (data) => {
                return buildBulkCommandFish(data);
            });
            let response = await esClient.bulk({
                index : '',
                type : 'log',
                body
            })

            const failDataList = handleBulkESReponse(response, fishData);
            return failDataList;
            
        } catch(err){
            logger.logError('functionInsertFishTopWinner has error: %s', err.message);
            logger.logDebug('functionInsertFishTopWinner has error: %s', err);
            return fishData;
        }
    }
}

function handleBulkESReponse(response, collectDataList) {
    const failDataList = [];
    if (response.body.errors) {
        let errorList = [];
        response.body.items.forEach( (item, idx) => { // item = { index : {status, error : {type, reason}}}
            let command = item.index || item.update;
            if (command && command.error) {
                if (command.error.type == 'es_rejected_execution_exception') { // over queue capacity, retry message
                    failDataList.push(collectDataList[idx]);
                } else {
                    errorList.push(command.error);
                }
            }
        })
        if (errorList.length > 0) {
            telegram.sendMessage(config.TELEGRAM_USER_ID, `BO Top winner consumer: Error bulk request ${JSON.stringify(errorList)}`);
        }
    }
    return failDataList;
}

function buildBulkDataESRNGCard(collectDataList){
    let buildListBulkData = []; 
    collectDataList.forEach(collectData=>{
        collectData = collectData.msg;
        buildListBulkData.push({
            "script" : {
                "source": "ctx._source.totalBet = (double)  ctx._source.totalBet + (double) params.totalBet; ctx._source.totalWin = (double)  ctx._source.totalWin + (double) params.totalWin; ctx._source.totalWinLoss = (double) ctx._source.totalWinLoss + (double) params.totalWinLoss; ctx._source.count = (double) ctx._source.count + (double) params.count; ctx._source.countWin = (double) ctx._source.countWin + (double) params.countWin",
                "lang": "painless",
                "params" : {
                    "totalBet" : collectData.totalBet,
                    "totalWin" : collectData.totalWin,
                    "totalWinLoss" : collectData.totalWinLoss,
                    "count" : collectData.count,
                    "countWin" : collectData.countWin
                }
            },
            "upsert" : {
                "serviceId" : collectData.serviceId,
                "userId" : collectData.userId,
                "userType": !collectData.userType ? 'user' : collectData.userType.toLowerCase(),
                "dt": collectData.date,
                "totalBet" : collectData.totalBet,
                "totalWin" : collectData.totalWin,
                "totalWinLoss" : collectData.totalWinLoss,
                "gateId" : collectData.gateId,
                "count" : collectData.count,
                "countWin" : collectData.countWin, 
            }
        })
    })
    return buildListBulkData;
}

function buildBulkDataESSlot(collectDataList){
    let buildListBulkData = []; 
    collectDataList.forEach(collectData=>{
        collectData = collectData.msg;
        buildListBulkData.push({
            "script" : {
                "source": "ctx._source.totalBet = (double) ctx._source.totalBet + (double) params.totalBet; ctx._source.totalWin = (double) ctx._source.totalWin + (double) params.totalWin; ctx._source.totalWinLoss = (double) ctx._source.totalWinLoss + (double) params.totalWinLoss; ctx._source.count = (double) ctx._source.count + (double) params.count; ctx._source.countWin = (double) ctx._source.countWin + (double) params.countWin; ctx._source.countDraw = (double) ctx._source.countDraw + (double) params.countDraw; ctx._source.countLose = (double) ctx._source.countLose + (double) params.countLose; ctx._source.countDeficit = (double) ctx._source.countDeficit + (double) params.countDeficit; ctx._source.totalBetWin = (double) ctx._source.totalBetWin + (double) params.totalBetWin; ctx._source.totalWinWin = (double) ctx._source.totalWinWin + (double) params.totalWinWin; ctx._source.totalBetDraw = (double) ctx._source.totalBetDraw + (double) params.totalBetDraw; ctx._source.totalWinDraw = (double) ctx._source.totalWinDraw + (double) params.totalWinDraw; ctx._source.totalBetLose = (double) ctx._source.totalBetLose + (double) params.totalBetLose; ctx._source.totalWinLose = (double) ctx._source.totalWinLose + (double) params.totalWinLose; ctx._source.totalBetDeficit = (double) ctx._source.totalBetDeficit + (double) params.totalBetDeficit; ctx._source.totalWinDeficit = (double) ctx._source.totalWinDeficit + (double) params.totalWinDeficit",
                "lang": "painless",
                "params" : {
                    "totalBet" : collectData.totalBet,
                    "totalWin" : collectData.totalWin,
                    "totalWinLoss" : collectData.totalWinLoss,
                    "count" : collectData.count,
                    "countWin" : collectData.countWin, 
                    "countDraw" : collectData.countDraw,
                    "countLose" : collectData.countLose,
                    "countDeficit" : collectData.countDeficit,
                    "totalBetWin" : collectData.totalBetWin,
                    "totalWinWin" : collectData.totalWinWin,
                    "totalBetDraw" : collectData.totalBetDraw,
                    "totalWinDraw" : collectData.totalWinDraw,
                    "totalBetLose" : collectData.totalBetLose,
                    "totalWinLose" : collectData.totalWinLose,
                    "totalBetDeficit" : collectData.totalBetDeficit,
                    "totalWinDeficit" : collectData.totalWinDeficit,

                }
            },
            "upsert" : {
                "serviceId" : collectData.serviceId,
                "userId" : collectData.userId,
                "userType": !collectData.userType ? 'user' : collectData.userType.toLowerCase(),
                "dt": collectData.date,
                "totalBet" : collectData.totalBet,
                "totalWin" : collectData.totalWin,
                "totalWinLoss" : collectData.totalWinLoss,
                "betId" : collectData.betId,
                "count" : collectData.count,
                "countWin" : collectData.countWin, 
                "countDraw" : collectData.countDraw,
                "countLose" : collectData.countLose,
                "countDeficit" : collectData.countDeficit,
                "totalBetWin" : collectData.totalBetWin,
                "totalWinWin" : collectData.totalWinWin,
                "totalBetDraw" : collectData.totalBetDraw,
                "totalWinDraw" : collectData.totalWinDraw,
                "totalBetLose" : collectData.totalBetLose,
                "totalWinLose" : collectData.totalWinLose,
                "totalBetDeficit" : collectData.totalBetDeficit,
                "totalWinDeficit" : collectData.totalWinDeficit
            }
        })
    })
    return buildListBulkData;
}

function buildBulkDataESFish(collectDataList){
    const mapPlayerLog = new HashMap();
    
    collectDataList.forEach(data=>{
        data = data.msg;
        let playerId = data.serviceId + data.userId + data.date + data.betId + data.fishId + data.roomType;
        let playerLog =  mapPlayerLog.get(playerId);
        if (!playerLog) {
            let playerLog = {
                serviceId : data.serviceId,
                userId : data.userId,
                userType: !data.userType ? 'user' : data.userType.toLowerCase(),
                date: data.date,
                totalBet : data.totalBet,
                totalWin : data.totalWin,
                totalWinLoss : data.totalWinLoss,
                betId : data.betId,
                fishId : data.fishId,
                count : data.count,
                countWin : data.countWin,
                roomType : data.roomType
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
    predictData.forEach(collectData=>{
        buildListBulkData.push({
            "script" : {
                "source": "ctx._source.totalBet = (double) ctx._source.totalBet + (double) params.totalBet; ctx._source.totalWin = (double) ctx._source.totalWin + (double) params.totalWin; ctx._source.totalWinLoss = (double) ctx._source.totalWinLoss + (double) params.totalWinLoss; ctx._source.count = (double) ctx._source.count + (double) params.count; ctx._source.countWin = (double) ctx._source.countWin + (double) params.countWin",
                "lang": "painless",
                "params" : {
                    "totalBet" : collectData.totalBet,
                    "totalWin" : collectData.totalWin,
                    "totalWinLoss" : collectData.totalWinLoss,
                    "count" : collectData.count,
                    "countWin" : collectData.countWin,
                }
            },
            "upsert" : {
                "serviceId" : collectData.serviceId,
                "userId" : collectData.userId,
                "userType": !collectData.userType ? 'user' : collectData.userType.toLowerCase(),
                "dt": collectData.date,
                "totalBet" : collectData.totalBet,
                "totalWin" : collectData.totalWin,
                "totalWinLoss" : collectData.totalWinLoss,
                "betId" : collectData.betId,
                "fishId" : collectData.fishId,
                "count" : collectData.count,
                "countWin" : collectData.countWin,
                "roomType" : collectData.roomType
            }
        })
    })
    return buildListBulkData;
}

function buildBulkCommandRNG(data) {
    let index = indicesNameService.buildIndexName('rng-top-winner-',data.upsert.dt, INDEX_TIME_FRAME_FORMAT);
    return [
      { "update" : {"_index" : index, "_id" : data.upsert.serviceId + "-" + data.upsert.userId + "-" + data.upsert.dt + "-" + data.upsert.gateId}},
        data
    ]
}

function buildBulkCommandCard(data) {
    let index = indicesNameService.buildIndexName('card-top-winner-', data.upsert.dt, INDEX_TIME_FRAME_FORMAT);
    return [
      { "update" : {"_index" : index, "_id" : data.upsert.serviceId + "-" + data.upsert.userId + "-" + data.upsert.dt + "-" + data.upsert.gateId}},
        data
    ]
}

function buildBulkCommandSlot(data) {
    let index = indicesNameService.buildIndexName('slot-top-winner-', data.upsert.dt, INDEX_TIME_FRAME_FORMAT);
    return [
      { "update" : {"_index" : index, "_id" : data.upsert.serviceId + "-" + data.upsert.userId + "-" + data.upsert.dt + "-" + data.upsert.betId}},
        data
    ]
}

function buildBulkCommandFish(data) {
    let index = indicesNameService.buildIndexName('fish-top-winner-',data.upsert.dt, INDEX_TIME_FRAME_FORMAT);
    return [
      { "update" : {"_index" : index, "_id" : data.upsert.serviceId + "-" + data.upsert.userId + "-" + data.upsert.dt + "-" + data.upsert.betId + "-" + data.upsert.fishId + "-" + data.upsert.roomType}},
        data
    ]
}
