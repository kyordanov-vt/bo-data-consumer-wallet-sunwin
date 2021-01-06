require('dotenv').config({path: `${__dirname}/../.env`});
const SubscribeLog = require('./source/subscribe-log-kafka-class');
const CardMessageHandler = require('./services/handler/card-handler');

const config = require('./config');
const serverReload = require('./lib/server')(config.CARD_SERVER_PORT);

// card
const cardSubscribeLog = new SubscribeLog(
    'card',
    new CardMessageHandler(), 
    config.SOURCE_KAFKA_CARD_TOPICS, 
    config.CARD_CONSUMER_GROUP_ID || 'subscribe-tracking-card-result-es-1',
    config.MAX_NB_MSG,
    ['card'],
    ['ktcg_7998', 'ktc_7'],
    ['ktc_7993'],
    'bo-forward-retry'
);
serverReload.addHandler(cardSubscribeLog);
cardSubscribeLog.start();