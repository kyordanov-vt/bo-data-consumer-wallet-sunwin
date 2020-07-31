const config = require('../config');
const  esClient = require('../lib/elastic').getESClient();;

const HashMap = require('hashmap');

const moment = require('moment-timezone');

const TABLE_NAME = 'top_winner_daily';
const mysqlPool = require('../lib/mysql-pool-client');

const FISH_SERVICE_ID = [
    '1999', '1998', '1997', '1996', '1995', '1994', '1993', '1992', '1991', '1990'
]

const ES_SIZE = 5000;

let fromDate = 1593561600000;
let toDate = 1596239999000;

const step = 14400000;
const index = 'fish-result';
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
                                  "serviceId": FISH_SERVICE_ID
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
        if (response.statusCode == 200) {
            total = response.body.hits.total;
            response.body.hits.hits
                .map(source => {
                    return source._source;
                })
                .forEach((gameResult) => {
                    let minute = moment(gameResult.timestamp).get('minute')
                    minute = 5 * Math.floor(minute / 5);
                    let timeStampData = moment(gameResult.timestamp).set('minute', minute).tz("Asia/Ho_Chi_Minh").format("YYYY-MM-DD hh:mm");
                    if(gameResult.sessionType == 'bullet' || gameResult.sessionType == 'lazer' || gameResult.sessionType == 'boom' ){
                        let betId = gameResult.betIds[0] || "0" 
                        let playerLog = mapPlayerLog.get(gameResult.userId+gameResult.serviceId+timeStampData+betId);
                    if(!playerLog){
                    let  playerLog = {
                            userId: gameResult.userId,
                            totalBet: gameResult.betAmount,
                            totalWin: gameResult.winAmount,
                            totalWinLose: gameResult.winAmount - gameResult.betAmount,
                            userType: gameResult.userType.toLowerCase(),
                            serviceId: gameResult.serviceId,
                            date: timeStampData,
                            betId: betId,
                            count: 1
                        }
                        mapPlayerLog.set(gameResult.userId, playerLog);
                    } else {
                        playerLog.totalBet += gameResult.betAmount;
                        playerLog.totalWin += gameResult.winAmount;
                        playerLog.totalWinLose += gameResult.winAmount - gameResult.betAmount;
                        playerLog.count = playerLog.count + 1
                    }
                    } else if(gameResult.sessionType == 'dragon'){
                        if(gameResult.betIdsCount){
                            Object.keys(gameResult.betIdsCount).forEach(function(key,index) {
                                let playerLog = mapPlayerLog.get(gameResult.userId+gameResult.serviceId+timeStampData+key);
                                if(!playerLog){
                                    let playerLog = {
                                            userId: gameResult.userId,
                                            totalBet: 0,
                                            totalWin: 0,
                                            totalWinLose: 0,
                                            userType: gameResult.userType.toLowerCase(),
                                            serviceId: gameResult.serviceId,
                                            date: timeStampData,
                                            betId: key,
                                            count: gameResult.betIdsCount[key]
                                        }
                                        mapPlayerLog.set(gameResult.userId+gameResult.serviceId+timeStampData+key, playerLog);
                                    } else {
                                        playerLog.count += gameResult.betIdsCount[key];
                                    }
                                }
                            )
                            let playerLog = mapPlayerLog.get(gameResult.userId+gameResult.serviceId+timeStampData+"0");
                                if(!playerLog){
                                    let playerLog = {
                                        userId: gameResult.userId,
                                        totalBet: gameResult.betAmount,
                                        totalWin: gameResult.winAmount,
                                        totalWinLose: gameResult.winAmount-gameResult.betAmount,
                                        userType: gameResult.userType.toLowerCase(),
                                        serviceId: gameResult.serviceId,
                                        date: timeStampData,
                                        betId: "0",
                                        count: 0
                                    }
                                    mapPlayerLog.set(gameResult.userId+gameResult.serviceId+timeStampData+"0", playerLog);
                                } else {
                                    playerLog.betAmount +=gameResult.betAmount;
                                    playerLog.winAmount +=gameResult.winAmount;
                                    playerLog.totalWinLose += gameResult.winAmount - gameResult.betAmount;
                                }
                            } else {
                                let playerLog = mapPlayerLog.get(gameResult.userId+gameResult.serviceId+timeStampData+"0");
                                if(!playerLog){
                                    let playerLog = {
                                        userId: gameResult.userId,
                                        totalBet: gameResult.betAmount,
                                        totalWin: gameResult.winAmount,
                                        totalWinLose: gameResult.winAmount-gameResult.betAmount,
                                        userType: gameResult.userType.toLowerCase(),
                                        serviceId: gameResult.serviceId,
                                        date: timeStampData,
                                        betId: "0",
                                        count: 0
                                    }
                                    mapPlayerLog.set(gameResult.userId+gameResult.serviceId+timeStampData+"0", playerLog);
                                } else {
                                    playerLog.betAmount +=gameResult.betAmount;
                                    playerLog.winAmount +=gameResult.winAmount;
                                    playerLog.totalWinLose += gameResult.winAmount - gameResult.betAmount;
                                }
                        }
                    }
                });
            console.log('Query done');
            await insertFishTopWinner(mapPlayerLog.values());

            mapPlayerLog.clear();

            from += ES_SIZE;
            console.log(from);
            console.log(total);
            console.log(toDate)
        } else {
            console.log(response.body);
        }
    }
}

function insertFishTopWinner(playerList) {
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

                let query =  `insert into ${TABLE_NAME} (userId,totalWin,totalBet,totalWinLose,userType,serviceId,dt,betId,count) Values ${playerListQuery.join(',')} ON DUPLICATE KEY UPDATE totalBet = values(totalBet)+ totalBet, totalWin = values(totalWin) + totalWin, totalWinlose = values(totalWinlose) + totalWinLose, count = values(count) + count`;
                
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
                connection.query(`select * from ${TABLE_NAME} limit 10`, (error, results, fields) => {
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