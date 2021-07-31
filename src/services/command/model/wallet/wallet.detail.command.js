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
        const docId = this._getDocumentId(walletResult); // {"service_id":"1993","service_category":"ktf","ticket_id":"6a14d566-2f4b-491c-8f79-002bed0fe8a9","game_round_id":"51e2e366-141b-45a0-86a1-d8c67b763498","transaction_id":"d4f20e32-600b-40c6-b293-439396e57a1c","ref_id":null,"session_timestamp":1627291700960,"timestamp":1627291700960,"user_id":"ktek_user1209","user_type":"user","user_brand":"ktek","game_your_bet":"Choi game Fish: da lay 50000, su dung 50000, thang 200000, con giu lai 50000, tra lai 150000.","amount":150000,"game_stake":50000,"winloss":150000,"game_gain":200000,"tax":0,"action":"WIN","response":{"amount":17878045753,"transactionId":"d4f20e32-600b-40c6-b293-439396e57a1c","agencyTransactionId":1,"status":"OK","errorCodes":200,"message":"Successfully","time":1627291700964,"dues_amount":0},"game_reserve":50000,"game_detail":"Ban 5 vien dan 10000,. Giet 5 con ca, thang 200000","net_turnover":50000,"current_result":"","game_ticket_status":"Win","is_add_on_game":false,"responseStatus":"success","isSkipped":false}
        return [
            { "index": { "_index": this._getIndexName(walletResult.timestamp), "_id": docId} },
            {   
                serviceId : walletResult.service_id,
                category : walletResult.service_category,
                ticketId : walletResult.ticket_id,
                gameRoundId: walletResult.game_round_id,
                transactionId : walletResult.transaction_id,
                refId : walletResult.ref_id,
                timestamp : walletResult.timestamp,
                userId : walletResult.user_id,
                userBrand : walletResult.user_brand,
                userType: walletResult.user_type,
                action : walletResult.action,
                status : walletResult.responseStatus,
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