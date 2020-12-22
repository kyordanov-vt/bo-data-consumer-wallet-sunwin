const _ = require("lodash");
const logger = require("../lib/logger");
const config = require("../config");

const zmq = require("zeromq");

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
  }

  start() {
    this.msgHandler.setCommitMessage(() => {});
    this.msgHandler.setEmitErrorMessage(() => {});

    const sock = zmq.socket('sub');
    sock.connect(config.SOURCE_ZEROMQ_HOST);

    this.subscribeTopics.forEach(topic => {
      sock.subscribe(topic);
    })
  
    sock.on('message', (topic, message) => {
      try {
        topic = topic.toString();
        message = message.toString();
        this.msgHandler.processData(JSON.parse(message));
      } catch (err) {
        logger.logError('Cannot process zeromq message: %s. %s', message, err.message);
        logger.logDebug('%s', err);
      }
    });
    logger.logDebug("Service started: %j, %s", this.subscribeTopics, this.subscribeGroupId);
  }

  stop(cb) {
    this.msgHandler.stop(cb);
  }

}

module.exports = SubscribeLogSync;
