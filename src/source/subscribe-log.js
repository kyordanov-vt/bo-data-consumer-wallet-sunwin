const kafka = require('kafka-node');
require('dotenv').config();
const tranformerLog = require('../transformer/transformer-log');

var options = {
    kafkaHost: process.env.SOURCE_KAFKA_HOST,
    batch: undefined,
    ssl: true,
    groupId : "subscribe-tracking-log-game-worker",
    sessionTimeout: 15000,
    protocol: ['roundrobin'],
    encoding: 'utf8',
    fromOffset: 'latest',
    commitOffsetsOnFirstJoin: true,
    outOfRangeOffset: 'latest',
    migrateHLC: false,
    migrateRolling: true
};

const consumerGroup = new kafka.ConsumerGroup(options, process.env.SOURCE_KAFKA_TOPIC);

function start() {
    consumerGroup.on('message', function (message) {
        if (!message || !message.value) {
            console.log('Get error messsage from Kafka.', message);
            return;
        }
        tranformerLog.transform(message.value);
    });
    console.log("Service started...");
}

module.exports = {
    start
}
