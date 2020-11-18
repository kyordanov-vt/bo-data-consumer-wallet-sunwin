class BattleSessionResultModel {
    constructor(data) {
      Object.assign(this, data);
    }

    static build(gameResult, rawMsg) {
      return new BattleSessionResultModel({
        rawMsg,
        msg : {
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
        },
        transformVersion  : '1.0',
      })
    }

    isSkipped() {
      return this.msg.isSkipped;
    }
}

module.exports = BattleSessionResultModel