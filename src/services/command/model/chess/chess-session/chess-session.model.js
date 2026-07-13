const _ = require('lodash');
const { minusNumberWithDecimal } = require('../../../../../lib/utils');
const userService = require('../../../../user-service');


class ChessSessionModel {
    constructor(data) {
        Object.assign(this, data);
    }

    static async build(data = {}, rawMsg) {
        const sessionId = data.playSessionId || '';
        const serviceId = data.internal || '';
        const exServiceId = data.service || '';
        const betAmount = _.get(data, 'logInfo.result.tienBan', 0);
        const tableType = _.get(data, 'logInfo.result.tableType', 0);
        const startType = _.get(data, 'logInfo.result.startType', '');
        const sessionStartTime = _.get(data, 'logInfo.result.startTime', 0);
        const sessionEndTime = _.get(data, 'logInfo.result.endTime', 0);
        const sessionDurationTime = minusNumberWithDecimal(sessionEndTime, sessionStartTime);
        const totalContributeTime = _.get(data, 'logInfo.result.details.totalContributeTime', 0);
        const stepCount = _.get(data, 'logInfo.result.details.step', 0);
        const taxDetail = _.get(data, 'logInfo.result.totalTax', {
            win: 0,
            pieces: 0,
            theco: 0,
            total: 0
        });

        const winner = _.get(data, 'logInfo.result.currentResultObj.userWin', '');
        let sessionStatus = '';

        if (winner) {
            sessionStatus = 'win/lose';
        } else {
            sessionStatus = 'draw';
        }

        const users = _.get(data, 'logInfo.result.playerLogs', []);
        const betInfosPromises = users.map(async (user) => {
            const userInfo = await userService.getUserById(user.playerId);
            
            return {
                userId: _.get(userInfo, 'userId', ''),
                userType: _.get(user, 'playerType', ''),
                userBrand: _.get(userInfo, 'brandId', ''),
                betAmount: _.get(user, 'playerMoney.betMoney', 0),
                totalBetAmount: _.get(user, 'totalBet', 0),
                totalWinAmount: _.get(user, 'totalWin', 0),
                winloss: _.get(user, 'playerMoney.winloss', 0)
            };
        });

        const betInfos = await Promise.all(betInfosPromises);

        return {
            rawMsg,
            msg: {
                sessionId,
                serviceId,
                exServiceId,
                betAmount,
                tableType,
                startType,
                sessionStartTime,
                sessionEndTime,
                sessionDurationTime,
                totalContributeTime,
                sessionStatus,
                stepCount,
                taxDetail,
                betInfos
            },
            transformVersion  : '1.0', 
        };
    }
}

module.exports = ChessSessionModel;
