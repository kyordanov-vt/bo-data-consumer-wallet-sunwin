const moment = require('moment');
const _ = require('lodash');
const Command = require('../command');
const indicesNameService = require('../../../indices-name-service');
const config = require('../../../../config');
const { TIME_FRAME_FORMAT } = require('../../../../source/subscribe-constants');

indicesNameService.setMaxSizeCache(5000);
const BATTLE_RESULT_INDEX_PREFIX = config.ES_PREFIX + 'battle-result-';
const INDEX_TIME_FRAME_FORMAT = TIME_FRAME_FORMAT.WEEK;

class BattleResultCommand extends Command {
    constructor({ data }) {
        super({ data, type: 'battle-result-count' });
    }

    async execute() {
        return this._buildEsQuery();
    }

    _buildEsQuery() {
        const battleResult = _.get(this, 'data.msg', {});
        
        return [
            { "index": { "_index": this._getIndexName(battleResult.sessionEndTime), "_id": this._getDocumentId(battleResult), "routing": battleResult.serviceId } },
            battleResult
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
        return indicesNameService.buildIndexName(BATTLE_RESULT_INDEX_PREFIX, timestamp, INDEX_TIME_FRAME_FORMAT);
    }
    _getDocumentId(battleGameResult) {
        return `${battleGameResult.userId}-${battleGameResult.sessionId}`;
    }
}

module.exports = BattleResultCommand;