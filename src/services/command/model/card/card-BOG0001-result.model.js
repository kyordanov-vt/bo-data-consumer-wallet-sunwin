const _ = require('lodash');
const userService = require('../../../user-service');

const logger = require('../../../../lib/logger');
const telegram = require('../../../../lib/telegram');
const config = require('../../../../config');
const { minusNumberWithDecimal, addNumberWithDecimal } = require('../../../../lib/utils');

const TABLE_TYPE = {
  COMMON: 1,
  PRIVATE: 2,
  // and more from payload be game
}

// with BO only 2 table: common or private
const TABLE_CATEGORY = {
  COMMON: 1,
  PRIVATE: 2,
}
class CardBOG0001ResultModel {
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
      return await CardBOG0001ResultModel.transformResultByCard(gameResult, rawMsg);
    } catch (err) {
      logger.logError(
        'CardBOG0001ResultModel.build has error: %s - rawMsg: %j',
        err.message,
        rawMsg
      );
      logger.logDebug('error: %s - rawMsg: %j', err, rawMsg);
      telegram.sendMessage(
        config.TELEGRAM_USER_ID,
        `CardBOG0001ResultModel.build has error: ${
          err.message
        } - rawMsg: ${JSON.stringify(rawMsg)}`
      );
      return [];
    }
  }


