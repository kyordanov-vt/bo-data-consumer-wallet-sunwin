const moment = require('moment');
const _ = require('lodash');
const Command = require('../command');
const indicesNameService = require('../../../indices-name-service');
const config = require('../../../../config');
const { TIME_FRAME_FORMAT } = require('../../../../source/subscribe-constants');
const CardResultValidator = require('./validate/card-result-validator');

indicesNameService.setMaxSizeCache(5000);
const CARD_RESULT_INDEX_PREFIX = config.ES_PREFIX + 'card-result-';
const INDEX_TIME_FRAME_FORMAT = TIME_FRAME_FORMAT.WEEK;

class CardResultCommand extends Command {
    constructor({ data }) {
        super({ data, type: 'card-result-count' });
    }

    async execute() {
        return this._buildEsQuery();
    }

    _buildEsQuery() {
        const cardResult = _.get(this, 'data.msg', {});
        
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
        return `${cardGameResult.userId}-${cardGameResult.sessionId}-${cardGameResult.currency}`;
    }
    validateData() {
        return CardResultValidator.validate(this.data);
    }
}

module.exports = CardResultCommand;