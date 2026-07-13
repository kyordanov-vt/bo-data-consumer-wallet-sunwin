const _ = require('lodash');

const logger = require('../../../lib/logger');
const { ERR_MSG_REASON } = require('../../../source/subscribe-constants');
const telegram = require('../../../lib/telegram');
const redisClient = require('../../../lib/redis-client');
const esClient = require('../../../lib/elastic').getESClient();
const { ERROR_PROCESS_TYPE } = require('../model/command');
const config = require('../../../config')

const NB_PROCESS_MSG = 50;
const INTERVAL_PROCESS_TIME = 2000;
const MAX_NUMBER_PROCESS_BATCH = 1;
const DELAY_PROCESS_TIME = 5000;

const COUNT_MESSAGE_REDIS_KEY_EXPIRE_TIME = 2 * 24 * 60 * 60; // 2 days

class CommandManager {
    constructor({
        numberProcessMessages,
        intervalProcessTime,
        maxNumberProcessBatch,
        delayProcessTime
    }) {
        // default
        this._commandQueue = [];
        this._isProcessQueueDataRunning = false;
        this._forceProcess = false;
        this._isDelay = false;
        this.emitErrorMessage = () => { };
        this.commitMessage = () => { };

        // 
        this._numberProcessMessages = numberProcessMessages || NB_PROCESS_MSG;
        this._intervalProcessTime = intervalProcessTime || INTERVAL_PROCESS_TIME;
        this._maxNumberProcessBatch = maxNumberProcessBatch || MAX_NUMBER_PROCESS_BATCH;
        this._delayProcessTime = delayProcessTime || DELAY_PROCESS_TIME;

        this.numberProcessingBatch = 0;
        // init action
        this._startInterval();
    };

    push(commands) {
        const commandData = commands.length ? commands : [commands];
        commandData.forEach(command => {
            this._commandQueue.push(command);
        });
    }

    getQueueLength() {
        return this._commandQueue.length;
    }

    async stop(cb) {
        this._forceProcess = true;
        this._processQueueData();
        this._checkStatusHandler(cb);
    }

    setCommitMessageFunc(func) {
        this.commitMessage = func;
    }

    setEmitErrorMessage(func) {
        this.emitErrorMessage = func;
    }

    _setForceProcess(isForce) {
        this._forceProcess = isForce;
    }

    _startInterval() {
        setInterval(() => {
            if (this._commandQueue.length > 0 && !this._isProcessQueueDataRunning) {
                this._setForceProcess(true);
                this._processQueueData();
                this._setForceProcess(false);
            }
        }, this._intervalProcessTime);
    }

    async _processQueueData() {
        if (!this._isProcessQueueDataRunning) {
            logger.logDebug('Start thread process data - %s', this.name);
            this._isProcessQueueDataRunning = true;

            while (this._checkAvailableProcess()) {
                try {
                    const startTime = Date.now();
                    const batchCommand = this._commandQueue.splice(0, this._numberProcessMessages);
                    this._batchProcess(batchCommand).then(() => {
                        logger.logInfo('[%s] _batchProcess %s command(s) in %s ms. Remaining data [length=%s]', this.name, batchCommand.length, (Date.now() - startTime), this._commandQueue.length);
                        this._processQueueData();
                    })
                } catch (error) {
                    logger.logError('_batchProcess err: %s', error);
                }
            }

            this._isProcessQueueDataRunning = false;
        }
    }

    _checkAvailableProcess() {
        return !_.isEmpty(this._commandQueue) && 
        (this._commandQueue.length >= this._numberProcessMessages || this._forceProcess) && 
        (this.numberProcessingBatch < this._maxNumberProcessBatch) && 
     
        !this._isDelay;
    }

    async _batchProcess(commands) {
        throw new Error('Need implement this function _batchProcess!');
    }

    _checkStatusHandler(cb) {
        if (_.isEmpty(this._commandQueue) &&  this.numberProcessingBatch == 0) {
            logger.logInfo('[%s] Command handler stopped', this.name);
            if (_.isFunction(cb)) {
                cb();
            }
        } else {
            logger.logInfo(`[%s] Remaining data [length=%s]`, this.name, this._commandQueue.length);
            setTimeout(() => { this._checkStatusHandler(cb); }, 2000);
        }
    }

    _delayProcess(time) {
        this._isDelay = true;
        return new Promise((resolve, reject) => {
            setTimeout(() => { 
                this._isDelay = false;
                resolve();
            }, time)
        })
    }

