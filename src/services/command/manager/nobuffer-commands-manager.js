const CommandManager = require('./command-manager');
const _ = require('lodash');
const logger = require('../../../lib/logger');

class NoBufferCommandsManager extends CommandManager {
    constructor(init) {
        super(init);
        this.name = init.name || "NoBufferCommand";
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

    _checkAvailableProcess() {
        return !_.isEmpty(this._commandQueue) && (this._commandQueue.length >= 0 || this._forceProcess) && this.numberProcessingBatch <= this._maxNumberProcessBatch;
    }
}

module.exports = NoBufferCommandsManager;