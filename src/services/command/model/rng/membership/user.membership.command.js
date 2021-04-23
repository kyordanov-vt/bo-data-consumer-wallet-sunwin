const moment = require('moment');
const _ = require('lodash');
const Command = require('../../command');
const indicesNameService = require('../../../../indices-name-service');
const config = require('../../../../../config');
const { TIME_FRAME_FORMAT } = require('../../../../../source/subscribe-constants');

indicesNameService.setMaxSizeCache(5000);
const MEMBERSHIP_RESULT_INDEX_PREFIX = config.ES_PREFIX + 'user-membership';
const INDEX_TIME_FRAME_FORMAT = TIME_FRAME_FORMAT.WEEK;

class UserMembershipCommand extends Command {
    constructor({ data }) {
        super({ data, type: 'user-membership-count' });
    }

    async execute() {
        return this._buildEsQuery();
    }

    _buildEsQuery() {
        const membershipResult = _.get(this, 'data.msg', {}); // {"userId":"ktek_user1104","userType":"user","userBrand":"ktek","displayName":"Ktek U.1104","action":"claim","score":0,"bonus":784000,"levelInfo":{"from":{"level":6,"collectedScore":3328100000,"bonus":784000},"to":{"level":6,"collectedScore":3328100000,"bonus":0}},"details":[{"level":6,"time":1617946473174,"score":0,"scoreFrom":3328100000,"scoreTo":3328100000,"bonus":-784000,"bonusFrom":784000,"bonusTo":0}],"serviceId":"3998","exServiceId":"ktrng_3998","sessionId":"41a65cd6e98548619c84f4c14d4c54bd","gameNum":"#352832","tableId":"39981215743193","timestamp":1617946473174,"isSkipped":false}
        return [
            { "index": { "_index": this._getIndexName(membershipResult.timestamp), "_id": this._getDocumentId(membershipResult) } },
            {
                serviceId: membershipResult.serviceId,
                exServiceId: membershipResult.exServiceId,
                userId: membershipResult.userId,
                userType: membershipResult.userType,
                userBrand: membershipResult.userBrand,
                displayName: membershipResult.displayName,
                level: membershipResult.levelInfo.to.level,
                bonus: membershipResult.levelInfo.to.bonus,
                collect: membershipResult.levelInfo.to.collectedScore,
                gameNum: membershipResult.gameNum,
                lastUpdate: membershipResult.timestamp
            }
        ]
    }

    getRedisKey(timeFormat) {
        const redisTimeFormat = timeFormat || 'YYYY-MM-DD-HH';
        return `${this.type}-${moment(this.getData().timestamp).format(redisTimeFormat)}`
    }

    _getIndexName(timestamp) {
        return MEMBERSHIP_RESULT_INDEX_PREFIX;
    }
    _getDocumentId(membershipResult) {
        return `${membershipResult.serviceId}-${membershipResult.userId}`;
    }
}

module.exports = UserMembershipCommand;