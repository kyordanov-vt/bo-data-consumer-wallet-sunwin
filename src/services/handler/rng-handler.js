const logger = require('../../lib/logger');
const commandManager = require('../command/manager/nobuffer-commands-manager');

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