// const proceduceLog = require('../destination/kafka-producer-log');
const proceduceLog = require('../destination/rest-log');

const TIME_STAMP_LENGTH = '2020-02-07T04:01:24.920+0000'.length;
const socketLog = require('./socket-log/socket-log');

const bufferMessage = [];
let isSending = false;
const transform = async (messageText) => {
    try {
        if (messageText) {
            let timestamp = messageText.substr(0,TIME_STAMP_LENGTH);
            let message = JSON.parse(messageText.substr(TIME_STAMP_LENGTH+1));

            message.timestamp = timestamp;
            bufferMessage.push(message);

            if (!isSending) {
                transformLoop();
            }
        }
    } catch (err) {
        console.error("Error with message: ", messageText);
        console.error(err);
    }
}

const transformLoop = async () => {
    try {
        if (bufferMessage.length == 0) {
            isSending = false;
            return;
        }
        isSending = true;
        let messageText = '';
        let message = bufferMessage[0];
        if (message.logType == 'socket') {
            message = await socketLog.transform(message);
            // messageText = JSON.stringify(message);
            // console.log(messageText);
            proceduceLog.send(process.env.DESTINATION_KAFKA_TOPIC, message);
        }
        bufferMessage.splice(0,1);
        setTimeout( ()=> {
            transformLoop();
        }, 0);
    } catch (err) {
        console.error(err);
        isSending = false;
    }
}

module.exports = {
    transform
}