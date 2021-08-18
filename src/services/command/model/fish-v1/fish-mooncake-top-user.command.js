const moment = require('moment');
const _ = require('lodash');
const Command = require('../command');
const indicesNameService = require('../../../indices-name-service');
const config = require('../../../../config');
const { TIME_FRAME_FORMAT } = require('../../../../source/subscribe-constants');

indicesNameService.setMaxSizeCache(5000);
const FISH_RESULT_INDEX_PREFIX = config.ES_PREFIX + 'fish-mooncake-top-user';
const INDEX_TIME_FRAME_FORMAT = TIME_FRAME_FORMAT.WEEK;

class FishMoonCakeTopUserCommand extends Command {
    constructor({ data }) {
        super({ data, type: 'fish-mooncake-top-user-' });
    }

    async execute() {
        return this._buildEsQuery();
    }

    _buildEsQuery() {
        const fishMoonCakeTopUserResult = _.get(this, 'data.msg', {});
        
        return [
            { "index": { "_index": this._getIndexName(), "_id": this._getDocumentId(fishMoonCakeTopUserResult) } },
            fishMoonCakeTopUserResult
        ];
    }

    getRedisKey(timeFormat) {
        const redisTimeFormat = timeFormat || 'YYYY-MM-DD-HH';
        return `${this.type}-count-${moment(this.getData().timestamp).format(redisTimeFormat)}`
    }

    //
    _getIndexName() {
        return FISH_RESULT_INDEX_PREFIX;
    }

    _getDocumentId(fishGameResult) {
        return `${fishGameResult.userId}-${fishGameResult.serviceId}-${fishGameResult.timestamp}-${this.getKafkaId()}`;
    }
}

module.exports = FishMoonCakeTopUserCommand;