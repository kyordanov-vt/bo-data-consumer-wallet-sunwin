
require('dotenv').config({ path: `${__dirname}/../../../.env` });
const MessageHandler = require('./message-handler');
const CommandManager = require('../command/manager/buffer-commands-manager');
const IteratorCommandManager = require('../command/manager/iterator-commands-manager');
const FishResultModel = require('../command/model/fish/fish-result.model');
const FishModelBuilder = require('../command/model/external/fish/fish-model-builder-v2');
const FishEventSantaResultModel = require('../command/model/fish/fish-event-santa-result.model');
const FishEuro21ResultModel = require('../command/model/fish/euro21/fish-euro21-result.model');
const FishCoronaResultModel = require('../command/model/fish/corona/fish-corona-result.model');
const FishOpenLixiResultModel = require('../command/model/fish/fish-open-lixi-result.model');
const FishOpenLixiResultModelV1 = require('../command/model/fish-v1/fish-open-lixi-result.model');
const FishGhostShipSessionModel = require('../command/model/fish/fish-ghost-ship-session.model');
const FishNoahEndSessionModel = require('../command/model/fish-v1/fish-noah-end-session.model');
const FishResultCommand = require('../command/model/fish/fish-result.command');
const FishEventSantaCommand = require('../command/model/fish/fish-event-santa-result.command');
const FishEuro21Command = require('../command/model/fish/euro21/fish-euro21-result.command');
const FishCoronaCommand = require('../command/model/fish/corona/fish-corona-result.command');
const FishOpenLixiCommand = require('../command/model/fish/fish-open-lixi-result.command');
const FishOpenLixiCommandV1 = require('../command/model/fish-v1/fish-open-lixi-result.command');
const FishGhostShipSessionCommand = require('../command/model/fish/fish-ghost-ship-session.command');
const FishGhostShipFundingSessionModel = require('../command/model/fish/fish-ghost-ship-funding-session.model');
const FishGhostShipFundingSessionCommand = require('../command/model/fish/fish-ghost-ship-funding-session.command');
const FishNoahSessionCommand = require('../command/model/fish-v1/fish-noah-session.command');

const FishResultV1 = require('../command/model/fish-v1/fish-result.model')

const logger = require('../../lib/logger');
const config = require('../../config');
const telegram = require('../../lib/telegram');
const { transformsLanguageString } = require('../../lib/utils');

const FishEventMidAutumnResultModel = require('../command/model/fish/fish-event-mid-autumn-result.model');
const FishEventMidAutumnCommand = require('../command/model/fish/fish-event-mid-autumn-result.command');

const FishEventFiveFruitsResultModel = require('../command/model/fish/fish-event-five-fruits-result.model');
const FishEventDapNieuResultModel = require('../command/model/fish/fish-event-dap-nieu-result.model');
const FishEventDotPhaoResultModel = require('../command/model/fish/fish-event-dot-phao-result.model');
const FishEventHistoryCommand = require('../command/model/fish/fish-event-history-result.command');

const FishEventXmasResultModel = require('../command/model/fish/fish-event-xmas-result.model');
const FishEventXmasCommand = require('../command/model/fish/fish-event-xmas-result.command');
const FishEventMoonCakeResultModel = require('../command/model/fish/fish-event-moon-cake-result.model');
const FishEventMoonCakeResultCommand = require('../command/model/fish/fish-event-moon-cake-result.command');
const FishMoonCakeTopUserCommand = require('../command/model/fish-v1/fish-mooncake-top-user.command');
const FishMoonCakeTopUserModel = require('../command/model/fish-v1/fish-mooncake-top-user.model');
const FishEventXmas21ExchangeCommand = require('../command/model/fish-v1/fish-event-xmas21-exchange.command');
const FishEventXmas21ExchangeModel = require('../command/model/fish-v1/fish-event-xmas21-exchange.model');

const Fish1996EventPoseidonChestMissionCommand = require('../command/model/fish-v1/fish-1996-poseidon-chest-mission-result.command');
const Fish1996EventPoseidonChestMissionModel = require('../command/model/fish-v1/fish-1996-poseidon-chest-mission-result.model');
const Fish1996EventPoseidonChestResultCommand = require('../command/model/fish-v1/fish-1996-poseidon-chest-result.command');
const Fish1996EventPoseidonChestResultModel = require('../command/model/fish-v1/fish-1996-poseidon-chest-result.model');

const Fish1998EventLanternAutumnResultCommand = require('../command/model/fish/fish-event-1998-autumn-lantern-22.command');
const Fish1998EventLanternAutumnResultModel = require('../command/model/fish/fish-event-1998-autumn-lantern-22.model');

const Fish1990LanNguCommand = require('../command/model/fish/fish-1990-lanngu.command');
const Fish1990LanNguModel = require('../command/model/fish/fish-1990-lanngu.model');

const Fish1990WorldCupCommand = require('../command/model/fish/fish-1990-worldcup.command');
const Fish1990WorldCupModel = require('../command/model/fish/fish-1990-worldcup.model');

