const userService = require('../../../user-service');

const logger = require('../../../../lib/logger');
const telegram = require('../../../../lib/telegram');

const config = require('../../../../config');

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

      if (gameData.game_id == 'ktf_1998') {
        // Support Prod fish 2.
        gameResult.userType = 'user';
        gameResult.userBrand = config.DEFAULT_USER_BRAND;
      } else {
        await userService.populateBasicUser(gameResult);
      }

      /*
            Special rule for wallet.
        */

      // 1. BET: set winlost = 0, gain = 0.
      if (WalletResultModel.ACTION_IGNORE_WINLOSS.includes(request.action)) {
        gameData.game_winlost = 0;
        gameData.game_gain = 0;
      }

      // 2. Reserve: show due amount in game your bet.
      if (
        request.action === 'RESERVE' &&
        gameResult.logInfo &&
        gameResult.logInfo.response &&
        gameResult.logInfo.response.hasOwnProperty('dues_amount')
      ) {
        gameData.game_your_bet += `. Dues amount: ${gameResult.logInfo.response.dues_amount}`;
        gameData.dues_amount = gameResult.logInfo.response.dues_amount;
      }

      // 3. Reserve: set ticket ID = ''. TODO: remove later, hard for game now.
      if (request.action === 'RESERVE') {
        gameData.ticket_id = '';
        gameData.game_stake = 0;
        gameData.game_winlost = 0;
        gameData.game_gain = 0;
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
        game_your_bet: gameData.game_your_bet,
        amount: request.amount,
        game_stake: gameData.game_stake,
        winloss: gameData.game_winlost,
        game_gain: gameData.game_gain,
        tax: gameData.game_tax,
        action: request.action,
        action_option: request.option,
        wallet_type: request.wallet_type || 0,
        response: gameResult.logInfo && gameResult.logInfo.response,
        game_reserve: gameData.game_reserve,
        game_detail: gameData.game_detail,
        net_turnover: gameData.net_turnover,
        current_result: gameData.current_result,
        game_ticket_status: gameData.game_ticket_status,
        is_add_on_game: gameData.is_add_on_game,
        responseStatus: gameResult.logInfo && gameResult.logInfo.status,
        dues_amount: gameData.dues_amount,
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
        `WalletResultModel.build has error: ${
          error.message
        } - rawMsg: ${JSON.stringify(rawMsg)}`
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


      if (gameData.game_id == 'ktf_1998') {
        // Support Prod fish 2.
        gameResult.userType = 'user';
        gameResult.userBrand = config.DEFAULT_USER_BRAND;
      } else {
        await userService.populateBasicUser(gameResult);
      }

      /*
            Special rule for wallet.
        */

      // 1. BET: set winlost = 0, gain = 0.
      if (WalletResultModel.ACTION_IGNORE_WINLOSS.includes(request.action)) {
        gameData.game_winlost = 0;
        gameData.game_gain = 0;
      }

      // 2. Reserve: show due amount in game your bet.
      if (
        request.action === 'RESERVE' &&
        gameResult.logInfo &&
        gameResult.logInfo.response &&
        gameResult.logInfo.response.hasOwnProperty('dues_amount')
      ) {
        gameData.game_your_bet += `. Dues amount: ${gameResult.logInfo.response.dues_amount}`;
        gameData.dues_amount = gameResult.logInfo.response.dues_amount;
      }

      // 3. Reserve: set ticket ID = ''. TODO: remove later, hard for game now.
      if (request.action === 'RESERVE') {
        gameData.ticket_id = '';
        gameData.game_stake = 0;
        gameData.game_winlost = 0;
        gameData.game_gain = 0;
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
        game_your_bet: gameData.game_your_bet,
        amount: request.amount,
        game_stake: gameData.game_stake,
        winloss: gameData.game_winlost,
        game_gain: gameData.game_gain,
        tax: gameData.game_tax,
        action: request.action,
        action_option: request.option,
        wallet_type: request.wallet_type || 0,
        response: gameResult.logInfo && gameResult.logInfo.response,
        game_reserve: gameData.game_reserve,
        game_detail: gameData.game_detail,
        net_turnover: gameData.net_turnover,
        current_result: gameData.current_result,
        game_ticket_status: gameData.game_ticket_status,
        is_add_on_game: gameData.is_add_on_game,
        responseStatus: gameResult.logInfo && gameResult.logInfo.status,
        dues_amount: gameData.dues_amount,
        bet_type_id: gameData.bet_type_id,
        cId: gameResult.logInfo.cId,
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
        `WalletResultModel.build V2 has error: ${
          error.message
        } - rawMsg: ${JSON.stringify(rawMsg)}`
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
