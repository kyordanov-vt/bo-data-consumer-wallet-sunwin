const logger = require('../../../../lib/logger');
const telegram = require('../../../../lib/telegram');
const userService = require('../../../user-service');
const FishResultModel = require('./fish-result.model');
const config = require('../../../../config');

class FishGhostShipSessionModel {
    constructor(data) {
        Object.assign(this, data);
        this._isValid = true;
    }

    static FORMAT_VERSION = 1

    static async build(gameresult, rawMsg) {
        try {
          if (gameresult.category !== 'fish') { //ignore category is not fish
            return new FishGhostShipSessionModel({ _isSkipped: true });
          }
          gameresult = gameresult || {};
          gameresult.logInfo = gameresult.logInfo || {};
          
          const formatVersion = [ gameresult.logInfo.schemaVersion || 0, FishGhostShipSessionModel.FORMAT_VERSION ].join('-');
          const serviceId = gameresult.internal || '';
          const deskId = gameresult.logInfo.deskId || '';
          const tableType = FishResultModel.FISH_TABLE_TYPE_MAPPING[gameresult.logInfo.gameKindId] || 'unknown';
          const timestamp = gameresult.timeUTC;
          // 
          const fishId = gameresult.logInfo.fishKind;
          const ghostShipId = gameresult.logInfo.fishId;
          const factor = gameresult.logInfo.factor;

          const fishStatus = gameresult.logInfo.status;
          const version = gameresult.logInfo.logVersion;
          const rtp = gameresult.logInfo.rtp;

          let sessionType;
          let level = 1;
          if (gameresult.requestType === 'GhostShipSessionExpiry') {
            sessionType = FishGhostShipSessionModel.SESSION_TYPE.EXPIRY;
            level = gameresult.logInfo.stateLevel || level;
          }
          if (gameresult.requestType === 'GhostShipSessionExpiry' && gameresult.action === 'TerminateGhostShipSessionManually') {
            sessionType = FishGhostShipSessionModel.SESSION_TYPE.MANUAL_KILL;
            level = gameresult.logInfo.stateLevel || level;
          }
          if (gameresult.requestType === 'GhostShipInheritance') {
            sessionType = FishGhostShipSessionModel.SESSION_TYPE.INHERITANCE;
            level = gameresult.logInfo.stateLevel || level;
          }
          if (gameresult.requestType === 'GhostShipSessionEnd') {
            sessionType = FishGhostShipSessionModel.SESSION_TYPE.END;
            level = gameresult.logInfo.end && gameresult.logInfo.end.stateLevel || level;
          }
          if (gameresult.requestType === 'GhostShipSessionEnd' && (gameresult.logInfo.end && gameresult.logInfo.end.isWin || fishStatus === FishGhostShipSessionModel.FISH_STATUS.DEAD)) {
            sessionType = FishGhostShipSessionModel.SESSION_TYPE.DEAD;
            level = gameresult.logInfo.end && gameresult.logInfo.end.stateLevel || level;
          }
          if (gameresult.requestType === 'IdleGhostShipSession') {
            sessionType = FishGhostShipSessionModel.SESSION_TYPE.IDLE;
            level = gameresult.logInfo.stateLevel || level;
          }
          if (gameresult.requestType === 'ActiveGhostShipSession') {
            sessionType = FishGhostShipSessionModel.SESSION_TYPE.ACTIVE;
            level = gameresult.logInfo.stateLevel || level;
          }
          if(gameresult.requestType === 'GhostShipAmountUpdated' && gameresult.action === 'UpdateGhostShipAmountManually') {
            sessionType = FishGhostShipSessionModel.SESSION_TYPE.MANUAL_UPDATE;
            level = gameresult.logInfo.stateLevel || level;
          }
          if(gameresult.requestType === 'GhostShipAmountUpdated' && gameresult.action === 'UpdateGhostShipAmountFromConfig') {
            sessionType = FishGhostShipSessionModel.SESSION_TYPE.CONFIG_UPDATE;
            level = gameresult.logInfo.stateLevel || level;
          }

          // jpInfo
          const jpInfo = {
            initTime: gameresult.logInfo.initTime,
            maxAmount: gameresult.logInfo.maxJackpotAmount,
            originAmount: gameresult.logInfo.originJackpotAmount,
            originRTP: gameresult.logInfo.originJackpotRTP,

            startAmount: gameresult.logInfo.jackpotAmount || (gameresult.logInfo.init && gameresult.logInfo.init.jackpotAmount) || gameresult.logInfo.jackpotAmountBefore || 0,
            reveivedAmount: gameresult.logInfo.init && (gameresult.logInfo.init.jackpotAmount - gameresult.logInfo.originJackpotAmount) || 0,
            endAmount: gameresult.logInfo.jackpotAmount || (gameresult.logInfo.end && gameresult.logInfo.end.jackpotAmount) || gameresult.logInfo.jackpotAmountAfter || 0,
          };
          if (sessionType === FishGhostShipSessionModel.SESSION_TYPE.INHERITANCE) {
            const totalReceivedAmount = (gameresult.logInfo.from || []).reduce((result, fishInfo) => {
              result += fishInfo.amount;
              return result; 
            }, 0)
            jpInfo.startAmount = gameresult.logInfo.jackpotAmount - totalReceivedAmount;
          }
          let updater;
          if(
            sessionType === FishGhostShipSessionModel.SESSION_TYPE.MANUAL_KILL ||
            sessionType === FishGhostShipSessionModel.SESSION_TYPE.MANUAL_UPDATE
          ) {
            updater = {
              userId: gameresult.logInfo.user.userId,
              userType: gameresult.logInfo.user.userType,
            }
          }

          let wonUsersByUserId;
          let totalUserBet = 0;
          let totalWin = 0;
          let totalHistoryBet = 0;
          let userBets;
          const startedAt = (gameresult.logInfo.init && gameresult.logInfo.init.buildTick) || timestamp;
          const endedAt = (gameresult.logInfo.end && gameresult.logInfo.end.buildTick) || timestamp;
          const durationTime = startedAt && endedAt && (endedAt - startedAt) || null;

          if(gameresult.logInfo.end) {

            wonUsersByUserId = (gameresult.logInfo.end.wonUsers || []).reduce((result, currentWonUser) => {
              totalWin += currentWonUser && currentWonUser.winAmount || 0;
              result[currentWonUser.userId] = currentWonUser;
              return result;
            }, {});

            const userBetsPromises = (gameresult.logInfo.end.betUsers || []).map(async (betUser) => {
              const userInfo = await userService.getUserById(betUser.userId);
              const wonUser = wonUsersByUserId[betUser.userId];
              totalUserBet += betUser.betAmount || 0;
              totalHistoryBet += betUser.historyBetAmount || 0;
              return {
                userId: betUser.userId,
                userType: userInfo.type,
                displayName: userInfo.displayName,
                userBrand: userInfo.brandId,
                betAmount: betUser.betAmount,
                historyBetAmount: betUser.historyBetAmount,
                isWinner: wonUser && wonUser.isWinner,
                winAmount: wonUser && wonUser.winAmount || 0,
                directWinAmt: wonUser && wonUser.directWinAmt || 0,
                directWinPercent: wonUser && wonUser.directWinPercent || 0,
                partnerWinAmt: wonUser && wonUser.partnerWinAmt || 0,
                partnerWinPercent: wonUser && wonUser.partnerWinPercent || 0
              }
            });
            userBets = await Promise.all(userBetsPromises);
          }

          let totalInheritReceivedAmount = 0;
          const distributors = (gameresult.logInfo.from || []).map((fromFishData) => {
            totalInheritReceivedAmount += fromFishData.amount
            return {
              type: fromFishData.type,
              deskId: fromFishData.deskId,
              ghostShipId: fromFishData.fishId,
              amount: fromFishData.amount,
            }
          });
          let totalDistributedAmount = 0;
          const receivers = (gameresult.logInfo.to || []).map((toFishData) => {
            totalDistributedAmount += toFishData.amount;
            return {
              type: toFishData.type || 'server', // GhostShipSessionExpiry -> distribute to 'server'
              ghostShipId: toFishData.fishId,
              deskId: toFishData.deskId,
              fundId: toFishData.fundId,
              amount: toFishData.amount,
            }
          });
          
          return new FishGhostShipSessionModel({
            rawMsg,
            msg: {
                serviceId,
                tableType,
                deskId,
                sessionType,
                fishId,
                level,
                ghostShipId,
                jpInfo,
                factor,
                rtp,
                fishStatus,
                userBets,
                totalUserBet,
                totalHistoryBet,
                totalWin,
                totalInheritReceivedAmount,
                totalDistributedAmount,
                distributors,
                receivers,
                startedAt,
                endedAt,
                durationTime,
                timestamp,
                isActive: true,
                updater,
                version,
                formatVersion
            },
            _isSkipped: !['GhostShipSessionExpiry', 'GhostShipSessionEnd', 'GhostShipInheritance', 'IdleGhostShipSession', 'ActiveGhostShipSession', 'GhostShipAmountUpdated'].includes(gameresult.requestType),
            transformVersion  : '1.0',
          });
        } catch (err) {
          logger.logError('FishGhostShipSessionModel.build has error: %s - rawMsg: %j', err.message, rawMsg);
          logger.logDebug('error: %s - rawMsg: %j', err, rawMsg);
          telegram.sendMessage(config.TELEGRAM_USER_ID, `FishGhostShipSessionModel.build has error: ${err.message} - rawMsg: ${JSON.stringify(rawMsg)}`);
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
  EXPIRY: 'session-expiry',
  END: 'session-end',
  DEAD: 'session-dead',
  INHERITANCE: 'session-inheritance',
  IDLE: 'session-idle',
  ACTIVE: 'session-active',
  CONFIG_UPDATE: 'session-config-update',
  MANUAL_KILL: 'session-manual-kill',
  MANUAL_UPDATE: 'session-manual-update',
}

FishGhostShipSessionModel.FISH_STATUS = {
  EXPIRED: 'expired',
  DEAD: 'dead',
  RUNNING: 'running',
  IDLE: 'idle',
}

module.exports = FishGhostShipSessionModel