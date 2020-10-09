const { CommandManager } = require('./command-manager');
const _ = require('lodash');
const config = require('../../config');
const NB_PROCESS_MSG = 50;
const INTERVAL_PROCESS_TIME = 2000;

class ShortCommandsManager extends CommandManager {
    constructor(init) {
        super({
            numberProcessMessages: _.get(init, 'numberProcessMessages', NB_PROCESS_MSG),
            intervalProcessTime: _.get(init, 'intervalProcessTime', INTERVAL_PROCESS_TIME)
        });
    };

    _checkAvailableProcess() {
        return this._commandQueue.length > 0;
    }
}

module.exports = new ShortCommandsManager({
    numberProcessMessages: config.MAX_NB_MSG,
    intervalProcessTime: config.INTERVAL_PROCESS_TIME,
});