const moment = require('moment');
const _ = require('lodash');
const Command = require('../../command');
const indicesNameService = require('../../../../indices-name-service');
const config = require('../../../../../config');
const { TIME_FRAME_FORMAT } = require('../../../../../source/subscribe-constants');

indicesNameService.setMaxSizeCache(5000);
const MEMBERSHIP_RESULT_INDEX_PREFIX = config.ES_PREFIX + 'membership-';
const INDEX_TIME_FRAME_FORMAT = TIME_FRAME_FORMAT.WEEK;

class MembershipCommand extends Command {
    constructor({ data }) {
        super({ data, type: 'rng-result-count' });
    }

    async execute() {
        return this._buildEsQuery();
    }

    _buildEsQuery() {
        const membershipResult = _.get(this, 'data.msg', {});
        return [
            { "index": { "_index": this._getIndexName(membershipResult.timestamp), "_id": this._getDocumentId(membershipResult) } },
            membershipResult
        ]
    }

    getRedisKey(timeFormat) {
        const redisTimeFormat = timeFormat || 'YYYY-MM-DD-HH';
        return `${this.type}-${moment(this.getData().timestamp).format(redisTimeFormat)}`
    }

    //
    _getIndexName(timestamp) {
        return indicesNameService.buildIndexName(MEMBERSHIP_RESULT_INDEX_PREFIX, timestamp, INDEX_TIME_FRAME_FORMAT);
    }
    _getDocumentId(membershipResult) {
        return `${membershipResult.userId}-${membershipResult.sessionId}-${membershipResult.timestamp}`;
    }
}

module.exports = MembershipCommand;