const _ = require('lodash');
const config = require('../../../../../../config');
const logger = require('../../../../../../lib/logger');
const moment = require('moment');
const indicesNameService = require('../../../../../indices-name-service');

const Command = require('../../../command');
const { TIME_FRAME_FORMAT } = require('../../../../../../source/subscribe-constants');
indicesNameService.setMaxSizeCache(5000);

const INDEX_TIME_FRAME_FORMAT = TIME_FRAME_FORMAT.MONTH;
const RNG_LOTTERY_INDEX_PREFIX = config.ES_PREFIX + 'rng-lottery-';
const STATUS_END_SESSION = ['Finish', 'Cancel'];
class RngLotteryDeleteOldIndexCommand extends Command {
    constructor({ data, isValidCommand }) {
      super({ data, type: 'rng-lottery-delete-old-index' });
      this.isValidCommand = isValidCommand || false;
    }

    isValid() {
      return this.isValidCommand
    }

    async execute() {
      return this._buildEsQuery();
    }


    _getDocumentId(rngGameResult) {
      return `${rngGameResult.serviceId}-${rngGameResult.userId}-${rngGameResult.sessionId}-${rngGameResult.transactionId}-${rngGameResult.currency}-${rngGameResult.lang}`;
    }

    _getIndexName(timestamp) {
      return indicesNameService.buildIndexName(RNG_LOTTERY_INDEX_PREFIX, timestamp, INDEX_TIME_FRAME_FORMAT);
    }
    
    async build(data) {
      const rngLottery = _.get(data, 'data.msg', {});
      const docId = this._getDocumentId(rngLottery);
      const indexNameCache = await indicesNameService.getCachedIndexName(docId);
      if (STATUS_END_SESSION.includes(rngLottery.transactionStatus)) {
        if(indexNameCache) {
          await indicesNameService.clearCachedIndexNameTimeout(docId);
          return new RngLotteryDeleteOldIndexCommand({ 
            isValidCommand: true, 
            data: { 
              index: indexNameCache,
              id: docId,
            } 
          });
        }
      }
      const cachingIndex = this._getIndexName(rngLottery.timestamp);
      await indicesNameService.cachedIndexName(docId, cachingIndex);
      return new RngLotteryDeleteOldIndexCommand({ 
        isValidCommand: false,
        data : { 
          index: cachingIndex,
          id: docId,
        }
      });
    }


    async _buildEsQuery() {
      const dataDel = _.get(this, 'data', {});
      return [
        { "delete": { "_index": dataDel.index, "_id": dataDel.id } }
      ]
    }

    processEsErr(esError) {
      // acceptable
      if(esError.type === 'index_not_found_exception') {
        return Command.ERROR_PROCESS_TYPE.ACCEPTABLE;
      }

      // retry
      if(esError.type === 'es_rejected_execution_exception') {
        return Command.ERROR_PROCESS_TYPE.RETRY_AND_DELAY;
      }
      
      if(this.retryNumber < config.MAX_RETRY_NUMBER) {
        this.increaseRetryNumber();
        return Command.ERROR_PROCESS_TYPE.RETRYABLE;
      }

      // fail
      return Command.ERROR_PROCESS_TYPE.FAIL;
    }

    getRedisKey(timeFormat) {
      const redisTimeFormat = timeFormat || 'YYYY-MM-DD-HH';
      return `${this.type}-${moment(this.getData().timestamp).format(redisTimeFormat)}`
    }
}

module.exports = RngLotteryDeleteOldIndexCommand