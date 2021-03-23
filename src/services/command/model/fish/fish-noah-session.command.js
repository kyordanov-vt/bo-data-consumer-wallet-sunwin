const moment = require('moment');
const _ = require('lodash');
const Command = require('../command');
const indicesNameService = require('../../../indices-name-service');
const config = require('../../../../config');
const { TIME_FRAME_FORMAT } = require('../../../../source/subscribe-constants');

indicesNameService.setMaxSizeCache(5000);
const FISH_RESULT_INDEX_PREFIX = config.ES_PREFIX + 'fish-noah-session-';
const INDEX_TIME_FRAME_FORMAT = TIME_FRAME_FORMAT.WEEK;

class FishNoahSessionCommand extends Command {
    constructor({ data }) {
        super({ data, type: 'fish-noah-session-' });
    }

    async execute() {
        return this._buildEsQuery();
    }

    _buildEsQuery() {
        const fishNoahResult = _.get(this, 'data.msg', {});
        
        return [
            { "index": { "_index": this._getIndexName(fishNoahResult.timestamp), "_id": fishNoahResult.noahId } },
            fishNoahResult
        ];
    }

    getRedisKey(timeFormat) {
        const redisTimeFormat = timeFormat || 'YYYY-MM-DD-HH';
        return `${this.type}-count-${moment(this.getData().timestamp).format(redisTimeFormat)}`
    }

    //
    _getIndexName(timestamp) {
        return indicesNameService.buildIndexName(FISH_RESULT_INDEX_PREFIX, timestamp, INDEX_TIME_FRAME_FORMAT);
    }
}

module.exports = FishNoahSessionCommand;