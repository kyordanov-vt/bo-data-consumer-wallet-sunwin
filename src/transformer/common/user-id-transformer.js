const jsonUtil = require('../../util/json-util');
/**
 * @param {*} objLog = {}
 * @param {*} userIdPath = []. ex: ['data','payload', 'userId']
 */
const transform = async (objLog, userIdPath) => {
    jsonUtil.updateField(objLog, userIdPath, 'aaa');
    return objLog;
}

module.exports = {
    transform
}