const Fish1990DotPhaoCommand = require('../command/model/fish/events/1990/new-year-2023/fish-1990-dot-phao.command');
const Fish1990DotPhaoModel = require('../command/model/fish/events/1990/new-year-2023/fish-1990-dot-phao.model');

const Fish1990SeaGame32Command = require('../command/model/fish/events/1990/sea-game-32/fish-1990-sea-game-32.command');
const Fish1990SeaGame32Model = require('../command/model/fish/events/1990/sea-game-32/fish-1990-sea-game-32.model');

const Fish1990Xmas2023Command = require('../command/model/fish/events/1990/xmas-2023/fish-1990-xmas-2023.command');

const Fish1993GrandFestiveCommand = require('../command/model/fish/grand-festive/1993-grand-festive-mini-game.command');
const Fish1993GrandFestive22RankingsCommand = require('../command/model/fish/grand-festive/1993-grand-festive-rankings.command');
const Fish1993GrandFestive22TicketsCommand = require('../command/model/fish/grand-festive/1993-grand-festive-tickets.command');
const Fish1993GrandFestive22MissionCommand = require('../command/model/fish/grand-festive/1993-grand-festive-mission-tickets.command');

const Fish1992OsechiPiratePartyModel = require('../command/model/fish-v1/events/1992/1992-pirate-party-new-year-23/pirate-oseschi.model');
const Fish1992OsechiPiratePartyCommand = require('../command/model/fish-v1/events/1992/1992-pirate-party-new-year-23/pirate-oseschi.command');
const Fish1992Xmas23BingoCommand = require('../command/model/fish-v1/events/1992/xmas-bingo-23/1992-xmas-bingo-23-collect-map');

const Fish1992BigMomRewardPiratePartyModel = require('../command/model/fish-v1/events/1992/1992-pirate-party-new-year-23/pirate-big-mom-reward.model');
const Fish1992BigMomRewardPiratePartyCommand = require('../command/model/fish-v1/events/1992/1992-pirate-party-new-year-23/pirate-big-mom-reward.command');

const Fish1992MidAutumn23KeepingRabbitCommand = require('../command/model/fish-v1/events/1992/mid-autumn-23/1992-mid-autumn-23-keeping-rabbit');
const Fish1992MidAutumn23LuckyWheelCommand = require('../command/model/fish-v1/events/1992/mid-autumn-23/1992-mid-autumn-23-lucky-wheels');

const Fish1992NewYear24Command = require('../command/model/fish-v1/events/1992/new-year-24/1992-new-year-24');

const Fish1992WorldCupModel = require('../command/model/fish/fish-1990-worldcup.model');

const Fish1999EventNewYear2024HistoryCommand = require('../command/model/fish/events/1999/fish-1999-event-new-year-2024-history-result.command');


const { LOG_TYPE } = require('../command/model/fish-v1/fish-result.model');
const FishCommandESBuilder = require('../command/model/external/fish/fish-command-builder');
const UserPromotionModel = require('../command/model/promotion/user-promotion.model');
const UserPromotionCommand = require('../command/model/promotion/user-promotion.command');

const NB_PROCESS_MSG = config.NB_PROCESS_MSG || 50;
const INTERVAL_PROCESS_TIME = config.INTERVAL_PROCESS_TIME || 2000;
const MAX_NUMBER_PROCESS_BATCH = config.MAX_NUMBER_PROCESS_FISH_1999_NY_24_BATCH || 10;
const DELAY_PROCESS_TIME = config.FISH_1999_NY_DELAY_PROCESS_TIME || 5000;

const REQUEST_TYPE = {
  COMMAND: 'Command',
  OPEN_LIXI: 'OpenLixi',
  GHOST_SHIP_END_SESSION: 'GhostShipSessionEnd',
  GHOST_SHIP_SESSION_TERMINATION: 'GhostShipSessionExpiry',
  GHOST_SHIP_INHERITANCE: 'GhostShipInheritance',
  GHOST_SHIP_IDLE: 'IdleGhostShipSession',
  GHOST_SHIP_ACTIVE: 'ActiveGhostShipSession',
  GHOST_SHIP_UPDATE_AMOUNT: 'GhostShipAmountUpdated',
  GHOST_SHIP_FUND_UPDATE: 'GhostShipFundAmountUpdated',
  GHOST_SHIP_FUND_DEPOSIT: 'GhostShipFundAmountDeposit',
  GHOST_SHIP_FUND_WITHDRAW: 'GhostShipFundAmountWithdrawal',
  '1998_MINI_EVENT_NEW_YEAR': '1998_MiniGameEvent_NewYear',
  '1990_MINI_EVENT_NEW_YEAR': '1990_MiniGameEvent_NewYear',
  LANTERN_MID_AUTUMN_22_SPIN_1998: 'lanternsSpin',
  LANTERN_MID_AUTUMN_22_SKILL_1998: 'lanternTrungThuSkill',
  LANTERN_MID_AUTUMN_22_EXPIRED_SKILL_1998: 'laserlaternTrungThuExpired',
}
const FISH_1992_EVENT = {
  MID_AUTUMN_23 : {
    MID_AUTUMN_23_1992_LUCKY_WHEEL_EVENT_ID: '1992-mid-autumn-23-lucky-wheel',
    MID_AUTUMN_23_1992_KEEPING_RABBIT_EVENT_ID: '1992-mid-autumn-23-keeping-rabbit'
  }
}
const FISH_1993_GRAND_EVENT_22_IDS = [
    '1993-grand-festive-world-cup-22',
    '1993-grand-festive-xmas-chess-22',
    '1993-grand-festive-newyear-chess-23',
    '1993-grand-festive-reward-22'
];

