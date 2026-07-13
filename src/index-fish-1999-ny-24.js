require('dotenv').config({path: `${__dirname}/../.env`});
const SubscribeLog = require('./source/subscribe-log-kafka-class');
const FishMessageHandler = require('./services/handler/fish-handler-only-1999-ny24');

const config = require('./config');
const serverReload = require('./lib/server')(config.FISH_1999_NY_24_SERVER_PORT);

// fish
const fishSubscribeLog = new SubscribeLog(
    'fish',
    new FishMessageHandler(), 
    config.SOURCE_KAFKA_FISH_1999_NY_24_TOPICS, 
    config.FISH_1999_NY_24_CONSUMER_GROUP_ID || 'subscribe-tracking-fish-result-es-1',
    config.MAX_NB_MSG,
    ['fish'],
    ['ktf_1'],
    [],
    'bo-forward-retry'
);
serverReload.addHandler(fishSubscribeLog);
fishSubscribeLog.start();