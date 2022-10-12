const moment = require('moment');
const _ = require('lodash');
const Command = require('../command');
const indicesNameService = require('../../../indices-name-service');
const config = require('../../../../config');
const { TIME_FRAME_FORMAT } = require('../../../../source/subscribe-constants');
const VERSION_USER_PROMOTION = '1.0.0';

indicesNameService.setMaxSizeCache(5000);
const USER_PROMOTION_INDEX_NAME = config.ES_PREFIX + 'user-promotion-';
const INDEX_TIME_FRAME_FORMAT = TIME_FRAME_FORMAT.MONTH;

class UserPromotionCommand extends Command {
  constructor({ data }) {
    super({ data, type: 'user-promotion' });
  }

  async execute() {
    return this._buildEsQuery();
  }

  _buildEsQuery() {
    const userPromotionModel = _.get(this, 'data.msg', {});
    return [
      {
        update: {
          _index: this._getIndexName(userPromotionModel.updatedAt),
          _id: this._getDocumentId(userPromotionModel),
        },
      },
      {
        script: {
          source: `
                if (ctx._source.updatedAt == null || ctx._source.updatedAt < params.updatedAt) {
                    ctx._source.totalBet = (double) ctx._source.totalBet + (double) params.totalBet; 
                    ctx._source.totalWin = (double)  ctx._source.totalWin + (double) params.totalWin;
                    ctx._source.count = (double)  ctx._source.count + (double) params.count;
                    ctx._source.updatedAt = params.updatedAt;
                    ctx._source.remain = params.remain;
                    ctx._source.userBrand = params.userBrand;
                    ctx._source.userType = params.userType;
                    ctx._source.displayName = params.displayName;
                    ctx._source.betId = params.betId;
                    ctx._source.betAmount = params.betAmount;
                    ctx._source.metaData = params.metaData;
                }
                if (ctx._source.createdAt == null) ctx._source.createdAt = params.createdAt;`,
          lang: 'painless',
          params: {
            totalBet: userPromotionModel.totalBet,
            totalWin: userPromotionModel.totalWin,
            createdAt: userPromotionModel.createdAt,
            updatedAt: userPromotionModel.updatedAt,
            count: userPromotionModel.count,
            remain: userPromotionModel.remain,
            userBrand: userPromotionModel.userBrand,
            userType: !userPromotionModel.userType
              ? 'user'
              : userPromotionModel.userType.toLowerCase(),
            displayName: userPromotionModel.displayName,
            betId: userPromotionModel.betId,
            betAmount: userPromotionModel.betAmount,
            metaData: userPromotionModel.metaData,
          },
        },
        upsert: {
          serviceId: userPromotionModel.serviceId,
          userId: userPromotionModel.userId,
          userBrand: userPromotionModel.userBrand,
          userType: !userPromotionModel.userType
            ? 'user'
            : userPromotionModel.userType.toLowerCase(),
          displayName: userPromotionModel.displayName,
          promotionCode: userPromotionModel.promotionCode,
          totalBet: userPromotionModel.totalBet,
          totalWin: userPromotionModel.totalWin,
          metaData: userPromotionModel.metaData,
          updatedAt: userPromotionModel.updatedAt,
          createdAt: userPromotionModel.createdAt,
          remain: userPromotionModel.remain,
          count: userPromotionModel.count,
          betId: userPromotionModel.betId,
          betAmount: userPromotionModel.betAmount,
        },
      },
    ];
  }

  getRedisKey(timeFormat) {
    const redisTimeFormat = timeFormat || 'YYYY-MM-DD-HH';
    return `${this.type}-count-${moment(this.getData().timestamp).format(redisTimeFormat)}`;
  }

  _getIndexName(timestamp) {
    return indicesNameService.buildIndexName(
      USER_PROMOTION_INDEX_NAME,
      timestamp,
      INDEX_TIME_FRAME_FORMAT
    );
  }

  _getDocumentId(userpromotion) {
    return `${userpromotion.serviceId}-${userpromotion.promotionCode}-${userpromotion.userId}-${VERSION_USER_PROMOTION}`;
  }
}

module.exports = UserPromotionCommand;
