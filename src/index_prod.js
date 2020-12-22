require('dotenv').config({path: `${__dirname}/../.env`});
const SubscribeLog = require('./source/subscribe-log-kafka-class');
const SlotMessageHandler = require('./services/handler/slot-handler');
const RngMessageHandler = require('./services/handler/rng-handler');
const ZombieMessageHandler = require('./services/handler/zombie-handler');
const CardMessageHandler = require('./services/handler/card-handler');
const BattleMessageHandler = require('./services/handler/battle-handler');
const FishMessageHandler = require('./services/handler/fish-handler');

const config = require('./config');

const serverReload = require('./lib/server')(config.SERVER_PORT);

// battle
const battleSubscribeLog = new SubscribeLog(
    'battle',
    new BattleMessageHandler(), 
    config.SOURCE_KAFKA_BATTLE_TOPICS, 
    config.BATTLE_CONSUMER_GROUP_ID || 'subscribe-tracking-battle-result-es-1',
    config.MAX_NB_MSG,
    ['ktb_'],
    ['battle'],
    'bo-forward-retry'
);
serverReload.addHandler(battleSubscribeLog);
battleSubscribeLog.start();
