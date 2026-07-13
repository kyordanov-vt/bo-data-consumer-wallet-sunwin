const moment = require('moment');
const _ = require('lodash');
const Command = require('../../../../command');
const indicesNameService = require('../../../../../../indices-name-service');
const config = require('../../../../../../../config');
const { TIME_FRAME_FORMAT } = require('../../../../../../../source/subscribe-constants');
const { format } = require('logform');

indicesNameService.setMaxSizeCache(5000);
const FISH_EVENT_HISTORY_INDEX = config.ES_PREFIX + 'fish-event-history';
const TITLE_ERROR = 'FishOsechiEventCommand VALIDATE';
const VALIDATE_OSECHI_INFO = {
  ID_ITEM_REWARD: [ 'osechi-phat-loc', 'osechi-an-khang', 'osechi-van-phuc', 'osechi-dai-phuc']
}
class FishOsechiEventCommand extends Command {
    constructor({ data }) {
      super({ data, type: 'fish-event-history' });
    }

    async execute() {
        return this._buildEsQuery();
    }

    _buildEsQuery() {
        const osechiModel = _.get(this, 'data.msg', {});
        return [
            { "index": { "_index": this._getIndexName(), "_id": this._getDocumentId(osechiModel) } },
            osechiModel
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

      if (!data.userId) {
        throw new Error(
          `${TITLE_ERROR} Missing userId in log: \n ${JSON.stringify(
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
          `${TITLE_ERROR} Missing metaData.score in log: \n ${JSON.stringify(
            fishResult
          )}`
        );
      }

      if (data.metaData && !data.metaData.mScore) {
        throw new Error(
          `${TITLE_ERROR} Missing metaData.score in log: \n ${JSON.stringify(
            fishResult
          )}`
        );
      }

      if (data.metaData && !data.metaData.treasureChestLv) {
        throw new Error(
          `${TITLE_ERROR} Missing metaData.treasureChestLv in log: \n ${JSON.stringify(
            fishResult
          )}`
        );
      }

      if (data.metaData.score > data.metaData.mScore) {
        throw new Error(
          `${TITLE_ERROR} Logic: metaData.score cant be bigger than field metaData.score  in log: \n ${JSON.stringify(
            fishResult
          )}`
        );
      }

      if (data.metaData && (!data.metaData.erwOsechi || !_.isEmpty(data.metaData.erwOsechi))) {
        throw new Error(
          `${TITLE_ERROR} Missing metaData.erwOsechi in log: \n ${JSON.stringify(
            fishResult
          )}`
        );
      }
      // valide osechi item
      data.metaData.erwOsechi.forEach(osechiInfo=>{
        if (!osechiInfo.id) {
          throw new Error(
            `${TITLE_ERROR} Missing osechi id  in metaData.erwOsechi[]  in log: \n ${JSON.stringify(
              fishResult
            )}`
          );
        }

        if (!osechiInfo.type) {
          throw new Error(
            `${TITLE_ERROR} Missing osechi type  in metaData.erwOsechi[]  in log: \n ${JSON.stringify(
              fishResult
            )}`
          );
        }

        if (!osechiInfo.amount) {
          throw new Error(
            `${TITLE_ERROR} Missing osechi amount  in metaData.erwOsechi[]  in log: \n ${JSON.stringify(
              fishResult
            )}`
          );
        }

        if (!osechiInfo.count) {
          throw new Error(
            `${TITLE_ERROR} Missing osechi count  in metaData.erwOsechi[]  in log: \n ${JSON.stringify(
              fishResult
            )}`
          );
        }
        if (!VALIDATE_OSECHI_INFO.ID_ITEM_REWARD.includes(osechiInfo.id)) {
          throw new Error(
            `${TITLE_ERROR} Exit osechi id  in log: \n ${JSON.stringify(
              fishResult
            )}`
          );
        }
      })
      
    }

    validateLogicReceiveReward(data) {
      // check logic winAmount
      const winAmount = 0;
      const totalWinAmount = (data.metaData.erwBM || []).reduce((prev, curr) => {
        if (curr.type === 'gold') { 
          return prev + (curr.payout * curr.count);
        }
        return prev + 0;
      }, winAmount);      
      if (totalWinAmount > 0 && !data.metaData.winAmt) {
        throw new Error(
          `${TITLE_ERROR} Missing : Have reward but missing metaData.winAmt in log: \n ${JSON.stringify(
            fishResult
          )}`
        );
      }
      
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
    validateData() {
      const data = this.data;
      this.validateExitField(data);
      this.validateLogicReceiveReward(data);
      return true;
    }
}

module.exports = FishOsechiEventCommand;