const moment = require('moment');
const _ = require('lodash');
const Command = require('../command');
const indicesNameService = require('../../../indices-name-service');
const config = require('../../../../config');
const { TIME_FRAME_FORMAT } = require('../../../../source/subscribe-constants');
const esClient = require('../../../../lib/elastic').getESClient();

indicesNameService.setMaxSizeCache(5000);
const FISH_RESULT_INDEX_PREFIX = config.ES_PREFIX + 'fish-ghost-ship-session-';
const INDEX_TIME_FRAME_FORMAT = TIME_FRAME_FORMAT.WEEK;

class FishGhostShipSessionCommand extends Command {
    constructor({ data }) {
        super({ data, type: 'fish-ghost-ship-session' });
    }

    async execute() {
        const fishResult = _.get(this, 'data.msg', {});
        let indices = FISH_RESULT_INDEX_PREFIX.slice(0, -1);
        if(fishResult.jpInfo.initTime && fishResult.endedAt) {
            indices = indicesNameService.getIndices(fishResult.jpInfo.initTime, fishResult.endedAt, indicesNameService.UNIT_OF_TIME.WEEK, FISH_RESULT_INDEX_PREFIX);
        }
        try {
            // update
            await esClient.updateByQuery({
                index: indices || FISH_RESULT_INDEX_PREFIX.slice(0, -1),
                body: {
                    script: {
                        lang: 'painless',
                        source: 'ctx._source.isActive = false'
                    },
                    query: {
                        bool: {
                            must: [
                                {
                                term: {
                                    ghostShipId: fishResult.ghostShipId
                                }
                                },
                                {
                                    term: {
                                        isActive: "true"
                                    }
                                }
                            ],
                            must_not: [{
                                term: {
                                    _id: this._getDocumentId(fishResult)
                                },
                            }]
                        }
                    }
                },
                refresh: true,
                conflicts: 'proceed',
                ignore_unavailable: true,
            });
        } catch (error) {
            if(_.get(error, 'meta.body.error.type') !== 'index_not_found_exception') {
                throw error;
            }
        }

        // index new data
        await esClient.index({
            index: this._getIndexName(fishResult.timestamp),
            id: this._getDocumentId(fishResult),
            refresh: true,
            body: fishResult
        });
    }

    processErr(err) {
        if(!err || !err.meta) {
            return Command.ERROR_PROCESS_TYPE.ACCEPTABLE;
        }

        // acceptable
        if(_.get(err, 'name') === 'TimeoutError') {
            return Command.ERROR_PROCESS_TYPE.RETRY_AND_DELAY;
        }

        // acceptable
        if(_.get(err, 'meta.body.error.type') === 'index_not_found_exception') {
            return Command.ERROR_PROCESS_TYPE.ACCEPTABLE;
        }

        // retry
        if(_.get(err, 'meta.body.error.type') === 'es_rejected_execution_exception') {
            return Command.ERROR_PROCESS_TYPE.RETRY_AND_DELAY;
        }

        if(this.retryNumber < config.MAX_RETRY_NUMBER) {
            this.increaseRetryNumber();
            return Command.ERROR_PROCESS_TYPE.RETRYABLE;
        }

        return Command.ERROR_PROCESS_TYPE.ACCEPTABLE;
    }

    getRedisKey(timeFormat) {
        const redisTimeFormat = timeFormat || 'YYYY-MM-DD-HH';
        return `${this.type}-count-${moment(this.getData().timestamp).format(redisTimeFormat)}`
    }

    //
    _getIndexName(timestamp) {
        return indicesNameService.buildIndexName(FISH_RESULT_INDEX_PREFIX, timestamp, INDEX_TIME_FRAME_FORMAT);
    }
    _getDocumentId(fishGameResult) {
        return `${fishGameResult.serviceId}-${fishGameResult.tableType}-${fishGameResult.deskId}-${fishGameResult.ghostShipId}-${fishGameResult.timestamp}-${fishGameResult.version}`;
    }
}

module.exports = FishGhostShipSessionCommand;