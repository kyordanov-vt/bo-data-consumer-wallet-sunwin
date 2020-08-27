require('dotenv').config();
const esClient = require('../lib/elastic').getESClient();;

const HashMap = require('hashmap');
const _ = require('lodash');
const moment = require('moment-timezone');

const TABLE_NAME = 'top_winner_daily_card';
const mysqlPool = require('../lib/mysql-top-winner-pool-client');

const CARD_SERVICE_ID = [
    '7995', '7998'
];

const ES_SIZE = 5000;

let fromDate = 1596214800000;// 08/01/2020, 00:00:00
let toDate = 1597510799999; // 08/15/2020, 00:00:00

const step = 900000; // 15m

const index = 'card-result';
async function execute() {
    while (fromDate < toDate) {
        await executePartial(fromDate, fromDate + step);
        fromDate += step;
    }
}

const mapPlayerLog = new HashMap();

async function executePartial(fromDate, toDate) {
    console.log('executePartial: ', { fromDate, toDate });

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
                                    "serviceId": CARD_SERVICE_ID
                                }
                            },
                            {
                                "range": {
                                    "timestamp": {
                                        "gte": fromDate,
                                        "lte": toDate
                                    }
                                }
                            }
                        ],
                        "must_not": [],
                        "should": []
                    }
                },
                "from": from,
                "size": ES_SIZE,
                "sort": [{ "timestamp": "asc" }],
                "aggs": {}
            }
        })
        if (response.statusCode == 200 && response.body._shards.failed == 0) {
            total = response.body.hits.total;
            response.body.hits.hits
                .map(source => {
                    return source._source;
                })
                .forEach((gameResult) => {
                    let timeStampData = moment(gameResult.timestamp).tz("Asia/Ho_Chi_Minh").format("YYYY-MM-DD");
                    if (!gameResult.betInfo) {
                        let gateId = 1;
                        let playerLog = mapPlayerLog.get(gameResult.userId + gameResult.serviceId + timeStampData + gateId);
                        if (!playerLog) {
                            let playerLog = {
                                userId: gameResult.userId,
                                totalBet: gameResult.totalBet,
                                totalWin: gameResult.totalWin,
                                totalWinLose: gameResult.totalWin - gameResult.totalBet,
                                userType: !gameResult.userType ? 'user': gameResult.userType.toLowerCase(),
                                serviceId: gameResult.serviceId,
                                date: timeStampData,
                                gateId,
                                count: 1,
                                countWin: gameResult.totalWin > 0 ? 1 : 0,
                            }
                            mapPlayerLog.set(gameResult.userId + gameResult.serviceId + timeStampData + gateId, playerLog);
                        } else {
                            playerLog.totalBet += gameResult.totalBet;
                            playerLog.totalWin += gameResult.totalWin;
                            playerLog.totalWinLose += gameResult.totalWin - gameResult.totalBet;
                            playerLog.count += 1;
                            playerLog.countWin += gameResult.totalWin > 0 ? 1 : 0;
                        }
                    } else {
                        gameResult.betInfo.betGates.forEach(betInfo => {
                            if (!_.isEmpty(betInfo)) {
                                let playerLog = mapPlayerLog.get(gameResult.userId + gameResult.serviceId + timeStampData + betInfo.gateId);
                                if (!playerLog) {
                                    playerLog = {
                                        userId: gameResult.userId,
                                        totalBet: betInfo.betAmount,
                                        totalWin: betInfo.winAmount,
                                        totalWinLose: betInfo.winAmount - betInfo.betAmount,
                                        userType: !gameResult.userType ? 'user' : gameResult.userType.toLowerCase(),
                                        serviceId: gameResult.serviceId,
                                        date: timeStampData,
                                        gateId: betInfo.gateId,
                                        count: 1,
                                        countWin: betInfo.winAmount > 0 ? 1 : 0
                                    }
                                    mapPlayerLog.set(gameResult.userId + gameResult.serviceId + timeStampData + betInfo.gateId, playerLog);
                                } else {
                                    playerLog.totalBet += betInfo.betAmount;
                                    playerLog.totalWin += betInfo.winAmount;
                                    playerLog.totalWinLose += betInfo.winAmount - betInfo.betAmount;
                                    playerLog.count += 1;
                                    playerLog.countWin += betInfo.winAmount > 0 ? 1 : 0;
                                }
                            }
                        })
                    }

                });
            await insertCardTopWinner(mapPlayerLog.values());

            mapPlayerLog.clear();

            console.log('----------------')
            console.log(
                "fromDate : %s -> toDate : %s",
                moment(fromDate).format("YYYY-MM-DD HH:mm:ss"),
                moment(toDate).format("YYYY-MM-DD HH:mm:ss"),
            );
            console.log("from: %s total: %s",from,total);
            console.log('Query done');
            from += ES_SIZE;
        } else {
            console.error('%j', response.body);
            process.exit(0);
        }
    }
}

function insertCardTopWinner(playerList) {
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