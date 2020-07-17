const _ = require('lodash');
const { KafkaConsumer, KafkaProducer } = require('kafka-lib');
const { ERR_MSG_REASON } = require('./subscribe-constants');
const logger = require('../lib/logger');
const config = require('../config');

const kafkaOptions = {
  clientId   : 'subscribe-tracking-log-game-worker',
  brokers    : config.SOURCE_KAFKA_HOST_LIST && config.SOURCE_KAFKA_HOST_LIST.length > 0 ? config.SOURCE_KAFKA_HOST_LIST : [config.SOURCE_KAFKA_HOST],
  groupId    : 'subscribe-tracking-game-result',
  topics     : [],
  autoCommit : false,
};
let kafkaConsumer, kafkaProducer;
let msgHandler = {};
let maxNbOfMessages;
let forceStop = false;

let boRetryTopic;

function start({ subscribeTopics = [], subscribeGroupId, subscribeHandler, serviceIds = [], subscribeMaxMsg = 1000, retryTopic = 'bo-retry'}) {
  maxNbOfMessages = subscribeMaxMsg;
  msgHandler = subscribeHandler;
  msgHandler.setCommitMessage(_commitMessage);
  msgHandler.setEmitErrorMessage(_emitErrorMessage);

  boRetryTopic = retryTopic;

  kafkaOptions.groupId = subscribeGroupId || kafkaOptions.groupId;
  kafkaOptions.topics = subscribeTopics.map((topic) => {
    return { topic, fromBeginning: true };
  });

  kafkaConsumer = new KafkaConsumer(kafkaOptions, logger);
  kafkaConsumer.registerHandler((messageList, heartbeat) => {
    logger.logInfo('Number message in batch: %s', messageList.length);

    _checkAndTurnConsumerStatus();

    let transformPromises = messageList.map(messageData => {
      heartbeat();

      const gameresult = _getGameResult(messageData);

      if (!gameresult) {
        _emitErrorMessage(messageData, ERR_MSG_REASON.DATA_PARSE_FAILED);
        throw 'Error when parsing message';
      }

      messageData.message = gameresult;
      const msgServiceId = gameresult.service || '';
      if (serviceIds.find(serviceId => msgServiceId.startsWith(serviceId))) {
        return msgHandler.processData(gameresult, messageData);
      }
    });

    return Promise.all(transformPromises).then(() => {
      return messageList[messageList.length - 1];
    });
  });
  kafkaConsumer.start();

  kafkaProducer = new KafkaProducer(kafkaOptions, logger);
  kafkaProducer.start();

  log('Service started...');
}

function stop(cb) {
  forceStop = true;
  _pauseConsumer();
  msgHandler.stop(cb);
}

module.exports = {
  start,
  stop,
};

/**
 * Pause/Resume consumer based on the number of received messages
 */
function _checkAndTurnConsumerStatus() {
  const nbOfMessages = msgHandler.getNbOfMessages();
  if (nbOfMessages > maxNbOfMessages) {
    _pauseConsumer();
    setTimeout(_checkAndTurnConsumerStatus, 5 * 1000);
  } else {
    _resumeConsumer();
  }
}

function _resumeConsumer() {
  if (!kafkaConsumer.isRuning() && !forceStop) {
    error('Consumer resumed.');
    kafkaConsumer.resume();
  }
}

function _pauseConsumer() {
  if (kafkaConsumer.isRuning()) {
    error('Consumer paused.');
    kafkaConsumer.pause();
  }
}

function _commitMessage(message) {
  kafkaConsumer.commit(message);
}

function _emitErrorMessage(messageList, reason) {
  try {
    messageList = messageList.map( (message) => {
      return {
        value : JSON.stringify({
          message: {
            ...message,
            rawMsg: message.rawMsg.message,
          },
          reason,
        })
      }
    })

    kafkaProducer.send(boRetryTopic, messageList);
  } catch (err) {
    error(err);
  }
}

function _getGameResult(messageData) {
  let gameresult = null;

  if (!messageData || !messageData.message) {
    return error(`Get error messsage from Kafka. ${JSON.stringify(messageData)}`);
  }

  try {
    gameresult = JSON.parse(messageData.message);

    if (gameresult.GameResult) {
      gameresult = gameresult.GameResult;
    }
  } catch (err) {
    return error(`Invalid message. Cannot parse message to object: ${messageData.message}`);
  }

  return gameresult;
}

function log(msg) {
  logger.logInfo(`[Consumer] ${msg}`);
}

function error(msg) {
  logger.logError(`[Consumer] ${msg}`);
}
