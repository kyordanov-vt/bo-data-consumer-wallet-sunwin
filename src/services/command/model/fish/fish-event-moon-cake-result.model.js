const _ = require('lodash');

const logger = require('../../../../lib/logger');
const telegram = require('../../../../lib/telegram');
const config = require('../../../../config');

const userService = require('../../../user-service');

const { FishModel } = require('../fish-v1/fish-result.model');

class FishEventMoonCakeResultModel {
    constructor(data) {
        Object.assign(this, data);
        this._isValid = true;
    }

    static fromFishResult(fishResult) {
      try {
        const fishResultData = _.get(fishResult, 'msg', {});

        const fishMoonCake = (fishResultData.winInfo || []).reduce((cake, currentWinInfo) => {
          const moonCake = (currentWinInfo.itemRewards || []).find((itemReward) => itemReward.id === 'moon-cake');
          if (moonCake) {
            cake = moonCake;
          }
          return cake;
        }, null);

        return new FishEventMoonCakeResultModel({
          msg : {
            userId        : fishResultData.userId,
            userType      : fishResultData.userType,
            displayName   : fishResultData.displayName,
            userBrand     : fishResultData.userBrand,
            serviceId     : fishResultData.serviceId,
            timestamp     : fishResultData.timestamp,
            gameRoundId   : fishResultData.sessionId,
            tableType     : fishResultData.tableType,
            cakeFillingId : fishMoonCake.type,
            listItem      : [],
            eventAmt      : fishMoonCake.amount || 0,
            point         : fishMoonCake.totalPoint || 0,
            winAmt        : fishMoonCake.amount || 0
          },
          rawMsg: fishResult.rawMsg
        });
      } catch (err) {
        logger.logError('FishEventMoonCakeResultModel.build has error: %s - rawMsg: %j', err.message, fishResult.rawMsg);
        logger.logDebug('error: %s - rawMsg: %j', err, rawMsg);
        telegram.sendMessage(config.TELEGRAM_USER_ID, `FishEventMoonCakeResultModel.build has error: ${err.message} - rawMsg: ${JSON.stringify(fishResult.rawMsg)}`);
        const fishMidAutumn = new FishEventMoonCakeResultModel({});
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

module.exports = FishEventMoonCakeResultModel;