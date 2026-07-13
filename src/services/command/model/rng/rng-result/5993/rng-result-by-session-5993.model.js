const _ = require('lodash');
const userService = require('../../../../../user-service');

const logger = require('../../../../../../lib/logger');
const telegram = require('../../../../../../lib/telegram');
const config = require('../../../../../../config');
const { minusNumberWithDecimal, addNumberWithDecimal } = require('../../../../../../lib/utils');

class RngResultModel {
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
      // const numberResult,
      const numberInfoModel = {};
      gameresult.logInfo.result.history.numbersResults.forEach(numberInfo => {
          numberInfo.listOfNumbers.forEach(numberValue => {
            const numberResult = {  
              "rank": numberInfo.rank,
              "fullNumber": numberValue,
              "twoNumber": `${numberValue[numberValue.length-2]}${numberValue[numberValue.length-1]}`,
              "numberOfUnit": numberValue[numberValue.length-1],
              "tensDigit": numberValue[numberValue.length-2],
              "countUser": 0,
              "totalBet": 0,
              "totalWin": 0
            }
            // gameresult.logInfo.result.playerLogs.find(gateInfo => gateInfo.gateId == )
            const keySaveNumberModel = `${numberResult.rank}-${numberResult.fullNumber}`;
            if (!numberResult[keySaveNumberModel]) {
              numberInfoModel[keySaveNumberModel] = numberResult;
            }
          });
      });
      gameresult.logInfo.result.playerLogs.forEach( playerInfo=> {
        playerInfo.betInfos.forEach(betInfo => {
          Object.values(numberInfoModel).forEach( numberInfoModelInfo => {
            
            const numberCompare = betInfo.exDa.betNumbers.flatMap(betNum=>{
              return betNum.numbers.map(num => `${num[num.length-2]}${num[num.length-1]}`);
            })
            
            if (numberCompare.includes(numberInfoModelInfo.twoNumber)) {
              const keySaveNumberModel = `${numberInfoModelInfo.rank}-${numberInfoModelInfo.fullNumber}`;
              numberInfoModel[keySaveNumberModel].countUser = numberInfoModel[keySaveNumberModel].countUser ? numberInfoModel[keySaveNumberModel].countUser + 1 : 1;
              numberInfoModel[keySaveNumberModel].totalBet = numberInfoModel[keySaveNumberModel].totalBet ? numberInfoModel[keySaveNumberModel].totalBet + betInfo.moneyBet : betInfo.moneyBet;
              numberInfoModel[keySaveNumberModel].totalWin = numberInfoModel[keySaveNumberModel].totalWin ? numberInfoModel[keySaveNumberModel].totalWin + betInfo.moneyWin : betInfo.moneyWin;
            };
          });
        });
      });
      const numberInfoModelFinal = Object.values(numberInfoModel);
      return new RngResultModel({
        rawMsg,
        msg : {
          serviceCategory   : gameresult.service,
          serviceId         : gameresult.serviceId,
          sessionId         : gameresult.playSessionId,
          currency          : gameresult.currency || config.DEFAULT_CURRENCY_VND,
          gameNum           : gameresult.logInfo.result.gameNum,
          tableId           : gameresult.logInfo.payload.tableId,
          sessionStartTime  : gameresult.logInfo.result.startTime,
          sessionEndTime    : gameresult.logInfo.result.endTime,
          numberResult      : numberInfoModelFinal,
          // isSkipped         : RngResultModel.ignoreRngResult(user),
        },
        transformVersion  : '1.0',
      })
    } catch (error) {
      logger.logError('RngResultModel.build has error: %s - rawMsg: %j', error.message, rawMsg);
      logger.logDebug('error: %s - rawMsg: %j', error, rawMsg);
      telegram.sendMessage(config.TELEGRAM_USER_ID, `RngResultModel.build has error: ${error.message} - rawMsg: ${JSON.stringify(rawMsg)}`);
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

module.exports = RngResultModel
const model = new RngResultModel({}); // for testing purpose only
