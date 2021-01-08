const moment = require('moment');
const _ = require('lodash');
const Command = require('../command');
const indicesNameService = require('../../../indices-name-service');
const config = require('../../../../config');
const { TIME_FRAME_FORMAT } = require('../../../../source/subscribe-constants');

indicesNameService.setMaxSizeCache(5000);
const WALLET_RESULT_INDEX_PREFIX = config.ES_PREFIX + 'wallet-ticket-';
const WALLET_INDEX_FAIL_PREFIX = config.ES_PREFIX + 'wallet-fail-v2';
const INDEX_TIME_FRAME_FORMAT = TIME_FRAME_FORMAT.WEEK;

class WalletCommand extends Command {
    constructor({ data }) {
        super({ data, type: 'wallet-result-count' });
    }

    async execute() {
        return this._buildEsQuery();
    }

    _buildEsQuery() {
        const walletResult = _.get(this, 'data.msg', {});
        const gameResult = _.get(this, 'data.gameResult', {});
        const docId = this._getDocumentId(walletResult);
        if (this._isSuccessWalletResult(walletResult)) {
            return [
                { "index": { "_index": this._getIndexName(walletResult.session_timestamp), "_id": docId, "routing": walletResult.service_id } },
                walletResult
            ];
        } else {
            return [
                { "index": { "_index": this._getFailIndexName(), "_id": docId, "routing": walletResult.service_id } },
                gameResult
            ];
        }
    }

    getRedisKey(timeFormat) {
        const redisTimeFormat = timeFormat || 'YYYY-MM-DD-HH';
        return `${this.type}-${moment(this.getData().timestamp).format(redisTimeFormat)}`
    }

    //
    _getIndexName(timestamp) {
        return indicesNameService.buildIndexName(WALLET_RESULT_INDEX_PREFIX, timestamp, INDEX_TIME_FRAME_FORMAT);
    }
    _getFailIndexName() {
        return WALLET_INDEX_FAIL_PREFIX;
    }
    _getDocumentId(walletResult) {
        return walletResult.ticket_id || walletResult.transaction_id;
    }
    _isSuccessWalletResult(walletResult) {
        return walletResult.responseStatus == 'success';
    }
}

module.exports = WalletCommand;