const userIdTranformer = require('../common/user-id-transformer');

/**
 * 
 * @param {*} objLog = {"userId":"aaa","type":"response","data":{"event":"state-updated","serviceId":"9996","channelType":"private","eventId":"132f7d86-7ac8-4d7d-8384-f6a9de130e88","svt":1581052242012,"data":{"9996":{"data":{"id":"7b0a979d-43f7-4ec6-b42f-5e064026bc78","userId":"user4","serviceId":"9996","commandId":"feb17470aa634f96a231b15ab3c2d787","version":1,"betDenom":50,"matrix":["6","5","8","6","6","3","9","R","A","9","7","8","9","6","8"],"freeSpinRemain":1,"freeSpinCount":1,"isFinished":false,"lastEvent":{"normalSpinResult":{"matrix":["6","5","8","6","6","3","9","R","A","9","7","8","9","6","8"],"freeSpin":1},"commandId":"feb17470aa634f96a231b15ab3c2d787"},"stateType":"9996"}}}},"timestamp":"2020-02-07T05:10:42.012+0000"}
 */
const transform = async (objLog) => {
    let {serviceId, event} = objLog.data;

    if (event == 'state-updated') {
        objLog = await userIdTranformer.transform(objLog, ['data', 'data', serviceId, 'data', 'userId']);
    }

    return objLog;
}

module.exports = {
    transform
}