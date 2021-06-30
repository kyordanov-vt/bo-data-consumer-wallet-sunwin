const logger = require('../../../../lib/logger');
const telegram = require('../../../../lib/telegram');
const config = require('../../../../config');
const _ = require('lodash');

class FishEventMidAutumnResultModel {
    constructor(data) {
        Object.assign(this, data);
        this._isValid = true;
    }

    static fromFishResult(fishResult) {
      try {
        const fishResultData = fishResult.msg;
        const midAutumnData = _.get(fishResultData , 'metaData.midAutumn');
        const hasCombination =  midAutumnData && midAutumnData.combinationId && !_.isEmpty(midAutumnData.currentItems);
        const combination = hasCombination ? midAutumnData.currentItems : [];
        return new FishEventMidAutumnResultModel({
          msg : {
            userId      : fishResultData.userId,
            userType    : fishResultData.userType,
            displayName : fishResultData.displayName,
            userBrand   : fishResultData.userBrand,
            serviceId   : fishResultData.serviceId,
            timestamp   : fishResultData.timestamp,
            gameRoundId : fishResultData.sessionId,
            tableType   : fishResultData.tableType,
            combination,
            betAmt      : fishResultData.betAmount,
            eventAmt    : fishResultData.winInfo[0].totalRewardAmount || 0,
            winAmt      : fishResultData.winAmount || 0
          },
          rawMsg : fishResultData.rawMsg
        });
      } catch (err) {
        logger.logError('FishEventMidAutumnResultModel.build has error: %s - rawMsg: %j', err.message, fishResult.rawMsg);
        logger.logDebug('error: %s - rawMsg: %j', err, rawMsg);
        telegram.sendMessage(config.TELEGRAM_USER_ID, `FishEventMidAutumnResultModel.build has error: ${err.message} - rawMsg: ${JSON.stringify(fishResult.rawMsg)}`);
        const fishMidAutumn = new FishEventMidAutumnResultModel({});
        fishMidAutumn.setValid(false);
        return fishMidAutumn;
      }
    }

    setValid(isValid) {
      this._isValid = isValid;
    }

    isValid() {
      return this._isValid;
    }
}

module.exports = FishEventMidAutumnResultModel;