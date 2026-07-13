const _ = require('lodash');
const userService = require('../../../../../user-service');

const logger = require('../../../../../../lib/logger');
const telegram = require('../../../../../../lib/telegram');
const config = require('../../../../../../config');
const { minusNumberWithDecimal, addNumberWithDecimal } = require('../../../../../../lib/utils');

class RngResultModel {
  constructor(data) {
    Object.assign(this, data);
  }
  static async build(gameresult, rawMsg) {
    try {
      gameresult = gameresult || {};
      gameresult.logInfo = gameresult.logInfo || {};
      gameresult.logInfo.payload = gameresult.logInfo.payload || {};
      gameresult.logInfo.result = gameresult.logInfo.result || {};
      gameresult.logInfo.result.history = gameresult.logInfo.result.history || {};
    
      const serviceId = gameresult.internal;
      let users = [];
    
      for (const playerLog of gameresult.logInfo.result.playerLogs) {
        const userId = playerLog.playerId;
        const env = playerLog.env || 'unknown';
        const ssid = playerLog.ssid || 'unknown';
        const totalBetAmount = playerLog.totalBet;
        const totalJpWinAmount = playerLog.jackpotWinAmount || 0;
        const totalRefundAmount = playerLog.totalBack || 0;
        let totalWinAmount = playerLog.totalWin;
        const feServiceId = playerLog.feServiceId || gameresult.service;
        const walletOption = playerLog.walletType || 0;

        const totalWinloss =  minusNumberWithDecimal(addNumberWithDecimal(totalWinAmount, totalRefundAmount), totalBetAmount);
        const totalNormalWinAmount = minusNumberWithDecimal(totalWinAmount, totalJpWinAmount);
        let sessionStatus = 'unknown';
        sessionStatus = totalWinloss > 0   ? 'win'  : sessionStatus;
        sessionStatus = totalWinloss < 0   ? 'lose' : sessionStatus;
        sessionStatus = totalWinloss === 0 ? 'draw' : sessionStatus;
    
        let betInfo = {
          betStartTime      : playerLog.betStartTime,
          betEndTime        : playerLog.betEndTime,
          betGates: [],
          betNumbers: []
        };
        let totalJpWinIds = [];
        let totalJpWinGateIds = [];
        const jackpotWinDetails = [];
        let metadata = {};
        let sessionRefId = "";
    
        if (!_.isEmpty(gameresult.logInfo.result.jackpotInfo)) {
          for (const jpInfo of gameresult.logInfo.result.jackpotInfo) {
            if (_.isArray(jpInfo.playerInfos)) {
              const plInfo = jpInfo.playerInfos.find(item => item.playerId === userId);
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
            }  else if (jpInfo.userId && jpInfo.userId === userId) {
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
    
        if (!_.isEmpty(playerLog.betInfos)) {
          for (const bi of playerLog.betInfos) {
            let bonus = {};
            let extraData = {};
            if (bi.exDa) {
              extraData = bi.exDa;
            }

            let betNumbers = [];
            if (extraData.betNumbers) {
                extraData.betNumbers.forEach(numberInfo=> {
                    numberInfo.numbers.forEach(numberBet=> {
                      const numberModelInfo = {
                          fullNumber: numberBet,
                          numberOfUnit: numberBet[numberBet.length-1],
                          tensDigit: numberBet[numberBet.length-2],
                          status: numberInfo.win,
                          numberResult: [],
                      }
                      const numberResult = [];
                      numberInfo.matchedNumbers.forEach(matchedNumber=> {
                        matchedNumber.numbers.forEach(numberResultByMatched=> {
                          const numberBetForCompare =  `${numberBet[numberBet.length-2]}${numberBet[numberBet.length-1]}`;
                          const numberResultByMatchedForCompare = 
                            `${numberResultByMatched[numberResultByMatched.length-2]}${numberResultByMatched[numberResultByMatched.length-1]}`;
                          if (numberResultByMatchedForCompare === numberBetForCompare) {
                            const rank = gameresult.logInfo.result.history.numbersResults.find(num=>num.listOfNumbers.includes(numberResultByMatched)).rank;
                            numberResult.push({
                              rank: rank,
                              fullNumber: numberResultByMatched,
                              twoNumber: numberResultByMatched.slice([numberResultByMatched.length-2], [numberResultByMatched.length-1]),
                              numberOfUnit: numberResultByMatched[numberResultByMatched.length-1],
                              tensDigit: numberResultByMatched[numberResultByMatched.length-2]
                            });
                          }
                        });
                      });
                      numberModelInfo.numberResult = numberResult;
                      betNumbers.push(numberModelInfo);
                  })
                });
            }
            betInfo.betGates.push({
              gateId    : bi.gate,
              groupId : bi.groupId,
              level : bi.level,
              betAmount : bi.moneyBet,
              winAmount : bi.moneyWin,
              refundAmount : bi.moneyBack || 0,
              rate : bi.rate,
              rateCollect : bi.rateCollect || 0,
              scoreCollect: bi.winCollect || 0,
              multiple: bi.multiple || 1,
              bonusRate: bi.bonusRate || bi.rate,
              bonus,
              winDetails: bi.winDetails,
              extraData,
              feServiceId,
              numbers: [],
              betNumbers,
            });
          }
        }

        if (!_.isEmpty(playerLog.betNumber) && !_.isEmpty(playerLog.betNumber.numbers)) {
          for (const betNumber of playerLog.betNumber.numbers) {
            betInfo.betNumbers.push({
              betAmount : betNumber.moneyBet,
              winAmount : betNumber.moneyWin,
              winJPAmount: betNumber.moneyWinJackpot,
              rate: betNumber.rate,
              betNumbers: betNumber.betNumbers,
              matchedNumbers: betNumber.matchedNumbers,
              save: betNumber.save,
              time: betNumber.time
            })
          }
        }
        metadata.jackpotAmountInfo = gameresult.logInfo.result.jackpotAmountInfo || [];
        const userInfo = await userService.populateBasicUser({ userId });
        users.push({
          userId,
          userType          : (playerLog.playerType || userInfo.userType || 'USER').toLowerCase(),
          userBrand         : userInfo.userBrand,
          sessionStatus,
          env,
          ssid,
          betInfo,
          totalBetAmount,
          totalWinAmount,
          totalRefundAmount,
          totalWinloss,
          totalNormalWinAmount,
          totalJpWinAmount,
          totalJpWinIds,
          totalJpWinGateIds,
          jackpotWinDetails,
          metadata,
          sessionRefId,
          feServiceId,
          walletOption
        });
      }
    
      let sessionResult = {};
    
      if (gameresult.logInfo.result.gameResultObj) {
        sessionResult = gameresult.logInfo.result.gameResultObj;
      } 

      

      return users.map( (user) => {
        return new RngResultModel({
          rawMsg,
          msg : {
            ...user,
            serviceCategory   : gameresult.service,
            serviceId,
            sessionId         : gameresult.playSessionId,
            currency          : gameresult.currency || config.DEFAULT_CURRENCY_VND,
            gameNum           : gameresult.logInfo.result.gameNum,
            tableId           : gameresult.logInfo.payload.tableId,
            sessionStartTime  : gameresult.logInfo.result.startTime,
            sessionEndTime    : gameresult.logInfo.result.endTime,
            sessionResult,
            beginJackpotAmount: gameresult.logInfo.result.beginJackpotAmount || 0,
            isSkipped: RngResultModel.ignoreRngResult(user),
          },
          transformVersion  : '1.0',
        })
      })
    } catch (error) {
      logger.logError('RngResultModel.build has error: %s - rawMsg: %j', error.message, rawMsg);
      logger.logDebug('error: %s - rawMsg: %j', error, rawMsg);
      telegram.sendMessage(config.TELEGRAM_USER_ID, `RngResultModel.build has error: ${error.message} - rawMsg: ${JSON.stringify(rawMsg)}`);
      return [];
    }
  }

  isSkipped() {
    return this.msg.isSkipped;
  }
  
  static ignoreRngResult(user) {
    const userType = user.userType ? user.userType.toLowerCase() : '';
    return userType === 'bot';
  }
}

module.exports = RngResultModel
const model = new RngResultModel({}); // for testing purpose only
