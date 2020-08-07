require('dotenv').config();
const esClient = require('../lib/elastic').getESClient();;

const { postgres } = require('../lib/postgres-slot-rtp')
const logger = require('../lib/logger');

const TABLE_NAME = 'rtp_slot_report';
const listPlayerLog = [];


let fromDate = 1583061679000;
let toDate = 1596239999000;

const index = 'staging-gameresult';

const migrate = () => {
    return postgres.connect(async (err, client, done) => {

        if (err) {
            console.error(err);
        }
        let from = 0;
        let size = 1000;
        let total = 100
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
                                serviceId: result.service,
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
                    let helper = {};
                    let listInsert = listPlayerLog.reduce(function (r, o) {
                        var key = o.betId + '-' + o.serviceId;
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
                        return `('${playerLog.betId}','${playerLog.serviceId}',${playerLog.totalBet},${playerLog.totalWin},${playerLog.totalNormalCount},${playerLog.totalNormalWinCount},'${playerLog.totalNormalWinAmount}','${playerLog.totalBonusWinCount}','${playerLog.totalBonusWinTotal}','${playerLog.totalBonusWinAmount}','${playerLog.totalFreeGameCount}','${playerLog.totalFreeGameWinTotal}','${playerLog.totalFreeGameWinAmount}','${playerLog.totalJacpotWinAmount}','${playerLog.totalJacpotWinCount}','${playerLog.totalJackpotMiniAmount}','${playerLog.totalJackpotMiniCount}','${playerLog.totalJackpotMinorAmount}','${playerLog.totalJackpotMinorCount}','${playerLog.totalJackpotMajorAmount}','${playerLog.totalJackpotMajorCount}','${playerLog.totalJackpotGrandAmount}','${playerLog.totalJackpotGrandCount}')`;
                    });
                    const query = {
                        text: `insert into ${TABLE_NAME} 
                                ("betId","serviceId","total_bet","total_win","total_normal_count","total_normal_win_count","total_normal_win_amount","total_bonus_win_count","total_bonus_win_total","total_bonus_win_amount","total_free_game_win_count","total_free_game_win_total","total_free_game_win_amount","total_jackpot_win_amount","total_jackpot_win_count","total_jackpot_mini_amount","total_jackpot_mini_count","total_jackpot_minor_amount","total_jackpot_minor_count","total_jackpot_major_amount","total_jackpot_major_count","total_jackpot_grand_amount","total_jackpot_grand_count") 
                                VALUES${playerListQuery.join(',')} 
                                ON CONFLICT ("betId","serviceId") 
                                DO UPDATE SET 
                                    total_bet = rtp_slot_report.total_bet + excluded.total_bet,
                                    total_win = rtp_slot_report.total_win + excluded.total_win,
                                    total_normal_count = rtp_slot_report.total_normal_count + excluded.total_normal_count,
                                    total_normal_win_count = rtp_slot_report.total_normal_win_count + excluded.total_normal_win_count,
                                    total_normal_win_amount = rtp_slot_report.total_normal_win_amount + excluded.total_normal_win_amount,
                                    total_bonus_win_count = rtp_slot_report.total_bonus_win_count + excluded.total_bonus_win_count,
                                    total_bonus_win_total = rtp_slot_report.total_bonus_win_total + excluded.total_bonus_win_total,
                                    total_bonus_win_amount = rtp_slot_report.total_bonus_win_amount + excluded.total_bonus_win_amount,
                                    total_free_game_win_count = rtp_slot_report.total_free_game_win_count + excluded.total_free_game_win_count,
                                    total_free_game_win_total = rtp_slot_report.total_free_game_win_total + excluded.total_free_game_win_total,
                                    total_free_game_win_amount = rtp_slot_report.total_free_game_win_amount + excluded.total_free_game_win_amount,
                                    total_jackpot_win_amount = rtp_slot_report.total_jackpot_win_amount + excluded.total_jackpot_win_amount,
                                    total_jackpot_win_count = rtp_slot_report.total_jackpot_win_count + excluded.total_jackpot_win_count,
                                    total_jackpot_mini_amount = rtp_slot_report.total_jackpot_mini_amount + excluded.total_jackpot_mini_amount,
                                    total_jackpot_mini_count = rtp_slot_report.total_jackpot_mini_count + excluded.total_jackpot_mini_count,
                                    total_jackpot_minor_amount = rtp_slot_report.total_jackpot_minor_amount + excluded.total_jackpot_minor_amount,
                                    total_jackpot_minor_count = rtp_slot_report.total_jackpot_minor_count + excluded.total_jackpot_minor_count,
                                    total_jackpot_major_amount = rtp_slot_report.total_jackpot_major_amount + excluded.total_jackpot_major_amount,
                                    total_jackpot_major_count = rtp_slot_report.total_jackpot_major_count + excluded.total_jackpot_major_count,
                                    total_jackpot_grand_amount = rtp_slot_report.total_jackpot_grand_amount + excluded.total_jackpot_grand_amount,
                                    total_jackpot_grand_count = rtp_slot_report.total_jackpot_grand_count + excluded.total_jackpot_grand_count
                                    `, values: []
                    }
                    logger.logInfo(query)
                    let result = await client.query(query)
                    logger.logInfo('Insert or update successfully.');

                    console.log('Query done');
                    // await insertFishTopWinner(mapPlayerLog.values());

                    from += size;
                    console.log(from);
                    console.log(total);
                    console.log(toDate)
                }

            } catch (err) {
                throw err;
            }
            from = from + size;
            console.log("from : ", from);
        }
        done();
    })
}
migrate()