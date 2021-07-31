const MessageHandler = require('./message-handler');
const NoBufferCommandManager = require('../command/manager/nobuffer-commands-manager');

const WalletModel = require('../command/model/wallet/wallet.model');
const WalletCommand = require('../command/model/wallet/wallet.command');
const WalletDeleteOldIndexCommand = require('../command/model/wallet/wallet-delete-old-index.command');
const WalletDetailCommand = require('../command/model/wallet/wallet.detail.command');

const logger = require('../../lib/logger');
const config = require('../../config');

const NB_PROCESS_MSG = config.NB_PROCESS_MSG || 50;
const INTERVAL_PROCESS_TIME = config.INTERVAL_PROCESS_TIME || 2000;
const MAX_NUMBER_PROCESS_BATCH = config.MAX_NUMBER_PROCESS_WALLET_BATCH || 5;
const DELAY_PROCESS_TIME = config.WALLET_DELAY_PROCESS_TIME || 5000;

class WalletMessageHandler extends MessageHandler {
  constructor() {
    super(
      new NoBufferCommandManager({
        numberProcessMessages: NB_PROCESS_MSG,
        intervalProcessTime: INTERVAL_PROCESS_TIME,
        maxNumberProcessBatch: MAX_NUMBER_PROCESS_BATCH,
        delayProcessTime: DELAY_PROCESS_TIME,
        name: 'Wallet Command Manager',
      })
    );
  }

  async processData(gameresult, rawMsg) {
    let walletModel;
    logger.logDebug(`Wallet handler received new message %j`, gameresult);

    if (gameresult.version === 'v2') {
      walletModel = await WalletModel.buildV2(gameresult, rawMsg);
    } else {
      walletModel = await WalletModel.build(gameresult, rawMsg);
    }

    if (!walletModel || walletModel.isSkipped()) {
      return;
    }

    if (walletModel.msg && walletModel.msg.responseStatus == 'success') {
      // upsert wallet
      const walletCommand = new WalletCommand({ data: walletModel });
      if (walletCommand.isValid()) {
        this.commandManager.push(walletCommand);
      }

      // delete
      const deleteOldIndexCommand = await WalletDeleteOldIndexCommand.build({
        data: walletModel,
      });
      if (deleteOldIndexCommand.isValid()) {
        this.commandManager.push(deleteOldIndexCommand);
      }
    }

    // upsert wallet detail
    const walletDetailCommand = new WalletDetailCommand({ data: walletModel });
    if (walletDetailCommand.isValid()) {
      this.commandManager.push(walletDetailCommand);
    }
    
  }
}

module.exports = WalletMessageHandler;
