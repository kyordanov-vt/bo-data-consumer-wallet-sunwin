const kafka = require('kafka-node');
const config = require('../config');

const kafkaOptions = {
  kafkaHost: config.SOURCE_KAFKA_HOST,
  batch: undefined,
  ssl: true,
  groupId: 'subscribe-tracking-game-result',
  sessionTimeout: 15000,
  protocol: ['roundrobin'],
  encoding: 'utf8',
  fromOffset: 'earliest',
  commitOffsetsOnFirstJoin: true,
  outOfRangeOffset: 'latest',
  migrateHLC: false,
  migrateRolling: true
};
let consumerGroup;
let msgHandler = {};
let maxNbOfMessages;

function start({ subscribeGroupId, subscribeHandler, serviceIds = [], subscribeMaxMsg = 1000 }) {
  maxNbOfMessages = subscribeMaxMsg;
  msgHandler = subscribeHandler;
  kafkaOptions.groupId = subscribeGroupId || kafkaOptions.groupId;
  consumerGroup = new kafka.ConsumerGroup(kafkaOptions, config.SOURCE_KAFKA_TOPIC);

  consumerGroup.on('message', function (message) {
    _checkNbOfMessages();

    const gameresult = _getGameResult(message);

    if (gameresult) {
      const msgServiceId = gameresult.service || '';
      if (serviceIds.find(serviceId => msgServiceId.startsWith(serviceId))) {
        msgHandler.processData(gameresult);
      }
    }
  });

  log('Service started...');
}

function stop(cb) {
  _pauseConsumer();
  msgHandler.stop(cb);
}

module.exports = {
  start,
  stop,
};

function _checkNbOfMessages() {
  const nbOfMessages = msgHandler.getNbOfMessages();
  if (nbOfMessages > maxNbOfMessages) {
    _pauseConsumer();
    setTimeout(_checkNbOfMessages, 30 * 1000);
  } else {
    _resumeConsumer();
  }
}

function _resumeConsumer() {
  error('Consumer resumed.');
  consumerGroup.resume();
}

function _pauseConsumer() {
  error('Consumer paused.');
  consumerGroup.pause();
}

function _getGameResult(message) {
  let gameresult = null;

  if (!message || !message.value) {
    return error(`Get error messsage from Kafka. ${JSON.stringify(message)}`);
  }

  try {
    gameresult = JSON.parse(message.value);

    if (gameresult.GameResult) {
      gameresult = gameresult.GameResult;
    }
  } catch (err) {
    return error(`Invalid message. Cannot parse message to object: ${message.value}`);
  }

  return gameresult;
}

function log(msg) {
  console.log(`[Consumer] ${msg}`);
}

function error(msg) {
  console.error(`[Consumer] ${msg}`);
}
