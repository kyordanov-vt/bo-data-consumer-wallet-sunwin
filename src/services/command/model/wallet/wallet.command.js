const moment = require('moment');
const _ = require('lodash');
const Command = require('../command');
const indicesNameService = require('../../../indices-name-service');
const config = require('../../../../config');
const { TIME_FRAME_FORMAT } = require('../../../../source/subscribe-constants');
const KafkaPublisher = require('../../../../publisher/kafka-pub');
const WalletValidator = require('./wallet-validator');
const logger = require('../../../../lib/logger');
const telegram = require('../../../../lib/telegram');

const WALLET_RESULT_INDEX_PREFIX = config.ES_PREFIX + 'wallet-ticket-';
const WALLET_INDEX_FAIL_PREFIX = config.ES_PREFIX + 'wallet-fail-v2';
const INDEX_TIME_FRAME_FORMAT = TIME_FRAME_FORMAT.WEEK;

const kafkaPublisher = new KafkaPublisher(config.SOURCE_KAFKA_HOST_LIST || [config.SOURCE_KAFKA_HOST], 'monitor-ticket');

const LIST_STATUS_TICKET_CLOSED = ['Draw', 'Lose', 'Win'];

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
      user_agent: walletResult.user_agent,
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
      game_currency: walletResult.game_currency,
      first_amount_after: walletResult.first_amount_after,
      amount_after: walletResult.amount_after,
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
          source: `if (
              ctx._source.session_timestamp <= params.data.session_timestamp &&
              ctx._source.game_ticket_status != 'Draw' &&
              ctx._source.game_ticket_status != 'Lose' &&
              ctx._source.game_ticket_status != 'Win'
            ) { 
              def source =  ctx._source;
              ctx._source = params.data;
              if (ctx._source.first_amount_after == null) {
                ctx._source.first_amount_after = params.data.first_amount_after;
              } else  {
                ctx._source.first_amount_after = source.first_amount_after;
              }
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

  processDone() {
    const rawMsg = this.data && this.data.rawMsg;
    try {
        const msg = this.data.msg;
        if (LIST_STATUS_TICKET_CLOSED.includes(msg.game_ticket_status)) {
          return kafkaPublisher.sendMessage({
              userId          : msg.user_id,
              serviceId       : msg.service_id,
              ticketId        : msg.ticket_id,
              gameRoundId     : msg.game_round_id,
              indexName       : this._getIndexName(msg.session_timestamp),
              time            : msg.session_timestamp,
          });
        }
    } catch (err) {
        logger.logError('ChessTopWinnerModel.build has error: %s - rawMsg: %j', err.message, rawMsg);
        logger.logDebug('error: %s - rawMsg: %j', err, rawMsg);
        telegram.sendMessage(config.TELEGRAM_USER_ID, `ChessTopWinnerModel.build has error: ${err.message} - rawMsg: ${JSON.stringify(rawMsg)}`);
    }
  }

  validateData() {
    return WalletValidator.validate(this.data, this.data.rawMsg);
  }

}

module.exports = WalletCommand;