class FishMessageHandler extends MessageHandler {
  constructor() {
    super(new CommandManager({
      numberProcessMessages: NB_PROCESS_MSG,
      intervalProcessTime: INTERVAL_PROCESS_TIME,
      maxNumberProcessBatch: MAX_NUMBER_PROCESS_BATCH,
      delayProcessTime: DELAY_PROCESS_TIME,
      name: 'fish-command-manager'
    }));

    this.iteratorCommandManager = new IteratorCommandManager({
      numberProcessMessages: 1,
      intervalProcessTime: INTERVAL_PROCESS_TIME,
      maxNumberProcessBatch: MAX_NUMBER_PROCESS_BATCH,
      delayProcessTime: DELAY_PROCESS_TIME,
      name: 'fish-iterator-command-manager'
    })

    this.userPromotionFishCommandManager = new CommandManager({
      numberProcessMessages: NB_PROCESS_MSG,
      intervalProcessTime: INTERVAL_PROCESS_TIME,
      maxNumberProcessBatch: 1,
      delayProcessTime: DELAY_PROCESS_TIME,
      name: 'user-promotion-fish-command-manager'
    })
  }

  stop(cb) {
    const n = 3; // 3 command managers
    let i = 0;
    function internalCallback() {
      i++;
      if (i == n) {
        cb();
      }
    }

    this.commandManager.stop(internalCallback);
    this.iteratorCommandManager.stop(internalCallback);
    this.userPromotionFishCommandManager.stop(internalCallback);
  }

  skipBuildByLib(gameresult) {
    const eventXmasInfo = _.get(gameresult, 'logInfo.result.eventItem');
    const isFish1993XmasDice23Event = eventXmasInfo && eventXmasInfo.id === 'xmas-23-event';
    const conditionSkip = isFish1993XmasDice23Event;
    return conditionSkip;
  }

  async processData(gameresult, rawMsg) {
    const conts = gameresult.conts || [];
    const isEvent1999Ny24 = conts.find(item =>{
      if(item && item.eventItem && item.eventItem.id == '1999-new-year-2024') {
        return item;
      }
    })
    const timeTimeEnd = 1706508000000; // 13:00:00 29/01/2024
    const conditionOverTimeConsumeBullet = (isEvent1999Ny24 && isEvent1999Ny24.tiUtc > timeTimeEnd) || false;
    const conditionOverTimeConsumeOpenLixi = (gameresult.lTp == '1999OpenLiXi2024' && gameresult.tiUtc > timeTimeEnd) || false;

    if (gameresult.lTp != '1999OpenLiXi2024' && !isEvent1999Ny24) {
      return;
    }
    if (conditionOverTimeConsumeOpenLixi || conditionOverTimeConsumeBullet) {
      console.log(`Đã consume đủ log 1999 NY 24 ${new Date(timeTimeEnd)}`)
      process.exit(0);
    }
   
    return this._processDataLib(gameresult, rawMsg);

    switch (gameresult.ver) {
      case 1:
      case '1':
        return this._processDataV1(gameresult, rawMsg);
      default:
        return this._processDataV0(gameresult, rawMsg);
    }
  };

