const MessageHandler = require('./message-handler');
const CommandManager = require('../command/manager/buffer-commands-manager');

const ZombieResultModel = require('../command/model/zombie/zombie-result.model');
const ZombieTopWinnerModel = require('../command/model/zombie/zombie-top-winner.model')
const ZombieResultCommand = require('../command/model/zombie/zombie-result.command');
const ZombieLiabilityCommand = require('../command/model/zombie/zombie-liability.command');
const ZombieTomorrowLiabilityCommand = require('../command/model/zombie/zombie-tomorrow-liability.command');
const ZombieTopWinnerCommand = require('../command/model/zombie/zombie-top-winner.command');

const MemoryCache = require('../../utils/memory-cache');

const logger = require('../../lib/logger');

const config = require('../../config');

const NB_PROCESS_MSG = config.NB_PROCESS_MSG || 50;
const INTERVAL_PROCESS_TIME = config.INTERVAL_PROCESS_TIME || 2000;
const MAX_NUMBER_PROCESS_BATCH = config.MAX_NUMBER_PROCESS_ZOMBIE_BATCH || 5;
const DELAY_PROCESS_TIME = config.ZOMBIE_DELAY_PROCESS_TIME || 5000;

class ZombieMessageHandler extends MessageHandler{
  constructor() {
    super(new CommandManager({
      numberProcessMessages: NB_PROCESS_MSG, 
      intervalProcessTime: INTERVAL_PROCESS_TIME, 
      maxNumberProcessBatch: MAX_NUMBER_PROCESS_BATCH,
      delayProcessTime: DELAY_PROCESS_TIME,
      name: 'Zombie Command Manager'
    }));
    this.zombieLiabilityCache = new MemoryCache(500);
  }

  async processData(gameresult, rawMsg) {
    logger.logDebug(`Received Zombie new Command: %j`, gameresult);
  
    const zombieData = await ZombieResultModel.build(gameresult, rawMsg);
    const zombieTopWinnerDatas = await ZombieTopWinnerModel.build(gameresult, rawMsg);

    if(!zombieData.isValid() || zombieData.isSkipped()) {
      return;
    }

    for (const zombieTopWinnerData of zombieTopWinnerDatas){
        const zombieTopWinnerCommandResult  = new ZombieTopWinnerCommand({data : zombieTopWinnerData})
        this.commandManager.push(zombieTopWinnerCommandResult);
    }
    
    // zombie result
    const zombieResultCommand = new ZombieResultCommand({ data: zombieData });
    if(zombieResultCommand.isValid()) {
      this.commandManager.push(zombieResultCommand);
    }
  
    // zombie liability
    if(zombieData.isLiability()) {
      const zombieLiabilities = zombieData.buildZombieLiabilities();

      (zombieLiabilities || []).forEach(zombieLiability => {
        // current liability
        const zombieLiabilityCommand = new ZombieLiabilityCommand({ data: zombieLiability });
        if(zombieLiabilityCommand.isValid() && !this.zombieLiabilityCache.exists(zombieLiabilityCommand.getUniqSessionId())) {
          this.commandManager.push(zombieLiabilityCommand);
          this.zombieLiabilityCache.insert(zombieLiabilityCommand.getUniqSessionId());
        }

        // tomorrow liability
        const zombieTomorrowLiabilityCommand = new ZombieTomorrowLiabilityCommand({ data: zombieLiability });
        if(zombieTomorrowLiabilityCommand.isValid() && !this.zombieLiabilityCache.exists(zombieTomorrowLiabilityCommand.getUniqSessionId())) {
          this.commandManager.push(zombieTomorrowLiabilityCommand);
          this.zombieLiabilityCache.insert(zombieTomorrowLiabilityCommand.getUniqSessionId());
        }
      });
    }
  };
}

module.exports = ZombieMessageHandler;