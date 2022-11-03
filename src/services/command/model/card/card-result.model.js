const _ = require('lodash');
const userService = require('../../../user-service');

const logger = require('../../../../lib/logger');
const telegram = require('../../../../lib/telegram');
const config = require('../../../../config');

class CardResultModel {
  constructor(data) {
    Object.assign(this, data);
  }

  static async build(gameResult, rawMsg) {
    try {
      const request =
        (gameResult.logInfo &&
          gameResult.logInfo.request &&
          gameResult.logInfo.request.length > 0 &&
          gameResult.logInfo.request[0]) ||
        {};
      gameResult.userId = gameResult.userId || request.uid;

      // await userService.populateBasicUser(gameResult);

      if (gameResult.service === 'ktcg_7998') {
        return await CardResultModel.transformResultByKTCG7998(gameResult, rawMsg);
      }

      if (gameResult.category == 'card') {
        return await CardResultModel.transformResultByCard(gameResult, rawMsg);
      }
    } catch (err) {
      logger.logError('CardResultModel.build has error: %s - rawMsg: %j', err.message, rawMsg);
      logger.logDebug('error: %s - rawMsg: %j', err, rawMsg);
      telegram.sendMessage(config.TELEGRAM_USER_ID, `CardResultModel.build has error: ${err.message} - rawMsg: ${JSON.stringify(rawMsg)}`);
      return []
    }
  }

  static async transformResultByKTCG7998(gameResult, rawMsg) {
    if (!gameResult || !gameResult.logInfo || !gameResult.logInfo.result || !Array.isArray(gameResult.logInfo.result.playerLogs)) { // ignore old format.
      return [];
    }
    const { logInfo: { result, payload }, playSessionId, timeUTC, service, internal } = gameResult

    const promiseLogs = (result.playerLogs || []).map(async (playerLog) => {
      const { totalBet, isHost, playerId, totalWin, displayName, playerMoney: { tax }, pairResults } = playerLog;
      const winloss = totalWin - totalBet;
      let sessionStatus = 'unknown';
      sessionStatus = winloss > 0 ? 'win' : sessionStatus;
      sessionStatus = winloss < 0 ? 'lose' : sessionStatus;
      sessionStatus = winloss === 0 ? 'draw' : sessionStatus;

      const userInfo = await userService.getUserById(playerId);

      const pairResult = await Promise.all((pairResults || []).map(async (pResult) => {
        const pUser = await userService.getUserById(pResult.pairWithPlayerId);
        return {
          playerResult: pResult.currentResult,
          competitorResult: pResult.playerResult,
          result: pResult.status,
          competitorInfo: {
            userId: pResult.pairWithPlayerId,
            userBrand: pUser.brandId || 'unknown',
            userType: pUser.type || 'unknown',
            userDisplayName: pUser.displayName
          }
        }
      }));

      const betInfo = {
        betGates: []
      };

      if (!_.isEmpty(playerLog.betInfos)) {
        betInfo.betGates = (playerLog.betInfos || []).map((bi) => {
          return {
            gateId: bi.gate,
            betAmount: bi.moneyBet,
            winAmount: bi.moneyWin
          }
        });
      }

      return new CardResultModel({
        rawMsg,
        msg: {
          tableId: payload.id,
          sessionId: playSessionId,
          timestamp: timeUTC,
          gameNum: result.gameNum || `#${playSessionId}`,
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
          result: pairResult,
          betInfo,
          isSkipped: CardResultModel.ignoreResult(userInfo),
          tax,
          isHost
        },
        transformVersion: '1.0'
      });
    });

    return Promise.all(promiseLogs);
  }

