const MessageHandler = require('./message-handler');
const BufferCommandManager = require('../command/manager/buffer-commands-manager');

const logger = require('../../lib/logger');
const config = require('../../config');
const ActivityCommand = require('../command/model/activity/activity.command');

const NB_PROCESS_MSG = config.NB_PROCESS_MSG || 50;
const INTERVAL_PROCESS_TIME = config.INTERVAL_PROCESS_TIME || 2000;
const MAX_NUMBER_PROCESS_BATCH = config.MAX_NUMBER_PROCESS_ACTIVITY_BATCH || 5;
const DELAY_PROCESS_TIME = config.ACTIVITY_DELAY_PROCESS_TIME || 5000;

class ActivityHandler extends MessageHandler{
    constructor() {
        super(new BufferCommandManager({
            numberProcessMessages:NB_PROCESS_MSG,
            intervalProcessTime:INTERVAL_PROCESS_TIME,
            maxNumberProcessBatch:MAX_NUMBER_PROCESS_BATCH,
            delayProcessTime: DELAY_PROCESS_TIME,
            name: 'Activity Command Manager'
        }));
    }

    async processData(activityLog) {
        logger.logDebug(`Activity handler received new message %j`, activityLog);
        if (activityLog && activityLog.message) {
            const activityCommand = new ActivityCommand({ data: activityLog.message});
            this.commandManager.push(activityCommand);
        }
    };
}

module.exports = ActivityHandler;