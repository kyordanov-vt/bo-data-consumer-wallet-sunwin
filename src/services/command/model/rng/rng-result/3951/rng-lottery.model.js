const _ = require('lodash');
const userService = require('../../../../../user-service');

const logger = require('../../../../../../lib/logger');
const telegram = require('../../../../../../lib/telegram');
const config = require('../../../../../../config');
const { minusNumberWithDecimal, addNumberWithDecimal, transformsLanguageString } = require('../../../../../../lib/utils');
class RngLotteryModel {
  constructor(data) {
    Object.assign(this, data);
  }

  static async build(gameresult, rawMsg) {
    try {
      gameresult = gameresult || {};
      gameresult.logInfo = gameresult.logInfo || {};
      gameresult.logInfo.payload = gameresult.logInfo.payload || {};
      gameresult.logInfo.result = gameresult.logInfo.result || {};
      gameresult.logInfo.result.history = gameresult.logInfo.result.history || {};
    
      const serviceId = gameresult.internal;
      let users = [];
      if (!gameresult.logInfo.result.playerLogs) {
        return [];
      }
      for (const playerLog of gameresult.logInfo.result.playerLogs) {
        const userId = playerLog.playerId;
        const userInfo = await userService.populateBasicUser({ userId });

        const transactions = playerLog.transactions;
        if (transactions && transactions.length > 0) {
          transactions.forEach(transInfo => {
            let totalWinAmount = 0;
            let totalBetAmount = 0;
            let totalWinloss   = 0;
            let totalRefund    = 0;


            const transactionId   = transInfo.tranId;
            const walletTicketId  = transInfo.ticketId;
            const bettingTime     = transInfo.time;
            let transactionStatus = transInfo.status;
            const details         = transInfo.details || [];
            const betInfo         = [];
            details.forEach(infoBet=> {
              const betAmount = infoBet.amount || 0;
              let winAmount   = infoBet.winAmount || 0;
              let refundAmount= 0;
              const type      = infoBet.type;
              const number    = infoBet.number || '';
              if (transactionStatus == 'Cancel') {
                refundAmount  = winAmount;
                winAmount     = 0;
              }
              let winloss     = minusNumberWithDecimal(winAmount, betAmount);
              winloss         = addNumberWithDecimal(winloss, refundAmount);
              
              totalBetAmount  = addNumberWithDecimal(totalBetAmount, betAmount);
              totalWinAmount  = addNumberWithDecimal(totalWinAmount, winAmount);
              totalWinloss    = addNumberWithDecimal(totalWinloss, winloss);
              totalRefund     = addNumberWithDecimal(totalRefund, refundAmount);

              betInfo.push({
                betAmount,
                winAmount,
                winloss,
                rate: infoBet.rate,
                refundAmount: refundAmount,
                gateType: type,
                number,
              }); 
            });
            let sessionStatus = 'unknown';
            sessionStatus = totalWinloss > 0   ? 'win'  : sessionStatus;
            sessionStatus = totalWinloss < 0   ? 'lose' : sessionStatus;
            sessionStatus = totalWinloss === 0 ? 'draw' : sessionStatus;

            let metadata = {};
            if (gameresult.logInfo.result.metaData) {
              metadata = {...metadata, ...gameresult.logInfo.result.metaData};
            }

            users.push({
              walletTicketId,
              transactionId,
              transactionStatus,
              bettingTime,
              betInfo,
              userId,
              userType          : (playerLog.playerType || userInfo.userType || 'USER').toLowerCase(),
              userBrand         : userInfo.userBrand,
              sessionStatus,
              
              totalBetAmount,
              totalWinAmount,
              totalWinloss,
              totalRefundAmount: totalRefund,
              metadata,
              lang: playerLog.lang,
              currency: playerLog.currency,
            });
          })
        }
      }
      const sessionResult = gameresult.logInfo.result.gameResultObj;
      const createdAt =  Date.now() // timestamp

      return users.map( (user) => {
        const tableType = gameresult.logInfo.result.metaData && gameresult.logInfo.result.metaData.tableIndex;
        return new RngLotteryModel({
          rawMsg,
          msg : {
            ...user,
            serviceCategory   : gameresult.service,
            serviceId,
            sessionId         : gameresult.playSessionId,
            currency          : user.currency || gameresult.currency  ||  gameresult.logInfo.result.currency || config.DEFAULT_CURRENCY_VND,
            lang              : transformsLanguageString(user.lang || gameresult.logInfo.result.lang || config.DEFAULT_LANGUAGE_VI),
            gameNum           : gameresult.logInfo.result.gameNum,
            tableId           : gameresult.logInfo.payload.tableId,
            tableType         : tableType || 'unknown',
            sessionStartTime  : gameresult.logInfo.result.startTime,
            sessionEndTime    : gameresult.logInfo.result.endTime,
            sessionResult,
            isSkipped         : RngLotteryModel.ignoreRngResult(user),
            timestamp         : gameresult.timeUTC,
            createdAt
          },
          transformVersion  : '1.0',
        })
      });
    } catch (error) {
      logger.logError('RngLotteryModel.build has error: %s - rawMsg: %j', error.message, rawMsg);
      logger.logDebug('error: %s - rawMsg: %j', error, rawMsg);
      telegram.sendMessage(config.TELEGRAM_USER_ID, `RngLotteryModel.build has error: ${error.message} - rawMsg: ${JSON.stringify(rawMsg)}`);
      return [];
    }
  }

  isSkipped() {
    return this.msg.isSkipped;
  }
  
  static ignoreRngResult(user) {
    const userType = user.userType ? user.userType.toLowerCase() : '';
    return userType === 'bot';
  }
}

module.exports = RngLotteryModel
const model = new RngLotteryModel({}); // for testing purpose only
