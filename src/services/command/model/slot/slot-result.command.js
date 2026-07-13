const moment = require('moment');
const _ = require('lodash');
const Command = require('../command');
const indicesNameService = require('../../../indices-name-service');
const config = require('../../../../config');
const { TIME_FRAME_FORMAT } = require('../../../../source/subscribe-constants');

indicesNameService.setMaxSizeCache(5000);
const SLOT_RESULT_INDEX_PREFIX = config.ES_PREFIX + 'slot-result-';
const INDEX_TIME_FRAME_FORMAT = TIME_FRAME_FORMAT.WEEK;

class SlotResultCommand extends Command {
    constructor({ data }) {
        super({ data, type: 'slot-result-count' });
    }

    async execute() {
      return this._buildEsQuery();
    }

    _buildEsQuery() {
        const slotResult = _.get(this, 'data.msg', {});
        const data = {
            sessionId: slotResult.sessionId,
            serviceId: slotResult.serviceId,
            tableId: slotResult.tableId,
            timestamp: slotResult.timestamp,
            sessionStatus: slotResult.sessionStatus,
            userId: slotResult.userId,
            userType: slotResult.userType,
            userBrand: slotResult.userBrand,
            displayName: slotResult.displayName,
            avatar: slotResult.avatar,
            betId: slotResult.betId,
            extraBet: slotResult.extraBet,
            baseBet: slotResult.baseBet,
            walletOption: slotResult.walletOption,
            totalBetAmount: slotResult.totalBetAmount,
            totalWinAmount: slotResult.totalWinAmount,
            totalWinloss: slotResult.totalWinloss,
            totalNormalWinAmount: slotResult.totalNormalWinAmount,
            totalFreeWinAmount: slotResult.totalFreeWinAmount,
            totalBonusWinAmount: slotResult.totalBonusWinAmount,
            totalJpWinAmount: slotResult.totalJpWinAmount,
            totalJpBonusAmount: slotResult.totalJpBonusAmount,
            totalJpWinIds: slotResult.totalJpWinIds,
            bettingLines: slotResult.bettingLines,
            betDenom: slotResult.betDenom,
            freeGameTotal: slotResult.freeGameTotal,
            bonusGameTotal: slotResult.bonusGameTotal,
            promotion: slotResult.promotion,
            psRefId : slotResult.psRefId,
            level : slotResult.level,
            selectedOption: slotResult.selectedOption,
            jackpotInfo: slotResult.jackpotInfo,
            jpInfoAmt: slotResult.jpInfoAmt,
            scatterAmount: slotResult.scatterAmount,
            metaData: slotResult.metaData,
            winType: slotResult.winType,
            quest: slotResult.quest,
            groupType: slotResult.groupType,
            isSkipped: slotResult.isSkipped,
            isWinEvent: slotResult.isWinEvent,
            isExternalRandom: slotResult.isExternalRandom,
            logVersion: slotResult.logVersion,
            env: slotResult.env,
            ssid: slotResult.ssid,
            currency: slotResult.currency,
            lang: slotResult.lang,
            userLevel: slotResult.userLevel,
          };
          
          return [
            {
              update: {
                _index: this._getIndexName(data.timestamp),
                _id: slotResult.sessionId
              },
            },
            {
              script: {
                source: `if (ctx._source.timestamp <= params.data.timestamp) { 
                    def source =  ctx._source;
                    ctx._source = params.data;
                    if(source.isExternalRandom == false) { 
                        ctx._source.isExternalRandom = false
                    }
                }`,
                lang: "painless",
                params: { data },
              },
              upsert: data
            },
        ];
    }

    getRedisKey(timeFormat) {
        const redisTimeFormat = timeFormat || 'YYYY-MM-DD-HH';
        return `${this.type}-${moment(this.getData().timestamp).format(redisTimeFormat)}`
    }

    //
    _getIndexName(timestamp) { 
        return indicesNameService.buildIndexName(SLOT_RESULT_INDEX_PREFIX, timestamp, INDEX_TIME_FRAME_FORMAT);
    }
}

module.exports = SlotResultCommand;