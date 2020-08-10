const config = require('../config');
const _ = require('lodash');
const TABLE_NAME_RNG = 'top_winner_daily_rng';
const TABLE_NAME_SLOT = 'top_winner_daily_slot';
const TABLE_NAME_CARD = 'top_winner_daily_card';
const TABLE_NAME_FISH = 'top_winner_daily_fish';

const mysqlPool = require('../lib/mysql-pool-client');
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

const processData = (message, rawMsg) => {
    _collectTopWinner(message, rawMsg);
    _startThreadProcessData();
}

function stop(cb) {
    forceProcess = true;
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
        while ((listPlayerLog.length >= NB_PROCESS_MSG || forceProcess) && totalRunning < MYSQL_MAX_RUNNING_CONNECTION) {
            console.log(listPlayerLog.length)

            let listInsertPlayerlog = listPlayerLog.splice(0, NB_PROCESS_MSG)

            let groupByType = _.groupBy(listInsertPlayerlog, function (playerLog) {
                return playerLog.msg.logType;
            })
            //Insert list rng
            totalRunning++;

            mysqlPool.getConnection(async (error, connection) => {
                if (error) {
                    totalRunning--;
                    listPlayerLog.push(...listInsertPlayerlog);
                    console.error(error);
                    connection.release();
                    _startThreadProcessData();
                } else {
                    try {
                        await insertRNGTopWinner(groupByType, connection);
                        await insertCardTopWinner(groupByType, connection);
                        await insertSlotTopWinner(groupByType, connection);
                        await insertFishTopWinner(groupByType, connection);

                        funcCommitMessage(listInsertPlayerlog[listInsertPlayerlog.length - 1].rawMsg);

                    } catch (err) {
                        console.log(err)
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

function _collectTopWinner(message, rawMsg) {
    if (message.category === "rng" || RNG_SERVICE_ID.includes(message.internal)) {
        let listPlayerLogRNG = collectTopWinnerRNG(message, rawMsg);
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
function collectTopWinnerRNG(message, rawMsg) {
    let listPlayerLogRNG = [];
    if (message.logInfo && message.logInfo.result && message.logInfo.result.playerLogs) {
        let timeStampData = moment(message.timeUTC).tz("Asia/Ho_Chi_Minh").format("YYYY-MM-DD");
        message.logInfo.result.playerLogs.forEach((playerLog) => {
            playerLog.betInfos.forEach(betInfo => {
                listPlayerLogRNG.push({
                    rawMsg,
                    msg: {
                        userId: playerLog.playerId,
                        totalBet: playerLog.totalBet,
                        totalWin: playerLog.totalWin,
                        totalWinLose: playerLog.totalWin - playerLog.totalBet,
                        userType: playerLog.playerType.toLowerCase(),
                        serviceId: message.internal,
                        date: timeStampData,
                        gateId: betInfo.gate,
                        count: 1,
                        logType: 'rng'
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
            playerLog.betInfos.forEach(betInfo => {
                listPlayerLog.push({
                    rawMsg,
                    msg: {
                        userId: playerLog.playerId,
                        totalBet: playerLog.totalBet,
                        totalWin: playerLog.totalWin,
                        totalWinLose: playerLog.totalWin - playerLog.totalBet,
                        userType: playerLog.playerType.toLowerCase(),
                        serviceId: message.internal,
                        date: timeStampData,
                        gateId: betInfo.gate,
                        count: 1,
                        logType: 'card'
                    }
                })
            })
        })
    }
    return listPlayerLogCard
}

function collectTopWinnerSlot(message, rawMsg) {
    let listPlayerLogSlot = [];
    let timeStampData = moment(message.timeUTC).tz("Asia/Ho_Chi_Minh").format("YYYY-MM-DD");
    listPlayerLogSlot.push({
        rawMsg,
        msg: {
            userId: message.userId,
            totalBet: message.logInfo.result.betAmt,
            totalWin: message.logInfo.result.totalWinAmount,
            totalWinLose: message.logInfo.result.totalWinAmount - message.logInfo.result.betAmt,
            userType: message.userType.toLowerCase(),
            serviceId: message.internal,
            date: timeStampData,
            betId: message.logInfo.result.betId,
            count: 1,
            logType: 'slot'
        }
    })
    return listPlayerLogSlot
}

function collectTopWinnerFish(message, rawMsg) {
    let listPlayerLogFish = [];
    if (message.requestType === 'Command') {
        let timeStampData = moment(message.timeUTC).tz("Asia/Ho_Chi_Minh").format("YYYY-MM-DD");
        listPlayerLogFish.push({
            rawMsg,
            msg: {
                userId: message.userId,
                totalBet: message.logInfo.result.betAmt,
                totalWin: message.logInfo.result.winAmount,
                totalWinLose: message.logInfo.result.winAmount - message.logInfo.result.betAmt,
                userType: message.userType.toLowerCase(),
                serviceId: message.internal,
                date: timeStampData,
                betId: message.logInfo.result.betId,
                count: 1,
                logType: 'fish'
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
                userType: message.userType.toLowerCase(),
                serviceId: message.internal,
                date: timeStampData,
                betId: message.logInfo.result.skillBetId,
                count: 0,
                logType: 'fish'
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
                userType: message.userType.toLowerCase(),
                serviceId: message.internal,
                date: timeStampData,
                betId: "0",
                count: 0,
                logType: 'fish'
            }
        })
    } else if ((message.category === "card" || CARD_SERVICE_ID.includes(message.internal))
    ) { //{"logType":"GameResult","category":"slot","requestId":"13df152f5fbf4788a0ef3d404ce77d3d","requestType":"Command","service":"kts_5996","internal":"5996","action":"NormalGame","logInfo":{"payLoad":{"userId":"user173","userType":"USER"},"result":{"playSessionId":"95a0a31a-04ef-425b-89f1-e40ea8b6a07f","commandId":"13df152f5fbf4788a0ef3d404ce77d3d","state":"NormalGame","betId":"10","betAmt":1000,"betDenom":1000,"freeGameRemain":0,"freeGameTotal":0,"bonusGameRemain":1,"bonusGameTotal":1,"bonusGamePlayRemain":3,"totalWinAmount":0,"normalWinAmount":0,"freeGameWinAmount":0,"bonusGameWinAmount":0,"lastWinAmount":0,"selectedOption":0,"isFinish":true,"multiplier":0,"wonWildCount":0,"messageWallet":"","promotionRemain":0,"promotionTotal":0}},"timeUTC":1591333201021,"userId":"user173","userType":"USER","playSessionId":"95a0a31a-04ef-425b-89f1-e40ea8b6a07f"}
        if (message.logInfo && message.logInfo.result && message.logInfo.result.playerLogs) {
            let timeStampData = moment(message.timeUTC).tz("Asia/Ho_Chi_Minh").format("YYYY-MM-DD");
            message.logInfo.result.playerLogs.forEach((playerLog) => {
                playerLog.betInfos.forEach(betInfo => {
                    listPlayerLog.push({
                        rawMsg,
                        msg: {
                            userId: playerLog.playerId,
                            totalBet: playerLog.totalBet,
                            totalWin: playerLog.totalWin,
                            totalWinLose: playerLog.totalWin - playerLog.totalBet,
                            userType: playerLog.playerType.toLowerCase(),
                            serviceId: message.internal,
                            date: timeStampData,
                            gateId: betInfo.gate,
                            count: 1,
                            logType: 'card'
                        }
                    })
                })
            })
        }
    }
    return listPlayerLogFish
}

function insertRNGTopWinner(groupByType, connection) {
    return new Promise((resolve, reject) => {
        if (groupByType.rng) {
            let playerListQuery = groupByType.rng.map(item => {
                const playerLog = item.msg;
                return `('${playerLog.userId}',${playerLog.totalWin},${playerLog.totalBet},${playerLog.totalWinLose},'${playerLog.userType}','${playerLog.serviceId}','${playerLog.date}','${playerLog.gateId}','${playerLog.count}')`;
            });
            connection.query(`insert into ${TABLE_NAME_RNG} (userId,totalWin,totalBet,totalWinLose,userType,serviceId,dt,gateId,count) Values${playerListQuery.join(',')} ON DUPLICATE KEY UPDATE totalBet = values(totalBet)+ totalBet, totalWin = values(totalWin) + totalWin, totalWinlose = values(totalWinlose) + totalWinLose, count = values(count) + count`, (error, results, fields) => {
                if (error) {
                    listPlayerLog.push(...groupByType.rng);
                    console.error(error);
                    reject();
                } else {
                    resolve();
                }
            })
        } else {
            resolve();
        }
    })
}

function insertCardTopWinner(groupByType, connection) {
    return new Promise((resolve, reject) => {
        if (groupByType.card) {
            let playerListQuery = groupByType.card.map(item => {
                const playerLog = item.msg;
                return `('${playerLog.userId}',${playerLog.totalWin},${playerLog.totalBet},${playerLog.totalWinLose},'${playerLog.userType}','${playerLog.serviceId}','${playerLog.date}','${playerLog.gateId}','${playerLog.count}')`;
            });
            connection.query(`insert into ${TABLE_NAME_CARD} (userId,totalWin,totalBet,totalWinLose,userType,serviceId,dt,gateId,count) Values${playerListQuery.join(',')} ON DUPLICATE KEY UPDATE totalBet = values(totalBet)+ totalBet, totalWin = values(totalWin) + totalWin, totalWinlose = values(totalWinlose) + totalWinLose, count = values(count) + count`, (error, results, fields) => {
                if (error) {
                    listPlayerLog.push(...groupByType.card);
                    console.error(error);
                    reject();
                }
                else {
                    resolve();
                }
            })
        } else {
            resolve();
        }
    })

}

function insertSlotTopWinner(groupByType, connection) {
    return new Promise((resolve, reject) => {
        if (groupByType.slot) {
            let playerListQuery = groupByType.slot.map(item => {
                const playerLog = item.msg;
                return `('${playerLog.userId}',${playerLog.totalWin},${playerLog.totalBet},${playerLog.totalWinLose},'${playerLog.userType}','${playerLog.serviceId}','${playerLog.date}','${playerLog.betId}','${playerLog.count}')`;
            });
            connection.query(`insert into ${TABLE_NAME_SLOT} (userId,totalWin,totalBet,totalWinLose,userType,serviceId,dt,betId,count) Values${playerListQuery.join(',')} ON DUPLICATE KEY UPDATE totalBet = values(totalBet)+ totalBet, totalWin = values(totalWin) + totalWin, totalWinlose = values(totalWinlose) + totalWinLose, count = values(count) + count`, (error, results, fields) => {
                if (error) {
                    listPlayerLog.push(...groupByType.slot);
                    console.error(error);
                    reject();
                } else {
                    resolve();
                }
            })
        } else {
            resolve();
        }
    })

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