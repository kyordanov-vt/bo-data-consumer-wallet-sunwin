const moment = require('moment');
const _ = require('lodash');
const Command = require('../command');
const indicesNameService = require('../../../indices-name-service');
const config = require('../../../../config');
const { TIME_FRAME_FORMAT } = require('../../../../source/subscribe-constants');

indicesNameService.setMaxSizeCache(5000);
const FISH_RESULT_INDEX_PREFIX = config.ES_PREFIX + 'fish-event-poseidon';
const INDEX_TIME_FRAME_FORMAT = TIME_FRAME_FORMAT.WEEK;

class Fish1993EventPoseidonChestResultCommand extends Command {
    constructor({ data }) {
      super({ data, type: 'fish-event-poseidon' });
    }

    async execute() {
      return this._buildEsQuery();
    }

    _buildEsQuery() {
      const fish1993EventPoseidonChestResultModel = _.get(this, 'data.msg', {});
      
      return [
          { "index": { "_index": this._getIndexName(), "_id": this._getDocumentId(fish1993EventPoseidonChestResultModel) } },
          fish1993EventPoseidonChestResultModel,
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
      return `${fishGameResult.serviceId}-${fishGameResult.eventId}-${fishGameResult.sessionId}-${fishGameResult.userId}-${fishGameResult.timestamp}-${fishGameResult.version}-${this.getKafkaId()}`;
    }
}

module.exports = Fish1993EventPoseidonChestResultCommand;