const { TelegramService } = require("../../lib/telegram-bot-notify");
const NotifyMessageCommand = require("../command/model/notify-message/notify-message.command");
const MessageHandler = require("./message-handler");
const config = require("../../config");
const logger = require("../../lib/logger");
const NotifyCommandsManager = require("../command/manager/notify-command-manager");

const NB_PROCESS_MSG = config.NB_PROCESS_MSG || 50;
const INTERVAL_PROCESS_TIME = config.INTERVAL_PROCESS_TIME || 2000;
const DELAY_PROCESS_TIME = config.NOTIFY_MESSAGE_DELAY_PROCESS_TIME || 5000;
const telegramBotsConfig = require("../../../telegram-config.json");

class NotifyMessageHandler extends MessageHandler {
  constructor() {
    super(
      new NotifyCommandsManager({
        numberProcessMessages: NB_PROCESS_MSG,
        intervalProcessTime: INTERVAL_PROCESS_TIME,
        maxNumberProcessBatch: 1,
        delayProcessTime: DELAY_PROCESS_TIME,
        name: "Notify Message Command Manager",
      }),
    );

    if (!telegramBotsConfig || !Array.isArray(telegramBotsConfig)) {
      throw new Error("[NotifyMessageHandler] Invalid telegram config");
    }

    this.telegram = TelegramService.getInstance();
    this.telegram.registerBots(telegramBotsConfig);
  }
    setCommitMessage(func) {
        this.commitMessage = func;
    }

  async processData(listKafkaMessages, _rawMsg) {
    logger.logDebug(
      `NotifyMessageHandler received new messages %j`,
      listKafkaMessages.length,
    );

    listKafkaMessages.forEach((msg) => {
      const matchTelegramInfo = this._getMatchTelegram(msg.message);
      if (!matchTelegramInfo) return;

      const notifyCommand = new NotifyMessageCommand({
        data: msg.message,
        telegramClient: matchTelegramInfo.bot,
        chatId: matchTelegramInfo.chatId,
      });

      this.commandManager.push(notifyCommand);
    });

    this.commitMessage(_rawMsg);
  }

  // Logic rule chọn xem bot nào, group id nào
  _getMatchTelegram(notifyMessage = {}) {
    const telegramInstance = this.telegram.getBotByMessage(notifyMessage);
    if (telegramInstance) {
      return {
        bot: telegramInstance.client,
        chatId: telegramInstance.config.defaultChatId,
      };
    }

    logger.logError(
      `[NotifyMessageHandler] No matched telegram bot for notify message %j`,
      notifyMessage,
    );
    return;
  }
}

module.exports = NotifyMessageHandler;
