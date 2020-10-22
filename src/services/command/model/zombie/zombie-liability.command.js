const Command = require('../command');
const indicesNameService = require('../../../indices-name-service');
const moment = require('moment');
const momentTz = require('moment-timezone');
const _ = require('lodash');
const config = require('../../../../config');

indicesNameService.setMaxSizeCache(5000);

const ZombieResultModel = require('./zombie-result.model');
const { TIME_FRAME_FORMAT } = require('../../../../source/subscribe-constants');
const ZOMBIE_LIABILITY_INDEX_PREFIX = config.ES_PREFIX + 'zombie-liability-';
const INDEX_TIME_FRAME_FORMAT = TIME_FRAME_FORMAT.WEEK;

class ZombieLiabilityCommand extends Command {
    constructor({ data }) {
        super({ data, type: 'zombie-liability-count' });
    }

    async execute() {
        return this._buildEsQuery();
    }

    _buildEsQuery() {
        const zombieResult = _.get(this, 'data.msg', {});

        let result = {};

        // totalUsed
        (zombieResult.betDetails || []).forEach((betDetail) => {
          if(![ZombieResultModel.SPECIAL_BET_ID.BOOM, ZombieResultModel.SPECIAL_BET_ID.MINIGUN].includes(betDetail.betId)) return;

          const itemId = betDetail.betId === ZombieResultModel.SPECIAL_BET_ID.BOOM? ZombieResultModel.SPECIAL_ITEM_ID.BOOM : ZombieResultModel.SPECIAL_ITEM_ID.MINIGUN;
          result[itemId] = result[itemId] ? 
            {
              ...result[itemId],
              totalUsed        : result[itemId].totalUsed + 1
            } : {
              itemId              : itemId,
              serviceId           : zombieResult.serviceId || '',
              exServiceId         : zombieResult.exServiceId || '',
              roomKind            : zombieResult.roomKind || '',
              date                : momentTz(zombieResult.timestamp).tz("Asia/Ho_Chi_Minh").format("YYYY-MM-DD"),
              userId              : zombieResult.userId,
              userType            : (zombieResult.userType || 'USER').toLowerCase(),
              userBrand           : zombieResult.userBrand,
              totalUsed           : 1
            };
        });

        // totalBonus
        (zombieResult.bonusDetails || []).forEach((bonusDetail) => {
          if(![ZombieResultModel.SPECIAL_ITEM_ID.BOOM, ZombieResultModel.SPECIAL_ITEM_ID.MINIGUN].includes(bonusDetail.id)) return;

          result[bonusDetail.id] = result[bonusDetail.id] ? 
            {
              ...result[bonusDetail.id],
              totalBonus        : result[bonusDetail.id].totalBonus + bonusDetail.bullet
            } : 
            {
              itemId              : bonusDetail.id,
              serviceId           : zombieResult.serviceId || '',
              exServiceId         : zombieResult.exServiceId  || '',
              roomKind            : zombieResult.roomKind || '',
              date                : momentTz(zombieResult.timestamp).tz("Asia/Ho_Chi_Minh").format("YYYY-MM-DD"),
              userId              : zombieResult.userId,
              userType            : (zombieResult.userType || 'USER').toLowerCase(),
              userBrand           : zombieResult.userBrand,
              totalBonus          : bonusDetail.bullet
            };
        });

        // totalExpired
        (zombieResult.expiredBonusDetails || []).forEach((expiredBonusDetail) => {
          if(![ZombieResultModel.SPECIAL_ITEM_ID.BOOM, ZombieResultModel.SPECIAL_ITEM_ID.MINIGUN].includes(expiredBonusDetail.id)) return;

          result[expiredBonusDetail.id] = result[expiredBonusDetail.id] ? 
            {
              ...result[expiredBonusDetail.id],
              totalExpired        : result[expiredBonusDetail.id].totalExpired + expiredBonusDetail.totalBullet
            } : 
            {
              itemId              : expiredBonusDetail.id,
              serviceId           : zombieResult.serviceId || '',
              exServiceId         : zombieResult.exServiceId || '',
              roomKind            : zombieResult.roomKind || '',
              date                : momentTz(zombieResult.timestamp).tz("Asia/Ho_Chi_Minh").format("YYYY-MM-DD"),
              userId              : zombieResult.userId,
              userType            : (zombieResult.userType || 'USER').toLowerCase(),
              userBrand           : zombieResult.userBrand,
              totalExpired        : expiredBonusDetail.totalBullet
            };
        });

        (zombieResult.itemInfos || []).forEach((itemInfo) => {
          if(result[itemInfo.id]) {
            result[itemInfo.id].expiredAt = itemInfo.endDate;
          }
        })

        return Object.values(result).map((zombieLiability) => {
          const zombieLiabilityData = {
            serviceId: zombieLiability.serviceId,
            exServiceId: zombieLiability.exServiceId,
            userId: zombieLiability.userId,
            userType: zombieLiability.userType,
            userBrand: zombieLiability.userBrand,
            date: zombieLiability.date,
            itemId: zombieLiability.itemId,
            roomKind: zombieLiability.roomKind,
            totalBonus: zombieLiability.totalBonus || 0,
            totalUsed: zombieLiability.totalUsed || 0,
            totalExpired: zombieLiability.totalExpired || 0,
            expiredAt: zombieLiability.expiredAt,
            // totalRemained: zombieLiability.totalRemained || 0,
            // totalYesterdayRemained: zombieLiability.totalYesterdayRemained || 0,
          };
          const tomorrow = momentTz(zombieLiabilityData.date).add(1, 'days').format('YYYY-MM-DD');
      
          return [
            // current
            {
              update: {
                _index: this._getIndexName(zombieLiabilityData.date),
                _id: this._getDocumentId(zombieLiabilityData.serviceId, zombieLiabilityData.userId,zombieLiabilityData.itemId, zombieLiabilityData.date),
                routing: zombieLiabilityData.serviceId,
              },
            },
            {
              script: {
                source: `ctx._source.totalBonus = ctx._source.totalBonus + params.totalBonus; ctx._source.totalUsed = ctx._source.totalUsed + params.totalUsed; ctx._source.totalExpired = ctx._source.totalExpired + params.totalExpired; ctx._source.totalRemained = ctx._source.totalYesterdayRemained + ctx._source.totalBonus - ctx._source.totalUsed - ctx._source.totalExpired; if(ctx._source.expiredAt < params.expiredAt) { ctx._source.expiredAt = params.expiredAt; }`,
                lang: "painless",
                params: { ...zombieLiabilityData },
              },
              upsert: {
                ...zombieLiabilityData,
                totalRemained: zombieLiabilityData.totalBonus - zombieLiabilityData.totalUsed - zombieLiabilityData.totalExpired,
                totalYesterdayRemained: 0
              }
            },
            // tomorrow
            {
              update: {
                _index: this._getIndexName(tomorrow),
                _id: this._getDocumentId(zombieLiabilityData.serviceId, zombieLiabilityData.userId, zombieLiabilityData.itemId, tomorrow),
                routing: zombieLiabilityData.serviceId,
              },
            },
            {
              script: {
                source: `ctx._source.totalYesterdayRemained = ctx._source.totalYesterdayRemained + params.totalBonus - params.totalUsed - params.totalExpired; ctx._source.totalRemained = ctx._source.totalYesterdayRemained + ctx._source.totalBonus - ctx._source.totalUsed - ctx._source.totalExpired; if(ctx._source.expiredAt < params.expiredAt) { ctx._source.expiredAt = params.expiredAt; }`,
                lang: "painless",
                params: { totalBonus: zombieLiabilityData.totalBonus, totalUsed: zombieLiabilityData.totalUsed, totalExpired: zombieLiabilityData.totalExpired, expiredAt: zombieLiabilityData.expiredAt },
              },
              upsert: {
                ...zombieLiabilityData,
                totalBonus: 0,
                totalUsed: 0,
                totalExpired: 0,
                totalRemained: zombieLiabilityData.totalBonus - zombieLiabilityData.totalUsed - zombieLiabilityData.totalExpired,
                totalYesterdayRemained: zombieLiabilityData.totalBonus - zombieLiabilityData.totalUsed - zombieLiabilityData.totalExpired,
              }
            },
          ]
        });
    }

