const MessageHandler = require('./message-handler');
const CommandManager = require('../command/manager/buffer-commands-manager');
const FishResultModel = require('../command/model/fish/fish-result.model');
const FishEventSantaResultModel = require('../command/model/fish/fish-event-santa-result.model');
const FishOpenLixiResultModel = require('../command/model/fish/fish-open-lixi-result.model');
const FishResultCommand = require('../command/model/fish/fish-result.command');
const FishEventSantaCommand = require('../command/model/fish/fish-event-santa-result.command');
const FishOpenLixiCommand = require('../command/model/fish/fish-open-lixi-result.command');

const logger = require('../../lib/logger');
const config = require('../../config');
const telegram = require('../../lib/telegram');

const NB_PROCESS_MSG = config.NB_PROCESS_MSG || 50;
const INTERVAL_PROCESS_TIME = config.INTERVAL_PROCESS_TIME || 2000;
const MAX_NUMBER_PROCESS_BATCH = config.MAX_NUMBER_PROCESS_FISH_BATCH || 10;
const DELAY_PROCESS_TIME = config.FISH_DELAY_PROCESS_TIME || 5000;

class FishMessageHandler extends MessageHandler{
  constructor() {
    super(new CommandManager({
      numberProcessMessages: NB_PROCESS_MSG, 
      intervalProcessTime: INTERVAL_PROCESS_TIME, 
      maxNumberProcessBatch: MAX_NUMBER_PROCESS_BATCH, 
      delayProcessTime: DELAY_PROCESS_TIME,
      name: 'Fish Command Manager'
    }));
  }
  async processData(gameresult, rawMsg){
    try {
      logger.logDebug(`Fish hanlder received new message %j`, gameresult);

      if (gameresult.requestType === 'OpenLixi') {
        const fishOpenLixi = await FishOpenLixiResultModel.build(gameresult, rawMsg);
        if(fishOpenLixi.isValid() && !fishOpenLixi.isSkipped()) {
          const fishOpenLixiCommand = new FishOpenLixiCommand({data: fishOpenLixi});
          // just process open lixi log
          return this.commandManager.push(fishOpenLixiCommand);
        }
      } else {
        const fishResultData = await FishResultModel.build(gameresult, rawMsg);
        if(!fishResultData.isValid() || fishResultData.isSkipped()) {
          return;
        }
    
        // fish event santa
        if(fishResultData.isSanta()) {
          const fishSantaData = FishEventSantaResultModel.fromFishResult(fishResultData);
          const fishEventSantaCommand = new FishEventSantaCommand({ data: fishSantaData });
          this.commandManager.push(fishEventSantaCommand);
        }
        
        // fish result
        const fishResultCommand = new FishResultCommand({ data: fishResultData });
        if(fishResultCommand.isValid()) {
          this.commandManager.push(fishResultCommand);
        };
      }
    } catch (err) {
      logger.logError('FishMessageHandler.processData has error: %s - rawMsg: %j', err.message, rawMsg);
      logger.logDebug('error: %s - rawMsg: %j', err, rawMsg);
      telegram.sendMessage(`FishMessageHandler.processData has error: err.message - rawMsg: ${JSON.stringify(rawMsg)}`);
    }
  };
}

module.exports = FishMessageHandler;