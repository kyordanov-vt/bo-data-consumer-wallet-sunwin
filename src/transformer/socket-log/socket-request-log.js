const jsonUtil = require('../../util/json-util');
const userIdTranformer = require('../common/user-id-transformer');
const socketRequestSlotTransformer = require('./socket-request-log-slot');

const SLOT_SERVICE_ID_PREFIX = '9';
/**
 * 
 * @param {*} objLog = {type : "request", userId, ...};
 */
const transform = async (objLog) => {
    objLog = await userIdTranformer.transform(objLog, ['userId']);
    jsonUtil.updateField(objLog, ['data', 'data', 'data', 'token'], 'bbb');

    let serviceId = jsonUtil.getValueField(objLog, ['data', 'data', 'data', 'serviceId']);
    if (serviceId.startsWith(SLOT_SERVICE_ID_PREFIX) || serviceId === '5999') {
        objLog = socketRequestSlotTransformer.transform(objLog);
    }

    return objLog;
}

module.exports = {
    transform
}