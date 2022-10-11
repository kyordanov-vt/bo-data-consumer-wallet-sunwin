const moment = require('moment');
const _ = require('lodash');
const Command = require('../command');
const indicesNameService = require('../../../indices-name-service');
const config = require('../../../../config');
const { TIME_FRAME_FORMAT } = require('../../../../source/subscribe-constants');

indicesNameService.setMaxSizeCache(5000);
const WALLET_RESULT_INDEX_PREFIX = config.ES_PREFIX + 'wallet-ticket-';
const WALLET_INDEX_FAIL_PREFIX = config.ES_PREFIX + 'wallet-fail';
const INDEX_TIME_FRAME_FORMAT = TIME_FRAME_FORMAT.WEEK;

class WalletDeleteOldIndexCommand extends Command {
    constructor({ data, isValid }) {
        super({ data, type: 'wallet-delete-old-index-count' });
        this._isValid = isValid;
    }

    async execute() {
        return this._buildEsQuery();
    }

    static async build(data) {
        const walletResult = _.get(data, 'data.msg', {});
        if (!WalletDeleteOldIndexCommand.isSuccessWalletResult(walletResult)) {
            return new WalletDeleteOldIndexCommand({ isValid: false, data : {} });
        } 
        const docId = WalletDeleteOldIndexCommand.getDocumentId(walletResult);
        const cachedIndexName = await indicesNameService.getCachedIndexName(WALLET_RESULT_INDEX_PREFIX + docId);
        const newIndexName = indicesNameService.buildIndexName(WALLET_RESULT_INDEX_PREFIX, walletResult.timestamp, INDEX_TIME_FRAME_FORMAT);

        const isCacheIndexName = (!cachedIndexName || cachedIndexName !== newIndexName) && !data.data.isFinished();
        const isClearCacheIndexName = cachedIndexName && data.data.isFinished();
        const isDeleteOldDocument = cachedIndexName && cachedIndexName !== newIndexName;

        if (isCacheIndexName) {
            // cache latest
            const cachingData = cachedIndexName && (cachedIndexName > newIndexName) ?  cachedIndexName : newIndexName;
            await indicesNameService.cachedIndexName(WALLET_RESULT_INDEX_PREFIX + docId, cachingData);
        }
        if (isClearCacheIndexName) {
            await indicesNameService.clearCachedIndexNameTimeout(WALLET_RESULT_INDEX_PREFIX + docId);
        }
        if (isDeleteOldDocument) {
            // delete oldest
            const deletingOldIndexName = cachedIndexName && (cachedIndexName < newIndexName) ? cachedIndexName : newIndexName;
            return new WalletDeleteOldIndexCommand({ isValid: true, data : { index: deletingOldIndexName, id: docId, routing: walletResult.service_id } });
        }

        return new WalletDeleteOldIndexCommand({ isValid: false, data : {} });
    }

    _buildEsQuery() {
        const data = _.get(this, 'data', {});
        return [
            { "delete": { "_index": data.index, "_id": data.id, "routing": data.routing} }
        ];
    }

    getRedisKey(timeFormat) {
        const redisTimeFormat = timeFormat || 'YYYY-MM-DD-HH';
        return `${this.type}-${moment(this.getData().timestamp).format(redisTimeFormat)}`
    }

    isValid() {
        return this._isValid;
    }

    processEsErr(esError) {
        // acceptable
        if(esError.type === 'index_not_found_exception') {
          return Command.ERROR_PROCESS_TYPE.ACCEPTABLE;
        }
  
        // retry
        if(esError.type === 'es_rejected_execution_exception') {
          return Command.ERROR_PROCESS_TYPE.RETRY_AND_DELAY;
        }
        
        if(this.retryNumber < config.MAX_RETRY_NUMBER) {
          this.increaseRetryNumber();
          return Command.ERROR_PROCESS_TYPE.RETRYABLE;
        }
  
        // fail
        return Command.ERROR_PROCESS_TYPE.FAIL;
      }

    //
    _getIndexName(timestamp) {
        return indicesNameService.buildIndexName(WALLET_RESULT_INDEX_PREFIX, timestamp, INDEX_TIME_FRAME_FORMAT);
    }
    _getFailIndexName() {
        return WALLET_INDEX_FAIL_PREFIX;
    }
    static getDocumentId(walletResult) {
        return walletResult.ticket_id || walletResult.transaction_id;
    }
    static isSuccessWalletResult(walletResult) {
        return walletResult.responseStatus == 'success';
    }
}

module.exports = WalletDeleteOldIndexCommand;