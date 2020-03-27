const kafka = require('kafka-node');
require('dotenv').config();


const option = {
    kafkaHost: process.env.DESTINATION_KAFKA_HOST
};
const client = new kafka.KafkaClient(option);
const producer = new kafka.Producer(client);

let isReady = false;

producer.on('ready', function () {
    isReady = true;
});

function send(topicName, message) {
    let messageText = JSON.stringify(message);
    const payload = [{
        topic: topicName,
        messages: [messageText],
        key: 'default',
        timestamp: Date.now()
    }];
    producer.send(payload, function (err, data) {
        if (err) {
            console.log("Errors: ", err);
        }
    });
}

producer.on('error', function (err) {
  console.log('Producer on Error: ', err);
});

module.exports = {
    send
};
