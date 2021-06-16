const logger = require('../../../../../lib/logger');
const telegram = require('../../../../../lib/telegram');
const config = require('../../../../../config');
const _ = require('lodash');

class FishCoronaResultModel {
    constructor(data) {
        Object.assign(this, data);
        this._isValid = true;
    }

    static fromFishResult(fishResult, rawMsg) {
      try {
        const fishResultData = fishResult.msg;
        const betId = _.get(fishResultData, 'betInfo.[0].betId');
        const betAmount = _.get(fishResultData, 'betAmount', 0);
        return new FishCoronaResultModel({
          msg : {
            sessionId: fishResultData.sessionId,
            userId : fishResultData.userId,
            userBrand : fishResultData.userBrand,
            displayName : fishResultData.displayName,
            serviceId : fishResultData.serviceId,
            timestamp : fishResultData.timestamp,
            betAmount,
            betId,
            fishId: fishResultData.refFishId,
            rewardAmount : _.get(fishResultData, 'metaData.corona.wAmt')
          },
          rawMsg : fishResult.rawMsg
        });
      } catch (err) {
        logger.logError('FishCoronaResultModel.build has error: %s - rawMsg: %j', err.message, rawMsg);
        logger.logDebug('error: %s - rawMsg: %j', err, rawMsg);
        telegram.sendMessage(config.TELEGRAM_USER_ID, `FishCoronaResultModel.build has error: ${err.message} - rawMsg: ${JSON.stringify(rawMsg)}`);
        const fishCorona = new FishCoronaResultModel({});
        fishCorona.setValid(false);
        return fishCorona;
      }
    }

    setValid(isValid) {
      this._isValid = isValid;
    }

    isValid() {
      return this._isValid;
    }
}

module.exports = FishCoronaResultModel