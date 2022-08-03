const _ = require('lodash');
const userService = require('../../../../user-service');

const logger = require('../../../../../lib/logger');
const telegram = require('../../../../../lib/telegram');
const config = require('../../../../../config');

class RngResultModel {
  constructor(data) {
    Object.assign(this, data);
  }

  static async build(gameresult, rawMsg) {
    try {
      if (gameresult.service === 'ktrng_7993') {
        return []; // skip co up wrong data at that time.
      }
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

        // #totalWinAmount
        if (serviceId === '3974') { // Baccarat 88 missing plus jackpotWinAmount in totalWin
          totalWinAmount += totalJpWinAmount;
        }

        const totalWinloss = totalWinAmount - totalBetAmount + totalRefundAmount;
        const totalNormalWinAmount = totalWinAmount - totalJpWinAmount;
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
        let meta = {};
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
            if(serviceId === '3998'){
              bonus.amount = bi.moneyWinEvent;
              bonus.type = playerLog.eventRate;
            }
            let extraData = {};
            if (bi.exDa) {
              extraData = bi.exDa;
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
              feServiceId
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
    
        /* metadata */
        if (serviceId === '5998') { // baucua
          metadata = {
            beginSeqJp : playerLog.beginSeqJp,
            endSeqJp   : playerLog.endSeqJp,
            jpTn       : gameresult.logInfo.result.jpTn,
          };
        } else if(serviceId === '3993') { // hilo
          const {firstCard, lastCard} = gameresult.logInfo.result.gameResultObj;
          sessionRefId = playerLog.ticketId ? playerLog.ticketId : "";

          metadata = {
            rate: playerLog.betInfos && playerLog.betInfos.length > 0 ? playerLog.betInfos[0].rate : 0,
            firstCardId: !_.isEmpty(firstCard) ? firstCard.id : '',
            lastCardId: !_.isEmpty(lastCard) ? lastCard.id : '',
            racingPoint: playerLog.racingPoint,
            stackAmount: playerLog.stackAmount
          };
    
          meta = {
            [serviceId] : {
              isBetting : playerLog.isBetting,
              isClosed : playerLog.isClosed,
              status : playerLog.status,
              ticketId : playerLog.ticketId,
              betLevelAmount : playerLog.betLevelAmount,
              jackpotSessionId : playerLog.jackpotSessionId
            }
          }
        } else if (serviceId === '3999') { // LLQP
          metadata = {
            payoutDynamic: gameresult.logInfo.result.payoutDynamic
          };
        } else if (serviceId === '3988'){ //Stud Porker
          metadata = {
            playerResult: playerLog.currentResult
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
          meta,
          sessionRefId,
          stepBets        : playerLog.stepBets,
          feServiceId,
          walletOption
        });
      }
    
      let sessionResult = {};
    
      if (gameresult.logInfo.result.gameResultObj) {
        sessionResult = gameresult.logInfo.result.gameResultObj;
      } else {
        if (serviceId === '5998') { // baucua
          if (_.isArray(gameresult.logInfo.result.history.symbolList)) {
            sessionResult.facesList = gameresult.logInfo.result.history.symbolList.map(symbol => symbol.code);
          }
    
          sessionResult.facesList = sessionResult.facesList || [];
        } else if (serviceId === '3999') { // llqp
          sessionResult.mainGates = gameresult.logInfo.result.history.mainGates;
        } else if (serviceId === '3997') { // baccarat
          const crBanker = gameresult.logInfo.result.crBanker;
          const crPlayer = gameresult.logInfo.result.crPlayer;
    
          sessionResult.bCodes = crBanker
                                  .substring(crBanker.indexOf('[') + 1, crBanker.indexOf(']'))
                                  .replace(/\s/g, '')
                                  .split(',');
          sessionResult.bIds = sessionResult.bCodes.map(code => CARD_CODE_ID_MAP[code]);
          sessionResult.bScore = gameresult.logInfo.result.history.bankerScore;
          sessionResult.pCodes = crPlayer
                                  .substring(crPlayer.indexOf('[') + 1, crPlayer.indexOf(']'))
                                  .replace(/\s/g, '')
                                  .split(',');
          sessionResult.pIds = sessionResult.pCodes.map(code => CARD_CODE_ID_MAP[code]);
          sessionResult.pScore = gameresult.logInfo.result.history.playerScore;
        } else if (serviceId === '3998' || serviceId === '3996') { // sicbo, sicbo phoenix
          if (_.isArray(gameresult.logInfo.result.gameResult)) {
            sessionResult.facesList = gameresult.logInfo.result.gameResult.map(symbo => symbo.code);
          }
    
          sessionResult.facesList = sessionResult.facesList || [];
          sessionResult.resultType = gameresult.logInfo.result.history.resultType;
          sessionResult.score = gameresult.logInfo.result.history.score;
        } else {
          /* do nothing */
        }
      }
    
      return users.map( (user) => {
        return new RngResultModel({
          rawMsg,
          msg : {
            ...user,
            serviceCategory   : gameresult.service,
            serviceId,
            sessionId         : gameresult.playSessionId,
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