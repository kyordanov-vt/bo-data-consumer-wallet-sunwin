require('dotenv').config({path: `${__dirname}/../.env`});
const SubscribeLog = require('./source/subscribe-log-kafka-class');
const FishMessageHandler = require('./services/handler/fish-handler-202053');

const config = require('./config');
const serverReload = require('./lib/server')(config.FISH_SERVER_PORT);

// fish
const fishSubscribeLog = new SubscribeLog(
    'fish',
    new FishMessageHandler(), 
    config.SOURCE_KAFKA_FISH_TOPICS, 
    config.FISH_CONSUMER_GROUP_ID_202053 || 'subscribe-tracking-fish-result-es-1',
    config.MAX_NB_MSG,
    ['fish'],
    ['ktf_1'],
    [],
    'bo-forward-retry'
);
serverReload.addHandler(fishSubscribeLog);
fishSubscribeLog.start();