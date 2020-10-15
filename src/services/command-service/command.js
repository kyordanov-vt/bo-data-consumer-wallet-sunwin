const _ = require('lodash');
const ERROR_PROCESS_TYPE = {
    ACCEPTABLE: 'acceptable',
    RETRYABLE: 'retryable',
    FAIL: 'fail'
}

class Command {
    constructor(init) {
        Object.assign(this, {
            data: _.get(init, 'data', {}),
            retryNumber: _.get(init, 'retryNumber', 0),
            type: _.get(init, 'type')
        });
    }

    isValid() {
        return _.get(this, 'isValid', data && !!data.msg);
    }

    execute() {
        throw new Error('Need implement this function - execute.');
    }

    getData() {
        return this.data;
    }

    getRedisKey() {
        throw new Error('Need implement this function - getRedisKey.');
    }

    increaseRetryNumber() {
        this.retryNumber += 1;
    }

    processErr(error) {
        return ERROR_PROCESS_TYPE.FAIL;
    }

}

Command.ERROR_PROCESS_TYPE = ERROR_PROCESS_TYPE;

module.exports = Command;