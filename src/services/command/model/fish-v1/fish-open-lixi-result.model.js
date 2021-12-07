const logger = require("../../../../lib/logger");
const telegram = require("../../../../lib/telegram");
const userService = require("../../../user-service");
const config = require("../../../../config");
class FishOpenLixiResultModelV1 {
  constructor(data) {
    Object.assign(this, data);
    this._isValid = true;
  }

  static async build(gameresult, rawMsg) {
    try {
      gameresult = gameresult || {};
      const eventItem = gameresult.eventItem || {};

      const serviceId = gameresult.iId || "";
      const externalServiceId = gameresult.sId || "";
      const userId = gameresult.userId || "";
      const userInfo = await userService.getUserInfo({
        userId,
      });
      const userType = gameresult.uTp ? gameresult.uTp.toLowerCase() : (userInfo.userType || "USER").toLowerCase();
      const displayName = gameresult.dn ? gameresult.dn : (userInfo.displayName || "unknown");
      const userBrand = userInfo.userBrand;
      const timestamp = gameresult.timeUTC;
      const itemId = eventItem.itemId || "";
      const betAmt = eventItem.betAmt;
      const winAmt = eventItem.winAmount;
      const msgCode = eventItem.messageCode;

      return new FishOpenLixiResultModelV1({
        rawMsg,
        msg: {
          serviceId,
          externalServiceId,
          userId,
          userType,
          displayName,
          userBrand,
          betAmt,
          winAmt,
          itemId,
          timestamp,
          msgCode,
          isSkipped: gameresult.requestType !== "OpenLixi",
        },
        transformVersion: "1.0",
      });
    } catch (err) {
      logger.logError(
        "FishOpenLixiResultModelV1.build has error: %s - rawMsg: %j",
        err.message,
        rawMsg
      );
      logger.logDebug("error: %s - rawMsg: %j", err, rawMsg);
      telegram.sendMessage(
        config.TELEGRAM_USER_ID,
        `FishOpenLixiResultModelV1.build has error: ${
          err.message
        } - rawMsg: ${JSON.stringify(rawMsg)}`
      );
      const fishLixi = new FishOpenLixiResultModelV1({});
      fishLixi.setValid(false);
      return fishLixi;
    }
  }

  isSkipped() {
    return this.msg.isSkipped;
  }

  setValid(isValid) {
    this._isValid = isValid;
  }

  isValid() {
    return this._isValid;
  }
}

module.exports = FishOpenLixiResultModelV1;
