const kafka = require('kafka-node');
const config = require('../config');
const trackingGameResult = require('../services/tracking-game-result');

var options = {
  kafkaHost: config.SOURCE_KAFKA_HOST,
  batch: undefined,
  ssl: true,
  groupId: "subscribe-tracking-game-result",
  sessionTimeout: 15000,
  protocol: ['roundrobin'],
  encoding: 'utf8',
  fromOffset: 'latest',
  commitOffsetsOnFirstJoin: true,
  outOfRangeOffset: 'latest',
  migrateHLC: false,
  migrateRolling: true
};

const consumerGroup = new kafka.ConsumerGroup(options, config.SOURCE_KAFKA_TOPIC);

function start() {
  consumerGroup.on('message', function (message) {
    if (!message || !message.value) {
      return console.error('Get error messsage from Kafka.', message);
    }

    let gameresult;

    try {
      gameresult = JSON.parse(message.value);
    } catch (err) {
      return console.error('Invalid message. Cannot parse message to object: ', message.value);
    }

    setTimeout(function() {
      trackingGameResult.processData(gameresult);
    }, 0);
  });
  console.log('Service started...');
}

module.exports = {
  start
}
