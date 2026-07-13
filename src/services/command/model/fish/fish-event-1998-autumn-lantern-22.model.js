const logger = require('../../../../lib/logger');
const telegram = require('../../../../lib/telegram');
const config = require('../../../../config');
const _ = require('lodash');
const { FISH_TABLE_TYPE_MAPPING } = require('./fish-result.model');
const ITEM_TYPE_NORMAL = [0];
const ITEM_TYPE_BONUS = [1,2];
const FISH_1998_EVENT = {
  MID_AUTUMN: {
      LANTERN: {
          EVENT_ID_22: '1998-event-lantern-trung-thu-2022',
          EVENT_ID_23: '1998-event-lantern-trung-thu-2023',
          EVENT_ID_24: '1998-event-lantern-trung-thu-2024',
      },
  },
};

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
        if (ITEM_TYPE_NORMAL.includes(lanternInfo.itemKind)) {
          winAmount = lanternInfo.count * lanternInfo.payout;
        }
        return winAmount;
    } catch (error) {
        logger.logErrorObj('Fish1996EventHistoryModel.buildWinAmount Validation Error %s %j: ', err, err);
        logger.logDebug('Fish1996EventHistoryModel.buildWinAmount error: %s - rawMsg: %j', err, rawMsg);
    }
  } 

  static verifyParams(gameResult) {
    gameResult = gameResult || {};
    gameResult.logInfo = gameResult.logInfo || {};
    gameResult.logInfo.result.lanternTrungThuEvent = gameResult.logInfo.result.lanternTrungThuEvent || {}
    gameResult.logInfo.result.lanternTrungThuEvent.rewards = gameResult.logInfo.result.lanternTrungThuEvent.rewards|| {}
    gameResult.logInfo.result.lanternTrungThuEvent.rewards.listItem = gameResult.logInfo.result.lanternTrungThuEvent.rewards.listItem || [];
    return gameResult;
  }

  static buildWithNormalLog(gameResult, rawMsg) {
    try {
      gameResult = this.verifyParams(gameResult);
      const data = [];
      //lanternTrungThuEvent.rewards.listItem
      const listItem = gameResult.logInfo.result.lanternTrungThuEvent.rewards.listItem;
      listItem.forEach( lanternInfo => {
        if (ITEM_TYPE_NORMAL.includes(lanternInfo.itemKind)) {
          const winAmt = this.buildWinAmount(lanternInfo);
          let tableType = FISH_TABLE_TYPE_MAPPING[gameResult.logInfo.result.gameServerKind] || 'unknown';
          let bonus;
          if (gameResult.logInfo.result.lanternTrungThuEvent.rewards.isBonus) {
            bonus = listItem.filter(item=>{
              if(ITEM_TYPE_BONUS.includes(item.itemKind)) {
                return item
              }
            }).map(item=> {
              return {
                type: item.itemKind,
                totalReward: item.payout * item.count
              }
            })
          }

          const lanternInfoModel = new FishEvent1998AutumnLanter22Model({
              msg: {
                eventId: gameResult.eventId || FISH_1998_EVENT.MID_AUTUMN.LANTERN.EVENT_ID_24, 
                sessionId: gameResult.playSessionId,
                timestamp: gameResult.timeUTC,
                serviceId: gameResult.internal,
                userId: gameResult.userId,
                type: {
                  subType1: tableType,
                  subType2:  gameResult.logInfo.result.lanternTrungThuEvent.lv,
                  subType3: lanternInfo.itemKind,
                }, 
                winAmt: winAmt || 0,
                metaData: { 
                  listItem: gameResult.logInfo.result.lanternTrungThuEvent.rewards.listItem,
                  totalReward: gameResult.logInfo.result.lanternTrungThuEvent.rewards.totalReward,
                  bonus,
                  displayName: gameResult.displayName
                },
              },
              rawMsg,
          });
          data.push(lanternInfoModel);
        }
      })
      return data;
    } catch (err) {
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

  static build(gameResult, rawMsg, type) {
    try {
      switch (type) {
        case 'normal': {
          return this.buildWithNormalLog(gameResult, rawMsg);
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
