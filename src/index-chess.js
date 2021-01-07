require('dotenv').config({path: `${__dirname}/../.env`});
const SubscribeLog = require('./source/subscribe-log-kafka-class');
const ChessMessageHandler = require('./services/handler/chess-handler');

const config = require('./config');
const serverReload = require('./lib/server')(config.CHESS_SERVER_PORT);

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