const userService = require('../../../user-service');

const logger = require('../../../../lib/logger');
const telegram = require('../../../../lib/telegram');

const config = require('../../../../config');
const { divisionNumberWithDecimal, isUUID } = require('../../../../lib/utils');

class WalletResultModel {
  constructor(data) {
    Object.assign(this, data);
  }

  static async build(gameResult, rawMsg) {
    try {
      const request =
        (gameResult.logInfo &&
          gameResult.logInfo.request &&
          gameResult.logInfo.request.length > 0 &&
          gameResult.logInfo.request[0]) ||
        {};
      const gameData = request.data || {};
      gameResult.userId = gameResult.userId || request.uid;

      await userService.populateBasicUser(gameResult);

      /*
            Special rule for wallet.
        */
      // 1) BET: set winlost = 0, gain = 0
      if (WalletResultModel.ACTION_IGNORE_WINLOSS.includes(request.action)) {
        gameData.game_winlost = 0;
        gameData.game_gain = 0;
      }

      // 2) Nếu RESERVE có dues_amount trong response → lưu lại để append sau khi scale
      const hasDuesAmountFromResp =
        request.action === 'RESERVE' &&
        gameResult.logInfo &&
        gameResult.logInfo.response &&
        Object.prototype.hasOwnProperty.call(gameResult.logInfo.response, 'dues_amount');

      if (hasDuesAmountFromResp) {
        gameData.dues_amount = gameResult.logInfo.response.dues_amount;
      }

      if (gameResult.userId) {
        // 3) Nếu userId là UUID thì dùng USER_AGENT2, ngược lại dùng USER_AGENT1
        if (isUUID(gameResult.userId)) {
          gameData.userAgent = config.USER_AGENT2;
        // Nếu không phải UUID thì dùng USER_AGENT1
        } else {
          gameData.userAgent = config.USER_AGENT1;
        }
      }

      if(gameData.userAgent && gameResult.logInfo && gameResult.logInfo.response) {
        gameResult.logInfo.response.userAgent = gameData.userAgent;
      }

      // 3) RESERVE: reset một số field
      if (request.action === 'RESERVE') {
        gameData.ticket_id = '';
        gameData.game_stake = 0;
        gameData.game_winlost = 0;
        gameData.game_gain = 0;
      }

      // ===== Lấy amount_after raw từ rawResponse =====
      const amountAfterRaw =
        (gameResult.logInfo &&
          gameResult.logInfo.rawResponse &&
          Array.isArray(gameResult.logInfo.rawResponse.data) &&
          gameResult.logInfo.rawResponse.data[0] &&
          gameResult.logInfo.rawResponse.data[0].amount_after) || 0;

      // ===== Scale theo exchangeRate =====
      const ex = Number(gameResult.logInfo && gameResult.logInfo.exchangeRate) || 1;
      const exchangeRate = ex > 0 ? ex : 1;
      const scale = (v) => divisionNumberWithDecimal(v, exchangeRate);

      // Scale các trường ở request
      request.amount = scale(request.amount);

      // Scale các trường tiền tệ trong gameData (nếu là số)
      if (typeof gameData.game_stake === 'number') gameData.game_stake = scale(gameData.game_stake);
      if (typeof gameData.game_winlost === 'number') gameData.game_winlost = scale(gameData.game_winlost);
      if (typeof gameData.game_gain === 'number') gameData.game_gain = scale(gameData.game_gain);
      if (typeof gameData.net_turnover === 'number') gameData.net_turnover = scale(gameData.net_turnover);
      if (typeof gameData.game_reserve === 'number') gameData.game_reserve = scale(gameData.game_reserve);
      if (typeof gameData.game_tax === 'number') gameData.game_tax = scale(gameData.game_tax);
      if (typeof gameData.promotion_amt === 'number') gameData.promotion_amt = scale(gameData.promotion_amt);
      if (typeof gameData.dues_amount === 'number') gameData.dues_amount = scale(gameData.dues_amount);

      // Scale amount_after
      const amountAfter = scale(amountAfterRaw);

      // Append "Dues amount: ..." sau khi scale để hiển thị đúng đơn vị
      if (hasDuesAmountFromResp) {
        gameData.game_your_bet = (gameData.game_your_bet || '') + `. Dues amount: ${gameData.dues_amount}`;
      }

      const validWalletResult = {
        service_id: gameData.game_id && gameData.game_id.split('_')[1],
        service_category: gameData.game_id && gameData.game_id.split('_')[0],
        ticket_id: gameData.game_ticket_id,
        game_round_id: gameData.game_round_id,
        transaction_id: request.transaction_id,
        ref_id: request.reference_id,
        session_timestamp: gameResult.timeUTC,
        timestamp: gameResult.timeUTC,
        user_id: request.uid,
        user_type: gameResult.userType,
        user_brand: gameResult.userBrand,
        user_agent: gameData.userAgent,
        game_your_bet: gameData.game_your_bet,
        amount: request.amount,                    // đã scale
        game_stake: gameData.game_stake,           // đã scale
        winloss: gameData.game_winlost,            // đã scale
        game_gain: gameData.game_gain,             // đã scale
        tax: gameData.game_tax,                    // đã scale (nếu có)
        action: request.action,
        action_option: request.option,
        wallet_type: request.wallet_type || 0,
        response: gameResult.logInfo && gameResult.logInfo.response,
        first_amount_after: amountAfter,           // đã scale
        amount_after: amountAfter,                 // đã scale
        game_reserve: gameData.game_reserve,       // đã scale (nếu có)
        game_detail: gameData.game_detail,
        net_turnover: gameData.net_turnover,       // đã scale
        current_result: gameData.current_result,
        game_ticket_status: gameData.game_ticket_status,
        is_add_on_game: gameData.is_add_on_game,
        responseStatus: gameResult.logInfo && gameResult.logInfo.status,
        dues_amount: gameData.dues_amount,         // đã scale (nếu có)
        bet_type_id: gameData.bet_type_id || 0,
        promotion_amt: gameData.promotion_amt || 0,// đã scale (nếu có)
        promotion_code: gameData.promotion_code,
        game_currency: gameData.game_currency,
        isSkipped: WalletResultModel.ignoreWalletResult(gameResult),
      };

      return new WalletResultModel({
        rawMsg,
        gameResult,
        msg: validWalletResult,
         transformVersion: '1.0',
      });
    } catch (error) {
      logger.logError(
        'WalletResultModel.build has error: %s - rawMsg: %j',
        error.message,
        rawMsg
      );
      logger.logDebug('error: %s - rawMsg: %j', error, rawMsg);
      telegram.sendMessage(
        config.TELEGRAM_USER_ID,
        `WalletResultModel.build has error: ${error.message} - rawMsg: ${JSON.stringify(rawMsg)}`
      );
      return null;
    }
  }


