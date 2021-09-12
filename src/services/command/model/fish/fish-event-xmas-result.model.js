const logger = require('../../../../lib/logger');
const telegram = require('../../../../lib/telegram');
const config = require('../../../../config');
const _ = require('lodash');

class FishEventXmasResultModel {
  constructor(data) {
    Object.assign(this, data);
    this._isValid = true;
  }

    static fromFishResult(fishResult) {
      try {
        const fishResultData = fishResult.msg;
        const eventXmasData = _.get(fishResultData , 'metaData.xmasEvent21');
        const winAmt = _.get(fishResultData , 'metaData.xmasEvent21.wAmt', 0) || 0;
        return new FishEventXmasResultModel({
          msg : {
            userId : fishResultData.userId,
            userBrand : fishResultData.userBrand,
            userType  : fishResultData.userType,
            displayName : fishResultData.displayName,
            serviceId : fishResultData.serviceId,
            timestamp : fishResultData.timestamp,
            numOfRoll : eventXmasData.numOfRoll,
            betAmt : eventXmasData.betAmount,
            gameRoundId : fishResultData.sessionId,
            tableType : fishResultData.tableType,
            wonItemId : eventXmasData.wonItemId,
            winAmt
          },
          rawMsg : fishResultData.rawMsg
        });
      } catch (err) {
        logger.logError('FishEventXmasResultModel.build has error: %s - rawMsg: %j', err.message, rawMsg);
        logger.logDebug('error: %s - rawMsg: %j', err, rawMsg);
        telegram.sendMessage(config.TELEGRAM_USER_ID, `FishEventXmasResultModel.build has error: ${err.message} - rawMsg: ${JSON.stringify(rawMsg)}`);
        const fishSanta = new FishEventXmasResultModel({});
        fishSanta.setValid(false);
        return fishSanta;
      }
    }
  }

  setValid(isValid) {
    this._isValid = isValid;
  }

  isValid() {
    return this._isValid;
  }
}

module.exports = FishEventXmasResultModel;
