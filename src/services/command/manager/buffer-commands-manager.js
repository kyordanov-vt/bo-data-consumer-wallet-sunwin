const _ = require('lodash');
const CommandManager = require('./command-manager');
const logger = require('../../../lib/logger');

class BufferCommandManager extends CommandManager {
    constructor(init) {
        super(init);
        this.name = init.name || "BufferCommand";
    };

    push(commands) {
        super.push(commands);
        this._processQueueData();
    }

    _batchProcess(commands) {
        this.numberProcessingBatch++;
        return this.batchEsProcess(commands).finally( () => {
            if(this.numberProcessingBatch >= 0) {
                this.numberProcessingBatch--;
                logger.logInfo('[%s] Current Number Processing Batch - %s', this.name, this.numberProcessingBatch);
            } else {
                this.numberProcessingBatch = 0;
                logger.logError('[%s] Current Number Processing Batch err: %s', this.name, this.numberProcessingBatch);
            }
        });
    }
}

module.exports = BufferCommandManager;