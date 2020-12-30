const moment = require('moment');
const _ = require('lodash');
const Command = require('../command');
const indicesNameService = require('../../../indices-name-service');
const config = require('../../../../config');
const { TIME_FRAME_FORMAT } = require('../../../../source/subscribe-constants');

indicesNameService.setMaxSizeCache(5000);
const TURN_OVER_RESULT_INDEX_PREFIX = config.ES_PREFIX + 'turn-over-';
const INDEX_TIME_FRAME_FORMAT = TIME_FRAME_FORMAT.MONTH;

class TurnOverCommand extends Command {
    constructor({ data }) {
        super({ data, type: 'turn-over-count' });
    }

    async execute() {
        return this._buildEsQuery();
    }

    _buildEsQuery() {
        const turnOverMessage = _.get(this, 'data.msg', {});
        return [
            { "update": { "_index": this._getIndexName(turnOverMessage.timeUTC), "_id": this._getDocumentId(turnOverMessage) } },
            {
                "script": {
                    "source": `ctx._source.totalBet = (double) ctx._source.totalBet + (double) params.totalBet; ctx._source.totalWin = (double) ctx._source.totalWin + (double) params.totalWin; ctx._source.totalWinLoss = (double) ctx._source.totalWinLoss + (double) params.totalWinLoss; ctx._source.count = (double) ctx._source.count + (double) params.count; ctx._source.countWin = (double) ctx._source.countWin + (double) params.countWin;`,
                    "lang": "painless",
                    "params": {
                        "totalBet": turnOverMessage.totalBet,
                        "totalWin": turnOverMessage.totalWin,
                        "totalWinLoss": turnOverMessage.totalWinLoss,
                        "count": turnOverMessage.count,
                        "countWin": turnOverMessage.countWin
                    }
                },
                "upsert": {
                    "userType": turnOverMessage.userType,
                    "serviceId": turnOverMessage.serviceId,
                    "category": turnOverMessage.category,
                    "totalBet": turnOverMessage.totalBet,
                    "totalWin": turnOverMessage.totalWin,
                    "totalWinLoss": turnOverMessage.totalWinLoss,
                    "count": turnOverMessage.count,
                    "countWin": turnOverMessage.countWin,
                    "timeUTC": turnOverMessage.timeUTC
                }
            }
        ]
    }

    getRedisKey(timeFormat) {
        const redisTimeFormat = timeFormat || 'YYYY-MM-DD-HH';
        return `${this.type}-${moment(this.getData().timestamp).format(redisTimeFormat)}`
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

    _getIndexName(timestamp) {
        return indicesNameService.buildIndexName(TURN_OVER_RESULT_INDEX_PREFIX, timestamp, INDEX_TIME_FRAME_FORMAT);
    }
    _getDocumentId(turnOverMessage) {
        return `${turnOverMessage.serviceId}-${turnOverMessage.userType}-${turnOverMessage.logTimeFrame}`;
    }
}

module.exports = TurnOverCommand;