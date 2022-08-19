const moment = require('moment');
const _ = require('lodash');
const Command = require('../command');
const indicesNameService = require('../../../indices-name-service');
const config = require('../../../../config');
const { TIME_FRAME_FORMAT } = require('../../../../source/subscribe-constants');
const FishResultValidator = require('./validate/fish-result/fish-result-validator');

indicesNameService.setMaxSizeCache(5000);
const FISH_RESULT_INDEX_PREFIX = config.ES_PREFIX + 'fish-result-';
const INDEX_TIME_FRAME_FORMAT = TIME_FRAME_FORMAT.WEEK;

class FishResultCommand extends Command {
    constructor({ data }) {
        super({ data, type: 'fish-result' });
    }

    async execute() {
        return this._buildEsQuery();
    }

    _buildEsQuery() {
        const fishResult = _.get(this, 'data.msg', {});
        
        if (1660910400000 < fishResult.timestamp && fishResult.timestamp < 1661101200000) { // support prod event lan ngu 1990
            return [
                { "index": { "_index": this._getIndexName(fishResult.timestamp) + "-v2", "_id": this._getDocumentId(fishResult) } },
                fishResult
            ];
        }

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
        return `${fishGameResult.userId}-${fishGameResult.serviceId}-${fishGameResult.timestamp}-${fishGameResult.sessionType}-${fishGameResult.refFishId}-${this.getKafkaId()}`;
    }

    validateData() {
        return FishResultValidator.validate(this.data);
    }

    getCommandName() {
        const fishResult = _.get(this, 'data.msg', {});
        return 'FishResultCommand-' + fishResult.serviceId;
    }
}

module.exports = FishResultCommand;