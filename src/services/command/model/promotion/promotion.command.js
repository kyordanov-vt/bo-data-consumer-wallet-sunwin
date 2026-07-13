const moment = require('moment');
const _ = require('lodash');
const Command = require('../command');
const indicesNameService = require('../../../indices-name-service');
const config = require('../../../../config');
const { TIME_FRAME_FORMAT } = require('../../../../source/subscribe-constants');
const VERSION_USER_PROMOTION = '1.0.0';

indicesNameService.setMaxSizeCache(5000);
const PROMOTION_RESULT_INDEX_PREFIX = config.ES_PREFIX + 'promotion-';
const USER_PROMOTION_INDEX_NAME = config.ES_PREFIX + 'user-promotion-';
const INDEX_TIME_FRAME_FORMAT_WEEK = TIME_FRAME_FORMAT.WEEK;
const INDEX_TIME_FRAME_FORMAT_MONTH = TIME_FRAME_FORMAT.MONTH;

class PromotionCommand extends Command {
  constructor({ data }) {
    super({ data, type: 'promotion-count' });
  }

  async execute() {
    return this._buildEsQuery();
  }

  _buildEsQuery() {
    const promotionMessage = _.get(this, 'data.msg', {});
    return [
      {
        index: {
          _index: this._getIndexName(promotionMessage.timeUTC),
          _id: this._getDocumentId(promotionMessage),
        },
      },
      promotionMessage,
    ];
  }

  getRedisKey(timeFormat) {
    const redisTimeFormat = timeFormat || 'YYYY-MM-DD-HH';
    return `${this.type}-${moment(this.getData().timestamp).format(redisTimeFormat)}`;
  }

  _getIndexName(timestamp) {
    return indicesNameService.buildIndexName(
      PROMOTION_RESULT_INDEX_PREFIX,
      timestamp,
      INDEX_TIME_FRAME_FORMAT_WEEK
    );
  }
  _getDocumentId(promotionMessage) {
    return `${promotionMessage.action}-${promotionMessage.commandId}-${promotionMessage.serviceId}-${promotionMessage.userId}-${promotionMessage.timeUTC}`;
  }
}

class PromotionUserUpdateCommand extends Command {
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
          ctx._source.countBind = params.countBind;
          if (ctx._source.updatedAt == null || ctx._source.updatedAt < params.updatedAt) {
            ctx._source.remain = params.remain;
            ctx._source.updatedAt = params.updatedAt;
          }
          `,
          lang: 'painless',
          params: {
            countBind: userPromotionModel.countBind || 0,
            action: userPromotionModel.action,
            updatedAt: userPromotionModel.updatedAt,
            remain: userPromotionModel.detail && userPromotionModel.detail.remain,
          },
        },
        upsert: {
          serviceId: getServiceId(userPromotionModel.serviceId),
          userId: userPromotionModel.userId,
          userBrand: userPromotionModel.userBrand,
          userType: userPromotionModel.userType,
          displayName: userPromotionModel.displayName,
          promotionCode: userPromotionModel.promotionCode,
          totalBet: 0,
          totalWin: 0,
          metaData: {
            total: userPromotionModel.detail.total,
          },
          updatedAt: userPromotionModel.timeUTC || 0,
          createdAt: userPromotionModel.timeUTC || 0,
          remain: userPromotionModel.detail.remain,
          count: 0,
          betId: 0,
          betAmount: userPromotionModel.detail.betAmount || 0,
          countBind: userPromotionModel.countBind || 0,
        },
      },
    ];
  }

  getRedisKey(timeFormat) {
    const redisTimeFormat = timeFormat || 'YYYY-MM-DD-HH';
    return `${this.type}-${moment(this.getData().timestamp).format(redisTimeFormat)}`;
  }

  _getIndexName(timestamp) {
    return indicesNameService.buildIndexName(
      USER_PROMOTION_INDEX_NAME,
      timestamp,
      INDEX_TIME_FRAME_FORMAT_MONTH
    );
  }

  _getDocumentId(userpromotion) {
    return `${getServiceId(userpromotion.serviceId)}-${userpromotion.promotionCode}-${userpromotion.userId}-${VERSION_USER_PROMOTION}`;
  }
}

function getServiceId(serviceId) {
    return serviceId ? serviceId.split('_').pop() : null;
}

module.exports = {
  PromotionCommand,
  PromotionUserUpdateCommand,
};
