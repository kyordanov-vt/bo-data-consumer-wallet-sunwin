const Command = require('../command');
const indicesNameService = require('../../../indices-name-service');
const moment = require('moment');
const _ = require('lodash');
const config = require('../../../../config');

indicesNameService.setMaxSizeCache(5000);

const { TIME_FRAME_FORMAT } = require('../../../../source/subscribe-constants');
const ZOMBIE_RESULT_INDEX_PREFIX = config.ES_PREFIX + 'zombie-top-winner-';
const INDEX_TIME_FRAME_FORMAT = TIME_FRAME_FORMAT.MONTH;

class ZombieTopWinnerCommand extends Command {
    constructor({ data }) {
        super({ data, type: 'zombie-top-winner-count' });
    }

    async execute() {
        return this._buildEsQuery();
    }

    _buildEsQuery() {
        const zombieTopWinnerResult = _.get(this, 'data.msg', {});
        return [
          {
            update: {
              _index: this._getIndexName(zombieTopWinnerResult.dt),
              _id: this._getDocumentId(zombieTopWinnerResult.serviceId, zombieTopWinnerResult.userId, zombieTopWinnerResult.dt,zombieTopWinnerResult.betId,zombieTopWinnerResult.zombieKind,zombieTopWinnerResult.roomKind),
              routing: zombieTopWinnerResult.serviceId,
            },
          },
          {
            script: {
              source: `ctx._source.totalBet = (double) ctx._source.totalBet + (double) params.totalBet; ctx._source.totalWin = (double) ctx._source.totalWin + (double) params.totalWin; ctx._source.totalWinLoss =(double) ctx._source.totalWinLoss + (double)params.totalWinLoss; ctx._source.count =(double) ctx._source.count + (double)params.count; ctx._source.countWin = (double)ctx._source.countWin + (double)params.countWin`,
              lang: "painless",
              params: { totalBet: zombieTopWinnerResult.totalBet, totalWin: zombieTopWinnerResult.totalWin, totalWinLoss: zombieTopWinnerResult.totalWinLoss, count: zombieTopWinnerResult.count, countWin: zombieTopWinnerResult.countWin },
            },
            upsert: {
              serviceId : zombieTopWinnerResult.serviceId,
              userId : zombieTopWinnerResult.userId,
              userType : zombieTopWinnerResult.userType,
              dt : zombieTopWinnerResult.dt,
              totalBet : zombieTopWinnerResult.totalBet,
              totalWin : zombieTopWinnerResult.totalWin,
              totalWinLoss : zombieTopWinnerResult.totalWinLoss,
              betId : zombieTopWinnerResult.betId,
              roomKind : zombieTopWinnerResult.roomKind,
              countWin : zombieTopWinnerResult.countWin,
              count : zombieTopWinnerResult.count,
              zombieKind : zombieTopWinnerResult.zombieKind
            }
          },
        ]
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
        return indicesNameService.buildIndexName(ZOMBIE_RESULT_INDEX_PREFIX, timestamp, INDEX_TIME_FRAME_FORMAT);
    }

    _getDocumentId(serviceId, userId, dt,betId,zombieId,roomKind) {
        return `${userId}-${serviceId}-${dt}-${zombieId}-${betId}-${roomKind}`;
    }
}

module.exports = ZombieTopWinnerCommand;