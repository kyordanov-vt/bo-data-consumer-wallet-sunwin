const MessageHandler = require('./message-handler');
const BufferCommandManager = require('../command/manager/buffer-commands-manager');
const TurnOverCommand = require('../command/model/turn-over/turn-over.command');
const TurnOverModel = require('../command/model/turn-over/turn-over.model');

const logger = require('../../lib/logger');
const config = require('../../config');

const NB_PROCESS_MSG = config.NB_PROCESS_MSG || 50;
const INTERVAL_PROCESS_TIME = config.INTERVAL_PROCESS_TIME || 2000;
const MAX_NUMBER_PROCESS_BATCH = config.MAX_NUMBER_PROCESS_TURN_OVER_BATCH || 5;
const DELAY_PROCESS_TIME = config.TURN_OVER_DELAY_PROCESS_TIME || 5000;

class TurnOverMessageHandler extends MessageHandler{
    constructor() {
        super(new BufferCommandManager({
            numberProcessMessages:NB_PROCESS_MSG,
            intervalProcessTime:INTERVAL_PROCESS_TIME,
            maxNumberProcessBatch:MAX_NUMBER_PROCESS_BATCH,
            delayProcessTime: DELAY_PROCESS_TIME,
            name: 'Turn Over Command Manager'
        }));
    }

    async processData(listGameresult,rawMsg) {
        const turnOverDataList = await TurnOverModel.build(listGameresult, rawMsg);
        for(const turnOverData of turnOverDataList){
            logger.logDebug(`Turn over to handler received new message %j`, turnOverData);
            const turnOverCommand = new TurnOverCommand({ data: turnOverData });
            this.commandManager.push(turnOverCommand);
        }
    };
}

module.exports = TurnOverMessageHandler;