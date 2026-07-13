const logger = require("../../../../../../../lib/logger");
const telegram = require("../../../../../../../lib/telegram");
const config = require("../../../../../../../config");

class Fish1990DotPhaoModel {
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
      const result = [];
      result.push(
        new Fish1990DotPhaoModel({
          msg: {
            eventId: msg.metaData.id || "1990-event-new-year-23",
            sessionId: msg.sessionId,
            timestamp: msg.timestamp,
            serviceId: msg.serviceId,
            userId: msg.userId,
            type: {
              subType1: msg.tableType,
              subType2:  msg.metaData.type || "", // tên pháo (phaodai, phaotrung...)
            },
            winAmt: msg.metaData.winAmount || 0,
            betAmt: 0,
            metaData: {
              displayName: msg.displayName,
            },
          },
          rawMsg,
        })
      );
      return result;
    } catch (err) {
      logger.logError(
        "Fish1990DotPhaoModel.build has error: %s - rawMsg: %j",
        err.message,
        gameResult
      );
      logger.logDebug("error: %s - rawMsg: %j", err, rawMsg);
      telegram.sendMessage(
        config.TELEGRAM_USER_ID,
        `Fish1990DotPhaoModel.build has error: ${
          err.message
        } - rawMsg: ${JSON.stringify(gameResult)}`
      );
      const fish1990DotPhaoModel = new Fish1990DotPhaoModel({});
      fish1990DotPhaoModel.setValid(false);
      return [fish1990DotPhaoModel];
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

module.exports = Fish1990DotPhaoModel;
