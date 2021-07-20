const moment = require('moment');
const _ = require('lodash');
const Command = require('../command');
const indicesNameService = require('../../../indices-name-service');
const config = require('../../../../config');

indicesNameService.setMaxSizeCache(5000);
const FISH_EVENT_MOON_CAKE_INDEX = config.ES_PREFIX + 'fish-moon-cake';

class FishEventMoonCakeCommand extends Command {
    constructor({ data }) {
        super({ data, type: 'fish-moon-cake-result' });
    }

    async execute() {
        return this._buildEsQuery();
    }

    _buildEsQuery() {
        const fishData = _.get(this, 'data.msg', {});
        
        return [
            { "index": { "_index": this._getIndexName(), "_id": this._getDocumentId(fishData)} },
            fishData
        ];
    }

    getRedisKey(timeFormat) {
        const redisTimeFormat = timeFormat || 'YYYY-MM-DD-HH';
        return `${this.type}-count-${moment(this.getData().timestamp).format(redisTimeFormat)}`
    }

    //
    _getIndexName() {
        return FISH_EVENT_MOON_CAKE_INDEX;
    }
    _getDocumentId(fishData) {
        return `${fishData.userId}-${fishData.serviceId}-${fishData.timestamp}-${fishData.gameRoundId}`;
    }
}

module.exports = FishEventMoonCakeCommand;