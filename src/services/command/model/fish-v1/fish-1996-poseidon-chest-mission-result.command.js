const moment = require('moment');
const _ = require('lodash');
const Command = require('../command');
const indicesNameService = require('../../../indices-name-service');
const config = require('../../../../config');
const { TIME_FRAME_FORMAT } = require('../../../../source/subscribe-constants');

indicesNameService.setMaxSizeCache(5000);
const FISH_RESULT_INDEX_PREFIX = config.ES_PREFIX + 'fish-event-mission-history';

class Fish1996EventMissionHistoryCommand extends Command {
    constructor({ data }) {
      super({ data, type: 'fish-event-mission-history' });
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
              ctx._source.missionDetails = params.missionDetails;
              ctx._source.timestamp = params.timestamp;
            `,
            lang: 'painless',
            params: {
                missionDetails: fish1996EventPoseidonChestResultModel.missionDetails,
                timestamp: fish1996EventPoseidonChestResultModel.timestamp,
            },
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
      return `${fishGameResult.serviceId}-${fishGameResult.eventId}-${fishGameResult.sessionId}-${fishGameResult.rewardId}-${fishGameResult.userId}-${fishGameResult.timestamp}-${fishGameResult.formatVersion}-${this.getKafkaId()}`;
    }
}

module.exports = Fish1996EventMissionHistoryCommand;