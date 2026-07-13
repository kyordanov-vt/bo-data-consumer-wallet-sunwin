const _ = require('lodash');
const userService = require('../../../user-service');
const config = require('../../../../config');

const logger = require('../../../../lib/logger');
const telegram = require('../../../../lib/telegram');
const { minusNumberWithDecimal, addNumberWithDecimal, transformsLanguageString } = require('../../../../lib/utils');

const FISH_SESSION_TYPE = {
    LAZER                       : 'lazer',
    BOOM                        : 'boom',
    DRILL                        : 'drill',
    GOLDEN_TOAD_BOOM            : 'golden-toad-boom',
    GOLDEN_TOAD_LAZER           : 'golden-toad-lazer',
    DRAGON                      : 'dragon',
    GOLDEN_TOAD                 : 'golden-toad',
    BULLET                      : 'bullet',
    GHOST_SHIP                  : 'ghost-ship',
    GOLDEN_TOAD_BULLET          : 'golden-toad-bullet',
    GOLDEN_TOAD_BULLET_EXPIRE   : 'golden-toad-bullet-expire',
    LAN_NGU_BULLET  : 'crystal-unicorn',
};

const FISH_TABLE_TYPE_MAPPING = {
  1: 'normal',
  2: 'vip',
  3: 'vip',
  4: 'vip-2',
  5: 'vip',
  6: 'lobby'
};

const FISH_EVENT_TYPE = {
  NEW_YEAR: 'new-year',
  XMAS: 'xmas',
  MID_AUTUMN: 'mid-autumn',
  WORLD_CUP: 'world-cup',
  SEA_GAME: 'sea-game',
};

const SPECIAL_FISH = {
  LAZER   : 27,
  BOOM    : 43,
  DRAGON  : 32,
  GODZILLA: 45,
  GHOST_SHIP: 44,
  GOLDEN_TOAD: 64,
  UNICORN: 46,
};

const SPECIAL_BET = {
  LAZER         : 'lazer',
  BOOM          : 'boom',
  GOLDEN_TOAD_LAZER   : 'golden-toad-lazer',
  GOLDEN_TOAD_BOOM    : 'golden-toad-boom',
  GHOST_SHIP_CONTRIBUTE: 'ghost-ship-contribute',
  GHOST_SHIP_KILL: 'ghost-ship-kill',
  LANTERN_MID_AUTUMN_22_SKILL_1998_LAZER: 'lantern-autumn-22-lazer',
}

const GODZILLA_TYPE_WIN = {
  CRYSTAL: "Crystal",
  PLASMA: "Plasma",
  JACKPOT: "Jackpot",
}

const EVENT_TYPE = {
  XMAS_21: 'xmas-21-event',
  XMAS_1993_DICE_23: 'xmas-23-event',
  MID_AUTUMN: 'mid-autumn',
  MID_AUTUMN_ITEM : 'mid-autumn-item',
  MID_AUTUMN_COMBINATION: 'mid-autumn-combination',
  FIVE_FRUITS: '1993-new-year-22',
  DAP_NIEU: '1998-new-year-event-26',
  DOT_PHAO: '1990-new-year-22',
  LANTERN_MID_AUTUMN_22_SKILL_1998: 'lanternTrungThuSkill',
  LANTERN_MID_AUTUMN_22_SPIN_1998: 'lanternsSpin',
  LANTERN_MID_AUTUMN_22_EXPIRED_SKILL_1998: 'laserlaternTrungThuExpired',
}
const  ITEM_BONUS_LANTERN_MID_AUTUMN_22_SPIN_1998 = [1, 2];

const TYPE_DAP_NIEU_EVENT = {
    ITEM: 'item-hammer',
    HAMMER: 'hammer',
    MINIGAME: 'MiniGameEvent'
}

const LEADER_FISH_IDS = [
    91,
    95,
    98,
    911
];

const TYPE_GOLDEN_TOAD_ITEMS = {
    1: 'gem', // mảnh ngọc
    2: 'left-armor', // giáp trái
    3: 'right-armor', // giáp phải
    4: 'chest-armor', // giáp ngực
    5: 'base-gem' // critical-jackpot
}

// for LanNgu fish 1990
const LANNGU_ID_NO_EVENT = '1990-fish-lanngu-no-event';
const LANNGU_REF_FISH_ID = 'lan-ngu-event';
const LANNGU_LUCKY_MONEY_ID = 'lucky-money';
const LANNGU_BULLET_SESSION_TYPE = 'CrystalUnicorn';
const LANNGU_SKILL_SESSION_TYPE = 'UnicornSkill';
const LANTERN_SKILL_LAZER = 'lanternTrungThuSkill';
const LANTERN_SKILL_LAZER_EXPIRE = 'laserlaternTrungThuExpired';
const LANNGU_BULLET_LOG_TYPES = [LANNGU_BULLET_SESSION_TYPE, LANNGU_SKILL_SESSION_TYPE];
const LANNGU_BULLET_FEE = {
  radialbullet: 'radialbullet-fee',
  fragmentationbullet: 'fragmentationbullet-fee',
}

const GOLDEN_TOAD_BONUS_BULLET_LOG_TYPES = ['GoldenToadBullet','GoldenToadSkill'];
const EXPIRE_LOG_TYPES = ['GoldenToadBulletExpire','skillExpire','SkillExpire','GoldenToadSkillExpire', LANTERN_SKILL_LAZER_EXPIRE];
const BOSS_LOG_TYPES = ['dragon','golden-toad']
const SKILL_EXPIRE_LOG_TYPES = ['skillExpire','SkillExpire','GoldenToadSkillExpire', LANTERN_SKILL_LAZER_EXPIRE];
const SKILL_LOG_TYPES = ['SkillResult','GoldenToadSkill', LANTERN_SKILL_LAZER];
const GOLDEN_TOAD_BONUS_LOG_TYPE = [...GOLDEN_TOAD_BONUS_BULLET_LOG_TYPES, 'GoldenToadSkillExpire', 'GoldenToadBulletExpire'];
const SESSION_TYPE_SKILL = [FISH_SESSION_TYPE.BOOM, FISH_SESSION_TYPE.LAZER, FISH_SESSION_TYPE.GOLDEN_TOAD_BOOM, FISH_SESSION_TYPE.GOLDEN_TOAD_BONUS_LOG_TYPE];
/**
 * skill expire: do contract nhiều bên nên sinh ra 2 caseName: skillExpire, SkillExpire.
 */
const FISH_WALLET_TYPE = {
    MAIN: 'main',
    PROMOTION: 'promotion'
}

// for event world cup fish 1990
const EVENT_WORLDCUP_1990_REF_FISHID = '1990-worldcup';
const EVENT_WORLDCUP_1990_REQUEST_TYPE = '1990BallSkill';
const EVENT_WORLDCUP_1990_ID = '1990-event-worldcup';
const MAPPING_BALL_ID = {
    10: 'phatbong',
    11: 'chuyenbong',
    12: 'rebong',
    13: 'batbong',
    14: 'ghiban'
}

// for event new year fish 1990
const EVENT_NEW_YEAR_1990_REF_FISHID = '1990-new-year';
const EVENT_NEW_YEAR_1990_REQUEST_TYPE = '1990DotPhao';
const EVENT_NEW_YEAR_1990_EXPIRED_REQUEST_TYPE = '1990ExpiredPhao';
const EVENT_NEW_YEAR_1990_ID = '1990-event-new-year-23';
const EVENT_NEW_YEAR_1990_SKILL_DRILL = ['phaohoatien'];

const FISH_1998_EVENT = {
  MID_AUTUMN: {
      LANTERN: {
          EVENT_ID_22: '1998-event-lantern-trung-thu-2022',
          EVENT_ID_23: '1998-event-lantern-trung-thu-2023',
          EVENT_ID_24: '1998-event-lantern-trung-thu-2024',
      },
  },
};

class FishResultModel {
    constructor(data) {

        Object.assign(this, data);
        this._isValid = true;
    }

