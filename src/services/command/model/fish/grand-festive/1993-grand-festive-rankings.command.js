const moment = require('moment');
const _ = require('lodash');
const Command = require('../../command');
const indicesNameService = require('../../../../indices-name-service');
const config = require('../../../../../config');

indicesNameService.setMaxSizeCache(5000);
const FISH_RESULT_INDEX_PREFIX = config.ES_PREFIX + 'fish-event-history';

class Fish1993GrandFestive22RankingsCommand extends Command {
    constructor({ data }) {
      super({ data, type: 'fish-event-history' });
    }

    async execute() {
      return this._buildEsQuery();
    }

    _buildEsQuery() {
      const Fish1993GrandFestiveModel = _.get(this, 'data.msg', {});
      return [
       
        { 
            update: { 
                "_index":  this._getIndexName(), 
                "_id": this._getDocumentId(Fish1993GrandFestiveModel),
              }
        },
        {
            script: {
              source: `
                ctx._source.betAmt = (double) ctx._source.betAmt + (double) params.betAmt; 
                ctx._source.winAmt = (double) ctx._source.winAmt + (double) params.winAmt;
                ctx._source.timestamp =  params.timestamp;
              `,
              lang: "painless",
              params:{
                betAmt: Fish1993GrandFestiveModel.betAmt,
                winAmt: Fish1993GrandFestiveModel.winAmt,
                timestamp: Fish1993GrandFestiveModel.timestamp,
              } ,
            },
            upsert: Fish1993GrandFestiveModel
        }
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
      return `${fishGameResult.serviceId}-${fishGameResult.eventId}-${fishGameResult.type.subType1}-${fishGameResult.type.subType2}-${fishGameResult.type.subType3}-${fishGameResult.userId}`;
    }
}

module.exports = Fish1993GrandFestive22RankingsCommand;