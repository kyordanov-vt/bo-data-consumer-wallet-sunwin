const CommandManager = require('./command-manager');
const _ = require('lodash');
const logger = require('../../../lib/logger');
const { ERROR_PROCESS_TYPE } = require('../model/command');
const telegram = require('../../../lib/telegram');
const redisClient = require('../../../lib/redis-client');
const config = require('../../../config');

const COUNT_MESSAGE_REDIS_KEY_EXPIRE_TIME = 2 * 24 * 60 * 60; // 2 days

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
        let successCommands = [];

        while (commands.length !== 0) {
            const command = commands.shift();
            try {
                await command.execute();
                await command.processDone();
                successCommands.push(command);
            } catch (err) {
                console.error(err);
                logger.logError('%s execute command fail: %j', this.name, err);
                logger.logDebug('%s execute command fail data: %j', this.name, command.getData());
                telegram.sendMessage(config.TELEGRAM_USER_ID, `BO consumer: ${this.name} - Error bulk request ${err.message}: ${JSON.stringify(err)}`);
                const esProcessType = command.processErr(err);

                switch (esProcessType) {
                    case ERROR_PROCESS_TYPE.ACCEPTABLE:
                        await command.processDone();
                        break;
                    case ERROR_PROCESS_TYPE.RETRYABLE:
                        commands.unshift(command);
                        break;
                    case ERROR_PROCESS_TYPE.RETRY_AND_DELAY:
                        commands.unshift(command);
                        await this._delayProcess(this._delayProcessTime);
                        break;
                    default:
                        break;
                }
            };
        }

        const totalSendingMessage = successCommands.reduce((result, successCommand) => {
            const timeFrame = successCommand.getRedisKey();
            result[timeFrame] = result[timeFrame] ? result[timeFrame] + 1 : 1;
            return result;
        }, {});

        Object.keys(totalSendingMessage).forEach((timeFrame) => {
            redisClient.multi().incrby(timeFrame, totalSendingMessage[timeFrame]).expire(timeFrame, COUNT_MESSAGE_REDIS_KEY_EXPIRE_TIME).execAsync();
        });

        if(this.numberProcessingBatch > 0) {
            this.numberProcessingBatch--;
            logger.logInfo('[%s] Current Number Processing Batch - %s', this.name, this.numberProcessingBatch);
        } else {
            this.numberProcessingBatch = 0;
            logger.logInfo('[%s] Current Number Processing Batch err: %s', this.name, this.numberProcessingBatch);
        }
        
    }

    _checkAvailableProcess() {
        return !_.isEmpty(this._commandQueue) && (this._commandQueue.length >= 0 || this._forceProcess) && this.numberProcessingBatch <= this._maxNumberProcessBatch && !this._isDelay;
    }
}

module.exports = IteratorCommandManager;