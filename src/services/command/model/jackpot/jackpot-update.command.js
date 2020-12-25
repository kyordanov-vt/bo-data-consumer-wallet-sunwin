const _ = require('lodash');
const moment = require('moment-timezone');
const Command = require('../command');
const indicesNameService = require('../../../indices-name-service');
const config = require('../../../../config');
const { TIME_FRAME_FORMAT } = require('../../../../source/subscribe-constants');

indicesNameService.setMaxSizeCache(5000);
const JACKPOT_DATA_INDEX_PREFIX = config.ES_PREFIX + 'jackpot-data-';
const INDEX_TIME_FRAME_FORMAT = TIME_FRAME_FORMAT.WEEK;

class JackpotDataUpdateCommand extends Command {
    constructor({ data }) {
        super({ data, type: 'jackpot-data' });
    }

    async execute() {
        return this._buildEsQuery();
    }

    _buildEsQuery() {
        const jackpotData = _.get(this, 'data', {});
        
        return [
            { "update": { "_index": this._getIndexName(jackpotData.time), "_id": this._getDocumentId(jackpotData) } },
            {
                "script": {
                    "source": "def dict = [:]; for(jackpot in params.jackpotData) { dict[jackpot.id] = jackpot } for(jackpot in  ctx._source.jackpotData) { if( dict[jackpot.id] != null ) { jackpot.amtEnd = dict[jackpot.id].amtEnd } }",
                    "lang": "painless",
                    "params": jackpotData
                },
                "upsert": jackpotData
            }
        ];
    }

    getRedisKey(timeFormat) {
        const redisTimeFormat = timeFormat || 'YYYY-MM-DD-HH';
        return `${this.type}-count-${moment(this.getData().time).format(redisTimeFormat)}`
    }

    processEsErr(esError) {
        // acceptable

        // retry
        if (esError.type === 'es_rejected_execution_exception') {
            return Command.ERROR_PROCESS_TYPE.RETRYABLE;
        }

        if (this.retryNumber < config.MAX_RETRY_NUMBER) {
            this.increaseRetryNumber();
            return Command.ERROR_PROCESS_TYPE.RETRYABLE;
        }

        // fail
        return Command.ERROR_PROCESS_TYPE.FAIL;
    }

    //
    _getIndexName(timestamp) {
        return indicesNameService.buildIndexName(JACKPOT_DATA_INDEX_PREFIX, timestamp, INDEX_TIME_FRAME_FORMAT);
    }

    _getDocumentId(jackpotData) { // {"serviceId":"9985","betId":"10","betIdAlias":"10","totalBet":0,"totalWin":0,"psNew":0,"psFinish":0,"ccu":0,"jackpotData":[{"id":"TWITCHER_JP_GRAND","amtStart":67271800,"amtEnd":0,"time":1608884749434}]}
        const timeFrame = moment(jackpotData.time).format("YYYY-MM-DD_HH-mm");
        return `${jackpotData.serviceId}_${jackpotData.betId}_${timeFrame}`;
    }
}

module.exports = JackpotDataUpdateCommand;