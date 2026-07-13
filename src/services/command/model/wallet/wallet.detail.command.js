const moment = require('moment');
const _ = require('lodash');
const Command = require('../command');
const indicesNameService = require('../../../indices-name-service');
const redisClient = require('../../../../lib/redis-client');
const config = require('../../../../config');
const { TIME_FRAME_FORMAT } = require('../../../../source/subscribe-constants');

const WALLET_DETAIL_INDEX_PREFIX = config.ES_PREFIX + 'wallet-detail-';
const INDEX_TIME_FRAME_FORMAT = TIME_FRAME_FORMAT.WEEK;

const TRANSACTION_FAIL_REDIS_KEY = 'TransactionFail';

class WalletDetailCommand extends Command {
    constructor({ data }) {
        super({ data, type: 'wallet-detail-count' });
    }

    async execute() {
        // walletResult Bet: {"service_id":"3974","service_category":"ktrng","ticket_id":"01b3dfe5-ed74-4f71-952f-c5277e5efbc5","game_round_id":"4e436ee558f04127b091685b53a972e6","transaction_id":"cb47d65e-b0e3-4f1c-ac3a-d22630f6c4c1","ref_id":"","session_timestamp":1634490302735,"timestamp":1634490302735,"user_id":"xxxxx_ktekbot1125","user_type":"user","user_brand":"xxxxx","game_your_bet":"Choi Baccarat 88; Phien #005290; Cuoc PLAYER_PAIR 50000, BANKER 100000","amount":100000,"game_stake":150000,"winloss":0,"game_gain":0,"tax":0,"action":"BET","action_option":"","wallet_type":0,"response":{"amount":88854601521,"transactionId":"cb47d65e-b0e3-4f1c-ac3a-d22630f6c4c1","agencyTransactionId":"504522d5-ceaf-4cea-a76c-98300817af8e","status":"OK","errorCodes":200,"message":"Successfully","time":1634490302770},"game_reserve":0,"net_turnover":0,"current_result":"","game_ticket_status":"Running","is_add_on_game":false,"responseStatus":"success","isSkipped":false}
        // walletResult Commit credit: {"service_id":"1992","service_category":"ktf","ticket_id":"d1580604-f058-4eca-be00-9fd2190e86d4","game_round_id":"eb44c1dd-2898-47fa-8136-b63edf6db37e","transaction_id":"da5753c0-7b3b-4600-b1ce-2bc7a9c1d602","ref_id":"c00787b7-3214-4694-abb7-37770d075580","session_timestamp":1634525237581,"timestamp":1634525237581,"user_id":"gemi_user1034","user_type":"user","user_brand":"gemi","game_your_bet":"Bat dau choi game Fish OP.","amount":0,"game_stake":0,"winloss":0,"game_gain":0,"tax":0,"action":"COMMIT","action_option":"CREDIT","wallet_type":0,"response":{"amount":817145316,"transactionId":"da5753c0-7b3b-4600-b1ce-2bc7a9c1d602","agencyTransactionId":1,"status":"OK","errorCodes":200,"message":"Successfully","time":1634525237582,"dues_amount":0},"game_reserve":0,"game_detail":"","net_turnover":0,"current_result":"","game_ticket_status":"Running","is_add_on_game":false,"responseStatus":"success","isSkipped":false}
        const walletResult = _.get(this, 'data.msg', {});
        if (!this._isSuccessWalletResult(walletResult)) {
            const action = walletResult.action ? walletResult.action.toLowerCase() : '';
            const actionOption = walletResult.action_option ? walletResult.action_option.toLowerCase() : '';
            if (action === 'bet' || (action === 'commit' && actionOption === 'actionOption')) {
                // Skip store data at that time.
                // await redisClient.hsetAsync(TRANSACTION_FAIL_REDIS_KEY, walletResult.transaction_id, JSON.stringify(walletResult));
            }
        }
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
                userAgent: walletResult.user_agent,
                userBrand : walletResult.user_brand,
                userType: walletResult.user_type,
                action : walletResult.action,
                status : walletResult.responseStatus,
                cId: walletResult.cId,
                timeExe: gameResult.logInfo.timeExe || 0,
                timeRequest: gameResult.logInfo.timeRequest || 0,
                detail : gameResult,
                gameCurrency: walletResult.game_currency,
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