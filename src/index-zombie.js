require('dotenv').config({path: `${__dirname}/../.env`});
const SubscribeLog = require('./source/subscribe-log-kafka-class');
const ZombieMessageHandler = require('./services/handler/zombie-handler');

const config = require('./config');
const serverReload = require('./lib/server')(config.ZOMBIE_SERVER_PORT);

// zombie
const zombieSubscribeLog = new SubscribeLog(
    'zombie',
    new ZombieMessageHandler(), 
    config.SOURCE_KAFKA_ZOMBIE_TOPICS, 
    config.ZOMBIE_CONSUMER_GROUP_ID || 'subscribe-tracking-zombie-result-es-1',
    config.MAX_NB_MSG,
    ['zombie'],
    [ 'ktf_1995'],
    [],
    'bo-forward-retry'
);
serverReload.addHandler(zombieSubscribeLog);
zombieSubscribeLog.start();
