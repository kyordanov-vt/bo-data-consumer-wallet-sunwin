const Command = require('../command');
const indicesNameService = require('../../../indices-name-service');
const moment = require('moment');
const momentTz = require('moment-timezone');
const _ = require('lodash');
const config = require('../../../../config');

indicesNameService.setMaxSizeCache(5000);

const { ZombieResultModel } = require('./zombie-result.model');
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

        const boomMinigunIds = [ZombieResultModel.SPECIAL_BET_ID.BOOM, ZombieResultModel.SPECIAL_BET_ID.MINIGUN];
        // totalUsed
        (zombieResult.betDetails || []).forEach((betDetail) => {
          if(!boomMinigunIds.includes(betDetail.betId)) return;

          result[betDetail.betId] = result[betDetail.betId] ? 
            {
              ...result[betDetail.betId],
              totalUsed        : result[betDetail.betId].totalUsed + 1
            } : {
              itemId              : betDetail.betId,
              serviceId           : zombieResult.serviceId || '',
              exServiceId         : zombieResult.exServiceId || '',
              date                : momentTz(zombieResult.timestamp).tz("Asia/Ho_Chi_Minh").format("YYYY-MM-DD"),
              userId              : zombieResult.userId,
              userType            : (zombieResult.userType || 'USER').toLowerCase(),
              userBrand           : zombieResult.userBrand,
              totalUsed           : 1
            };
        });

        // totalBonus
        (zombieResult.bonusDetails || []).forEach((bonusDetail) => {
          if(!boomMinigunIds.includes(bonusDetail.id)) return;

          result[bonusDetail.id] = result[bonusDetail.id] ? 
            {
              ...result[bonusDetail.id],
              totalBonus        : result[bonusDetail.id].totalBonus + bonusDetail.bullet
            } : 
            {
              itemId              : bonusDetail.id,
              serviceId           : zombieResult.serviceId || '',
              exServiceId         : zombieResult.exServiceId  || '',
              date                : momentTz(zombieResult.timestamp).tz("Asia/Ho_Chi_Minh").format("YYYY-MM-DD"),
              userId              : zombieResult.userId,
              userType            : (zombieResult.userType || 'USER').toLowerCase(),
              userBrand           : zombieResult.userBrand,
              totalBonus          : bonusDetail.bullet
            };
        });

        // totalExpired
        (zombieResult.expiredBonusDetails || []).forEach((expiredBonusDetail) => {
          if(!boomMinigunIds.includes(bonusDetail.id)) return;

          result[ZombieResultModel.SPECIAL_BET_ID.BOOM] = result[ZombieResultModel.SPECIAL_BET_ID.BOOM] ? 
            {
              ...result[ZombieResultModel.SPECIAL_BET_ID.BOOM],
              totalExpired        : result[ZombieResultModel.SPECIAL_BET_ID.BOOM].totalExpired + expiredBonusDetail.totalBullet
            } : 
            {
              itemId              : ZombieResultModel.SPECIAL_BET_ID.BOOM,
              serviceId           : zombieResult.serviceId || '',
              exServiceId         : zombieResult.exServiceId || '',
              date                : momentTz(zombieResult.timestamp).tz("Asia/Ho_Chi_Minh").format("YYYY-MM-DD"),
              userId              : zombieResult.userId,
              userType            : (zombieResult.userType || 'USER').toLowerCase(),
              userBrand           : zombieResult.userBrand,
              totalExpired        : expiredBonusDetail.totalBullet
            };
        });

        return Object.values(result).map((zombieLiability) => {
          const zombieLiabilityData = {
            serviceId: zombieLiability.serviceId,
            exServiceId: zombieLiability.exServiceId,
            userId: zombieLiability.userId,
            userType: zombieLiability.userType,
            userBrand: zombieLiability.userBrand,
            date: zombieLiability.date,
            itemId: zombieLiability.itemId,
            totalBonus: zombieLiability.totalBonus || 0,
            totalUsed: zombieLiability.totalUsed || 0,
            totalExpired: zombieLiability.totalExpired || 0,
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
                source: `ctx._source.totalBonus = ctx._source.totalBonus + params.totalBonus; ctx._source.totalUsed = ctx._source.totalUsed + params.totalUsed; ctx._source.totalExpired = ctx._source.totalExpired + params.totalExpired; ctx._source.totalRemained = ctx._source.totalYesterdayRemained + ctx._source.totalBonus - ctx._source.totalUsed - ctx._source.totalExpired;`,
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
                source: `ctx._source.totalYesterdayRemained = ctx._source.totalYesterdayRemained + params.totalBonus - params.totalUsed - params.totalExpired; ctx._source.totalRemained = ctx._source.totalYesterdayRemained + ctx._source.totalBonus - ctx._source.totalUsed - ctx._source.totalExpired;`,
                lang: "painless",
                params: { totalBonus: zombieLiabilityData.totalBonus, totalUsed: zombieLiabilityData.totalUsed, totalExpired: zombieLiabilityData.totalExpired },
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
}

module.exports = ZombieLiabilityCommand;