const config = require('../config');

const TABLE_NAME = 'top_winner_daily';
const mysqlPool = require('../lib/mysql-pool-client');
const moment = require('moment-timezone');
const listPlayerLog = [];
let funcCommitMessage;

const RNG_SERVICE_ID = [
    '3999','3998','3997','3996','3995','3994','3993','3992','3991','3990',
    '3989','3988','3987','3986','3985','3984','3983','3982','3981','3980',
    '5998',
    '7995'];
const SLOT_SERVICE_ID = [
    '5996','9980', '9981', '9982', '9983', '9984', '9985', '9986', '9987', '9988', '9989', '9990', '9991', '9992', '9993', '9994', '9995', '9996', '9997', '9998', '9999'
]

const processData = (message, rawMsg) => {
    if (RNG_SERVICE_ID.includes(message.internal)) {
        if (message.logInfo && message.logInfo.result && message.logInfo.result.playerLogs) {
            // let timeStampData = moment(message.timeUTC).tz("Asia/Ho_Chi_Minh").format("YYYY-MM-DD");
            let minute = moment(message.timeUTC).get('minute')
            minute = 5 * Math.floor(minute / 5);
            let timeStampData = moment(message.timeUTC).set('minute', minute).tz("Asia/Ho_Chi_Minh").format("YYYY-MM-DD hh:mm");
            message.logInfo.result.playerLogs.forEach((playerLog) => {
                if(playerLog.playerType.toLowerCase() != 'bot'){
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
                            betId: "0",
                            count: 1
                        }
                    })
                }
            })
        }
    } else if ((message.category === "slot" || SLOT_SERVICE_ID.includes(message.internal))
        && message.logInfo && message.logInfo.result && message.logInfo.result.isFinish
    ) { //{"logType":"GameResult","category":"slot","requestId":"13df152f5fbf4788a0ef3d404ce77d3d","requestType":"Command","service":"kts_5996","internal":"5996","action":"NormalGame","logInfo":{"payLoad":{"userId":"user173","userType":"USER"},"result":{"playSessionId":"95a0a31a-04ef-425b-89f1-e40ea8b6a07f","commandId":"13df152f5fbf4788a0ef3d404ce77d3d","state":"NormalGame","betId":"10","betAmt":1000,"betDenom":1000,"freeGameRemain":0,"freeGameTotal":0,"bonusGameRemain":1,"bonusGameTotal":1,"bonusGamePlayRemain":3,"totalWinAmount":0,"normalWinAmount":0,"freeGameWinAmount":0,"bonusGameWinAmount":0,"lastWinAmount":0,"selectedOption":0,"isFinish":true,"multiplier":0,"wonWildCount":0,"messageWallet":"","promotionRemain":0,"promotionTotal":0}},"timeUTC":1591333201021,"userId":"user173","userType":"USER","playSessionId":"95a0a31a-04ef-425b-89f1-e40ea8b6a07f"}
        // let timeStampData = moment(message.timeUTC).tz("Asia/Ho_Chi_Minh").format("YYYY-MM-DD");
        if(message.userType.toLowerCase() != 'bot'){
        let minute = moment(message.timeUTC).get('minute')
        minute = 5 * Math.floor(minute / 5);
        let timeStampData = moment(message.timeUTC).set('minute', minute).tz("Asia/Ho_Chi_Minh").format("YYYY-MM-DD hh:mm");
        listPlayerLog.push({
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
                count: 1
            }
        })
    }
    }
}

let totalRunning = 0;
const MAX_RUNING_CONNECTION = 10;

setInterval(() => {
    console.log('listPlayerLog.length = ', listPlayerLog.length, ' totalRunning = ', totalRunning);
    while (listPlayerLog.length > 0 && /* TODO || => && */ totalRunning < MAX_RUNING_CONNECTION) {
        let listInsertPlayerlog = listPlayerLog.splice(0, listPlayerLog.length)
        let playerListQuery = listInsertPlayerlog.map(item => {
            const playerLog = item.msg;
            return `('${playerLog.userId}',${playerLog.totalWin},${playerLog.totalBet},${playerLog.totalWinLose},'${playerLog.userType}','${playerLog.serviceId}','${playerLog.date}','${playerLog.betId}','${playerLog.count}')`;
        });

        totalRunning++;
        mysqlPool.getConnection((error, connection) => {
            if (error) {
                totalRunning--;
                listPlayerLog.push(...listInsertPlayerlog);
                console.error(error);
                connection.release();
            } else {
                connection.query(`insert into ${TABLE_NAME} (userId,totalWin,totalBet,totalWinLose,userType,serviceId,dt,betId,count) Values${playerListQuery.join(',')} ON DUPLICATE KEY UPDATE totalBet = values(totalBet)+ totalBet, totalWin = values(totalWin) + totalWin, totalWinlose = values(totalWinlose) + totalWinLose, count = values(count) + count`, (error, results, fields) => {
                    totalRunning--;
                    connection.release();
                    if (error) {
                        listPlayerLog.push(...listInsertPlayerlog);
                        console.error(error);
                    } else if (results.affectedRows > 0) {
                        console.log('Insert or update successfully.', JSON.stringify(listInsertPlayerlog));
                        funcCommitMessage(playerListQuery[playerListQuery.length - 1].rawMsg);
                    }
                    else {
                        console.log('Insert or update fail.', JSON.stringify(listInsertPlayerlog));
                    }
                })
            }
        })
    }
}, 500);
function stop(cb) {
    forceProcess = true;
    _startThreadProcessData();
    setTimeout(() => { _checkStatusHandler(cb); }, 0);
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