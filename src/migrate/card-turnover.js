/**
 * Due to calculate winloss wrong from game, we need to migrate to recalculate winloss.
 */

require('dotenv').config();
const config = require('../config');
const { TIME_FRAME_FORMAT } = require('../source/subscribe-constants');

const _ = require('lodash');
const moment = require('moment');
const { Client } = require('@elastic/elasticsearch');
const srcESClient = new Client({ node: ''}); // TODO: input source ES URL.
const desESClient = new Client({ node: ''}); // TODO: input destination ES URL.

const userService = require('../services/user-service');

const CARD_SERVICE_ID = [
    '7995'
];

const ES_SIZE = 50;

let fromDate = 1596214800000; // 2020-08-01 00:00:00
let toDate = 1597078799000;// 2020-08-10 00:00:00

const step = 3600000;
const srcIndexName = 'staging-gameresult_7995';
const desIndexName = 'card-result-';

async function execute() {
    while (fromDate < toDate) {
        await executePartial(fromDate, fromDate + step);
        fromDate += step;
    }
}

async function executePartial(fromDate, toDate) {
    try {
        console.log('executePartial: ', {fromDate, toDate});
    
        let from = 0;
        let total = from + ES_SIZE;
        while (from < total) {
            let body = {
                "query": {
                  "bool": {
                    "must": [
                      {
                        "range": {
                          "timeUTC": {
                            "gt": fromDate,
                            "lt": toDate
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
                "sort": [
                  {
                    "timeUTC": "asc"
                  }
                ],
                "aggs": {}
            };

            let response = await srcESClient.search({
                index : srcIndexName,
                body,
            })
            if (response.statusCode == 200) {
                const allPlayerLogs = [];
                total = response.body.hits.total;
                let promises = response.body.hits.hits
                    .map(source => {
                        return source._source;
                    })
                    .filter(gameResult => {
                        return CARD_SERVICE_ID.includes(gameResult.internal);
                    })
                    .map(async (gameResult) => {
                        const { logInfo: {result, payload}, playSessionId, timeUTC, service, internal } = gameResult
                        for(const playerLog of result.playerLogs) {
                            const {playerId, displayName, pairResults, playerMoney: { betMoney = {value : 0}, winMoney = {value : 0}, loseMoney = {value : 0}, tieMoney = {value : 0}, tax, sideBetMoney = {value : 0}, sideWinMoney = {value : 0} }} = playerLog;
    
                            const totalBet = betMoney.value + sideBetMoney.value;
                            let totalWin = -1;

                            const winlossSideBet = sideWinMoney.value - sideBetMoney.value;

                            let winloss = 0;
                            if (loseMoney.value > 0) {
                                winloss = -loseMoney.value;
                                totalWin = 0;
                            } else if (tieMoney.value > 0) {
                                winloss = 0;
                                totalWin = tieMoney.value;
                            } else {
                                winloss = winMoney.value;
                                totalWin = winMoney.value + betMoney.value
                            }

                            winloss += winlossSideBet;

                            let sessionStatus = 'unknown';
                            sessionStatus = winloss > 0   ? 'win'  : sessionStatus;
                            sessionStatus = winloss < 0   ? 'lose' : sessionStatus;
                            sessionStatus = winloss === 0 ? 'draw' : sessionStatus;
    
                            const userInfo = await userService.getUserById(playerId);
    
                            let betInfo = {
                                betGates: []
                            };
    
                            if (!_.isEmpty(playerLog.betInfos)) {   
                                for (const bi of playerLog.betInfos) {
                                    betInfo.betGates.push({
                                        gateId    : bi.gate,
                                        betAmount : bi.moneyBet,
                                        winAmount : bi.moneyWin
                                    });
                                }
                            } else {
                                betInfo.betGates.push({
                                    gateId    : 0,
                                    betAmount : totalBet,
                                    winAmount : totalWin
                                });
                            }
    
                            allPlayerLogs.push({
                                tableId: payload.id,
                                sessionId: playSessionId,
                                timestamp: timeUTC,
                                gameNum: result.gameNum,
                                serviceCategory: service,
                                serviceId: internal,
                                sessionStatus,
                                totalBet,
                                totalWin,
                                winloss,
                                userId: playerId,
                                userBrand: userInfo.brandId || 'unknown',
                                userType: userInfo.type || 'unknown',
                                userDisplayName: displayName,
                                startTime: result.startTime,
                                endTime: result.endTime,
                                result: [{
                                    playerResult: pairResults[0].currentResult,
                                    competitorResult: pairResults[0].playerResult,
                                    result: sessionStatus,
                                    competitorInfo: {
                                        userId : "dealer",
                                        userDisplayName : "DEALER"
                                    }
                                }],
                                betInfo,
                                isSkipped: false,
                                tax,
                                isHost: false
                            });
                        }
                    });
                await Promise.all(promises);
                
                await insertPlayerLog(allPlayerLogs);
                // console.log(JSON.stringify(allPlayerLogs));
                console.log('Done', from, ' of ', total);
                from += ES_SIZE;
            } else {
                console.log(response.body);
            }
        }
        console.log('Done: ', {fromDate, toDate});
    } catch (err) {
        console.log(err);
        throw err;
    }
    
}

async function insertPlayerLog(playerLogs) {
    if (playerLogs && playerLogs.length > 0) {
        let response = await desESClient.bulk({
            index : '',
            type : 'log',
            body : playerLogs.flatMap( (result) => {
                return buildBulkCommand(result);
            })
        })
    
        if (response.statusCode != 200) {
            throw response;
        }
    }
}

function buildBulkCommand(cardResult) {
    return [
      { "index" : {"_index" : getIndexName(cardResult), "_id" : `${cardResult.userId}-${cardResult.sessionId}` }},
      cardResult
    ]
}

function getIndexName(cardResult) {
    return config.ES_PREFIX + desIndexName + moment(cardResult.timestamp).format(TIME_FRAME_FORMAT.WEEK);
}

execute();