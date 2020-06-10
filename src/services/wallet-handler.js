const _ = require("lodash");
const format = require("pg-format");
const pgPool = require("../lib/postgres");
const userService = require("./user-service");
const PG_MAX_RUNING_CONNECTION = 10;
const queueWalletResult = [];
let isThreadProcessDataRunning = false;
let pgNbOfRunningConnection = 0;

/**
 * Handle the wallet gameresult
 *
 * @param walletResult {Object} The wallet game result object
 */
function processData(walletResult) {
  process.nextTick(async () => {
    log(`Received new Wallet Result ${JSON.stringify(walletResult)}`);
    const validWalletResult = await _collectRNGResult(walletResult);

    if (_.isObject(validRNGResult) && !_.isEmpty(validRNGResult)) {
      queueWalletResult.push(validRNGResult);
      _startThreadProcessData();
    } else {
      // log(`Skip rng data.`);
    }
  });
}

async function _collectRNGResult(gameresult) {
  gameresult = gameresult || {};
  gameresult.logInfo = gameresult.logInfo || {};
  gameresult.logInfo.result = gameresult.logInfo.result || {};

  if (_ignoreRNGResult(gameresult)) {
    return null;
  }

  const serviceId = gameresult.internal;
  let users = [];

  for (const playerLog of gameresult.logInfo.result.playerLogs) {
    const userId = playerLog.playerId;
    const totalBetAmount = playerLog.totalBet;
    const totalWinAmount = playerLog.totalWin;
    const totalJpWinAmount = playerLog.jackpotWinAmount || 0;
    const totalWinloss = totalWinAmount - totalBetAmount;
    const totalNormalWinAmount = totalWinAmount - totalJpWinAmount;
    let sessionStatus = "unknown";
    sessionStatus = totalWinloss > 0 ? "win" : sessionStatus;
    sessionStatus = totalWinloss < 0 ? "lose" : sessionStatus;
    sessionStatus = totalWinloss === 0 ? "draw" : sessionStatus;

    let betInfo = {
      betStartTime: playerLog.betStartTime,
      betEndTime: playerLog.betEndTime,
      betGates: [],
    };
    let totalJpWinIds = [];
    let totalJpWinGateIds = [];
    let metadata = {};

    if (!_.isEmpty(gameresult.logInfo.result.jackpotInfo)) {
      for (const jpInfo of gameresult.logInfo.result.jackpotInfo) {
        if (_.isArray(jpInfo.playerInfos)) {
          const plInfo = jpInfo.playerInfos.find(
            (item) => item.playerId === userId
          );
          if (_.isObject(plInfo) && !_.isEmpty(plInfo)) {
            totalJpWinIds.push(jpInfo.jackpotId);
            totalJpWinGateIds.push(jpInfo.gateType);
          }
        } else if (jpInfo.userId && jpInfo.userId === userId) {
          totalJpWinIds.push(jpInfo.jackpotId);
        }
      }
    }

    if (!_.isEmpty(playerLog.betInfos)) {
      for (const bi of playerLog.betInfos) {
        betInfo.betGates.push({
          gateId: bi.gate,
          betAmount: bi.moneyBet,
          winAmount: bi.moneyWin,
        });
      }
    }

    /* metadata */
    if (serviceId === "5998") {
      // baucua
      metadata = {
        beginSeqJp: playerLog.beginSeqJp,
        endSeqJp: playerLog.endSeqJp,
        jpTn: gameresult.logInfo.result.jpTn,
      };
    }

    const userInfo = await userService.populateBasicUser({ userId });

    users.push({
      userId,
      userType: userInfo.userType,
      userBrand: userInfo.userBrand,
      sessionStatus,
      betInfo,
      totalBetAmount,
      totalWinAmount,
      totalWinloss,
      totalNormalWinAmount,
      totalJpWinAmount,
      totalJpWinIds,
      totalJpWinGateIds,
      metadata,
    });
  }

  return {
    serviceCategory: gameresult.service,
    serviceId,
    sessionId: gameresult.logInfo.result.gameNum,
    sessionStartTime: gameresult.logInfo.result.startTime,
    sessionEndTime: gameresult.logInfo.result.endTime,
    sessionResult: gameresult.logInfo.result.gameResultObj,
    users,
  };
}
