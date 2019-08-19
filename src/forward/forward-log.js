const proceduceLog = require("../destination/producer-log");

const WALLET_LOG_TYPES = process.env.WALLET_LOG_TYPES.split(',');
const GAME_LOG_TYPES = process.env.GAME_LOG_TYPES.split(',');

function forward (messageText) {
    try {
        let message = JSON.parse(messageText);
    
        if (WALLET_LOG_TYPES.includes(message.logType)){
            proceduceLog.send(process.env.DESTINATION_KAFKA_TOPIC_WALLET, messageText);
        } else if (GAME_LOG_TYPES.includes(message.logType)) {
            proceduceLog.send(process.env.DESTINATION_KAFKA_TOPIC_GAME, messageText);
        }
    } catch (err) {
        console.error("Error with message: ", messageText);
        console.error(err);
    }
}

module.exports = {
    forward
}