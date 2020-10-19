const _ = require('lodash');
const CommandManager = require('./command-manager');
const config = require('../../../config');

const NB_PROCESS_MSG = 50;
const INTERVAL_PROCESS_TIME = 2000;

class NormalCommandsManager extends CommandManager {
    constructor(init) {
        super({
            numberProcessMessages: _.get(init, 'numberProcessMessages', NB_PROCESS_MSG),
            intervalProcessTime: _.get(init, 'intervalProcessTime', INTERVAL_PROCESS_TIME)
        });
        this.name = "BufferCommand";
    };

    _batchProcess(commands) {
        this.numberProcessingBatch++;
        return this.batchEsProcess(commands)
                .finally( () => {
                    this.numberProcessingBatch--;
                })
    }
}

module.exports = new NormalCommandsManager({
    numberProcessMessages: config.NB_PROCESS_MSG,
    intervalProcessTime: config.INTERVAL_PROCESS_TIME,
});