const _ = require('lodash');
const moment = require('moment-timezone');
const Command = require('../command');
const indicesNameService = require('../../../indices-name-service');
const config = require('../../../../config');
const { TIME_FRAME_FORMAT } = require('../../../../source/subscribe-constants');

indicesNameService.setMaxSizeCache(5000);
const JACKPOT_DATA_INDEX_PREFIX = config.ES_PREFIX + 'jackpot-data-';
const INDEX_TIME_FRAME_FORMAT = TIME_FRAME_FORMAT.WEEK;

class JackpotDataUpdateInfoCommand extends Command {
    constructor({ data }) {
        super({ data, type: 'jackpot-data' });
    }

    async execute() {
        return this._buildEsQuery();
    }

    _buildEsQuery() {
        const jackpotData = _.get(this, 'data', {});
        
        const data = [
            { "update": { "_index": this._getIndexName(jackpotData.time), "_id": this._getDocumentId(jackpotData) } },
            {
                "script": {
                    "source": "ctx._source.time = params.time;ctx._source.serviceId = params.serviceId;ctx._source.betId = params.betId;ctx._source.betIdAlias = params.betIdAlias;ctx._source.ccu = params.ccu;ctx._source.psFinish = params.psFinish;ctx._source.psNew = params.psNew;ctx._source.totalBet = params.totalBet;ctx._source.totalWin = params.totalWin;",
                    "lang": "painless",
                    "params": jackpotData
                },
                "upsert": {
                    time: jackpotData.time,
                    serviceId: jackpotData.serviceId,
                    betId: jackpotData.betId,
                    betIdAlias: jackpotData.betIdAlias,
                    ccu: jackpotData.ccu,
                    psFinish: jackpotData.psFinish,
                    psNew: jackpotData.psNew,
                    totalBet: jackpotData.totalBet,
                    totalWin: jackpotData.totalWin,
                    jackpotData: [],
                }
            }
        ];
        
        return data;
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

    _getDocumentId(jackpotData) { // {"time":1609045500000,"timeFormat":"2020-12-27_12-05","serviceId":"9991","betId":"15","betIdAlias":"15","ccu":1,"psNew":1,"psFinish":0,"totalBet":6600,"totalWin":382500}
        return `${jackpotData.serviceId}_${jackpotData.betId}_${jackpotData.timeFormat}`;
    }
}

module.exports = JackpotDataUpdateInfoCommand;