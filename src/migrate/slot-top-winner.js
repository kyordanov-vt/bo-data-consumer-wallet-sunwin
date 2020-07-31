const config = require('../config');
const  esClient = require('../../src/lib/elastic').getESClient();;

const HashMap = require('hashmap');

const moment = require('moment-timezone');

const TABLE_NAME_SLOT = 'top_winner_daily';
const mysqlPool = require('../lib/mysql-pool-client');

const SLOT_SERVICE_ID = [
    '5996','9980', '9981', '9982', '9983', '9984', '9985', '9986', '9987', '9988', '9989', '9990', '9991', '9992', '9993', '9994', '9995', '9996', '9997', '9999'
]

const ES_SIZE = 5000;

let fromDate = 1593561600000;
let toDate = 1596239999000;

const step = 14400000;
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
                        "must_not": [
                            {
                                "wildcard": {
                                    "userId": "*test*"
                                }
                            },
                            {
                                "wildcard": {
                                    "userId": "*botslot*"
                                }
                            },
                            {
                                "match": {
                                    "serviceId.keyword": "kts_9988"
                                }
                            },
                            {
                                "term": {
                                    "sessionStatus": "running"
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
                "sort": [{ "timestamp": "asc" }],
                "aggs": {}
            }
        })
        console.log()
        if (response.statusCode == 200) {
            total = response.body.hits.total;
            response.body.hits.hits
                .map(source => {
                    return source._source;
                })
                .forEach((gameResult) => {
                    let minute = moment(gameResult.timestamp).get('minute')
                    minute = 5 * Math.floor(minute / 5);
                    let timeStampData = moment(gameResult.timestamp).set('minute', minute).tz("Asia/Ho_Chi_Minh").format("YYYY-MM-DD HH:mm");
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
                            count: 1
                        }
                        mapPlayerLog.set(gameResult.userId+gameResult.serviceId+timeStampData+gameResult.betId, playerLog);
                    } else {
                            playerLog.totalBet += gameResult.totalBetAmount;
                            playerLog.totalWin += gameResult.totalWinAmount;
                            playerLog.totalWinLose += gameResult.totalWinAmount - gameResult.totalBetAmount;
                            playerLog.count = playerLog.count + 1
                    }
                });
            await insertSlotTopWinner(mapPlayerLog.values());

            mapPlayerLog.clear();

            from += ES_SIZE;
            console.log(from);
            console.log(total);
            console.log(toDate)
            console.log('Query done');

        } else {
            console.log(response.body);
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
                    return `('${playerLog.userId}',${playerLog.totalWin},${playerLog.totalBet},${playerLog.totalWinLose},'${playerLog.userType}','${playerLog.serviceId}','${playerLog.date}','${playerLog.betId}','${playerLog.count}')`;
                });
                console.log(playerListQuery)
                let query =  `insert into ${TABLE_NAME_SLOT} (userId,totalWin,totalBet,totalWinLose,userType,serviceId,dt,betId,count) Values ${playerListQuery.join(',')} ON DUPLICATE KEY UPDATE totalBet = values(totalBet)+ totalBet, totalWin = values(totalWin) + totalWin, totalWinlose = values(totalWinlose) + totalWinLose, count = values(count) + count`;
                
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
                connection.query(`select * from ${TABLE_NAME_SLOT} limit 10`, (error, results, fields) => {
                    connection.release();
                    if (error) {
                        console.error(error);
                        reject();
                    } else if (results.length > 0) {
                        resolve();
                    } else {
                        reject();
                    }
                })
            }
        }
        })
    })
}

execute();