const CommandManager = require('./command-manager');
const _ = require('lodash');
const config = require('../../../config');
const NB_PROCESS_MSG = 50;
const INTERVAL_PROCESS_TIME = 2000;

class NoBufferCommandsManager extends CommandManager {
    constructor(init) {
        super({
            numberProcessMessages: _.get(init, 'numberProcessMessages', NB_PROCESS_MSG),
            intervalProcessTime: _.get(init, 'intervalProcessTime', INTERVAL_PROCESS_TIME)
        });
        this.name = "NoBufferCommand";
    };

    _batchProcess(commands) {
        return this.batchEsProcess(commands)
    }

    _checkAvailableProcess() {
        return this._commandQueue.length > 0;
    }
}

module.exports = new NoBufferCommandsManager({
    numberProcessMessages: config.NB_PROCESS_MSG,
    intervalProcessTime: config.INTERVAL_PROCESS_TIME,
});