const moment = require('moment');
const _ = require('lodash');
const Command = require('../command');
const indicesNameService = require('../../../indices-name-service');
const config = require('../../../../config');
const { TIME_FRAME_FORMAT } = require('../../../../source/subscribe-constants');

indicesNameService.setMaxSizeCache(5000);
const SLOT_RESULT_INDEX_PREFIX = config.ES_PREFIX + 'slot-result-';
const INDEX_TIME_FRAME_FORMAT = TIME_FRAME_FORMAT.WEEK;

class SlotResultCommand extends Command {
    constructor({ data }) {
        super({ data, type: 'slot-result-count' });
    }

    async execute() {
        return this._buildEsQuery();
    }

    _buildEsQuery() {
        const slotResult = _.get(this, 'data.msg', {});
        const data = {
            sessionId: slotResult.sessionId,
            serviceId: slotResult.serviceId,
            timestamp: slotResult.timestamp,
            sessionStatus: slotResult.sessionStatus,
            userId: slotResult.userId,
            userType: slotResult.userType,
            userBrand: slotResult.userBrand,
            betId: slotResult.betId,
            totalBetAmount: slotResult.totalBetAmount,
            totalWinAmount: slotResult.totalWinAmount,
            totalWinloss: slotResult.totalWinloss,
            totalNormalWinAmount: slotResult.totalNormalWinAmount,
            totalFreeWinAmount: slotResult.totalFreeWinAmount,
            totalBonusWinAmount: slotResult.totalBonusWinAmount,
            totalJpWinAmount: slotResult.totalJpWinAmount,
            totalJpWinIds: slotResult.totalJpWinIds,
            bettingLines: slotResult.bettingLines,
            betDenom: slotResult.betDenom,
            freeGameTotal: slotResult.freeGameTotal,
            bonusGameTotal: slotResult.bonusGameTotal,
            promotion: slotResult.promotion,
            psRefId : slotResult.psRefId,
            level : slotResult.level
          };
          
          return [
            {
              update: {
                _index: this._getIndexName(data.timestamp),
                _id: slotResult.sessionId,
                routing: slotResult.serviceId,
              },
            },
            {
              script: {
                source: `if (ctx._source.timestamp < params.data.timestamp) { ctx._source = params.data }`,
                lang: "painless",
                params: { data },
              },
              upsert: data
            },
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
        return indicesNameService.buildIndexName(SLOT_RESULT_INDEX_PREFIX, timestamp, INDEX_TIME_FRAME_FORMAT);
    }
}

module.exports = SlotResultCommand;