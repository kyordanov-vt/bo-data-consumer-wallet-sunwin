const jsonUtil = require('../../util/json-util');
const userIdTranformer = require('../common/user-id-transformer');
/**
 * 
 * @param {*} objLog = {type : "request", userId, ...};
 */
const transform = async (objLog) => {
    objLog = await userIdTranformer.transform(objLog, ['userId']);
    jsonUtil.updateField(objLog, ['data', 'data', 'data', 'token'], 'bbb');
    return objLog;
}

module.exports = {
    transform
}