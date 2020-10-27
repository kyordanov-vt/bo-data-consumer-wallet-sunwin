const _ = require('lodash');
const momentTz = require('moment-timezone');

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

        const action = gameresult.action;
        switch (action) {
            case ZOMBIE_ACTION.WINGOLD:
                msgList = await ZombieTopWinnerModel.collectZombieTopWinner(gameresult);
                break;
            default:
                break;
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
        // const { userBrand } = await userService.populateBasicUser({ userId: gameresult.userId });
        for(const betDetail of gameresult.logInfo.result.betDetails){
          topWinnerZombieList.push({
            serviceId: gameresult.internal,
            userId : gameresult.userId,
            userType : (gameresult.userType || 'USER').toLowerCase(),
            dt : momentTz(gameresult.timeUTC).tz("Asia/Ho_Chi_Minh").format("YYYY-MM-DD"),
            totalBet : betDetail.betAmt,
            totalWin : 0,
            totalWinLoss : 0 - gameresult.logInfo.result.betAmt,
            zombieId : gameresult.logInfo.result.zombieId,
            betId : betDetail.betId,
            roomKind : gameresult.logInfo.result.roomKind || null,
            countWin : betDetail.isSkill ? 1 : 0,
            count : 1
          })
        }
        return topWinnerZombieList
    }
}

module.exports = ZombieTopWinnerModel;