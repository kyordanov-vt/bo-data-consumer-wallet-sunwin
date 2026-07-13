require('dotenv').config({path: `${__dirname}/../.env`});
const SubscribeLog = require('./source/subscribe-log-kafka-class');
const TopWinnerMessageHandler = require('./services/handler/top-winner-handler');

const config = require('./config');
const serverReload = require('./lib/server')(config.RNG_SERVER_PORT);

// top winner
const topWinnerSubscribeLog = new SubscribeLog(
    'top-winner',
    new TopWinnerMessageHandler(), 
    config.SOURCE_KAFKA_TOP_WINNER_TOPICS, 
    config.TOP_WINNER_CONSUMER_GROUP_ID || 'subscribe-tracking-top-winner-es-1',
    config.MAX_NB_MSG,
    ['rng', 'slot', 'chess', 'fish', 'battle', 'zombie'],
    ['kt'],
    ['ktek_wallet', 'game_wallet'],
    'bo-forward-retry'
);
serverReload.addHandler(topWinnerSubscribeLog);
topWinnerSubscribeLog.start();