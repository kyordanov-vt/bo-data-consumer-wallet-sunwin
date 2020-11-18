const config = require('../config');
const { KafkaProducer } = require('kafka-lib');
const logger = require('../lib/logger');

const topwinnerProducer = new KafkaProducer({ 
    brokers    : (config.SOURCE_KAFKA_HOST_LIST && config.SOURCE_KAFKA_HOST_LIST.length > 0 ? config.SOURCE_KAFKA_HOST_LIST : [config.SOURCE_KAFKA_HOST]),
    autoCommit : false,
}, logger);

topwinnerProducer.start();

module.exports = {
    sendMessage: (msg) => {
        return; // TODO: support prod: not publish at that time.
        topwinnerProducer.send(config.SOURCE_KAFKA_TOP_WINNER_PUBLISH_TOPIC, [{
            value: JSON.stringify(msg)
        }])
    }
};