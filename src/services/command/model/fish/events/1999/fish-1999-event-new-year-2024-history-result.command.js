const moment = require('moment');
const _ = require('lodash');
const Command = require('../../../command');
const indicesNameService = require('../../../../../indices-name-service');
const config = require('../../../../../../config');

indicesNameService.setMaxSizeCache(5000);
const FISH_EVENT_FIVE_FRUITS_INDEX = config.ES_PREFIX + 'fish-event-history';

class Fish1999EventNewYear2024HistoryCommand extends Command {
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
        return FISH_EVENT_FIVE_FRUITS_INDEX;
    }
    _getDocumentId(fishGameResult) {
        const { eventId, userId, serviceId, timestamp, type = { subType1: '' }, amount = { amount1: 0 } } = fishGameResult;
        return `${serviceId}-${eventId}-${userId}-${timestamp}-${type.subType1}-${amount.amount1}`;
    }
}

module.exports = Fish1999EventNewYear2024HistoryCommand;