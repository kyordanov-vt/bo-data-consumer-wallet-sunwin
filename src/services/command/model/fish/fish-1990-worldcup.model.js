const logger = require("../../../../lib/logger");
const telegram = require("../../../../lib/telegram");
const config = require("../../../../config");

class Fish1990WorldCupModel {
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
      // Save ball skill
      result.push(
        new Fish1990WorldCupModel({
          msg: {
            eventId: msg.metaData.id || "1990-event-worldcup",
            sessionId: msg.sessionId,
            timestamp: msg.timestamp,
            serviceId: msg.serviceId,
            userId: msg.userId,
            type: {
              subType1: msg.tableType,
              subType2:  msg.metaData.skillEffect || "",
            },
            winAmt: msg.metaData.winAmount || 0,
            betAmt: msg.metaData.ballCount || 0,
            metaData: {
              displayName: msg.displayName,
            },
          },
          rawMsg,
        })
      );
      // Save ball gold
      result.push(
        new Fish1990WorldCupModel({
          msg: {
            eventId: msg.metaData.id || "1990-event-worldcup",
            sessionId: msg.sessionId,
            timestamp: msg.timestamp,
            serviceId: msg.serviceId,
            userId: msg.userId,
            type: {
              subType1: msg.tableType,
              subType2: "ball-gold",
            },
            winAmt: 0,
            betAmt: msg.metaData.ballGold || 0,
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
        "Fish1990WorldCupModel.build has error: %s - rawMsg: %j",
        err.message,
        gameResult
      );
      logger.logDebug("error: %s - rawMsg: %j", err, rawMsg);
      telegram.sendMessage(
        config.TELEGRAM_USER_ID,
        `Fish1990WorldCupModel.build has error: ${
          err.message
        } - rawMsg: ${JSON.stringify(gameResult)}`
      );
      const fish1990WorldCupModel = new Fish1990WorldCupModel({});
      fish1990WorldCupModel.setValid(false);
      return [fish1990WorldCupModel];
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

module.exports = Fish1990WorldCupModel;
