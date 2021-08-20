const logger = require('../../../../lib/logger');
const telegram = require('../../../../lib/telegram');
const config = require('../../../../config');
const _ = require('lodash');

class FishEventSantaResultModel {
    constructor(data) {
        Object.assign(this, data);
        this._isValid = true;
    }

    static fromFishResult(fishResult) {
      try {
        const fishResultData = fishResult.msg;
        const eventAmt = _.get(fishResultData , 'metaData.santaEvent.amount', 0) || 0;
		const goldReward = _.get(fishResultData , 'eventSanta.goldReward', eventAmt) || eventAmt;
        return new FishEventSantaResultModel({
          msg : {
            userId : fishResultData.userId,
            userBrand : fishResultData.userBrand,
			userType  : fishResultData.userType,
            displayName : fishResultData.displayName,
            serviceId : fishResultData.serviceId,
            timestamp : fishResultData.timestamp,
            betAmount : fishResultData.betAmount,
			gameRoundId : fishResultData.sessionId,
            tableType : fishResultData.tableType,
            goldReward
          },
          rawMsg : fishResultData.rawMsg
        });
      } catch (err) {
        logger.logError('FishEventSantaResultModel.build has error: %s - rawMsg: %j', err.message, rawMsg);
        logger.logDebug('error: %s - rawMsg: %j', err, rawMsg);
        telegram.sendMessage(config.TELEGRAM_USER_ID, `FishEventSantaResultModel.build has error: ${err.message} - rawMsg: ${JSON.stringify(rawMsg)}`);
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