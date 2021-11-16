const logger = require('../../../../lib/logger');
const telegram = require('../../../../lib/telegram');
const config = require('../../../../config');
const _ = require('lodash');

class FishEventFiveFruitsResultModel {
    constructor(data) {
        Object.assign(this, data);
        this._isValid = true;
    }

    static fromFishResult(fishResult) {
      try {
        const fishResultData = fishResult.msg;
        // const fiveFruitsData = _.get(fishResultData , 'metaData.fiveFruits');
        return new FishEventFiveFruitsResultModel({
          msg : {
            userId      : fishResultData.userId,
            sessionId   : fishResultData.sessionId,
            userType    : fishResultData.userType,
            displayName : fishResultData.displayName,
            tableType   : fishResultData.tableType,
            winAmt      : fishResultData.itemRewards.reduce((total, o) => total + o.amount, 0),
            timestamp   : fishResultData.timestamp,
          },
          rawMsg : fishResult.rawMsg
        });
      } catch (err) {
        logger.logError('FishEventFiveFruitsResultModel.build has error: %s - rawMsg: %j', err.message, fishResult.rawMsg);
        logger.logDebug('error: %s - rawMsg: %j', err, rawMsg);
        telegram.sendMessage(config.TELEGRAM_USER_ID, `FishEventFiveFruitsResultModel.build has error: ${err.message} - rawMsg: ${JSON.stringify(fishResult.rawMsg)}`);
        const fishfiveFruits = new FishEventFiveFruitsResultModel({});
        fishfiveFruits.setValid(false);
        return fishfiveFruits;
      }
    }

    setValid(isValid) {
      this._isValid = isValid;
    }

    isValid() {
      return this._isValid;
    }
}

module.exports = FishEventFiveFruitsResultModel;