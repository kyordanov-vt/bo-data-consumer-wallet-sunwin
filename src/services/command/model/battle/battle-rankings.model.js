const _ = require('lodash');
const momentTz = require('moment-timezone');
const logger = require('../../../../lib/logger');
const telegram = require('../../../../lib/telegram');
const config = require('../../../../config');

class BattleRankingsModel {
    constructor(data) {
      Object.assign(this, data);
    }

    static async build(gameResult, rawMsg) {
      try {
        gameResult = gameResult || {};
        gameResult.logInfo = gameResult.logInfo || {};
        gameResult.logInfo.result = gameResult.logInfo.result || {};
        gameResult.logInfo.result.history = gameResult.logInfo.result.history || {};

        const serviceId = gameResult.internal;
        let timeByWeek = momentTz(gameResult.logInfo.result.endTime)
              .tz("Asia/Ho_Chi_Minh")
              .format("YYYYWW");

        if(gameResult.logInfo.result.history && gameResult.logInfo.result.history.fighterIds){
          return (gameResult.logInfo.result.history.fighterIds || []).map( (fighter) => {
            let status = fighter == gameResult.logInfo.result.history.fighterIdWin ? 'win' : gameResult.logInfo.result.history.fighterIdWin == 0 ? 'draw' : 'lose'
            return new BattleRankingsModel({
              rawMsg,
              msg: {
                serviceId,
                fighterId: fighter,
                status,
                countWinChain: status == 'win' ? 1 : 0,
                countWinChainMax: status == 'win' ? 1 : 0,
                countWin: status == 'win' ? 1 : 0,
                count: 1,
                wt: timeByWeek,
                fGroup: gameResult.logInfo.result.history.fGroup,
                endTime: gameResult.logInfo.result.endTime
              }
            })
          })
        } else {
          return [];
        }
      } catch (error) {
        logger.logError('BattleResultModel.build has error: %s - rawMsg: %j', error.message, rawMsg);
        logger.logDebug('error: %s - rawMsg: %j', error, rawMsg);
        telegram.sendMessage(config.TELEGRAM_USER_ID, `BattleResultModel.build has error: ${error.message} - rawMsg: ${JSON.stringify(rawMsg)}`);
        return [];
      }
    }

    isSkipped() {
      return this.msg.isSkipped;
    }

    static ignoreBattleResult(user) {
      const userType = user.userType ? user.userType.toLowerCase() : '';
      return userType === 'bot';
    }
}

module.exports = BattleRankingsModel