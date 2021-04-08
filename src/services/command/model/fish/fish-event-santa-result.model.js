const logger = require('../../../../lib/logger');
const telegram = require('../../../../lib/telegram');
const config = require('../../../../config');

class FishEventSantaResultModel {
    constructor(data) {
        Object.assign(this, data);
        this._isValid = true;
    }

    static fromFishResult(fishResult) {
      try {
        const fishResultData = fishResult.msg;
        return new FishEventSantaResultModel({
          msg : {
            userId : fishResultData.userId,
            userBrand : fishResultData.userBrand,
            serviceId : fishResultData.serviceId,
            timestamp : fishResultData.timestamp,
            betAmount : fishResultData.betAmount,
            goldReward : fishResultData.eventSanta.goldReward
          },
          rawMsg : fishResultData.rawMsg
        });
      } catch (error) {
        logger.logError('FishEventSantaResultModel.build has error: %s - rawMsg: %j', error.message, rawMsg);
        logger.logDebug('error: %s - rawMsg: %j', error, rawMsg);
        telegram.sendMessage(config.TELEGRAM_USER_ID, `FishEventSantaResultModel.build has error: err.message - rawMsg: ${JSON.stringify(rawMsg)}`);
        const fishSanta = new FishEventSantaResultModel({});
        fishSanta.setValid(false);
        return fishSanta;
      }
    }

    setValid(isValid) {
      this._isValid = isValid;
    }

    isValid() {
      return this._isValid;
    }
}

module.exports = FishEventSantaResultModel