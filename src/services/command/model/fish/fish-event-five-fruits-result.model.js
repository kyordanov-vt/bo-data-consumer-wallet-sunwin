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
        return new FishEventFiveFruitsResultModel({
          msg : {
            eventId     : '1993-new-year-event',
            timestamp   : fishResultData.timestamp,
            serviceId   : '1993',
            userId      : fishResultData.userId,
            tableType   : fishResultData.tableType,
            betAmt      : 0,
            winAmt      : fishResultData.metaData.fiveFruits.wAmt,
            type        : {
              subType1: null,
              subType2: null,
            },
            metaData: {
              displayName : fishResultData.displayName,
              userType    : fishResultData.userType,
              sessionId   : fishResultData.sessionId,
            }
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