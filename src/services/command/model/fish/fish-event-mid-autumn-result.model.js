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
        const combination = midAutumnData.combinationItems || [];
        const combinationId = midAutumnData.combinationId || 0;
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
            avgBetAmt   : midAutumnData.avgBetAmt,
            combination,
            combinationId,
            betAmt      : midAutumnData.betAmt,
            eventAmt    : midAutumnData.amount,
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