static async transformResultByCard(gameResult, rawMsg) {
  try {
    const {
      logInfo: { result = {}, payload = {} } = {},
      playSessionId,
      timeUTC,
      service,
      internal,
    } = gameResult || {};

    const playerLogs = result.playerLogs || [];

    const promiseLogs = playerLogs.map(async (playerLog) => {
      const {
        playerId,
        displayName,
        pairResults = [],
        playerMoney = {},
        betInfos = [],
        dealerInfos = [],
        crossBetInfos = [],
        totalBack = 0,
        lang,
        playerType,
      } = playerLog || {};

      const { tax = 0, winJackpotMoney = {} } = playerMoney;
      let totalBet = 0;
      let totalWin = 0;
      let tableBet = 0;

      const totalRefundAmount = totalBack || 0;
      const totalJpWinIds = [];
      const totalJpWinGateIds = [];
      const jackpotWinDetails = [];
      let totalJpWinAmount = winJackpotMoney.value || 0;

      // jackpot info
      if (!_.isEmpty(result.jackpotInfo)) {
        for (const jpInfo of result.jackpotInfo) {
          if (_.isArray(jpInfo.playerInfos)) {
            const plInfo = jpInfo.playerInfos.find(
              (item) => item.playerId === playerId
            );
            if (_.isObject(plInfo) && !_.isEmpty(plInfo)) {
              totalJpWinIds.push(plInfo.jackpotId);
              totalJpWinGateIds.push(jpInfo.gateType);
              jackpotWinDetails.push({
                jackpotId: jpInfo.jackpotId,
                jackpotType: (jpInfo.jackpotId || '').split('_').pop(),
                gateType: jpInfo.gateType,
                jackpotAmount: plInfo.winAmount,
                winTime: jpInfo.winTime,
              });
            }
          } else if (jpInfo.userId && jpInfo.userId === playerId) {
            totalJpWinIds.push(jpInfo.jackpotId);
            jackpotWinDetails.push({
              jackpotId: jpInfo.jackpotId,
              gateType: jpInfo.gateType,
              jackpotAmount: jpInfo.jackpotAmount,
              winTime: jpInfo.winTime,
            });
          }
        }
      }

      const userInfo = await userService.getUserById(playerId);
      const betInfo = { betGates: [] };
      let dealerInfo = null;
      let crossBetInfo = null;

      for (const bi of betInfos) {
        const { betAmount, winAmount } = this.transformAmountBetWinByGameCard(bi.moneyBet, bi.moneyWin, bi, bi);
        totalBet = addNumberWithDecimal(totalBet, betAmount);
        tableBet = addNumberWithDecimal(tableBet, bi.moneyBet);
        totalWin = addNumberWithDecimal(totalWin, winAmount);
        betInfo.betGates.push({
          gateId: bi.gate,
          betAmount: bi.moneyBet,
          winAmount: bi.moneyWin,
          refundAmount: bi.moneyBack || 0,
          extraData: {
            ...bi.exDa,
            payout: bi.payout
          },
        });
      }

      if (dealerInfos.length) {
        dealerInfo = {
          betGates: [],
          users: [{
            userId: 'dealer',
            displayName: 'DEALER',
            userType: 'DEALER',
            cards: pairResults[0]?.playerResult?.cards || [],
          }]
        };

        for (const bi of dealerInfos) {
          const { betAmount, winAmount } = this.transformAmountBetWinByGameCard(bi.moneyBet, bi.moneyWin, bi);
          totalBet = addNumberWithDecimal(totalBet, betAmount);
          tableBet = addNumberWithDecimal(tableBet, bi.moneyBet);
          totalWin = addNumberWithDecimal(totalWin, winAmount);
          dealerInfo.betGates.push({
            gateId: bi.gate,
            betAmount: bi.moneyBet,
            winAmount: bi.moneyWin,
            refundAmount: bi.moneyBack || 0,
            userId: 'dealer',
            extraData: {
              payout: bi.payout,
            },
          });
        }
      }

      if (crossBetInfos.length) {
        crossBetInfo = {
          betGates: [],
          users: []
        };

        for (const bi of crossBetInfos) {
          const crossUser = playerLogs.find((p) => p.playerId === bi.playerId);
          const { betAmount, winAmount } = this.transformAmountBetWinByGameCard(bi.moneyBet, bi.moneyWin, bi);
          totalBet = addNumberWithDecimal(totalBet, betAmount);
          tableBet = addNumberWithDecimal(tableBet, bi.moneyBet);
          totalWin = addNumberWithDecimal(totalWin, winAmount);
          crossBetInfo.betGates.push({
            gateId: bi.gate,
            betAmount: bi.moneyBet,
            winAmount: bi.moneyWin,
            userId: crossUser?.playerId,
            extraData: {
              seatId: bi.seatId,
              pairResults: bi.pairResults,
              payout: bi.payout,
              ...bi.exDa
            },
          });

          const alreadyAdded = crossBetInfo.users.find(u => u.userId === bi.playerId);
          if (!alreadyAdded && crossUser) {
            crossBetInfo.users.push({
              userId: crossUser.playerId,
              displayName: crossUser.displayName,
              userType: crossUser.playerType,
              cards: crossUser.cards,
            });
          }
        }
      }

      const tableType = this.buildTableType(gameResult, payload);
      const tableCategory = this.buildTableCategory(gameResult);
      totalWin = addNumberWithDecimal(totalWin, totalJpWinAmount);
      const totalWinAndRefund = addNumberWithDecimal(totalWin, totalRefundAmount);
      const winloss = minusNumberWithDecimal(totalWinAndRefund, totalBet);
      const sessionStatus = this.buildSessionStatus({ totalWin: totalWinAndRefund, totalBet });

      return new CardBOG0001ResultModel({
        rawMsg,
        msg: {
          tableId: payload.id || payload.tableId,
          tableType,
          tableBet: tableBet,
          tableCategory,
          sessionId: playSessionId,
          currency: gameResult.currency || config.DEFAULT_CURRENCY_VND,
          lang: lang || config.DEFAULT_LANGUAGE_VI,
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
          totalRefundAmount,
          winloss,
          userId: playerId,
          userBrand: userInfo?.brandId || 'unknown',
          userType: (playerType || userInfo?.type || 'unknown').toLowerCase(),
          userDisplayName: displayName,
          startTime: result.startTime,
          endTime: result.endTime,
          result: [{
            playerResult: pairResults[0]?.currentResult || {},
            competitorResult: pairResults[0]?.playerResult || {},
            status: pairResults[0]?.status || 'unknown',
            result: sessionStatus,
            competitorInfo: {
              userId: 'dealer',
              userDisplayName: 'DEALER'
            },
            pairResultsRaw: pairResults[0] || {},
            shufflePlayer: result.shufflePlayer,
            shuffleNumber: result.shuffleNumber,
            burnNumber: result.burnNumber,
            burnPlayer: result.burnPlayer,
            listCardInfos: result.listCardInfos,
            seatIndex: playerLog.seatIndex,
            indexMsg: gameResult.index,
            totalIndexMsg: gameResult.totalIndex,
          }],
          betInfo,
          dealerInfo,
          crossBetInfo,
          isSkipped: CardBOG0001ResultModel.ignoreResult(userInfo),
          tax,
          isHost: false
        },
        transformVersion: '1.0',
      });
    });

    return Promise.all(promiseLogs);
  } catch (err) {
    console.error("Error in transformResultByCard:", err);
    return [];
  }
}

  static buildTableType(payload) {
    return (payload && payload.tableMode ) || TABLE_TYPE.COMMON; 
  }
  static buildTableCategory() {
    return TABLE_CATEGORY.COMMON;
  }

  static buildSessionStatus(playerLog) {
    const { totalBet, totalWin } = playerLog;
    const winloss = totalWin - totalBet
    let sessionStatus = 'unknown';
    sessionStatus = winloss > 0 ? 'win' : sessionStatus;
    sessionStatus = winloss < 0 ? 'lose' : sessionStatus;
    sessionStatus = winloss === 0 ? 'draw' : sessionStatus;

    return sessionStatus;
  }

  static transformAmountBetWinByGameCard(betAmount, winAmount, betInfo) {
    if (betInfo && betInfo.exDa && betInfo.exDa.loseDoubleAmount > 0) {
      betAmount = addNumberWithDecimal(betAmount, betInfo.exDa.loseDoubleAmount);
    }
    return { betAmount, winAmount };
  };

  isSkipped() {
    return this.msg.isSkipped;
  }

  static ignoreResult(user) {
    const userType = user.userType ? user.userType.toLowerCase() : '';
    return userType === 'bot';
  }
}

module.exports = CardBOG0001ResultModel;