  static async buildV2(gameResult, rawMsg) {
    try {
      const request = (gameResult.logInfo && gameResult.logInfo.gamemsRequest) || {};
      const gameData = request.data || {};
      gameResult.userId = gameResult.userId || request.uid;

      const requestInf = (gameResult.logInfo && gameResult.logInfo.request) || {};
      const requestInfData = requestInf.data || {};

      await userService.populateBasicUser(gameResult);

      // ===== Special rule (giữ nguyên như cũ) =====
      if (WalletResultModel.ACTION_IGNORE_WINLOSS.includes(request.action)) {
        gameData.game_winlost = 0;
        gameData.game_gain = 0;
      }

      // Chuẩn bị flag để biết có dues_amount từ response hay không
      const hasDuesAmountFromResp =
        request.action === 'RESERVE' &&
        gameResult.logInfo &&
        gameResult.logInfo.response &&
        Object.prototype.hasOwnProperty.call(gameResult.logInfo.response, 'dues_amount');

      if (hasDuesAmountFromResp) {
        // tạm lưu lại, sẽ append sau khi scale
        gameData.dues_amount = gameResult.logInfo.response.dues_amount;
      }

      const hasUserAgentFromResp =
        gameResult.logInfo &&
        gameResult.logInfo.request &&
        Object.prototype.hasOwnProperty.call(gameResult.logInfo.request, 'userAgent');

      if (hasUserAgentFromResp) {
        gameData.userAgent = gameResult.logInfo.request.userAgent.toLowerCase();
      }

      if (request.action === 'RESERVE') {
        gameData.ticket_id = '';
        gameData.game_stake = 0;
        gameData.game_winlost = 0;
        gameData.game_gain = 0;
      }

      // ===== Lấy amount_after raw rồi scale =====
      const rawAmountAfter =
        (gameResult.logInfo &&
          gameResult.logInfo.gamemsResponse &&
          gameResult.logInfo.gamemsResponse.amount_after) || 0;

      // ====== SCALE THE NUMBERS BY exchangeRate ======
      const ex =
        (gameResult.logInfo && Number(gameResult.logInfo.exchangeRate)) || 1;
      const exchangeRate = ex > 0 ? ex : 1;
      const scale = (v) => divisionNumberWithDecimal(v, exchangeRate);
      // Scale các trường ở request + gameData
      request.amount = scale(request.amount);

      // Các trường tiền tệ trong gameData (nếu có)
      if (typeof gameData.game_stake === 'number') gameData.game_stake = scale(gameData.game_stake);
      if (typeof gameData.game_winlost === 'number') gameData.game_winlost = scale(gameData.game_winlost);
      if (typeof gameData.game_gain === 'number') gameData.game_gain = scale(gameData.game_gain);
      if (typeof gameData.net_turnover === 'number') gameData.net_turnover = scale(gameData.net_turnover);
      if (typeof gameData.game_reserve === 'number') gameData.game_reserve = scale(gameData.game_reserve);
      if (typeof gameData.game_tax === 'number') gameData.game_tax = scale(gameData.game_tax);
      if (typeof gameData.promotion_amt === 'number') gameData.promotion_amt = scale(gameData.promotion_amt);
      if (typeof gameData.dues_amount === 'number') gameData.dues_amount = scale(gameData.dues_amount);

      // Scale amount_after
      const amountAfter = scale(rawAmountAfter);

      // Append "Dues amount: ..." sau khi scale (nếu là RESERVE)
      if (hasDuesAmountFromResp) {
        const duesStr = typeof gameData.dues_amount === 'number' ? gameData.dues_amount : '';
        // đảm bảo có khoảng trắng/chuẩn câu
        gameData.game_your_bet = (gameData.game_your_bet || '') + `. Dues amount: ${duesStr}`;
      }

      const validWalletResult = {
        service_id: gameData.game_id && gameData.game_id.split('_')[1],
        service_category: gameData.game_id && gameData.game_id.split('_')[0],
        ticket_id: gameData.game_ticket_id,
        game_round_id: gameData.game_round_id,
        player_round_id: requestInfData.playerRoundId,
        transaction_id: request.transaction_id,
        ref_id: request.reference_id,
        session_timestamp: gameResult.timeUTC,
        timestamp: gameResult.timeUTC,
        user_id: request.uid,
        user_type: gameResult.userType,
        user_brand: gameResult.userBrand,
        user_agent: gameData.userAgent,
        game_your_bet: gameData.game_your_bet,
        amount: request.amount,                    // đã scale
        game_stake: gameData.game_stake,           // đã scale
        winloss: gameData.game_winlost,            // đã scale
        game_gain: gameData.game_gain,             // đã scale
        tax: gameData.game_tax,                    // đã scale (nếu có)
        action: request.action,
        action_option: request.option,
        wallet_type: request.wallet_type || 0,
        response: gameResult.logInfo && gameResult.logInfo.response,
        first_amount_after: amountAfter,           // đã scale
        amount_after: amountAfter,                 // đã scale
        game_reserve: gameData.game_reserve,       // đã scale (nếu có)
        game_detail: gameData.game_detail,
        net_turnover: gameData.net_turnover,       // đã scale
        current_result: gameData.current_result,
        game_ticket_status: gameData.game_ticket_status,
        is_add_on_game: gameData.is_add_on_game,
        responseStatus: gameResult.logInfo && gameResult.logInfo.status,
        dues_amount: gameData.dues_amount,         // đã scale (nếu có)
        bet_type_id: gameData.bet_type_id || 0,
        promotion_amt: gameData.promotion_amt || 0,// đã scale (nếu có)
        promotion_code: gameData.promotion_code,
        cId: gameResult.logInfo.cId,
        game_currency: gameData.game_currency,
        isSkipped: WalletResultModel.ignoreWalletResult(gameResult),
      };

      return new WalletResultModel({
        rawMsg,
        gameResult,
        msg: validWalletResult,
        transformVersion: '2.0',
      });
    } catch (error) {
      logger.logError(
        'WalletResultModel.build V2 has error: %s - rawMsg: %j',
        error.message,
        rawMsg
      );
      logger.logDebug('error: %s - rawMsg: %j', error, rawMsg);
      telegram.sendMessage(
        config.TELEGRAM_USER_ID,
        `WalletResultModel.build V2 has error: ${error.message} - rawMsg: ${JSON.stringify(rawMsg)}`
      );
      return null;
    }
  }

  isSkipped() {
    return this.msg.isSkipped;
  }

  isFinished() {
    return WalletResultModel.ACTION_FINISH.includes(this.msg.action);
  }

  static ignoreWalletResult(gameresult) {
    const userType = gameresult.userType
      ? gameresult.userType.toLowerCase()
      : '';
    return userType === 'bot';
  }
}
WalletResultModel.ACTION_IGNORE_WINLOSS = ['BET'];
WalletResultModel.ACTION_FINISH = ['WIN', 'RESERVE', 'RELEASE', 'CANCEL', 'win', 'reserve', 'release', 'cancel'];

module.exports = WalletResultModel;
