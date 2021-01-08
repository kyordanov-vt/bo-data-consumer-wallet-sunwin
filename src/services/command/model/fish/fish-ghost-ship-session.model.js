const logger = require('../../../../lib/logger');
const telegram = require('../../../../lib/telegram');
const userService = require('../../../user-service');

class FishGhostShipSessionModel {
    constructor(data) {
        Object.assign(this, data);
        this._isValid = true;
    }

    static async build(gameresult, rawMsg) {
        try {
          if (gameresult.category !== 'fish') { //ignore category is not fish
            return new FishGhostShipSessionModel({ _isSkipped: true });
          }
          gameresult = gameresult || {};
          gameresult.logInfo = gameresult.logInfo || {};
          
          const serviceId = gameresult.internal || '';
          const timestamp = gameresult.timeUTC;
          // 
          const fishId = gameresult.logInfo.fishKind;
          const ghostShipId = gameresult.logInfo.fishId;
          const factor = gameresult.logInfo.factor;

          const fishStatus = gameresult.logInfo.end && gameresult.logInfo.end.isWin? 'dead' : 'alive';
          const rtp = gameresult.logInfo.rtp;

          const jpInfo = {
            originAmount: gameresult.logInfo.originJackpotAmount,
            originRTP: gameresult.logInfo.originJackpotRTP,

            startAmount: gameresult.logInfo.jackpotAmount || (gameresult.logInfo.init && gameresult.logInfo.init.jackpotAmount) || 0,
            startRTP: gameresult.logInfo.jackpotRTP || (gameresult.logInfo.init && gameresult.logInfo.init.jackpotRTP) || 0,

            reveivedAmount: gameresult.logInfo.init && (gameresult.logInfo.init.jackpotAmount - gameresult.logInfo.originJackpotAmount) || 0,
            
            endAmount: gameresult.logInfo.jackpotAmount || (gameresult.logInfo.end && gameresult.logInfo.end.jackpotAmount) || 0,
            endRTP: gameresult.logInfo.jackpotRTP || (gameresult.logInfo.end && gameresult.logInfo.end.jackpotRTP) || 0,
          };

          let wonUsersByUserId;
          let totalUserBet = 0;
          let totalWin = 0;
          let totalHistoryBet = 0;
          let userBets;
          const startedAt = gameresult.logInfo.init && gameresult.logInfo.init.buildTick;
          const expiredAt = gameresult.logInfo.end && gameresult.logInfo.end.buildTick;
          const expiredTime = startedAt && expiredAt && (expiredAt - startedAt) || null;
          if(gameresult.logInfo.end) {

            wonUsersByUserId = (gameresult.logInfo.end.wonUsers || []).reduce((result, currentWonUser) => {
              result[currentWonUser.userId] = currentWonUser;
              return result;
            }, {});

            const userBetsPromises = (gameresult.logInfo.end.betUsers || []).map(async (betUser) => {
              const userInfo = await userService.getUserById(betUser.userId);
              const wonUser = wonUsersByUserId[betUser.userId];
              totalUserBet += betUser.betAmount || 0;
              totalWin += wonUser && wonUser.winAmount || 0;
              totalHistoryBet += betUser.historyBetAmount || 0;
              return {
                userId: betUser.userId,
                userType: userInfo.type,
                displayName: userInfo.displayName,
                userBrand: userInfo.brandId,
                betAmount: betUser.betAmount,
                historyBetAmount: betUser.historyBetAmount,
                isWinner: wonUser && wonUser.isWinner || 0,
                winAmount: wonUser && wonUser.winAmount || 0
              }
            });
            userBets = await Promise.all(userBetsPromises);
          }

          let totalReceivedAmount = 0;
          const distributors = (gameresult.logInfo.from || []).map((fromFishData) => {
            totalReceivedAmount += fromFishData.amount
            return {
              type: fromFishData.type,
              ghostShipId: fromFishData.fishId,
              amount: fromFishData.amount,
            }
          });
          let totalDistributedAmount = 0;
          const receivers = (gameresult.logInfo.to || []).map((toFishData) => {
            totalDistributedAmount += toFishData.amount;
            return {
              type: toFishData.type || 'server', // GhostShipSessionTermination -> distribute to 'server'
              ghostShipId: toFishData.fishId,
              amount: toFishData.amount,
            }
          });

          let sessionType;
          if (gameresult.requestType === 'GhostShipSessionTermination') {
            sessionType = FishGhostShipSessionModel.SESSION_TYPE.TERMINATION;
          }
          if (gameresult.requestType === 'GhostShipInheritance') {
            sessionType = FishGhostShipSessionModel.SESSION_TYPE.INHERITANCE;
          }
          if (gameresult.requestType === 'GhostShipSessionEnd') {
            sessionType = FishGhostShipSessionModel.SESSION_TYPE.END;
          }
          
          return new FishGhostShipSessionModel({
            rawMsg,
            msg: {
                serviceId,
                sessionType,
                fishId,
                ghostShipId,
                jpInfo,
                factor,
                rtp,
                fishStatus,
                userBets,
                totalUserBet,
                totalHistoryBet,
                totalWin,
                totalReceivedAmount,
                totalDistributedAmount,
                distributors,
                receivers,
                startedAt,
                expiredAt,
                expiredTime,
                timestamp,
            },
            _isSkipped: !['GhostShipSessionTermination', 'GhostShipSessionEnd', 'GhostShipInheritance'].includes(gameresult.requestType),
            transformVersion  : '1.0',
          });
        } catch (err) {
          logger.logError('FishGhostShipSessionModel.build has error: %s - rawMsg: %j', err.message, rawMsg);
          logger.logDebug('error: %s - rawMsg: %j', err, rawMsg);
          telegram.sendMessage(`FishGhostShipSessionModel.build has error: ${err.message} - rawMsg: ${JSON.stringify(rawMsg)}`);
          const fishGhostShip = new FishGhostShipSessionModel({ _isValid: false });
          return fishGhostShip;
        }
    }

    isSkipped() {
        return this._isSkipped;
    }

    isValid() {
        return this._isValid;
    }
}

FishGhostShipSessionModel.SESSION_TYPE = {
  TERMINATION: 'session-termination',
  END: 'session-end',
  INHERITANCE: 'session-inheritance'
}


module.exports = FishGhostShipSessionModel