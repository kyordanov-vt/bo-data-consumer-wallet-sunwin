const logger = require('../../../../lib/logger');
const telegram = require('../../../../lib/telegram');
const userService = require('../../../user-service');
const config = require('../../../../config');
class FishOpenLixiResultModel {
    constructor(data) {
        Object.assign(this, data);
        this._isValid = true;
    }

    static async build(gameresult, rawMsg) {
        try {
          gameresult = gameresult || {};
          gameresult.logInfo = gameresult.logInfo || {};
          gameresult.logInfo.result = gameresult.logInfo.result || {};
          
          await userService.populateBasicUser(gameresult);

          const serviceId = gameresult.internal || '';
          const externalServiceId = gameresult.service || '';
          const userId = gameresult.logInfo.userId || '';
          const userType = (gameresult.userType || 'USER').toLowerCase();
          const displayName = gameresult.displayName || 'unknown';
          const userBrand = gameresult.userBrand ? gameresult.userBrand.toLowerCase() : config.DEFAULT_USER_BRAND;
          const timestamp = gameresult.timeUTC;
          const itemId = gameresult.logInfo.result.itemId || '';
          const betAmt = gameresult.logInfo.result.betAmt;
          const winAmt = gameresult.logInfo.result.winAmount;
          const msgCode = gameresult.logInfo.result.messageCode;

          return new FishOpenLixiResultModel({
            rawMsg,
            msg               : {
                serviceId,
                externalServiceId,
                userId,
                userType,
                displayName,
                userBrand,
                betAmt,
                winAmt,
                itemId,
                timestamp,
                msgCode,
                isSkipped: gameresult.requestType !== 'OpenLixi'
            },
            transformVersion  : '1.0',
          });
        } catch (err) {
          logger.logError('FishOpenLixiResultModel.build has error: %s - rawMsg: %j', err.message, rawMsg);
          logger.logDebug('error: %s - rawMsg: %j', err, rawMsg);
          telegram.sendMessage(config.TELEGRAM_USER_ID, `FishOpenLixiResultModel.build has error: ${err.message} - rawMsg: ${JSON.stringify(rawMsg)}`);
          const fishLixi = new FishOpenLixiResultModel({});
          fishLixi.setValid(false);
          return fishLixi;
        }
    }

    isSkipped() {
        return this.msg.isSkipped;
    }

    setValid(isValid) {
      this._isValid = isValid;
    }

    isValid() {
        return this._isValid;
    }
}

module.exports = FishOpenLixiResultModel