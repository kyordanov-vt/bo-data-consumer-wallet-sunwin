const MessageHandler = require('./message-handler');
const BufferCommandManager = require('../command/manager/buffer-commands-manager');
const ChatResultCommand = require('../command/model/chat/chat.command');

const logger = require('../../lib/logger');
const config = require('../../config');

const NB_PROCESS_MSG = config.NB_PROCESS_MSG || 50;
const INTERVAL_PROCESS_TIME = config.INTERVAL_PROCESS_TIME || 2000;
const MAX_NUMBER_PROCESS_BATCH = config.MAX_NUMBER_PROCESS_CHAT_BATCH || 5;
const DELAY_PROCESS_TIME = config.CHAT_DELAY_PROCESS_TIME || 5000;

class ChatMessageHandler extends MessageHandler{
    constructor() {
        super(new BufferCommandManager({
            numberProcessMessages:NB_PROCESS_MSG,
            intervalProcessTime:INTERVAL_PROCESS_TIME,
            maxNumberProcessBatch:MAX_NUMBER_PROCESS_BATCH,
            delayProcessTime: DELAY_PROCESS_TIME,
            name: 'Chat Command Manager'
        }));
    }

    async processData(message, rawMsg) {
        logger.logDebug(`Chat handler received new message %j`, message);
        if (message.data && message.data.data) {
            const chatResultCommand = new ChatResultCommand({ data: message.data.data });
            this.commandManager.push(chatResultCommand);
        }
    };
}

module.exports = ChatMessageHandler;