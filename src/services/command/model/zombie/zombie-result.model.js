const _ = require('lodash');
const momentTz = require('moment-timezone');
const ZombieLiabilityModel = require('./zombie-liability.model');
const userService = require('../../../user-service');

const logger = require('../../../../lib/logger');
const telegram = require('../../../../lib/telegram');

const ZOMBIE_ACTION = {
    TIME_OUT_ITEM: 'timeoutItem',
    WINGOLD: 'wingold'
}

const SESSION_STATUS = {
  UNKNOWN: 'unknown',
  KILLED: 'killed',
  CONTRIBUTED: 'contributed',
  ITEM_EXPIRED: 'itemExpired'
}

const SPECIAL_BET_ID = {
  MINIGUN: 'minigun',
  BOOM: 'boom'
}

const SPECIAL_ITEM_ID = {
  MINIGUN: 3,
  BOOM: 101
}

class ZombieResultModel {
    constructor(data) {
        Object.assign(this, data);
        this.id = this.getId();
        this._isValid = true;
    }

    getId() {
      const msg = this.msg || {};
      if(msg.sessionStatus === ZombieResultModel.SESSION_STATUS.ITEM_EXPIRED) {
        const expiredItemIds = msg.expiredBonusDetails.map(({ id }) => id);
        return `${msg.userId}-${msg.serviceId}-${msg.tableId}-${expiredItemIds.join('_')}-${msg.timestamp}`;
      }
      return `${msg.userId}-${msg.serviceId}-${msg.zombieId}-${msg.timestamp}`;
    }

    static async build(gameresult, rawMsg) {
        let msg;
        try {
          const action = gameresult.action;
          switch (action) {
            case ZOMBIE_ACTION.TIME_OUT_ITEM:
                msg = await ZombieResultModel.collectTimeOutItemZombieResult(gameresult);
                break;
            case ZOMBIE_ACTION.WINGOLD:
                msg = await ZombieResultModel.collectWingoldZombieResult(gameresult);
                break;
            default:
                msg = await ZombieResultModel.collectWingoldZombieResult(gameresult);
                break;
          }
        } catch (err) {
          logger.logError('ZombieResultModel.build has error: %s - rawMsg: %j', err.message, rawMsg);
          logger.logDebug('error: %s - rawMsg: %j', err, rawMsg);
          telegram.sendMessage(`ZombieResultModel.build has error: ${err.message} - rawMsg: ${JSON.stringify(rawMsg)}`);
          const zombieResult = new ZombieResultModel({});
          zombieResult.setValid(false);
          return zombieResult;
        }

        return new ZombieResultModel({
            rawMsg,
            msg,
            transformVersion: '1.0',
        });
    }

    static async collectTimeOutItemZombieResult(gameresult) {
        gameresult = gameresult || {};
        gameresult.logInfo = gameresult.logInfo || {};
        gameresult.logInfo.result = gameresult.logInfo.result || {};
      
        const { userBrand } = await userService.populateBasicUser({ userId: gameresult.userId });
        const { roomKind, itemDetails } = gameresult.logInfo.result;
      
        return {
          serviceId           : gameresult.internal || '',
          exServiceId         : gameresult.service || '',
          sessionId           : gameresult.playSessionId,
          timestamp           : gameresult.timeUTC,
          userId              : gameresult.userId,
          userType            : (gameresult.userType || 'USER').toLowerCase(),
          userBrand,
          // gameVersion      : undefined,
          // gameServerKind   : undefined,
          // zombieId         : undefined,
          // zombieKind       : undefined,
          // tableId          : undefined,
          roomKind            : roomKind,
          // totalBullet      : undefined,
          // betIds           : [],
          // betIdsCount      : [],
          // bonusDetails     : [],
          // betDetails       : [],
          // winAmount        : undefined,
          // payout           : undefined,
          // betAmount        : undefined,
          // winloss          : undefined,
          sessionStatus       : SESSION_STATUS.ITEM_EXPIRED,
          // totalDamHit      : undefined,
          expiredBonusDetails : (itemDetails || []).map(itemDetail => ({
            id: itemDetail.id,
            totalBullet: itemDetail.bullet,
            createDate: itemDetail.createDate,
            endDate: itemDetail.endDate,
            timeExpired: itemDetail.timeExpired
          }))
        }
    }

