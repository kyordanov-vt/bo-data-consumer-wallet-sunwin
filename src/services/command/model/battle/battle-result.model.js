const _ = require('lodash');
const userService = require('../../../user-service');

class BattleResultModel {
    constructor(data) {
      Object.assign(this, data);
    }

    static async build(gameResult, rawMsg) {
      gameResult = gameResult || {};
      gameResult.logInfo = gameResult.logInfo || {};
      gameResult.logInfo.payload = gameResult.logInfo.payload || {};
      gameResult.logInfo.result = gameResult.logInfo.result || {};
      gameResult.logInfo.result.history = gameResult.logInfo.result.history || {};

      const serviceId = gameResult.internal;
      let users = [];

      for (const playerLog of gameResult.logInfo.result.playerLogs) {
        const userId = playerLog.playerId;
        const totalBetAmount = playerLog.totalBet;
        const totalWinAmount = playerLog.totalWin;
        const totalJpWinAmount = playerLog.jackpotWinAmount || 0;
        const totalWinloss = totalWinAmount - totalBetAmount;
        const totalNormalWinAmount = totalWinAmount - totalJpWinAmount;
        let sessionStatus = 'unknown';
        sessionStatus = totalWinloss > 0   ? 'win'  : sessionStatus;
        sessionStatus = totalWinloss < 0   ? 'lose' : sessionStatus;
        sessionStatus = totalWinloss === 0 ? 'draw' : sessionStatus;

        const betInfo = {
          betStartTime      : playerLog.betStartTime,
          betEndTime        : playerLog.betEndTime,
          betGates: []
        };
        const totalJpWinIds = [];
        const totalJpWinGateIds = [];

        if (!_.isEmpty(playerLog.betInfos)) {
          for (const bi of playerLog.betInfos) {
            betInfo.betGates.push({
              gateId    : bi.gate,
              betAmount : bi.moneyBet,
              winAmount : bi.moneyWin,
              rate      : bi.rate,
              round     : bi.round
            });
          }
        }

        const userInfo = await userService.populateBasicUser({ userId });

        users.push({
          userId,
          userType          : userInfo.userType,
          userBrand         : userInfo.userBrand,
          sessionStatus,
          betInfo,
          totalBetAmount,
          totalWinAmount,
          totalWinloss,
          totalNormalWinAmount,
          totalJpWinAmount,
          totalJpWinIds,
          totalJpWinGateIds,
        });
      }

      let sessionResult = {};
      let fighterIds = [];
      if (gameResult.logInfo.result.currentResultObj) {
        sessionResult = gameResult.logInfo.result.currentResultObj;
      }

      if(gameResult.logInfo.result.history && gameResult.logInfo.result.history.fighterIds){
        fighterIds = gameResult.logInfo.result.history.fighterIds;
      }

      return users.map( (user) => {
        return new BattleResultModel({
          rawMsg,
          msg : {
            ...user,
            serviceCategory   : gameResult.service,
            serviceId,
            sessionId         : gameResult.playSessionId,
            gameNum           : gameResult.logInfo.result.gameNum,
            tableId           : gameResult.logInfo.payload.tableId,
            sessionStartTime  : gameResult.logInfo.result.startTime,
            sessionEndTime    : gameResult.logInfo.result.endTime,
            sessionResult,
            fighterIds,
            isSkipped: BattleResultModel.ignoreBattleResult(user),
          },
          transformVersion  : '1.0',
        })
      })
    }

    isSkipped() {
      return this.msg.isSkipped;
    }

    static ignoreBattleResult(user) {
      const userType = user.userType ? user.userType.toLowerCase() : '';
      return userType === 'bot';
    }
}

module.exports = BattleResultModel