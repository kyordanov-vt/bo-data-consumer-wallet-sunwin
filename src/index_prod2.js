require('dotenv').config({path: `${__dirname}/../.env`});
const SubscribeLog = require('./source/subscribe-log-kafka-class');
const RngMessageHandler = require('./services/handler/rng-handler');
const CardMessageHandler = require('./services/handler/card-handler');
const TopWinnerMessageHandler = require('./services/handler/top-winner-handler');

const config = require('./config');

const serverReload = require('./lib/server')(config.SERVER_PORT2);

// card
const cardSubscribeLog = new SubscribeLog(
    'card',
    new CardMessageHandler(), 
    config.SOURCE_KAFKA_CARD_TOPICS, 
    config.CARD_CONSUMER_GROUP_ID || 'subscribe-tracking-card-result-es-1',
    config.MAX_NB_MSG,
    ['card'],
    ['ktcg_7998'],
    ['ktc_7993'],
    'bo-forward-retry'
);
serverReload.addHandler(cardSubscribeLog);
cardSubscribeLog.start();

// rng
const rngSubscribeLog = new SubscribeLog(
    'rng',
    new RngMessageHandler(), 
    config.SOURCE_KAFKA_RNG_TOPICS, 
    config.RNG_CONSUMER_GROUP_ID || 'subscribe-tracking-rng-result-es-1',
    config.MAX_NB_MSG,
    ['rng'],
    ['ktrng','ktmn_5998'],
    ['ktrng_3973','ktrng_3965','ktrng_3966'],
    'bo-forward-retry'
);
serverReload.addHandler(rngSubscribeLog);
rngSubscribeLog.start();

// // top winner: chess only.
// const topWinnerSubscribeLog = new SubscribeLog(
//     'top-winner',
//     new TopWinnerMessageHandler(),
//     config.SOURCE_KAFKA_TOP_WINNER_TOPICS, 
//     config.TOP_WINNER_CONSUMER_GROUP_ID || 'subscribe-tracking-top-winner-es-1',
//     config.MAX_NB_MSG,
//     ['rng', 'slot', 'chess', 'fish', 'battle', 'zombie'],
//     ['kt'],
//     ['ktek_wallet'],
//     'bo-forward-retry'
// );
// serverReload.addHandler(topWinnerSubscribeLog);
// topWinnerSubscribeLog.start();
