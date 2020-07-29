const moment = require('moment');
const redisClient = require('../lib/redis-client');


async function getCountMessageProduceLast1HourFromNow(key) {
    return getCountMessageProduce(moment().subtract(1, 'hours').valueOf(),key);  
}

async function getCountMessageProduceLast1Hour(timestamp,key) {
    return getCountMessageProduce(moment(timestamp).subtract(1, 'hours').valueOf(),key);  
}

async function getCountMessageProduce(timestamp,key) {
    // get count message by hour time frame
    let timeFrame = key +  moment(timestamp).format('YYYY-MM-DD-HH');
    return await redisClient.getAsync(timeFrame);
}


module.exports = {
    getCountMessageProduce,
    getCountMessageProduceLast1HourFromNow, getCountMessageProduceLast1Hour,
}
