require('dotenv').config({path: `${__dirname}/../.env`});
const SubscribeLog = require('./source/subscribe-log-sync-class');
const SlotMessageHandler = require('./services/handler/slot-handler');
const RngMessageHandler = require('./services/handler/rng-handler');
const ZombieMessageHandler = require('./services/handler/zombie-handler');
const CardMessageHandler = require('./services/handler/card-handler');
const BattleMessageHandler = require('./services/handler/battle-handler');
const FishMessageHandler = require('./services/handler/fish-handler');

const config = require('./config');

const serverReload = require('./lib/server')(config.SERVER_PORT);

// fish
const fishSubscribeLog = new SubscribeLog(
    'fish',
    new FishMessageHandler(), 
    config.SOURCE_KAFKA_FISH_TOPICS, 
    config.FISH_CONSUMER_GROUP_ID || 'subscribe-tracking-fish-result-es-1',
    config.MAX_NB_MSG,
    ['ktf_1'],
    ['fish'],
    'bo-forward-retry'
);
serverReload.addHandler(fishSubscribeLog);
fishSubscribeLog.start();