  async _processDataV0(gameresult, rawMsg) {
    try {
      logger.logDebug(`Fish hanlder received new message %j`, gameresult);

      // support prod. Can be removed after 01/02/2021.
      // Fish 3 (1993), ignore all message < 01/02/2021
      if (gameresult.internal === '1993' && gameresult.timeUTC < 1612112400000) {
        return;
      }

      switch (gameresult.requestType) {
        // open lixi
        case REQUEST_TYPE.OPEN_LIXI:
          const fishOpenLixi = await FishOpenLixiResultModel.build(gameresult, rawMsg);
          if (fishOpenLixi.isValid() && !fishOpenLixi.isSkipped()) {
            const fishOpenLixiCommand = new FishOpenLixiCommand({ data: fishOpenLixi });
            // just process open lixi log
            return this.commandManager.push(fishOpenLixiCommand);
          }
          break;

        // ghost ship
        case REQUEST_TYPE.GHOST_SHIP_SESSION_TERMINATION:
        case REQUEST_TYPE.GHOST_SHIP_INHERITANCE:
        case REQUEST_TYPE.GHOST_SHIP_END_SESSION:
        case REQUEST_TYPE.GHOST_SHIP_IDLE:
        case REQUEST_TYPE.GHOST_SHIP_ACTIVE:
        case REQUEST_TYPE.GHOST_SHIP_UPDATE_AMOUNT:
          const fishGhostShipSession = await FishGhostShipSessionModel.build(gameresult, rawMsg);
          if (fishGhostShipSession.isValid() && !fishGhostShipSession.isSkipped()) {
            const fishGhostShipSessionCommand = new FishGhostShipSessionCommand({ data: fishGhostShipSession })
            return this.iteratorCommandManager.push(fishGhostShipSessionCommand);
          }
          break;
        case REQUEST_TYPE.GHOST_SHIP_FUND_UPDATE:
        case REQUEST_TYPE.GHOST_SHIP_FUND_DEPOSIT:
        case REQUEST_TYPE.GHOST_SHIP_FUND_WITHDRAW:
          const fishGhostShipFundSession = await FishGhostShipFundingSessionModel.build(gameresult, rawMsg);
          if (fishGhostShipFundSession.isValid() && !fishGhostShipFundSession.isSkipped()) {
            const fishGhostShipFundSessionCommand = new FishGhostShipFundingSessionCommand({ data: fishGhostShipFundSession })
            return this.commandManager.push(fishGhostShipFundSessionCommand);
          }
          break;

        // fish event dap nieu
        case REQUEST_TYPE['1998_MINI_EVENT_NEW_YEAR']: {
          const fishDapNieuData = FishEventDapNieuResultModel.build(gameresult, rawMsg);
          if (fishDapNieuData.isValid() && !fishDapNieuData.isSkipped()) {
            const fishEventHistoryCommand = new FishEventHistoryCommand({ data: fishDapNieuData });
            return this.commandManager.push(fishEventHistoryCommand);
          }
          break;
        }

        // fish event dot phao
        case REQUEST_TYPE['1990_MINI_EVENT_NEW_YEAR']: {
          const fishDotPhaoData = FishEventDotPhaoResultModel.build(gameresult);
          if (fishDotPhaoData.isValid() && !fishDotPhaoData.isSkipped()) {
            const fishEventHistoryCommand = new FishEventHistoryCommand({ data: fishDotPhaoData });
            return this.commandManager.push(fishEventHistoryCommand);
          }
          break;
        }

        // default : Command - SKillResult - DragonBallInfo
        default:
          const fishResultData = await FishResultModel.build(gameresult, rawMsg);
          // fish event santa
          if (fishResultData.isSanta()) {
            const fishSantaData = FishEventSantaResultModel.fromFishResult(fishResultData);
            const fishEventSantaCommand = new FishEventSantaCommand({ data: fishSantaData });
            this.commandManager.push(fishEventSantaCommand);
          }

          // fish event mid autumn
          if (fishResultData.isMidAutumn()) {
            const fishMidAutumnData = FishEventMidAutumnResultModel.fromFishResult(fishResultData);
            const fishEventMidAutumnCommand = new FishEventMidAutumnCommand({ data: fishMidAutumnData });
            this.commandManager.push(fishEventMidAutumnCommand);
          }

          // fish event five fruits
          if (fishResultData.isFiveFruits()) {
            const fishFiveFruitsData = FishEventFiveFruitsResultModel.fromFishResult(fishResultData);
            const fishEventHistoryCommand = new FishEventHistoryCommand({ data: fishFiveFruitsData });
            this.commandManager.push(fishEventHistoryCommand);
          }

          // fish event xmas
          if (fishResultData.is1993XmasDice()) {
            const fishXmasData = FishEventXmasResultModel.fromFishResult(fishResultData);
            const fishEventXmasCommand = new FishEventXmasCommand({ data: fishXmasData });
            this.commandManager.push(fishEventXmasCommand);
          }

          // fish euro21
          if (fishResultData.isEuro21()) {
            const fishEuro21Data = FishEuro21ResultModel.fromFishResult(fishResultData, rawMsg);
            const fishEuro21Command = new FishEuro21Command({ data: fishEuro21Data });
            this.commandManager.push(fishEuro21Command);
          }

          // fish corona
          if (fishResultData.isCorona()) {
            const fishCoronaData = FishCoronaResultModel.fromFishResult(fishResultData, rawMsg);
            const fishCoronaCommand = new FishCoronaCommand({ data: fishCoronaData });
            this.commandManager.push(fishCoronaCommand);
          }

          if (!fishResultData.isValid() || fishResultData.isSkipped()) {
            return;
          }

          if (!fishResultData.isMidAutumnLantern22()) {
            const fishLanternModel = Fish1998EventLanternAutumnResultModel.build(gameresult, rawMsg);
            fishLanternModel.forEach((lanternInfo) => {
              if (lanternInfo.isSkipped()) {
                return;
              }
              const fishLanternCommand = new Fish1998EventLanternAutumnResultCommand({ data: lanternInfo });
              if (fishLanternCommand.isValid()) {
                this.commandManager.push(fishLanternCommand);
              }
            });
          }

          if (fishResultData.isLanNgu()) {
            const fishLanNguModel = Fish1990LanNguModel.build(fishResultData, rawMsg);
            const fishLanNguCommand = new Fish1990LanNguCommand({ data: fishLanNguModel });
              if (fishLanNguCommand.isValid()) {
                this.commandManager.push(fishLanNguCommand);
              }
          }
        
          if (fishResultData.isEvent1990WorldCup()) {
            const fish1990WorldCupModel = Fish1990WorldCupModel.build(fishResultData, rawMsg);
            for (const model of fish1990WorldCupModel) {
              const fish1990WorldCupCommand = new Fish1990WorldCupCommand({ data: model });
              if (fish1990WorldCupCommand.isValid()) {
                this.commandManager.push(fish1990WorldCupCommand);
              }
            }
          }
        
          if (fishResultData.isEvent1990NewYear()) {
            const fish1990DotPhaoModel = Fish1990DotPhaoModel.build(fishResultData, rawMsg);
            for (const model of fish1990DotPhaoModel) {
              const fish1990DotPhaoCommand = new Fish1990DotPhaoCommand({ data: model });
              if (fish1990DotPhaoCommand.isValid()) {
                this.commandManager.push(fish1990DotPhaoCommand);
              }
            }
          }

          // fish result
          const fishResultCommand = new FishResultCommand({ data: fishResultData });
          if (fishResultCommand.isValid()) {
            this.commandManager.push(fishResultCommand);
          };
          break;
      }
    } catch (err) {
      logger.logError('FishMessageHandler.processData has error: %s - rawMsg: %j', err.message, rawMsg);
      logger.logDebug('error: %s - rawMsg: %j', err, rawMsg);
      telegram.sendMessage(config.TELEGRAM_USER_ID, `FishMessageHandler.processData has error: ${err.message} - rawMsg: ${JSON.stringify(rawMsg)}`);
    }
  }

