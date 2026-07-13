const MessageHandler = require('./message-handler');
const RngResultModel = require('../command/model/rng/rng-result/rng-result.model');
const RngSessionModel = require('../command/model/rng/rng-session/rng-session.model');
const RngResultCommand = require('../command/model/rng/rng-result/rng-result.command');
const RngSessionCommand = require('../command/model/rng/rng-session/rng-session.command');
const MembershipModel = require('../command/model/rng/membership/membership.model');
const MembershipCommand = require('../command/model/rng/membership/membership.command');
const UserMembershipCommand = require('../command/model/rng/membership/user.membership.command');
const CommandManager = require('../command/manager/buffer-commands-manager');
const LoDeTicket5993ByGateModel = require('../command/model/rng/rng-result/5993/lo-de-ticket-5993.model');
const LoDeTicket5993Command = require('../command/model/rng/rng-result/5993/lo-de-ticket-5993.command');


const Lottery3951Model = require('../command/model/rng/rng-result/3951/rng-lottery.model');
const Lottery3951Command = require('../command/model/rng/rng-result/3951/rng-lottery.command');
const Lottery3951DelOldIndexCommand = require('../command/model/rng/rng-result/3951/rng-lottery-del-old-index.command');
const logger = require('../../lib/logger');
const config = require('../../config');
const {
  NotifyMessageBuilder,
  MESSAGE_TYPES,
  NOTIFY_TYPES,
} = require("../../utils/notify-message");

const NB_PROCESS_MSG = config.NB_PROCESS_MSG || 50;
const INTERVAL_PROCESS_TIME = config.INTERVAL_PROCESS_TIME || 2000;
const MAX_NUMBER_PROCESS_BATCH = config.MAX_NUMBER_PROCESS_RNG_BATCH || 5;
const DELAY_PROCESS_TIME = config.RNG_DELAY_PROCESS_TIME || 5000;
const LIST_RNG_LOTTERY_SERVICE_ID = ['3951', '3942'];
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
          if (gameresult.internal == '5993') {
            // build rng build
            const rng5993ByGateModels = await LoDeTicket5993ByGateModel.build(gameresult, rawMsg);
            // LoDeTicket5993Command
            for (let i = 0; i < rng5993ByGateModels.length; i++) {
              if (rng5993ByGateModels[i].isSkipped()) {
                  continue;
              }
              const rngResultGateCommand = new LoDeTicket5993Command({ data: rng5993ByGateModels[i] });
              if (rngResultGateCommand.isValid()) {
                this.commandManager.push(rngResultGateCommand);
              }
            }
          }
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

        if (gameresult.logType === 'PlayerBetInfoResult' ) {
          if (LIST_RNG_LOTTERY_SERVICE_ID.includes(gameresult.internal)) {
            // build rng build
            const rngLottery3951Models = await Lottery3951Model.build(gameresult, rawMsg);
            for (let i = 0; i < rngLottery3951Models.length; i++) {
              if (rngLottery3951Models[i].isSkipped()) {
                continue;
              }
              const lottery3951Command = new Lottery3951Command({ data: rngLottery3951Models[i] });
              if (lottery3951Command.isValid()) {
                this.commandManager.push(lottery3951Command);
              }

            }
          }
        }
      

    } catch (err) {
        console.log(err);
    }
  }

  buildHealthCheckMessage() {
    const builder = new NotifyMessageBuilder()
      .withSource("rng")
      .withCategory("health-check")
      .withType(NOTIFY_TYPES.WARN)
      .withCreatedAt(Date.now())
      .withContent({
        message_type: MESSAGE_TYPES.TEXT,
        message: `**⚠️!!!** RNG consumer has not received messages at least 15 minutes **!!!**`,
        options: { parse_mode: "Markdown" },
      })
      .withTags(["health-check", "rng"]);
    return builder.build();
  }

}
module.exports = RngMessageHandler;
