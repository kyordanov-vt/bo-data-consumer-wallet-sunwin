const logger = require('../../../../lib/logger');
const telegram = require('../../../../lib/telegram');
const config = require('../../../../config');

class BattleSessionResultModel {
    constructor(data) {
      Object.assign(this, data);
      this._isValid = true;
    }

    static build(gameResult, rawMsg) {
      try {
        const msg = {
          history         : gameResult.logInfo.result.history,
          sessionResult   : gameResult.logInfo.result.currentResultObj,
          gameResult      : gameResult.logInfo.result.gameResult,
          endTime         : gameResult.logInfo.result.endTime,
          startTime       : gameResult.logInfo.result.startTime,
          serviceId       : gameResult.internal,
          exServiceId     : gameResult.service,
          sessionId       : gameResult.playSessionId,
          totalMoneyWin   : gameResult.logInfo.result.totalMoneyWin,
          totalMoneyBet   : gameResult.logInfo.result.totalMoneyBet,
        };
        return new BattleSessionResultModel({
          rawMsg,
          msg,
          transformVersion  : '1.0',
        })
      } catch (error) {
        logger.logError('BattleSessionResultModel.build has error: %s - rawMsg: %j', err.message, rawMsg);
        logger.logDebug('error: %s - rawMsg: %j', err, rawMsg);
        telegram.sendMessage(config.TELEGRAM_USER_ID, `BattleSessionResultModel.build has error: ${err.message} - rawMsg: ${JSON.stringify(rawMsg)}`);
        const battleSession = new BattleSessionResultModel({});
        battleSession.setValid(false);
        return battleSession;
      }
    }

    setValid(isValid) {
      this._isValid = isValid;
    }

    isValid() {
      return this._isValid;
    }

    isSkipped() {
      return this.msg.isSkipped;
    }
}

module.exports = BattleSessionResultModel