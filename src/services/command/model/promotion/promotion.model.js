const _ = require('lodash');

const logger = require('../../../../lib/logger');
const telegram = require('../../../../lib/telegram');
const config = require('../../../../config');
const userService = require('../../../user-service');

class PromotionModel {
  constructor(data) {
    Object.assign(this, data);
  }

  static async build(listGameresult, rawMsg) {
    try {
      const listPromotionModel = [];
      for (let gameresult of listGameresult) {
        gameresult = gameresult.message;
        const userInfo = { userId: gameresult.userId };
        await userService.populateBasicUser(userInfo);
        listPromotionModel.push(
          new PromotionModel({
            rawMsg,
            msg: {
              action: gameresult.action,
              commandId: gameresult.commandId,
              promotionCode: gameresult.promotionCode,
              promotionName: gameresult.promotionName,
              promotionType: gameresult.promotionType,
              userId: gameresult.userId,
              userBrand: userInfo.userBrand,
              userType: userInfo.userType,
              displayName: userInfo.displayName,
              serviceId: gameresult.serviceId,
              status: gameresult.status,
              timeUTC: gameresult.time,
              betId: gameresult.detail.betId,
              detail: gameresult.detail,
              countBind: gameresult.detail.countBind,
              updatedAt: gameresult.time,
            },
          })
        );
      }
      return listPromotionModel;

    } catch (err) {
      logger.logError('PromotionModel.build has error: %s - rawMsg: %j', err.message, rawMsg);
      logger.logDebug('error: %s - rawMsg: %j', err, rawMsg);
      telegram.sendMessage(
        config.TELEGRAM_USER_ID,
        `PromotionModel.build has error: ${err.message} - rawMsg: ${JSON.stringify(rawMsg)}`
      );
      return [];
    }
  }
}

module.exports = PromotionModel;
