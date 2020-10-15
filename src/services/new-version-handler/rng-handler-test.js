const logger = require('../../lib/logger');
const commandManager = require('../command-service/normal-commands-manager');

const { RngResultModel } = require('../rng/rng-result.model');
const RngResultCommand = require('../rng/rng-result.command');

const processData = async (gameresult, rawMsg) => {
    logger.logDebug(`Received new Command %j`, gameresult);

    const rngResultData = await RngResultModel.build(gameresult, rawMsg);

    for (let i = 0; i < rngResultData.length; i++) {
        if (rngResultData[i].isSkipped()) return;
        const rngResultCommand = new RngResultCommand({ data: rngResultData[i] });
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