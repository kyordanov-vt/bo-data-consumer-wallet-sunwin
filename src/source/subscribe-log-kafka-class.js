const _ = require("lodash");
const { KafkaConsumer, KafkaProducer } = require("kafka-lib");
const { ERR_MSG_REASON } = require("./subscribe-constants");
const logger = require("../lib/logger");
const config = require("../config");
const cron = require('node-cron');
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

    this.recievedMessageCount = {
      '1m' : 0,
      '5m' : 0
    }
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

      this.recievedMessageCount['1m'] += originalMessageList ? originalMessageList.length : 0;
      this.recievedMessageCount['5m'] += originalMessageList ? originalMessageList.length : 0;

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
      console.log('Report count message in 1m - ', this.clientId, '-', this.recievedMessageCount['1m'], 'message(s)');
      this.recievedMessageCount['1m'] = 0;
    })
    cron.schedule(`*/5 * * * *`, () => {
      console.log('Report count message in 5m - ', this.clientId, '-', this.recievedMessageCount['5m'], 'message(s)');
      this.recievedMessageCount['5m'] = 0;
    })
  }
}

module.exports = SubscribeLogSync;
