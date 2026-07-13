const _ = require('lodash');
const userService = require('../../../../user-service');
const { minusNumberWithDecimal, addNumberWithDecimal } = require('../../../../../lib/utils');
const logger = require('../../../../../lib/logger');
const telegram = require('../../../../../lib/telegram');
const config = require('../../../../../config');
const { isEmpty } = require('lodash');

class RngSessionModel {
    constructor(data) {
      Object.assign(this, data);
      this._isValid = true;
    }

    static async build(gameLog, rawMsg) {
      try {
        gameLog = gameLog || {};
        gameLog.logInfo = gameLog.logInfo || {};
        gameLog.logInfo.result = gameLog.logInfo.result || {};
        gameLog.logInfo.result.history = gameLog.logInfo.result.history || {};
      
        const serviceId = gameLog.internal;
        let gameResult = {};
        let users = [];
        let aggregations = {
          totalUsers: 0,
          totalBots: 0,
          totalUserBetAmount: 0,
          totalUserWinAmount: 0,
          totalUserWinlossAmount: 0,
          totalBotBetAmount: 0,
          totalBotWinAmount: 0,
          totalBotWinlossAmount: 0,
          gateMap: {}
        };
        let gateStatusResult = [];
        let groupGateLogs = [];

        if (serviceId === '5998') { // skip BC at that time.
          const rngSession = new RngSessionModel({});
          rngSession.setValid(false);
          return rngSession;
        }

        if(serviceId === '3984') {
          if(!isEmpty(gameLog.logInfo.result.groupGateLogs)) {
            groupGateLogs = gameLog.logInfo.result.groupGateLogs.map((groupGate) => ({
              groupId: groupGate.groupId,
              totalBet: groupGate.totalBet,
              level: groupGate.level
            }));
          }
        }
      
        /* build result */
        if (gameLog.logInfo.result.gameResultObj) {
          gameResult = gameLog.logInfo.result.gameResultObj;
        } else {
          if (serviceId === '5998') { // baucua
            if (_.isArray(gameLog.logInfo.result.history.symbolList)) {
              gameResult.facesList = gameLog.logInfo.result.history.symbolList.map(symbol => symbol.code);
            }
      
            gameResult.facesList = gameResult.facesList || [];
          } else if (serviceId === '3999') { // llqp
            gameResult.mainGates = gameLog.logInfo.result.history.mainGates;
          } else if (serviceId === '3997') { // baccarat
            const crBanker = gameLog.logInfo.result.crBanker;
            const crPlayer = gameLog.logInfo.result.crPlayer;
      
            gameResult.bCodes = crBanker
                                    .substring(crBanker.indexOf('[') + 1, crBanker.indexOf(']'))
                                    .replace(/\s/g, '')
                                    .split(',');
            gameResult.bIds = gameResult.bCodes.map(code => CARD_CODE_ID_MAP[code]);
            gameResult.bScore = gameLog.logInfo.result.history.bankerScore;
            gameResult.pCodes = crPlayer
                                    .substring(crPlayer.indexOf('[') + 1, crPlayer.indexOf(']'))
                                    .replace(/\s/g, '')
                                    .split(',');
            gameResult.pIds = gameResult.pCodes.map(code => CARD_CODE_ID_MAP[code]);
            gameResult.pScore = gameLog.logInfo.result.history.playerScore;
          } else if (serviceId === '3998' || serviceId === '3932' || serviceId === '3923' || serviceId === '3996') { // sicbo, sicbo phoenix
            if (_.isArray(gameLog.logInfo.result.gameResult)) {
              sessionResult.facesList = gameLog.logInfo.result.gameResult.map(symbo => symbo.code);
            }
      
            gameResult.facesList = gameResult.facesList || [];
            gameResult.resultType = gameLog.logInfo.result.history.resultType;
            gameResult.score = gameLog.logInfo.result.history.score;
          } else {
            /* do nothing */
          }
        }
      
        /* build users */
        for (const playerLog of gameLog.logInfo.result.playerLogs) {
          const userId = playerLog.playerId;
          // const userInfo = await userService.populateBasicUser({ userId });
          const userInfo = {}; // session log was not care player info detail.

          let betGateMap = {};
          let totalBetAmount = 0;
          let totalWinAmount = 0;
      
          if (playerLog.betInfos && playerLog.betInfos.length > 0) {
            for (const bi of playerLog.betInfos) {
              totalBetAmount = addNumberWithDecimal(totalBetAmount,  bi.moneyBet);
              totalWinAmount = addNumberWithDecimal(totalWinAmount, bi.moneyWin);
      
              betGateMap[bi.gate] = {
                betAmount: bi.moneyBet,
                winAmount: bi.moneyWin,
              };
            }
          }
      
          users.push({
            userId,
            displayName         : playerLog.displayName,
            userType            : (playerLog.playerType || 'USER').toLowerCase(),
            userBrand           : '',
            betStartTime        : playerLog.betStartTime,
            betEndTime          : playerLog.betEndTime,
            betGateMap,
            totalBetAmount,
            totalWinAmount,
            totalWinlossAmount  : totalWinAmount - totalBetAmount,
          });
        }

        gameLog.logInfo.result.gateLogs = gameLog.logInfo.result.gateLogs || [];
      
        gameLog.logInfo.result.gateLogs.forEach( ({ gateId, multiple,  status }) => {
          aggregations.gateMap[gateId] = {
            totalUsers: 0,
            totalBots: 0,
            totalUserBetAmount: 0,
            totalUserWinAmount: 0,
            totalUserWinlossAmount: 0,
            totalBotBetAmount: 0,
            totalBotWinAmount: 0,
            totalBotWinlossAmount: 0,
            status
          }
       
          const gateInfo = {
            gateId,
            status,
          }
          const gateSubType = this.getGateSubType(gateId, multiple, serviceId, gameLog);
          if (gateSubType) {
            gateInfo.type = gateSubType;
          }
          gateStatusResult.push(gateInfo);
        });
        
      
        /* build aggregations */
        for (const user of users) {
          const isUser = user.userType !== 'bot';
          const isBot = user.userType === 'bot';
          const nbOfUsers =  isUser ? 1 : 0;
          const nbOfBots = isBot ? 1 : 0;
      
          aggregations.totalUsers += nbOfUsers;
          aggregations.totalBots += nbOfBots;
          aggregations.totalUserBetAmount += isUser ? user.totalBetAmount : 0;
          aggregations.totalUserWinAmount += isUser ? user.totalWinAmount : 0;
          aggregations.totalUserWinlossAmount += isUser ? user.totalWinlossAmount : 0;
          aggregations.totalBotBetAmount += isBot ? user.totalBetAmount : 0;
          aggregations.totalBotWinAmount += isBot ? user.totalWinAmount : 0;
          aggregations.totalBotWinlossAmount += isBot ? user.totalWinlossAmount : 0;
      
          for (const gateId in user.betGateMap) {
            const betAmount = user.betGateMap[gateId].betAmount;
            const winAmount = user.betGateMap[gateId].winAmount;
            const winlossAmount = minusNumberWithDecimal(winAmount, betAmount);
      
            aggregations.gateMap[gateId].totalUsers = addNumberWithDecimal(aggregations.gateMap[gateId].totalUsers, nbOfUsers);
            aggregations.gateMap[gateId].totalBots = addNumberWithDecimal(aggregations.gateMap[gateId].totalBots, nbOfBots);
            aggregations.gateMap[gateId].totalUserBetAmount = addNumberWithDecimal(aggregations.gateMap[gateId].totalUserBetAmount, isUser ? betAmount : 0);
            aggregations.gateMap[gateId].totalUserWinAmount = addNumberWithDecimal(aggregations.gateMap[gateId].totalUserWinAmount, isUser ? winAmount : 0);
            aggregations.gateMap[gateId].totalUserWinlossAmount = addNumberWithDecimal(aggregations.gateMap[gateId].totalUserWinlossAmount, isUser ? winlossAmount : 0);
            aggregations.gateMap[gateId].totalBotBetAmount = addNumberWithDecimal(aggregations.gateMap[gateId].totalBotBetAmount, isBot ? betAmount : 0);
            aggregations.gateMap[gateId].totalBotWinAmount = addNumberWithDecimal(aggregations.gateMap[gateId].totalBotWinAmount, isBot ? winAmount : 0);
            aggregations.gateMap[gateId].totalBotWinlossAmount = addNumberWithDecimal(aggregations.gateMap[gateId].totalBotWinlossAmount, isBot ? winlossAmount : 0);
          }
        }
        const tableType = (gameLog.logInfo.payload && gameLog.logInfo.payload.tableType) ||  (gameLog.logInfo.result.metaData && gameLog.logInfo.result.metaData.tableIndex);
        return new RngSessionModel({
          rawMsg,
          msg : {
            exServiceId       : gameLog.service,
            serviceId,
            sessionId         : gameLog.playSessionId,
            startTime         : gameLog.logInfo.result.startTime,
            endTime           : gameLog.logInfo.result.endTime,
            gameNum           : gameLog.logInfo.result.gameNum,
            tableId           : gameLog.logInfo.payload.tableId,
            tableType         : tableType || 'unknown',
            gameResult,
            aggregations,
            gateStatusResult,
            groupGateLogs,
            jackpotAmountInfo: gameLog.logInfo.result.jackpotAmountInfo || [],
          },
          transformVersion  : '1.0',
        });
      } catch (err) {
        logger.logError('RngResultModel.build has error: %s - rawMsg: %j', err.message, rawMsg);
        logger.logDebug('error: %s - rawMsg: %j', err, rawMsg);
        telegram.sendMessage(config.TELEGRAM_USER_ID, `RngResultModel.build has error: ${err.message} - rawMsg: ${JSON.stringify(rawMsg)}`);
        const rngSession = new RngSessionModel({});
        rngSession.setValid(false);
        return rngSession;
      }
    }

