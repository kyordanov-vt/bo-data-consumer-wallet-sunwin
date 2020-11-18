const moment = require('moment');
const _ = require('lodash');
const Command = require('../command');
const indicesNameService = require('../../../indices-name-service');
const config = require('../../../../config');
const { TIME_FRAME_FORMAT } = require('../../../../source/subscribe-constants');

indicesNameService.setMaxSizeCache(5000);
const CARD_RESULT_INDEX_PREFIX = config.ES_PREFIX + 'card-result-';
const INDEX_TIME_FRAME_FORMAT = TIME_FRAME_FORMAT.WEEK;

class CardResultCommand extends Command {
    constructor({ data }) {
        super({ data, type: 'card-result-count' });
    }

    async execute() {
        return this._buildEsQuery();
    }

    _buildEsQuery() {
        const cardResult = _.get(this, 'data.msg', {});
        
        return [
            { "index": { "_index": this._getIndexName(cardResult.sessionEndTime), "_id": this._getDocumentId(cardResult), "routing": cardResult.serviceId } },
            cardResult
        ];
    }

    getRedisKey(timeFormat) {
        const redisTimeFormat = timeFormat || 'YYYY-MM-DD-HH';
        return `${this.type}-${moment(this.getData().timestamp).format(redisTimeFormat)}`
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
        return indicesNameService.buildIndexName(CARD_RESULT_INDEX_PREFIX, timestamp, INDEX_TIME_FRAME_FORMAT);
    }
    _getDocumentId(cardGameResult) {
        return `${cardGameResult.userId}-${cardGameResult.sessionId}`;
    }
}

module.exports = CardResultCommand;