const cron = require('node-cron');
const axios = require('axios');
const _ = require('lodash');
const moment = require('moment');
const { getIndices, UNIT_OF_TIME} = require('../indices-name-service');
const MessageHandler = require('./message-handler');
const CommandManager = require('../command/manager/buffer-commands-manager');
const SlotResultModel = require('../command/model/slot/slot-result.model');
const SlotResultCommand = require('../command/model/slot/slot-result.command');
const SlotResultUpdateGambleCommand = require('../command/model/slot/slot-result-update-gamble.command');
const SlotResultDetailCommand = require('../command/model/slot/slot-result-detail.command');
const SlotResultDeleteOldIndexCommand = require('../command/model/slot/slot-result-delete-old-index.command');

const logger = require('../../lib/logger');
const config = require('../../config');
const telegram = require('../../lib/telegram');
const SlotEventsCommand = require('../command/model/slot/slot-events.command');
const UserPromotionModel = require('../command/model/promotion/user-promotion.model');
const UserPromotionCommand = require('../command/model/promotion/user-promotion.command');
const {
  NotifyMessageBuilder,
  MESSAGE_TYPES,
  NOTIFY_TYPES,
} = require("../../utils/notify-message");

const NB_PROCESS_MSG = config.NB_PROCESS_MSG || 50;
const INTERVAL_PROCESS_TIME = config.INTERVAL_PROCESS_TIME || 2000;
const MAX_NUMBER_PROCESS_BATCH = config.MAX_NUMBER_PROCESS_SLOT_BATCH || 5;
const DELAY_PROCESS_TIME = config.SLOT_DELAY_PROCESS_TIME || 5000;

const SLOT_BOT_RECORDS_INTERVAL_REMOVE = config.SLOT_BOT_RECORDS_INTERVAL_REMOVE || 1; // 1 hour

class SlotMessageHandler extends MessageHandler{
  constructor() {
    super(new CommandManager({
      numberProcessMessages: NB_PROCESS_MSG, 
      intervalProcessTime: INTERVAL_PROCESS_TIME, 
      maxNumberProcessBatch: 1, 
      delayProcessTime: DELAY_PROCESS_TIME,
      name: 'Slot Command Manager'
    }));

    this.userPromotionSlotCommandManager = new CommandManager({
      numberProcessMessages: NB_PROCESS_MSG, 
      intervalProcessTime: INTERVAL_PROCESS_TIME, 
      maxNumberProcessBatch: 1, 
      delayProcessTime: DELAY_PROCESS_TIME,
      name: 'User Promotion Slot Command Manager'
    });

    this.slotDetailsCommandManager = new CommandManager({
      numberProcessMessages: NB_PROCESS_MSG,
      intervalProcessTime: INTERVAL_PROCESS_TIME,
      maxNumberProcessBatch: 1,
      delayProcessTime: DELAY_PROCESS_TIME,
      name: 'Slot Details Command Manager',
    });

    this.isRunningDeleteBotData = false;
    this.startCronJob();
  }
  async processData(gameresult, rawMsg){
    logger.logDebug(`Slot handler received new message %j`, gameresult);
    const msgKafkaTimeUTC = gameresult.timeUTC;
    const isOlderThan3Months = moment(msgKafkaTimeUTC).isBefore(moment().subtract(3, 'months'));
    if (isOlderThan3Months) {
      logger.logInfo(' Slot handler - processData Skip build old slot result > 3 months%s', gameresult.timeUTC, gameresult.playSessionId);
      return;
    }

    const slotResultData = await SlotResultModel.build(gameresult, rawMsg);
    if (!slotResultData.isValid()) {
      return;
    }

    // Skip BOT's log.
    if (slotResultData.msg && slotResultData.msg.userType === 'bot') {
      return;
    }

    if (slotResultData.isWinSlotEvent()) {
      const slotEventsCommand = new SlotEventsCommand({ data: slotResultData });
      this.commandManager.push(slotEventsCommand);
    }

    if (slotResultData.isHasPromotion()) {
        const userPromotionSlot = UserPromotionModel.fromSlotResult(slotResultData);
        const userPromotionCommand = new UserPromotionCommand({ data: userPromotionSlot });
        if (userPromotionCommand.isValid()) {
            this.userPromotionSlotCommandManager.push(userPromotionCommand);
        }
    }
    
    // insert or update slot result
    const slotResultCommand = new SlotResultCommand({data: slotResultData});
    if(slotResultCommand.isValid()) {
      this.commandManager.push(slotResultCommand);
    }
  
    // slot detail result
    const slotResultDetailCommand = new SlotResultDetailCommand({ data: slotResultData });
    if(slotResultDetailCommand.isValid()) {
      this.slotDetailsCommandManager.push(slotResultDetailCommand);
    };
  
    // update gamble
    const updateGambleCommand = new SlotResultUpdateGambleCommand({ data: slotResultData });
    if(slotResultData.checkGambleMode() && updateGambleCommand.isValid()) {
      this.commandManager.push(updateGambleCommand);
    };
  
    // delete
    const deleteOldIndexCommand = await SlotResultDeleteOldIndexCommand.build({ data: slotResultData })
    if(deleteOldIndexCommand.isValid()) {
      this.commandManager.push(deleteOldIndexCommand);
    };
  };

