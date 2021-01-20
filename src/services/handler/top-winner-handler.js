const MessageHandler = require('./message-handler');
const NoBufferCommandManager = require('../command/manager/nobuffer-commands-manager');

const ChessTopWinnerModel = require('../command/model/chess/chess-top-winner/chess-top-winner.model');
const ChessTopWinnerCommand = require('../command/model/chess/chess-top-winner/chess-top-winner.command');

const RngTopWinnerModel = require('../command/model/rng/rng-top-winner/rng-top-winner.model');
const RngTopWinnerCommand = require('../command/model/rng/rng-top-winner/rng-top-winner.command');

const MemoryCache = require('../../../src/utils/memory-cache');

const logger = require('../../lib/logger');
const config = require('../../config');

const NB_PROCESS_MSG = config.NB_PROCESS_MSG || 50;
const INTERVAL_PROCESS_TIME = config.INTERVAL_PROCESS_TIME || 2000;
const MAX_NUMBER_PROCESS_BATCH = config.MAX_NUMBER_PROCESS_RNG_BATCH || 5;
const DELAY_PROCESS_TIME = config.RNG_DELAY_PROCESS_TIME || 5000;

const chessCache = new MemoryCache(3000);

const CATEGORIES = {
    CHESS: 'chess',
    RNG: 'rng'
}

const CHESS_SERVICES = ['ktc_7993'];
const RNG_SERVICE_ID = ['3999', '3998', '3997', '3996', '3995', '3994', '3993', '3992', '3991', '3990',
                        '3989', '3988', '3987', '3986', '3985', '3984', '3983', '3982', '3981', '3980',
                        '5998'];

class TopWinnerMessageHandler extends MessageHandler{
    constructor() {
        super(new NoBufferCommandManager({
            numberProcessMessages:NB_PROCESS_MSG,
            intervalProcessTime:INTERVAL_PROCESS_TIME,
            maxNumberProcessBatch:MAX_NUMBER_PROCESS_BATCH,
            delayProcessTime: DELAY_PROCESS_TIME,
            name: 'Top Winner Command Manager'
        }));
    }

    async processData(gameresult, rawMsg) {
        logger.logDebug(`Top Winner handler received new message %j`, gameresult);

        if (gameresult.category === CATEGORIES.CHESS || CHESS_SERVICES.includes(gameresult.service)) {
            const chessTopWinners = await ChessTopWinnerModel.build(gameresult, rawMsg);
            chessTopWinners.forEach(chessTopWinner => {
                const isExisted = chessCache.exists(chessTopWinner.getSessionId());
                if(!chessTopWinner.isSkipped() && !isExisted) {
                    const chessTopWinnerCommand = new ChessTopWinnerCommand({ data: chessTopWinner });
                    this.commandManager.push(chessTopWinnerCommand);
                }
            });
        } else if (gameresult.category === CATEGORIES.RNG || CHESS_SERVICES.includes(gameresult.internal)){
            const rngTopWinners = await RngTopWinnerModel.build(gameresult, rawMsg);
            console.log('dskdksjdksj')
        }
    };
}

module.exports = TopWinnerMessageHandler;