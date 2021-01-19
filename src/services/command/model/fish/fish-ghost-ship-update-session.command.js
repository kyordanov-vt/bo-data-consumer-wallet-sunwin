const moment = require('moment');
const _ = require('lodash');
const Command = require('../command');
const indicesNameService = require('../../../indices-name-service');
const config = require('../../../../config');
const  esClient = require('../../../../lib/elastic').getESClient();
const FishGhostShipSessionCommand = require('./fish-ghost-ship-session.command');

indicesNameService.setMaxSizeCache(5000);
const FISH_RESULT_INDEX_PREFIX = config.ES_PREFIX + 'fish-ghost-ship-session';

class FishGhostShipUpdateSessionCommand extends Command {
    constructor({ data }, commandManger) {
        super({ data, type: 'fish-ghost-ship-session' });
        this.commandManger = commandManger;
    }

    async execute() {
        const fishResult = _.get(this, 'data.msg', {});
        await esClient.updateByQuery({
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
                            term: {
                                ghostShipId: fishResult.ghostShipId
                            }
                        }],
                        must_not: [{
                            term: {
                                _id: this._getDocumentId(fishResult)
                            },
                        }]
                    }
                }
            }
        });
    }

    async processDone() {
        const fishGhostShipSessionCommand = new FishGhostShipSessionCommand({data: this.data});
        this.commandManger.push(fishGhostShipSessionCommand);
    }

    getRedisKey(timeFormat) {
        const redisTimeFormat = timeFormat || 'YYYY-MM-DD-HH';
        return `${this.type}-count-${moment(this.getData().timestamp).format(redisTimeFormat)}`
    }

    processErr(err) {
        if(!err || !err.meta) {
            return Command.ERROR_PROCESS_TYPE.ACCEPTABLE;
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

        // remove in staging
        return Command.ERROR_PROCESS_TYPE.ACCEPTABLE;

        // fail
        return Command.ERROR_PROCESS_TYPE.FAIL;
    }

    //
    _getIndexName() {
        return FISH_RESULT_INDEX_PREFIX;
    }
    
    _getDocumentId(fishGameResult) {
        return `${fishGameResult.serviceId}-${fishGameResult.tableType}-${fishGameResult.deskId}-${fishGameResult.ghostShipId}-${fishGameResult.timestamp}`;
    }
}

module.exports = FishGhostShipUpdateSessionCommand;