const config = require('../config');
const _ = require('lodash');
const Bluebird = require('bluebird');

const logger = require('../lib/logger');
const userService = require('./user-service');

const TABLE_NAME_RNG = 'top_winner_daily_rng';
const TABLE_NAME_SLOT = 'top_winner_daily_slot';
const TABLE_NAME_CARD = 'top_winner_daily_card';
const TABLE_NAME_FISH = 'top_winner_daily_fish';

const FISH_TABLE_TYPE_MAPPING = {
    1: 'normal',
    3: 'vip',
};

const mysqlPool = require('../lib/mysql-top-winner-pool-client');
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


const MYSQL_MAX_RUNNING_CONNECTION = config.TOP_WINNER_MAX_CONNECTION || 1;
const NB_PROCESS_MSG = config.TOP_WINNER_NB_PROCESS_MSG || 50;

const processData = async (message, rawMsg) => {
    if (message.timeUTC >= 1597683600000) { // only process log from '2020-08-18T00:00:00+07:00'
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

            let groupByType = _.groupBy(listInsertPlayerlog, function (playerLog) {
                return playerLog.msg.logType;
            })
            //Insert list rng
            totalRunning++;

            mysqlPool.getConnection(async (error, connection) => {
                if (error) {
                    totalRunning--;
                    listPlayerLog.unshift(...listInsertPlayerlog);
                    logger.logErrorObj('getConnection error: %s', error);
                    if (connection){
                        connection.release();
                    }
                    _startThreadProcessData();
                } else {
                    try {
                        Bluebird.promisifyAll(connection);
                        await connection.beginTransactionAsync();
                        await insertRNGTopWinner(groupByType.rng, connection);
                        await insertCardTopWinner(groupByType.card, connection);
                        await insertSlotTopWinner(groupByType.slot, connection);
                        await insertFishTopWinner(groupByType.fish, connection);
                        
                        funcCommitMessage(listInsertPlayerlog[listInsertPlayerlog.length - 1].rawMsg);
                        await connection.commitAsync();

                    } catch (err) {
                        await connection.rollbackAsync();
                        listPlayerLog.unshift(...listInsertPlayerlog);
                        logger.logErrorObj('Insert top winner fail: %s', err);
                    } finally {
                        connection.release();
                        totalRunning--;
                        _startThreadProcessData();
                    }
                }
            })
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
        let listPlayerLogSlot = collectTopWinnerSlot(message, rawMsg);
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
}
async function collectTopWinnerRNG(message, rawMsg) {
    let listPlayerLogRNG = [];

    if (message.logInfo && message.logInfo.result && message.logInfo.result.jackpotInfo && Array.isArray(message.logInfo.result.jackpotInfo) && message.logInfo.result.jackpotInfo.length > 0) {
        let timeStampData = moment(message.timeUTC).tz("Asia/Ho_Chi_Minh").format("YYYY-MM-DD");

        for (let i = 0; i < message.logInfo.result.jackpotInfo.length; i++) {
            const jackpotData = message.logInfo.result.jackpotInfo[i];

            if (jackpotData.playerInfos && Array.isArray(jackpotData.playerInfos) && jackpotData.playerInfos.length > 0) {
                for (let j = 0; j < jackpotData.playerInfos.length; j++) {
                    const userInfo = await userService.getUserById(jackpotData.playerInfos[j].playerId);

                    listPlayerLogRNG.push({
                        rawMsg,
                        msg: {
                            userId: jackpotData.playerInfos[j].playerId,
                            totalBet: 0,
                            totalWin: jackpotData.playerInfos[j].winAmount,
                            totalWinLose: jackpotData.playerInfos[j].winAmount,
                            userType: userInfo.type,
                            serviceId: message.internal,
                            date: timeStampData,
                            gateId: jackpotData.jackpotId,
                            count: 1,
                            logType: 'rng',
                            countWin: 1,
                        }
                    })
                }
            } else {
                const userInfo = await userService.getUserById(jackpotData.userId);

                listPlayerLogRNG.push({
                    rawMsg,
                    msg: {
                        userId: jackpotData.userId,
                        totalBet: 0,
                        totalWin: jackpotData.jackpotAmount,
                        totalWinLose: jackpotData.jackpotAmount,
                        userType: userInfo.type,
                        serviceId: message.internal,
                        date: timeStampData,
                        gateId: jackpotData.jackpotId,
                        count: 1,
                        logType: 'rng',
                        countWin: 1,
                    }
                })
            }
        }
    }

    if (message.logInfo && message.logInfo.result && message.logInfo.result.playerLogs) {
        let timeStampData = moment(message.timeUTC).tz("Asia/Ho_Chi_Minh").format("YYYY-MM-DD");
        message.logInfo.result.playerLogs.forEach((playerLog) => {
            playerLog.betInfos.forEach(betInfo => {
                listPlayerLogRNG.push({
                    rawMsg,
                    msg: {
                        userId: playerLog.playerId,
                        totalBet: betInfo.moneyBet,
                        totalWin: betInfo.moneyWin,
                        totalWinLose: betInfo.moneyWin - betInfo.moneyBet,
                        userType: !playerLog.playerType ? 'user' : playerLog.playerType.toLowerCase(),
                        serviceId: message.internal,
                        date: timeStampData,
                        gateId: betInfo.gate,
                        count: 1,
                        logType: 'rng',
                        countWin: betInfo.moneyWin > 0 ? 1 : 0,
                    }
                })
            })
        })
    }
    return listPlayerLogRNG
}

function collectTopWinnerCard(message, rawMsg) {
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
                            totalWinLose: betInfo.moneyWin - betInfo.moneyBet,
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

function collectTopWinnerSlot(message, rawMsg) {
    let listPlayerLogSlot = [];
    let timeStampData = moment(message.timeUTC).tz("Asia/Ho_Chi_Minh").format("YYYY-MM-DD");

    const betAmt = message.logInfo.result.betAmt;
    const winAmount = message.logInfo.result.totalWinAmount;

    listPlayerLogSlot.push({
        rawMsg,
        msg: {
            userId: message.userId,
            totalBet: betAmt,
            totalWin: winAmount,
            totalWinLose: winAmount - betAmt,
            userType: !message.userType ? 'user' : message.userType.toLowerCase(),
            serviceId: message.internal,
            date: timeStampData,
            betId: message.logInfo.result.betId,
            count: 1,
            logType: 'slot',
            countWin: winAmount > betAmt ? 1 : 0,
            countDraw: winAmount === betAmt ? 1 : 0,
            countLose: winAmount === 0 ? 1 : 0,
            countDeficit: winAmount > 0 && winAmount < betAmt ? 1 : 0
        }
    })

    return listPlayerLogSlot
}

function collectTopWinnerFish(message, rawMsg) {
    let listPlayerLogFish = [];
    const tableId = message.logInfo && message.logInfo.result && message.logInfo.result.gameServerKind;

    if (message.requestType === 'Command') {
        let timeStampData = moment(message.timeUTC).tz("Asia/Ho_Chi_Minh").format("YYYY-MM-DD");
        listPlayerLogFish.push({
            rawMsg,
            msg: {
                userId: message.userId,
                totalBet: message.logInfo.result.betAmt,
                totalWin: message.logInfo.result.winAmount,
                totalWinLose: message.logInfo.result.winAmount - message.logInfo.result.betAmt,
                userType: !message.userType ? 'user' : message.userType.toLowerCase(),
                serviceId: message.internal,
                date: timeStampData,
                betId: message.logInfo.result.betId,
                count: 1,
                countWin : message.logInfo.result.winAmount > 0 ? 1 : 0,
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
                totalWinLose: message.logInfo.result.winAmount - message.logInfo.result.betAmount,
                userType: !message.userType ? 'user' : message.userType.toLowerCase(),
                serviceId: message.internal,
                date: timeStampData,
                betId: message.logInfo.result.skillBetId,
                fishId: message.logInfo.result.skillEffect,
                count: 1,
                countWin : message.logInfo.result.winAmount > 0 ? 1 : 0,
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
                totalWinLose: message.logInfo.result.totalGoldWin,
                userType: !message.userType ? 'user' : message.userType.toLowerCase(),
                serviceId: message.internal,
                date: timeStampData,
                betId: "0",
                fishId: message.logInfo.result.fishKind,
                count: 0,
                countWin : message.logInfo.result.totalGoldWin > 0 ? 1 : 0,
                logType: 'fish',
                roomType: FISH_TABLE_TYPE_MAPPING[3]
            }
        })
    }
    return listPlayerLogFish
}

function insertRNGTopWinner(rngData, connection) {
    if (rngData) {
        return new Promise((resolve, reject) => {
            let playerListQuery = rngData.map(item => {
                const playerLog = item.msg;
                return `('${playerLog.userId}',${playerLog.totalWin},${playerLog.totalBet},${playerLog.totalWinLose},'${playerLog.userType}','${playerLog.serviceId}','${playerLog.date}','${playerLog.gateId}','${playerLog.count}','${playerLog.countWin}')`;
            });
            connection.query(`insert into ${TABLE_NAME_RNG} (userId,totalWin,totalBet,totalWinLose,userType,serviceId,dt,gateId,count,countWin) Values${playerListQuery.join(',')} ON DUPLICATE KEY UPDATE totalBet = values(totalBet)+ totalBet, totalWin = values(totalWin) + totalWin, totalWinlose = values(totalWinlose) + totalWinLose, count = values(count) + count, countWin = values(countWin) + countWin`, (error, results, fields) => {
                if (error) {
                    listPlayerLog.push(...rngData);
                    reject(error);
                } else {
                    resolve();
                }
            })
        })
    }
}

function insertCardTopWinner(cardData, connection) {
    if (cardData) {
        return new Promise((resolve, reject) => {
            let playerListQuery = cardData.map(item => {
                const playerLog = item.msg;
                return `('${playerLog.userId}',${playerLog.totalWin},${playerLog.totalBet},${playerLog.totalWinLose},'${playerLog.userType}','${playerLog.serviceId}','${playerLog.date}','${playerLog.gateId}','${playerLog.count}','${playerLog.countWin}')`;
            });
            connection.query(`insert into ${TABLE_NAME_CARD} (userId,totalWin,totalBet,totalWinLose,userType,serviceId,dt,gateId,count,countWin) Values${playerListQuery.join(',')} ON DUPLICATE KEY UPDATE totalBet = values(totalBet)+ totalBet, totalWin = values(totalWin) + totalWin, totalWinlose = values(totalWinlose) + totalWinLose, count = values(count) + count, countWin = values(countWin) + countWin`, (error, results, fields) => {
                if (error) {
                    listPlayerLog.push(...cardData);
                    reject(error);
                }
                else {
                    resolve();
                }
            })
        })
    }
}

function insertSlotTopWinner(slotData, connection) {
    if (slotData) {
        return new Promise((resolve, reject) => {
            let playerListQuery = slotData.map(item => {
                const playerLog = item.msg;
                return `('${playerLog.userId}',${playerLog.totalWin},${playerLog.totalBet},${playerLog.totalWinLose},'${playerLog.userType}','${playerLog.serviceId}','${playerLog.date}','${playerLog.betId}','${playerLog.count}','${playerLog.countWin}','${playerLog.countDraw}','${playerLog.countLose}','${playerLog.countDeficit}')`;
            });
            connection.query(`insert into ${TABLE_NAME_SLOT} (userId,totalWin,totalBet,totalWinLose,userType,serviceId,dt,betId,count,countWin,countDraw,countLose,countDeficit) Values${playerListQuery.join(',')} ON DUPLICATE KEY UPDATE totalBet = values(totalBet)+ totalBet, totalWin = values(totalWin) + totalWin, totalWinlose = values(totalWinlose) + totalWinLose, count = values(count) + count, countWin = values(countWin) + countWin, countDraw = values(countDraw) + countDraw, countLose = values(countLose) + countLose, countDeficit = values(countDeficit) + countDeficit`, (error, results, fields) => {
                if (error) {
                    listPlayerLog.push(...slotData);
                    reject(error);
                } else {
                    resolve();
                }
            })
        })
    }
}

function insertFishTopWinner(fishData, connection) {
    if (fishData) {
        return new Promise((resolve, reject) => {
            let playerListQuery = fishData.map(item => {
                const playerLog = item.msg;
                return `('${playerLog.userId}',${playerLog.totalWin},${playerLog.totalBet},${playerLog.totalWinLose},'${playerLog.userType}','${playerLog.serviceId}','${playerLog.date}','${playerLog.betId}','${playerLog.fishId}','${playerLog.count}','${playerLog.countWin}','${playerLog.roomType}')`;
            });
            connection.query(`insert into ${TABLE_NAME_FISH} (userId,totalWin,totalBet,totalWinLose,userType,serviceId,dt,betId,fishId,count,countWin,roomType) Values${playerListQuery.join(',')} ON DUPLICATE KEY UPDATE totalBet = values(totalBet)+ totalBet, totalWin = values(totalWin) + totalWin, totalWinlose = values(totalWinlose) + totalWinLose, count = values(count) + count, countWin = values(countWin) + countWin`, (error, results, fields) => {
                if (error) {
                    listPlayerLog.push(...fishData);
                    reject(error)
                } else if (results.affectedRows > 0) {
                    resolve();
                }
            })
        })
    }
}

function insertFishTopWinner(groupByType, connection) {
    return new Promise((resolve, reject) => {
        if (groupByType.fish) {
            let playerListQuery = groupByType.fish.map(item => {
                const playerLog = item.msg;
                return `('${playerLog.userId}',${playerLog.totalWin},${playerLog.totalBet},${playerLog.totalWinLose},'${playerLog.userType}','${playerLog.serviceId}','${playerLog.date}','${playerLog.betId}','${playerLog.count}')`;
            });
            connection.query(`insert into ${TABLE_NAME_FISH} (userId,totalWin,totalBet,totalWinLose,userType,serviceId,dt,betId,count) Values${playerListQuery.join(',')} ON DUPLICATE KEY UPDATE totalBet = values(totalBet)+ totalBet, totalWin = values(totalWin) + totalWin, totalWinlose = values(totalWinlose) + totalWinLose, count = values(count) + count`, (error, results, fields) => {
                if (error) {
                    listPlayerLog.push(...groupByType.fish);
                    console.error(error);
                    reject()
                } else if (results.affectedRows > 0) {
                    resolve();
                }
            })
        } else {
            resolve();
        }
    })
}