    static getGateSubType(gateId, multiple, serviceId, gameLog) {
      let gateSubType = null;
      switch (serviceId) {
        case '3979':
          if (gameLog.logInfo.result.gameResultObj && gameLog.logInfo.result.gameResultObj.bonusResults) {
            const listReward = gameLog.logInfo.result.gameResultObj.bonusResults;
            const currentGateReward = listReward.find((gateReward) => {
              return gateReward.gate === gateId;
            });
            if (currentGateReward) {
              gateSubType = {
                subType1: currentGateReward.multiple
              }
            }
          }
          break;
        case '3996':
          if (gameLog.logInfo.result.jackpotInfo) {
            const listReward = gameLog.logInfo.result.jackpotInfo;
            const currentGateReward = listReward.find((gateReward) => {
              return gateReward.gateType == gateId;
            });
            if (currentGateReward) {
              gateSubType = {
                subType1: 'jackpot'
              }
            }
          }
          break;
        case '3975':
            if (multiple) {
              gateSubType = {
                subType1: multiple
              }
            }
          break;

        case '3969':
          if (gameLog.logInfo.result.history && gameLog.logInfo.result.history.lastGateBonus) {
            if(gateId === gameLog.logInfo.result.history.lastGateBonus.gate){
              gateSubType = {
                subType1: gameLog.logInfo.result.history.lastGateBonus.xBonus
              }
            }
          }
          break;
        default:
      }

      return gateSubType;
    }

    setValid(isValid) {
      this._isValid = isValid;
    }

    isValid() {
      return this._isValid;
    }

    isSkipped() {
      return this.msg.isSkipped;
    }
}

module.exports = RngSessionModel