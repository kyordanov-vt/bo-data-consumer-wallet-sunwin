const moment = require('moment');
const _ = require('lodash');
const Command = require('../../command');
const indicesNameService = require('../../../../indices-name-service');
const config = require('../../../../../config');

indicesNameService.setMaxSizeCache(5000);
const FISH_RESULT_INDEX_PREFIX = config.ES_PREFIX + 'fish-event-mission-history';

class Fish1993EventGrandFestiveMissionHistoryCommand extends Command {
    constructor({ data }) {
      super({ data, type: 'fish-event-mission-history' });
    }

    async execute() {
      return this._buildEsQuery();
    }

    _buildEsQuery() {
      const fish1993eventGrandFestiveResultModel = _.get(this, 'data.msg', {});  
      return [
        {
          update: {
            _index: this._getIndexName(),
            _id: this._getDocumentId(fish1993eventGrandFestiveResultModel),
          },
        },
        {
          script: {
            source: `
              ctx._source.missionDetails = params.missionDetails;
              ctx._source.reward = params.reward;
              ctx._source.timestamp = params.timestamp;
            `,
            lang: 'painless',
            params: {
                missionDetails: fish1993eventGrandFestiveResultModel.missionDetails,
                timestamp: fish1993eventGrandFestiveResultModel.timestamp,
                reward: fish1993eventGrandFestiveResultModel.reward,
            },
          },
          upsert: fish1993eventGrandFestiveResultModel,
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
      return `${fishGameResult.serviceId}-${fishGameResult.eventId}-${fishGameResult.season}-${fishGameResult.userId}-${fishGameResult.timestamp}-${fishGameResult.formatVersion}-${this.getKafkaId()}`;
    }
}

module.exports = Fish1993EventGrandFestiveMissionHistoryCommand;