require('dotenv').config();
const esClient = require('../lib/elastic').getGamResultESClient();;

const mysqlPool = require('../lib/mysql-slot-rtp-pool-client');
const logger = require('../lib/logger');
const moment = require('moment-timezone');

const TABLE_NAME = 'rtp_slot_report';


let fromDate = 1583061679000;
let toDate = 1596239999000;
const size = 5000;

const index = 'staging-gameresult';

const step = 86400000;
async function execute() {
    while (fromDate < toDate) {
        console.log('Start fromDate: ', fromDate, ' toDate: ', fromDate + step);
        await migrate(fromDate, fromDate + step);
        fromDate += step;
    }
}

const migrate = async (fromDate, toDate) => {
    let from = 0;
    let total = from + size
    while (from < total) {
        const queryBody = {
            index,
            body: {
                "query": {
                    "bool": {
                        "must": [
                            {
                                "wildcard": {
                                    "service": "kts_*"
                                }
                            },
                            {
                                "range": {
                                    "timeUTC": {
                                        "gte": fromDate,
                                        "lte": toDate
                                    }
                                }
                            }
                        ],
                        "must_not": [
                        ],
                        "should": []
                    }
                },
                "from": from,
                "size": size,
                "sort": [{ "timeUTC": "asc" }],
                "aggs": {}
            }
        };
        try {
            let response = await esClient.search(queryBody);
            if (response.statusCode == 200) {
                let listPlayerLog = []
                total = response.body.hits.total;
                response.body.hits.hits
                    .map(source => {
                        return source._source;
                    })
                    .forEach((result) => {
                        let gameResult = result.logInfo.result
                        let timeStampData = moment(result.timeUTC).tz("Asia/Ho_Chi_Minh").format("YYYY-MM-DD");
                        let totalJackpotMiniAmount = 0;
                        let totalJackpotMinorAmount = 0;
                        let totalJackpotMajorAmount = 0;
                        let totalJackpotGrandAmount = 0;
                        let totalNormalCount = 1;
                        let totalNormalWinCount = 0;
                        let totalBonusWinCount = 0;
                        let totalFreeGameCount = 0;
                        let totalJacpotWinCount = 0;
                        let totalJackpotMiniCount = 0;
                        let totalJackpotMinorCount = 0;
                        let totalJackpotMajorCount = 0;
                        let totalJackpotGrandCount = 0;

                        if (gameResult.bonusGameTotal > 0) {
                            totalBonusWinCount++;
                        }
                        if (gameResult.freeGameTotal > 0) {
                            totalFreeGameCount++;
                        }
                        if (gameResult.normalWinAmount > 0) {
                            totalNormalWinCount++
                        }
                        if (gameResult.jackpotWinAmount > 0) {
                            totalJacpotWinCount++;
                            gameResult.jackpotInfo.forEach(jackpot => {
                                if (jackpot.jackpotId.endsWith('MINI')) {
                                    totalJackpotMiniCount++;
                                    totalJackpotMiniAmount += jackpot.jackpotAmount;
                                } else if (jackpot.jackpotId.endsWith('MINOR')) {
                                    totalJackpotMinorCount++;
                                    totalJackpotMinorAmount += jackpot.jackpotAmount;
                                } else if (jackpot.jackpotId.endsWith('MAJOR')) {
                                    totalJackpotMajorCount++;
                                    totalJackpotMajorAmount += totalJackpotMajorAmount;
                                } else {
                                    totalJackpotGrandCount++;
                                    totalJackpotGrandAmount += totalJackpotGrandAmount;
                                }
                            })
                        }
                        listPlayerLog.push({
                            betId: gameResult.betId,
                            serviceId: result.internal,
                            exServiceId: result.service,
                            timeStampData,
                            userType: !result.userType ? 'user' : result.userType.toLowerCase(),
                            totalWin: gameResult.totalWinAmount,
                            totalBet: gameResult.betAmt,
                            totalNormalCount,

                            totalNormalWinAmount: gameResult.normalWinAmount,
                            totalNormalWinCount,
                            totalBonusWinAmount: gameResult.bonusGameWinAmount,
                            totalBonusWinTotal: gameResult.bonusGameTotal,
                            totalBonusWinCount,
                            totalFreeGameWinAmount: gameResult.freeGameWinAmount,
                            totalFreeGameWinTotal: gameResult.freeGameTotal,
                            totalFreeGameCount,

                            totalJacpotWinAmount: gameResult.jackpotWinAmount,
                            totalJacpotWinCount,
                            totalJackpotMiniAmount,
                            totalJackpotMiniCount,
                            totalJackpotMinorAmount,
                            totalJackpotMinorCount,
                            totalJackpotMajorAmount,
                            totalJackpotMajorCount,
                            totalJackpotGrandAmount,
                            totalJackpotGrandCount
                        })

                    });
                await InsertRTPSlot(listPlayerLog);
                from += size;
                console.log("from : ", from);
                console.log('total: ', total);
            }
        } catch (err) {
            console.log(err);
        }
    }
}


