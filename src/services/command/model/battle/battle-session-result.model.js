const logger = require('../../../../lib/logger');
const telegram = require('../../../../lib/telegram');

class BattleSessionResultModel {
    constructor(data) {
      Object.assign(this, data);
    }

    static build(gameResult, rawMsg) {
      let msg;
      try {
        msg = {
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
      } catch (error) {
        logger.logError('BattleSessionResultModel.build has error: %s - rawMsg: %j', err.message, rawMsg);
        logger.logDebug('error: %s - rawMsg: %j', err, rawMsg);
        telegram.sendMessage(`BattleSessionResultModel.build has error: ${err.message} - rawMsg: ${JSON.stringify(rawMsg)}`);
      }

      return new BattleSessionResultModel({
        rawMsg,
        msg,
        transformVersion  : '1.0',
      })
    }

    isSkipped() {
      return this.msg.isSkipped;
    }
}

module.exports = BattleSessionResultModel