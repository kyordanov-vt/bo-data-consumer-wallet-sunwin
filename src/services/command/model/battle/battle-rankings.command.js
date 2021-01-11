const moment = require('moment');
const _ = require('lodash');
const Command = require('../command');
const indicesNameService = require('../../../indices-name-service');
const config = require('../../../../config');

indicesNameService.setMaxSizeCache(5000);
const BATTLE_RANKINGS_INDEX_PREFIX = config.ES_PREFIX + 'battle-rankings';

class BattleRankingCommand extends Command {
    cconstructor({ data }) {
        super({ data, type: 'battle-rankings-count' });
    }

    async execute() {
        return this._buildEsQuery();
    }

    _buildEsQuery() {
        const battleRankings = _.get(this, 'data.msg', {});
        
        return [
            { 
                "update": { "_index": this._getIndexName(), "_id": this._getDocumentId(battleRankings)} 
            },
            {
                script: {
                    source: `if (params.lastStatus == 'win'){ ctx._source.countWinChain = ctx._source.countWinChain + 1 } else {ctx._source.countWinChain = 0} ctx._source.lastStatus = params.lastStatus; if (ctx._source.countWinChain > ctx._source.countMaxWinChain ){ctx._source.countMaxWinChain = ctx._source.countWinChain}`,
                    lang: "painless",
                    params: { 
                        lastStatus: battleRankings.status,
                     },
                  },
                  upsert: {
                      serviceId: battleRankings.serviceId,
                      fighterId: battleRankings.fighterId,
                      lastStatus: battleRankings.status,
                      countWinChain: battleRankings.countWinChain,
                      countMaxWinChain: battleRankings.countWinChainMax,
                      wt: battleRankings.wt
                  }
            }
        ];
    }

    getRedisKey(timeFormat) {
        const redisTimeFormat = timeFormat || 'YYYY-MM-DD-HH';
        return `${this.type}-${moment(this.getData().timestamp).format(redisTimeFormat)}`
    }

    //
    _getIndexName() {
        return BATTLE_RANKINGS_INDEX_PREFIX
    }
    _getDocumentId(battleRankings) {
        return `${battleRankings.fighterId}-${battleRankings.wt}-${battleRankings.serviceId}`;
    }
}

module.exports = BattleRankingCommand;