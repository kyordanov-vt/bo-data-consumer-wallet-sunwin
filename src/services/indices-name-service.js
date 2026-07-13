const redisClient = require('../lib/redis-client');
const MemoryCache = require('../utils/memory-cache');
const moment = require('moment');
const logger = require('../lib/logger');
const indexNameCache = new MemoryCache(10000);

const COUNT_MESSAGE_REDIS_KEY_EXPIRE_TIME = 60 * 5; // 5 minutes

const UNIT_OF_TIME = {
    DATE: 'date',
    WEEK: 'week',
    MONTH: 'month',
};
const UNIT_TIME_MOMENT_FORMAT_MAP = {
    [UNIT_OF_TIME.DATE]: {
      ADD: 'days',
      OUTPUT: 'YYYYMMDD',
    },
    [UNIT_OF_TIME.WEEK]: {
      ADD: 'weeks',
      OUTPUT: 'YYYYWW',
    },
    [UNIT_OF_TIME.MONTH]: {
      ADD: 'months',
      OUTPUT: 'YYYYMM',
    },
};

async function getIndexName(timestamp, docId, indexPrefix = '', timeFormat = 'YYYYMMDD', isForceNew = false) {
    if (isForceNew) {
        let newIndex = indexPrefix + moment(timestamp).format(timeFormat);
        indexNameCache.insert(docId, newIndex);
        redisClient.setAsync(indexPrefix + docId, newIndex);
        return newIndex;
    } else {
        let existingIndex = indexNameCache.get(docId);
        if (existingIndex) {
            return existingIndex;
        } else {
            existingIndex = await redisClient.getAsync(indexPrefix + docId);
            if (existingIndex) {
                indexNameCache.insert(docId, existingIndex);
                return existingIndex;
            } else {
                let newIndex = indexPrefix + moment(timestamp).format(timeFormat);
                indexNameCache.insert(docId, newIndex);
                redisClient.setAsync(indexPrefix + docId, newIndex);
                return newIndex;
            }
        }
    }
}

function buildIndexName(indexPrefix, timestamp, timeFormat){
    const date = moment(timestamp);
    if (timeFormat === UNIT_TIME_MOMENT_FORMAT_MAP[UNIT_OF_TIME.WEEK].OUTPUT && date.format('MM') === '01' && date.format('WW') > '05') {
        const dateOutputFormat = timeFormat.replace('WW', '00');  
        return `${indexPrefix}${date.format(dateOutputFormat)}`;
    } else if (timeFormat === UNIT_TIME_MOMENT_FORMAT_MAP[UNIT_OF_TIME.WEEK].OUTPUT && date.format('MM') === '12' && date.format('WW') === '01') {
        const nextYear = parseInt(date.format('YYYY')) + 1;
        const adjustedFormat = timeFormat.replace('YYYY', nextYear.toString()).replace('WW', '01');
        return `${indexPrefix}${date.format(adjustedFormat)}`;
    } else {
        return `${indexPrefix}${date.format(timeFormat)}`;
    }
}

function getIndices(startDate, endDate, unitOfTime, indexPrimary) {
    const indices = [];
    const momentAddFormat = UNIT_TIME_MOMENT_FORMAT_MAP[UNIT_OF_TIME.DATE].ADD;
    const momentOutputFormat = UNIT_TIME_MOMENT_FORMAT_MAP[unitOfTime].OUTPUT;
    const pushIndex = (date) => {
        let index;
        if (unitOfTime === UNIT_OF_TIME.WEEK && date.format('MM') === '01' && date.format('WW') > '05') {
            const dateOutputFormat = momentOutputFormat.replace('WW', '00');  
            index = `${indexPrimary}${date.format(dateOutputFormat)}`;
        } else {
            if (unitOfTime === UNIT_OF_TIME.WEEK && date.format('MM') === '12' && date.format('WW') === '01') {
                const nextYear = parseInt(date.format('YYYY')) + 1;
                const adjustedFormat = momentOutputFormat.replace('YYYY', nextYear.toString()).replace('WW', '01');
                index = `${indexPrimary}${date.format(adjustedFormat)}`;
            } else {
                index = `${indexPrimary}${date.format(momentOutputFormat)}`;
            }
        }

        if (!indices.includes(index)) {
            indices.push(index);
        }
    };
  
    if (startDate && endDate && startDate !== 'all' && endDate !== 'all') {
      const startDateUTC = moment(startDate);
      const endDateUTC = moment(endDate);
  
      pushIndex(startDateUTC);
  
      while (startDateUTC.add(1, momentAddFormat).diff(endDateUTC, 'date') < 0) {
        pushIndex(startDateUTC);
      }
  
      pushIndex(endDateUTC);
    } else {
      indices.push(indexPrimary);
    }
    return indices;
}

async function cachedIndexName(docId, indexName) {
    indexNameCache.insert(docId, indexName);
    await redisClient.setAsync(docId, indexName);
}

async function getCachedIndexName(docId) {
    if (indexNameCache.exists(docId)) {
        return indexNameCache.get(docId);
    } else {
        return await redisClient.getAsync(docId);
    }
}

async function clearCachedIndexName(docId) {
    await redisClient.delAsync(docId);
}

async function clearCachedIndexNameTimeout(docId) {
    await redisClient.expireAsync(docId, COUNT_MESSAGE_REDIS_KEY_EXPIRE_TIME);
}

function setMaxSizeCache(maxSize) {
    indexNameCache.setMaxSize(maxSize);
}


module.exports = {
    UNIT_OF_TIME,
    getIndices,
    getIndexName,
    setMaxSizeCache,
    buildIndexName,
    cachedIndexName,
    getCachedIndexName,
    clearCachedIndexName,
    clearCachedIndexNameTimeout,
}
