const MessageHandler = require('./message-handler');
const RngResultModel = require('../command/model/rng/rng-result/rng-result.model');
const RngSessionModel = require('../command/model/rng/rng-session/rng-session.model');
const RngResultCommand = require('../command/model/rng/rng-result/rng-result.command');
const RngSessionCommand = require('../command/model/rng/rng-session/rng-session.command');
const NoBufferCommandManager = require('../command/manager/nobuffer-commands-manager');

const logger = require('../../lib/logger');
const config = require('../../config');

const NB_PROCESS_MSG = config.NB_PROCESS_MSG || 50;
const INTERVAL_PROCESS_TIME = config.INTERVAL_PROCESS_TIME || 2000;
const MAX_NUMBER_PROCESS_BATCH = config.MAX_NUMBER_PROCESS_RNG_BATCH || 5;
const DELAY_PROCESS_TIME = config.RNG_DELAY_PROCESS_TIME || 5000;

class RngMessageHandler extends MessageHandler{
    constructor() {
        super(new NoBufferCommandManager({
            numberProcessMessages:NB_PROCESS_MSG,
            intervalProcessTime:INTERVAL_PROCESS_TIME,
            maxNumberProcessBatch:MAX_NUMBER_PROCESS_BATCH,
            delayProcessTime: DELAY_PROCESS_TIME,
            name: 'Rng Command Manager'
        }));
    }

    async processData(gameresult, rawMsg) {
        logger.logDebug(`RNG handler received new message %j`, gameresult);

        try {
            const rngSession = await RngSessionModel.build(gameresult, rawMsg);
            if(rngSession.isValid() && !rngSession.isSkipped()) {
                const rngSessionCommand = new RngSessionCommand({data: rngSession });
                this.commandManager.push(rngSessionCommand);
            }
        } catch (err) {
            console.log(err);
        }
        
        const rngResultDatas = await RngResultModel.build(gameresult, rawMsg);
        for (let i = 0; i < rngResultDatas.length; i++) {
            if (rngResultDatas[i].isSkipped()) {
                continue;
            }
            const rngResultCommand = new RngResultCommand({ data: rngResultDatas[i] });
            if (rngResultCommand.isValid()) {
                this.commandManager.push(rngResultCommand);
            }
        }
    };
}

module.exports = RngMessageHandler;