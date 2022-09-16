const moment = require('moment');
const _ = require('lodash');
const Command = require('../command');
const indicesNameService = require('../../../indices-name-service');
const config = require('../../../../config');

indicesNameService.setMaxSizeCache(5000);
const FISH_RESULT_INDEX_PREFIX = config.ES_PREFIX + 'fish-event-history';

class Fish1990WorldCupCommand extends Command {
    constructor({ data }) {
      super({ data, type: 'fish-event-history' });
    }

    async execute() {
      return this._buildEsQuery();
    }

    _buildEsQuery() {
      const Fish1990WorldCupModel = _.get(this, 'data.msg', {});
      return [
       
        { 
            update: { 
                "_index":  this._getIndexName(), 
                "_id": this._getDocumentId(Fish1990WorldCupModel),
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
                betAmt: Fish1990WorldCupModel.betAmt,
                winAmt: Fish1990WorldCupModel.winAmt,
                timestamp: Fish1990WorldCupModel.timestamp,
              } ,
            },
            upsert: Fish1990WorldCupModel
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
      return `${fishGameResult.serviceId}-${fishGameResult.eventId}-${fishGameResult.userId}-${fishGameResult.type.subType2}`;
    }
}

module.exports = Fish1990WorldCupCommand;