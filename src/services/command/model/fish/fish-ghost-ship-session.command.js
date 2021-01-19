const moment = require('moment');
const _ = require('lodash');
const Command = require('../command');
const indicesNameService = require('../../../indices-name-service');
const config = require('../../../../config');
const { TIME_FRAME_FORMAT } = require('../../../../source/subscribe-constants');

indicesNameService.setMaxSizeCache(5000);
const FISH_RESULT_INDEX_PREFIX = config.ES_PREFIX + 'fish-ghost-ship-session-';
const INDEX_TIME_FRAME_FORMAT = TIME_FRAME_FORMAT.WEEK;

class FishGhostShipSessionCommand extends Command {
    constructor({ data }, commandManger) {
        super({ data, type: 'fish-ghost-ship-session' });
        this.commandManger = commandManger;
    }

    async execute() {
        return this._buildEsQuery();
    }

    async _buildEsQuery() {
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
        return indicesNameService.buildIndexName(FISH_RESULT_INDEX_PREFIX, timestamp, INDEX_TIME_FRAME_FORMAT);
    }
    _getDocumentId(fishGameResult) {
        return `${fishGameResult.serviceId}-${fishGameResult.tableType}-${fishGameResult.deskId}-${fishGameResult.ghostShipId}-${fishGameResult.timestamp}`;
    }
}

module.exports = FishGhostShipSessionCommand;