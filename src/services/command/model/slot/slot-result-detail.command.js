const _ = require('lodash');
const moment = require('moment');

const config = require('../../../../config');
const { TIME_FRAME_FORMAT } = require('../../../../source/subscribe-constants');
const Command = require('../command');
const indicesNameService = require('../../../indices-name-service');

const INDEX_TIME_FRAME_FORMAT = TIME_FRAME_FORMAT.WEEK;
const SLOT_DETAIL_RESULT_INDEX_PREFIX = config.ES_PREFIX + 'slot-detail-result-';

indicesNameService.setMaxSizeCache(5000);

class SlotResultDetailCommand extends Command {
    constructor({ data }) {
        super({ data, type: 'slot-detail-result-count-' });
    }

    async execute() {
        return this._buildEsQuery();
    }

    async _buildEsQuery() {
      const slotResult = _.get(this, 'data.msg', {});
      return [
        { "index" : {"_index" : this._getIndexName(slotResult.timestamp), "_id" : slotResult.commandId}},
        {
          result : slotResult.result,
          resultMeta : slotResult.resultMeta,
          sessionId : slotResult.sessionId,
          serviceId : slotResult.serviceId,
          tableId : slotResult.tableId,
          commandId : slotResult.commandId,
          mode : slotResult.mode,
          timestamp : slotResult.timestamp,
          matrixFormat : slotResult.matrixFormat,
          matrixName : slotResult.matrixName,
          matrixResult : slotResult.matrixResult, 
          matrix : slotResult.matrix,
          totalWinAmount : slotResult.totalWinAmount,
          totalNormalWinAmount : slotResult.totalNormalWinAmount,
          totalFreeWinAmount : slotResult.totalFreeWinAmount,
          totalBonusWinAmount : slotResult.totalBonusWinAmount,
          winAmount : slotResult.winAmount,
          remainingFreeSpins : slotResult.remainingFreeSpins,
          remainingBonusSpins : slotResult.remainingBonusSpins,
          remainingBonusPlays : slotResult.remainingBonusPlays,
          extraData : slotResult.extraData,
          bettingLines : slotResult.bettingLines,
          betDenom : slotResult.betDenom,
          multiplier : slotResult.multiplier,
          latestWinJackpotInfo : slotResult.latestWinJackpotInfo,
          paylines : slotResult.paylines,
          selectedOption : slotResult.selectedOption,
          userId: slotResult.userId,
          betId: slotResult.betId,
        }
      ]
    }

    getRedisKey(timeFormat) {
      const redisTimeFormat = timeFormat || 'YYYY-MM-DD-HH';
      return `${this.type}-${moment(this.getData().timestamp).format(redisTimeFormat)}`
    }
    
    //
    _getIndexName(timestamp) {
      return indicesNameService.buildIndexName(SLOT_DETAIL_RESULT_INDEX_PREFIX, timestamp, INDEX_TIME_FRAME_FORMAT);
    }
}

module.exports = SlotResultDetailCommand