const _ = require('lodash');
const userService = require('../../../user-service');

const logger = require('../../../../lib/logger');
const telegram = require('../../../../lib/telegram');
const config = require('../../../../config');
const { minusNumberWithDecimal, addNumberWithDecimal } = require('../../../../lib/utils');
const card7978ResultModel = require('./card-7978-result.model');
const cardBOG0001ResultModel = require('./card-BOG0001-result.model');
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
      if (gameResult.service === 'ktc_7978') {
        return await card7978ResultModel.build(gameResult, rawMsg)
      }
      if (gameResult.service === 'ktrng_BOG0001') {
        return await cardBOG0001ResultModel.build(gameResult, rawMsg)
      }
      if (gameResult.service === 'ktlive_8999') {
        return await cardBOG0001ResultModel.build(gameResult, rawMsg)
      }
      if (gameResult.service === 'ktcg_7998') {
        return await CardResultModel.transformResultByKTCG7998(
          gameResult,
          rawMsg
        );
      }

      if (gameResult.subCategory === 'blackjack') {
        return await CardResultModel.transformResultByBlackJack3968(gameResult, rawMsg);
      }
      const isPrivateTable3966 =  (gameResult.service === 'ktrng_3966' && gameResult.logInfo.result.tableType && gameResult.logInfo.result.tableType === 1)
      if (isPrivateTable3966) {
        return await CardResultModel.transformResultByPrivateTable3966(gameResult, rawMsg);
      }
      
      if (gameResult.category == 'card') {
        return await CardResultModel.transformResultByCard(gameResult, rawMsg);
      }
    } catch (err) {
      logger.logError(
        'CardResultModel.build has error: %s - rawMsg: %j',
        err.message,
        rawMsg
      );
      logger.logDebug('error: %s - rawMsg: %j', err, rawMsg);
      telegram.sendMessage(
        config.TELEGRAM_USER_ID,
        `CardResultModel.build has error: ${
          err.message
        } - rawMsg: ${JSON.stringify(rawMsg)}`
      );
      return [];
    }
  }

  static async transformResultByKTCG7998(gameResult, rawMsg) {
    if (
      !gameResult ||
      !gameResult.logInfo ||
      !gameResult.logInfo.result ||
      !Array.isArray(gameResult.logInfo.result.playerLogs)
    ) {
      // ignore old format.
      return [];
    }
    const {
      logInfo: { result, payload },
      playSessionId,
      timeUTC,
      service,
      internal,
    } = gameResult;

    const promiseLogs = (result.playerLogs || []).map(async (playerLog) => {
      const {
        isHost,
        playerId,
        displayName,
        playerMoney: { tax },
        pairResults,
      } = playerLog;
      const userInfo = await userService.getUserById(playerId);

      const pairResult = await Promise.all(
        (pairResults || []).map(async (pResult) => {
          const pUser = await userService.getUserById(pResult.pairWithPlayerId);
          return {
            playerResult: pResult.currentResult,
            competitorResult: pResult.playerResult,
            result: pResult.status,
            competitorInfo: {
              userId: pResult.pairWithPlayerId,
              userBrand: pUser.brandId || 'unknown',
              userType: pUser.type || 'unknown',
              userDisplayName: pUser.displayName,
            },
          };
        })
      );

      const betInfo = {
        betGates: [],
      };

      let totalBet = 0;
      let totalWin = 0;
      if (!_.isEmpty(playerLog.betInfos)) {
        betInfo.betGates = (playerLog.betInfos || []).map((bi) => {
          const { betAmount, winAmount } =  this.transformAmountBetWinByGameCard(bi.moneyBet, bi.moneyWin);
          totalBet = addNumberWithDecimal(totalBet, betAmount);
          totalWin = addNumberWithDecimal(totalWin, winAmount);
          return {
            gateId: bi.gate,
            betAmount: betAmount,
            winAmount: winAmount,
          };
        });
      };
      const winloss = totalWin - totalBet;
      const sessionStatus = this.buildSessionStatus({ totalWin, totalBet });
      return new CardResultModel({
        rawMsg,
        msg: {
          tableId: payload.id,
          sessionId: playSessionId,
          currency: gameResult.currency || config.DEFAULT_CURRENCY_VND,
          lang: playerLog.lang || config.DEFAULT_LANGUAGE_VI,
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
          isHost,
        },
        transformVersion: '1.0',
      });
    });

    return Promise.all(promiseLogs);
  }

  static async transformResultByCard(gameResult, rawMsg) {
    const {
      logInfo: { result, payload },
      playSessionId,
      timeUTC,
      service,
      internal,
    } = gameResult;

    const promiseLogs = (result.playerLogs || []).map(async (playerLog) => {
      const {
        playerId,
        displayName,
        pairResults,
        playerMoney: { tax, winJackpotMoney },
      } = playerLog;
      let totalBet = 0;
      let totalWin = 0;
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
      let dealerInfo = null;

      if (!_.isEmpty(playerLog.betInfos)) {
        for (const bi of playerLog.betInfos) {
          const { betAmount, winAmount } =  this.transformAmountBetWinByGameCard(bi.moneyBet, bi.moneyWin);
          totalBet = addNumberWithDecimal(totalBet, betAmount);
          totalWin = addNumberWithDecimal(totalWin, winAmount);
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

      if (!_.isEmpty(playerLog.dealerInfos)) {
        // init dealer
        dealerInfo = {
          betGates: [],
          users: [
            {
              userId: 'dealer',
              displayName: 'DEALER',
              userType: 'DEALER',
              cards:
                pairResults[0] && pairResults[0].playerResult.cards
                  ? pairResults[0].playerResult.cards
                  : [],
            },
          ],
        };

        for (const bi of playerLog.dealerInfos) {
          const { betAmount, winAmount } =  this.transformAmountBetWinByGameCard(bi.moneyBet, bi.moneyWin);
          totalBet = addNumberWithDecimal(totalBet, betAmount);
          totalWin = addNumberWithDecimal(totalWin, winAmount);
          const refundAmount = bi.moneyBack || 0; 
          dealerInfo.betGates.push({
            gateId: bi.gate,
            betAmount: bi.moneyBet,
            winAmount: bi.moneyWin,
            refundAmount: refundAmount,
            userId: 'dealer',
          });
        }
      }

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
          const { betAmount, winAmount } =  this.transformAmountBetWinByGameCard(bi.moneyBet, bi.moneyWin);
          totalBet = addNumberWithDecimal(totalBet, betAmount);
          totalWin = addNumberWithDecimal(totalWin, winAmount);
          crossBetInfo.betGates.push({
            gateId: bi.gate,
            betAmount: bi.moneyBet,
            winAmount: bi.moneyWin,
            userId: crossUser.playerId,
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
      const tableType = this.buildTableType(gameResult, payload);
      const tableCategory = this.buildTableCategory(gameResult);
      totalWin = addNumberWithDecimal(totalWin, totalJpWinAmount);
      const totalWinAndRefund = addNumberWithDecimal(totalWin, totalRefundAmount);
      const winloss = minusNumberWithDecimal(totalWinAndRefund, totalBet);
      const sessionStatus = this.buildSessionStatus({ totalWin: totalWinAndRefund, totalBet });

      return new CardResultModel({
        rawMsg,
        msg: {
          tableId: payload.id || payload.tableId,
          tableType: tableType,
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
          result: [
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
            },
          ],
          betInfo,
          dealerInfo,
          crossBetInfo,
          isSkipped: CardResultModel.ignoreResult(userInfo),
          tax,
          isHost: false,
        },
        transformVersion: '1.0',
      });
    });

    return Promise.all(promiseLogs);
  }

  static async transformResultByBlackJack3968(gameResult, rawMsg) {
    const {
      logInfo: { result, payload },
      playSessionId,
      timeUTC,
      service,
      internal,
    } = gameResult;

    const promiseLogs = (result.playerLogs || []).map(async (playerLog) => {
      const {
        playerId,
        displayName,
        pairResults,
      } = playerLog;
      let totalBet = 0;
      let totalWin = 0;
      let totalJpWinIds = [];
      let totalJpWinGateIds = [];
      const jackpotWinDetails = [];
      let totalJpWinAmount = 0;
      let userInfo = {
        userId: playerId,
        brandId: playerLog.userBrand || 'unknown',
        type: (playerLog.playerType || 'unknown').toLowerCase(),
        displayName: displayName,
      };
      if (!playerLog.userBrand || playerLog.playerType) {
        userInfo = await userService.getUserById(playerId);
      };

      const betInfo = {
        betGates: [],
      };

      let crossBetInfo = null;
      let dealerInfo = null;

      if (!_.isEmpty(playerLog.betInfos)) {
        for (const bi of playerLog.betInfos) {
          const { betAmount, winAmount } =  this.transformAmountBetWinByGameCard(bi.moneyBet, bi.moneyWin);
          totalBet = addNumberWithDecimal(totalBet, betAmount);
          totalWin = addNumberWithDecimal(totalWin, winAmount);
          betInfo.betGates.push({
            gateId: bi.gate,
            betAmount: bi.moneyBet,
            winAmount: bi.moneyWin,
            details: bi
          });
        }
      }

      if (!_.isEmpty(playerLog.dealerInfos)) {
        // init dealer
        dealerInfo = {
          betGates: [],
          users: [
            {
              userId: 'dealer',
              displayName: 'DEALER',
              userType: 'DEALER',
              cards:
                pairResults[0] && pairResults[0].playerResult.cards
                  ? pairResults[0].playerResult.cards
                  : [],
            },
          ],
        };

        for (const bi of playerLog.dealerInfos) {
          const { betAmount, winAmount } =  this.transformAmountBetWinByGameCard(bi.moneyBet, bi.moneyWin);
          totalBet = addNumberWithDecimal(totalBet, betAmount);
          totalWin = addNumberWithDecimal(totalWin, winAmount);
          dealerInfo.betGates.push({
            gateId: bi.gate,
            betAmount: bi.moneyBet,
            winAmount: bi.moneyWin,
            userId: 'dealer',
          });
        }
      }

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
          const { betAmount, winAmount } =  this.transformAmountBetWinByGameCard(bi.moneyBet, bi.moneyWin);
          totalBet = addNumberWithDecimal(totalBet, betAmount);
          totalWin = addNumberWithDecimal(totalWin, winAmount);
          crossBetInfo.betGates.push({
            gateId: bi.gate,
            betAmount: bi.moneyBet,
            winAmount: bi.moneyWin,
            userId: crossUser.playerId,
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
      totalWin = addNumberWithDecimal(totalWin, totalJpWinAmount);
      const winloss = minusNumberWithDecimal(totalWin, totalBet);
      const sessionStatus = this.buildSessionStatus({ totalWin, totalBet });

      const resultInfo = this.collectResultBlackJack3968(playerLog);
      return new CardResultModel({
        rawMsg,
        msg: {
          tableId: payload.id,
          tableType: gameResult.logInfo.result.tableType && gameResult.logInfo.result.tableType.toString() || 'unknown',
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
          result: resultInfo,
          betInfo,
          dealerInfo,
          crossBetInfo,
          isSkipped: CardResultModel.ignoreResult(userInfo),
          tax: 0,
          isHost: false,
        },
        transformVersion: '1.0',
      });
    });

    return Promise.all(promiseLogs);
  }

  static collectResultBlackJack3968(playerLog) {
    const results = [];
    (playerLog.betInfos || []).forEach(betInfo=> {
        const resultInfo = {
            playerResult : betInfo.pairResult && betInfo.pairResult.playerResult,
            competitorResult: betInfo.pairResult && betInfo.pairResult.dealerResult,
            status: betInfo.pairResult && betInfo.pairResult.status,
            result: this.buildSessionStatus(playerLog),
            competitorInfo: {
                userId: 'dealer',
                userDisplayName: 'DEALER',
            },
            pairResultsRaw : betInfo.pairResult, // raw log
        };
        results.push(resultInfo);
    });
    return results;
  }

  static async transformResultByPrivateTable3966(gameResult, rawMsg) {
    const {
      logInfo: { result, payload },
      playSessionId,
      timeUTC,
      service,
      internal,
    } = gameResult;

    const promiseLogs = (result.playerLogs || []).map(async (playerLog) => {
      const {
        playerId,
        displayName,
        pairResults,
        playerMoney: { tax, winJackpotMoney },
      } = playerLog;

      let totalBet = 0;
      let totalWin = 0;
      let totalJpWinIds = [];
      let totalJpWinGateIds = [];
      const jackpotWinDetails = [];
      let totalJpWinAmount = 0;

      // total win jackpot amt
      if (winJackpotMoney && winJackpotMoney.value) {
        totalJpWinAmount = winJackpotMoney.value;
      }
      let userInfo = {
        userId: playerId,
        brandId: playerLog.userBrand || 'unknown',
        type: (playerLog.playerType || 'unknown').toLowerCase(),
        displayName: displayName,
      };
      if (!playerLog.userBrand || playerLog.playerType) {
        userInfo = await userService.getUserById(playerId);
      };

      const betInfo = {
        betGates: [],
      };

      let crossBetInfo = null;
      let dealerInfo = null;

      if (!_.isEmpty(playerLog.betInfos)) {
        for (const bi of playerLog.betInfos) {
          const { betAmount, winAmount } =  this.transformAmountBetWinByGameCard(bi.moneyBet, bi.moneyWin);
          totalBet = addNumberWithDecimal(totalBet, betAmount);
          totalWin = addNumberWithDecimal(totalWin, winAmount);
          betInfo.betGates.push({
            gateId: bi.handId,
            betAmount: bi.moneyBet,
            winAmount: bi.moneyWin,
            details: bi
          });
        }
      }

      if (!_.isEmpty(playerLog.dealerInfos)) {
        // init dealer
        dealerInfo = {
          betGates: [],
          users: [
            {
              userId: 'dealer',
              displayName: 'DEALER',
              userType: 'DEALER',
              cards:
                pairResults[0] && pairResults[0].playerResult.cards
                  ? pairResults[0].playerResult.cards
                  : [],
            },
          ],
        };

        for (const bi of playerLog.dealerInfos) {
          const { betAmount, winAmount } =  this.transformAmountBetWinByGameCard(bi.moneyBet, bi.moneyWin);
          totalBet = addNumberWithDecimal(totalBet, betAmount);
          totalWin = addNumberWithDecimal(totalWin, winAmount);
          dealerInfo.betGates.push({
            gateId: bi.gate,
            betAmount: bi.moneyBet,
            winAmount: bi.moneyWin,
            userId: 'dealer',
          });
        }
      }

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
          const { betAmount, winAmount } =  this.transformAmountBetWinByGameCard(bi.moneyBet, bi.moneyWin);
          totalBet = addNumberWithDecimal(totalBet, betAmount);
          totalWin = addNumberWithDecimal(totalWin, winAmount);
          crossBetInfo.betGates.push({
            gateId: bi.gate,
            betAmount: bi.moneyBet,
            winAmount: bi.moneyWin,
            userId: crossUser.playerId,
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
      const tableType = this.buildTableType(gameResult);
      const resultInfo = this.collectResultByPrivateTable3966(playerLog);

      totalWin = addNumberWithDecimal(totalWin, totalJpWinAmount);
      const winloss = minusNumberWithDecimal(totalWin, totalBet);
      const sessionStatus = this.buildSessionStatus({ totalWin, totalBet });

      return new CardResultModel({
        rawMsg,
        msg: {
          tableId: payload.id,
          tableType: tableType,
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
          result: resultInfo,
          betInfo,
          dealerInfo,
          crossBetInfo,
          isSkipped: CardResultModel.ignoreResult(userInfo),
          tax: 0,
          isHost: false,
        },
        transformVersion: '1.0',
      });
    });

    return Promise.all(promiseLogs);
  }

  static collectResultByPrivateTable3966(playerLog) {
    const results = [];
    (playerLog.betInfos || []).forEach(betInfo=> {
        const resultInfo = {
            playerResult : betInfo.pairResult && betInfo.pairResult.playerResult,
            competitorResult: betInfo.pairResult && betInfo.pairResult.dealerResult,
            status: betInfo.pairResult && betInfo.pairResult.status,
            result: this.buildSessionStatus(playerLog),
            competitorInfo: {
                userId: 'dealer',
                userDisplayName: 'DEALER',
            },
            pairResultsRaw : betInfo.pairResult, // raw log
        };
        results.push(resultInfo);
    });
    return results;
  }
  
  static buildTableType(gameResult, payload) {
    let tableType = null;
    // new update build table type from payload
    // old update build table type from gameResult.logInfo.result.tableType
    if (!_.isEmpty(payload)) {
        tableType = payload.tableType;
    } else {
        tableType = gameResult.logInfo.result && gameResult.logInfo.result.tableType;
      if (gameResult.internal === '3966') {
        if (!gameResult.logInfo.result.tableType) {
          tableType = TABLE_TYPE.COMMON;
        }
        if (gameResult.logInfo.result.tableType && gameResult.logInfo.result.tableType === 1) {
          tableType = TABLE_TYPE.PRIVATE;
        }
      }
    }
    return tableType;
  }
  static buildTableCategory(gameResult) {
    const tableCategory = TABLE_CATEGORY.COMMON;
    if (gameResult.internal === '3966' && gameResult.logInfo.result.tableType && gameResult.logInfo.result.tableType === 1) {
      tableType = TABLE_CATEGORY.PRIVATE;
    }
    return tableCategory;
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

module.exports = CardResultModel;
