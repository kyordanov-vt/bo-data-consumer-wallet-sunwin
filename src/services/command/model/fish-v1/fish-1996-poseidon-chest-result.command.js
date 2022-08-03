const moment = require('moment');
const _ = require('lodash');
const Command = require('../command');
const indicesNameService = require('../../../indices-name-service');
const config = require('../../../../config');
const { TIME_FRAME_FORMAT } = require('../../../../source/subscribe-constants');

indicesNameService.setMaxSizeCache(5000);
const FISH_RESULT_INDEX_PREFIX = config.ES_PREFIX + 'fish-event-history';

class Fish1996EventHistoryCommand extends Command {
    constructor({ data }) {
      super({ data, type: 'fish-event-history' });
    }

    async execute() {
      return this._buildEsQuery();
    }

    _buildEsQuery() {
      const fish1996EventPoseidonChestResultModel = _.get(this, 'data.msg', {});
      return [
        {
          update: {
            _index: this._getIndexName(),
            _id: this._getDocumentId(fish1996EventPoseidonChestResultModel),
          },
        },
        {
          script: {
            source: `
              ctx._source.winAmt += params.winAmt;
              if (params.level != null) {
                ctx._source.level = params.level
              }
              if (params.metaData != null) {
                ctx._source.metaData = params.metaData
              }
              if (params.type != null && params.type.subType2 != null && params.type.subType3 != null) {
                ctx._source.type = params.type
              }
            `,
            lang: 'painless',
            params: fish1996EventPoseidonChestResultModel,
          },
          upsert: fish1996EventPoseidonChestResultModel,
        },
      ];
    }

    getRedisKey(timeFormat) {
      const redisTimeFormat = timeFormat || 'YYYY-MM-DD-HH';
      return `${this.type}-count-${moment(this.getData().timestamp).format(redisTimeFormat)}`
    }

    _getIndexName() {
      return FISH_RESULT_INDEX_PREFIX;
    }

    _getDocumentId(fishGameResult) {
      return `${fishGameResult.serviceId}-${fishGameResult.eventId}-${fishGameResult.sessionId}-${fishGameResult.type.subType1}-${fishGameResult.userId}`;
    }
}

module.exports = Fish1996EventHistoryCommand;