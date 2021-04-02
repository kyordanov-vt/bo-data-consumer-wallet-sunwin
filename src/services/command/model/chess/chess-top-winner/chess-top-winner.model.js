const _ = require('lodash');
const userService = require('../../../../user-service');

const logger = require('../../../../../lib/logger');
const telegram = require('../../../../../lib/telegram');
const moment = require('moment-timezone');
const config = require('../../../../../config');

class ChessTopWinnerModel {
  constructor(data) {
    Object.assign(this, data);
  }

  static async build(gameresult, rawMsg) {
    try {
      gameresult = gameresult || {};
      gameresult.logInfo = gameresult.logInfo || {};
      gameresult.logInfo.payload = gameresult.logInfo.payload || {};
      gameresult.logInfo.result = gameresult.logInfo.result || {};
      const sessionId = gameresult.playSessionId;
      const playerLogs = gameresult.logInfo.result.playerLogs || [];

      const serviceId = gameresult.internal;
      const lastUpdatedAt = gameresult.logInfo.result.endTime;
      const sessionTimeLength = gameresult.logInfo.result.endTime - gameresult.logInfo.result.startTime;
      const date = moment(lastUpdatedAt).tz("Asia/Ho_Chi_Minh").format("YYYY-MM-DD");
      const tableType = gameresult.logInfo.result.tableType + '-' + gameresult.logInfo.result.tienBan;

      const chessResultsPromises = playerLogs.map(async (playerLog) => {
        const userInfo = await userService.getUserById(playerLog.playerId);

        const userId = playerLog.playerId;
        const userBrand = userInfo.brandId;
        const userType = (playerLog.playerType || userInfo.type || 'USER').toLowerCase();
        const displayName = userInfo.displayName;
        const totalBet = playerLog.totalBet;
        const totalWin = playerLog.totalWin;
        const totalWinLoss = totalWin - totalBet;

        const defaultTaxDetail = {
          pieces: 0,
          win: 0,
          theco: 0,
          total: 0,
        };
        const taxDetail = {
          ...defaultTaxDetail,
          ..._.get(playerLog, 'playerMoney.tax', defaultTaxDetail) || defaultTaxDetail,
        };

        let countWin = 0;
        let countLose = 0;
        let countDraw = 0;
        if (playerLog.resultStatus === 'l') {
          countLose += 1;
        }
        if (playerLog.resultStatus === 'w') {
          countWin += 1;
        }
        if (playerLog.resultStatus === 't') {
          countDraw += 1;
        }

        return new ChessTopWinnerModel({
          rawMsg,
          msg: {
            userId,
            userBrand,
            userType,
            totalBet,
            totalWin,
            totalWinLoss,
            serviceId,
            date,
            tableType,
            count: 1,
            logType: 'chess',
            countWin,
            countLose,
            countDraw,
            displayName,
            lastUpdatedAt,
            sessionTimeLength,
            taxDetail,
          },
          _sessionId: sessionId,
          _isSkipped: ChessTopWinnerModel.ignoreResult({ userType }),
          transformVersion: '1.0',
        });
      });

      return await Promise.all(chessResultsPromises);
    } catch (error) {
      logger.logError('ChessTopWinnerModel.build has error: %s - rawMsg: %j', error.message, rawMsg);
      logger.logDebug('error: %s - rawMsg: %j', error, rawMsg);
      telegram.sendMessage(config.TELEGRAM_USER_ID, `ChessTopWinnerModel.build has error: err.message - rawMsg: ${JSON.stringify(rawMsg)}`);
      return [];
    }
  }

  isSkipped() {
    return this._isSkipped;
  }

  getSessionId() {
    return this._sessionId;
  }

  static ignoreResult(data) {
    const userType = data.userType ? data.userType.toLowerCase() : '';
    return userType === 'bot';
  }
}

module.exports = ChessTopWinnerModel