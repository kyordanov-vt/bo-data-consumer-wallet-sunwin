/**
 * https://docs.confluent.io/current/kafka-rest/quickstart.html
 */
const _ = require('lodash');
const axios = require('axios').default;

const config = require('../config');
const DESTINATION_REST_LOG = process.env.DESTINATION_REST_LOG;
const DESTINATION_REST_LOG_INTERVAL = parseInt(process.env.DESTINATION_REST_LOG_INTERVAL);

const cacheMessage = {
}

config.SLOT_SERVICE_ID.forEach( slotServiceId => {
    cacheMessage['kts'+slotServiceId] = []
});

setInterval( () => {
    for(let topicName in cacheMessage) {
        if (cacheMessage[topicName].length > 0) {
            let listMessageData2D = _.chunk(cacheMessage[topicName],5);
            cacheMessage[topicName] = [];

            sendToConfluentProxyRest(topicName, listMessageData2D);
        }
    }
}, DESTINATION_REST_LOG_INTERVAL);

function send(topicName, message) {
    cacheMessage[topicName].push(message);
}

function sendToConfluentProxyRest(topicName, listMessageData2D) {
    listMessageData2D.forEach( (listMessageData) => {
        axios({
            url : DESTINATION_REST_LOG + '/topics/' + topicName,
            method : 'post',
            headers : {
                "Content-Type" : "application/vnd.kafka.json.v2+json",
                "Accept" : "application/vnd.kafka.v2+json"
            },
            data : {
                records : listMessageData.map( (messageData) => {
                    return {
                        value : messageData
                    }
                })
            }
        })
        .then( (response) => {
            console.log(`Write data success with topic [${topicName}] and [${listMessageData.length}] messages.`)
        })
        .catch(err => {
            console.error(err);
        })
    })
}

module.exports = {
    send
};
