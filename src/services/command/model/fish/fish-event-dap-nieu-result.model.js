const logger = require('../../../../lib/logger');
const telegram = require('../../../../lib/telegram');
const config = require('../../../../config');
const _ = require('lodash');
const { EVENT_TYPE, FISH_TABLE_TYPE_MAPPING } = require('./fish-result.model');

class FishEventDapNieuResultModel {
  rawMsg;
  msg;
  _isSkipped;
  transformVersion;
  constructor(data) {
    Object.assign(this, data);
    this._isValid = true;
  }

  static build(gameResult, rawMsg) {
    const logInfo = _.get(gameResult, 'logInfo', {});
    const logResult = _.get(gameResult, 'logInfo.result', {}) || {};
    const listDapNieu = logResult.listDapNieu || {};
    try {
      return new FishEventDapNieuResultModel({
        msg: {
          eventId: EVENT_TYPE.DAP_NIEU,
          timestamp: gameResult.timeUTC,
          serviceId: '1998',
          userId: logInfo.userId,
          tableType: gameResult.isGoldHammer ? 'vip' : 'normal',
          betAmt: 0,
          winAmt: logResult.goldReward,
          type: {
            subType1: listDapNieu.filter((item) => item.id !== 'empty').length || 0,
            subType2: logResult.multiple,
            subType3: logResult.value || 0, // gold base without multiple
          },
          sessionId: gameResult.playSessionId,
          metaData: {
            displayName: gameResult.displayName,
            userType: gameResult.userType,
            listDapNieu,
            isGoldHammer: gameResult.isGoldHammer,
          },
        },
        rawMsg,
        _isSkipped: false,
        transformVersion: '1.0'
      });
    } catch (err) {
      logger.logError(
        'FishEventDapNieuModel.build has error: %s - rawMsg: %j',
        err.message,
        gameResult
      );
      logger.logDebug('error: %s - rawMsg: %j', err, rawMsg);
      telegram.sendMessage(
        config.TELEGRAM_USER_ID,
        `FishEventDapNieuModel.build has error: ${err.message} - rawMsg: ${JSON.stringify(
          gameResult
        )}`
      );
      const fishDapNieu = new FishEventDapNieuResultModel({});
      fishDapNieu.setValid(false);
      return fishDapNieu;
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

module.exports = FishEventDapNieuResultModel;
