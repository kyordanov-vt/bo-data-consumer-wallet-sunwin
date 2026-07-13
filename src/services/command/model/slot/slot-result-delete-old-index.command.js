const _ = require('lodash');
const config = require('../../../../config');
const logger = require('../../../../lib/logger');
const moment = require('moment');

const Command = require('../command');
const { TIME_FRAME_FORMAT } = require('../../../../source/subscribe-constants');
const indicesNameService = require('../../../indices-name-service');

indicesNameService.setMaxSizeCache(5000);

const INDEX_TIME_FRAME_FORMAT = TIME_FRAME_FORMAT.WEEK;
const SLOT_RESULT_INDEX_PREFIX = config.ES_PREFIX + 'slot-result-';

class SlotResultDeleteOldIndexCommand extends Command {
    constructor({ data, isValidCommand }) {
        super({ data, type: 'slot-delete-old-index-result-count' });
        this.isValidCommand = isValidCommand || false;
    }

    isValid() {
      return this.isValidCommand
    }

    async execute() {
        return this._buildEsQuery();
    }

    static async build(data) {
      const slotResult = _.get(data, 'data.msg', {});
      const docId = SLOT_RESULT_INDEX_PREFIX + slotResult.sessionId;
      const cachedTimeStampFormated = await indicesNameService.getCachedIndexName(docId); //get index name in redis. redis store timestamp only. ex result: 202038
      const newTimeStampFormated = indicesNameService.buildIndexName('', slotResult.timestamp, INDEX_TIME_FRAME_FORMAT) // only build timestamp format => prefix is empty. ex result: 202039
      logger.logDebug('cachedTimeStampFormated vs newTimeStampFormated: %s - %s - %s', cachedTimeStampFormated, newTimeStampFormated, docId);

      const isCacheIndexName = (!cachedTimeStampFormated || cachedTimeStampFormated !== newTimeStampFormated) && !data.data.isFinished();
      const clearCacheIndexName = cachedTimeStampFormated && data.data.isFinished();
      const isDeleteOldDocument = cachedTimeStampFormated && cachedTimeStampFormated !== newTimeStampFormated;

      if (isCacheIndexName) {
        // cache latest
        const cachingIndex = cachedTimeStampFormated && (cachedTimeStampFormated > newTimeStampFormated) ? cachedTimeStampFormated : newTimeStampFormated;
        await indicesNameService.cachedIndexName(docId, cachingIndex);
      }
      if (clearCacheIndexName) {
        await indicesNameService.clearCachedIndexNameTimeout(docId);
      }
      if (isDeleteOldDocument) {
        // delete oldest
        const deletingOldIndex = cachedTimeStampFormated && (cachedTimeStampFormated < newTimeStampFormated) ? cachedTimeStampFormated : newTimeStampFormated;
        return new SlotResultDeleteOldIndexCommand({ isValidCommand: true, data : { index: SLOT_RESULT_INDEX_PREFIX + deletingOldIndex, id: slotResult.sessionId} })
      }

      return new SlotResultDeleteOldIndexCommand({ isValidCommand: false, data : {} });
    }

    async _buildEsQuery() {
      const slotResult = _.get(this, 'data', {});
      return [
        { "delete": { "_index": slotResult.index, "_id": slotResult.id} }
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

module.exports = SlotResultDeleteOldIndexCommand