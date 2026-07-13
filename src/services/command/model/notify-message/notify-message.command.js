const moment = require("moment-timezone");
const Command = require("../command");
const { MESSAGE_TYPES } = require("../../../../utils/notify-message");
const logger = require("../../../../lib/logger");

class NotifyMessageCommand extends Command {
  constructor({ data, telegramClient, chatId }) {
    super({ data, type: "notify-message" });
    this.telegramClient = telegramClient;
    this.chatId = chatId;
  }

  async execute() {
    const notifyMessage = this.data || {};
    const {
      content = {},
      source,
      source_server_ip,
      pid,
      type,
      category,
      routing,
      created_at
    } = notifyMessage;


    const tags = Array.isArray(routing?.tags)
      ? routing.tags.join(", ")
      : (routing?.tags ?? "");

    const issueText = content?.message || "No message provided";

    const markdownMessage = [
      "",
      // `*Service:* \`${service ?? "N/A"}\``,
      `*Message:* ${issueText}`,
      "",
      `*Source:* \`${source ?? "N/A"}\``,
      `*Detected at:* \`${moment(created_at).tz('Asia/Ho_Chi_Minh').format(('DD/MM/YYYY HH:mm:ss'))}\` (${moment().diff(moment(created_at), 'minutes')} minutes ago)`,
      `*Server IP:* \`${source_server_ip ?? "N/A"}\``,
      `*PID:* \`${pid ?? "N/A"}\``,
      `*Type:* \`${type ?? "N/A"}\``,
      `*Category:* \`${category ?? "N/A"}\``,
      `*Tags:* \`${tags || "N/A"}\``,
    ].join("\n");

    if (content?.message_type === MESSAGE_TYPES.TEXT) {
      try {
        await this.telegramClient.sendMessage(this.chatId, markdownMessage);
        return;
      } catch (err) {
        logger.logError(
          `[NotifyMessageCommand] send failed to chatId=${this.chatId}, err=${JSON.stringify(err)}`,
        );
        return;
      }
    }

    return;
  }
}

module.exports = NotifyMessageCommand;
