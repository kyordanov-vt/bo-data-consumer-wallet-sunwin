const redisClient = require('../lib/redis-client');
const MemoryCache = require('../utils/memory-cache');
const moment = require('moment');
const indexNameCache = new MemoryCache(2000);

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
    return indexPrefix + moment(timestamp).format(timeFormat);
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

function setMaxSizeCache(maxSize) {
    indexNameCache.setMaxSize(maxSize);
}


module.exports = {
    getIndexName,
    setMaxSizeCache,
    buildIndexName,
    cachedIndexName,
    getCachedIndexName,
    clearCachedIndexName,
}