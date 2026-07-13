const { KafkaProducer } = require('kafka-lib');
const logger = require('../lib/logger');

class KafkaPublisher {
    constructor (KAFKA_HOST, KAFKA_TOPIC) {
        this.kafkaProducer = new KafkaProducer({ 
            brokers    : ((KAFKA_HOST && Array.isArray(KAFKA_HOST)) ? KAFKA_HOST : [KAFKA_HOST]),
            autoCommit : false,
        }, logger);

        this.KAFKA_TOPIC = KAFKA_TOPIC;
        
        this.kafkaProducer.start();
    }

    sendMessage(msg){
        this.kafkaProducer.send(this.KAFKA_TOPIC, [{
            value: JSON.stringify(msg)
        }])
    }
}

module.exports = KafkaPublisher;