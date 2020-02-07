const socketRequestLog = require('./socket-request-log');
const socketResponseLog = require('./socket-response-log');

/**
 * 
 * @param {*} objLog = {type : "request/response", userId...};
 */
const transform =  async (objLog) => {
    if (objLog.type == 'request') {
        objLog  = await socketRequestLog.transform(objLog);
    } else if (objLog.type == 'response') {
        objLog = await socketResponseLog.transform(objLog);
    }

    return objLog;
}

module.exports = {
    transform
}