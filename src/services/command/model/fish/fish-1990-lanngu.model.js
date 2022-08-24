const logger = require('../../../../lib/logger');
const telegram = require('../../../../lib/telegram');
const config = require('../../../../config');

class Fish1990LanNguModel {
  rawMsg;
  msg;
  _isSkipped;
  transformVersion;
  constructor(data) {
    Object.assign(this, data);
    this._isValid = true;
  }

  static build(gameResult, rawMsg) {
    try {
      const msg = gameResult.msg || {};
      return new Fish1990LanNguModel({
        msg: {
          eventId: msg.metaData.id || '1990-fish-lanngu', 
          sessionId: msg.sessionId,
          timestamp: msg.timestamp,
          serviceId: msg.serviceId,
          userId: msg.userId,
          type: {
            subType1: msg.tableType,
          }, 
          winAmt: msg.metaData.winAmount || 0,
          metaData: {
            displayName: msg.displayName
          },
        },
        rawMsg,
      });
    } catch (err) {
      logger.logError(
        'Fish1990LanNguModel.build has error: %s - rawMsg: %j',
        err.message,
        gameResult
      );
      logger.logDebug('error: %s - rawMsg: %j', err, rawMsg);
      telegram.sendMessage(
        config.TELEGRAM_USER_ID,
        `Fish1990LanNguModel.build has error: ${err.message} - rawMsg: ${JSON.stringify(
          gameResult
        )}`
      );
      const Fish1990LanNguModel = new Fish1990LanNguModel({});
      Fish1990LanNguModel.setValid(false);
      return Fish1990LanNguModel;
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

module.exports = Fish1990LanNguModel;
