const _ = require("lodash");
const { KafkaConsumer, KafkaProducer } = require("kafka-lib");
const { ERR_MSG_REASON } = require("./subscribe-constants");
const logger = require("../lib/logger");
const config = require("../config");

class SubscribeLogSync {
  constructor(
    clientId = "subscribe-tracking-log-game-worker",
    msgHandler,
    subscribeTopics = [],
    subscribeGroupId,
    maxNbOfMessages,
    serviceIds,
    categories,
    retryTopic = "bo-retry"
  ) {
    this.clientId = clientId;
    this.msgHandler = msgHandler;
    this.subscribeTopics = subscribeTopics;
    this.subscribeGroupId = subscribeGroupId || "subscribe-tracking-game-result";
    this.maxNbOfMessages = maxNbOfMessages;
    this.serviceIds = serviceIds;
    this.categories = categories;
    this.retryTopic = retryTopic;

    msgHandler.setCommitMessage(this._commitMessage.bind(this));
    msgHandler.setEmitErrorMessage(this._emitErrorMessage.bind(this));

    this.forceStop = false;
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
      logger.logInfo("Number message in batch: %s", messageList.length);
      const originalMessageList = messageList;

      this._checkAndTurnConsumerStatus();
      messageList = messageList
        .map((messageData) => {
          const gameresult = this._getGameResult(messageData);
          if (!gameresult) {
            logger.logError("Can not parse _getGameResult: %j", messageData);
            return;
          }
          messageData.message = gameresult;
          return messageData
        })
      let promise = Promise.resolve();
      promise = promise.then(() => {
        this.msgHandler.processData(messageList, messageList[messageList.length-1]);
        heartbeat();
      })

      await promise;
      return originalMessageList[originalMessageList.length - 1];
    });
    this.kafkaConsumer.start();

    this.kafkaProducer = new KafkaProducer(kafkaOptions, logger);
    this.kafkaProducer.start();

    logger.logDebug("Service started: %j, %s", this.subscribeTopics, this.subscribeGroupId);
  }

  stop(cb) {
    this.forceStop = true;
    this._pauseConsumer();
    this.msgHandler.stop(cb);
  }

  _commitMessage(message) {
    this.kafkaConsumer.commit(message);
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
}

module.exports = SubscribeLogSync;
