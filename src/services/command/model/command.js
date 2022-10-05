const _ = require('lodash');
const ERROR_PROCESS_TYPE = {
    ACCEPTABLE: 'acceptable',
    RETRYABLE: 'retryable',
    RETRY_AND_DELAY: 'retry_and_delay',
    FAIL: 'fail'
}

const ERROR_RETRY_AND_DELAY = [
    'es_rejected_execution_exception',
    'version_conflict_engine_exception'
];

const config = require('../../../config');

class Command {
    constructor(init) {
        Object.assign(this, {
            data: _.get(init, 'data', {}),
            retryNumber: _.get(init, 'retryNumber', 0),
            type: _.get(init, 'type')
        });
    }

    isValid() {
        return !!this.data.msg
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

    async processDone() {
        // do nothing
    }

    processErr(error) {
        return ERROR_PROCESS_TYPE.FAIL;
    }

    processEsErr(esError) {
        // acceptable

        // retry
        if(ERROR_RETRY_AND_DELAY.includes(esError.type)) {
          return Command.ERROR_PROCESS_TYPE.RETRY_AND_DELAY;
        }

        if(this.retryNumber < config.MAX_RETRY_NUMBER) {
          this.increaseRetryNumber();
          return Command.ERROR_PROCESS_TYPE.RETRYABLE;
        }

        // fail
        return Command.ERROR_PROCESS_TYPE.FAIL;
    }

    getKafkaId() {
        if (this.data && this.data.rawMsg) {
            const {topic, partition, offset} = this.data.rawMsg;
            return `${topic}-${partition}-${offset}`;
        } else {
            return '';
        }
    }

    validateData() {
        return true;
    }

    getCommandName() {
        return 'Command';
    }
}

Command.ERROR_PROCESS_TYPE = ERROR_PROCESS_TYPE;

module.exports = Command;