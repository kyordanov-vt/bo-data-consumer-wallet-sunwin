const moment = require('moment');
const _ = require('lodash');
const Command = require('../../../command');
const indicesNameService = require('../../../../../indices-name-service');
const config = require('../../../../../../config');
const { TIME_FRAME_FORMAT } = require('../../../../../../source/subscribe-constants');

indicesNameService.setMaxSizeCache(5000);
const RNG_LOTTERY_INDEX_PREFIX = config.ES_PREFIX + 'rng-lottery-';
const INDEX_TIME_FRAME_FORMAT = TIME_FRAME_FORMAT.MONTH;

class RngResultCommand extends Command {
    constructor({ data }) {
        super({ data, type: 'rng-lottery-' });
    }

    async execute() {
        return this._buildEsQuery();
    }

    _buildEsQuery() {
        const rngResult = _.get(this, 'data.msg', {});
        return [
            {
                update: {
                    _index: this._getIndexName(rngResult.sessionStartTime),
                    _id: this._getDocumentId(rngResult),
                },
            },
            {
                script: {
                    source: `
                    if (ctx._source.sessionId == params.sessionId && ctx._source.transactionId == params.transactionId 
                        && (params.transactionStatus == "Finish" || params.transactionStatus == "Cancel")) {
                            def source =  ctx._source;
                            ctx._source = params.source;
                            if (params.transactionStatus == "Finish") {
                                ctx._source.lang = source.lang;
                            }
                    } 
                  `,
                    lang: 'painless',
                    params: {
                        source: rngResult,
                        sessionId: rngResult.sessionId,
                        transactionId: rngResult.transactionId,
                        transactionStatus: rngResult.transactionStatus,
                    },
                },
                upsert: rngResult,
            },
        ]

        
    }

    getRedisKey(timeFormat) {
        const redisTimeFormat = timeFormat || 'YYYY-MM-DD-HH';
        return `${this.type}-${moment(this.getData().timestamp).format(redisTimeFormat)}`
    }

    //
    _getIndexName(timestamp) {
        return indicesNameService.buildIndexName(RNG_LOTTERY_INDEX_PREFIX, timestamp, INDEX_TIME_FRAME_FORMAT);
    }
    _getDocumentId(rngGameResult) {
        return `${rngGameResult.serviceId}-${rngGameResult.userId}-${rngGameResult.sessionId}-${rngGameResult.transactionId}-${rngGameResult.currency}`;
    }
}

module.exports = RngResultCommand;