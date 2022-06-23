const logger = require('../../../../lib/logger');
const telegram = require('../../../../lib/telegram');
const config = require('../../../../config');
const _ = require('lodash');
const { FISH_TABLE_TYPE_MAPPING } = require('./fish-result.model');

const ITEM_TYPE_BONUS = [1, 2];
const ITEM_TYPE_COINT = [1, 0];
class FishEvent1998AutumnLanter22Model {
  rawMsg;
  msg;
  _isSkipped;
  transformVersion;
  constructor(data) {
    Object.assign(this, data);
    this._isValid = true;
  }
  static buildWinAmount (lanternInfo) {
    try {
        let winAmount = 0;
        if (ITEM_TYPE_COINT.includes(lanternInfo.itemKind)) {
          winAmount = lanternInfo.count * lanternInfo.payout;
        }
        return winAmount;
    } catch (error) {
        logger.logErrorObj('Fish1996EventHistoryModel.buildWinAmount Validation Error %s %j: ', err, err);
        logger.logDebug('Fish1996EventHistoryModel.buildWinAmount error: %s - rawMsg: %j', err, rawMsg);
    }
  } 

  static buildWithSkillExpireLog(gameResult, rawMsg) {
    try {
      gameResult = this.verifyParams(gameResult);
      const lanternInfoModel = new FishEvent1998AutumnLanter22Model({
        msg: {
          eventId: gameResult.logInfo.result.eventId || '1998-event-lantern-trung-thu-2022', 
          sessionId: gameResult.playSessionId,
          timestamp: gameResult.timeUTC,
          serviceId: gameResult.internal,
          userId: gameResult.userId,
          tableType: FISH_TABLE_TYPE_MAPPING[gameResult.logInfo.result.gameServerKind] || FISH_TABLE_TYPE_MAPPING['UNKNOWN'],
          type: {
            subType1: gameResult.logInfo.result.lanternId, // is larternId or kindId  for larternId(uuid) update winAmnt if gif is skill
            subType2: gameResult.type,
            subType3: gameResult.logInfo.result.eventId,
          }, 
          winAmt: gameResult.logInfo.result.winAmount || 0,
          metaData: gameResult.listItem,
        },
        rawMsg,
      });
      return [lanternInfoModel];
    } catch (error) {
      logger.logError(
        'FishEvent1998AutumnLanter22Model.buildWithSkillLog has error: %s - rawMsg: %j',
        err.message,
        gameResult
      );
      logger.logDebug('error: %s - rawMsg: %j', err, rawMsg);
      telegram.sendMessage(
        config.TELEGRAM_USER_ID,
        `FishEvent1998AutumnLanter22Model.buildWithSkillLog has error: ${err.message} - rawMsg: ${JSON.stringify(
          gameResult
        )}`
      );
      return [];
    }
  }

  static verifyParams(gameResult) {
    gameResult = gameResult || {};
    gameResult.logInfo = gameResult.logInfo || {};
    return gameResult;
  }

  static buildWithSkillLog(gameResult, rawMsg) {
    try {
      gameResult = this.verifyParams(gameResult);
      const lanternInfoModel = new FishEvent1998AutumnLanter22Model({
        msg: {
          eventId: gameResult.logInfo.result.eventId || '1998-event-lantern-trung-thu-2022', 
          sessionId: gameResult.playSessionId,
          timestamp: gameResult.timeUTC,
          serviceId: gameResult.internal,
          userId: gameResult.userId,
          tableType: FISH_TABLE_TYPE_MAPPING[gameResult.logInfo.result.gameServerKind] || FISH_TABLE_TYPE_MAPPING['UNKNOWN'],
          type: {
            subType1: gameResult.logInfo.result.lanternId, // is larternId or kindId  for larternId(uuid) update winAmnt if gif is skill
            subType2: gameResult.type,
            subType3: gameResult.logInfo.result.eventId,
          }, 
          winAmt: gameResult.logInfo.result.winAmount || 0,
          metaData: gameResult.listItem,
        },
        rawMsg,
      });
      return [lanternInfoModel];
    } catch (error) {
      logger.logError(
        'FishEvent1998AutumnLanter22Model.buildWithSkillLog has error: %s - rawMsg: %j',
        err.message,
        gameResult
      );
      logger.logDebug('error: %s - rawMsg: %j', err, rawMsg);
      telegram.sendMessage(
        config.TELEGRAM_USER_ID,
        `FishEvent1998AutumnLanter22Model.buildWithSkillLog has error: ${err.message} - rawMsg: ${JSON.stringify(
          gameResult
        )}`
      );
      return [];
    }
  }

  static buildWithNormalLog(gameResult, rawMsg) {
    try {
      gameResult = this.verifyParams(gameResult);
      const data = [];
      gameResult.listItem.forEach( lanternInfo => {
        let lanternId = lanternInfo.itemKind;
        if (gameResult.isBonus && ITEM_TYPE_BONUS.includes(lanternInfo.itemKind)) {
          lanternId = gameResult.lanternId;
        }
        const winAmt = this.buildWinAmount(lanternInfo);
        const chestInfoModel = new FishEvent1998AutumnLanter22Model({
            msg: {
              eventId: gameResult.eventId || '1996-poseidon-chest-2022', 
              sessionId: gameResult.playSessionId,
              timestamp: gameResult.timeUTC,
              serviceId: gameResult.internal,
              userId: gameResult.userId,
              tableType: gameResult.tableType || '',
              type: {
                subType1: lanternId, // is larternId or kindId  for larternId(uuid) update winAmnt if gif is skill
                subType2: gameResult.type,
                subType3: gameResult.eventId,
              }, 
              winAmt: winAmt || 0,
              metaData: gameResult.listItem,
            },
            rawMsg,
        });
        data.push(chestInfoModel);
      })
      return data;
    } catch (error) {
      logger.logError(
        'FishEvent1998AutumnLanter22Model.buildWithNormalLog has error: %s - rawMsg: %j',
        err.message,
        gameResult
      );
      logger.logDebug('error: %s - rawMsg: %j', err, rawMsg);
      telegram.sendMessage(
        config.TELEGRAM_USER_ID,
        `FishEvent1998AutumnLanter22Model.buildWithNormalLog has error: ${err.message} - rawMsg: ${JSON.stringify(
          gameResult
        )}`
      );
      return [];
    }
  }

  static build(gameResult, rawMsg, skill) {
    try {
      switch (skill) {
        case 'normal': {
          return this.buildWithNormalLog(gameResult, rawMsg);
        }
        case 'skill': {
          return this.buildWithSkillLog(gameResult, rawMsg);
        }
        default: {
          return this.buildWithNormalLog(gameResult, rawMsg);
        }
      }
    } catch (err) {
      logger.logError(
        'FishEvent1998AutumnLanter22Model.build has error: %s - rawMsg: %j',
        err.message,
        gameResult
      );
      logger.logDebug('error: %s - rawMsg: %j', err, rawMsg);
      telegram.sendMessage(
        config.TELEGRAM_USER_ID,
        `FishEvent1998AutumnLanter22Model.build has error: ${err.message} - rawMsg: ${JSON.stringify(
          gameResult
        )}`
      );
      const fishEvent1998AutumnLanter22Model = new FishEvent1998AutumnLanter22Model({});
      fishEvent1998AutumnLanter22Model.setValid(false);
      return fishEvent1998AutumnLanter22Model;
    }
  }

  isSkipped() {
    return false;
  }

  setValid(isValid) {
    this._isValid = isValid;
  }

  isValid() {
    return this._isValid;
  }
}

module.exports = FishEvent1998AutumnLanter22Model;
