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
class Card7978ResultModel {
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
      return await Card7978ResultModel.transformResultByCard(gameResult, rawMsg);
    } catch (err) {
      logger.logError(
        'Card7978ResultModel.build has error: %s - rawMsg: %j',
        err.message,
        rawMsg
      );
      logger.logDebug('error: %s - rawMsg: %j', err, rawMsg);
      telegram.sendMessage(
        config.TELEGRAM_USER_ID,
        `Card7978ResultModel.build has error: ${
          err.message
        } - rawMsg: ${JSON.stringify(rawMsg)}`
      );
      return [];
    }
  }

  static async transformResultByCard(gameResult, rawMsg) {
    const {
      logInfo: { result, payload },
      playSessionId,
      timeUTC,
      service,
      internal,
    } = gameResult;
    let dealerInfo = null;
    if (!_.isEmpty(result.dealerLogs)) {
      const dealerInfoMsg = result.dealerLogs && result.dealerLogs[0];
      if (dealerInfoMsg) {
        // init dealer
        const userTypeDealer = 
          dealerInfoMsg.playerType && dealerInfoMsg.playerType ==  'SYSTEM_DEALER' ? 'DEALER' : dealerInfoMsg.playerType;
        const listCardsDealer = Array.isArray( dealerInfoMsg.cards)? dealerInfoMsg.cards : [];
        dealerInfo = {
          userId: dealerInfoMsg.playerId,
          displayName: dealerInfoMsg.displayName,
          userType: userTypeDealer,

          cards: listCardsDealer,
          score: dealerInfoMsg.score,
          strengthName: dealerInfoMsg.strengthName,

          pairResults: dealerInfoMsg.pairResults,

          totalWin: dealerInfoMsg.totalWin,
          totalBet: dealerInfoMsg.totalBet,
          totalBack: dealerInfoMsg.totalBack,
          playerMoney: dealerInfoMsg.playerMoney
        };
      }
    }

    const promiseLogs = (result.playerLogs || []).map(async (playerLog) => {
      const {
        playerId,
        displayName,
        pairResults,
        playerMoney: { taxMoney, winJackpotMoney },
      } = playerLog;
      const totalRefundAmount = playerLog.totalBack || 0;
      let totalJpWinIds = [];
      let totalJpWinGateIds = [];
      const jackpotWinDetails = [];
      let totalJpWinAmount = 0;

      // total win jackpot amt
      if (winJackpotMoney && winJackpotMoney.value) {
        totalJpWinAmount = winJackpotMoney.value;
      }

      // jackpot info
      if (!_.isEmpty(result.jackpotInfo)) {
        for (const jpInfo of result.jackpotInfo) {
          if (_.isArray(jpInfo.playerInfos)) {
            const plInfo = jpInfo.playerInfos.find(
              (item) => item.playerId === playerId
            );
            if (_.isObject(plInfo) && !_.isEmpty(plInfo)) {
              totalJpWinIds.push(jpInfo.jackpotId);
              totalJpWinGateIds.push(jpInfo.gateType);
              jackpotWinDetails.push({
                jackpotId: jpInfo.jackpotId,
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

      const betInfo = {
        betGates: [],
      };

      let crossBetInfo = null;

      if (!_.isEmpty(playerLog.betInfos)) {
        for (const bi of playerLog.betInfos) {
          const refundAmount = bi.moneyBack || 0; 
          let extraData = {};
            if (bi.exDa) {
              extraData = bi.exDa;
            }
          betInfo.betGates.push({
            gateId: bi.gate,
            betAmount: bi.moneyBet,
            winAmount: bi.moneyWin,
            refundAmount: refundAmount,
            extraData,
          });
        }
      }

      // if (!_.isEmpty(playerLog.dealerLogs)) {
      //   // init dealer
      //   dealerInfo = {
      //     betGates: [],
      //     users: [
      //       {
      //         userId: 'dealer',
      //         displayName: playerLog.dealerLogs.displayName,
      //         userType: 'DEALER',
      //         cards:
      //             playerLog.dealerLogs[0] && playerLog.dealerLogs[0].playerResult.cards
      //             ? playerLog.dealerLogs[0].playerResult.cards
      //             : [],
      //       },
      //     ],
      //   };

      //   for (const bi of playerLog.dealerInfos) {
      //     const refundAmount = bi.moneyBack || 0; 
      //     dealerInfo.betGates.push({
      //       gateId: bi.gate,
      //       betAmount: bi.moneyBet,
      //       winAmount: bi.moneyWin,
      //       refundAmount: refundAmount,
      //       userId: 'dealer',
      //     });
      //   }
      // }

      if (!_.isEmpty(playerLog.crossBetInfos)) {
        // init cross betInfo
        crossBetInfo = {
          betGates: [],
          users: [],
        };

        for (const bi of playerLog.crossBetInfos) {
          const crossUser = result.playerLogs.find((crossPlayer) => {
            return crossPlayer.playerId === bi.playerId;
          });
          let extraData = {};
          if (bi.exDa) {
            extraData = bi.exDa;
          }
          crossBetInfo.betGates.push({
            gateId: bi.gate,
            betAmount: bi.moneyBet,
            winAmount: bi.moneyWin,
            userId: crossUser.playerId,
            rate: extraData.rate,
          });

          const isExistCrossUser = crossBetInfo.users.some((existCrossUser) => {
            return existCrossUser.userId === bi.gate;
          });

          if (!isExistCrossUser) {
            crossBetInfo.users.push({
              userId: crossUser.playerId,
              displayName: crossUser.displayName,
              userType: crossUser.playerType,
              cards: crossUser.cards,
            });
          }
        }
      }
      let totalBet = playerLog.totalBet || 0;
      let totalWin = playerLog.totalWin || 0;
      const tableBet = (payload && payload.tableBet) || 0; 
      const tableType = this.buildTableType(payload);
      const tableCategory = this.buildTableCategory(gameResult);
      totalWin = addNumberWithDecimal(totalWin, totalJpWinAmount);
      const totalWinAndRefund = addNumberWithDecimal(totalWin, totalRefundAmount);
      const winloss = minusNumberWithDecimal(totalWinAndRefund, totalBet);
      const sessionStatus = this.buildSessionStatus({ totalWin: totalWinAndRefund, totalBet });
      let resultDetail = [
        {
          // enable false field.
          playerResult: pairResults[0] ? pairResults[0].currentResult : {},
          competitorResult: pairResults[0]
            ? pairResults[0].playerResult
            : {},
          status: pairResults[0].status,
          result: sessionStatus,
          competitorInfo: {
            userId: 'dealer',
            userDisplayName: 'DEALER',
          },
          pairResultsRaw: pairResults[0], // raw log
          winLose: pairResults[0].winlose || 0,
        },
      ];

      if (tableType == 2) {
        resultDetail = [];
        pairResults.forEach(pairInfo => {
          if (!pairInfo) {
            pairInfo = {}
          }
          const playerResult = pairInfo.currentResult || {};
          let competitorInfo = {
            userId: pairInfo.pairWithPlayerId,
            userDisplayName: pairInfo.currentResult &&  pairInfo.currentResult.displayName,
          };
     
          resultDetail = [
            ...resultDetail,
            {
              playerResult: playerResult,
              competitorResult: pairInfo.playerResult || {},
              status: pairInfo.status,
              result: sessionStatus,
              competitorInfo: competitorInfo,
              pairResultsRaw: pairInfo,
              winLose: pairInfo.winlose || 0,
            }
          ]
        })
      }


      return new Card7978ResultModel({
        rawMsg,
        msg: {
          tableId: payload.id || payload.tableId,
          tableType: tableType,
          tableBet: tableBet,
          tableCategory,
          sessionId: playSessionId,
          currency: gameResult.currency || config.DEFAULT_CURRENCY_VND,
          lang: playerLog.lang || config.DEFAULT_LANGUAGE_VI,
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
          userBrand: userInfo.brandId || 'unknown',
          userType: (
            playerLog.playerType ||
            userInfo.type ||
            'unknown'
          ).toLowerCase(),
          userDisplayName: displayName,
          startTime: result.startTime,
          endTime: result.endTime,
          result: resultDetail,
          betInfo,
          dealerInfo,
          crossBetInfo,
          isSkipped: Card7978ResultModel.ignoreResult(userInfo),
          tax: taxMoney,
          isHost: playerLog.isHost || false,
        },
        transformVersion: '1.0',
      });
    });

    return Promise.all(promiseLogs);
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

  static transformAmountBetWinByGameCard(betAmount, winAmount) {
    if (winAmount < 0) {
      betAmount = addNumberWithDecimal(betAmount, -winAmount);
      winAmount = 0;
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

module.exports = Card7978ResultModel;
