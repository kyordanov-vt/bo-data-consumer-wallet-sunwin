const MessageHandler = require('./message-handler');
const RngResultModel = require('../command/model/rng/rng-result/rng-result.model');
const RngSessionModel = require('../command/model/rng/rng-session/rng-session.model');
const RngResultCommand = require('../command/model/rng/rng-result/rng-result.command');
const RngSessionCommand = require('../command/model/rng/rng-session/rng-session.command');
const MembershipModel = require('../command/model/rng/membership/membership.model');
const MembershipCommand = require('../command/model/rng/membership/membership.command');
const CommandManager = require('../command/manager/buffer-commands-manager');

const logger = require('../../lib/logger');
const config = require('../../config');

const NB_PROCESS_MSG = config.NB_PROCESS_MSG || 50;
const INTERVAL_PROCESS_TIME = config.INTERVAL_PROCESS_TIME || 2000;
const MAX_NUMBER_PROCESS_BATCH = config.MAX_NUMBER_PROCESS_RNG_BATCH || 5;
const DELAY_PROCESS_TIME = config.RNG_DELAY_PROCESS_TIME || 5000;

class RngMessageHandler extends MessageHandler {
  constructor() {
    super(
      new CommandManager({
        numberProcessMessages: NB_PROCESS_MSG,
        intervalProcessTime: INTERVAL_PROCESS_TIME,
        maxNumberProcessBatch: MAX_NUMBER_PROCESS_BATCH,
        delayProcessTime: DELAY_PROCESS_TIME,
        name: 'Rng Command Manager',
      })
    );
  }

  async processData(gameresult, rawMsg) {
    logger.logDebug(`RNG handler received new message %j`, gameresult);

    try {
        if (gameresult.requestType === 'Command'){
          const rngSession = await RngSessionModel.build(gameresult, rawMsg);
          if(rngSession.isValid() && !rngSession.isSkipped()) {
              const rngSessionCommand = new RngSessionCommand({data: rngSession });
              this.commandManager.push(rngSessionCommand);
          }

          const rngResultDatas = await RngResultModel.build(gameresult, rawMsg);
          for (let i = 0; i < rngResultDatas.length; i++) {
              if (rngResultDatas[i].isSkipped()) {
                  continue;
              }
              const rngResultCommand = new RngResultCommand({ data: rngResultDatas[i] });
              if (rngResultCommand.isValid()) {
                  this.commandManager.push(rngResultCommand);
              }
          }
        } else if (gameresult.requestType === 'membership') {
          try {
            const memberships = await MembershipModel.build(
              gameresult,
              rawMsg
            );
            for (const membership of memberships) {
              if (membership.isValid() && !membership.isSkipped()) {
                const membershipCommand = new MembershipCommand({
                  data: membership,
                });
                this.commandManager.push(membershipCommand);
              }
            }
          } catch (err) {
            console.log(err);
          }
        }
    } catch (err) {
        console.log(err);
    }
  }
}

module.exports = RngMessageHandler;