    static async build(gameresult, rawMsg) {
        try {
          gameresult = gameresult || {};
          gameresult.logInfo = gameresult.logInfo || {};
          gameresult.logInfo.result = gameresult.logInfo.result || {};

          if (gameresult.category !== 'fish') { //ignore category is not fish
            return new FishResultModel({ msg: { isSkipped: true } });
          }
          // ghost ship
          if (
            (gameresult.requestType === "Command" && gameresult.logInfo.result.fishKind === SPECIAL_FISH.GHOST_SHIP) ||
            gameresult.requestType === 'GhostShipSessionEnd' ||
            gameresult.requestType === 'GhostShipInheritance' ||
            gameresult.requestType === 'GhostShipSessionExpiry' ||
            gameresult.requestType === 'IdleGhostShipSession' ||
            gameresult.requestType === 'ActiveGhostShipSession' ||
            gameresult.requestType === 'GhostShipAmountUpdated' 
          ) {
            return new FishResultModel({ msg: { isSkipped: true } });
          }
          
          let serviceId = gameresult.internal || '';
          const userInfo = {userId : gameresult.userId};
          await userService.populateBasicUser(userInfo);
        
          let sessionStatus = 'unknown';
          let fishStatus = 'unknown';
          let tableType = FishResultModel.FISH_TABLE_TYPE_MAPPING[gameresult.logInfo.result.gameServerKind] || 'unknown';
          let gameKind = gameresult.logInfo.result.gameServerKind || 'unknown';
          let jpWinAmount = 0;
          let jpWinIds = [];
          let totalBullet = 0;
          let listKindBullet = null;
          let betIdsAggs = null;
          let fishIds = [];
          let winFishDetails = [];
          let refFishId = null;
          let fireType = gameresult.logInfo.result.fireType || gameresult.logInfo.result.frTy || 0;
          const sessionType = FishResultModel._getSessionType(gameresult);
        
          let betAmount = 0; 
          let winAmount = 0;
        
          let metaData = {};
          let totalDragonBall = null;
          let godzillaInfo = null;

          //check for fish Leader
          const fishId = _.get(gameresult, 'logInfo.result.fishKind');
          const isLeaderFish = LEADER_FISH_IDS.includes(fishId);
          const fishes = _.get(gameresult, 'logInfo.result.fishes', [])
        
          /*
            betAmount : 
              DRAGON - > totalGoldUserFire
              GHOST_SHIP -> totalBetAmount
              BULLET -> betAmt
              LAZER & BOOM -> 0
          */
          if (sessionType === FishResultModel.FISH_SESSION_TYPE.DRAGON) {
            betAmount = 0; // end session dragon -> bet 0.
          } else if (sessionType === FishResultModel.FISH_SESSION_TYPE.GHOST_SHIP) {
            betAmount = gameresult.logInfo.result.totalBetAmount;
          } else if (EXPIRE_LOG_TYPES.includes(gameresult.requestType)) {
            betAmount = 0;
          } else if (sessionType === FishResultModel.FISH_SESSION_TYPE.BULLET) {
            betAmount = gameresult.logInfo.result.betAmt;
          } else if(gameresult.requestType === LANNGU_SKILL_SESSION_TYPE){
            betAmount = _.get(gameresult, 'logInfo.result.skillBetAmount', 0);
          }
        
          /*
            winAmount
              DRAGON, GOLDEN TOAD -> totalGoldWin
              BULLET & LAZER & BOOM & GHOST SHIP-> winAmount
          */
          if (BOSS_LOG_TYPES.includes(sessionType)) {
            winAmount = gameresult.logInfo.result.totalGoldWin || 0;
          } else {
            winAmount = gameresult.logInfo.result.winAmount || 0;
          }

          // euro21
          let totalEuro21 = _.get(gameresult, 'logInfo.result.eventEuro21Info.goldReward', 0);
          winAmount = addNumberWithDecimal(winAmount, totalEuro21);

          // fish leader, sum winAmount with fishes
          if(isLeaderFish && !_.isEmpty(fishes)) {
              winAmount = fishes.reduce((prev, curr) => {
                return prev + curr.winAmount
              }, winAmount)
          }

          /* service id */
          if (serviceId.toString() === '19999') { // hotfix for game
            serviceId = '1999';
          }
        
          /* fish status */
          if (gameresult.logInfo.result.status) {
            fishStatus = gameresult.logInfo.result.status.toLowerCase();
          } else if (sessionType === FishResultModel.FISH_SESSION_TYPE.GHOST_SHIP) {
            fishStatus = gameresult.logInfo.result.isKiller ? 'win' : 'lose';
          } else if (sessionType === FishResultModel.FISH_SESSION_TYPE.DRAGON) {
            fishStatus = gameresult.logInfo.result.jackpotInfo && gameresult.logInfo.result.jackpotInfo.length > 0 ? 'win' : 'lose' ;
          }
        
          /* fishIds */
          if (sessionType === FishResultModel.FISH_SESSION_TYPE.DRAGON) {
            tableType = 'vip';
            fishIds = [gameresult.logInfo.result.fishKind || FishResultModel.SPECIAL_FISH.DRAGON];
            refFishId = gameresult.logInfo.result.fishKind || FishResultModel.SPECIAL_FISH.DRAGON;
          } else if (sessionType === FishResultModel.FISH_SESSION_TYPE.LAZER || sessionType === FishResultModel.FISH_SESSION_TYPE.BOOM) {
            if (gameresult.logInfo.result.fishes) {
              fishIds = gameresult.logInfo.result.fishes.map( (fish) => {
                return fish.fishKind;
              })
            } else {
              fishIds = [gameresult.logInfo.result.fishKind];
            }
            
            if (sessionType === FishResultModel.FISH_SESSION_TYPE.LAZER) {
              refFishId = FishResultModel.SPECIAL_FISH.LAZER;
            } else if (sessionType === FishResultModel.FISH_SESSION_TYPE.BOOM) {
              refFishId = FishResultModel.SPECIAL_FISH.BOOM;
            }
          } else if(gameresult.logInfo.result.fishKind == SPECIAL_FISH.GODZILLA){
            //Godzilla
              if (gameresult.logInfo.result.typeWin == GODZILLA_TYPE_WIN.PLASMA){
                fishIds = (gameresult.logInfo.result.listFish || []).map( (fish) => {
                  return fish.fishKind;
                })
                fishIds.push(SPECIAL_FISH.GODZILLA)
                refFishId = gameresult.logInfo.result.fishKind;
              } else {
                fishIds = [gameresult.logInfo.result.fishKind];
                refFishId = gameresult.logInfo.result.fishKind;
              }
          } else if (GOLDEN_TOAD_BONUS_LOG_TYPE.includes(gameresult.requestType)) {
            if(gameresult.requestType === 'GoldenToadSkill' && gameresult.logInfo.result.fishes) {
                fishIds = gameresult.logInfo.result.fishes.map((fish) => {
                    return fish.fishKind;
                })
            } else {
                fishIds = [gameresult.logInfo.result.fishKind];
            }
            refFishId = SPECIAL_FISH.GOLDEN_TOAD;
          } else { // bullet and ghost ship
              fishIds = [gameresult.logInfo.result.fishKind];
              refFishId = gameresult.logInfo.result.fishKind;
          }

          // 1998 event trungthu22 lantern
          if ( gameresult.requestType === EVENT_TYPE.LANTERN_MID_AUTUMN_22_SKILL_1998 || gameresult.requestType === EVENT_TYPE.LANTERN_MID_AUTUMN_22_EXPIRED_SKILL_1998 ) {
            refFishId =  gameresult.logInfo.result.eventId;
          };

          // 1990 Lan Ngu
          if(LANNGU_BULLET_LOG_TYPES.includes(gameresult.requestType)){
            if(betAmount === 0){
              refFishId = LANNGU_REF_FISH_ID;
            } else {
              refFishId = sessionType;
              totalBullet = 1;
            }
          }

          // 1990 Worldcup
          if(EVENT_WORLDCUP_1990_REQUEST_TYPE === gameresult.requestType){
            refFishId = EVENT_WORLDCUP_1990_REF_FISHID;
          }
          // 1990 dot phao event new year 2023
          if([EVENT_NEW_YEAR_1990_REQUEST_TYPE, EVENT_NEW_YEAR_1990_EXPIRED_REQUEST_TYPE].includes(gameresult.requestType)){
            refFishId = EVENT_NEW_YEAR_1990_REF_FISHID;
          }

          /* winFishIds */
          if (winAmount > 0 || fishStatus == 'win') {
            if (sessionType === FishResultModel.FISH_SESSION_TYPE.DRAGON) {
              winFishDetails = [];
            } else if (sessionType === FishResultModel.FISH_SESSION_TYPE.GHOST_SHIP) {
              const winfishId = gameresult.logInfo.result.fishKind || FishResultModel.SPECIAL_FISH.GHOST_SHIP;
              winFishDetails = [{
                fishId: winfishId,
                winAmount: winAmount,
                betId: gameresult.logInfo.result.isKiller? FishResultModel.SPECIAL_BET.GHOST_SHIP_KILL : FishResultModel.SPECIAL_BET.GHOST_SHIP_CONTRIBUTE,
                betAmount: 0
              }];
            } else if (SESSION_TYPE_SKILL.includes(sessionType)) {
              if (gameresult.logInfo.result.fishes) {
                winFishDetails = gameresult.logInfo.result.fishes
                .filter( (fish) => {
                  return fish.winAmount > 0;
                })
                .map((fish) => {
                  return { 
                    fishId: fish.fishKind,
                    winAmount: fish.winAmount,
                    betId: sessionType,
                    betAmount: 0
                  }
                });
              } else {
                winFishDetails = [{
                  fishId: gameresult.logInfo.result.fishKind,
                  winAmount: winAmount,
                  betId: sessionType,
                  betAmount: 0
                }];
              }
            } else if(gameresult.logInfo.result.fishKind == SPECIAL_FISH.GODZILLA) {
              // Godzilla
              godzillaInfo = { typeWin: gameresult.logInfo.result.typeWin };
              if(gameresult.logInfo.result.typeWin == GODZILLA_TYPE_WIN.PLASMA){
                winFishDetails = (gameresult.logInfo.result.listFish || [])
                .filter( (fish) => {
                  return fish.winAmount > 0;
                })
                .map( (fish) => {
                  return {
                    fishId: fish.fishKind,
                    winAmount: fish.winAmount,
                    betId: GODZILLA_TYPE_WIN.PLASMA,
                    betAmount: 0
                  }
                });
              } else if (gameresult.logInfo.result.typeWin == GODZILLA_TYPE_WIN.CRYSTAL){
                godzillaInfo['factor'] = gameresult.logInfo.result.factor; //times between betamount and winamount
              }
              else {
                winFishDetails = [{
                  fishId: gameresult.logInfo.result.fishKind,
                  winAmount: winAmount,
                  betId: gameresult.logInfo.result.betId,
                  betAmount: gameresult.logInfo.result.betAmt
                }];
              }
            } else if ([LANNGU_SKILL_SESSION_TYPE, EVENT_WORLDCUP_1990_REQUEST_TYPE].includes(gameresult.requestType)) {
              const fishes = _.get(gameresult, 'logInfo.result.fishes', []);
              const skillBetId = _.get(gameresult, 'logInfo.result.skillBetId', 0);
              if (fishes.length > 0) {
                winFishDetails = fishes.filter( (fish) => {
                  return fish.winAmount > 0;
                })
                .map((fish) => {
                  return { 
                    fishId: fish.fishKind,
                    winAmount: fish.winAmount,
                    betId: skillBetId,
                    betAmount: fish.betAmount
                  }
                });
              }
            } else if ([EVENT_NEW_YEAR_1990_REQUEST_TYPE].includes(gameresult.requestType)) {
              const fishes = _.get(gameresult, 'logInfo.result.fishes', []);
              const skillBetId = _.get(gameresult, 'logInfo.result.skillBetId', 0);
              if (fishes.length > 0) {
                winFishDetails = fishes.filter( (fish) => {
                  return fish.winAmount > 0;
                })
                .map((fish) => {
                  return { 
                    fishId: fish.fishKind,
                    winAmount: fish.winAmount,
                    betId: skillBetId,
                    betAmount: fish.betAmount
                  }
                });
              }
            }
            else {
              winFishDetails = [{
                fishId: gameresult.logInfo.result.fishKind,
                winAmount: winAmount,
                betId: gameresult.logInfo.result.betId || 0,
                betAmount: gameresult.logInfo.result.betAmt || 0
              }];
            }
          }
          
          /* Count totalBullet */
          if (sessionType === FishResultModel.FISH_SESSION_TYPE.DRAGON) { // dragon log.
            totalBullet = 0;
            listKindBullet = gameresult.logInfo.result.listKindBullet;
            if (listKindBullet) {
              Object.keys(listKindBullet).forEach( betId => {
                totalBullet+= listKindBullet[betId];
              })
            }
          } else if (sessionType === FishResultModel.FISH_SESSION_TYPE.GHOST_SHIP) {
            totalBullet = 0;
            listKindBullet = gameresult.logInfo.result.bulletKindCountMap;
            if (listKindBullet) {
              Object.keys(listKindBullet).forEach( betId => {
                totalBullet+= listKindBullet[betId];
              })
            }
          } else if (sessionType === FishResultModel.FISH_SESSION_TYPE.LAZER || sessionType === FishResultModel.FISH_SESSION_TYPE.BOOM){
            totalBullet = 0;
            listKindBullet = null;
          } else if (sessionType === FishResultModel.FISH_SESSION_TYPE.BULLET) {
            if (gameresult.logInfo.result.betId) {
              totalBullet = 1;
              listKindBullet = {[gameresult.logInfo.result.betId] : 1};
            }
          } else {
            totalBullet = 1;
          }
        
          if (listKindBullet) {
            betIdsAggs = Object.keys(listKindBullet).map( betId => {
              return {
                betId,
                count : listKindBullet[betId]
              }
            })
          }
        
          /* isFinishedDragon */
          let isFinishedDragon = false;
          if (gameresult.requestType === 'DragonBallInfo') { // DragonBallInfo -> final dragon log.
            isFinishedDragon = true;
          }

          /* jackpot -> only dragon */
          if (!_.isEmpty(gameresult.logInfo.result.jackpotInfo)) {
            for (const jpInfo of gameresult.logInfo.result.jackpotInfo) {
              jpWinAmount += jpInfo.jackpotAmount;
              jpWinIds.push(jpInfo.jackpotId);
            }
        
            winFishDetails = [{
              fishId: gameresult.logInfo.result.fishKind,
              winAmount: winAmount,
            }];
          }
        
          /* metaData */
          if (gameresult.requestType === 'DragonBallInfo') { // DragonBallInfo -> final dragon log.
            metaData = {
              totalDragonBall : gameresult.logInfo.result.ballKindWin
            };
            totalDragonBall = gameresult.logInfo.result.ballKindWin;
          }
          if (sessionType === FishResultModel.FISH_SESSION_TYPE.GHOST_SHIP) { // DragonBallInfo -> final dragon log.
            metaData = {
              winPercentage : gameresult.logInfo.result.winPercentage
            };
          }

          // jackpot
          if(!_.isEmpty(gameresult.logInfo.result.goldenToadInfo)) {
            metaData['goldenToadInfo'] = gameresult.logInfo.result.goldenToadInfo;
          }

          if(!_.isEmpty(gameresult.logInfo.result.actualBetInfo)) {
            metaData['actualBetInfo'] = gameresult.logInfo.result.actualBetInfo;
          }
        
          /* mini boss */
          const miniBossInfo =  gameresult.logInfo.result.miniBossInfo;
          if (miniBossInfo) {
            if (!miniBossInfo.bonusItems) {
              miniBossInfo.bonusItems = [];
            } else if (miniBossInfo.bonusItems && miniBossInfo.bonusItems.length > 0 && miniBossInfo.bonusItems[0] == 0) {
              miniBossInfo.bonusItems = [];
            }
          }
        
          // santa
          const eventSantaInfo = gameresult.logInfo.result.eventSantaInfo;
          let eventSanta = null;
          if (eventSantaInfo) {
            eventSanta = {
              goldReward      : eventSantaInfo.goldReward,
              itemId          : eventSantaInfo.itemId,
              itemIds         : (eventSantaInfo.itemIds || []).reduce((result, itemId) => {
                const itemIndex = _.findIndex(result, { itemId });
                if(itemIndex < 0) {
                  result.push({
                    itemId,
                    count: 1
                  });
                } else { 
                  result[itemIndex].count += 1;
                }
        
                return result;
              }, []),
              listCurrentItem : eventSantaInfo.listCurrentItem
            }
          }
        
          // new years
          const eventNewYearInfo = {gold : [], lixi : [], lixiCount : 0};
          if (gameresult.logInfo.result.eventNewYearInfo) {
            const eventNewYearInfoObj = gameresult.logInfo.result.eventNewYearInfo;
  
            if (eventNewYearInfoObj.winReward > 0) {
              eventNewYearInfo.gold.push({
                id : 0,
                amount : eventNewYearInfoObj.winReward
              })
            }
  
            if (eventNewYearInfoObj.itemInfo && eventNewYearInfoObj.itemInfo.itemId > 0) {
              eventNewYearInfo.lixi.push({
                id : eventNewYearInfoObj.itemInfo.itemId,
                amount : eventNewYearInfoObj.itemInfo.winAmount,
                mesCode : eventNewYearInfoObj.itemInfo.messageCode
              });
            }

            if (eventNewYearInfoObj.itemInfos && eventNewYearInfoObj.itemInfos.length) {
              eventNewYearInfoObj.itemInfos.forEach( (itemInfo) => {
                eventNewYearInfo.lixi.push({
                  id : itemInfo.itemId,
                  amount : itemInfo.winAmount,
                  mesCode : itemInfo.messageCode
                });
              });
            }
  
            eventNewYearInfo.lixiCount = eventNewYearInfoObj.currentItemCount || 0;
          }

          // ghostShip
          let ghostShipInfo;
          if(sessionType === FishResultModel.FISH_SESSION_TYPE.GHOST_SHIP) {
            ghostShipInfo = {
              id: gameresult.logInfo.result.fishId,
              level: gameresult.logInfo.stateLevel || 1,
            }
          }

          const v1fields = FishResultModel.getV1fields(gameresult);
          // corona
          winAmount += _.get(gameresult, 'logInfo.result.eventItem.wAmt', 0);

          // thiemthu- goldenToad
          const goldenToadItems = _.get(gameresult, 'logInfo.result.items', []);
          if(!_.isEmpty(goldenToadItems) && gameresult.internal === '1993') {
              winAmount = goldenToadItems.reduce((prev, curr) => {
                return  prev + curr.amount
              }, winAmount)
          }
          
          // 1998 lantern-22 event
          const midAutumnLantern22 = _.get(gameresult, 'logInfo.result.lanternTrungThuEvent', {});
          const isMidAutumnLantern22 = !_.isEmpty(midAutumnLantern22);
          if(isMidAutumnLantern22 && gameresult.internal === '1998') {
              const itemRewardAutumnLartern22 = this.buildItermRewardMidtumnLarntern22(isMidAutumnLantern22, midAutumnLantern22);
              const totalMidAutumnReward22Amount1998 = _.isEmpty(itemRewardAutumnLartern22) ? 0 : _.sumBy(itemRewardAutumnLartern22, 'amount') || 0;
              winAmount = addNumberWithDecimal(winAmount, totalMidAutumnReward22Amount1998);
          }
          let winloss = minusNumberWithDecimal(winAmount, betAmount) || 0;
          /* session status */
          sessionStatus = winloss > 0   ? 'win'  : sessionStatus;
          sessionStatus = winloss < 0   ? 'lose' : sessionStatus;
          sessionStatus = winloss === 0 ? 'draw' : sessionStatus;
        
          const validFishResult = {
            serviceId,
            sessionId            : gameresult.playSessionId,
            currency             : gameresult.currency || config.DEFAULT_CURRENCY_VND,
            lang                 : transformsLanguageString(gameresult.language || config.DEFAULT_LANGUAGE_VI),
            sessionStatus,
            fishStatus,
            sessionType,
            timestamp            : gameresult.timeUTC,
            userId               : gameresult.userId || userInfo.userId,
            totalBullet,
            refFishId,
            winAmount,
            betAmount,
            winloss,
            tableType,
            tableId              : gameresult.logInfo.result.desk || 'unknown',
            fireType,
            metaData: { ...metaData, ...v1fields.metaData },
            roundIndex: gameresult.logInfo.result.rIdx,
            roundType: gameresult.logInfo.result.rTyp,
            roundStartTime: gameresult.logInfo.result.srTi,

            // v0 fields
            userType             : (gameresult.userType || userInfo.userType || 'USER').toLowerCase(),
            displayName          : gameresult.displayName || userInfo.displayName || 'unknown',
            userBrand            : userInfo.userBrand ? userInfo.userBrand.toLowerCase() : config.DEFAULT_USER_BRAND,
            walletType           : FISH_WALLET_TYPE.MAIN,
            betIdsAggs,
            fishIds,
            winFishDetails,
            jpWinAmount,
            godzillaInfo,
            ghostShipInfo,
            gameKind,
            jpWinIds,
            dragonRound          : gameresult.logInfo.result.dragonRound,
            totalDragonBall,
            isFinishedDragon,
            miniBossInfo,
            eventSanta,
            eventNewYearInfo,
            cJPAmount            : gameresult.logInfo.result.cJPAmt || 0,
            cWalletAmount        : gameresult.logInfo.result.cWallet || 0,
            pWalletAmount        : gameresult.logInfo.result.pWallet || 0,
            isAuto               : gameresult.logInfo.result.isAuto || false,
            isSkipped            : FishResultModel._ignoreFishResult(gameresult),

            // v1 fields
            formatVersion: v1fields.formatVersion,
            userInfo: {
              userId: gameresult.userId || userInfo.userId,
              userType: (gameresult.userType || userInfo.userType || 'USER').toLowerCase(),
              userBrand: userInfo.userBrand ? userInfo.userBrand.toLowerCase() : config.DEFAULT_USER_BRAND,
              displayName: gameresult.displayName || userInfo.displayName || 'unknown',
            },
            betInfo: v1fields.betInfo,
            winInfo: v1fields.winInfo,
            meta: v1fields.meta,
            eventInfo: v1fields.eventInfoES,
            promotion: v1fields.promotion,
          };

          return new FishResultModel({
            rawMsg,
            msg               : validFishResult,
            transformVersion  : '1.0',
          });
          
        } catch (err) {
          logger.logError('FishResultModel.build has error: %s - rawMsg: %j', err.message, rawMsg);
          logger.logDebug('error: %s - rawMsg: %j', err, rawMsg);
          telegram.sendMessage(config.TELEGRAM_USER_ID, `FishResultModel.build has error: ${err.message} - rawMsg: ${JSON.stringify(rawMsg)}`);
          const fishResult = new FishResultModel({});
          fishResult.setValid(false);
          return fishResult;
        }
    }

