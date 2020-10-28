const Command = require('../command');
const indicesNameService = require('../../../indices-name-service');
const moment = require('moment');
const _ = require('lodash');
const config = require('../../../../config');

indicesNameService.setMaxSizeCache(5000);

const { TIME_FRAME_FORMAT } = require('../../../../source/subscribe-constants');
const ZOMBIE_LIABILITY_INDEX_PREFIX = config.ES_PREFIX + 'zombie-liability-';
const INDEX_TIME_FRAME_FORMAT = TIME_FRAME_FORMAT.WEEK;

class ZombieLiabilityCommand extends Command {
    constructor({ data }) {
        super({ data, type: 'zombie-liability' });
    }

    async execute() {
        return this._buildEsQuery();
    }

    _buildEsQuery() {
        const zombieLiabilityData = _.get(this, 'data.msg', {});

        const totalRemained = zombieLiabilityData.totalBonus - zombieLiabilityData.totalUsed - zombieLiabilityData.totalExpired;

        return [
          {
            update: {
              _index: this._getIndexName(zombieLiabilityData.date),
              _id: this._getDocumentId(zombieLiabilityData.serviceId, zombieLiabilityData.userId,zombieLiabilityData.itemId, zombieLiabilityData.date),
              routing: zombieLiabilityData.serviceId,
            },
          },
          {
            script: {
              source: `ctx._source.totalBonus = ctx._source.totalBonus + params.totalBonus; ctx._source.totalUsed = ctx._source.totalUsed + params.totalUsed; ctx._source.totalExpired = ctx._source.totalExpired + params.totalExpired; ctx._source.totalRemained = ctx._source.totalYesterdayRemained + ctx._source.totalBonus - ctx._source.totalUsed - ctx._source.totalExpired; if(ctx._source.totalRemained < 0) {ctx._source.totalRemained = 0}; if(ctx._source.expiredAt < params.expiredAt) { ctx._source.expiredAt = params.expiredAt; }`,
              lang: "painless",
              params: { ...zombieLiabilityData },
            },
            upsert: {
              ...zombieLiabilityData,
              totalRemained: totalRemained > 0 ? totalRemained : 0,
              totalYesterdayRemained: 0
            }
          }
        ]
    }

    getRedisKey(timeFormat) {
        const redisTimeFormat = timeFormat || 'YYYY-MM-DD-HH';
        return `${this.type}-count-${moment(this.getData().timestamp).format(redisTimeFormat)}`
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
        return indicesNameService.buildIndexName(ZOMBIE_LIABILITY_INDEX_PREFIX, timestamp, INDEX_TIME_FRAME_FORMAT);
    }

    _getDocumentId(serviceId, userId, itemId, date) {
      return `${serviceId}-${userId}-${itemId}-${date}`;
    }

    getUniqSessionId() {
      const zombieLiability = this.data || {}; 
      return `${this.type}-${zombieLiability.sessionId}`;
    }
}

module.exports = ZombieLiabilityCommand;