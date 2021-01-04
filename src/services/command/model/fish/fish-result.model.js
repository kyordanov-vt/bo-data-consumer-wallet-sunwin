const _ = require('lodash');
const userService = require('../../../user-service');
const config = require('../../../../config');

const logger = require('../../../../lib/logger');
const telegram = require('../../../../lib/telegram');

const FISH_SESSION_TYPE = {
    LAZER   : 'lazer',
    BOOM    : 'boom',
    DRAGON  : 'dragon',
    BULLET  : 'bullet'
};

const FISH_TABLE_TYPE_MAPPING = {
  1: 'normal',
  3: 'vip',
};

const SPECIAL_FISH = {
  LAZER   : 27,
  BOOM    : 43,
  DRAGON  : 32,
  GODZILLA: 45
};

const GODZILLA_TYPE_WIN = {
  CRYSTAL: "Crystal",
  PLASMA: "Plasma",
  JACKPOT: "Jackpot",
}

class FishResultModel {
    constructor(data) {
        Object.assign(this, data);
        this._isValid = true;
    }

    static async build(gameresult, rawMsg) {
        try {
          if (gameresult.category !== 'fish') { //ignore category is not fish
            return new FishResultModel({ msg: { isSkipped: true } });
          }
          gameresult = gameresult || {};
          gameresult.logInfo = gameresult.logInfo || {};
          gameresult.logInfo.result = gameresult.logInfo.result || {};
          
          let serviceId = gameresult.internal || '';
          let externalServiceId = gameresult.service || '';
          if (serviceId == '1998' || externalServiceId == 'ktf_1998') { // special case for fish 2.
            // populate userInfo to game state => do nothing now.
            serviceId = '1998'; //Support prod fish 2. TODO: remove later.
          } else {
            await userService.populateBasicUser(gameresult);
          }
        
          let sessionStatus = 'unknown';
          let fishStatus = 'unknown';
          let tableType = FishResultModel.FISH_TABLE_TYPE_MAPPING[gameresult.logInfo.result.gameServerKind] || 'unknown';
          let jpWinAmount = 0;
          let jpWinIds = [];
          let betIds = [];
          let totalBullet = 0;
          let listKindBullet = null;
          let betIdsAggs = null;
          let fishIds = [];
          let winFishIds = [];
          let winFishDetails = [];
          let refFishId = null;
          let ticketId = gameresult.logInfo.result.ticketId2 || 'unknown';
          const sessionType = FishResultModel._getSessionType(gameresult);
        
          let betAmount = 0; 
          let winAmount = 0;
        
          let metaData = null;
          let totalDragonBall = null;
          let godzillaInfo = null
        
          /*
            betAmount : 
              DRAGON - > totalGoldUserFire
              BULLET -> betAmt
              LAZER & BOOM -> 0
          */
          if (sessionType === FishResultModel.FISH_SESSION_TYPE.DRAGON) {
            betAmount = gameresult.logInfo.result.totalGoldUserFire || gameresult.logInfo.result.betAmt;
          } else if (sessionType === FishResultModel.FISH_SESSION_TYPE.BULLET) {
            betAmount = gameresult.logInfo.result.betAmt;
          }
        
          /*
            winAmount
              DRAGON -> totalGoldWin
              BULLET & LAZER & BOOM-> winAmount
          */
          if (sessionType === FishResultModel.FISH_SESSION_TYPE.DRAGON) {
            winAmount = gameresult.logInfo.result.totalGoldWin;
          } else {
            winAmount = gameresult.logInfo.result.winAmount;
          }
        
          let winloss = (winAmount - betAmount) || 0;
          let isFinishedDragon = false;
        
          /* service id */
          if (serviceId.toString() === '19999') { // hotfix for game
            serviceId = '1999';
          }
        
          /* fish status */
          if (gameresult.logInfo.result.status) {
            fishStatus = gameresult.logInfo.result.status.toLowerCase();
          } 
          
          /* session status */
          sessionStatus = winloss > 0   ? 'win'  : sessionStatus;
          sessionStatus = winloss < 0   ? 'lose' : sessionStatus;
          sessionStatus = winloss === 0 ? 'draw' : sessionStatus;
        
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
          } else {
              fishIds = [gameresult.logInfo.result.fishKind];
              refFishId = gameresult.logInfo.result.fishKind;
          }
          /* winFishIds */
          if (winAmount > 0 || fishStatus == 'win') {
            if (sessionType === FishResultModel.FISH_SESSION_TYPE.DRAGON) {
              const winfishId = gameresult.logInfo.result.fishKind || FishResultModel.SPECIAL_FISH.DRAGON;
              winFishIds = [winfishId];
              winFishDetails = [];
            } else if (sessionType === FishResultModel.FISH_SESSION_TYPE.LAZER || sessionType === FishResultModel.FISH_SESSION_TYPE.BOOM) {
              if (gameresult.logInfo.result.fishes) {
                winFishIds = gameresult.logInfo.result.fishes
                .filter( (fish) => {
                  return fish.winAmount > 0;
                })
                .map( (fish) => {
                  return fish.fishKind;
                });
                winFishDetails = gameresult.logInfo.result.fishes
                .filter( (fish) => {
                  return fish.winAmount > 0;
                })
                .map( (fish) => {
                  return { 
                    fishId: fish.fishKind,
                    winAmount: fish.winAmount,
                    betId: sessionType,
                    betAmount: 0
                  }
                });
              } else {
                winFishIds = [gameresult.logInfo.result.fishKind];
                winFishDetails = [{
                  fishId: gameresult.logInfo.result.fishKind,
                  winAmount: winAmount,
                  betId: sessionType,
                  betAmount: 0
                }];
              }
            } else if(gameresult.logInfo.result.fishKind == SPECIAL_FISH.GODZILLA) {
              //Godzilla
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
                winFishDetails.push({
                  fishId: SPECIAL_FISH.GODZILLA,
                  winAmount: gameresult.logInfo.result.winAmount,
                  betId: gameresult.logInfo.result.betId,
                  betAmount: gameresult.logInfo.result.betAmt
                })
              } else {
                winFishIds = [gameresult.logInfo.result.fishKind];
                winFishDetails = [{
                  fishId: gameresult.logInfo.result.fishKind,
                  winAmount: winAmount,
                  betId: gameresult.logInfo.result.betId,
                  betAmount: gameresult.logInfo.result.betAmt
                }];
              }
            }
            else {
              winFishIds = [gameresult.logInfo.result.fishKind];
              winFishDetails = [{
                fishId: gameresult.logInfo.result.fishKind,
                winAmount: winAmount,
                betId: gameresult.logInfo.result.betId,
                betAmount: gameresult.logInfo.result.betAmt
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
                betIds.push(betId);
              })
            }
          } else if (sessionType === FishResultModel.FISH_SESSION_TYPE.LAZER || sessionType === FishResultModel.FISH_SESSION_TYPE.BOOM){
            totalBullet = 0;
            listKindBullet = null;
            betIds.push(gameresult.logInfo.result.skillBetId);
          } else if (sessionType === FishResultModel.FISH_SESSION_TYPE.BULLET) {
            if (gameresult.logInfo.result.betId) {
              totalBullet = 1;
              listKindBullet = {[gameresult.logInfo.result.betId] : 1};
              betIds.push(gameresult.logInfo.result.betId);
            }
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
          if (gameresult.requestType === 'DragonBallInfo') { // DragonBallInfo -> final dragon log.
            isFinishedDragon = true;
          }
        
          /* jackpot -> only dragon */
          if (!_.isEmpty(gameresult.logInfo.result.jackpotInfo)) {
            for (const jpInfo of gameresult.logInfo.result.jackpotInfo) {
              jpWinAmount += jpInfo.jackpotAmount;
              jpWinIds.push(jpInfo.jackpotId);
            }
        
            winFishIds = fishIds;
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
        
        
          const miniBossInfo =  gameresult.logInfo.result.miniBossInfo;
        
          if (miniBossInfo) {
            if (!miniBossInfo.bonusItems) {
              miniBossInfo.bonusItems = [];
            } else if (miniBossInfo.bonusItems && miniBossInfo.bonusItems.length > 0 && miniBossInfo.bonusItems[0] == 0) {
              miniBossInfo.bonusItems = [];
            }
          }
        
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
        
          const validFishResult = {
            serviceId,
            sessionId            : gameresult.playSessionId,
            sessionStatus,
            fishStatus,
            sessionType,
            timestamp            : gameresult.timeUTC,
            ticketId,
            userId               : gameresult.userId,
            userType             : (gameresult.userType || 'USER').toLowerCase(),
            displayName          : gameresult.displayName || 'unknown',
            userBrand            : gameresult.userBrand ? gameresult.userBrand.toLowerCase() : config.DEFAULT_USER_BRAND,
            betIds,
            betIdsAggs,
            totalBullet,
            fishIds,
            winFishIds,
            winFishDetails,
            godzillaInfo,
            refFishId,
            betAmount,
            winAmount,
            winloss,
            tableId              : gameresult.logInfo.result.desk || 'unknown',
            tableType,
            jpWinAmount, 
            jpWinIds,
            dragonRound          : gameresult.logInfo.result.dragonRound,
            metaData,
            totalDragonBall,
            isFinishedDragon,
            miniBossInfo,
            eventSanta,
            eventNewYearInfo,
            isAuto               : gameresult.logInfo.result.isAuto || false,
            isSkipped            : FishResultModel._ignoreFishResult(gameresult),
          };
        
          return new FishResultModel({
            rawMsg,
            msg               : validFishResult,
            transformVersion  : '1.0',
          });
          
        } catch (err) {
          logger.logError('FishResultModel.build has error: %s - rawMsg: %j', err.message, rawMsg);
          logger.logDebug('error: %s - rawMsg: %j', err, rawMsg);
          telegram.sendMessage(`FishResultModel.build has error: err.message - rawMsg: ${JSON.stringify(rawMsg)}`);
          const fishResult = new FishResultModel({});
          fishResult.setValid(false);
          return fishResult;
        }
    }

