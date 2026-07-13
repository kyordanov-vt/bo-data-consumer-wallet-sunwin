const _ = require('lodash');
const logger = require('../../../../lib/logger');
const telegram = require('../../../../lib/telegram');
const config = require('../../../../config');

class XiDachSessionModel {
  constructor(data) {
    Object.assign(this, data);
  }

  static async build(gameResult, rawMsg) {
    try {
      if (gameResult.category == 'card' && gameResult.logType == 'GameSessionResult') {
        const sessionResultModel = this.buildXiDachSessionResult(gameResult);
        return new XiDachSessionModel({
          rawMsg,
          msg: sessionResultModel,
        });
      }
      return;
    } catch (err) {
      logger.logError(
        'XiDachSessionModel.build has error: %s - rawMsg: %j',
        err.message,
        rawMsg
      );
      logger.logDebug('error: %s - rawMsg: %j', err, rawMsg);
      telegram.sendMessage(
        config.TELEGRAM_USER_ID,
        `XiDachSessionModel.build has error: ${
          err.message
        } - rawMsg: ${JSON.stringify(rawMsg)}`
      );
      return;
    }
  }

  static buildXiDachSessionResult(gameResult) {
    const logInfo = gameResult.logInfo || {};
    const payload = logInfo.payload || {};
    const result = logInfo.result || {};
  
    const exServiceId = gameResult.service;
    const serviceId =  gameResult.internal;
    const status = gameResult.status  //"success";
    const playerList = result.playerList;
    const pairResults = result.pairResults;
    const sideBetResults = result.sideBetResults;
    const jackpotInfo = result.jackpotInfo;
    return {
      exServiceId,
      serviceId,
      sessionId: gameResult.playSessionId || "", 
      startTime: result.startTime,
      endTime: result.endTime,
      durationTime: result.endTime - result.startTime,
      ccu: result.ccu || 0,
      activePlayers: result.activePlayers || 0,
      totalBet: result.totalBet || 0,
      totalWin: result.totalWin || 0,
      totalTips: result.totalTips || 0,
      countTips: result.countTips || 0,
      gameNum: result.gameNum || "",
      tableId: payload.tableId || "",
      tableType: payload.tableType || "common", 
      status,
      playerList,
      pairResults,
      sideBetResults,
      jackpotInfo,
    };
  }

  isSkipped() {
    return this.msg.isSkipped;
  }

  static ignoreResult(user) {
    const userType = user.userType ? user.userType.toLowerCase() : '';
    return userType === 'bot';
  }
}
module.exports = XiDachSessionModel;