  static async transformResultByCard(gameResult, rawMsg) {
    const { logInfo: { result, payload }, playSessionId, timeUTC, service, internal } = gameResult

    const promiseLogs = (result.playerLogs || []).map(async (playerLog) => {
      const { totalBet, totalWin, playerId, displayName, pairResults, playerMoney: { tax, winJackpotMoney } } = playerLog;
      const winloss = totalWin - totalBet;
      let sessionStatus = 'unknown';
      sessionStatus = winloss > 0 ? 'win' : sessionStatus;
      sessionStatus = winloss < 0 ? 'lose' : sessionStatus;
      sessionStatus = winloss === 0 ? 'draw' : sessionStatus;

      let totalJpWinIds = [];
      let totalJpWinGateIds = [];
      const jackpotWinDetails = [];
      let totalJpWinAmount = 0;

      // total win jackpot amt
      if(winJackpotMoney && winJackpotMoney.value) {
        totalJpWinAmount = winJackpotMoney.value;
      }


      // jackpot info
      if (!_.isEmpty(result.jackpotInfo)) {
        for (const jpInfo of result.jackpotInfo) {
          if (_.isArray(jpInfo.playerInfos)) {
            const plInfo = jpInfo.playerInfos.find(item => item.playerId === playerId);
            if (_.isObject(plInfo) && !_.isEmpty(plInfo)) {
              totalJpWinIds.push(jpInfo.jackpotId);
              totalJpWinGateIds.push(jpInfo.gateType);
              jackpotWinDetails.push({
                jackpotId : jpInfo.jackpotId,
                gateType : jpInfo.gateType,
                jackpotAmount : plInfo.winAmount,
                winTime: jpInfo.winTime
              });
            }
          }  else if (jpInfo.userId && jpInfo.userId === playerId) {
            totalJpWinIds.push(jpInfo.jackpotId);
            jackpotWinDetails.push({
              jackpotId : jpInfo.jackpotId,
              gateType : jpInfo.gateType,
              jackpotAmount : jpInfo.jackpotAmount,
              winTime: jpInfo.winTime
            });
          }
        }
      }

      const userInfo = await userService.getUserById(playerId);

      const betInfo = {
        betGates: []
      };

      let crossBetInfo = null;

      if (!_.isEmpty(playerLog.betInfos)) {
        for (const bi of playerLog.betInfos) {
          betInfo.betGates.push({
            gateId: bi.gate,
            betAmount: bi.moneyBet,
            winAmount: bi.moneyWin
          });
        }
      }

      if (!_.isEmpty(playerLog.crossBetInfos)) {
        crossBetInfo = {
          betGates: [],
          users: []
        };

        for (const bi of playerLog.crossBetInfos) {
          const crossUser = result.playerLogs.find((crossPlayer) => {
            return crossPlayer.playerId === bi.playerId;
          })
          crossBetInfo.betGates.push({
            gateId: bi.gate,
            betAmount: bi.moneyBet,
            winAmount: bi.moneyWin,
            userId: crossUser.playerId,
          });

          const isExistCrossUser = crossBetInfo.users.some(existCrossUser => {
            return existCrossUser.userId === bi.gate
          })

          if (!isExistCrossUser) {
            crossBetInfo.users.push({
              userId: crossUser.playerId,
              displayName: crossUser.displayName,
              userType: crossUser.playerType,
              cards: crossUser.cards
            })
          }
        }
      }

      return new CardResultModel({
        rawMsg,
        msg: {
          tableId: payload.id,
          sessionId: playSessionId,
          timestamp: timeUTC,
          gameNum: result.gameNum,
          serviceCategory: service,
          serviceId: internal,
          sessionStatus,
          totalBet,
          totalWin,
          totalJpWinAmount,
          totalJpWinIds,
          totalJpWinGateIds,
          jackpotWinDetails,
          winloss,
          userId: playerId,
          userBrand: userInfo.brandId || 'unknown',
          userType: (playerLog.playerType || userInfo.type || 'unknown').toLowerCase(),
          userDisplayName: displayName,
          startTime: result.startTime,
          endTime: result.endTime,
          result: [{ // enable false field.
            playerResult: pairResults[0] ? pairResults[0].currentResult : {},
            competitorResult: pairResults[0] ? pairResults[0].playerResult : {},
            status: pairResults[0].status,
            result: sessionStatus,
            competitorInfo: {
              userId: "dealer",
              userDisplayName: "DEALER"
            },
            pairResultsRaw : pairResults[0], // raw log
          }],
          betInfo,
          crossBetInfo,
          isSkipped: CardResultModel.ignoreResult(userInfo),
          tax,
          isHost: false
        },
        transformVersion: '1.0'
      });
    });

    return Promise.all(promiseLogs);
  }

  isSkipped() {
    return this.msg.isSkipped;
  }

  static ignoreResult(user) {
    const userType = user.userType ? user.userType.toLowerCase() : '';
    return userType === 'bot';
  }
}

module.exports = CardResultModel