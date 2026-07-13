const _ = require("lodash");
const { KafkaConsumer, KafkaProducer } = require("kafka-lib");
const logger = require("../lib/logger");
const config = require("../config");
const cron = require('node-cron');
const MAX_PRODUCE_CONCURENT_MESSAGES = 10;
const MAX_STREAK_NO_MESSAGE_5M = 3;

class SubscribeLogSync {
  constructor(
    clientId = "subscribe-tracking-log-game-worker",
    msgHandler,
    subscribeTopics = [],
    subscribeGroupId,
    maxNbOfMessages,
    categories = [],
    serviceIds = [],
    excludeServiceIds = [],
    retryTopic = "bo-retry"
  ) {
    this.clientId = clientId;
    this.msgHandler = msgHandler;
    this.subscribeTopics = subscribeTopics;
    this.subscribeGroupId = subscribeGroupId || "subscribe-tracking-game-result";
    this.maxNbOfMessages = maxNbOfMessages;
    this.categories = categories;
    this.serviceIds = serviceIds;
    this.excludeServiceIds = excludeServiceIds;
    this.retryTopic = retryTopic;

    msgHandler.setCommitMessage(this._commitMessage.bind(this));
    msgHandler.setEmitErrorMessage(this._emitErrorMessage.bind(this));

    this.forceStop = false;

    this.receivedMessageCount = {
      '1m' : 0,
      '5m' : 0
    }

    this.notifyMessages = []
    this.noMessageStreak5m = 0
  }

  start() {
    const kafkaOptions = {
      clientId: this.clientId,
      brokers:
        config.SOURCE_KAFKA_HOST_LIST &&
        config.SOURCE_KAFKA_HOST_LIST.length > 0
          ? config.SOURCE_KAFKA_HOST_LIST
          : [config.SOURCE_KAFKA_HOST],
      groupId: this.subscribeGroupId,
      topics: this.subscribeTopics.map((topic) => {
        return { topic, fromBeginning: true };
      }),
      autoCommit: false,
    };

    this.kafkaConsumer = new KafkaConsumer(kafkaOptions, logger);

    this.kafkaConsumer.registerHandler(async (messageList, heartbeat) => {
      const originalMessageList = messageList;

      this.receivedMessageCount['1m'] += originalMessageList ? originalMessageList.length : 0;
      this.receivedMessageCount['5m'] += originalMessageList ? originalMessageList.length : 0;

      this._checkAndTurnConsumerStatus();

      messageList = messageList
        .map((messageData) => {
          if (!messageData || !messageData.message) {
            logger.logError("messageData is not valid: %j", messageData);
            return;
          }

          const gameresult = this._getGameResult(messageData);

          if (!gameresult) {
            logger.logError("Can not parse _getGameResult: %j", messageData);
            return;
          }

          messageData.message = gameresult;
          const msgCategory = gameresult.category || gameresult.cat || "";
          const msgServiceId = gameresult.service || "";

          if(msgCategory && this.categories.includes(msgCategory) && !this.excludeServiceIds.includes(msgServiceId)) {
            return messageData;
          };
          
          if (
            msgServiceId &&
            this.serviceIds.find((serviceId) =>
              msgServiceId.startsWith(serviceId)
            ) && 
            !this.excludeServiceIds.includes(msgServiceId)
          ) {
            return messageData;
          } else {
            return; // not match serviceId.
          }
        })
        .filter((messageData) => {
          return !!messageData;
        });

      let promise = Promise.resolve();
      messageList.forEach((messageData) => {
        promise = promise.then(() => {
          heartbeat();
          if (this.msgHandler.buildNotifyMessage && typeof this.msgHandler.buildNotifyMessage === 'function') {
            const notifyMessageData = this.msgHandler.buildNotifyMessage(messageData.message);
            if (notifyMessageData) {
              this.notifyMessages.push(notifyMessageData);
            }
          }
          return this.msgHandler.processData(messageData.message, messageData);
        });
      });

      await promise;
      return originalMessageList[originalMessageList.length - 1];
    });
    this.kafkaConsumer.start();

    this.kafkaProducer = new KafkaProducer(kafkaOptions, logger);
    this.kafkaProducer.start();

    logger.logDebug("Service started: %j, %s", this.subscribeTopics, this.subscribeGroupId);

    this._startCronCalculateMessageConsumed();
  }

  stop(cb) {
    this.forceStop = true;
    this._pauseConsumer();
    this.msgHandler.stop(cb);
  }

