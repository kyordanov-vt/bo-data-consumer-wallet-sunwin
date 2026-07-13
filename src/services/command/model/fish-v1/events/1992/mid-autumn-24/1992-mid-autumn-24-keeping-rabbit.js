const moment = require('moment');
const _ = require('lodash');
const Command = require('../../../../command');
const indicesNameService = require('../../../../../../indices-name-service');
const config = require('../../../../../../../config');

indicesNameService.setMaxSizeCache(5000);
const FISH_RESULT_INDEX_PREFIX = config.ES_PREFIX + 'fish-event-history';

class Fish1992MidAutumn23KeepingRabbitCommand extends Command {
    constructor({ data }) {
      super({ data, type: 'fish-event-history' });
    }

    async execute() {
      return this._buildEsQuery();
    }

    _buildEsQuery() {
      const Fish1992MidAutModel = _.get(this, 'data.msg', {});
      return [
        { "index": { "_index": this._getIndexName(), "_id": this._getDocumentId(Fish1992MidAutModel)} },
        Fish1992MidAutModel
      ]
    }

    getRedisKey(timeFormat) {
      const redisTimeFormat = timeFormat || 'YYYY-MM-DD-HH';
      return `${this.type}-count-${moment(this.getData().timestamp).format(redisTimeFormat)}`
    }

    _getIndexName() {
      return FISH_RESULT_INDEX_PREFIX;
    }

    _getDocumentId(fishGameResult) {
      return `${fishGameResult.serviceId}-${fishGameResult.eventId}-${fishGameResult.userId}-${fishGameResult.timestamp}-${fishGameResult.currency}-${fishGameResult.lang}`;
    }
}

module.exports = Fish1992MidAutumn23KeepingRabbitCommand;