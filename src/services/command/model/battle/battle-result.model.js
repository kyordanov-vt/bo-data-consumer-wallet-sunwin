const _ = require('lodash');
const userService = require('../../../user-service');

const logger = require('../../../../lib/logger');
const telegram = require('../../../../lib/telegram');
const config = require('../../../../config');

class BattleResultModel {
    constructor(data) {
      Object.assign(this, data);
    }

    static async build(gameResult, rawMsg) {
      try {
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

          const _getItemId = (gateId, { itemId1, itemId2}) => {
            let itemId;
            if (gateId === 1) {
              itemId = itemId1;
            } 
            if (gateId === 2) {
              itemId = itemId2;
            }
            if (gateId === 3) {
              itemId = itemId1 > itemId2 ? `draw-${itemId1}-${itemId2}` : `draw-${itemId2}-${itemId1}`;
            }
            return itemId;
          }

          if (!_.isEmpty(playerLog.betInfos)) {
            for (const bi of playerLog.betInfos) {
              betInfo.betGates.push({
                gateId    : bi.gate,
                itemId    : _getItemId(bi.gate, { 
                  itemId1: gameResult.logInfo.result.currentResultObj.fAId, 
                  itemId2: gameResult.logInfo.result.currentResultObj.fBId 
                }),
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
        let matchStartTime = null;
        if (gameResult.logInfo.result.currentResultObj) {
          sessionResult = gameResult.logInfo.result.currentResultObj;
          matchStartTime = gameResult.logInfo.result.currentResultObj.matchStartAt;
        }
        if (gameResult.logInfo.result.history.btta) {
          sessionResult.battleAnalyze = gameResult.logInfo.result.history.btta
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
              matchStartTime,
              fighterIds,
              isSkipped: BattleResultModel.ignoreBattleResult(user),
            },
            transformVersion  : '1.0',
          })
        })
      } catch (error) {
        logger.logError('BattleResultModel.build has error: %s - rawMsg: %j', error.message, rawMsg);
        logger.logDebug('error: %s - rawMsg: %j', error, rawMsg);
        telegram.sendMessage(config.TELEGRAM_USER_ID, `BattleResultModel.build has error: ${error.message} - rawMsg: ${JSON.stringify(rawMsg)}`);
        return [];
      }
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