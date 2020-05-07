const kafka = require('kafka-node');
const config = require('../config');
const trackingSlotResult = require('../services/tracking-slot-result');

var options = {
  kafkaHost: config.SOURCE_KAFKA_HOST,
  batch: undefined,
  ssl: true,
  groupId: "subscribe-tracking-slot-result",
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
      return console.log('Get error messsage from Kafka.', message);
    }
    trackingSlotResult.processData(message.value);
  });
  console.log('Service started...');
}

module.exports = {
  start
}
