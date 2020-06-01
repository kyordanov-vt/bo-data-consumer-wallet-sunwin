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
  fromOffset: 'latest',
  commitOffsetsOnFirstJoin: true,
  outOfRangeOffset: 'latest',
  migrateHLC: false,
  migrateRolling: true
};
let msgHandler = {};

function start({ subscribeGroupId, subscribeHandler, serviceIds = [] }) {
  msgHandler = subscribeHandler;
  kafkaOptions.groupId = subscribeGroupId || kafkaOptions.groupId;
  const consumerGroup = new kafka.ConsumerGroup(kafkaOptions, config.SOURCE_KAFKA_TOPIC);

  consumerGroup.on('message', function (message) {
    if (!message || !message.value) {
      return error('Get error messsage from Kafka.', message);
    }

    let gameresult;

    try {
      gameresult = JSON.parse(message.value);
    } catch (err) {
      return error('Invalid message. Cannot parse message to object: ', message.value);
    }

    const msgServiceId = gameresult.service;
    if (~serviceIds.indexOf(serviceId => msgServiceId.startsWith(serviceId))) {
      msgHandler.processData(gameresult);
    }
  });

  log('Service started...');
}

function stop(cb) {
  error('Consumer stopped.');
  consumerGroup.pause();
  msgHandler.stop(cb);
}

module.exports = {
  start,
  stop,
};

function log(msg) {
  console.log(`[Consumer] ${msg}`);
}

function error(msg) {
  console.error(`[Consumer] ${msg}`);
}
