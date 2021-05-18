const moment = require('moment');
const _ = require('lodash');
const Command = require('../../command');
const indicesNameService = require('../../../../indices-name-service');
const config = require('../../../../../config');
const { TIME_FRAME_FORMAT } = require('../../../../../source/subscribe-constants');
const topwinnerPublisher = require('../../../../../publisher/topwinner-pub');

const logger = require('../../../../../lib/logger');
const telegram = require('../../../../../lib/telegram');

indicesNameService.setMaxSizeCache(5000);
const CHESS_TOP_WINNER_INDEX_PREFIX = config.ES_PREFIX + 'chess-top-winner-';
const INDEX_TIME_FRAME_FORMAT = TIME_FRAME_FORMAT.MONTH;

class ChessTopWinnerCommand extends Command {
    constructor({ data }) {
        super({ data, type: 'chess-top-winner' });
    }

    async execute() {
        return this._buildEsQuery();
    }

    _buildEsQuery() {
        const chessResult = _.get(this, 'data.msg', {});
        const script = `
            ctx._source.userBrand = params.userBrand;
            ctx._source.totalBet = (double) ctx._source.totalBet + (double) params.totalBet; 
            ctx._source.totalWin = (double)  ctx._source.totalWin + (double) params.totalWin; 
            ctx._source.totalWinLoss = (double) ctx._source.totalWinLoss + (double) params.totalWinLoss; 
            ctx._source.count = (double) ctx._source.count + (double) params.count; 
            ctx._source.countWin += params.countWin;
            ctx._source.countLose += params.countLose; 
            ctx._source.countDraw += params.countDraw; 
            ctx._source.sessionCount += 1;
            ctx._source.timeLength += params.sessionTimeLength;
            ctx._source.lastUpdatedAt = params.lastUpdatedAt;
            ctx._source.taxDetail.pieces += params.taxDetail.pieces;
            ctx._source.taxDetail.win += params.taxDetail.win;
            ctx._source.taxDetail.theco += params.taxDetail.theco;
            ctx._source.taxDetail.total += params.taxDetail.total;
        `;
        return [
            { "update": { "_index": this._getIndexName(chessResult.sessionEndTime), "_id": this._getDocumentId(chessResult) } },
            {
                "script": {
                    "source": script,
                    "lang": "painless",
                    "params": {
                        "userBrand": chessResult.userBrand,
                        "totalBet": chessResult.totalBet,
                        "totalWin": chessResult.totalWin,
                        "totalWinLoss": chessResult.totalWinLoss,
                        "count": chessResult.count,
                        "countWin": chessResult.countWin,
                        "countLose": chessResult.countLose,
                        "countDraw": chessResult.countDraw,
                        "lastUpdatedAt": chessResult.lastUpdatedAt,
                        "sessionTimeLength": chessResult.sessionTimeLength,
                        "taxDetail": chessResult.taxDetail,
                    },
                },
                "upsert": {
                    "serviceId": chessResult.serviceId,
                    "userId": chessResult.userId,
                    "userBrand": chessResult.userBrand,
                    "userType": !chessResult.userType ? 'user' : chessResult.userType.toLowerCase(),
                    "dt": chessResult.date,
                    "totalBet": chessResult.totalBet,
                    "totalWin": chessResult.totalWin,
                    "totalWinLoss": chessResult.totalWinLoss,
                    "tableType": chessResult.tableType,
                    "count": chessResult.count,
                    "countWin": chessResult.countWin,
                    "countLose": chessResult.countLose,
                    "countDraw": chessResult.countDraw,
                    "displayName": chessResult.displayName,
                    "lastUpdatedAt": chessResult.lastUpdatedAt,
                    "sessionCount": 1,
                    "timeLength": chessResult.sessionTimeLength,
                    "taxDetail": chessResult.taxDetail,
                }
            }
        ];
    }

    getRedisKey(timeFormat) {
        const redisTimeFormat = timeFormat || 'YYYY-MM-DD-HH';
        return `${this.type}-count-${moment(this.getData().msg.sessionEndTime).format(redisTimeFormat)}`
    }

    //
    _getIndexName(timestamp) {
        return indicesNameService.buildIndexName(CHESS_TOP_WINNER_INDEX_PREFIX, timestamp, INDEX_TIME_FRAME_FORMAT);
    }
    _getDocumentId(chessResult) {
        return `${chessResult.serviceId}-${chessResult.tableType}-${chessResult.userId}`
    }

    processDone() {
        try {
            const msg = this.data.msg;
            return topwinnerPublisher.sendMessage({
                userId          : msg.userId,
                userType        : msg.userType,
                serviceId       : msg.serviceId,
                logType         : msg.logType,
                totalBet        : msg.totalBet,
                totalWin        : msg.totalWin,
                count           : msg.count,
                countWin        : msg.countWin,
                lastUpdatedAt   : msg.date,
                timeUTC         : msg.lastUpdatedAt
            });
        } catch (error) {
            logger.logError('ChessTopWinnerModel.build has error: %s - rawMsg: %j', error.message, rawMsg);
            logger.logDebug('error: %s - rawMsg: %j', error, rawMsg);
            telegram.sendMessage(config.TELEGRAM_USER_ID, `ChessTopWinnerModel.build has error: err.message - rawMsg: ${JSON.stringify(rawMsg)}`);
        }
    }
}

module.exports = ChessTopWinnerCommand;