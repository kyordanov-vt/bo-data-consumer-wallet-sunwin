require("dotenv").config();
const esClient = require("../lib/elastic").getGamResultESClient();
const userService = require("../services/user-service");

const moment = require("moment-timezone");

const TABLE_NAME_RNG = "top_winner_daily_rng";
const mysqlPool = require("../lib/mysql-top-winner-pool-client");

const ES_SIZE = 1000;

let fromDate = 1596214800000;// 08/01/2020, 00:00:00
let toDate = 1598288399999; // 08/24/2020, 23:59:59

const step = 900000; // 15m
const index = "staging-gameresult";
async function execute() {
  while (fromDate < toDate) {
    await executePartial(fromDate, fromDate + step);
    fromDate += step;
  }
}

let listPlayerLogRNG = [];

async function executePartial(fromDate, toDate) {
  let from = 0;
  let total = from + ES_SIZE;
  while (from < total) {
    let response = await esClient.search({
      index,
      body: {
        query: {
          bool: {
            must: [
              {
                match: {
                  category: "rng",
                },
              },
              {
                range: {
                  timeUTC: {
                    gte: fromDate,
                    lte: toDate,
                  },
                },
              },
            ],
            should: [],
          },
        },
        from: from,
        size: ES_SIZE,
        sort: [{ timeUTC: "asc" }],
        aggs: {},
      },
    });

    console.log("------Process Query-------");

    if (response.statusCode == 200 && response.body._shards.failed == 0) {
      total = response.body.hits.total;
      if (total > 0) {
        let sumData = 0;
        let jpData = 0;
        let normalData = 0;

        response.body.hits.hits
          .map((source) => {
            return source._source;
          })
          .forEach((gameResult) => {
            let timeStampData = moment(gameResult.timeUTC)
              .tz("Asia/Ho_Chi_Minh")
              .format("YYYY-MM-DD");

            sumData++;

            if (
              gameResult.logInfo &&
              gameResult.logInfo.result &&
              gameResult.logInfo.result.playerLogs &&
              Array.isArray(gameResult.logInfo.result.playerLogs) &&
              gameResult.logInfo.result.playerLogs.length > 0
            ) {
              gameResult.logInfo.result.playerLogs.forEach((playerLog) => {
                if (
                  playerLog.betInfos &&
                  Array.isArray(playerLog.betInfos) &&
                  playerLog.betInfos.length > 0
                ) {
                  playerLog.betInfos.forEach((betInfo) => {
                    normalData++;

                    listPlayerLogRNG.push({
                      msg: {
                        userId: playerLog.playerId,
                        totalBet: betInfo.moneyBet,
                        totalWin: betInfo.moneyWin,
                        totalWinLose: betInfo.moneyWin - betInfo.moneyBet,
                        userType: !playerLog.playerType
                          ? "user"
                          : playerLog.playerType.toLowerCase(),
                        serviceId: gameResult.internal,
                        date: timeStampData,
                        gateId: betInfo.gate,
                        count: 1,
                        logType: "rng",
                        countWin: betInfo.moneyWin > 0 ? 1 : 0,
                      },
                    });
                  });
                }
              });
            }

            if (
              gameResult.logInfo &&
              gameResult.logInfo.result &&
              gameResult.logInfo.result.jackpotInfo &&
              Array.isArray(gameResult.logInfo.result.jackpotInfo) &&
              gameResult.logInfo.result.jackpotInfo.length > 0
            ) {
              gameResult.logInfo.result.jackpotInfo.forEach(
                async (jackpotData) => {
                  if (
                    jackpotData.playerInfos &&
                    Array.isArray(jackpotData.playerInfos) &&
                    jackpotData.playerInfos.length > 0
                  ) {
                    for (let j = 0; j < jackpotData.playerInfos.length; j++) {
                      const userInfo = await userService.getUserById(
                        jackpotData.playerInfos[j].playerId
                      );

                      jpData++;

                      listPlayerLogRNG.push({
                        msg: {
                          userId: jackpotData.playerInfos[j].playerId,
                          totalBet: 0,
                          totalWin: jackpotData.playerInfos[j].winAmount,
                          totalWinLose: jackpotData.playerInfos[j].winAmount,
                          userType: userInfo.type,
                          serviceId: gameResult.internal,
                          date: timeStampData,
                          gateId: jackpotData.jackpotId,
                          count: 1,
                          logType: "rng",
                          countWin: 1,
                        },
                      });
                    }
                  } else {
                    const userInfo = await userService.getUserById(
                      jackpotData.userId
                    );

                    jpData++;

                    listPlayerLogRNG.push({
                      msg: {
                        userId: jackpotData.userId,
                        totalBet: 0,
                        totalWin: jackpotData.jackpotAmount,
                        totalWinLose: jackpotData.jackpotAmount,
                        userType: userInfo.type,
                        serviceId: gameResult.internal,
                        date: timeStampData,
                        gateId: jackpotData.jackpotId,
                        count: 1,
                        logType: "rng",
                        countWin: 1,
                      },
                    });
                  }
                }
              );
            }
          });

        console.log(
          "total : %s - Normal Data : %s - JP Data: %s",
          sumData,
          normalData,
          jpData
        );
      }
      console.log(
        "fromDate : %s -> toDate : %s",
        moment(fromDate).format("YYYY-MM-DD HH:mm:ss"),
        moment(toDate).format("YYYY-MM-DD HH:mm:ss")
      );

      console.log("from : %s - total : %s - get: %s", from, total, ES_SIZE);

      console.log("Total get : %s", listPlayerLogRNG.length);

      if (listPlayerLogRNG.length > 0) {
        try {
          await insertRNGrtpDaily(listPlayerLogRNG);
          listPlayerLogRNG = [];
        } catch (error) {
          console.error(error);
        }
      }
      console.log("Remaining data : %s", listPlayerLogRNG.length);
      console.log("---------------------------");

      from += ES_SIZE;
    } else {
      console.error('%j', response.body);
      process.exit(0);
    }
  }
}

function insertRNGrtpDaily(rngData) {
  return new Promise((resolve, reject) => {
    mysqlPool.getConnection((error, connection) => {
      if (error) {
        connection.release();
        reject(error);
      } else {
        let playerListQuery = rngData.map((item) => {
          const playerLog = item.msg;
          return `('${playerLog.userId}',${playerLog.totalWin},${playerLog.totalBet},${playerLog.totalWinLose},'${playerLog.userType}','${playerLog.serviceId}','${playerLog.date}','${playerLog.gateId}','${playerLog.count}','${playerLog.countWin}')`;
        });

        connection.query(
          `insert into ${TABLE_NAME_RNG} (userId,totalWin,totalBet,totalWinLose,userType,serviceId,dt,gateId,count,countWin) Values${playerListQuery.join(
            ","
          )} ON DUPLICATE KEY UPDATE totalBet = values(totalBet)+ totalBet, totalWin = values(totalWin) + totalWin, totalWinlose = values(totalWinlose) + totalWinLose, count = values(count) + count, countWin = values(countWin) + countWin`,
          (error, results, fields) => {
            connection.release();
            if (error) {
              reject(error);
            } else {
              resolve();
            }
          }
        );
      }
    });
  });
}

execute();
