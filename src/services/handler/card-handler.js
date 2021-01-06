const MessageHandler = require('./message-handler');
const CardResultModel = require('../command/model/card/card-result.model');
const CardResultCommand = require('../command/model/card/card-result.command');
const NoBufferCommandManager = require('../command/manager/nobuffer-commands-manager');

const logger = require('../../lib/logger');
const config = require('../../config');

const NB_PROCESS_MSG = config.NB_PROCESS_MSG || 50;
const INTERVAL_PROCESS_TIME = config.INTERVAL_PROCESS_TIME || 2000;
const MAX_NUMBER_PROCESS_BATCH = config.MAX_NUMBER_PROCESS_CARD_BATCH || 5;
const DELAY_PROCESS_TIME = config.CARD_DELAY_PROCESS_TIME || 5000;

class CardMessageHandler extends MessageHandler{
    constructor() {
        super(new NoBufferCommandManager({
            numberProcessMessages   : NB_PROCESS_MSG,
            intervalProcessTime     : INTERVAL_PROCESS_TIME,
            maxNumberProcessBatch   : MAX_NUMBER_PROCESS_BATCH,
            delayProcessTime        : DELAY_PROCESS_TIME,
            name                    : 'Card Command Manager'
        }));
    }

    async processData(gameresult, rawMsg) {
        logger.logDebug(`Card handler received new message %j`, gameresult);
    
        const cardResultDatas = await CardResultModel.build(gameresult, rawMsg);

        if (cardResultDatas && Array.isArray(cardResultDatas)) {
            for (let i = 0; i < cardResultDatas.length; i++) {
                if (cardResultDatas[i].isSkipped()) {
                    continue;
                }
                const cardResultCommand = new CardResultCommand({ data: cardResultDatas[i] });
                if (cardResultCommand.isValid()) {
                    this.commandManager.push(cardResultCommand);
                }
            }
        }
    
    };
}

module.exports = CardMessageHandler;