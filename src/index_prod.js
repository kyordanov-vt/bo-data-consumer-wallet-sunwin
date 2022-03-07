require('dotenv').config({path: `${__dirname}/../.env`});
const SubscribeLog = require('./source/subscribe-log-kafka-class');
const SubscribeLogZeroMQ = require('./source/subscribe-log-zeromq-class');
const FishMessageHandler = require('./services/handler/fish-handler');
const ChatMessageHandler = require('./services/handler/chat-handler');
const ChessMessageHandler = require('./services/handler/chess-handler');

const config = require('./config');

const serverReload = require('./lib/server')(config.SERVER_PORT);

// fish
const fishSubscribeLog = new SubscribeLog(
    'fish',
    new FishMessageHandler(), 
    config.SOURCE_KAFKA_FISH_TOPICS, 
    config.FISH_CONSUMER_GROUP_ID || 'subscribe-tracking-fish-result-es-1',
    config.MAX_NB_MSG,
    ['fish'],
    ['ktf_1'],
    [],
    'bo-forward-retry'
);
serverReload.addHandler(fishSubscribeLog);
fishSubscribeLog.start();


// Chat
const chatSubscribeLog = new SubscribeLogZeroMQ(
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


// Chess
const chessSubscribeLog = new SubscribeLog(
    'chess',
    new ChessMessageHandler(), 
    config.SOURCE_KAFKA_CHESS_TOPICS, 
    config.CHESS_CONSUMER_GROUP_ID || 'subscribe-tracking-chess-result-es-1',
    config.MAX_NB_MSG,
    ['chess'],
    ['ktc_7993'],
    [ 'ktcg_7998'],
    'bo-forward-retry'
);
serverReload.addHandler(chessSubscribeLog);
chessSubscribeLog.start();
