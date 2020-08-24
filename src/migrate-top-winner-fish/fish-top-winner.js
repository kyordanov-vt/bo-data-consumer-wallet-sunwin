/**
 * Support production export report.
 */

require('dotenv').config();
const  esClient = require('../lib/elastic').getESClient();;

const HashMap = require('hashmap');

const moment = require('moment-timezone');

const TABLE_NAME = 'top_winner_fish_daily';
const mysqlPool = require('../lib/mysql-top-winner-pool-client');

const FISH_SERVICE_ID = [
    '1999', '1998', '1997', '1996', '1994', '19991'
]

const ES_SIZE = 5000;

let fromDate = 1593536400000; // 2020-07-01T00:00:00+07:00
let toDate = 1596239999000; // 2020-07-31T23:59:59+07:00

const step = 1800000; // 30 minutes
const index = 'fish-result';
async function execute() {
    while(fromDate < toDate) {
        console.log('Start fromDate: ', fromDate, ' toDate: ', fromDate + step);
        await executePartial(fromDate, fromDate + step);
        fromDate += step;
        console.log('Query done!!');
    }
}

const mapPlayerLog = new HashMap();

async function executePartial(fromDate, toDate) {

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
                        "must_not": [],
                        "should": []
                    }
                },
                "from": from,
                "size": ES_SIZE,
                "sort": [],
                "aggs": {}
            }
        })
        if (response.statusCode == 200) {
            total = response.body.hits.total;
            let listPlayerLog = response.body.hits.hits
            .map(source => {
                return source._source;
            })
            .map((gameResult) => {
                let timeStampData = moment(gameResult.timestamp).startOf('day').tz("Asia/Ho_Chi_Minh").format('x');
                let bulletCount = 0;
                let dragonBulletCount = 0;

                if (gameResult.sessionType == 'bullet') {
                    bulletCount = 1;
                } else if (gameResult.sessionType == 'dragon') {
                    if (gameResult.totalBullet) {
                        dragonBulletCount = gameResult.totalBullet;
                    }
                }

                return {
                    serviceId: gameResult.serviceId,
                    date: timeStampData,
                    roomType : gameResult.tableType,
                    userId: gameResult.userId,
                    userType: gameResult.userType.toLowerCase(),
                    totalBet: gameResult.betAmount,
                    totalWin: gameResult.winAmount,
                    bulletCount,
                    dragonBulletCount
                }
            });

            listPlayerLog.forEach( (playerLog) => {
                let mapKey = playerLog.serviceId+playerLog.roomType+playerLog.date+playerLog.userId;
                let existingPlayerLog = mapPlayerLog.get(mapKey); 

                if (existingPlayerLog) {
                    existingPlayerLog.totalBet += playerLog.totalBet;
                    existingPlayerLog.totalWin += playerLog.totalWin;
                    existingPlayerLog.bulletCount += playerLog.bulletCount;
                    existingPlayerLog.dragonBulletCount += playerLog.dragonBulletCount;
                } else {
                    mapPlayerLog.set(mapKey, playerLog);
                }
            })

            await insertFishTopWinner(mapPlayerLog.values());

            mapPlayerLog.clear();

            from += ES_SIZE;
            console.log('from: ', from);
            console.log('total: ', total);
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
                    return `('${playerLog.userId}',${playerLog.totalWin},${playerLog.totalBet},'${playerLog.userType}','${playerLog.serviceId}','${playerLog.date}','${playerLog.bulletCount}','${playerLog.dragonBulletCount}','${playerLog.roomType}')`;
                });

                let query =  `insert into ${TABLE_NAME} (userId,totalWin,totalBet,userType,serviceId,dt,bulletCount,dragonBulletCount,roomType) Values ${playerListQuery.join(',')} ON DUPLICATE KEY UPDATE totalBet = values(totalBet)+ totalBet, totalWin = values(totalWin) + totalWin, bulletCount = values(bulletCount) + bulletCount,dragonBulletCount = values(dragonBulletCount) + dragonBulletCount`;
                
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
