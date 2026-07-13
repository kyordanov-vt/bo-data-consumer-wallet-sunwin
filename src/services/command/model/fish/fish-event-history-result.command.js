const moment = require('moment');
const _ = require('lodash');
const Command = require('../command');
const indicesNameService = require('../../../indices-name-service');
const config = require('../../../../config');

indicesNameService.setMaxSizeCache(5000);
const FISH_EVENT_HISTORY = config.ES_PREFIX + 'fish-event-history';

class FishEventHistoryCommand extends Command {
    constructor({ data }) {
        super({ data, type: 'fish-event-history' });
    }

    async execute() {
        return this._buildEsQuery();
    }

    _buildEsQuery() {
        const fishResult = _.get(this, 'data.msg', {});
        
        return [
            { "index": { "_index": this._getIndexName(), "_id": this._getDocumentId(fishResult)} },
            fishResult
        ];
    }

    getRedisKey(timeFormat) {
        const redisTimeFormat = timeFormat || 'YYYY-MM-DD-HH';
        return `${this.type}-count-${moment(this.getData().timestamp).format(redisTimeFormat)}`
    }

    //
    _getIndexName() {
        return FISH_EVENT_HISTORY;
    }
    _getDocumentId(fishGameResult) {
        const subtype3 = (fishGameResult.type && fishGameResult.type.subtype3) || ''; //other keys from event
        return `${fishGameResult.eventId}-${fishGameResult.userId}-${fishGameResult.serviceId}-${fishGameResult.currency || ''}-${fishGameResult.timestamp}-${subtype3}-${this.getKafkaId()}`;
    }
}

module.exports = FishEventHistoryCommand;