const moment = require('moment');
const _ = require('lodash');
const Command = require('../command');
const indicesNameService = require('../../../indices-name-service');
const config = require('../../../../config');
const { TIME_FRAME_FORMAT } = require('../../../../source/subscribe-constants');

indicesNameService.setMaxSizeCache(5000);
const PROMOTION_RESULT_INDEX_PREFIX = config.ES_PREFIX + 'promotion-';
const INDEX_TIME_FRAME_FORMAT = TIME_FRAME_FORMAT.WEEK;

class PromotionCommand extends Command {
    constructor({ data }) {
        super({ data, type: 'promotion-count' });
    }

    async execute() {
        return this._buildEsQuery();
    }

    _buildEsQuery() {
        const promotionMessage = _.get(this, 'data.msg', {});
        return [
            { "index": { "_index": this._getIndexName(promotionMessage.timeUTC), "_id": this._getDocumentId(promotionMessage) } },
            promotionMessage
        ]
    }

    getRedisKey(timeFormat) {
        const redisTimeFormat = timeFormat || 'YYYY-MM-DD-HH';
        return `${this.type}-${moment(this.getData().timestamp).format(redisTimeFormat)}`
    }

    _getIndexName(timestamp) {
        return indicesNameService.buildIndexName(PROMOTION_RESULT_INDEX_PREFIX, timestamp, INDEX_TIME_FRAME_FORMAT);
    }
    _getDocumentId(promotionMessage) {
        return `${promotionMessage.action}-${promotionMessage.commandId}-${promotionMessage.serviceId}-${promotionMessage.userId}-${promotionMessage.timeUTC}`;
    }
}

module.exports = PromotionCommand;