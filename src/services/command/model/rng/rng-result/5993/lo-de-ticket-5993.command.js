const moment = require('moment');
const _ = require('lodash');
const Command = require('../../../command');
const indicesNameService = require('../../../../../indices-name-service');
const config = require('../../../../../../config');
const { TIME_FRAME_FORMAT } = require('../../../../../../source/subscribe-constants');

indicesNameService.setMaxSizeCache(5000);
const RNG_RESULT_INDEX_PREFIX = config.ES_PREFIX + 'lo-de-ticket-';
const INDEX_TIME_FRAME_FORMAT = TIME_FRAME_FORMAT.MONTH;

class LoDeTicketCommand extends Command {
    constructor({ data }) {
        super({ data, type: 'lo-de-ticket-count' });
    }

    async execute() {
        return this._buildEsQuery();
    }

    _buildEsQuery() {
        const rngResult = _.get(this, 'data.msg', {});
        return [
            { "index": { "_index": this._getIndexName(rngResult.sessionEndTime), "_id": this._getDocumentId(rngResult) } },
            rngResult
        ]
    }

    getRedisKey(timeFormat) {
        const redisTimeFormat = timeFormat || 'YYYY-MM-DD-HH';
        return `${this.type}-${moment(this.getData().timestamp).format(redisTimeFormat)}`
    }

    //
    _getIndexName(timestamp) {
        return indicesNameService.buildIndexName(RNG_RESULT_INDEX_PREFIX, timestamp, INDEX_TIME_FRAME_FORMAT);
    }
    _getDocumentId(rngGameResult) {
        return `${rngGameResult.userId}-${rngGameResult.gateId}-${rngGameResult.betNumber && rngGameResult.betNumber.index}-${rngGameResult.sessionId}-${rngGameResult.currency}`;
    }
}

module.exports = LoDeTicketCommand;