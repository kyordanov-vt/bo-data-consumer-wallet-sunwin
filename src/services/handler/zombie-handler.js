const logger = require('../../lib/logger');
const commandManager = require('../command/manager/buffer-commands-manager');

const { ZombieResultModel } = require('../command/model/zombie/zombie-result.model');

const ZombieResultCommand = require('../command/model/zombie/zombie-result.command');
const ZombieLiabilityCommand = require('../command/model/zombie/zombie-liability.command');

const processData = async (gameresult, rawMsg) => {
  logger.logDebug(`Received new Command %j`, gameresult);

  const zombieData = await ZombieResultModel.build(gameresult, rawMsg);
  if(zombieData.isSkipped()) return;
  
  // zombie result
  const zombieResultCommand = new ZombieResultCommand({ data: zombieData });
  if(zombieResultCommand.isValid()) {
    commandManager.push(zombieResultCommand);
  }

  // zombie liability
  const zombieLiabilityCommand = new ZombieLiabilityCommand({ data: zombieData });
  if(zombieLiabilityCommand.isValid()) {
    commandManager.push(zombieLiabilityCommand);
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