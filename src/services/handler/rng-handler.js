const MessageHandler = require('./message-handler');
const RngResultModel = require('../command/model/rng/rng-result/rng-result.model');
const RngSessionModel = require('../command/model/rng/rng-session/rng-session.model');
const RngResultCommand = require('../command/model/rng/rng-result/rng-result.command');
const RngSessionCommand = require('../command/model/rng/rng-session/rng-session.command');
const MembershipModel = require('../command/model/rng/membership/membership.model');
const MembershipCommand = require('../command/model/rng/membership/membership.command');
const UserMembershipCommand = require('../command/model/rng/membership/user.membership.command');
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
        if (gameresult.requestType === 'Command' && gameresult.logType === 'GameResult'){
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
              if (membership.isValid() && !membership.isSkipped()) { // {"rawMsg":{},"msg":{"userId":"ktek_user1104","userType":"user","userBrand":"ktek","displayName":"Ktek U.1104","action":"claim","score":0,"bonus":784000,"levelInfo":{"from":{"level":6,"collectedScore":3328100000,"bonus":784000},"to":{"level":6,"collectedScore":3328100000,"bonus":0}},"details":[{"level":6,"time":1617946473174,"score":0,"scoreFrom":3328100000,"scoreTo":3328100000,"bonus":-784000,"bonusFrom":784000,"bonusTo":0}],"serviceId":"3998","exServiceId":"ktrng_3998","sessionId":"41a65cd6e98548619c84f4c14d4c54bd","gameNum":"#352832","tableId":"39981215743193","timestamp":1617946473174,"isSkipped":false},"transformVersion":"1.0","_isValid":true}
                const membershipCommand = new MembershipCommand({
                  data: membership,
                });
                this.commandManager.push(membershipCommand);

                const userMembershipCommnad = new UserMembershipCommand({
                  data: membership,
                })
                this.commandManager.push(userMembershipCommnad);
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
