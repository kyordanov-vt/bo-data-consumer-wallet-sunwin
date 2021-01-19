const moment = require('moment');
const _ = require('lodash');
const Command = require('../command');
const indicesNameService = require('../../../indices-name-service');
const config = require('../../../../config');
const { TIME_FRAME_FORMAT } = require('../../../../source/subscribe-constants');
const  esClient = require('../../../../lib/elastic').getESClient();

indicesNameService.setMaxSizeCache(5000);
const FISH_RESULT_INDEX_PREFIX = config.ES_PREFIX + 'fish-ghost-ship-session-';
const INDEX_TIME_FRAME_FORMAT = TIME_FRAME_FORMAT.WEEK;

class FishGhostShipSessionCommand extends Command {
    constructor({ data }, commandManger) {
        super({ data, type: 'fish-ghost-ship-session' });
        this.commandManger = commandManger;
    }

    async execute() {
       // Vuong TODO: update session active.
    }

    async processDone() {
        // Vuong TODO: new Insert command.
        this.commandManger.push(insertCommand);
    }

    async _buildEsQuery() {
        const fishResult = _.get(this, 'data.msg', {});
        
        let isProcessUpdate = true;
        let repeatTime = 0;
        while(isProcessUpdate) {
            try {
                isProcessUpdate = false;
                const response = await esClient.updateByQuery({
                    index: this._getIndexName(fishResult.timestamp),
                    refresh: true,
                    body: {
                        script: {
                        lang: 'painless',
                        source: 'ctx._source.isActive = false'
                        },
                        query: {
                            bool: {
                                must: [{
                                    match: {
                                        ghostShipId: fishResult.ghostShipId
                                    }
                                }],
                                must_not: [{
                                    match: {
                                        _id: this._getDocumentId(fishResult)
                                    },

                                }]
                            }
                        }
                    }
                });
            } catch (error) {
                if(!['index_not_found_exception', 'es_rejected_execution_exception'].includes(error.meta.body.error.type)) {
                    throw new Error(error);
                }
                if(error.meta.body.error.type === 'es_rejected_execution_exception') {
                    repeatTime += 1;
                    isProcessUpdate = true;
                }
                if(repeatTime > 5) {
                    const setTimeoutPromise = (time) => {
                        return new Promise((resolve, reject) => {
                            setTimeout(() => { resolve ()}, time);
                        });
                    }
                    await setTimeoutPromise(5000);
                    repeatTime = 0;
                }
            }
        }
        
        return [
            { "index": { "_index": this._getIndexName(fishResult.timestamp), "_id": this._getDocumentId(fishResult) } },
            fishResult
        ];
    }

    getRedisKey(timeFormat) {
        const redisTimeFormat = timeFormat || 'YYYY-MM-DD-HH';
        return `${this.type}-count-${moment(this.getData().timestamp).format(redisTimeFormat)}`
    }

    processErr(err) {
        // Vuong TODO: handle when error.
    }

     // TODO: remove in staging
    processEsErr(esError) {
        // acceptable

        // retry
        if(esError.type === 'es_rejected_execution_exception') {
          return Command.ERROR_PROCESS_TYPE.RETRY_AND_DELAY;
        }

        if(this.retryNumber < config.MAX_RETRY_NUMBER) {
          this.increaseRetryNumber();
          return Command.ERROR_PROCESS_TYPE.RETRYABLE;
        }

        // remove in staging
        return Command.ERROR_PROCESS_TYPE.ACCEPTABLE;

        // fail
        return Command.ERROR_PROCESS_TYPE.FAIL;
    }

    //
    _getIndexName(timestamp) {
        return indicesNameService.buildIndexName(FISH_RESULT_INDEX_PREFIX, timestamp, INDEX_TIME_FRAME_FORMAT);
    }
    _getDocumentId(fishGameResult) {
        return `${fishGameResult.serviceId}-${fishGameResult.tableType}-${fishGameResult.deskId}-${fishGameResult.ghostShipId}-${fishGameResult.timestamp}`;
    }
}

module.exports = FishGhostShipSessionCommand;