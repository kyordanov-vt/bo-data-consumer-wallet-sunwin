require('dotenv').config({path: `${__dirname}/../.env`});
const SubscribeLog = require('./source/subscribe-log-kafka-class');
const BattleMessageHandler = require('./services/handler/battle-handler');

const config = require('./config');
const serverReload = require('./lib/server')(config.BATTLE_SERVER_PORT);

// battle
const battleSubscribeLog = new SubscribeLog(
    'battle',
    new BattleMessageHandler(), 
    config.SOURCE_KAFKA_BATTLE_TOPICS, 
    config.BATTLE_CONSUMER_GROUP_ID || 'subscribe-tracking-battle-result-es-1',
    config.MAX_NB_MSG,
    ['battle'],
    ['ktb_'],
    [],
    'bo-forward-retry'
);
serverReload.addHandler(battleSubscribeLog);
battleSubscribeLog.start();