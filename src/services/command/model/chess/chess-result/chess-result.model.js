const _ = require('lodash');
const userService = require('../../../../user-service');

const logger = require('../../../../../lib/logger');
const telegram = require('../../../../../lib/telegram');
const config = require('../../../../../config');
const { minusNumberWithDecimal } = require('../../../../../lib/utils');
class ChessResultModel {
  constructor(data) {
    Object.assign(this, data);
  }

  static async build(gameresult, rawMsg) {
    try {
      gameresult = gameresult || {};
      gameresult.logInfo = gameresult.logInfo || {};
      gameresult.logInfo.payload = gameresult.logInfo.payload || {};
      gameresult.logInfo.result = gameresult.logInfo.result || {};
      const playerLogs = gameresult.logInfo.result.playerLogs || [];
    
      const serviceId = gameresult.internal;
      const exServiceId = gameresult.service;
      const sessionId = gameresult.playSessionId;
      const gameNum = gameresult.logInfo.result.gameNum;
      const tableId = gameresult.logInfo.payload.tableId;
      const tableType = gameresult.logInfo.result.tableType;
      const sessionStartTime = gameresult.logInfo.result.startTime;
      const sessionEndTime = gameresult.logInfo.result.endTime;
      const sessionDurationTime = sessionEndTime - sessionStartTime;
      const sessionResult = {
        winUserId: gameresult.logInfo.result.currentResultObj.userWin,
        winColorPosition: gameresult.logInfo.result.currentResultObj.mauThang,
        checkmateType: gameresult.logInfo.result.currentResultObj.theCoChieu,
        checkmateType2: gameresult.logInfo.result.currentResultObj.theCoChieuNew,
        reason: gameresult.logInfo.result.currentResultObj.lyDo
      };
      const playerIds = _.sortBy([playerLogs[0].playerId, playerLogs[1].playerId]).join('-');

      const chessResultsPromises = playerLogs.map(async (playerLog, index) => {
        const userInfo = await userService.getUserById(playerLog.playerId);

        const userId = playerLog.playerId;
        const userType = userInfo.type;
        const userBrand = userInfo.brandId;
        const displayName = userInfo.displayName;
        const totalBetAmount = playerLog.totalBet;
        const totalWinAmount = playerLog.totalWin;
        const totalWinloss = totalWinAmount - totalBetAmount;
        const taxMoney = Math.abs(playerLog.playerMoney.taxMoney);
        let sessionStatus = playerLog.resultStatus;
        if (playerLog.resultStatus === 'l') {
          sessionStatus = 'lose';
        }
        if (playerLog.resultStatus === 'w') {
          sessionStatus = 'win';
        }
        if (playerLog.resultStatus === 't') {
          sessionStatus = 'draw';
        }

        const colorPosition = playerLog.color;
        const stepCount = playerLog.pstep || 0;

        const competitorIndex = index === 1 ? 0 : 1;
        const competitorLog = playerLogs[competitorIndex];
        const competitorInfo = await userService.getUserById(competitorLog.playerId);
        let competitorSessionStatus;
        if (competitorLog.resultStatus === 'l') {
          competitorSessionStatus = 'lose';
        }
        if (competitorLog.resultStatus === 'w') {
          competitorSessionStatus = 'win';
        }
        if (competitorLog.resultStatus === 't') {
          competitorSessionStatus = 'draw';
        }
        const competitor = {
          userId: competitorLog.playerId,
          userType: competitorLog.playerType || competitorInfo.type,
          userBrand: competitorInfo.brandId,
          displayName: competitorLog.displayName || competitorInfo.displayName,
          avatar: competitorLog.avatar,
          totalBetAmount: competitorLog.totalBet,
          totalWinAmount: competitorLog.totalWin,
          totalWinloss: minusNumberWithDecimal(competitorLog.totalWin, competitorLog.totalBet),
          sessionStatus: competitorLog.resultStatus,
          colorPosition: competitorLog.color,
          stepCount: competitorLog.pstep || 0,
        }
        const metaData = {
          playerMoney: playerLog.playerMoney,
          eatChess: playerLog.eatChess,
          eatChessAmt: playerLog.eatChessAmt,
          details: gameresult.logInfo.result.details,
        };
        const avatar = _.get(playerLog, 'avatar', '');
        const taxDetail = _.get(playerLog, 'playerMoney.tax', {});
        const totalTime = _.get(playerLog, 'totalTime', 0);
        const betAmount = _.get(gameresult, 'logInfo.result.tienBan', 0);

        return new ChessResultModel({
          rawMsg,
          msg : {
            userId,
            userType,
            userBrand,
            displayName,
            totalBetAmount,
            totalWinAmount,
            totalWinloss,
            sessionStatus,
            colorPosition,
            stepCount,
            competitor,
            metaData,
            //
            exServiceId,
            serviceId,
            sessionId,
            gameNum,
            tableId,
            tableType,
            sessionStartTime,
            sessionEndTime,
            sessionDurationTime,
            sessionResult,
            playerIds,
            taxMoney,
            avatar,
            taxDetail,
            totalTime,
            betAmount,
          },
          _isSkipped: ChessResultModel.ignoreResult({ userType }),
          transformVersion  : '1.0',
        })
      });

      return await Promise.all(chessResultsPromises);
    } catch (err) {
      logger.logError('ChessResultModel.build has error: %s - rawMsg: %j', err.message, rawMsg);
      logger.logDebug('error: %s - rawMsg: %j', err, rawMsg);
      telegram.sendMessage(config.TELEGRAM_USER_ID, `ChessResultModel.build has error: ${err.message} - rawMsg: ${JSON.stringify(rawMsg)}`);
      return [];
    }
  }

  isSkipped() {
    return this._isSkipped;
  }
  
  static ignoreResult(data) {
    const userType = data.userType ? data.userType.toLowerCase() : '';
    return userType === 'bot';
  }
}

module.exports = ChessResultModel