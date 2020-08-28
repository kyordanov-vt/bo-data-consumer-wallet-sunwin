/**
 * Migrate data from ES BO slot-result to Mysql top_winner_daily_slot
 */

require('dotenv').config();
const  esClient = require('../lib/elastic').getESClient();;

const HashMap = require('hashmap');

const moment = require('moment-timezone');

const TABLE_NAME_SLOT = 'top_winner_daily_slot';
const mysqlPool = require('../lib/mysql-top-winner-pool-client');

const SLOT_SERVICE_ID = [
    '5996', '5999',
    '9970', '9971', '9972', '9973', '9974', '9975', '9976', '9977', '9978', '9979',
    '9980', '9981', '9982', '9983', '9984', '9985', '9986', '9987', '9988', '9989',
    '9990', '9991', '9992', '9993', '9994', '9995', '9996', '9997', '9998', '9999'
]

const ES_SIZE = 5000;

let fromDate = 1596214800000;// 08/01/2020, 00:00:00
let toDate = 1597510799999; // 08/15/2020, 00:00:00

const step = 900000; // 15m
const index = 'slot-result';
async function execute() {
    while(fromDate < toDate) {
        await executePartial(fromDate, fromDate + step);
        fromDate += step;
    }
}

const mapPlayerLog = new HashMap();

async function executePartial(fromDate, toDate) {
    console.log('executePartial: ', {fromDate, toDate});
    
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
                                  "serviceId": SLOT_SERVICE_ID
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
        console.log()
        if (response.statusCode == 200 && response.body._shards.failed == 0) {
            total = response.body.hits.total;
            response.body.hits.hits
                .map(source => {
                    return source._source;
                })
                .forEach((gameResult) => {
                    let timeStampData = moment(gameResult.timestamp).tz("Asia/Ho_Chi_Minh").format("YYYY-MM-DD");
                    let playerLog = mapPlayerLog.get(gameResult.userId+gameResult.serviceId+timeStampData+gameResult.betId);
                    if(!playerLog){
                   let  playerLog = {
                            userId: gameResult.userId,
                            totalBet: gameResult.totalBetAmount,
                            totalWin: gameResult.totalWinAmount,
                            totalWinLose: gameResult.totalWinAmount - gameResult.totalBetAmount,
                            userType: gameResult.userType.toLowerCase(),
                            serviceId: gameResult.serviceId,
                            date: timeStampData,
                            betId: gameResult.betId,
                            count: 1,
                            countWin: gameResult.totalWinAmount > gameResult.totalBetAmount ? 1 : 0,
                            countDraw: gameResult.totalWinAmount === gameResult.totalBetAmount ? 1 : 0,
                            countLose: gameResult.totalWinAmount === 0 ? 1 : 0,
                            countDeficit: gameResult.totalWinAmount > 0 && gameResult.totalWinAmount < gameResult.totalBetAmount ? 1 : 0
                        }
                        mapPlayerLog.set(gameResult.userId+gameResult.serviceId+timeStampData+gameResult.betId, playerLog);
                    } else {
                            playerLog.totalBet += gameResult.totalBetAmount;
                            playerLog.totalWin += gameResult.totalWinAmount;
                            playerLog.totalWinLose += gameResult.totalWinAmount - gameResult.totalBetAmount;
                            playerLog.count = playerLog.count + 1;
                            playerLog.countWin += gameResult.totalWinAmount > gameResult.totalBetAmount ?  1 : 0;
                            playerLog.countDraw += gameResult.totalWinAmount === gameResult.totalBetAmount ? 1 : 0;
                            playerLog.countLose += gameResult.totalWinAmount === 0 ? 1 : 0;
                            playerLog.countDeficit += gameResult.totalWinAmount > 0 && gameResult.totalWinAmount < gameResult.totalBetAmount ? 1 : 0;
                    }
                });

            console.log("------Process Query-------");
            console.log(
                "fromDate : %s -> toDate : %s",
                moment(fromDate).format("YYYY-MM-DD HH:mm:ss"),
                moment(toDate).format("YYYY-MM-DD HH:mm:ss")
            );
            console.log(
                "from : %s - total: %s",
                from,
                total
            );
            
            if (mapPlayerLog.count() > 0) {
                await insertSlotTopWinner(mapPlayerLog.values());
                mapPlayerLog.clear();
            }

            console.log('Query done');
            console.log("---------------------------");
            
            from += ES_SIZE;
        } else {
            console.error('%j', response.body);
            process.exit(0);
        }
    }
}

function insertSlotTopWinner(playerList) {
    return new Promise( (resolve, reject) => {
        mysqlPool.getConnection((error, connection) => {
            if (error) {
                console.error(error);
                connection.release();
            } else {
                if(playerList.length>0){
                    let playerListQuery = playerList.map( playerLog => {
                        return `('${playerLog.userId}',${playerLog.totalWin},${playerLog.totalBet},${playerLog.totalWinLose},'${playerLog.userType}','${playerLog.serviceId}','${playerLog.date}','${playerLog.betId}',${playerLog.count},${playerLog.countWin},${playerLog.countDraw},${playerLog.countLose},${playerLog.countDeficit})`;
                    });
                    let query =  `insert into ${TABLE_NAME_SLOT} (userId,totalWin,totalBet,totalWinLose,userType,serviceId,dt,betId,count,countWin,countDraw,countLose,countDeficit) Values ${playerListQuery.join(',')} ON DUPLICATE KEY UPDATE totalBet = values(totalBet)+ totalBet, totalWin = values(totalWin) + totalWin, totalWinlose = values(totalWinlose) + totalWinLose, count = values(count) + count, countWin = values(countWin) + countWin, countDraw = values(countDraw) + countDraw, countLose = values(countLose) + countLose, countDeficit = values(countDeficit) + countDeficit`;
                    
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
                } else {
                    connection.release();
                    resolve();
                }}
        })
    })
}

execute();