    static async collectWingoldZombieResult(gameresult) {
        gameresult = gameresult || {};
        gameresult.logInfo = gameresult.logInfo || {};
        gameresult.logInfo.result = gameresult.logInfo.result || {};
      
        // betAmt, winAmount
        const { betAmt: betAmount, winAmt: winAmount, gameServerKind, payout, betDetails, bonusDetails, totalDamHit, itemInfos } = gameresult.logInfo.result
      
        // winloss
        const winloss = (winAmount - betAmount) || 0;

        // betDetails
        const getBetIdFromBetDetail = ({ betId, isMiniGun, isBomb }) => {
          if(betId) return betId;
          if(isMiniGun) return SPECIAL_BET_ID.MINIGUN;
          if(isBomb) return SPECIAL_BET_ID.BOOM;
        };
        const betDetailsData = (betDetails || []).map(betDetail => ({
            betAmt        : betDetail.betAmt,
            betId         : getBetIdFromBetDetail({ betId: betDetail.betId, isMiniGun: betDetail.isMiniGun, isBomb: betDetail.isBomb }),
            betKind       : betDetail.betKind,
            dam           : betDetail.dam,
            damEffect     : betDetail.damEffect,
            damTarget     : betDetail.damTarget,
            factorDam     : betDetail.factorDam,
            isKillZoombie : betDetail.isKillZoombie,
            isMiniGun     : betDetail.isMiniGun,
            isBomb        : betDetail.isBomb,
            bombId        : betDetail.bombId,
            isSkill       : betDetail.isSkill,
        }));

        // bonusSkillDetails
        const bonusSkillDetailsData = (bonusDetails.skill || []).map(bonusDetail => ({
            id             : bonusDetail.id,
            bullet        : bonusDetail.bullet,
            
            // minigun or boom
            timeExpired   : bonusDetail.tmep,
            expireAt      : gameresult.timeUTC + bonusDetail.tmep,
        }));

        // bonusItemDetails
        const bonusItemDetailsData = (bonusDetails.item || []).map(bonusDetail => ({
            id            : bonusDetail.id,
            
            // default 1 item
            bullet        : 1,

            // bet from raw data log is winGold
            money         : bonusDetail.bullet,
        }));
      
        // session status, betIdsCount
        const { sessionStatus, betIdsCount } = (betDetailsData || []).reduce((result, betDetail) => {
          // sessionStatus
          if (betDetail.isKillZoombie) {
            result.sessionStatus = SESSION_STATUS.KILLED;
          }
          if (!betDetail.isKillZoombie && result.sessionStatus !== SESSION_STATUS.KILLED) {
            result.sessionStatus = SESSION_STATUS.CONTRIBUTED;
          }
      
          // betIdsCount
          if (betDetail.betId !== '') {
            result.betIdsCount[betDetail.betId] = result.betIdsCount[betDetail.betId]? (result.betIdsCount[betDetail.betId] +1) : 1;
          }
      
          return result;
        }, {
          sessionStatus: SESSION_STATUS.UNKNOWN,
          betIdsCount: {},
          totalBullet: 0
        });
      
        // itemInfos
        let listItemInfo = [];
        listItemInfo = itemInfos? listItemInfo.concat(Object.values(itemInfos.listGoodGun).map(item => _.pick(item, ['id','bullet','createDate','endDate', 'timeExpired']))) : [];
        listItemInfo = itemInfos? listItemInfo.concat(Object.values(itemInfos.listSpecialGun).map(item => _.pick(item, ['id','bullet','createDate','endDate', 'timeExpired']))): [];

        const { userBrand } = await userService.populateBasicUser({ userId: gameresult.userId });

        return {
          serviceId       : gameresult.internal || '',
          exServiceId     : gameresult.service || '',
          sessionId       : gameresult.playSessionId,
          timestamp       : gameresult.timeUTC,
          userId          : gameresult.userId,
          userType        : (gameresult.userType || 'USER').toLowerCase(),
          userBrand,
          gameVersion       : gameresult.game_version,
          gameServerKind,
          zombieId          : gameresult.logInfo.result.zombieId,
          zombieKind        : gameresult.logInfo.result.zombieKind,
          displayZombieId   : gameresult.logInfo.result.displayID,
          tableId           : gameresult.logInfo.result.desk,
          roomKind          : gameresult.logInfo.result.roomKind,
          totalBullet       : (betDetailsData || []).length,
          betIds            : Object.keys(_.groupBy(betDetailsData, 'betId')),
          betIdsCount       : Object.keys(betIdsCount).map((key) => ({
            betId: key,
            count: betIdsCount[key]
          })),
          bonusItemDetails  : bonusItemDetailsData,
          bonusSkillDetails : bonusSkillDetailsData,
          betDetails        : betDetailsData,
          winAmount,
          payout,
          betAmount,
          winloss,
          sessionStatus,
          totalDamHit,
          logTimeFrame      : this._buildTimeFrameMinute(gameresult.timeUTC, gameresult.joinGameTime, 5, 'YYYY-MM-DD_hh-mm', 'Asia/Ho_Chi_Minh'),
          itemInfos: listItemInfo,
        }
    }

