const moment = require('moment');
const _ = require('lodash');
const Command = require('../../../../command');
const indicesNameService = require('../../../../../../indices-name-service');
const config = require('../../../../../../../config');
const { TIME_FRAME_FORMAT } = require('../../../../../../../source/subscribe-constants');

indicesNameService.setMaxSizeCache(5000);
const FISH_EVENT_HISTORY_INDEX = config.ES_PREFIX + 'fish-event-history';
const VALIDATE_BIG_MOM_REWARD_INFO = {
  LEVEL_RECEIVE_REWARD: [1,4,7,10]
}
const TITLE_ERROR = 'FishBigMomEventCommand VALIDATE';

class FishBigMomEventCommand extends Command {
    constructor({ data }) {
      super({ data, type: 'fish-event-history' });
    }

    async execute() {
        return this._buildEsQuery();
    }

    _buildEsQuery() {
        const bigMomRewardModel = _.get(this, 'data.msg', {});
        return [
            { "index": { "_index": this._getIndexName(), "_id": this._getDocumentId(bigMomRewardModel) } },
            bigMomRewardModel
        ];
    }

    getRedisKey(timeFormat) {
      const redisTimeFormat = timeFormat || 'YYYY-MM-DD-HH';
      return `${this.type}-count-${moment(this.getData().timestamp).format(redisTimeFormat)}`
    }

    _getIndexName() {
      return FISH_EVENT_HISTORY_INDEX;
    }

    _getDocumentId(fishGameResult) {
      return `${fishGameResult.serviceId}-${fishGameResult.eventId}-${fishGameResult.userId}-${fishGameResult.timestamp}`;
    }

    validateExitField(data) {
      if (!data.serviceId) {
        throw new Error(
          `${TITLE_ERROR} Missing serviceId in log: \n ${JSON.stringify(
            fishResult
          )}`
        );
      }

      if (!data.eventId) {
        throw new Error(
          `${TITLE_ERROR} Missing eventId in log: \n ${JSON.stringify(
            fishResult
          )}`
        );
      }

      if (!data.userId) {
        throw new Error(
          `${TITLE_ERROR} Missing userId in log: \n ${JSON.stringify(
            fishResult
          )}`
        );
      }

      if (!data.timestamp) {
        throw new Error(
          `${TITLE_ERROR} Missing timestamp in log: \n ${JSON.stringify(
            fishResult
          )}`
        );
      }

      if (!data.sessionId) {
        throw new Error(
          `${TITLE_ERROR} Missing sessionId in log: \n ${JSON.stringify(
            fishResult
          )}`
        );
      }

      if (!data.metaData) {
        throw new Error(
          `${TITLE_ERROR} Missing metaData in log: \n ${JSON.stringify(
            fishResult
          )}`
        );
      }

      if (data.metaData && !data.metaData.score) {
        throw new Error(
          `${TITLE_ERROR} Missing  metaData.score in log: \n ${JSON.stringify(
            fishResult
          )}`
        );
      }

      if (data.metaData && !data.metaData.mScore) {
        throw new Error(
          `${TITLE_ERROR} Missing  metaData.score in log: \n ${JSON.stringify(
            fishResult
          )}`
        );
      }

      if (data.metaData && !data.metaData.treasureChestLv) {
        throw new Error(
          `${TITLE_ERROR} Missing  metaData.treasureChestLv in log: \n ${JSON.stringify(
            fishResult
          )}`
        );
      }

      if (data.metaData.score > data.metaData.mScore) {
        throw new Error(
          `${TITLE_ERROR} Logic:  metaData.score cant be bigger than field metaData.score  in log: \n ${JSON.stringify(
            fishResult
          )}`
        );
      }
    }

    validateLogicReceiveReward(data) {
      // Note: validate after function validateExitField()
      if (VALIDATE_BIG_MOM_REWARD_INFO.LEVEL_RECEIVE_REWARD.includes(data.metaData.treasureChestLv)) {
        // check exit field if have reward
        if (!data.metaData.winAmt) {
          throw new Error(
            `${TITLE_ERROR} Missing : Have reward but missing metaData.winAmt in log: \n ${JSON.stringify(
              fishResult
            )}`
          );
        }
        // check array reward
        if (data.metaData && (!data.metaData.erwBM || !_.isEmpty(data.metaData.erwBM))) {
          throw new Error(
            `${TITLE_ERROR} Missing  metaData.erwBM in log: \n ${JSON.stringify(
              fishResult
            )}`
          );
        }
        // check logic winAmount
        const winAmount = 0;
        const totalWinAmount = (data.metaData.erwBM || []).reduce((prev, curr) => {
          if (curr.type === 'gold') { 
            return prev + (curr.payout * curr.count);
          }
          return prev + 0;
        }, winAmount);      
        
        if (data.metaData.winAmt !== data.winAmt) {
          throw new Error(
            `${TITLE_ERROR} Logic winAmt: Diff data.winAmt with totalWinAmt in data.metaData.erwBM in log: \n ${JSON.stringify(
              fishResult
            )}`
          );
        }

        if (totalWinAmount !== data.winAmt) {
          throw new Error(
            `${TITLE_ERROR} Logic winAmt: Diff data.winAmt with totalWinAmt in data.metaData.erwBM in log: \n ${JSON.stringify(
              fishResult
            )}`
          );
        }
      }
    }

    validateData() {
      const data = this.data;
      this.validateExitField(data);
      this.validateLogicReceiveReward(data);
      return true;
    }

}

module.exports = FishBigMomEventCommand;