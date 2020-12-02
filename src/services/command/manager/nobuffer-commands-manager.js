const CommandManager = require('./command-manager');
const _ = require('lodash');

class NoBufferCommandsManager extends CommandManager {
    constructor(init) {
        super(init);
        this.name = "NoBufferCommand";
    };

    push(commands) {
        super.push(commands);
        this._processQueueData();
    }

    _batchProcess(commands) {
        this.numberProcessingBatch++;
        return this.batchEsProcess(commands).finally(() => {
            this.numberProcessingBatch--;
        })
    }

    _checkAvailableProcess() {
        return !_.isEmpty(this._commandQueue) && (this._commandQueue.length >= 0 || this._forceProcess);
    }
}

module.exports = NoBufferCommandsManager;