const _ = require('lodash');
const CommandManager = require('./command-manager');

class BufferCommandManager extends CommandManager {
    constructor(init) {
        super(init);
        this.name = init.name || "BufferCommand";
    };

    _batchProcess(commands) {
        this.numberProcessingBatch++;
        return this.batchEsProcess(commands)
                .finally( () => {
                    this.numberProcessingBatch--;
                })
    }
}

module.exports = BufferCommandManager;