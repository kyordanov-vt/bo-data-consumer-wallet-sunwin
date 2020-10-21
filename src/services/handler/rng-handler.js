const logger = require('../../lib/logger');
let commandManager = require('../command/manager/command-manager');
const NB_PROCESS_MSG = 50;
const INTERVAL_PROCESS_TIME = 2000;
const MAX_NUMBER_PROCESS_BATCH = 1;
commandManager = new commandManager({numberProcessMessages:NB_PROCESS_MSG,intervalProcessTime:INTERVAL_PROCESS_TIME,maxNumberProcessBatch:MAX_NUMBER_PROCESS_BATCH})

const { RngResultModel } = require('../command/model/rng/rng-result.model');
const RngResultCommand = require('../command/model/rng/rng-result.command');

const processData = async (gameresult, rawMsg) => {
    logger.logDebug(`RNG handler received new message %j`, gameresult);

    const rngResultDatas = await RngResultModel.build(gameresult, rawMsg);

    for (let i = 0; i < rngResultDatas.length; i++) {
        if (rngResultDatas[i].isSkipped()) 
            return;
        const rngResultCommand = new RngResultCommand({ data: rngResultDatas[i] });
        if (rngResultCommand.isValid()) {
            commandManager.push(rngResultCommand);
        }
    }
};

const setCommitMessage = (func) => {
    commandManager.setCommitMessageFunc(func);
};
const setEmitErrorMessage = (func) => {
    commandManager.setEmitErrorMessage(func);
};

module.exports = {
    processData,
    setCommitMessage,
    setEmitErrorMessage,
};