  async _processDataV1(gameresult, rawMsg) {
    logger.logDebug(`Fish V1 hanlder received new message %j`, gameresult);
    if (gameresult.ver !== 1 && gameresult.ver !== '1') {
      return;
    }
    const logType = gameresult.lTp;


    switch (logType) {
      //NORMAL
      case LOG_TYPE.NORMAL:
      case LOG_TYPE.SKILL:
      case LOG_TYPE.BOMB:
      case LOG_TYPE.DRILL:
      case LOG_TYPE.LASER:
      case LOG_TYPE.BORIS_END_SESSION:
      case LOG_TYPE.FIRE_STORM:
      case LOG_TYPE.FIRE_STORM_END_SESSION:
      case LOG_TYPE.POISON:
      case LOG_TYPE.BOUNTY_BOOM:
      case LOG_TYPE.DRAGON_BALL_END_SESSION:
      case LOG_TYPE.MOONCAKE_WIN_TOP_USER:
      case LOG_TYPE.PIRATE_PARTY_BUY_ROCK_22:
      case LOG_TYPE.PIRATE_PARTY_COLLECT_OSECHI_22:
      case LOG_TYPE.PIRATE_PARTY_SKILL_22.BOOM.PROMETHEUS:
      case LOG_TYPE.PIRATE_PARTY_SKILL_22.BOOM.ZEUS:
      case LOG_TYPE.PIRATE_PARTY_SKILL_22.CHARACTER:
      case LOG_TYPE.EVENT_XMAS_21_EXCHANGE: {
        const fishResults = await FishResultV1.buildV1(gameresult, rawMsg);
        fishResults.forEach((fishResultData) => {
          if (fishResultData.isSkipped()) {
            return;
          }
          const fishResultCommand = new FishResultCommand({
            data: fishResultData,
          });
          if (fishResultCommand.isValid()) {
            this.commandManager.push(fishResultCommand);
          }

          // promotion user
          if (fishResultData.isHasPromotion()) {
            const userPromotionFish = UserPromotionModel.fromFishResult(fishResultData);

            const userPromotionCommand = new UserPromotionCommand({ data: userPromotionFish });
            if (userPromotionCommand.isValid()) {
              this.userPromotionFishCommandManager.push(userPromotionCommand);
            }
          }

          // history event
          if (fishResultData.isMoonCakeEvent()) {
            const fishMoonCake = FishEventMoonCakeResultModel.fromFishResult(fishResultData);

            const fishEventMoonCakeResultCommand = new FishEventMoonCakeResultCommand({ data: fishMoonCake });
            if (fishEventMoonCakeResultCommand) {
              this.commandManager.push(fishEventMoonCakeResultCommand);
            }
          }

          if (fishResultData.isSantaEvent()) {
            const fishSantaEvent = FishEventSantaResultModel.fromFishResult(fishResultData);

            const fishEventSantaCommand = new FishEventSantaCommand({ data: fishSantaEvent });
            if (fishEventSantaCommand) {
              this.commandManager.push(fishEventSantaCommand);
            }
          }

        });

        //MOON CAKE WIN TOP USER
        if (logType === LOG_TYPE.MOONCAKE_WIN_TOP_USER) {
          const fishMoonCakeResults = await FishMoonCakeTopUserModel.build(
            gameresult,
            rawMsg
          );

          fishMoonCakeResults.forEach((fishResultData) => {
            if (fishResultData.isSkipped()) {
              return;
            }
            const fishMoonCakeTopUserCommand = new FishMoonCakeTopUserCommand({
              data: fishResultData,
            });

            if (fishMoonCakeTopUserCommand.isValid()) {
              this.commandManager.push(fishMoonCakeTopUserCommand);
            }
          });

        }

        //1992 XMAS 21 EXCHANGE
        if (logType === LOG_TYPE.EVENT_XMAS_21_EXCHANGE) {
          const fishEventXmas21ExchangeResults = await FishEventXmas21ExchangeModel.build(
            gameresult,
            rawMsg
          );

          fishEventXmas21ExchangeResults.forEach((fishResultData) => {
            if (fishResultData.isSkipped()) {
              return;
            }
            const fishEventXmas21ExchangeCommand = new FishEventXmas21ExchangeCommand({
              data: fishResultData,
            });

            if (fishEventXmas21ExchangeCommand.isValid()) {
              this.commandManager.push(fishEventXmas21ExchangeCommand);
            }
          });
        }
        if (gameresult.sId === 'ktf_1996' && logType === LOG_TYPE.NORMAL) {
          // save or update mission
          const fish1996EventChestMissionResults = await Fish1996EventPoseidonChestMissionModel.build(
            gameresult,
            rawMsg
          );

          fish1996EventChestMissionResults.forEach((chestResultMission) => {
            if (chestResultMission.isSkipped()) {
              return;
            }
            const fish1996EventChestMissionResultsCommand = new Fish1996EventPoseidonChestMissionCommand({
              data: chestResultMission,
            });
            
            if (fish1996EventChestMissionResultsCommand.isValid()) {
              this.commandManager.push(fish1996EventChestMissionResultsCommand);
            }
          });
        }

        if (gameresult.reqTp === LOG_TYPE.POSEIDON_SKILL && logType != LOG_TYPE.FIRE_STORM) {
          fishResults.forEach(async(fishResultData) => {
            const fish1996EventChestResults =  await Fish1996EventPoseidonChestResultModel.build(
              fishResultData,
              rawMsg,
              'skill'
            );
            const fish1996EventChestResultsCommand = new Fish1996EventPoseidonChestResultCommand({
              data: fish1996EventChestResults,
            });
            if (fish1996EventChestResultsCommand.isValid()) {
              this.commandManager.push(fish1996EventChestResultsCommand);
            }
          });
        }

        // 1992 Đại tiệc hải tặc new year 23
        if (gameresult.lTp === LOG_TYPE.PIRATE_PARTY_COLLECT_OSECHI_22) {
          const fish1992OsechiPiratePartyModel = await Fish1992OsechiPiratePartyModel.build(gameresult, rawMsg);
          const fish1992OsechiPiratePartyCommand = new Fish1992OsechiPiratePartyCommand({
            data : fish1992OsechiPiratePartyModel
          });
          if (fish1992OsechiPiratePartyCommand.isValid()) {
            this.commandManager.push(fish1992OsechiPiratePartyCommand);
          }
          const fish1992BigMomRewardPiratePartyModel = await Fish1992BigMomRewardPiratePartyModel.build(gameresult, rawMsg);
          const fish1992BigMomRewardPiratePartyCommand = new Fish1992BigMomRewardPiratePartyCommand({
            data : fish1992BigMomRewardPiratePartyModel
          });
          if (fish1992BigMomRewardPiratePartyCommand.isValid()) {
            this.commandManager.push(fish1992BigMomRewardPiratePartyCommand);
          }
        }
        break;
      }
      case LOG_TYPE.POSEIDON_SKILL: {
          const fish1996EventChestResults =  await Fish1996EventPoseidonChestResultModel.build(
            gameresult,
            rawMsg,
            'skillExpire'
          );
          const fish1996EventChestResultsCommand = new Fish1996EventPoseidonChestResultCommand({
            data: fish1996EventChestResults,
          });
          if (fish1996EventChestResultsCommand.isValid()) {
            this.commandManager.push(fish1996EventChestResultsCommand);
          }
          break;
      }
      case LOG_TYPE.POSEIDON_REWARD: {
        // save chest
        const fish1996EventChestResults = await Fish1996EventPoseidonChestResultModel.build(
          gameresult,
          rawMsg,
          'normal'
        );

        fish1996EventChestResults.forEach((chestResult) => {
          if (chestResult.isSkipped()) {
            return;
          }
          const fish1996EventChestResultsCommand = new Fish1996EventPoseidonChestResultCommand({
            data: chestResult,
          });

          if (fish1996EventChestResultsCommand.isValid()) {
            this.commandManager.push(fish1996EventChestResultsCommand);
          }
        });
        break;
      }
      //NOAH
      case LOG_TYPE.NOAH_END_SESSION: {
        const fishNoalResults = await FishNoahEndSessionModel.build(
          gameresult,
          rawMsg
        );
        const fishNoahSessionCommand = new FishNoahSessionCommand({
          data: fishNoalResults,
        });

        if (fishNoahSessionCommand.isValid()) {
          this.commandManager.push(fishNoahSessionCommand);
        }
        break;
      }

      case LOG_TYPE.OPEN_LIXI:
        const fishOpenLixi = await FishOpenLixiResultModelV1.build(gameresult, rawMsg);
        if (fishOpenLixi.isValid() && !fishOpenLixi.isSkipped()) {
          const fishOpenLixiCommand = new FishOpenLixiCommandV1({ data: fishOpenLixi });
          // just process open lixi log
          return this.commandManager.push(fishOpenLixiCommand);
        }
        break;

      default:
        break;
    }

  }

