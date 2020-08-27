require("dotenv").config();
const HashMap = require("hashmap");
const esClient = require("../lib/elastic").getGamResultESClient();

const moment = require("moment-timezone");

const TABLE_NAME = "top_winner_daily_fish";
const mysqlPool = require("../lib/mysql-top-winner-pool-client");

const ES_SIZE = 5000;

const FISH_TABLE_TYPE_MAPPING = {
  1: "normal",
  3: "vip",
};

const mapPlayerLog = new HashMap();

let fromDate = 1596214800000;// 08/01/2020, 00:00:00
let toDate = 1598288399000; // 08/24/2020, 230:59:59

const step = 100000;

const index = "staging-fish-gameresult";

async function execute() {
  while (fromDate < toDate) {
    await executePartial(fromDate, fromDate + step);
    fromDate += step;
  }
}

async function executePartial(fromDate, toDate) {
  let from = 0;
  let total = from + ES_SIZE;
  while (from < total) {
    console.log("-------------------");
    try {
      let response = await esClient.search({
        index,
        body: {
          query: {
            bool: {
              must: [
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

      if (response.statusCode == 200 && response.body._shards.failed == 0) {
        total = response.body.hits.total;
        console.log(
          "fromDate : %s -> toDate : %s",
          moment(fromDate).format("YYYY-MM-DD HH:mm:ss"),
          moment(toDate).format("YYYY-MM-DD HH:mm:ss")
        );
        console.log(" From: %s - Size: %s", from, ES_SIZE);

        console.log(" Total: %s", total);

        response.body.hits.hits
          .map((source) => {
            return source._source;
          })
          .forEach((gameResult) => {
            collectTopWinnerFish(gameResult);
          });

        const listPlayerLogFish = mapPlayerLog.values();

        if (listPlayerLogFish.length > 0) {
          await insertFishTopWinner(listPlayerLogFish);
        }

        mapPlayerLog.clear();

        console.log("Remaining Data: %s", listPlayerLogFish.length);
        console.log("Query done");
        from += ES_SIZE;
      } else {
        console.error('%j', response.body);
        process.exit(0);
      }
    } catch (error) {
      console.error('%j', response.body);
      process.exit(0);
    }
  }
}

function collectTopWinnerFish(message) {
  const tableId =
    (message.logInfo &&
      message.logInfo.result &&
      message.logInfo.result.gameServerKind) ||
    3;

  let timeStampData = moment(message.timeUTC)
    .tz("Asia/Ho_Chi_Minh")
    .format("YYYY-MM-DD");

  const key =
    message.userId +
    message.internal +
    timeStampData +
    message.logInfo.result.betId +
    message.logInfo.result.fishKind +
    FISH_TABLE_TYPE_MAPPING[tableId];

  let playerLog = mapPlayerLog.get(key);

  if (!playerLog) {
    if (message.requestType === "Command") {
      let data = {
        msg: {
          userId: message.userId,
          totalBet: message.logInfo.result.betAmt,
          totalWin: message.logInfo.result.winAmount,
          totalWinLose:
            message.logInfo.result.winAmount - message.logInfo.result.betAmt,
          userType: !message.userType ? "user" : message.userType.toLowerCase(),
          serviceId: message.internal,
          date: timeStampData,
          betId: message.logInfo.result.betId,
          count: 1,
          countWin: message.logInfo.result.winAmount > 0 ? 1 : 0,
          fishId: message.logInfo.result.fishKind,
          logType: "fish",
          roomType: FISH_TABLE_TYPE_MAPPING[tableId],
        },
      };

      mapPlayerLog.set(key, data);
    } else if (message.requestType === "SkillResult") {
      let data = {
        msg: {
          userId: message.userId,
          totalBet: message.logInfo.result.betAmount,
          totalWin: message.logInfo.result.winAmount,
          totalWinLose:
            message.logInfo.result.winAmount - message.logInfo.result.betAmount,
          userType: !message.userType ? "user" : message.userType.toLowerCase(),
          serviceId: message.internal,
          date: timeStampData,
          betId: message.logInfo.result.skillBetId,
          fishId: message.logInfo.result.skillEffect,
          count: 1,
          countWin: message.logInfo.result.winAmount > 0 ? 1 : 0,
          logType: "fish",
          roomType: FISH_TABLE_TYPE_MAPPING[tableId],
        },
      };

      mapPlayerLog.set(key, data);
    } else if (message.requestType === "DragonBallInfo") {
      let data = {
        msg: {
          userId: message.userId,
          totalBet: 0,
          totalWin: message.logInfo.result.totalGoldWin,
          totalWinLose: message.logInfo.result.totalGoldWin,
          userType: !message.userType ? "user" : message.userType.toLowerCase(),
          serviceId: message.internal,
          date: timeStampData,
          betId: "0",
          fishId: message.logInfo.result.fishKind,
          count: 0,
          countWin: message.logInfo.result.totalGoldWin > 0 ? 1 : 0,
          logType: "fish",
          roomType: FISH_TABLE_TYPE_MAPPING[3],
        },
      };
      mapPlayerLog.set(key, data);
    }
  } else {
    if (message.requestType === "Command") {
      playerLog.msg.totalBet += message.logInfo.result.betAmt;
      playerLog.msg.totalWin += message.logInfo.result.winAmount;
      playerLog.msg.totalWinLose +=
        message.logInfo.result.winAmount - message.logInfo.result.betAmt;
      playerLog.msg.count += 1;
      playerLog.msg.countWin += message.logInfo.result.winAmount > 0 ? 1 : 0;
    } else if (message.requestType === "SkillResult") {
      playerLog.msg.totalBet += message.logInfo.result.betAmount;
      playerLog.msg.totalWin += message.logInfo.result.winAmount;
      playerLog.msg.totalWinLose +=
        message.logInfo.result.winAmount - message.logInfo.result.betAmount;
      playerLog.msg.count += 1;
      playerLog.msg.countWin += message.logInfo.result.winAmount > 0 ? 1 : 0;
    } else if (message.requestType === "DragonBallInfo") {
      playerLog.msg.totalBet += 0;
      playerLog.msg.totalWin += message.logInfo.result.totalGoldWin;
      playerLog.msg.totalWinLose += message.logInfo.result.totalGoldWin;
      playerLog.msg.count += 0;
      playerLog.msg.countWin += message.logInfo.result.totalGoldWin > 0 ? 1 : 0;
    }
  }
}

function insertFishTopWinner(listPlayerLogFish) {
  return new Promise((resolve, reject) => {
    mysqlPool.getConnection((error, connection) => {
      if (error) {
        connection.release();
        reject(error);
      } else {
        let playerListQuery = listPlayerLogFish.map((item) => {
          const playerLog = item.msg;
          return `('${playerLog.userId}',${playerLog.totalWin},${playerLog.totalBet},${playerLog.totalWinLose},'${playerLog.userType}','${playerLog.serviceId}','${playerLog.date}','${playerLog.betId}','${playerLog.fishId}','${playerLog.count}','${playerLog.countWin}','${playerLog.roomType}')`;
        });
        connection.query(
          `insert into ${TABLE_NAME} (userId,totalWin,totalBet,totalWinLose,userType,serviceId,dt,betId,fishId,count,countWin,roomType) Values${playerListQuery.join(
            ","
          )} ON DUPLICATE KEY UPDATE totalBet = values(totalBet)+ totalBet, totalWin = values(totalWin) + totalWin, totalWinlose = values(totalWinlose) + totalWinLose, count = values(count) + count, countWin = values(countWin) + countWin`,
          (error, results, fields) => {
            connection.release();
            if (error) {
              reject(error);
            }

            resolve();
          }
        );
      }
    });
  });
}

execute();
