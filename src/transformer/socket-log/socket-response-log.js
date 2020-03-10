const userIdTranformer = require('../common/user-id-transformer');
const socketResponseSlotTransformer = require('./socket-response-log-slot');

const SLOT_SERVICE_ID_PREFIX = '9';

/**
 * 
 * @param {*} objLog = {type : "request", userId, ...};
 */
const transform = async (objLog) => {
    objLog = await userIdTranformer.transform(objLog, ['userId']);

    let {event, serviceId, channelType} = objLog.data;
    if (channelType == 'private' && (serviceId.startsWith(SLOT_SERVICE_ID_PREFIX) || serviceId === '5999')) {
        objLog = await socketResponseSlotTransformer.transform(objLog);
    }
    return objLog;
}

module.exports = {
    transform
}