  async _processDataLib(gameresult, rawMsg) {
    try {
        logger.logDebug(`Fish handler received new message %j`, gameresult);
        const fishData = await FishModelBuilder.build(gameresult, rawMsg);
        if(!_.isEmpty(fishData)) {
            if(!_.isEmpty(fishData.fishResult)) {
                fishData.fishResult.forEach(data => {
                    // promotion user
                    if (data && data.msg && data.msg.promotion && data.msg.promotion.code) {
                      const userPromotionFish = UserPromotionModel.fromFishResult(data);
                      const userPromotionCommand = new UserPromotionCommand({ data: userPromotionFish });
                      if (userPromotionCommand.isValid()) {
                        this.userPromotionFishCommandManager.push(userPromotionCommand);
                      }
                    } 
                    // Hot fix currency and language
                    if (!_.isEmpty(data.msg)  && !data.msg.currency) {
                      data.msg.currency = (gameresult.curIf && gameresult.curIf.cur) || gameresult.currency || config.DEFAULT_CURRENCY_VND;
                    };
                    if (!_.isEmpty(data.msg) && !data.msg.lang) {
                      data.msg.lang = transformsLanguageString((gameresult.curIf && gameresult.curIf.lang) || gameresult.language || config.DEFAULT_LANGUAGE_VI);
                    };
                    const fishResultCommand =  new FishCommandESBuilder({ data });
                    if (fishResultCommand.isValid()) {
                        this.commandManager.push(fishResultCommand);
                    };
                })
            }

            // fish 1990: 
            // lanngu
            if(!_.isEmpty(fishData.fish1990ExtraModel)) {
                const eventLanNguModel = fishData.fish1990ExtraModel.eventLanNgu || [];
                eventLanNguModel.forEach(fishLanNguModel => {
                    const fishLanNguCommand = new Fish1990LanNguCommand({ data: fishLanNguModel });
                    if (fishLanNguCommand.isValid()) {
                      this.commandManager.push(fishLanNguCommand);
                    }
                })
            }
            // event new year 2023 dot phao
            if(!_.isEmpty(fishData.fish1990ExtraModel)) {
                const eventNewYear23Model = fishData.fish1990ExtraModel.eventNewYear23 || [];
                eventNewYear23Model.forEach(model => {
                    const fishLanNguCommand = new Fish1990DotPhaoCommand({ data: model });
                    if (fishLanNguCommand.isValid()) {
                      this.commandManager.push(fishLanNguCommand);
                    }
                })

                // Event dot phao 2021 -> 2024
                const eventNewYear24Model = fishData.fish1990ExtraModel.eventNewYear2024 || [];
                eventNewYear24Model.forEach(model => {
                    const fishEventCommand = new Fish1990DotPhaoCommand({ data: model });
                    if (fishEventCommand.isValid()) {
                      this.commandManager.push(fishEventCommand);
                    }
                })
            }
            // event sea game 32
            if(!_.isEmpty(fishData.fish1990ExtraModel)) {
                const eventSeaGame32 = fishData.fish1990ExtraModel.eventSeaGame32 || [];
                eventSeaGame32.forEach(model => {
                    const fishSeaGameCommand = new Fish1990SeaGame32Command({ data: model });
                    if (fishSeaGameCommand.isValid()) {
                      this.commandManager.push(fishSeaGameCommand);
                    }
                })
            }
            // event Xmas 2023
            if(!_.isEmpty(fishData.fish1990ExtraModel)) {
                const eventXmas2023 = fishData.fish1990ExtraModel.eventXmas2023 || [];
                eventXmas2023.forEach(model => {
                    const fishXmasCommand = new Fish1990Xmas2023Command({ data: model });
                    if (fishXmasCommand.isValid()) {
                      this.commandManager.push(fishXmasCommand);
                    }
                })
            }

            if(!_.isEmpty(fishData.fish1992ExtraModel)) {
              const eventMidAutumn23 = fishData.fish1992ExtraModel.eventMidAutumn23 || [];
              eventMidAutumn23.forEach(eventMidAutumn23Model => {
                  // lucky wheel
                  if (eventMidAutumn23Model.msg.eventId == FISH_1992_EVENT.MID_AUTUMN_23.MID_AUTUMN_23_1992_LUCKY_WHEEL_EVENT_ID) {
                    const fish1992MidAutumn23LuckyWheelCommand = new Fish1992MidAutumn23LuckyWheelCommand({ data: eventMidAutumn23Model });
                    if (fish1992MidAutumn23LuckyWheelCommand.isValid()) {
                      this.commandManager.push(fish1992MidAutumn23LuckyWheelCommand);
                    }
                  };

                  // keeping rabbit
                  if (eventMidAutumn23Model.msg.eventId == FISH_1992_EVENT.MID_AUTUMN_23.MID_AUTUMN_23_1992_KEEPING_RABBIT_EVENT_ID) {
                    const fish1992MidAutumn23KeepingRabbitCommand = new Fish1992MidAutumn23KeepingRabbitCommand({ data: eventMidAutumn23Model });
                    if (fish1992MidAutumn23KeepingRabbitCommand.isValid()) {
                      this.commandManager.push(fish1992MidAutumn23KeepingRabbitCommand);
                    }
                  };

              });
              const eventBingoXmas23 = fishData.fish1992ExtraModel.eventBingoXmas23 || [];
              eventBingoXmas23.forEach(eventBingo23Model=> {
                const fish1992XmasBingo23CollectMap = new Fish1992Xmas23BingoCommand({ data: eventBingo23Model });
                if (fish1992XmasBingo23CollectMap.isValid()) {
                  this.commandManager.push(fish1992XmasBingo23CollectMap);
                }
              });

              const eventNewYear24 = fishData.fish1992ExtraModel.eventNewYear24 || [];
              eventNewYear24.forEach(eventNewYearModel=> {
                const fish1992NewYear24 = new Fish1992NewYear24Command({ data: eventNewYearModel });
                if (fish1992NewYear24.isValid()) {
                  this.commandManager.push(fish1992NewYear24);
                }
              });
            }

            // 1993: event GRAND FESTIVE +  MINIGAME: (WORLD CUP + XMAX+ NEW YEAR)
            if(!_.isEmpty(fishData.fish1993ExtraModel)) {
              const eventgrandFestive22 = fishData.fish1993ExtraModel.grandFestive22 || [];
              eventgrandFestive22.forEach(eventgrandFestive22Model => {
                if (eventgrandFestive22Model.msg) {
                  if (eventgrandFestive22Model.msg.eventId && FISH_1993_GRAND_EVENT_22_IDS.includes(eventgrandFestive22Model.msg.eventId) ) {
                    const fish1993GrandFestiveCommand = new Fish1993GrandFestiveCommand({ data: eventgrandFestive22Model });
                    if (fish1993GrandFestiveCommand.isValid()) {
                      this.commandManager.push(fish1993GrandFestiveCommand);
                    }
                  }
                  if (eventgrandFestive22Model.msg.eventId && eventgrandFestive22Model.msg.eventId === '1993-fish-grand-festive-rankings') {
                    const fish1993GrandFestive22RankingsCommand = new Fish1993GrandFestive22RankingsCommand({ data: eventgrandFestive22Model });
                    if (fish1993GrandFestive22RankingsCommand.isValid()) {
                      this.commandManager.push(fish1993GrandFestive22RankingsCommand);
                    }
                  }
                  if (eventgrandFestive22Model.msg.eventId && eventgrandFestive22Model.msg.eventId === '1993-fish-grand-festive-shops') {
                    const fish1993GrandFestive22TicketsCommand = new Fish1993GrandFestive22TicketsCommand({ data: eventgrandFestive22Model });
                    if (fish1993GrandFestive22TicketsCommand.isValid()) {
                      this.commandManager.push(fish1993GrandFestive22TicketsCommand);
                    }
                  }
                  if (eventgrandFestive22Model.msg.eventId && eventgrandFestive22Model.msg.eventId === '1993-fish-grand-festive-mission') {
                    const fish1993GrandFestive22MissionCommand = new Fish1993GrandFestive22MissionCommand({ data: eventgrandFestive22Model });
                    if (fish1993GrandFestive22MissionCommand.isValid()) {
                      this.commandManager.push(fish1993GrandFestive22MissionCommand);
                    }
                  }
                  //
                }
              });
              const fish1993EventNY24HoaDoLong = fishData.fish1993ExtraModel.fish1993NY24HoaDoLong || [];
              fish1993EventNY24HoaDoLong.forEach(eventNewYearModel=> {
                const fish1992NewYear24 = new FishEventHistoryCommand({ data: eventNewYearModel });
                if (fish1992NewYear24.isValid()) {
                  this.commandManager.push(fish1992NewYear24);
                }
              });
            }
            
          // fish 1999: 
          // new year 2024
          if(!_.isEmpty(fishData.fish1999ExtraModel)) {
            const eventModel = fishData.fish1999ExtraModel.eventNewYear2024 || [];
            eventModel.forEach(model => {
                const commandModel = new Fish1999EventNewYear2024HistoryCommand({ data: model });
                if (commandModel.isValid()) {
                  this.commandManager.push(commandModel);
                }
            })
          }
        }
    } catch (err) {
        logger.logError('FishMessageHandlerLib.processData has error: %s - rawMsg: %j', err.message, rawMsg);
        logger.logDebug('error: %s - rawMsg: %j', err, rawMsg);
        telegram.sendMessage(config.TELEGRAM_USER_ID, `FishMessageHandler.processData has error: ${err.message} - rawMsg: ${JSON.stringify(rawMsg)}`);
        }
    }
}
module.exports = FishMessageHandler;