    static _getSessionType(gameresult) {
      let sessionType = '';
      let skillEffect = gameresult.logInfo.result.skillEffect;
      skillEffect = _.isString(skillEffect) ? skillEffect.toLowerCase() : '';
    
      if (skillEffect) {
        if (skillEffect.startsWith(FishResultModel.FISH_SESSION_TYPE.LAZER)) {
          sessionType = FishResultModel.FISH_SESSION_TYPE.LAZER;
        } else if (skillEffect.startsWith(FishResultModel.FISH_SESSION_TYPE.BOOM)) {
          sessionType = FishResultModel.FISH_SESSION_TYPE.BOOM;
        } else {
          sessionType = skillEffect;
        }
      } else if (gameresult.requestType === 'DragonBallInfo' || gameresult.logInfo.result.fishKind === FishResultModel.SPECIAL_FISH.DRAGON) {
        sessionType = FishResultModel.FISH_SESSION_TYPE.DRAGON;
      } else {
        sessionType = FishResultModel.FISH_SESSION_TYPE.BULLET;
      }
    
      return sessionType;
    }

    static _ignoreFishResult(gameresult) {
      return false;
    }

    isSkipped() {
        return this.msg.isSkipped;
    }

    isSanta() {
        return this.msg && this.msg.eventSanta && this.msg.eventSanta.goldReward > 0;
    }

    setValid(isValid) {
      this._isValid = isValid;
    }

    isValid() {
        return this._isValid && ((this.msg.sessionType === FishResultModel.FISH_SESSION_TYPE.DRAGON && this.msg.isFinishedDragon) || this.msg.sessionType !== FishResultModel.FISH_SESSION_TYPE.DRAGON)
    }
}

FishResultModel.FISH_SESSION_TYPE = FISH_SESSION_TYPE;
FishResultModel.FISH_TABLE_TYPE_MAPPING = FISH_TABLE_TYPE_MAPPING;
FishResultModel.SPECIAL_FISH = SPECIAL_FISH;

module.exports = FishResultModel