  startCronJob() {
    this.executeDeleteBotData();
    cron.schedule(`0 0 */${SLOT_BOT_RECORDS_INTERVAL_REMOVE} * * *`, async () => {
      this.executeDeleteBotData();
    })
  }

  async executeDeleteBotData () {
    if (this.isRunningDeleteBotData) {
      return;
    }
    this.isRunningDeleteBotData = true;
    const now = new Date();
    logger.logInfo('SLOT_BOT_RECORDS_INTERVAL_REMOVE in %s hours at %s', SLOT_BOT_RECORDS_INTERVAL_REMOVE, now);

    const endTime = now.getTime() - SLOT_BOT_RECORDS_INTERVAL_REMOVE * 60 * 60 * 1000;
    const startTime = new Date(endTime - (7 * 24 * 60 * 60 * 1000)).getTime(); // minus 7 days.

    logger.logInfo("SLOT_BOT_RECORDS_INTERVAL_REMOVE: Slot Bot records will remove from %s to %s", new Date(startTime), new Date(endTime));

    try {
        const indices = getIndices(startTime, endTime, UNIT_OF_TIME.WEEK, 'slot-result-');
        const indicesString = indices.join(',');

        const from = 0;
        const size = 1000;
        let total = size;
        let totalDeletedSlot = 0;
        let totalDeletedSlotDetail = 0;

        while(total > 0) {
          const response = await axios.post(`${config.ES_HOST}/${indicesString}/log/_search`, {
            "query": {
              "bool": {
                "must": [
                    {
                        "range": {
                          "timestamp": {
                            "gte": startTime,
                            "lte": endTime
                          }
                        }
                    },
                    {
                      "match": {
                        "userType": "bot"
                      }
                    },
                    {
                      "term": {
                        "isSkipped": "true"
                      }
                    }
                ],
                "must_not": [
                  {
                    "match": {
                      "sessionStatus": "running"
                    }
                  }
                ],
              }
            },
            "from": from,
            "size": size,
          });
          if(response.status === 200) {
            const sessionIds = (_.get(response, "data.hits.hits") || []).map((hit) => {
              return hit._source.sessionId
            })

            // detele slot
            const responseDeleteSlot = await axios.post(`${config.ES_HOST}/${indicesString}/log/_delete_by_query?conflicts=proceed`, {
              "query": {
                "bool": {
                  "must": [
                    {
                      "terms": {
                        "sessionId": sessionIds
                      }
                    }
                  ]
                }
              }
            });
            if(responseDeleteSlot.status !== 200) {
              const errMsg = _.get(error, "response.data.error.reason");
              logger.logError("SLOT_BOT_RECORDS_INTERVAL_REMOVE Error: %s", errMsg)
              telegram.sendMessage(config.TELEGRAM_USER_ID, `SLOT_BOT_RECORDS_INTERVAL_REMOVE slot detail Error: ${errMsg}`);
            }
            // delete slot detail
            const detailIndices = getIndices(startTime, endTime, UNIT_OF_TIME.WEEK, 'slot-detail-result-');
            const detailIndicesString = detailIndices.join(',');
            const responseDeleteDetailSlot = await axios.post(`${config.ES_HOST}/${detailIndicesString}/log/_delete_by_query?conflicts=proceed`, {
              "query": {
                "bool": {
                  "must": [
                    {
                      "terms": {
                        "sessionId": sessionIds
                      }
                    }
                  ]
                }
              }
            });
            if(responseDeleteDetailSlot.status !== 200) {
              const errMsg = _.get(error, "response.data.error.reason");
              logger.logError("SLOT_BOT_RECORDS_INTERVAL_REMOVE Error: %s", errMsg)
              telegram.sendMessage(config.TELEGRAM_USER_ID, `SLOT_BOT_RECORDS_INTERVAL_REMOVE slot detail Error: ${errMsg}`);
            }
            //
            totalDeletedSlot += _.get(responseDeleteSlot, "data.deleted", 0);
            totalDeletedSlotDetail += _.get(responseDeleteDetailSlot, "data.deleted", 0);
            total = _.get(response, "data.hits.total", 0)
            logger.logInfo("SLOT_BOT_RECORDS_INTERVAL_REMOVE: Slot Bot removed %s slot result and %s slot detail records", totalDeletedSlot, totalDeletedSlotDetail);
          } else {
            const errMsg = _.get(error, "response.data.error.reason");
            logger.logError("SLOT_BOT_RECORDS_INTERVAL_REMOVE Error: %s", errMsg)
            telegram.sendMessage(config.TELEGRAM_USER_ID, `SLOT_BOT_RECORDS_INTERVAL_REMOVE Error: ${errMsg}`);
          }
        }
        logger.logInfo("Removing Complete SLOT_BOT_RECORDS_INTERVAL_REMOVE (%s - %s): removed %s slot result and %s slot detail records", new Date(startTime), new Date(endTime), totalDeletedSlot, totalDeletedSlotDetail);
    } catch (error) {
      const errMsg = _.get(error, "response.data.error.reason") || error.message;
      logger.logError("SLOT_BOT_RECORDS_INTERVAL_REMOVE Error: %s", errMsg);
      telegram.sendMessage(config.TELEGRAM_USER_ID, `SLOT_BOT_RECORDS_INTERVAL_REMOVE Error: ${errMsg}`);
    } finally {
      this.isRunningDeleteBotData = false;
    }
  }

  stop(cb) {
    const n = 3; // 3 command managers
    let i = 0;
    function internalCallback() {
      i++;
      if (i == n) {
        cb();
      }
    }

    this.commandManager.stop(internalCallback);
    this.userPromotionSlotCommandManager.stop(internalCallback);
    this.slotDetailsCommandManager.stop(internalCallback);
  }

  getQueueLength() {
    return this.commandManager.getQueueLength() 
    + this.userPromotionSlotCommandManager.getQueueLength() 
    + this.slotDetailsCommandManager.getQueueLength();
  }

  buildHealthCheckMessage() {
    const builder = new NotifyMessageBuilder()
      .withSource("slot")
      .withCategory("health-check")
      .withType(NOTIFY_TYPES.WARN)
      .withCreatedAt(Date.now())
      .withContent({
        message_type: MESSAGE_TYPES.TEXT,
        message: `**⚠️!!!** Slot consumer has not received messages at least 15 minutes **!!!**`,
        options: { parse_mode: "Markdown" },
      })
      .withTags(["health-check", "slot"]);
    return builder.build();
  }

}


module.exports = SlotMessageHandler;
