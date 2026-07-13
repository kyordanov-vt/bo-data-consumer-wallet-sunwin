const moment = require('moment');
const _ = require('lodash');
const Command = require('../command');
const indicesNameService = require('../../../indices-name-service');
const CardResultValidator = require('./validate/card-result-validator');
const config = require('../../../../config');
const { TIME_FRAME_FORMAT } = require('../../../../source/subscribe-constants');

indicesNameService.setMaxSizeCache(5000);
const CARD_RESULT_INDEX_PREFIX = config.ES_PREFIX + 'xi-dach-session-';
const INDEX_TIME_FRAME_FORMAT = TIME_FRAME_FORMAT.MONTH;

class XiDachSessionCommand extends Command {
    constructor({ data }) {
        super({ data, type: 'xi-dach-session-count' });
    }

    async execute() {
        return this._buildEsQuery();
    }

    _buildEsQuery() {
        const cardResult = _.get(this, 'data.msg', {});
        cardResult.createdAt = Date.now();
        return [
            { "index": { "_index": this._getIndexName(cardResult.endTime), "_id": this._getDocumentId(cardResult) } },
            cardResult
        ];
    }

    getRedisKey(timeFormat) {
        const redisTimeFormat = timeFormat || 'YYYY-MM-DD-HH';
        return `${this.type}-${moment(this.getData().timestamp).format(redisTimeFormat)}`
    }

    //
    _getIndexName(timestamp) {
        return indicesNameService.buildIndexName(CARD_RESULT_INDEX_PREFIX, timestamp, INDEX_TIME_FRAME_FORMAT);
    }
    _getDocumentId(cardGameResult) {
        return `${cardGameResult.serviceId}-${cardGameResult.sessionId}`;
    }
    validateData() {
        return true;
    }
}

module.exports = XiDachSessionCommand;