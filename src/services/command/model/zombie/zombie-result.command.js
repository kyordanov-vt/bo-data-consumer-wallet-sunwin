const Command = require('../../model/command');
const indicesNameService = require('../../../indices-name-service');
const moment = require('moment');
const _ = require('lodash');
const config = require('../../../../config');

indicesNameService.setMaxSizeCache(5000);

const ZombieResultModel = require('./zombie-result.model');
const { TIME_FRAME_FORMAT } = require('../../../../source/subscribe-constants');
const ZOMBIE_RESULT_INDEX_PREFIX = config.ES_PREFIX + 'zombie-result-';
const INDEX_TIME_FRAME_FORMAT = TIME_FRAME_FORMAT.WEEK;

class ZombieResultCommand extends Command {
    constructor({ data }) {
        super({ data, type: 'zombie-result-count' });
    }

    async execute() {
        return this._buildEsQuery();
    }

    _buildEsQuery() {
        const zombieResult = _.get(this, 'data.msg', {});
        
        return [
          { "index" : { "_index" : this._getIndexName(zombieResult.timestamp), "_id" : this._getDocumentId(zombieResult), "routing" : zombieResult.serviceId}},
          zombieResult
        ];
    }

    getRedisKey(timeFormat) {
        const redisTimeFormat = timeFormat || 'YYYY-MM-DD-HH';
        return `${this.type}-${moment(this.getData().timestamp).format(redisTimeFormat)}`
    }

    processEsErr(esError) {
        // acceptable

        // retry
        if(esError.type === 'es_rejected_execution_exception') {
          return Command.ERROR_PROCESS_TYPE.RETRYABLE;
        }

        if(this.retryNumber < config.MAX_RETRY_NUMBER) {
          this.increaseRetryNumber();
          return Command.ERROR_PROCESS_TYPE.RETRYABLE;
        }

        // fail
        return Command.ERROR_PROCESS_TYPE.FAIL;
    }

    //
    _getIndexName(timestamp) { 
        return indicesNameService.buildIndexName(ZOMBIE_RESULT_INDEX_PREFIX, timestamp, INDEX_TIME_FRAME_FORMAT);
    }

    _getDocumentId(zombieResult) {
        if(zombieResult.sessionStatus === ZombieResultModel.SESSION_STATUS.ITEM_EXPIRED) {
          const expiredItemIds = zombieResult.expiredBonusDetails.map(({ id }) => id);
          return `${zombieResult.userId}-${zombieResult.serviceId}-${zombieResult.tableId}-${expiredItemIds.join('_')}-${zombieResult.timestamp}`;
        }
        return `${zombieResult.userId}-${zombieResult.serviceId}-${zombieResult.zombieId}-${zombieResult.timestamp}`;
    }
}

module.exports = ZombieResultCommand;