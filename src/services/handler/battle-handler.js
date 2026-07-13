const MessageHandler = require('./message-handler');
const BattleResultModel = require('../command/model/battle/battle-result.model');
const BattleResultCommand = require('../command/model/battle/battle-result.command');
const BattleSessionResultModel = require('../command/model/battle/battle-session-result.model');
const BattleSessionResultCommand = require('../command/model/battle/battle-session-result.command');
const BattleRankingsModel = require('../command/model/battle/battle-rankings.model');
const BattleRangkingsCommand = require('../command/model/battle/battle-rankings.command');

const NoBufferCommandManager = require('../command/manager/nobuffer-commands-manager');

const logger = require('../../lib/logger');
const config = require('../../config');
const { GAME_TYPES } = require('../command/model/battle/battle-result.model');

const {
  NotifyMessageBuilder,
  MESSAGE_TYPES,
  NOTIFY_TYPES,
} = require("../../utils/notify-message");

const NB_PROCESS_MSG = config.NB_PROCESS_MSG || 50;
const INTERVAL_PROCESS_TIME = config.INTERVAL_PROCESS_TIME || 2000;
const MAX_NUMBER_PROCESS_BATCH = config.MAX_NUMBER_PROCESS_BATTLE_BATCH || 5;
const DELAY_PROCESS_TIME = config.BATTLE_DELAY_PROCESS_TIME || 5000;

class BattleMessageHandler extends MessageHandler {
  constructor() {
    super(
      new NoBufferCommandManager({
        numberProcessMessages: NB_PROCESS_MSG,
        intervalProcessTime: INTERVAL_PROCESS_TIME,
        maxNumberProcessBatch: MAX_NUMBER_PROCESS_BATCH,
        delayProcessTime: DELAY_PROCESS_TIME,
        name: 'Battle Command Manager',
      })
    );
  }

  async processData(gameresult, rawMsg) {
    logger.logDebug(`Battle handler received new message %j`, gameresult);

    const battleResultModel = await BattleResultModel.build(gameresult, rawMsg);

    for (let i = 0; i < battleResultModel.length; i++) {
      if (battleResultModel[i].isSkipped()) {
        continue;
      }
      const battleResultCommand = new BattleResultCommand({ data: battleResultModel[i] });
      if (battleResultCommand.isValid()) {
        this.commandManager.push(battleResultCommand);
      }
    }

    const battleSessionResultModel = BattleSessionResultModel.build(gameresult, rawMsg);
    if (battleSessionResultModel.isValid() && !battleSessionResultModel.isSkipped()) {
      const battleSessionResultCommand = new BattleSessionResultCommand({
        data: battleSessionResultModel,
      });
      if (battleSessionResultCommand.isValid()) {
        this.commandManager.push(battleSessionResultCommand);
      }
    }
    if (gameresult.internal && gameresult.internal === GAME_TYPES.COCK_FIGHTING) {
      const battleRankingsModel = await BattleRankingsModel.build(gameresult, rawMsg);
      for (let i = 0; i < battleRankingsModel.length; i++) {
        const battleRangkingsCommand = new BattleRangkingsCommand({ data: battleRankingsModel[i] });
        this.commandManager.push(battleRangkingsCommand);
      }
    }
  }

  buildHealthCheckMessage() {
    const builder = new NotifyMessageBuilder()
      .withSource("battle")
      .withCategory("health-check")
      .withType(NOTIFY_TYPES.WARN)
      .withCreatedAt(Date.now())
      .withContent({
        message_type: MESSAGE_TYPES.TEXT,
        message: `**⚠️!!!** Battle consumer has not received messages at least 15 minutes **!!!**`,
        options: { parse_mode: "Markdown" },
      })
      .withTags(["health-check", "battle"]);
    return builder.build();
  }
}

module.exports = BattleMessageHandler;
