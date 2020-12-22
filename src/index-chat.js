require('dotenv').config({path: `${__dirname}/../.env`});
const SubscribeLog = require('./source/subscribe-log-zeromq-class');
const ChatMessageHandler = require('./services/handler/chat-handler');

const config = require('./config');
const serverReload = require('./lib/server')(config.CHAT_SERVER_PORT);

// Chat
const chatSubscribeLog = new SubscribeLog(
    'chat',
    new ChatMessageHandler(), 
    config.SOURCE_KAFKA_CHAT_TOPICS, 
    config.MAX_NB_MSG,
    [],
    [],
    'bo-forward-retry'
);
serverReload.addHandler(chatSubscribeLog);
chatSubscribeLog.start();
