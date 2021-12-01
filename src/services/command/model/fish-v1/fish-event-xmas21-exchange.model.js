const logger = require('../../../../lib/logger');
const telegram = require('../../../../lib/telegram');
const config = require('../../../../config');
const _ = require('lodash');
const userService = require('../../../user-service');

const UNKNOWN = 'unknown';

class FishEventXmas21ExchangeModel {
  constructor(data) {
    Object.assign(this, data);
    this._isValid = true;
  }

  static async build(gameresult, rawMsg) {
    try {
      gameresult = gameresult || {};
      gameresult.cont = gameresult.cont || {};

      if (gameresult.cat !== 'fish' || _.isEmpty(gameresult.cont.listExchange)) {
        return [];
      }

      const serviceId = gameresult.iId || '';
      const cont = gameresult.cont || {};
      const userId = gameresult.uId || '';
      const userInfo = await userService.getUserInfo({
        userId,
        displayName: gameresult.dn,
      });
      const timestamp = gameresult.tiUtc;

      const listExchange = gameresult.cont.listExchange || [];

      const data = [];

      for (const exchangeDetail of listExchange) {
        data.push(new FishEventXmas21ExchangeModel({
          msg: {
            userId: userId,
            userType: userInfo.userType,
            displayName: userInfo.displayName,
            userBrand: userInfo.userBrand,
            serviceId,
            timestamp,
            combinationId: exchangeDetail.combineId || UNKNOWN,
            itemIds: exchangeDetail.listItem || [],
            betAmt: 0,
            winAmt: exchangeDetail.wAmt || 0,
          },
          rawMsg: rawMsg,
        }));
      }

      return data;
    } catch (err) {
      logger.logErrorObj('FishEventXmas21ExchangeModel.build Validation Error %s %j: ', err, err);
      logger.logDebug('FishEventXmas21ExchangeModel.build error: %s - rawMsg: %j', err, rawMsg);
      telegram.sendMessage(
        config.TELEGRAM_USER_ID,
        `FishEventXmas21ExchangeModel.build has error: ${err.message} - rawMsg: ${JSON.stringify(
          rawMsg
        )}`
      );
      return [];
    }
  }

  isSkipped() {
    return this._isSkipped;
  }

  isValid() {
    return this._isValid;
  }
}

module.exports = FishEventXmas21ExchangeModel;