function InsertRTPSlot(listPlayerLog) {
    return new Promise((resolve, reject) => {
        mysqlPool.getConnection((error, connection) => {
            if (listPlayerLog.length > 0) {
                if (error) {
                    console.error(error);
                    connection.release();
                }
                else {

                    let helper = {};
                    let listInsert = listPlayerLog.reduce(function (r, o) {
                        var key = o.betId + '-' + o.serviceId + '-' + o.userType + '-' + o.timeStampData;
                        if (!helper[key]) {
                            helper[key] = Object.assign({}, o); // create a copy of o
                            r.push(helper[key]);
                        } else {
                            helper[key].totalBet += o.totalBet;
                            helper[key].totalWin += o.totalWin;

                            helper[key].totalNormalCount += o.totalNormalCount;

                            helper[key].totalNormalWinAmount += o.totalNormalWinAmount;
                            helper[key].totalNormalWinCount += o.totalNormalWinCount;

                            helper[key].totalFreeGameCount += o.totalFreeGameCount;
                            helper[key].totalFreeGameWinAmount += o.totalFreeGameWinAmount;
                            helper[key].totalFreeGameWinTotal += o.totalFreeGameWinTotal;

                            helper[key].totalBonusWinAmount += o.totalBonusWinAmount;
                            helper[key].totalBonusWinCount += o.totalBonusWinCount;
                            helper[key].totalBonusWinTotal += o.totalBonusWinTotal;

                            helper[key].totalJackpotGrandAmount += o.totalJackpotGrandAmount;
                            helper[key].totalJackpotGrandCount += o.totalJackpotGrandCount;

                            helper[key].totalJackpotMajorAmount += o.totalJackpotMajorAmount;
                            helper[key].totalJackpotMajorCount += o.totalJackpotMajorCount;

                            helper[key].totalJackpotMiniAmount += o.totalJackpotMiniAmount;
                            helper[key].totalJackpotMiniCount += o.totalJackpotMiniCount;

                            helper[key].totalJackpotMinorAmount += o.totalJackpotMinorAmount;
                            helper[key].totalJackpotMinorCount += o.totalJackpotMinorCount;

                            helper[key].totalJacpotWinAmount += o.totalJacpotWinAmount;
                            helper[key].totalJacpotWinCount += o.totalJacpotWinCount;
                        }
                        return r;
                    }, []);
                    listPlayerLog = [];
                    let playerListQuery = listInsert.map(item => {
                        const playerLog = item;
                        return `('${playerLog.betId}','${playerLog.serviceId}','${playerLog.exServiceId}','${playerLog.userType}','${playerLog.timeStampData}',${playerLog.totalBet},${playerLog.totalWin},${playerLog.totalNormalCount},${playerLog.totalNormalWinCount},'${playerLog.totalNormalWinAmount}','${playerLog.totalBonusWinCount}','${playerLog.totalBonusWinTotal}','${playerLog.totalBonusWinAmount}','${playerLog.totalFreeGameCount}','${playerLog.totalFreeGameWinTotal}','${playerLog.totalFreeGameWinAmount}','${playerLog.totalJacpotWinAmount}','${playerLog.totalJacpotWinCount}','${playerLog.totalJackpotMiniAmount}','${playerLog.totalJackpotMiniCount}','${playerLog.totalJackpotMinorAmount}','${playerLog.totalJackpotMinorCount}','${playerLog.totalJackpotMajorAmount}','${playerLog.totalJackpotMajorCount}','${playerLog.totalJackpotGrandAmount}','${playerLog.totalJackpotGrandCount}')`;
                    });
                    const query = `insert into ${TABLE_NAME} 
                                (betId,serviceId,exServiceId,userType,dt,total_bet,total_win,total_normal_count,total_normal_win_count,total_normal_win_amount,total_bonus_win_count,total_bonus_win_total,total_bonus_win_amount,total_free_game_win_count,total_free_game_win_total,total_free_game_win_amount,total_jackpot_win_amount,total_jackpot_win_count,total_jackpot_mini_amount,total_jackpot_mini_count,total_jackpot_minor_amount,total_jackpot_minor_count,total_jackpot_major_amount,total_jackpot_major_count,total_jackpot_grand_amount,total_jackpot_grand_count) 
                                VALUES${playerListQuery.join(',')}
                                ON DUPLICATE KEY UPDATE
                                total_bet = total_bet + values(total_bet),
                                total_win = total_win + values(total_win),
                                total_normal_count = total_normal_count + values(total_normal_count),
                                total_normal_win_count = total_normal_win_count + values(total_normal_win_count),
                                total_normal_win_amount = total_normal_win_amount + values(total_normal_win_amount),
                                total_bonus_win_count = total_bonus_win_count + values(total_bonus_win_count),
                                total_bonus_win_total = total_bonus_win_total + values(total_bonus_win_total),
                                total_bonus_win_amount = total_bonus_win_amount + values(total_bonus_win_amount),
                                total_free_game_win_count = total_free_game_win_count + values(total_free_game_win_count),
                                total_free_game_win_total = total_free_game_win_total + values(total_free_game_win_total),
                                total_free_game_win_amount = total_free_game_win_amount + values(total_free_game_win_amount),
                                total_jackpot_win_amount = total_jackpot_win_amount + values(total_jackpot_win_amount),
                                total_jackpot_win_count = total_jackpot_win_count + values(total_jackpot_win_count),
                                total_jackpot_mini_amount = total_jackpot_mini_amount + values(total_jackpot_mini_amount),
                                total_jackpot_mini_count = total_jackpot_mini_count + values(total_jackpot_mini_count),
                                total_jackpot_minor_amount = total_jackpot_minor_amount + values(total_jackpot_minor_amount),
                                total_jackpot_minor_count = total_jackpot_minor_count + values(total_jackpot_minor_count),
                                total_jackpot_major_amount = total_jackpot_major_amount + values(total_jackpot_major_amount),
                                total_jackpot_major_count = total_jackpot_major_count + values(total_jackpot_major_count),
                                total_jackpot_grand_amount = total_jackpot_grand_amount + values(total_jackpot_grand_amount),
                                total_jackpot_grand_count = total_jackpot_grand_count + values(total_jackpot_grand_count)
                                `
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
                    logger.logInfo('Insert or update successfully.');

                    console.log('Query done');
                }
            } else {
                connection.release();
                resolve();
            }
        })
    })
}
execute()