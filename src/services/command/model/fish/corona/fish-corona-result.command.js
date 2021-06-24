const moment = require('moment');
const _ = require('lodash');
const Command = require('../../command');
const indicesNameService = require('../../../../indices-name-service');
const config = require('../../../../../config');

indicesNameService.setMaxSizeCache(5000);
const FISH_CORONA_INDEX = config.ES_PREFIX + 'fish-corona-event';

class FishCoronaCommand extends Command {
    constructor({ data }) {
        super({ data, type: 'fish-corona-result' });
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
        return FISH_CORONA_INDEX;
    }
    _getDocumentId(fishGameResult) {
        return `${fishGameResult.sessionId}-${fishGameResult.userId}-${fishGameResult.serviceId}-${fishGameResult.betId}-${fishGameResult.timestamp}`;
    }
}

module.exports = FishCoronaCommand;