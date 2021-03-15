const _ = require('lodash');
const momentTz = require('moment-timezone');

const logger = require('../../../../lib/logger');
const telegram = require('../../../../lib/telegram');
const config = require('../../../../config');

const ZOMBIE_ACTION = {
    TIME_OUT_ITEM: 'timeoutItem',
    WINGOLD: 'wingold'
}

class ZombieTopWinnerModel {
    constructor(data) {
        Object.assign(this, data);
    }

    static async build(gameresult, rawMsg) {
        let msgList = [];
        try {
            const action = gameresult.action;
            switch (action) {
                case ZOMBIE_ACTION.WINGOLD:
                    msgList = await ZombieTopWinnerModel.collectZombieTopWinner(gameresult);
                    break;
                default:
                    break;
            }
        } catch (err) {
            logger.logError('ZombieTopWinnerModel.build has error: %s - rawMsg: %j', err.message, rawMsg);
            logger.logDebug('error: %s - rawMsg: %j', err, rawMsg);
            telegram.sendMessage(config.TELEGRAM_USER_ID, `ZombieTopWinnerModel.build has error: ${err.message} - rawMsg: ${JSON.stringify(rawMsg)}`);
            return [];
        }
        return msgList.map(msg=>{
            return new ZombieTopWinnerModel({
                  rawMsg,
                  msg,
                  transformVersion: '1.0',
              });
          })
    }
    
    static async collectZombieTopWinner(gameresult){
        let topWinnerZombieList = [];
        gameresult = gameresult || {};
        gameresult.logInfo = gameresult.logInfo || {};
        gameresult.logInfo.result = gameresult.logInfo.result || {};
        for(const betDetail of gameresult.logInfo.result.betDetails){
            topWinnerZombieList.push({
                serviceId: gameresult.internal,
                userId : gameresult.userId,
                userType : (gameresult.userType || 'USER').toLowerCase(),
                dt : momentTz(gameresult.timeUTC).tz("Asia/Ho_Chi_Minh").format("YYYY-MM-DD"),
                totalBet : betDetail.betAmt,
                totalWin : betDetail.goldReward,
                totalWinLoss : betDetail.goldReward - betDetail.betAmt,
                zombieKind : gameresult.logInfo.result.zombieKind,
                betId : betDetail.betId,
                roomKind : gameresult.logInfo.result.roomKind || null,
                countWin : betDetail.isKillZoombie ? 1 : 0,
                count : 1
            })
        }
        if (gameresult.logInfo.result.bonusDetails && gameresult.logInfo.result.bonusDetails.item) {
            for(const bonusDetail of gameresult.logInfo.result.bonusDetails.item){
                topWinnerZombieList.push({
                    serviceId: gameresult.internal,
                    userId : gameresult.userId,
                    userType : (gameresult.userType || 'USER').toLowerCase(),
                    dt : momentTz(gameresult.timeUTC).tz("Asia/Ho_Chi_Minh").format("YYYY-MM-DD"),
                    totalBet : 0,
                    totalWin : bonusDetail.bullet,
                    totalWinLoss : bonusDetail.bullet,
                    zombieKind : 'item-' + bonusDetail.id,
                    betId : 0,
                    roomKind : gameresult.logInfo.result.roomKind || null,
                    countWin : 1,
                    count : 1
                })
            }
        }

        let helper = {}; //group data
        topWinnerZombieList = topWinnerZombieList.length > 0 ? topWinnerZombieList.reduce(function (r, o) {
            var key = o.serviceId + '-' + o.userId + '-' + o.dt + '-' + o.zombieKind + '-' + o.betId + '-' + o.roomKind;
            if (!helper[key]) {
                helper[key] = Object.assign({}, o);
                r.push(helper[key]);
            } else {
                helper[key].count+=o.count;
                helper[key].countWin+=o.countWin;
                helper[key].totalBet+=o.totalBet;
                helper[key].totalWin+=o.totalWin;
                helper[key].totalWinLoss+=o.totalWinLoss;
            }
            return r;
        }, []) : [];
        return topWinnerZombieList
    }
}

module.exports = ZombieTopWinnerModel;