    getRedisKey(timeFormat) {
        const redisTimeFormat = timeFormat || 'YYYY-MM-DD-HH';
        return `${this.type}-${moment(this.getData().timestamp).format(redisTimeFormat)}`
    }

    processEsErr(esError) {
        // acceptable

        // retry
        if(esError.type === 'es_rejected_execution_exception') {
          return Command.ERROR_PROCESS_TYPE.RETRYABLE;
        }

        if(this.retryNumber < config.MAX_RETRY_NUMBER) {
          this.increaseRetryNumber();
          return Command.ERROR_PROCESS_TYPE.RETRYABLE;
        }

        // fail
        return Command.ERROR_PROCESS_TYPE.FAIL;
    }

    //
    _getIndexName(timestamp) { 
        return indicesNameService.buildIndexName(ZOMBIE_LIABILITY_INDEX_PREFIX, timestamp, INDEX_TIME_FRAME_FORMAT);
    }

    _getDocumentId(serviceId, userId, itemId, date) {
      return `${serviceId}-${userId}-${itemId}-${date}`;
    }

    getUniqSessionId() {
      const zombieResult = _.get(this, 'data.msg', {});
      if(zombieResult.sessionStatus === ZombieResultModel.SESSION_STATUS.ITEM_EXPIRED) {
        const expiredItemIds = zombieResult.expiredBonusDetails.map(({ id }) => id);
        return `${zombieResult.userId}-${zombieResult.serviceId}-${zombieResult.tableId}-${expiredItemIds.join('_')}-${zombieResult.timestamp}`;
      }
      return `${zombieResult.userId}-${zombieResult.serviceId}-${zombieResult.zombieId}-${zombieResult.timestamp}`;
    }
}

module.exports = ZombieLiabilityCommand;