    // 
    async batchEsProcess(commands) {
        const errorData = [];
        const successCommands = [];

        if (config.VALIDATE_COMMAND) {
            const listCommandNotValid = commands.filter((command) => {
                try {
                    const isValid = command.validateData();
                    if (!isValid) {
                        logger.logInfo('validateData has invalid: %j', command.data);
                    }

                    return !isValid; // filter command not valid
                } catch (error) {
                    logger.logError(`%s validateData has error: %s`, this.name, error);
                    logger.logInfo('validateData has error: %j', command.data);
                    command.validateMessage = error.message;
                    return true; // invalid
                }
            });

            if (listCommandNotValid.length > 0) {
                const teleMessage = listCommandNotValid.reduce((teleMessage, command) => {
                    teleMessage += ('\n' + command.getKafkaId() + ' - ' + command.getCommandName() + ' - ' + (command.validateMessage || ''));
                    return teleMessage;
                }, '');
                telegram.sendMessage(config.TELEGRAM_USER_ID, `BO consumer: validateData fail ${teleMessage}`);
            }
        }

        try {
            const bulkQueries = await Promise.all(commands.map((command) => command.execute()));
            const esBulks = _.flattenDeep(bulkQueries);

            if (_.isEmpty(esBulks)) {
                return;
            }

            const response = await esClient.bulk({
                index: '',
                type: 'log',
                body: esBulks
            });

            if (response.body.errors) {
                let isDelay = false;
                const remainingMsgBeforeCollected = this._commandQueue.length;

                const items = response.body.items;
                items.reverse();
                commands.reverse();
                // [{ index : {status, error : {type, reason}}}]
                items.forEach((item, index) => {
                    const esCommand = item.index || item.update || item.delete;

                    if (esCommand && esCommand.error) {
                        const esProcessType = commands[index].processEsErr(esCommand.error);
                        if (esProcessType === ERROR_PROCESS_TYPE.ACCEPTABLE) {
                            return;
                        }

                        logger.logError('[%s] batchEsProcess has error: %j', this.name, esCommand.error);
                        logger.logError('[%s] batchEsProcess has error with command %s:  %j', this.name, commands[index].type, commands[index].data);
                        errorData.push(esCommand.error);

                        if (esProcessType === ERROR_PROCESS_TYPE.RETRYABLE) {
                            return this._commandQueue.unshift(commands[index]);
                        }

                        if (esProcessType === ERROR_PROCESS_TYPE.RETRY_AND_DELAY) {
                            isDelay = true;
                            return this._commandQueue.unshift(commands[index]);
                        }

                        this.emitErrorMessage([commands[index].getData().rawMsg], ERR_MSG_REASON.DATA_INVALID);
                    } else {
                        successCommands.push(commands[index]);
                    }
                })

                if (errorData.length > 0) {
                    if (errorData.length > 5) {
                        errorData.length = 5;
                    }
                    telegram.sendMessage(config.TELEGRAM_USER_ID, `Command manager: Error bulk request ${JSON.stringify(errorData)}`);
                }
                const remainingMsgAfterCollected = this._commandQueue.length;
                logger.logError('Insert result fail. Collect data to retry. Remaining message before collect [%s], after collect [%s]', remainingMsgBeforeCollected, remainingMsgAfterCollected);

                if (isDelay) {
                    await this._delayProcess(this._delayProcessTime);
                }
            } else {
                // logger.logDebug('Insert result success.');
                successCommands.push(...commands);
            }

            this.commitMessage(commands[commands.length - 1].getData().rawMsg);
            
            successCommands.forEach((successCommand) => successCommand.processDone());

            const totalSendingMessage = successCommands.reduce((result, successCommand) => {
                const timeFrame = successCommand.getRedisKey();
                result[timeFrame] = result[timeFrame] ? result[timeFrame] + 1 : 1;
                return result;
            }, {});

            Object.keys(totalSendingMessage).forEach((timeFrame) => {
                redisClient.multi().incrby(timeFrame, totalSendingMessage[timeFrame]).expire(timeFrame, COUNT_MESSAGE_REDIS_KEY_EXPIRE_TIME).execAsync();
            });
        } catch (error) {
            logger.logError(`Error - %s when handling: %s`, this.name, error);
            logger.logError(`Error - %s data: %j`, this.name, commands.map(command => command.getData()));
            telegram.sendMessage(config.TELEGRAM_USER_ID, `BO consumer: Error bulk request ${error.message}`);
            commands.reverse();
            commands.forEach((command) => {
                command.increaseRetryNumber();
                this._commandQueue.unshift(command);
            })
        }
    }
}

module.exports = CommandManager