const MessageHandler = require('./message-handler');
const NoBufferCommandManager = require('../command/manager/nobuffer-commands-manager');
const ChessResultModel = require('../command/model/chess/chess-result/chess-result.model');
const logger = require('../../lib/logger');
const config = require('../../config');
const ChessResultCommand = require('../command/model/chess/chess-result/chess-result.command');
const ChessSessionModel = require('../command/model/chess/chess-session/chess-session.model');
const ChessSessionCommand = require('../command/model/chess/chess-session/chess-session.command');

const NB_PROCESS_MSG = config.NB_PROCESS_MSG || 50;
const INTERVAL_PROCESS_TIME = config.INTERVAL_PROCESS_TIME || 2000;
const MAX_NUMBER_PROCESS_BATCH = config.MAX_NUMBER_PROCESS_CHESS_BATCH || 5;
const DELAY_PROCESS_TIME = config.CHESS_DELAY_PROCESS_TIME || 5000;

class ChessMessageHandler extends MessageHandler{
    constructor() {
        super(new NoBufferCommandManager({
            numberProcessMessages: NB_PROCESS_MSG,
            intervalProcessTime: INTERVAL_PROCESS_TIME,
            maxNumberProcessBatch: MAX_NUMBER_PROCESS_BATCH,
            delayProcessTime: DELAY_PROCESS_TIME,
            name: 'Chess Command Manager'
        }));
    }

    async processData(gameresult, rawMsg) {
        logger.logDebug(`Chess handler received new message %j`, gameresult);
        if (gameresult.logType === 'Time2Log') {
            return;
        }
        const chessResultModels = await ChessResultModel.build(gameresult, rawMsg);

        chessResultModels.forEach(chessResult => {
            if(chessResult.isSkipped()) {
                return;
            }
            const chessResultCommmand = new ChessResultCommand({data: chessResult});
            if (chessResultCommmand.isValid()) {
                this.commandManager.push(chessResultCommmand);
            }
        });

        const chessSessionModel = await ChessSessionModel.build(gameresult, rawMsg);
        const chessSessionCommand = new ChessSessionCommand({ data: chessSessionModel });

        if (chessSessionCommand.isValid()) {
            this.commandManager.push(chessSessionCommand);
        }
    };
}

module.exports = ChessMessageHandler;