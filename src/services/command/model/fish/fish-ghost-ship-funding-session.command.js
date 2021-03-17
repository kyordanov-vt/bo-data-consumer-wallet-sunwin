const moment = require('moment');
const _ = require('lodash');
const Command = require('../command');
const indicesNameService = require('../../../indices-name-service');
const config = require('../../../../config');
const { TIME_FRAME_FORMAT } = require('../../../../source/subscribe-constants');

indicesNameService.setMaxSizeCache(5000);
const FISH_GHOST_SHIP_SESSION_INDEX_PREFIX = config.ES_PREFIX + 'fish-funding-session-';
const INDEX_TIME_FRAME_FORMAT = TIME_FRAME_FORMAT.WEEK;

class FishGhostShipFundingSessionCommand extends Command {
    constructor({ data }) {
        super({ data, type: 'fish-funding-session' });
    }

    async execute() {
        return this._buildEsQuery();
    }

    _buildEsQuery() {
        const fishResult = _.get(this, 'data.msg', {});
        
        return [
            { "index": { "_index": this._getIndexName(fishResult.timestamp), "_id": this._getDocumentId(fishResult) } },
            fishResult
        ];
    }

    getRedisKey(timeFormat) {
        const redisTimeFormat = timeFormat || 'YYYY-MM-DD-HH';
        return `${this.type}-count-${moment(this.getData().timestamp).format(redisTimeFormat)}`
    }

    //
    _getIndexName(timestamp) {
        return indicesNameService.buildIndexName(FISH_GHOST_SHIP_SESSION_INDEX_PREFIX, timestamp, INDEX_TIME_FRAME_FORMAT);
    }
    _getDocumentId(fishGhostShipFundingSession) {
        return `${fishGhostShipFundingSession.serviceId}-${fishGhostShipFundingSession.tableType}-${fishGhostShipFundingSession.type}-${fishGhostShipFundingSession.id}-${fishGhostShipFundingSession.endTime}`;
    }
}

module.exports = FishGhostShipFundingSessionCommand;