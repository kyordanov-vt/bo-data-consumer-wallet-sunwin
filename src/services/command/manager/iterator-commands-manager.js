const CommandManager = require('./command-manager');
const _ = require('lodash');
const logger = require('../../../lib/logger');
const Command = require('../model/command');
const { ERROR_PROCESS_TYPE } = require('../model/command');

class IteratorCommandManager extends CommandManager {
    constructor(init) {
        super(init);
        this.name = init.name || "IteratorCommandManager";
    };

    push(commands) {
        super.push(commands);
        this._processQueueData();
    }

    async _batchProcess(commands) {
        this.numberProcessingBatch++;

        for (let i = 0; i < commands.length; i++) {
            const command = commands[i];
            try {
                await command.execute();
                await command.processDone();
            } catch (err) {

                logger.logError('%s execute command fail: %s', this.name, err.message);
                logger.logDebug('%s execute command fail data: %j', this.name, command.getData());

                const esProcessType = command.processErr(err);

                if (esProcessType === ERROR_PROCESS_TYPE.ACCEPTABLE) {
                    await command.processDone();
                } else if (esProcessType === ERROR_PROCESS_TYPE.RETRYABLE) {
                    return this._commandQueue.unshift(command); // push to queue again to retry.
                }
            };
        }

        if(this.numberProcessingBatch > 0) {
            this.numberProcessingBatch--;
            logger.logInfo('%s Current Number Processing Batch - %s', this.name, this.numberProcessingBatch);
        } else {
            this.numberProcessingBatch = 0;
            logger.logInfo('%s Current Number Processing Batch err: %s', this.name, this.numberProcessingBatch);
        }
        
    }

    _checkAvailableProcess() {
        return !_.isEmpty(this._commandQueue) && (this._commandQueue.length >= 0 || this._forceProcess) && this.numberProcessingBatch <= this._maxNumberProcessBatch && !this._isDelay;
    }
}

module.exports = IteratorCommandManager;