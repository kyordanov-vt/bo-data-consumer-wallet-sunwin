require('dotenv').config();
const esClient = require('../lib/elastic').getESClient();;

const HashMap = require('hashmap');

const moment = require('moment-timezone');

const TABLE_NAME = 'top_winner_daily_rng';
const mysqlPool = require('../lib/mysql-pool-client');

const RNG_SERVICE_ID = [
    '3999', '3998', '3997', '3996', '3995', '3994', '3993', '3992', '3991', '3990',
    '3989', '3988', '3987', '3986', '3985', '3984', '3983', '3982', '3981', '3980',
    '5998',
    '7995', '7998'];

const ES_SIZE = 5000;

let fromDate = 1593561600000;
let toDate = 1596239999000;

const step = 14400000;
const index = 'rng-result';
async function execute() {
    while (fromDate < toDate) {
        await executePartial(fromDate, fromDate + step);
        fromDate += step;
    }
}

const mapPlayerLog = new HashMap();

async function executePartial(fromDate, toDate) {
    console.log('executePartial:from : %s to : %s',  moment(fromDate).format(), moment(toDate).format());

    let from = 0;
    let total = from + ES_SIZE;
    while (from < total) {
        let response = await esClient.search({
            index,
            body: {
                "query": {
                    "bool": {
                        "must": [
                            {
                                "terms": {
                                    "serviceId": RNG_SERVICE_ID
                                }
                            },
                            {
                                "range": {
                                    "sessionEndTime": {
                                        "gte": fromDate,
                                        "lte": toDate
                                    }
                                }
                            }
                        ],
                        "must_not": [
                            {
                                "wildcard": {
                                    "userId": "*test*"
                                }
                            },
                            {
                                "term": {
                                    "userType": "bot"
                                }
                            }
                        ],
                        "should": []
                    }
                },
                "from": from,
                "size": ES_SIZE,
                "sort": [{ "sessionEndTime": "asc" }],
                "aggs": {}
            }
        })
        if (response.statusCode == 200) {
            total = response.body.hits.total;
            response.body.hits.hits
                .map(source => {
                    return source._source;
                })
                .forEach((gameResult) => {
                    let timeStampData = moment(gameResult.sessionEndTime).tz("Asia/Ho_Chi_Minh").format("YYYY-MM-DD");
                    gameResult.betInfo.betGates.forEach(betInfo => {
                        let playerLog = mapPlayerLog.get(gameResult.userId + gameResult.serviceId + timeStampData + betInfo.gateId);
                            if (!playerLog) {
                                let playerLog = {
                                    userId: gameResult.userId,
                                    totalBet: betInfo.betAmount,
                                    totalWin: betInfo.winAmount,
                                    totalWinLose: betInfo.winAmount - betInfo.betAmount,
                                    userType: !gameResult.userType ? 'user' : gameResult.userType.toLowerCase(),
                                    serviceId: gameResult.serviceId,
                                    date: timeStampData,
                                    gateId: betInfo.gateId,
                                    count: 1,
                                    countWin: betInfo.winAmount > 0 ? 1 : 0,
                                }
                                mapPlayerLog.set(gameResult.userId, playerLog);
                            } else {
                                playerLog.totalBet += gameResult.totalBetAmount;
                                playerLog.totalWin += gameResult.totalWinAmount;
                                playerLog.totalWinLose += gameResult.totalWinAmount - gameResult.totalBetAmount;
                                playerLog.count = playerLog.count + 1;
                                playerLog.countWin += playerLog.totalWin > 0 ? 1 : 0;
                            }
                    })
                })
            console.log('Query done');
            await insertRNGTopWinner(mapPlayerLog.values());

            mapPlayerLog.clear();

            from += ES_SIZE;
            console.log(from);
            console.log(total);
            console.log(moment(toDate).valueOf())
        } else {
            console.log(response.body);
        }
    }
}

function insertRNGTopWinner(playerList) {
    return new Promise((resolve, reject) => {
        mysqlPool.getConnection((error, connection) => {
            if (error) {
                console.error(error);
                connection.release();
            } else {
                if (playerList.length > 0) {
                    let playerListQuery = playerList.map(playerLog => {
                        return `('${playerLog.userId}',${playerLog.totalWin},${playerLog.totalBet},${playerLog.totalWinLose},'${playerLog.userType}','${playerLog.serviceId}','${playerLog.date}','${playerLog.gateId}','${playerLog.count}','${playerLog.countWin}')`;
                    });

                    let query = `insert into ${TABLE_NAME} (userId,totalWin,totalBet,totalWinLose,userType,serviceId,dt,gateId,count,countWin) Values ${playerListQuery.join(',')} ON DUPLICATE KEY UPDATE totalBet = values(totalBet)+ totalBet, totalWin = values(totalWin) + totalWin, totalWinlose = values(totalWinlose) + totalWinLose, count = values(count) + count, countWin = values(countWin) + countWin`;

                    connection.query(query, playerListQuery, (error, results, fields) => {
                        connection.release();
                        if (error) {
                            console.error(error);
                            reject();
                        } else if (results.affectedRows > 0) {
                            resolve();
                        } else {
                            reject();
                        }
                    })
                }
                else {
                    connection.release();
                    resolve();
                }
            }
        })
    })
}

execute();