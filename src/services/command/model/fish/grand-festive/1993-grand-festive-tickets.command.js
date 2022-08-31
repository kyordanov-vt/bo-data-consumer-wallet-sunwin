const moment = require('moment');
const _ = require('lodash');
const Command = require('../../command');
const indicesNameService = require('../../../../indices-name-service');
const config = require('../../../../../config');

indicesNameService.setMaxSizeCache(5000);
const FISH_RESULT_INDEX_PREFIX = config.ES_PREFIX + 'fish-event-history';

class Fish1993GrandFestive22TicketsCommand extends Command {
    constructor({ data }) {
      super({ data, type: 'fish-event-history' });
    }

    async execute() {
      return this._buildEsQuery();
    }

    _buildEsQuery() {
      const Fish1993GrandFestiveShopModel = _.get(this, 'data.msg', {});
      return [
          { "index": { "_index": this._getIndexName(), "_id": this._getDocumentId(Fish1993GrandFestiveShopModel)} },
          Fish1993GrandFestiveShopModel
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
      return `${fishGameResult.serviceId}-${fishGameResult.eventId}-${fishGameResult.type.subType1}-${fishGameResult.userId}-${fishGameResult.timestamp}`;
    }
}

module.exports = Fish1993GrandFestive22TicketsCommand;