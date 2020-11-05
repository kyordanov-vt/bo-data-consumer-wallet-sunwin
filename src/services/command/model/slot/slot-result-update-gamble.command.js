const _ = require('lodash');
const moment = require('moment');

const esClient = require('../../../../lib/elastic').getESClient();
const Command = require('../command');
const config = require('../../../../config');
const indicesNameService = require('../../../indices-name-service');

indicesNameService.setMaxSizeCache(5000);

class SlotResultUpdateGambleCommand extends Command {
  constructor({ data }) {
    super({ data, type: 'slot-update-gameble-result-count' });
  }

  async execute() {
    return this._buildEsQuery();
  }

  async _buildEsQuery() {
    const slotResult = _.get(this, 'data.msg', {});
    if (slotResult.level > 0) {
      const response = await esClient.search({
        index: 'slot-result',
        type: 'log',
        body: {
          "query": {
            "bool": {
              "filter": [{ "term": { "sessionId": slotResult.psRefId } }],
            }
          },
          "from": 0,
          "size": 1,
        }
      });

      const hits = _.get(response, 'body.hits.hits', []);
      if (hits.length === 0) return [];

      const psRefIdIndex = hits[0]._index;

      const gambleInfo = {
        level: slotResult.level,
        status: slotResult.sessionStatus,
        totalBetAmount: slotResult.totalBetAmount,
        totalWinAmount: slotResult.totalWinAmount,
      }

      return [
        {
          update: {
            _index: psRefIdIndex,
            _id: slotResult.psRefId,
            routing: slotResult.serviceId,
          },
        },
        {
          script: {
            source: `if(ctx._source.gambleInfo == null || ctx._source.gambleInfo != null && (ctx._source.gambleInfo.level == null ||  ctx._source.gambleInfo.level < params.data.level)) {ctx._source.gambleInfo = params.data;}`,
            lang: "painless",
            params: { data: gambleInfo },
          },
        }
      ]
    }
  }

  getRedisKey(timeFormat) {
    const redisTimeFormat = timeFormat || 'YYYY-MM-DD-HH';
    return `${this.type}-${moment(this.getData().timestamp).format(redisTimeFormat)}`
  }

  processEsErr(esError) {
    // acceptable
    if(esError.type === 'index_not_found_exception') {
      return Command.ERROR_PROCESS_TYPE.ACCEPTABLE;
    }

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
}

module.exports = SlotResultUpdateGambleCommand