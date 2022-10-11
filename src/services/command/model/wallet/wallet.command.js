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
    const docId = this._getDocumentId(walletResult);
    const data = {
      service_id: walletResult.service_id,
      service_category: walletResult.service_category,
      ticket_id: walletResult.ticket_id,
      game_round_id: walletResult.game_round_id,
      player_round_id: walletResult.player_round_id,
      transaction_id: walletResult.transaction_id,
      ref_id: walletResult.ref_id,
      session_timestamp: walletResult.session_timestamp,
      timestamp: walletResult.timestamp,
      user_id: walletResult.user_id,
      user_type: walletResult.user_type,
      user_brand: walletResult.user_brand,
      game_your_bet: walletResult.game_your_bet,
      amount: walletResult.amount,
      game_stake: walletResult.game_stake,
      winloss: walletResult.winloss,
      game_gain: walletResult.game_gain,
      tax: walletResult.tax,
      action: walletResult.action,
      action_option: walletResult.action_option,
      wallet_type: walletResult.wallet_type,
      response: walletResult.response,
      game_reserve: walletResult.game_reserve,
      game_detail: walletResult.game_detail,
      net_turnover: walletResult.net_turnover,
      current_result: walletResult.current_result,
      game_ticket_status: walletResult.game_ticket_status,
      is_add_on_game: walletResult.is_add_on_game,
      responseStatus: walletResult.responseStatus,
      dues_amount: walletResult.dues_amount,
      bet_type_id: walletResult.bet_type_id,
      promotion_amt: walletResult.promotion_amt,
      promotion_code: walletResult.promotion_code,
      cId: walletResult.cId,
      isSkipped: walletResult.isSkipped,
    };

    return [
      {
        update: {
          _index: this._getIndexName(walletResult.session_timestamp),
          _id: docId,
          routing: walletResult.service_id,
        },
      },
      {
        script: {
          source: `if (ctx._source.session_timestamp <= params.data.session_timestamp) { 
                    def source =  ctx._source;
                    ctx._source = params.data;
                }`,
          lang: 'painless',
          params: { data },
        },
        upsert: data,
      },
    ];
  }

  getRedisKey(timeFormat) {
    const redisTimeFormat = timeFormat || 'YYYY-MM-DD-HH';
    return `${this.type}-${moment(this.getData().timestamp).format(redisTimeFormat)}`;
  }

  //
  _getIndexName(timestamp) {
    return indicesNameService.buildIndexName(
      WALLET_RESULT_INDEX_PREFIX,
      timestamp,
      INDEX_TIME_FRAME_FORMAT
    );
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