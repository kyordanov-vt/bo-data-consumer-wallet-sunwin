const logger = require('../lib/logger');
const commandManager = require('./command-service/normal-commands-manager');

const slotHandlerTest = require('./new-version-handler/slot-handler-test');
const rngHandlerTest = require('./new-version-handler/rng-handler-test')

const fowardHandler = async (gameresult, rawMsg) => {
    if(gameresult.service.includes('kts') || gameresult.category === 'slot' || gameresult.service === 'ktmn_5999'){
        slotHandlerTest.processData(gameresult,rawMsg);
    } else if (gameresult.service.includes('ktrng') || gameresult.category === 'rng' || gameresult.service === 'ktmn_5998'){
        rngHandlerTest.processData(gameresult, rawMsg);
    } else if (gameresult.service.includes('ktc') || gameresult.category === 'card'){
      // cardHandlerTest.processData(gameresult, rawMsg);
    }
  logger.logDebug(`Received new Command %j`, gameresult);
};

const setCommitMessage = (func) => {
  commandManager.setCommitMessageFunc(func);
};
const setEmitErrorMessage = (func) => {
  commandManager.setEmitErrorMessage(func);
};

module.exports = {
  fowardHandler,
  setCommitMessage,
  setEmitErrorMessage,
};