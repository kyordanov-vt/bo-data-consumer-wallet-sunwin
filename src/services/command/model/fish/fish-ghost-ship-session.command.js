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
    constructor({ data }) {
        super({ data, type: 'fish-ghost-ship-session' });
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

     // TODO: remove in staging
    processEsErr(esError) {
        // acceptable

        // retry
        if(esError.type === 'es_rejected_execution_exception') {
          return Command.ERROR_PROCESS_TYPE.RETRY_AND_DELAY;
        }

        if(this.retryNumber < config.MAX_RETRY_NUMBER) {
          this.increaseRetryNumber();
          return Command.ERROR_PROCESS_TYPE.RETRYABLE;
        }

        // remove in staging
        return Command.ERROR_PROCESS_TYPE.ACCEPTABLE;

        // fail
        return Command.ERROR_PROCESS_TYPE.FAIL;
    }

    //
    _getIndexName(timestamp) {
        return indicesNameService.buildIndexName(FISH_RESULT_INDEX_PREFIX, timestamp, INDEX_TIME_FRAME_FORMAT);
    }
    _getDocumentId(fishGameResult) {
        return `${fishGameResult.serviceId}-${fishGameResult.ghostShipId}-${fishGameResult.timestamp}`;
    }
}

module.exports = FishGhostShipSessionCommand;