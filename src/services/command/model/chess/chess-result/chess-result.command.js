const moment = require('moment');
const _ = require('lodash');
const Command = require('../../command');
const indicesNameService = require('../../../../indices-name-service');
const config = require('../../../../../config');
const { TIME_FRAME_FORMAT } = require('../../../../../source/subscribe-constants');

indicesNameService.setMaxSizeCache(5000);
const CHESS_RESULT_INDEX_PREFIX = config.ES_PREFIX + 'chess-result-';
const INDEX_TIME_FRAME_FORMAT = TIME_FRAME_FORMAT.WEEK;

class ChessResultCommand extends Command {
    constructor({ data }) {
        super({ data, type: 'chess-result' });
    }

    async execute() {
        return this._buildEsQuery();
    }

    _buildEsQuery() {
        const chessResult = _.get(this, 'data.msg', {});
        return [
            { "index": { "_index": this._getIndexName(chessResult.sessionEndTime), "_id": this._getDocumentId(chessResult) } },
            chessResult
        ]
    }

    getRedisKey(timeFormat) {
        const redisTimeFormat = timeFormat || 'YYYY-MM-DD-HH';
        return `${this.type}-count-${moment(this.getData().msg.sessionEndTime).format(redisTimeFormat)}`
    }

    //
    _getIndexName(timestamp) {
        return indicesNameService.buildIndexName(CHESS_RESULT_INDEX_PREFIX, timestamp, INDEX_TIME_FRAME_FORMAT);
    }
    _getDocumentId(chessResult) {
        return `${chessResult.serviceId}-${chessResult.gameNum}-${chessResult.tableId}-${chessResult.playerIds}-${chessResult.sessionId}-${chessResult.userId}`
    }
}

module.exports = ChessResultCommand;