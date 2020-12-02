const moment = require('moment');
const _ = require('lodash');
const Command = require('../../command');
const indicesNameService = require('../../../../indices-name-service');
const config = require('../../../../../config');
const { TIME_FRAME_FORMAT } = require('../../../../../source/subscribe-constants');

indicesNameService.setMaxSizeCache(5000);
const RNG_SESSION_INDEX_PREFIX = config.ES_PREFIX + 'rng-session-result-';
const INDEX_TIME_FRAME_FORMAT = TIME_FRAME_FORMAT.WEEK;

class RngSessionCommand extends Command {
    constructor({ data }) {
        super({ data, type: 'rng-session' });
    }

    async execute() {
        return this._buildEsQuery();
    }

    _buildEsQuery() {
        const rngResult = _.get(this, 'data.msg', {});
        return [
            { "index": { "_index": this._getIndexName(rngResult.endTime), "_id": rngResult.sessionId, "routing": rngResult.serviceId } },
            rngResult
        ]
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
    _getIndexName(timestamp) {
        return indicesNameService.buildIndexName(RNG_SESSION_INDEX_PREFIX, timestamp, INDEX_TIME_FRAME_FORMAT);
    }
    _getDocumentId(rngGameResult) {
        if (rngGameResult.serviceId == '3993') {
            return `${rngGameResult.userId}-${rngGameResult.sessionId}-${rngGameResult.meta['3993'].ticketId}`;
        }
        return `${rngGameResult.userId}-${rngGameResult.sessionId}`;
    }
}

module.exports = RngSessionCommand;