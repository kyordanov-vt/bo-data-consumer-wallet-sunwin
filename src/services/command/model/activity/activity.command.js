const moment = require('moment');
const _ = require('lodash');
const Command = require('../command');
const indicesNameService = require('../../../indices-name-service');
const config = require('../../../../config');
const { TIME_FRAME_FORMAT } = require('../../../../source/subscribe-constants');

indicesNameService.setMaxSizeCache(5000);
const CHAT_RESULT_INDEX_PREFIX = config.ES_PREFIX + 'activity-log-';
const INDEX_TIME_FRAME_FORMAT = TIME_FRAME_FORMAT.WEEK;

class ActivityCommand extends Command {
    constructor({ data }) {
        super({ data, type: 'activity-log' });
    }

    async execute() {
        return this._buildEsQuery();
    }

    _buildEsQuery() {
        const activityData = this.data;
        
        return [
            { "index": { "_index": this._getIndexName(activityData.time), "_id": randomIdGen() } },
            activityData
        ];
    }

    getRedisKey(timeFormat) {
        const redisTimeFormat = timeFormat || 'YYYY-MM-DD-HH';
        return `${this.type}-${moment(this.getData().timestamp).format(redisTimeFormat)}`
    }

    //
    _getIndexName(timestamp) {
        return indicesNameService.buildIndexName(CHAT_RESULT_INDEX_PREFIX, timestamp, INDEX_TIME_FRAME_FORMAT);
    }
    _getDocumentId() {
        return `${activityData.actorId}-${activityData.time}`;
    }
}

function randomIdGen() {
    const S4 = function() {
       return (((1+Math.random())*0x10000)|0).toString(16).substring(1);
    };
    return (S4()+S4()+"-"+S4()+"-"+S4()+"-"+S4()+"-"+S4()+S4()+S4());
}

module.exports = ActivityCommand;