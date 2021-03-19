const logger = require('../../../../lib/logger');
const telegram = require('../../../../lib/telegram');
const config = require('../../../../config');
const { isEmpty } = require('lodash');

const buildUserInfo = (userId, level, user) => {
  const bulletUsedInfo = [];
  if (!isEmpty(user)) {
    for (const bulletId in user) {
      bulletUsedInfo.push({
        bulletId: bulletId,
      });
    }
  }
  return {
    level: level,
    userId: userId,
    bulletUsedInfo: bulletUsedInfo,
  };
};

class FishNoahEndSessionModel {
  constructor(data) {
    Object.assign(this, data);
    this._isValid = true;
  }

  static FORMAT_VERSION = 1;

  static FISH_TABLE_TYPE_MAPPING = {
    1: 'normal',
    3: 'vip',
  
  };
  static async build(gameresult, rawMsg) {
    try {
      gameresult = gameresult || {};
      gameresult.cont = gameresult.cont || {};

      if (gameresult.cat !== 'fish') {
        return [];
      }

      const serviceId = gameresult.iId || '';
      const tableType = FishNoahEndSessionModel.FISH_TABLE_TYPE_MAPPING[gameresult.gKd] || UNKNOWN;
      const tableId = gameresult.dId;
      const formatVersion = [
        gameresult.ver || 0,
        FishNoahEndSessionModel.FORMAT_VERSION,
      ].join('-');

      const cont = gameresult.cont;
      const noahId = cont.noahId;
      const startTime = cont.start_time;
      const endTime = cont.end_time;

      const totalHit = cont.total_hit;
      const totalBet = cont.total_bet;
      const currentMultiple = cont.current_multiple;
      const currentLevel = cont.current_level;

      const levelInfo = [];
      const userInfo = [];
      const winInfo = {};

      //LEVEL GET
      if (!isEmpty(cont.level_get)) {
        cont.level_get.forEach((level) => {
          levelInfo.push({
            level: level.level,
            beginMutiple: level.begin_multiple,
            currentMutiple: level.current_multiple,
            totalHit: level.total_hit,
            totalMoney: level.total_money,
            startTime: level.start_time,
            endTime: level.endTime,
          });
        });

        if (!isEmpty(cont.level_get.user_bet_details)) {
          let userDetails = cont.level_get.user_bet_details;
          for (const userId in userDetails) {
            userInfo.push(buildUserInfo(userId, level, userDetails[userId]));
          }
        }
      }

      //WIN INFO
      if (!isEmpty(cont.win_info)) {
        winInfo.userId = cont.win_info.uid;
        winInfo.betId = cont.win_info.bid;
        winInfo.betAmount = cont.win_info.bAmt;
        winInfo.currentMultiple = cont.win_info.current_multiple;
        winInfo.currentLevel = cont.win_info.current_level;
        winInfo.totalUserHit = cont.win_info.total_user_hit;
        winInfo.winAmount = cont.win_info.win_amount;
      }

      return new FishNoahEndSessionModel({
        rawMsg,
        msg: {
          //general field
          serviceId,
          tableType,
          tableId,
          noahId,
          startTime,
          endTime,
          totalHit,
          totalBet,
          currentMultiple,
          currentLevel,

          // fields v1 nested
          formatVersion,
          levelInfo,
          userInfo,
          winInfo,

          isSkipped: false,
        },
        transformVersion: '2.0',
      });
    } catch (error) {
      logger.logErrorObj(
        'FishNoahEndSessionModel.build Validation Error: ',
        error
      );
      logger.logDebug(
        'FishNoahEndSessionModel.build error: %s - rawMsg: %j',
        error,
        rawMsg
      );
      telegram.sendMessage(
        config.TELEGRAM_USER_ID,
        `FishNoahEndSessionModel.build has error: err.message: ${JSON.stringify(
          error
        )} - rawMsg: ${JSON.stringify(rawMsg)}`
      );
      return [];
    }
  }

  isSkipped() {
    return this._isSkipped;
  }

  isValid() {
    return this._isValid;
  }
}

module.exports = FishNoahEndSessionModel;
