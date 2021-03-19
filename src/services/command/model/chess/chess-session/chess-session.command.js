const moment = require('moment');
const Command = require('../../command');
const _ = require('lodash');
const indicesNameService = require('../../../../indices-name-service');
const config = require('../../../../../config');
const { TIME_FRAME_FORMAT } = require('../../../../../source/subscribe-constants');

indicesNameService.setMaxSizeCache(5000);
const CHESS_SESSION_INDEX_PREFIX = config.ES_PREFIX + 'chess-session-';
const INDEX_TIME_FRAME_FORMAT = TIME_FRAME_FORMAT.WEEK;

class ChessSessionCommand extends Command {
    constructor({ data }) {
        super({ data, type: 'chess-session' });
    }

    execute() {
        return this._buildEsQuery();
    }

    _buildEsQuery() {
        const chessSession = _.get(this, 'data.msg', {});

        return [
            { index: { _index: this._getIndexName(chessSession.sessionEndTime), _id: this._getDocumentId(chessSession) } },
            chessSession
        ];
    }

    getRedisKey(timeFormat) {
        const redisTimeFormat = timeFormat || 'YYYY-MM-DD-HH';
        return `${this.type}-count-${moment(this.getData().msg.sessionEndTime).format(redisTimeFormat)}`;
    }

    _getIndexName(timestamp) {
        return indicesNameService.buildIndexName(CHESS_SESSION_INDEX_PREFIX, timestamp, INDEX_TIME_FRAME_FORMAT);
    }

    _getDocumentId(chessSession) {
        const { betInfos = [] } = chessSession;
        const [firstUser = {}, secondUser = {}] = betInfos;
        const playerIds = _.sortBy([firstUser.userId || '', secondUser.userId || '']).join('-');

        return `${chessSession.serviceId}-${playerIds}-${chessSession.sessionId}`;
    }
}

module.exports = ChessSessionCommand;
