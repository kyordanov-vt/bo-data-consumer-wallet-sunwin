const logger = require("../../../../../../../lib/logger");
const telegram = require("../../../../../../../lib/telegram");
const config = require("../../../../../../../config");

class Fish1990Xmas2023Model {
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
      const eventId = msg.metaData.id || "1990-event-xmas-2023";
      result.push(
        new Fish1990Xmas2023Model({
          msg: {
            eventId,
            sessionId: msg.sessionId,
            timestamp: msg.timestamp,
            serviceId: msg.serviceId,
            userId: msg.userId,
            type: {
              subType1: msg.tableType,
              subType2: msg.metaData.type || "",
              subType3: msg.metaData.eventInfo.id || "",
            },
            winAmt: msg.metaData.winAmount || 0,
            betAmt: msg.metaData.eventInfo.count || 0,
            metaData: {
              displayName: msg.displayName,
              userType: msg.userType,
              eventInfo: msg.metaData.eventInfo,
            },
          },
          rawMsg,
        })
      );
      const { info = [] } = msg.metaData.eventInfo;
      for (const item of info) {
        result.push(
          new Fish1990Xmas2023Model({
            eventId: `${eventId}-history`,
            sessionId: msg.sessionId,
            timestamp: msg.timestamp,
            serviceId: msg.serviceId,
            userId: msg.userId,
            tableType: msg.tableType,
            betAmt: item.count,
            type: {
              subType1: msg.metaData.eventInfo.id || "", // mức năng lượng
              subType2: item.id, // Level quà tặng
              subType3: msg.metaData.type || "",
            },
            winAmt: msg.metaData.winAmount || 0,
            metaData: {
              displayName: msg.displayName,
              userType: msg.userType,
              eventInfo: msg.metaData.eventInfo,
            },
          })
        );
      }
      return result;
    } catch (err) {
      logger.logError(
        "Fish1990Xmas2023Model.build has error: %s - rawMsg: %j",
        err.message,
        gameResult
      );
      logger.logDebug("error: %s - rawMsg: %j", err, rawMsg);
      telegram.sendMessage(
        config.TELEGRAM_USER_ID,
        `Fish1990Xmas2023Model.build has error: ${
          err.message
        } - rawMsg: ${JSON.stringify(gameResult)}`
      );
      const Fish1990Xmas2023Model = new Fish1990Xmas2023Model({});
      Fish1990Xmas2023Model.setValid(false);
      return [Fish1990Xmas2023Model];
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

module.exports = Fish1990Xmas2023Model;
