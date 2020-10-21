const logger = require('../../lib/logger');
let commandManager = require('../command/manager/command-manager');
const NB_PROCESS_MSG = 50;
const INTERVAL_PROCESS_TIME = 2000;
const MAX_NUMBER_PROCESS_BATCH = 1;
commandManager = new commandManager({numberProcessMessages:NB_PROCESS_MSG,intervalProcessTime:INTERVAL_PROCESS_TIME,maxNumberProcessBatch:MAX_NUMBER_PROCESS_BATCH})

const { SlotResultModel } = require('../command/model/slot/slot-result.model');
const SlotResultCommand = require('../command/model/slot/slot-result.command');
const SlotResultUpdateGambleCommand = require('../command/model/slot/slot-result-update-gamble.command');
const SlotResultDetailCommand = require('../command/model/slot/slot-result-detail.command');
const SlotResultDeleteOldIndexCommand = require('../command/model/slot/slot-result-delete-old-index.command');

const processData = async (gameresult, rawMsg) => {
  logger.logDebug(`Slot hanlder received new message %j`, gameresult);

  const slotResultData = await SlotResultModel.build(gameresult, rawMsg);
  if(slotResultData.isSkipped()) return;
  
  // insert or update slot result
  const slotResultCommand = new SlotResultCommand({data: slotResultData});
  if(slotResultCommand.isValid()) {
    commandManager.push(slotResultCommand);
  }

  // slot detail result
  const slotResultDetailCommand = new SlotResultDetailCommand({ data: slotResultData });
  if(slotResultDetailCommand.isValid()) {
    commandManager.push(slotResultDetailCommand);
  };

  // update gamble
  const updateGambleCommand = new SlotResultUpdateGambleCommand({ data: slotResultData });
  if(slotResultData.checkGambleMode() && updateGambleCommand.isValid()) {
    commandManager.push(updateGambleCommand);
  };

  // delete
  const deleteOldIndexCommand = await SlotResultDeleteOldIndexCommand.build({ data: slotResultData })
  if(deleteOldIndexCommand.isValid()) {
    commandManager.push(deleteOldIndexCommand);
  };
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