    static _getSessionType(gameresult) {
      const gameResukltSkillEffect = gameresult.logInfo.result.skillEffect;
      const skillEffect = _.isString(gameResukltSkillEffect) ? gameResukltSkillEffect.toLowerCase() : '';
      const isLazer = SKILL_EXPIRE_LOG_TYPES.includes(gameresult.requestType) || skillEffect && skillEffect.startsWith(FishResultModel.FISH_SESSION_TYPE.LAZER)
      // lazer
      if (isLazer) {
        if(gameresult.requestType === 'GoldenToadSkill') return FishResultModel.FISH_SESSION_TYPE.GOLDEN_TOAD_LAZER;
        return FishResultModel.FISH_SESSION_TYPE.LAZER;
      } 

      // boom
      if (skillEffect && skillEffect.startsWith(FishResultModel.FISH_SESSION_TYPE.BOOM)) {
          if(gameresult.requestType === 'GoldenToadSkill') return FishResultModel.FISH_SESSION_TYPE.GOLDEN_TOAD_BOOM;
        return FishResultModel.FISH_SESSION_TYPE.BOOM;
      }

      // Lan ngu
      if (gameresult.requestType === LANNGU_BULLET_SESSION_TYPE) {
        return FishResultModel.FISH_SESSION_TYPE.LAN_NGU_BULLET;
      }
      const skillBetAmount = gameresult.logInfo.result.skillBetAmount || 0;
      if(skillEffect && LANNGU_BULLET_FEE[skillEffect] && skillBetAmount > 0){
        return LANNGU_BULLET_FEE[skillEffect];
      }

      // 1990 dot phao event new year 2023
      if (gameresult.requestType === EVENT_NEW_YEAR_1990_REQUEST_TYPE) {
        if(EVENT_NEW_YEAR_1990_SKILL_DRILL.includes(skillEffect)){
          return FishResultModel.FISH_SESSION_TYPE.DRILL;
        }
        return FishResultModel.FISH_SESSION_TYPE.BOOM;
      }
      if (gameresult.requestType === EVENT_NEW_YEAR_1990_EXPIRED_REQUEST_TYPE) {
        return EVENT_NEW_YEAR_1990_EXPIRED_REQUEST_TYPE;
      }

      // skillEffect
      if (skillEffect) {
        return skillEffect;
      }

      // dragon
      if (gameresult.requestType === 'DragonBallInfo') {
        return FishResultModel.FISH_SESSION_TYPE.DRAGON;
      }

      // golden toad (with jackpot)
      if (gameresult.requestType === 'GoldenToadInfo') {
        return FishResultModel.FISH_SESSION_TYPE.GOLDEN_TOAD;
      }

      // golden toad bullet expire
      if(gameresult.requestType === 'GoldenToadBulletExpire') {
          return FishResultModel.FISH_SESSION_TYPE.GOLDEN_TOAD_BULLET_EXPIRE;
      }

      // ghostShip
      if (gameresult.requestType === 'GhostShipBetInfo') {
        return FishResultModel.FISH_SESSION_TYPE.GHOST_SHIP;
      }   
      
      if (GOLDEN_TOAD_BONUS_BULLET_LOG_TYPES.includes(gameresult.requestType)) { 
        return FishResultModel.FISH_SESSION_TYPE.GOLDEN_TOAD_BULLET;
      }
      // bullet
      return FishResultModel.FISH_SESSION_TYPE.BULLET;
    }

