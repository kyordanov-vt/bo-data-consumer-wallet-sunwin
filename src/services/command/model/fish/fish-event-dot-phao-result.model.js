const logger = require('../../../../lib/logger');
const telegram = require('../../../../lib/telegram');
const config = require('../../../../config');
const _ = require('lodash');
const { EVENT_TYPE } = require('./fish-result.model');

class FishEventDotPhaoResultModel {
  rawMsg;
  msg;
  _isSkipped;
  transformVersion;
  constructor(data) {
    Object.assign(this, data);
    this._isValid = true;
  }

  static build(gameResult) {
    const logInfo = _.get(gameResult, 'logInfo', {});
    const logResult = _.get(gameResult, 'logInfo.result', {}) || {};
    const listPhao = logResult.listRewards || {};
    try {
      return new FishEventDotPhaoResultModel({
        msg: {
          eventId: EVENT_TYPE.DOT_PHAO,
          timestamp: gameResult.timeUTC,
          serviceId: '1990',
          userId: logInfo.userId,
          tableType: 'vip',
          betAmt: 0,
          winAmt: logResult.goldReward,
          type: {
            subType1: logResult.bonusMultiple || 1, // hệ số pháo lộc
            subType2: listPhao.length || 0 // số pháo
          },
          sessionId: gameResult.playSessionId,
          metaData: {
            displayName: gameResult.displayName,
            userType: gameResult.userType,
            listPhao,
            goldBase: logResult.goldBase,
            bonusItemInfo: logResult.bonusItemInfo
          },
        },
        rawMsg: gameResult,
        _isSkipped: false,
        transformVersion: '1.0'
      });
    } catch (err) {
      logger.logError(
        'FishEventDotPhaoModel.build has error: %s - rawMsg: %j',
        err.message,
        gameResult
      );
      logger.logDebug('error: %s - rawMsg: %j', err, rawMsg);
      telegram.sendMessage(
        config.TELEGRAM_USER_ID,
        `FishEventDotPhaoModel.build has error: ${err.message} - rawMsg: ${JSON.stringify(
          gameResult
        )}`
      );
      const fishDotPhao = new FishEventDotPhaoResultModel({});
      fishDotPhao.setValid(false);
      return fishDotPhao;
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

module.exports = FishEventDotPhaoResultModel;