  sendMessage(message) {
    const msgCategory = message.category || "";
    const msgServiceId = message.service || "";

    if(msgCategory && this.categories.includes(msgCategory) && !this.excludeServiceIds.includes(msgServiceId)) {
      this.msgHandler.processData(message, null);
    } else if (
      msgServiceId &&
      this.serviceIds.find((serviceId) =>
        msgServiceId.startsWith(serviceId)
      ) && 
      !this.excludeServiceIds.includes(msgServiceId)
    ) {
      this.msgHandler.processData(message, null);
    }

  }

  _commitMessage(message) {
    if (this.kafkaConsumer && message) {
      this.kafkaConsumer.commit(message);
    }
  }

  _emitErrorMessage(messageList, reason) {
    try {
      messageList = messageList.map((message) => {
        return {
          value: JSON.stringify({
            message: {
              ...message,
              rawMsg: message.rawMsg.message,
            },
            reason,
          }),
        };
      });

      this.kafkaProducer.send(boRetryTopic, messageList);
    } catch (err) {
      logger.logError(err);
    }
  }

  _resumeConsumer() {
    if (!this.kafkaConsumer.isRuning() && !this.forceStop) {
      logger.logError("Consumer resumed.");
      this.kafkaConsumer.resume();
    }
  }

  _pauseConsumer() {
    if (this.kafkaConsumer.isRuning()) {
      logger.logError("Consumer paused.");
      this.kafkaConsumer.pause();
    }
  }

  _getGameResult(messageData) {
    let gameresult = null;

    if (!messageData || !messageData.message) {
      return logger.logError(
        `Get error messsage from Kafka. ${JSON.stringify(messageData)}`
      );
    }

    try {
      gameresult = JSON.parse(messageData.message);

      if (gameresult.GameResult) {
        gameresult = gameresult.GameResult;
      }
    } catch (err) {
      return logger.logError(
        `Invalid message. Cannot parse message to object: ${messageData.message}`
      );
    }

    return gameresult;
  }

  /**
   * Pause/Resume consumer based on the number of received messages
   */
  _checkAndTurnConsumerStatus() {
    const nbOfMessages = this.msgHandler.getQueueLength();
    if (nbOfMessages > this.maxNbOfMessages) {
      this._pauseConsumer();
      setTimeout(this._checkAndTurnConsumerStatus.bind(this), 5 * 1000);
    } else {
      this._resumeConsumer();
    }
  }

  _startCronCalculateMessageConsumed() {
    cron.schedule(`*/1 * * * *`, () => {
      logger.logInfo('Report count message in 1m - ', this.clientId, '-', this.receivedMessageCount['1m'], 'message(s)');
      this.receivedMessageCount['1m'] = 0;
    })

    cron.schedule(`*/5 * * * *`, () => {
      logger.logInfo('Report count message in 5m - ', this.clientId, '-', this.receivedMessageCount['5m'], 'message(s)');
    
      if (!this.msgHandler.buildHealthCheckMessage) {
        this.receivedMessageCount['1m'] = 0;
        return;
      }

      if(this.receivedMessageCount['5m'] === 0) {
        this.noMessageStreak5m += 1
      } else {
        this.noMessageStreak5m = 0
      }

      if(this.noMessageStreak5m >= MAX_STREAK_NO_MESSAGE_5M) {
        const healthCheckMessage = this.msgHandler.buildHealthCheckMessage()
        this._produceNotifyMessage(healthCheckMessage)
      }
    })
  }
  
    async _produceNotifyMessages() {
        while (this.notifyMessages.length > 0) {
            const batch = this.notifyMessages.splice(0, MAX_PRODUCE_CONCURENT_MESSAGES);

            const results = await Promise.allSettled(
                batch.map(msg =>
                    this.kafkaProducer.send(
                        config.SOURCE_KAFKA_NOTIFY_TOPIC,
                        [{ 
                          value: JSON.stringify(msg),
                          key: msg._id
                         }]
                    )
                )
            );

            const failed = [];
            results.forEach((r, i) => {
                if (r.status === 'rejected') {
                    failed.push(batch[i]);
                    logger.logError('Notify send failed: %s', r.reason || r);
                }
            });

            if (failed.length) {
                this.notifyMessages.push(...failed);
            }
        }    
    } 

    async _produceNotifyMessage(message) {
      if (!message || !this.kafkaProducer) return;
  
      try {
          await this.kafkaProducer.send(
          config.SOURCE_KAFKA_NOTIFY_TOPIC,
          [{ 
              value: JSON.stringify(message),
              key: message._id
           }]
          );
      } catch (err) {
          logger.logError('Health check send failed: %s', err || err);
      }
    }
}

module.exports = SubscribeLogSync;
