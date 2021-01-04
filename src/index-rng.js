require('dotenv').config({path: `${__dirname}/../.env`});
const SubscribeLog = require('./source/subscribe-log-kafka-class');
const RngMessageHandler = require('./services/handler/rng-handler');

const config = require('./config');
const serverReload = require('./lib/server')(config.RNG_SERVER_PORT);

//Rng
const rngSubscribeLog = new SubscribeLog(
    'rng',
    new RngMessageHandler(), 
    config.SOURCE_KAFKA_RNG_TOPICS, 
    config.RNG_CONSUMER_GROUP_ID || 'subscribe-tracking-rng-result-es-1',
    config.MAX_NB_MSG,
    ['rng'],
    [ 'ktrng', 'ktmn_5998'],
    [],
    'bo-forward-retry'
);
serverReload.addHandler(rngSubscribeLog);
rngSubscribeLog.start();