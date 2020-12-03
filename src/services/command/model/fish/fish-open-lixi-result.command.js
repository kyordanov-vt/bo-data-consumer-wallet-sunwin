const moment = require('moment');
const _ = require('lodash');
const Command = require('../command');
const indicesNameService = require('../../../indices-name-service');
const config = require('../../../../config');

indicesNameService.setMaxSizeCache(5000);
const FISH_OPEN_LIXI_INDEX = config.ES_PREFIX + 'fish-open-lixi';

class FishOpenLixiCommand extends Command {
    constructor({ data }) {
        super({ data, type: 'fish-open-lixi' });
    }

    async execute() {
        return this._buildEsQuery();
    }

    _buildEsQuery() {
        const fishResult = _.get(this, 'data.msg', {});
        
        return [
            { "index": { "_index": this._getIndexName(), "_id": this._getDocumentId(fishResult), "routing": fishResult.serviceId } },
            fishResult
        ];
    }

    getRedisKey(timeFormat) {
        const redisTimeFormat = timeFormat || 'YYYY-MM-DD-HH';
        return `${this.type}-count-${moment(this.getData().timestamp).format(redisTimeFormat)}`
    }

    processEsErr(esError) {
        // acceptable

        // retry
        if (esError.type === 'es_rejected_execution_exception') {
            return Command.ERROR_PROCESS_TYPE.RETRYABLE;
        }

        if (this.retryNumber < config.MAX_RETRY_NUMBER) {
            this.increaseRetryNumber();
            return Command.ERROR_PROCESS_TYPE.RETRYABLE;
        }

        // fail
        return Command.ERROR_PROCESS_TYPE.FAIL;
    }

    //
    _getIndexName() {
        return FISH_OPEN_LIXI_INDEX;
    }
    _getDocumentId(fishGameResult) {
        return `${fishGameResult.userId}-${fishGameResult.serviceId}-${fishGameResult.timestamp}`;
    }
}

module.exports = FishOpenLixiCommand;