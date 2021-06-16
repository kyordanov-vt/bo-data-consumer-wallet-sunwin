const logger = require('../../../../../lib/logger');
const telegram = require('../../../../../lib/telegram');
const config = require('../../../../../config');
const _ = require('lodash');

class FishEuro21ResultModel {
    constructor(data) {
        Object.assign(this, data);
        this._isValid = true;
    }

    static fromFishResult(fishResult, rawMsg) {
      try {
        const fishResultData = fishResult.msg;
        const betId = _.get(fishResultData, 'metaData.euro21.betId');
        const betAmount = _.get(fishResultData, 'metaData.euro21.betAmount');
        return new FishEuro21ResultModel({
          msg : {
            sessionId: fishResultData.sessionId,
            userId : fishResultData.userId,
            userBrand : fishResultData.userBrand,
            displayName : fishResultData.displayName,
            serviceId : fishResultData.serviceId,
            timestamp : fishResultData.timestamp,
            betAmount,
            betId,
            rewardAmount : _.get(fishResultData, 'metaData.euro21.amount')
          },
          rawMsg : fishResult.rawMsg
        });
      } catch (err) {
        logger.logError('FishEuro21ResultModel.build has error: %s - rawMsg: %j', err.message, rawMsg);
        logger.logDebug('error: %s - rawMsg: %j', err, rawMsg);
        telegram.sendMessage(config.TELEGRAM_USER_ID, `FishEuro21ResultModel.build has error: ${err.message} - rawMsg: ${JSON.stringify(rawMsg)}`);
        const fishEuro21 = new FishEuro21ResultModel({});
        fishEuro21.setValid(false);
        return fishEuro21;
      }
    }

    setValid(isValid) {
      this._isValid = isValid;
    }

    isValid() {
      return this._isValid;
    }
}

module.exports = FishEuro21ResultModel