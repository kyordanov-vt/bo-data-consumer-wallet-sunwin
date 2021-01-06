const MessageHandler = require('./message-handler');
const CommandManager = require('../command/manager/buffer-commands-manager');
const SlotResultModel = require('../command/model/slot/slot-result.model');
const SlotResultCommand = require('../command/model/slot/slot-result.command');
const SlotResultUpdateGambleCommand = require('../command/model/slot/slot-result-update-gamble.command');
const SlotResultDetailCommand = require('../command/model/slot/slot-result-detail.command');
const SlotResultDeleteOldIndexCommand = require('../command/model/slot/slot-result-delete-old-index.command');

const logger = require('../../lib/logger');
const config = require('../../config');

const NB_PROCESS_MSG = config.NB_PROCESS_MSG || 50;
const INTERVAL_PROCESS_TIME = config.INTERVAL_PROCESS_TIME || 2000;
const MAX_NUMBER_PROCESS_BATCH = config.MAX_NUMBER_PROCESS_SLOT_BATCH || 5;
const DELAY_PROCESS_TIME = config.SLOT_DELAY_PROCESS_TIME || 5000;

class SlotMessageHandler extends MessageHandler{
  constructor() {
    super(new CommandManager({
      numberProcessMessages: NB_PROCESS_MSG, 
      intervalProcessTime: INTERVAL_PROCESS_TIME, 
      maxNumberProcessBatch: MAX_NUMBER_PROCESS_BATCH, 
      delayProcessTime: DELAY_PROCESS_TIME,
      name: 'Slot Command Manager'
    }));
  }
  async processData(gameresult, rawMsg){
    logger.logDebug(`Slot hanlder received new message %j`, gameresult);
  
    const slotResultData = await SlotResultModel.build(gameresult, rawMsg);
    if(!slotResultData.isValid() || slotResultData.isSkipped()) 
      return;
    
    // insert or update slot result
    const slotResultCommand = new SlotResultCommand({data: slotResultData});
    if(slotResultCommand.isValid()) {
      this.commandManager.push(slotResultCommand);
    }
  
    // slot detail result
    const slotResultDetailCommand = new SlotResultDetailCommand({ data: slotResultData });
    if(slotResultDetailCommand.isValid()) {
      this.commandManager.push(slotResultDetailCommand);
    };
  
    // update gamble
    const updateGambleCommand = new SlotResultUpdateGambleCommand({ data: slotResultData });
    if(slotResultData.checkGambleMode() && updateGambleCommand.isValid()) {
      this.commandManager.push(updateGambleCommand);
    };
  
    // delete
    const deleteOldIndexCommand = await SlotResultDeleteOldIndexCommand.build({ data: slotResultData })
    if(deleteOldIndexCommand.isValid()) {
      this.commandManager.push(deleteOldIndexCommand);
    };
  };
}

module.exports = SlotMessageHandler;