    static _ignoreFishResult(gameresult) {
      const userType = gameresult.userType ? gameresult.userType.toLowerCase() : '';
      return userType === 'bot';
    }

    isSkipped() {
        return this.msg.isSkipped;
    }

    isSanta() {
        return this.msg && this.msg.eventSanta && this.msg.eventSanta.goldReward > 0;
    }

    isFiveFruits() {
        const fiveFruitsData = _.get(this.msg, 'metaData.fiveFruits');
        return fiveFruitsData && fiveFruitsData.type === 'combo';
    }

    isMidAutumn() {
        //only check if has combinations
        const midAutumnData = _.get(this.msg, 'metaData.midAutumn');
        const hasCombination =  midAutumnData && midAutumnData.combinationId && !_.isEmpty(midAutumnData.combinationItems);
        return hasCombination;
    }

    is1993XmasDice() {
        //only check if has combinations
        const xmas1993DiceData = _.get(this.msg, 'metaData.xmasEvent23');
        const hasWon =  xmas1993DiceData && (xmas1993DiceData.wonItemId || xmas1993DiceData['wAmt'] > 0);
        return hasWon;
    }

    isEuro21() {
      const winInfo = _.get(this, 'msg.winInfo', []);

      const result = winInfo.reduce((isEuro21, winData) => {
        const euro21Reward = (winData.itemRewards || []).find((data) => (data.id === 'euro21' && data.amount > 0));
        isEuro21 = euro21Reward? true : false
        return isEuro21;
      }, false);

      return result;
    }

    isCorona() {
      const winInfo = _.get(this, 'msg.winInfo', []);

      const result = winInfo.reduce((isCorona, winData) => {
        const itemsReward = (winData.itemRewards || []).find((data) => (data.id === 'corona' && data.amount > 0));
        isCorona = itemsReward? true : false
        return isCorona;
      }, false);

      return result;
    }

    isLanNgu() {
      return _.get(this.msg, 'metaData.isUnicorn', false);
    }

    isEvent1990WorldCup() {
      return _.get(this.msg, 'metaData.isEvent1990WorldCup', false);
    }
  
    isEvent1990NewYear() {
      return _.get(this.msg, 'metaData.is1990NewYear', false);
    }

    setValid(isValid) {
      this._isValid = isValid;
    }

    isValid() {
        const isWinEuro21 = !!_.get(this, 'rawMsg.message.logInfo.result.eventEuro21Info.goldReward', 0);
        const isWinMidAutumn = !!_.get(this, 'msg.metaData.midAutumn.amount',0) > 0 || !!_.get(this, 'msg.metaData.midAutumn.wonItemId');
        const is1993WinXmasDice = !!_.get(this, 'msg.metaData.xmasEvent23.amount',0) > 0 || !!_.get(this, 'msg.metaData.xmasEvent23.wonItemId');
        return this._isValid && ((this.msg.sessionType === FishResultModel.FISH_SESSION_TYPE.DRAGON && this.msg.isFinishedDragon) || this.msg.sessionType !== FishResultModel.FISH_SESSION_TYPE.DRAGON || isWinEuro21 || isWinMidAutumn || is1993WinXmasDice);
    }

    isMidAutumnLantern22() {
      return this.msg && this.msg.lanternTrungThuEvent && !_.isEmpty(this.msg.lanternTrungThuEvent);
    }

    static buildItermRewardMidtumnLarntern22(isMidAutumnLantern22, midAutumnLantern22) {
        const itemRewards = [];
        // event 1998: Long den Trung thu 2022
        if (isMidAutumnLantern22) {
          const itemTypeFire = midAutumnLantern22.type || 'trung-thu-lantern-fire'
          // collect bullet fire for lantern
          if (midAutumnLantern22.type) {
            itemRewards.push({
              id: midAutumnLantern22.id || itemTypeFire,
              type: itemTypeFire,
              unitAmount: midAutumnLantern22.unitAmount || 0,
              amount: midAutumnLantern22.amount || 0,
              count: midAutumnLantern22.count || 1,
              bulletMultiple: midAutumnLantern22.totalFireLantern || 0,
            });
          }
          // collect item from lantern (normal + bonus)
          if (midAutumnLantern22.rewards && midAutumnLantern22.rewards.listItem) {
            midAutumnLantern22.rewards.listItem.forEach(itemRewardEvent => {
              let itemType = 'lantern-reward';
              let unitAmount =  itemRewardEvent.payout || 0;
              let amount = itemRewardEvent.payout || 0;
              if (ITEM_BONUS_LANTERN_MID_AUTUMN_22_SPIN_1998.includes(itemRewardEvent.itemKind)) {
                itemType = 'lantern-reward-bonus';
                if (itemRewardEvent.itemKind == 2) {
                  unitAmount = 0;
                  amount = 0;
                }
              }
              itemRewards.push({
                id: `lantern-reward-${midAutumnLantern22.lv}-${itemRewardEvent.itemKind}`,
                type: itemType,
                unitAmount: unitAmount,
                amount: amount,
                count: itemRewardEvent.count || 1,
              });
            })
          }
        }
        return itemRewards;
    }

    static buildActualBetInfo(gameresult, type) {
        const fishId = _.get(gameresult, 'logInfo.result.fishKind');
        const actualBetInfo = _.get(gameresult, 'logInfo.result.actualBetInfo', {});
        return {
            betId: actualBetInfo.betId,
            type,
            unitAmount: actualBetInfo.betAmt || 0,
            amount: actualBetInfo.betAmt || 0,
            fishId,
            fishCount: 1,
        }
    }

