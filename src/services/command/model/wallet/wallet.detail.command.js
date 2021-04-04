const moment = require('moment');
const _ = require('lodash');
const Command = require('../command');
const indicesNameService = require('../../../indices-name-service');
const config = require('../../../../config');
const { TIME_FRAME_FORMAT } = require('../../../../source/subscribe-constants');

indicesNameService.setMaxSizeCache(5000);
const WALLET_DETAIL_INDEX_PREFIX = config.ES_PREFIX + 'wallet-detail-';
const INDEX_TIME_FRAME_FORMAT = TIME_FRAME_FORMAT.WEEK;

class WalletDetailCommand extends Command {
    constructor({ data }) {
        super({ data, type: 'wallet-detail-count' });
    }

    async execute() {
        return this._buildEsQuery();
    }

    _buildEsQuery() {
        const gameResult = _.get(this, 'data.gameResult', {});
        const walletResult = _.get(this, 'data.msg', {});
        const docId = this._getDocumentId(walletResult);
        return [
            { "index": { "_index": this._getIndexName(walletResult.timestamp), "_id": docId} },
            {   
                serviceId : walletResult.walletResult,
                category : walletResult.service_category,
                ticketId : walletResult.ticket_id,
                gameRoundId: walletResult.game_round_id,
                transactionId : walletResult.transaction_id,
                refId : walletResult.ref_id,
                timestamp : walletResult.timestamp,
                userId : walletResult.user_id,
                action : walletResult.action,
                detail : gameResult
            }
        ];
    }

    getRedisKey(timeFormat) {
        const redisTimeFormat = timeFormat || 'YYYY-MM-DD-HH';
        return `${this.type}-${moment(this.getData().timestamp).format(redisTimeFormat)}`
    }
    //
    _getIndexName(timestamp) {
        return indicesNameService.buildIndexName(WALLET_DETAIL_INDEX_PREFIX, timestamp, INDEX_TIME_FRAME_FORMAT);
    }
    _getDocumentId(walletResult) {
        return `${walletResult.transaction_id}-${walletResult.timestamp}`;
    }
    _isSuccessWalletResult(walletResult) {
        return walletResult.responseStatus == 'success';
    }
}

module.exports = WalletDetailCommand;