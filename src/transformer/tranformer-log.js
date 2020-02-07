const proceduceLog = require('../destination/producer-log');
const TIME_STAMP_LENGTH = '2020-02-07T04:01:24.920+0000'.length;
const socketLog = require('./socket-log/socket-log');

const transform = async (messageText) => {
    try {
        if (messageText) {
            let timestamp = messageText.substr(0,TIME_STAMP_LENGTH);
            let message = JSON.parse(messageText.substr(TIME_STAMP_LENGTH+1));

            message.timestamp = timestamp;
            
            if (message.logType == 'socket') {
                message = await socketLog.transform(message);
                messageText = JSON.stringify(message);
                console.log(messageText);
                proceduceLog.send(process.env.DESTINATION_KAFKA_TOPIC, messageText);
            }
        }
    } catch (err) {
        console.error("Error with message: ", messageText);
        console.error(err);
    }
}

module.exports = {
    transform
}