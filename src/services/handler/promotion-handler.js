const MessageHandler = require('./message-handler');
const BufferCommandManager = require('../command/manager/buffer-commands-manager');
const { PromotionCommand, PromotionUserUpdateCommand } = require('../command/model/promotion/promotion.command');
const PromotionModel = require('../command/model/promotion/promotion.model');

const logger = require('../../lib/logger');
const config = require('../../config');

const NB_PROCESS_MSG = config.NB_PROCESS_MSG || 50;
const INTERVAL_PROCESS_TIME = config.INTERVAL_PROCESS_TIME || 2000;
const MAX_NUMBER_PROCESS_BATCH = config.MAX_NUMBER_PROCESS_PROMOTION_BATCH || 5;
const DELAY_PROCESS_TIME = config.PROMOTION_DELAY_PROCESS_TIME || 5000;

const PROMOTION_ACTION = {
    ADD: 'add-promotion'
}

class PromotionMessageHandler extends MessageHandler{
    constructor() {
        super(new BufferCommandManager({
            numberProcessMessages:NB_PROCESS_MSG,
            intervalProcessTime:INTERVAL_PROCESS_TIME,
            maxNumberProcessBatch:MAX_NUMBER_PROCESS_BATCH,
            delayProcessTime: DELAY_PROCESS_TIME,
            name: 'Promotion Command Manager'
        }));
    }

    async processData(listGameresult,rawMsg) {
        const promotionDataList = await PromotionModel.build(listGameresult, rawMsg);
        for(const promotionData of promotionDataList){
            logger.logDebug(`Promotion to handler received new message %j`, promotionData);

            if(config.ENV == 'develop') {
                const promotionCommand = new PromotionCommand({ data: promotionData });
                this.commandManager.push(promotionCommand);
            }

            if(promotionData.msg.action === PROMOTION_ACTION.ADD) {
                const promotionUserUpdateCommand = new PromotionUserUpdateCommand({ data: promotionData })
                this.commandManager.push(promotionUserUpdateCommand);
            }
        }
    };
}

module.exports = PromotionMessageHandler;