    static getV1fields(gameresult) {
      const formatVersion = [gameresult.ver || 0, FishResultModel.FORMAT_VERSION].join('-');
      const betInfo = [];
      const winInfo = [];
      let meta;
      let metaData = {};
      let eventInfoES;
      const logResult = _.get(gameresult, 'logInfo.result', {});
    
      // command
      if(gameresult.requestType === 'Command') {
        const betId = _.get(gameresult, 'logInfo.result.betId');
        const type = FISH_SESSION_TYPE.BULLET;
        const fishId = _.get(gameresult, 'logInfo.result.fishKind');

        const winAmountByBet = _.get(gameresult, 'logInfo.result.winAmount', 0);

        //check for fish Leader
        const isLeaderFish = LEADER_FISH_IDS.includes(fishId);
        const fishes = _.get(gameresult, 'logInfo.result.fishes', [])

        // corona
        const eventInfo = _.get(gameresult, 'logInfo.result.eventItem', {});
        const eventCoronaInfo = eventInfo.type === 'corona'? eventInfo : null;
        if(eventCoronaInfo) {
          metaData['corona'] = eventInfo;
        }
        
        betInfo.push({
          betId,
          type,
          unitAmount: _.get(gameresult, 'logInfo.result.betAmt'),
          amount: _.get(gameresult, 'logInfo.result.betAmt'),
          fishId,
          fishCount: 1,
        })
        
        // euro21
        const eventEuro21Info = _.get(gameresult, 'logInfo.result.eventEuro21Info');
        if(eventEuro21Info) {
          metaData['euro21'] = {
            type: eventEuro21Info.itemId,
            amount: eventEuro21Info.goldReward,
            betAmount: _.get(gameresult, 'logInfo.result.betAmt'),
            betId: _.get(gameresult, 'logInfo.result.betId'),
            currentItems: eventEuro21Info.listCurrentItem
          }
        }

        const miniBoss = _.get(gameresult, 'logInfo.result.miniBossInfo');
        if(miniBoss) {
          metaData['miniBoss'] = miniBoss;     
        }

        //mid-autumn
        const eventMidAutumnInfo = _.get(gameresult, 'logInfo.result.eventItem');
        const isMidAutumnEvent = eventMidAutumnInfo && eventMidAutumnInfo.type === EVENT_TYPE.MID_AUTUMN;
        if(isMidAutumnEvent) 
        {
          //metaData
          metaData['midAutumn'] = {
            // id: eventMidAutumnInfo.id,
            status: eventMidAutumnInfo.status,
            fishKind: eventMidAutumnInfo.fishKind,
            startTime: eventMidAutumnInfo.startTime,
            endTime: eventMidAutumnInfo.endTime,
            totalTime: eventMidAutumnInfo.totalTime,
            combinationId: eventMidAutumnInfo.combinationId,
            combinationItems: eventMidAutumnInfo.combinationItems,
            avgBetAmt: eventMidAutumnInfo.avgBetAmt,
            multiplier: eventMidAutumnInfo.multiplier,
            wonItemId: eventMidAutumnInfo.wonItemId,
            currentItems: eventMidAutumnInfo.itemIds,
            amount: eventMidAutumnInfo.wAmt,
            betAmt:  _.get(gameresult, 'logInfo.result.betAmt', 0),
          };     
        }

        //five-fruits
        const eventFiveFruits = _.get(gameresult, 'logInfo.result.eventItem');
        const isFiveFruitsEvent = eventFiveFruits && eventFiveFruits.id === EVENT_TYPE.FIVE_FRUITS;
        if(isFiveFruitsEvent) 
        {
          //metaData
          metaData['fiveFruits'] = {
            id: eventFiveFruits.id,
            type: eventFiveFruits.type,
            fishKind: eventFiveFruits.fishKind,
            wonItemIds: eventFiveFruits.wonItemIds,
            itemIds: eventFiveFruits.itemIds,
            startTime: eventFiveFruits.startTime,
            endTime: eventFiveFruits.endTime,
            totalTime: eventFiveFruits.totalTime,
            wAmt: eventFiveFruits.wAmt,
          };     
        }


        //xmas-21 -> XMAS DICE 23
        const xmasEvent23 =  this.getV1fieldsMetaBy1993XmasDice(gameresult);
        if (xmasEvent23) {
          metaData['xmasEvent23'] = xmasEvent23;
        }
        const eventXmasInfo = _.get(gameresult, 'logInfo.result.eventItem');
        const isXmasEvent = eventXmasInfo && eventXmasInfo.id === EVENT_TYPE.XMAS_1993_DICE_23;
        const isXmasEventWin = isXmasEvent && (eventXmasInfo.wonItemId || eventXmasInfo.type || eventXmasInfo['wAmt'] > 0);
        if(isXmasEvent)
        {
          if(eventXmasInfo.wonItemId || eventXmasInfo.type || eventXmasInfo['wAmt'] > 0){
            eventInfoES = {
              eventId: '1993-xmas-dice-23-event',
              eventType: FISH_EVENT_TYPE.XMAS,
            }
          }
        }

        // 1998: event dap nieu

        // collect hammer
        const eventCollectHammerInfo = _.get(gameresult, 'logInfo.result.eventItem', {}) || {};
        const isCollectHammerEvent = eventCollectHammerInfo && eventCollectHammerInfo.type === EVENT_TYPE.DAP_NIEU;
        if(isCollectHammerEvent)
        {
          //metaData
          metaData['dapNieuEvent'] = {
              // id: eventMidAutumnInfo.id,
              type: EVENT_TYPE.DAP_NIEU,
              status: eventCollectHammerInfo.status,
              fishKind: eventCollectHammerInfo.fishKind,
              startTime: eventCollectHammerInfo.startTime,
              endTime: eventCollectHammerInfo.endTime,
              totalTime: eventCollectHammerInfo.totalTime,
              currentItemCount: eventCollectHammerInfo.itemCount,
              numberOfPlays: eventCollectHammerInfo.numberOfPlays,
              isWinItem: eventCollectHammerInfo.isWinItem,
              isWinHammer: eventCollectHammerInfo.isWinHammer,
              isGoldHammer: eventCollectHammerInfo.isGoldHammer,
              wAmt: 0,
              betAmt:  _.get(gameresult, 'logInfo.result.betAmt', 0),
          };
          eventInfoES = {
            eventId: eventCollectHammerInfo.type,
            eventType: FISH_EVENT_TYPE.NEW_YEAR,
          }
        }
        // 1990: event dot phao
        // DotPhaoEvent -> collect phao
        const eventCollectFireCrackerInfo = _.get(gameresult, 'logInfo.result.eventItem', {}) || {};
        const isCollectFireCrackerEvent = eventCollectFireCrackerInfo 
                                && eventCollectFireCrackerInfo.id === EVENT_TYPE.DOT_PHAO;
        if(isCollectFireCrackerEvent) {
            // metaData
            metaData['dotphaoEvent'] = {
                type: EVENT_TYPE.DOT_PHAO,
                status: eventCollectFireCrackerInfo.status,
                fishKind: eventCollectFireCrackerInfo.fishKind,
                startTime: eventCollectFireCrackerInfo.startTime,
                endTime: eventCollectFireCrackerInfo.endTime,
                totalTime: eventCollectFireCrackerInfo.totalTime,
                wonItemId: eventCollectFireCrackerInfo.wonItemId,
                listItems: eventCollectFireCrackerInfo.listItems || [],
                itemInfo: eventCollectFireCrackerInfo.itemInfo
            }
        }

        // 1990: Lan Ngu
        const lanNguItems = _.get(gameresult, 'logInfo.result.items', []);
        const isLanNguWin = !_.isEmpty(lanNguItems) && gameresult.internal === '1990';

        // 1990: Lan Ngu no-event
        const infoOar = _.get(gameresult, 'logInfo.result.infoOar', []);
        const isLanNguNoEvent = infoOar.length > 0 && fishId === SPECIAL_FISH.UNICORN && gameresult.internal === '1990';
        const isLanNguBossDied = winAmountByBet > 0 && _.isEmpty(infoOar) && fishId === SPECIAL_FISH.UNICORN && gameresult.internal === '1990';

        // 1990: event Worldcup
        const worldcup1990Item = _.get(gameresult, 'logInfo.result.eventwc', {});
        const isWorldcup1990 = !_.isEmpty(worldcup1990Item) && gameresult.internal === '1990';

        // 1990: dot phao event new year 2023
        const newYear1990Item = _.get(gameresult, 'logInfo.result.eventNewYear', {});
        const isNewYear1990 = !_.isEmpty(newYear1990Item) && gameresult.internal === '1990';

        // 1993: goldenToad - thiemthu
        const goldenToadItems = _.get(gameresult, 'logInfo.result.items', []);
        const isGodlenToadWin = !_.isEmpty(goldenToadItems) && gameresult.internal === '1993';

        // 1998: event trung thu long den LANTERN_MID_AUTUMN_22_SPIN_1998
        const midAutumnLantern22 = _.get(gameresult, 'logInfo.result.lanternTrungThuEvent', {});
        const isMidAutumnLantern22 = !_.isEmpty(midAutumnLantern22);

        // BUILD Item/EventRewards
        if(
          winAmountByBet > 0 || 
          _.get(gameresult, 'logInfo.result.eventEuro21Info.itemId') ||
          miniBoss || 
          isMidAutumnEvent ||
          isXmasEventWin ||
          isFiveFruitsEvent ||
          isCollectHammerEvent ||
          isCollectFireCrackerEvent ||
          isGodlenToadWin ||
          isMidAutumnLantern22 ||
          isLanNguWin ||
          isLanNguNoEvent ||
          isWorldcup1990 ||
          isNewYear1990
        ) {
            let itemRewards = [];
            let totalWinEuro21 = 0;
            if(eventEuro21Info && eventEuro21Info.itemId) {
            totalWinEuro21 = eventEuro21Info.goldReward;
            itemRewards.push({
                id: 'euro21',
                type: eventEuro21Info.itemId,
                amount: eventEuro21Info.goldReward,
                count: 1,
            })
            }
            if(miniBoss) {
            itemRewards.push({
                id: 'miniboss',
                name: miniBoss.itemName,
                refItem: null,
                bulletMultiple: miniBoss.itemMultiple,
                type: miniBoss.itemId,
                unitAmount: _.get(gameresult, 'logInfo.result.betAmt'),
                amount: _.get(gameresult, 'logInfo.result.betAmt') * miniBoss.itemMultiple,
                count: 1
            });

            (miniBoss.bonusItems  || []).forEach((bonusItem) => {

                itemRewards.push({
                id: 'miniboss',
                name: bonusItem.name,
                refItem: miniBoss.itemId,
                bulletMultiple: bonusItem.multiple,
                type: bonusItem.id,
                unitAmount: _.get(gameresult, 'logInfo.result.betAmt'),
                amount: _.get(gameresult, 'logInfo.result.betAmt') * bonusItem.multiple,
                count: 1
                });
            });
            }
            let totalCoronaRewardAmount = 0;
            if(eventCoronaInfo) {
            itemRewards.push({
                id: 'corona',
                // name: ,
                // refItem: ,
                // bulletMultiple: ,
                type: eventCoronaInfo.itemId,
                unitAmount: eventCoronaInfo.reward,
                amount: eventCoronaInfo.wAmt,
                count: 1,
            });
            totalCoronaRewardAmount = eventCoronaInfo.wAmt;
            }

            //Mid autumn itemsReward
            let totalMidAutumnRewardAmount = 0;
            const wonItemId = _.get(eventMidAutumnInfo, 'wonItemId');
            const combinationId= _.get(eventMidAutumnInfo, 'combinationId');
            const combinationItems = _.get(eventMidAutumnInfo, 'combinationItems',[]);
            if(isMidAutumnEvent && wonItemId) {
            //check has combination
            if(!_.isEmpty(combinationItems)) {
                itemRewards.push({
                id: EVENT_TYPE.MID_AUTUMN_COMBINATION,
                type: `${combinationId}_${combinationItems.join('')}`,
                unitAmount: eventMidAutumnInfo.reward,
                amount: eventMidAutumnInfo.wAmt,
                count: 1,
                });
            }

            //item
            itemRewards.push({
                id: EVENT_TYPE.MID_AUTUMN_ITEM,
                type: wonItemId,
                unitAmount: 0,
                amount: 0,
                count: 1,
            });
            totalMidAutumnRewardAmount = eventMidAutumnInfo.wAmt;
            }

            let totalFiveFruitsRewardAmount = 0
            if(isFiveFruitsEvent && !_.isEmpty(eventFiveFruits.wonItemIds)) { 
            const unitAmount = eventFiveFruits.wAmt || 0;
            const count = 1;
            itemRewards.push({
                id: EVENT_TYPE.FIVE_FRUITS + '-' + (eventFiveFruits.type || 'single'),
                type: eventFiveFruits.wonItemIds[0],
                unitAmount,
                amount: unitAmount * count,
                count,
            });
            totalFiveFruitsRewardAmount = eventFiveFruits.wAmt || 0
            }

            //Xmas21 itemsReward
            let totalXmas21RewardAmount = 0;
            const wonItemIdXmas = _.get(eventXmasInfo, 'wonItemId');
            const dicePointXmas = _.get(eventXmasInfo, 'type');
            const wAmt = wonItemIdXmas && _.get(eventXmasInfo, 'wAmt', 0);
            if(isXmasEvent) {
                if(wonItemIdXmas || wAmt > 0) {
                    //item
                    itemRewards.push({
                        id: eventXmasInfo.id,
                        type: wonItemIdXmas,
                        unitAmount: eventXmasInfo.reward,
                        amount: eventXmasInfo.wAmt,
                        count: 1,
                    });
                }
                if(dicePointXmas) {
                    //dice
                    itemRewards.push({
                        id: eventXmasInfo.id + '-dice-point',
                        type: dicePointXmas,
                        unitAmount: 0,
                        amount: 0,
                        count: 1,
                    })
                }
                totalXmas21RewardAmount = eventXmasInfo.wAmt || 0;

            }

            // Dapnieu Event -> collect hammer
            if(isCollectHammerEvent) {
                const roomType = eventCollectHammerInfo.isGoldHammer ? 'vip' : 'normal';
                const itemRewardsEvent = (typeItem) => ({
                    id: `${EVENT_TYPE.DAP_NIEU}-collect-hammer`,
                    type: `${typeItem}-${roomType}`,
                    unitAmount: 0,
                    amount: 0,
                    count: 1,
                });

                // default push winitem if has collect hammer event
                itemRewards.push(itemRewardsEvent(TYPE_DAP_NIEU_EVENT.ITEM));
                // If win hammer
                if(eventCollectHammerInfo.isWinHammer) 
                    itemRewards.push(itemRewardsEvent(TYPE_DAP_NIEU_EVENT.HAMMER));
            }

            // Dotphao Event -> Collect phao
            if(isCollectFireCrackerEvent && eventCollectFireCrackerInfo['wonItemId']) {
                //item
                itemRewards.push({
                    id: `${EVENT_TYPE.DOT_PHAO}-collect-phao`,
                    type: eventCollectFireCrackerInfo['wonItemId'],
                    unitAmount: 0,
                    amount: 0,
                    count: 1,
                });
            }

            // goldenToad Win
            let totalGoldenToadWinAmount = 0;
            if(isGodlenToadWin) {
                goldenToadItems.forEach(item => {
                    //kill toad critical-jackpot-bonusBullet
                    if(item.iskill) {
                        const bulletBonus = item.bulletBonus || {};
                        itemRewards.push(
                            // - bonusBullet
                            {
                                id: 'golden-toad-extra-bullet',
                                type: bulletBonus.amount || 0,
                                bulletMultiple: bulletBonus.multiple || 0,
                                unitAmount: 0,
                                amount: 0,
                                count: 1,
                            }
                        );
                    }

                    // other itrms
                    itemRewards.push({
                      id: `golden-toad-item`,
                      type: item.type,
                      bulletMultiple: item.imul || 0,
                      unitAmount: item.unitAmount || 0,
                      amount: item.amount || 0,
                      count: 1,
                    });

                    totalGoldenToadWinAmount = addNumberWithDecimal(totalGoldenToadWinAmount, item.amount);
                })
                
            }
            
            // event 1998: Long den Trung Thu 2022.
            let totalMidAutumnReward22Amount1998 = 0;
            if (isMidAutumnLantern22) {
              const itemRewardAutumnLartern22 = this.buildItermRewardMidtumnLarntern22(isMidAutumnLantern22, midAutumnLantern22);
              itemRewards = itemRewards.concat(itemRewardAutumnLartern22);
              totalMidAutumnReward22Amount1998 = _.isEmpty(itemRewards) ? 0 : _.sumBy(itemRewards, 'amount');
            }
           

            // Lan Ngu
            if(isLanNguWin){
              lanNguItems.forEach(item => {
                itemRewards.push({
                  id: item.id,
                  type: item.type,
                  unitAmount: item.unitAmount || 0,
                  amount: item.amount || 0,
                  count: item.count || 1,
                  bulletMultiple: item.totalBullet || 0,
                });
              })
            }

            // Lan Ngu no-event
            if(isLanNguNoEvent){
              const oarList = infoOar.map(item => ({
                id: item.id,
                type: item.id,
                unitAmount: item.coin || 0,
                amount: item.coin || 0,
                count: 1,
                bulletMultiple: 0,
              }))
              itemRewards.push(...oarList);
            }
            if(isLanNguBossDied){
              metaData = {
                isUnicorn: true,
                winAmount: winAmountByBet,
                id: LANNGU_ID_NO_EVENT
              }
            }

            // 1990 event worldcup
            if(isWorldcup1990){
              itemRewards.push({
                id: worldcup1990Item.skillID,
                type: MAPPING_BALL_ID[worldcup1990Item.skillID] || worldcup1990Item.skillID,
                unitAmount: 0,
                amount: 0,
                count: worldcup1990Item.count || 1,
                bulletMultiple: 0,
              });
            }

            // 1990 dot phao event new year 2023
            if(isNewYear1990){
              const idPhao = newYear1990Item.id;
              const typePhao = newYear1990Item.type;
              itemRewards.push({
                id: idPhao,
                type: typePhao || idPhao,
                unitAmount: 0,
                amount: 0,
                count: newYear1990Item.count || 1,
                bulletMultiple: newYear1990Item.total || 1,
              });
              meta = {
                subType1: EVENT_NEW_YEAR_1990_ID,
                subType2: typePhao || idPhao,
              }
            }

            // 1998 mid autumn 22 lantern
            if (isMidAutumnLantern22) {
              meta = {
                subType1: FISH_1998_EVENT.MID_AUTUMN.LANTERN.EVENT_ID_24,
              }
            }
          
            const totalRewardAmount = _.isEmpty(itemRewards) ? 0 : _.sumBy(itemRewards, 'amount');
            const totalEventWin = totalWinEuro21 + 
                                totalCoronaRewardAmount + 
                                totalMidAutumnRewardAmount + 
                                totalXmas21RewardAmount + 
                                totalFiveFruitsRewardAmount +
                                totalMidAutumnReward22Amount1998 +
                                totalGoldenToadWinAmount;
                                
            winInfo.push({
                    betId,
                    type,
                    fishId,
                    fishStatus: _.get(gameresult, 'logInfo.result.status').toLowerCase(),
                    unitAmount: winAmountByBet,
                    amount: winAmountByBet,
                    // totalAmount: winAmountByBet + totalRewardAmount,
                    // winAmountByBet is include miniboss gold reward 
                    totalAmount: addNumberWithDecimal(winAmountByBet, totalEventWin),
                    fishCount: isGodlenToadWin ? 0 : 1,
                    itemRewards,
                    totalRewardAmount,
                    payout: _.get(gameresult, 'logInfo.result.payout') || 0,
              })
          }
          // leader fish - fishes winInfo
          if(isLeaderFish && !_.isEmpty(fishes)) {
              fishes.forEach((fish) => {
                  winInfo.push({
                      betId,
                      type: 'leader-fish',
                      fishId: fish.fishKind,
                      fishStatus: _.get(gameresult, 'logInfo.result.status').toLowerCase(),
                      unitAmount: fish.winAmount || 0,
                      amount: fish.winAmount || 0,
                      // totalAmount: winAmountByBet + totalRewardAmount,
                      // winAmountByBet is include miniboss gold reward 
                      totalAmount: fish.winAmount || 0,
                      fishCount: 1,
                  })
              });
          }
      }

      // skill
      if(SKILL_LOG_TYPES.includes(gameresult.requestType)) {
        const itemRewards = [];
        const betId = _.get(gameresult, 'logInfo.result.skillBetId');
        let type = _.get(gameresult, 'logInfo.result.skillEffect') === 'Lazer'? FISH_SESSION_TYPE.LAZER : FISH_SESSION_TYPE.BOOM;
        let fishIdByType = type === FISH_SESSION_TYPE.LAZER? SPECIAL_FISH.LAZER : SPECIAL_FISH.BOOM;
        if(gameresult.requestType === 'GoldenToadSkill') {
            fishIdByType = type === FISH_SESSION_TYPE.LAZER? SPECIAL_BET.GOLDEN_TOAD_LAZER : SPECIAL_BET.GOLDEN_TOAD_BOOM;
            // goldenToad Bullet
            type = _.get(gameresult, 'logInfo.result.skillEffect') === 'Lazer'? FISH_SESSION_TYPE.GOLDEN_TOAD_LAZER : FISH_SESSION_TYPE.GOLDEN_TOAD_BOOM;
            metaData = {
                goldenToadInfo : gameresult.logInfo.result.goldenToadInfo
            };
        }

        if(gameresult.requestType === EVENT_TYPE.LANTERN_MID_AUTUMN_22_SKILL_1998) {
          fishIdByType = SPECIAL_BET.LANTERN_MID_AUTUMN_22_SKILL_1998_LAZER;
          metaData = {
            midAutumnLantern22  : {
              eventId: gameresult.logInfo.result.eventId,
              lanternId: gameresult.logInfo.result.lanternId,
            }
          };
        }

        const listFishes = _.get(gameresult, "logInfo.result.fishes", []);
        const groupedByFish = _.groupBy(listFishes, fish => `${fish.fishKind}-${fish.payout}`);
        const groupKeys = Object.keys(groupedByFish);
        const skillBetAmount = _.get(gameresult, 'logInfo.result.skillBetAmount');

        groupKeys.forEach((key) => {
          const fishId = key.split('-')[0];
          const data = groupedByFish[key];
          betInfo.push({
            betId: betId,
            type: type,
            unitAmount: skillBetAmount,
            amount: 0,
            fishId,
            fishCount: data.length
          });
          
          const fishDied = data.filter( (aFish) => { // fish died (winAmount > 0)
            return aFish.winAmount > 0;
          });

          const amount = _.sumBy(fishDied, 'winAmount');
          if (amount) {
            const itemWin = {
                betId,
                type,
                fishId,
                fishStatus: 'win',
                unitAmount: fishDied[0].payout * skillBetAmount,
                payout: fishDied[0].payout,
                amount: amount,
                totalAmount: amount,
                count: 1,
                fishCount: fishDied.length
            };
            if(gameresult.requestType === 'GoldenToadSkill') {
                const goldenToadBulletInfo =  _.get(gameresult, 'logInfo.result.goldenToadInfo', {});
                itemWin['multiple'] =  goldenToadBulletInfo.mulg || 1;
            }

            if(fishId == SPECIAL_FISH.UNICORN && fishDied[0].infoOar && fishDied[0].infoOar.length > 0){
              fishDied[0].infoOar.forEach(item => {
                itemRewards.push({
                  id: item.id,
                  type: item.id,
                  unitAmount: item.coin || 0,
                  amount: item.coin || 0,
                  count: 1,
                  bulletMultiple: 0,
                });
              });
              itemWin['itemRewards'] = itemRewards;
            }
            if(fishId == SPECIAL_FISH.UNICORN && _.isEmpty(fishDied[0].infoOar)){
              metaData = {
                isUnicorn: true,
                winAmount: amount,
                id: LANNGU_ID_NO_EVENT
              }
            }
            winInfo.push(itemWin);
          }
        })

        /** 
         * FINNALWIN_INFO_RECORD_SPECIAL_FISH
         * Add final log for special fish
         * apply for service 1990, 1998, 1997, 1999
         * TODO: analyze and implement more in here
         * */
        if (gameresult.internal === '1990' || gameresult.internal === '1998' || gameresult.internal === '1997' || gameresult.internal === '1999') {
          const specialFishWinAmount = _.sumBy(winInfo, 'amount');
          winInfo.push({
            betId,
            type: 'bullet',
            fishId: fishIdByType,
            fishStatus: 'win',
            unitAmount: specialFishWinAmount, // multiple amount of fish
            amount: specialFishWinAmount,
            totalAmount: specialFishWinAmount,
            count: 1, // have existing a log for normal command kill boom/lazer 
            fishCount: 1 // have existing a log for normal command kill boom/lazer
          })
        }
      }

      // skill Lan Ngu
      if(gameresult.requestType === LANNGU_SKILL_SESSION_TYPE){
        const betId = _.get(gameresult, 'logInfo.result.skillBetId', 0);
        const skillBetAmount = _.get(gameresult, 'logInfo.result.skillBetAmount', 0);
        const skillEffect = _.get(gameresult, 'logInfo.result.skillEffect', '').toLowerCase();
        const skillType = LANNGU_BULLET_FEE[skillEffect] && skillBetAmount > 0 ? LANNGU_BULLET_FEE[skillEffect] : skillEffect;
        const fishes = _.get(gameresult, 'logInfo.result.fishes', []);
        const fishDied = fishes.filter( (aFish) => { // fish died (winAmount > 0)
          return aFish.winAmount > 0;
        })

        if(fishes.length > 0){
          fishes.forEach((fish) => {
            betInfo.push({
              betId: betId,
              type: skillType,
              // unitAmount: skillBetAmount,
              unitAmount: fish.betAmount,
              amount: fish.betAmount,
              fishId: fish.fishKind,
              fishCount: 1
            })
          })
        }

        if(fishDied.length){
          fishDied.forEach((fish) => {
            const itemRewards = (fish.items || []).map(item=>{
              return {
                id: item.id,
                type: item.type,
                unitAmount: item.unitAmount || 0,
                amount: item.amount || 0,
                count: item.count || 1,
                bulletMultiple: item.totalBullet || 0,
                payout: _.get(gameresult, 'logInfo.result.payout', 0),
              }
            });
            const itemWin = {
              betId,
              type: skillType,
              fishId: fish.fishKind,
              fishStatus: 'win',
              unitAmount: fish.winAmount,
              amount: fish.winAmount,
              totalAmount: fish.winAmount,
              count: 1,
              fishCount: 1,
              itemRewards: itemRewards,
            };
            winInfo.push(itemWin);
            // check boss Lan Ngu (46) die
            if(fish.fishKind === SPECIAL_FISH.UNICORN){
              const lannguBoss = itemRewards.find((item) => item.id === LANNGU_LUCKY_MONEY_ID && item.amount > 0)
              if(lannguBoss){
                metaData = {
                  isUnicorn: true,
                  winAmount: lannguBoss.amount
                }
              }
            }
          });
        }
      }
      if(gameresult.requestType === LANNGU_BULLET_SESSION_TYPE){
        const itemRewards = [];
        const lanNguItems = _.get(gameresult, 'logInfo.result.items', []);
        const betId = _.get(gameresult, 'logInfo.result.betId');
        const type = FISH_SESSION_TYPE.LAN_NGU_BULLET;
        const fishId = _.get(gameresult, 'logInfo.result.fishKind');
        const winAmountByBet = _.get(gameresult, 'logInfo.result.winAmount', 0);

        betInfo.push({
          betId,
          type,
          unitAmount: _.get(gameresult, 'logInfo.result.betAmt', 0),
          amount: _.get(gameresult, 'logInfo.result.betAmt', 0),
          fishId,
          fishCount: 1,
        })

        lanNguItems.forEach(item => {
          itemRewards.push({
            id: item.id,
            type: item.type,
            unitAmount: item.unitAmount || 0,
            amount: item.amount || 0,
            count: item.count || 1,
            bulletMultiple: item.totalBullet || 0,
          });
        })
        if(winAmountByBet > 0){
          const totalRewardAmount = _.isEmpty(itemRewards) ? 0 : _.sumBy(itemRewards, 'amount');
          winInfo.push({
            betId,
            type,
            fishId,
            fishStatus: _.get(gameresult, 'logInfo.result.status').toLowerCase(),
            unitAmount: winAmountByBet,
            amount: winAmountByBet,
            totalAmount: winAmountByBet,
            fishCount: 1,
            itemRewards,
            totalRewardAmount,
            payout: _.get(gameresult, 'logInfo.result.payout', 1),
          });
          // check boss Lan Ngu (46) die
          const isKillBoss = itemRewards.some((item) => item.id === LANNGU_LUCKY_MONEY_ID && item.amount > 0)
          if(fishId === SPECIAL_FISH.UNICORN && isKillBoss){
            metaData = {
              isUnicorn: true,
              winAmount: winAmountByBet
            }
          }
        }
      }

      // 1990 skill event worldcup
      if(gameresult.requestType === EVENT_WORLDCUP_1990_REQUEST_TYPE){
        const betId = _.get(gameresult, 'logInfo.result.skillBetId', 0);
        const skillEffect = _.get(gameresult, 'logInfo.result.skillEffect', '').toLowerCase();
        const fishes = _.get(gameresult, 'logInfo.result.fishes', []);
        const fishDied = fishes.filter( (aFish) => { // fish died (winAmount > 0)
          return aFish.winAmount > 0;
        });

        if(fishes.length > 0){
          fishes.forEach((fish) => {
            betInfo.push({
              betId: betId,
              type: skillEffect,
              unitAmount: fish.betAmount,
              amount: fish.betAmount,
              fishId: fish.fishKind,
              fishCount: 1
            })
          })
        }

        if(fishDied.length){
          fishDied.forEach((fish) => {
            const itemWin = {
              betId,
              type: skillEffect,
              fishId: fish.fishKind,
              fishStatus: 'win',
              unitAmount: fish.winAmount,
              amount: fish.winAmount,
              totalAmount: fish.winAmount,
              count: 1,
              fishCount: 1,
              itemRewards: [],
            };
            winInfo.push(itemWin);
          });
        }

        const ballGold = _.get(gameresult, 'ballGold', 0);
        const ballCount = _.get(gameresult, 'ballCount', 0);
        metaData = {
          isEvent1990WorldCup: true,
          winAmount: _.sumBy(fishDied, 'winAmount'),
          id: EVENT_WORLDCUP_1990_ID,
          skillId: betId,
          skillEffect,
          ballGold,
          ballCount,
        }
      }

      // 1990 dot phao event new year 2023
      if(gameresult.requestType === EVENT_NEW_YEAR_1990_REQUEST_TYPE){
        const betId = _.get(gameresult, 'logInfo.result.skillBetId', 0);
        const skillEffect = _.get(gameresult, 'logInfo.result.skillEffect', '').toLowerCase();
        const type = EVENT_NEW_YEAR_1990_SKILL_DRILL.includes(skillEffect) ? FISH_SESSION_TYPE.DRILL : FISH_SESSION_TYPE.BOOM;
        const fishes = _.get(gameresult, 'logInfo.result.fishes', []);
        const fishDied = fishes.filter( (aFish) => { // fish died (winAmount > 0)
          return aFish.winAmount > 0;
        });

        if(fishes.length > 0){
          fishes.forEach((fish) => {
            betInfo.push({
              betId: betId,
              type,
              unitAmount: fish.betAmount || 0,
              amount: fish.betAmount || 0,
              fishId: fish.fishKind,
              fishCount: 1
            })
          })
        }

        if(fishDied.length){
          fishDied.forEach((fish) => {
            const itemWin = {
              betId,
              type,
              fishId: fish.fishKind,
              fishStatus: 'win',
              unitAmount: fish.winAmount,
              amount: fish.winAmount,
              totalAmount: fish.winAmount,
              count: 1,
              fishCount: 1,
              itemRewards: [],
            };
            winInfo.push(itemWin);
          });
        }
        metaData = {
          is1990NewYear: true,
          id: EVENT_NEW_YEAR_1990_ID,
          type: skillEffect,
          winAmount: _.sumBy(fishDied, 'winAmount'),
        }
        meta = {
          subType1: EVENT_NEW_YEAR_1990_ID,
          subType2: skillEffect,
        }
      }
      // expire phao
      if(gameresult.requestType === EVENT_NEW_YEAR_1990_EXPIRED_REQUEST_TYPE){
        const listPhao = _.get(gameresult, 'logInfo.result.listPhao', []);

        if(listPhao.length){
          listPhao.forEach((phao) => {
            const itemRewards = (phao.items || []).map(item => ({
              id: item.id,
              type: item.type || item.id,
              unitAmount: 0,
              amount: item.amount || 0,
              count: item.total || 1,
              bulletMultiple: 1,
            }))
            const itemWin = {
              betId: 0,
              type: FishResultModel.FISH_TABLE_TYPE_MAPPING[phao.gameServerKind] || 'unknown', // room type
              fishId: 0,
              fishStatus: 'win',
              unitAmount: 0,
              amount: phao.amount || 0,
              totalAmount: phao.amount || 0,
              count: 0,
              fishCount: 0,
              itemRewards,
            };
            winInfo.push(itemWin);
          });

          metaData = {
            is1990NewYear: true,
            id: EVENT_NEW_YEAR_1990_ID,
            type: EVENT_NEW_YEAR_1990_EXPIRED_REQUEST_TYPE,
            listPhao,
          }
          meta = {
            subType1: EVENT_NEW_YEAR_1990_ID,
            subType2: EVENT_NEW_YEAR_1990_EXPIRED_REQUEST_TYPE,
          }
        }
      }

      // dragon
      if(gameresult.requestType === 'DragonBallInfo') {
        winInfo.push({
          betId: 0,
          subTypes: undefined,
          type: FISH_SESSION_TYPE.BULLET,
          fishId: FishResultModel.SPECIAL_FISH.DRAGON,
          fishStatus: _.isEmpty(logResult.jackpotInfo)? 'lose' : 'win',
          unitAmount: 0,
          amount: 0,
          totalAmount: logResult.totalGoldWin,
          totalRewardAmount: logResult.totalGoldWin,
          itemRewards: [{
            id: 'dragon-ball',
            type: logResult.ballKindWin,
            count: 1
          }],
          jackpotRewards: (logResult.jackpotInfo || []).map((jackpotInfo) => {
            return { 
              id: jackpotInfo.jackpotId,
              winAmount: jackpotInfo.jackpotAmount,
              amount: jackpotInfo.jackpotAmount,
              winTime: jackpotInfo.winTime,
            }
          }),
          fishCount: 1,
        })
      }

      // Golden Toad Jackpot
      if (gameresult.requestType === 'GoldenToadInfo') {
        winInfo.push({
          betId: 0,
          subTypes: undefined,
          type: FISH_SESSION_TYPE.BULLET,
          fishId: FishResultModel.SPECIAL_FISH.GOLDEN_TOAD,
          fishStatus: _.isEmpty(logResult.jackpotInfo)? 'lose' : 'win',
          unitAmount: 0,
          amount: 0,
          totalAmount: logResult.totalGoldWin,
          totalRewardAmount: logResult.totalGoldWin,
          jackpotRewards: (logResult.jackpotInfo || []).map((jackpotInfo) => {
            return { 
              id: jackpotInfo.jackpotId,
              winAmount: jackpotInfo.jackpotAmount,
              amount: jackpotInfo.jackpotAmount,
              winTime: jackpotInfo.winTime,
            }
          }),
          fishCount: 1,
        })
      }

      // GoldenToad Bullet Bonus
      if (gameresult.requestType === 'GoldenToadBullet') { 
        const winAmountByBet = _.get(gameresult, 'logInfo.result.winAmount', 0);
        const betId = _.get(gameresult, 'logInfo.result.betId');
        const type = FISH_SESSION_TYPE.GOLDEN_TOAD_BULLET;
        const fishId = _.get(gameresult, 'logInfo.result.fishKind');

        //check for fish Leader
        const isLeaderFish = LEADER_FISH_IDS.includes(fishId);
        const fishes = _.get(gameresult, 'logInfo.result.fishes', [])
        
        // goldenToad Bullet
        const goldenToadBulletInfo =  _.get(gameresult, 'logInfo.result.goldenToadInfo', {});
        const actualBetInfo = _.get(gameresult, 'logInfo.result.actualBetInfo', {});
        const payout = _.get(gameresult, 'logInfo.result.payout', 1)
        metaData = {
          goldenToadInfo : gameresult.logInfo.result.goldenToadInfo
        };

        if(winAmountByBet > 0) {
            winInfo.push({
                betId,
                type,
                fishId,
                fishStatus: _.get(gameresult, 'logInfo.result.status').toLowerCase(),
                unitAmount: payout * (actualBetInfo.betAmt || 0),
                amount: winAmountByBet,
                totalAmount: winAmountByBet,
                fishCount: 1,
                payout,
                multiple: goldenToadBulletInfo.mulg || 1,
            });
        }


        // leader fish - fishes winInfo
        if(isLeaderFish && !_.isEmpty(fishes)) {
            fishes.forEach((fish) => {
                winInfo.push({
                    betId,
                    type: 'leader-fish',
                    fishId: fish.fishKind,
                    fishStatus: _.get(gameresult, 'logInfo.result.status').toLowerCase(),
                    unitAmount: _.get(fish, 'payout', 1) * _.get(actualBetInfo, 'betAmt', 0),
                    amount: fish.winAmount || 0,
                    // totalAmount: winAmountByBet + totalRewardAmount,
                    // winAmountByBet is include miniboss gold reward 
                    totalAmount: fish.winAmount || 0,
                    fishCount: 1,
                    payout: _.get(fish.payout, 1),
                    multiple: goldenToadBulletInfo.mulg || 1,
                })
            });
        }
      }

      // update actual bet info
      if(GOLDEN_TOAD_BONUS_LOG_TYPE.includes(gameresult.requestType)) {
        betInfo.push(this.buildActualBetInfo(gameresult, 'golden-toad-bullet'));
      }

      // update actual bet info lanterns (skill lazer bonus)
      if(LANTERN_SKILL_LAZER_EXPIRE.includes(gameresult.requestType)) {
        betInfo.push(this.buildActualBetInfo(gameresult, 'lantern-trungthu-skill-lazer'));
        metaData = {
          ...metaData, midAutumnLantern22: {
            eventId: gameresult.logInfo.result.eventId,
            lanternId: gameresult.logInfo.result.lanternId,
          }
        };
      }
      //xmas-21 -> XMAS DICE 23
      const xmasEvent23 =  this.getV1fieldsMetaBy1993XmasDice(gameresult);
      if (xmasEvent23) {
        metaData['xmasEvent23'] = xmasEvent23;
      }
      const promotion = {};
      const messagePromotion = gameresult.logInfo && gameresult.logInfo.result &&
        gameresult.logInfo.result && gameresult.logInfo.result.promotion;
      // promotion info
      if (messagePromotion && !_.isEmpty(messagePromotion)) {
          promotion.code = messagePromotion.promotionCode;
          promotion.remain = messagePromotion.remain;
          promotion.total = messagePromotion.total;
      }
      return {
        formatVersion,
        betInfo,
        winInfo,
        meta,
        metaData,
        eventInfoES,
        promotion
      }
    }

