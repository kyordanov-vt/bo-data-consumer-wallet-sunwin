const _ = require('lodash');
const momentTz = require('moment-timezone');
const logger = require('../../../../lib/logger');
const telegram = require('../../../../lib/telegram');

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
                fGroup: gameResult.logInfo.result.history.fGroup
              }
            })
          })
        }

        // return users.map( (user) => {
        //   return new BattleResultModel({
        //     rawMsg,
        //     msg : {
        //       ...user,
        //       serviceCategory   : gameResult.service,
        //       serviceId,
        //       sessionId         : gameResult.playSessionId,
        //       gameNum           : gameResult.logInfo.result.gameNum,
        //       tableId           : gameResult.logInfo.payload.tableId,
        //       sessionStartTime  : gameResult.logInfo.result.startTime,
        //       sessionEndTime    : gameResult.logInfo.result.endTime,
        //       sessionResult,
        //       matchStartTime,
        //       fighterIds,
        //       isSkipped: BattleResultModel.ignoreBattleResult(user),
        //     },
        //     transformVersion  : '1.0',
        //   })
        // })
      } catch (error) {
        logger.logError('BattleResultModel.build has error: %s - rawMsg: %j', err.message, rawMsg);
        logger.logDebug('error: %s - rawMsg: %j', err, rawMsg);
        telegram.sendMessage(`BattleResultModel.build has error: ${err.message} - rawMsg: ${JSON.stringify(rawMsg)}`);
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