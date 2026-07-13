const _ = require('lodash');

const logger = require('../../../../lib/logger');
const telegram = require('../../../../lib/telegram');
const config = require('../../../../config');

class UserPromotionModel {
    constructor(data) {
        Object.assign(this, data);
        this._isValid = true;
    }

    static fromFishResult(resultData) {
      try {
        const data = _.get(resultData, 'msg', {});
        const promotion = _.get(data, 'promotion', {});
        const metaData = {
            total: promotion.total
        };

        return new UserPromotionModel({
          msg : {
            userId        : data.userId,
            userType      : data.userType,
            displayName   : data.displayName,
            userBrand     : data.userBrand,
            serviceId     : data.serviceId,
            timestamp     : data.timestamp,
            promotionCode : promotion.code,
            remain        : promotion.remain,
            totalBet      : data.betAmount || 0,
            totalWin      : data.winAmount || 0,
            betId         : _.get(data, 'betInfo[0].betId', 'unknown'),
            betAmount     : _.get(data, 'betInfo[0].unitAmount', 0),
            createdAt     : data.timestamp,
            updatedAt     : data.timestamp,
            count         : 1,
            metaData
          },
          rawMsg: resultData.rawMsg
        });
      } catch (err) {
        logger.logError('FishUserPromotionModel.build has error: %s - rawMsg: %j', err.message, resultData.rawMsg);
        logger.logDebug('error: %s - rawMsg: %j', err, rawMsg);
        telegram.sendMessage(config.TELEGRAM_USER_ID, `FishUserPromotionModel.build has error: ${err.message} - rawMsg: ${JSON.stringify(resultData.rawMsg)}`);
        const userPromotion= new UserPromotionModel({});
        userPromotion.setValid(false);
        return userPromotion;
      }
    }

    static fromSlotResult(resultData) {
        try {
          const data = _.get(resultData, 'msg', {});
          const promotion = _.get(data, 'promotion', {});
          const metaData = {
              total: promotion.total
          };
  
          return new UserPromotionModel({
            msg : {
              userId        : data.userId,
              userType      : data.userType,
              displayName   : data.displayName,
              userBrand     : data.userBrand,
              serviceId     : data.serviceId,
              timestamp     : data.timestamp,
              promotionCode : promotion.code,
              remain        : promotion.remain,
              totalBet      : data.totalBetAmount || 0,
              totalWin      : data.totalWinAmount || 0,
              betId         : data.betId,
              betAmount     : data.totalBetAmount,
              createdAt     : data.timestamp,
              updatedAt     : data.timestamp,
              count         : 1,
              metaData
            },
            rawMsg: resultData.rawMsg
          });
        } catch (err) {
          logger.logError('SlotUserPromotionModel.build has error: %s - rawMsg: %j', err.message, resultData.rawMsg);
          logger.logDebug('error: %s - rawMsg: %j', err, rawMsg);
          telegram.sendMessage(config.TELEGRAM_USER_ID, `SlotUserPromotionModel.build has error: ${err.message} - rawMsg: ${JSON.stringify(resultData.rawMsg)}`);
          const userPromotion= new UserPromotionModel({});
          userPromotion.setValid(false);
          return userPromotion;
        }
      }

    setValid(isValid) {
      this._isValid = isValid;
    }

    isValid() {
      return this._isValid;
    }
}

module.exports = UserPromotionModel;