    static getV1fieldsMetaBy1993XmasDice(gameresult) {
      //xmas-21 -> XMAS DICE 23
      const eventXmasInfo = _.get(gameresult, 'logInfo.result.eventItem');
      const isXmasEvent = eventXmasInfo && eventXmasInfo.id === EVENT_TYPE.XMAS_1993_DICE_23;
      let xmasEvent23 = null;
      if(isXmasEvent)
      {
        xmasEvent23 = {
          // id: eventMidAutumnInfo.id,
          type: eventXmasInfo.type,
          status: eventXmasInfo.status,
          fishKind: eventXmasInfo.fishKind,
          startTime: eventXmasInfo.startTime,
          endTime: eventXmasInfo.endTime,
          extraItem: eventXmasInfo.extraItem,
          totalTime: eventXmasInfo.totalTime,
          numOfRoll: eventXmasInfo.numOfRoll,
          isWin: eventXmasInfo.isWin,
          node: eventXmasInfo.node,
          currentNode: eventXmasInfo.curNode,
          wonItemId: eventXmasInfo.wonItemId,
          wAmt: eventXmasInfo.wAmt,
          betAmt:  _.get(gameresult, 'logInfo.result.betAmt', 0),
        };
      }
      return xmasEvent23;
    }
}

FishResultModel.FISH_SESSION_TYPE = FISH_SESSION_TYPE;
FishResultModel.FISH_TABLE_TYPE_MAPPING = FISH_TABLE_TYPE_MAPPING;
FishResultModel.SPECIAL_FISH = SPECIAL_FISH;
FishResultModel.SPECIAL_BET = SPECIAL_BET;
FishResultModel.FORMAT_VERSION = 0;
FishResultModel.EVENT_TYPE = EVENT_TYPE;

module.exports = FishResultModel