    //
    isSkipped() {
        return this.msg.isSkipped;
    }

    isLiability() {
      let isLiability = false;

      (this.msg.betDetails || []).forEach((betDetail) => {
        if([ZombieResultModel.SPECIAL_BET_ID.BOOM, ZombieResultModel.SPECIAL_BET_ID.MINIGUN].includes(betDetail.betId)) {
          isLiability = true;
        };
      });

      (this.msg.bonusSkillDetails || []).forEach((bonusDetail) => {
        if([ZombieResultModel.SPECIAL_ITEM_ID.BOOM, ZombieResultModel.SPECIAL_ITEM_ID.MINIGUN].includes(bonusDetail.id)) {
          isLiability = true;
        }
      });

      (this.msg.expiredBonusDetails || []).forEach((expiredBonusDetail) => {
        if([ZombieResultModel.SPECIAL_ITEM_ID.BOOM, ZombieResultModel.SPECIAL_ITEM_ID.MINIGUN].includes(expiredBonusDetail.id)) {
          isLiability = true;
        }
      });

      return isLiability;
    };

    buildZombieLiabilities() {
      const zombieResultData = _.get(this, 'msg', {});
      let result = {};
      try {
        // totalUsed
        (zombieResultData.betDetails || []).forEach((betDetail) => {
          if(![ZombieResultModel.SPECIAL_BET_ID.BOOM, ZombieResultModel.SPECIAL_BET_ID.MINIGUN].includes(betDetail.betId)) return;

          const itemId = betDetail.betId === ZombieResultModel.SPECIAL_BET_ID.BOOM? ZombieResultModel.SPECIAL_ITEM_ID.BOOM : ZombieResultModel.SPECIAL_ITEM_ID.MINIGUN;
          result[itemId] = result[itemId] ? 
            {
              ...result[itemId],
              totalUsed        : result[itemId].totalUsed + 1
            } : {
              itemId              : itemId,
              serviceId           : zombieResultData.serviceId,
              exServiceId         : zombieResultData.exServiceId,
              roomKind            : zombieResultData.roomKind,
              date                : momentTz(zombieResultData.timestamp).tz("Asia/Ho_Chi_Minh").format("YYYY-MM-DD"),
              userId              : zombieResultData.userId,
              userType            : (zombieResultData.userType || 'USER').toLowerCase(),
              userBrand           : zombieResultData.userBrand,
              totalUsed           : 1
            };
        });

        // totalBonus
        (zombieResultData.bonusSkillDetails || []).forEach((bonusDetail) => {
          if(![ZombieResultModel.SPECIAL_ITEM_ID.BOOM, ZombieResultModel.SPECIAL_ITEM_ID.MINIGUN].includes(bonusDetail.id)) return;

          result[bonusDetail.id] = result[bonusDetail.id] ? 
            {
              ...result[bonusDetail.id],
              totalBonus        : result[bonusDetail.id].totalBonus + bonusDetail.bullet
            } : 
            {
              itemId              : bonusDetail.id,
              serviceId           : zombieResultData.serviceId,
              exServiceId         : zombieResultData.exServiceId ,
              roomKind            : zombieResultData.roomKind,
              date                : momentTz(zombieResultData.timestamp).tz("Asia/Ho_Chi_Minh").format("YYYY-MM-DD"),
              userId              : zombieResultData.userId,
              userType            : (zombieResultData.userType || 'USER').toLowerCase(),
              userBrand           : zombieResultData.userBrand,
              totalBonus          : bonusDetail.bullet
            };
        });

        // totalExpired
        (zombieResultData.expiredBonusDetails || []).forEach((expiredBonusDetail) => {
          if(![ZombieResultModel.SPECIAL_ITEM_ID.BOOM, ZombieResultModel.SPECIAL_ITEM_ID.MINIGUN].includes(expiredBonusDetail.id)) return;

          result[expiredBonusDetail.id] = result[expiredBonusDetail.id] ? 
            {
              ...result[expiredBonusDetail.id],
              totalExpired        : result[expiredBonusDetail.id].totalExpired + expiredBonusDetail.totalBullet
            } : 
            {
              itemId              : expiredBonusDetail.id,
              serviceId           : zombieResultData.serviceId,
              exServiceId         : zombieResultData.exServiceId,
              roomKind            : zombieResultData.roomKind,
              date                : momentTz(zombieResultData.timestamp).tz("Asia/Ho_Chi_Minh").format("YYYY-MM-DD"),
              userId              : zombieResultData.userId,
              userType            : (zombieResultData.userType || 'USER').toLowerCase(),
              userBrand           : zombieResultData.userBrand,
              totalExpired        : expiredBonusDetail.totalBullet
            };
        });

        (zombieResultData.itemInfos || []).forEach((itemInfo) => {
          if(result[itemInfo.id]) {
            result[itemInfo.id].expiredAt = itemInfo.endDate;
            result[itemInfo.id].totalRemained = itemInfo.bullet;
          }
        });

        return Object.keys(result).map((key) => {
          const zombieLiabilityData = result[key];
          return new ZombieLiabilityModel({
            sessionId: `zombie-liability-session-${key}-${this.getId()}`,
            rawMsg: this.rawMsg,
            msg: {
              serviceId: zombieLiabilityData.serviceId,
              exServiceId: zombieLiabilityData.exServiceId,
              userId: zombieLiabilityData.userId,
              userType: zombieLiabilityData.userType,
              userBrand: zombieLiabilityData.userBrand,
              date: zombieLiabilityData.date,
              itemId: zombieLiabilityData.itemId,
              roomKind: zombieLiabilityData.roomKind,
              totalBonus: zombieLiabilityData.totalBonus || 0,
              totalUsed: zombieLiabilityData.totalUsed || 0,
              totalExpired: zombieLiabilityData.totalExpired || 0,
              expiredAt: zombieLiabilityData.expiredAt || 0,
              totalRemained: zombieLiabilityData.totalRemained,
              // totalYesterdayRemained: 0,
            },
            transformVersion: '1.0',
          });
        });
      } catch (error) {
        logger.logError('ZombieResultModel.buildZombieLiabilities has error: %s - rawMsg: %j', err.message, rawMsg);
        logger.logDebug('error: %s - rawMsg: %j', err, rawMsg);
        telegram.sendMessage(`ZombieResultModel.buildZombieLiabilities has error: err.message - rawMsg: ${JSON.stringify(rawMsg)}`);
        return [];
      }
    }

    static _buildTimeFrameMinute(logTime, joinGameTimeUTC, interval, format = 'YYYY-MM-DD_hh:mm', timeZone = 'Asia/Ho_Chi_Minh'){
      let lastBlockTimeMinute = momentTz(logTime).get('minute');
      lastBlockTimeMinute = interval * Math.floor(lastBlockTimeMinute/interval);
      const lastBlockTimeUTC = momentTz(logTime).set('minute', lastBlockTimeMinute).format('x');

      const logTimeUTC = Math.max(joinGameTimeUTC, lastBlockTimeUTC);

      const timeFormat = momentTz(logTimeUTC).tz(timeZone).format(format);
      return timeFormat;
    }

    setValid(isValid) {
      this._isValid = isValid;
    }

    isValid() {
      return this._isValid;
    }
}

ZombieResultModel.SESSION_STATUS = SESSION_STATUS;
ZombieResultModel.SPECIAL_BET_ID = SPECIAL_BET_ID;
ZombieResultModel.SPECIAL_ITEM_ID = SPECIAL_ITEM_ID;

module.exports = ZombieResultModel;