const config = require('../config');

const TABLE_NAME = 'top_winner';
const mysqlPool = require('../lib/mysql-pool-client');

const listPlayerLog = [];
const processData = (messageText) => {
    if (messageText) {
        try {
            let message = JSON.parse(messageText);

            if (config.RNG_SERVICE_ID.includes(message.internal)) {
                if (message.logInfo && message.logInfo.result && message.logInfo.result.playerLogs) {
                    message.logInfo.result.playerLogs.forEach( (playerLog) => {
                        listPlayerLog.push({
                            userId : playerLog.playerId,
                            displayName : playerLog.displayName,
                            totalBet : playerLog.totalBet,
                            totalWin : playerLog.totalWin,
                            totalWinLose : playerLog.totalWin - playerLog.totalBet,
                            userType : playerLog.playerType,
                            updatedTime : Date.now(),
                            serviceId : message.internal
                        })
                    })
                }
            }
        } catch (err) {
            console.log(err);
            console.log('Error when process message: ', messageText);
        }
    }
}

let totalRunning = 0;
const MAX_RUNING_CONNECTION = 10;

setInterval( () => {
    console.log('listPlayerLog.length = ', listPlayerLog.length, ' totalRunning = ', totalRunning);
    while (listPlayerLog.length > 0 && /* TODO || => && */ totalRunning < MAX_RUNING_CONNECTION) {
        totalRunning++;
        let playerLog = listPlayerLog.shift();
        mysqlPool.getConnection( (error, connection) => {
            if (error) {
                totalRunning--;
                listPlayerLog.push(playerLog);
                console.error(error);
                connection.release();
            } else {
                connection.query(`select userId from ${TABLE_NAME} where userId = ? AND serviceId = ?`, [playerLog.userId, playerLog.serviceId], (error, results, fields) => {
                    if (error) {
                        totalRunning--;
                        listPlayerLog.push(playerLog);
                        console.error(error);
                        connection.release();
                    } else {
                        if (results.length > 0) { // existing
                            connection.query(`update ${TABLE_NAME} set totalBet = totalBet + ?, totalWin = totalWin + ?, totalWinlose = totalWinlose + ? where userId = ? AND serviceId = ?`,
                                [playerLog.totalBet, playerLog.totalWin, playerLog.totalWinLose, playerLog.userId, playerLog.serviceId],
                                (error, results, fields) => {
                                    totalRunning--;
                                    connection.release();
                                    if (error) {
                                        listPlayerLog.push(playerLog);
                                        console.error(error);
                                    } else if (results.affectedRows > 0){
                                        console.log('Update successfully.', JSON.stringify(playerLog));
                                    } else {
                                        console.log('Update fail.', JSON.stringify(playerLog))
                                    }
                                })
                        } else {
                            connection.query(`insert into ${TABLE_NAME} set ?`, playerLog, (error, results, fields) => {
                                totalRunning--;
                                connection.release();
                                if (error) {
                                    listPlayerLog.push(playerLog);
                                    console.error(error);
                                } else if (results.affectedRows > 0){
                                   console.log('Insert successfully.', JSON.stringify(playerLog));
                                } else {
                                    console.log('Insert fail.', JSON.stringify(playerLog));
                                }
                            })
                        }
                    }
                })
            }
        })
    }
},500);

module.exports = {
    processData
}