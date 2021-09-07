const moment = require('moment');
const _ = require('lodash');
const Command = require('../command');
const indicesNameService = require('../../../indices-name-service');
const config = require('../../../../config');
const { TIME_FRAME_FORMAT } = require('../../../../source/subscribe-constants');

indicesNameService.setMaxSizeCache(5000);
const FISH_RESULT_INDEX_PREFIX = config.ES_PREFIX + 'fish-event-xmas-user-exchange';
const INDEX_TIME_FRAME_FORMAT = TIME_FRAME_FORMAT.WEEK;

class FishEventXmas21ExchangeCommand extends Command {
    constructor({ data }) {
        super({ data, type: 'fish-event-xmas-user-exchange-' });
    }

    async execute() {
        return this._buildEsQuery();
    }

    _buildEsQuery() {
        const fishEventXmas21ExchangeResult = _.get(this, 'data.msg', {});
        
        return [
            { "index": { "_index": this._getIndexName(), "_id": this._getDocumentId(fishEventXmas21ExchangeResult) } },
            fishEventXmas21ExchangeResult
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

module.exports = FishEventXmas21ExchangeCommand;