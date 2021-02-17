require('dotenv').config({path: `${__dirname}/../.env`});
const SubscribeLog = require('./source/subscribe-log-kafka-class');
const SubscribeLogNoFilter = require('./source/subscribe-log-kafka-class-no-filter');
const SubscribeLogZeroMQ = require('./source/subscribe-log-zeromq-class');
const SlotMessageHandler = require('./services/handler/slot-handler');
const RngMessageHandler = require('./services/handler/rng-handler');
const ZombieMessageHandler = require('./services/handler/zombie-handler');
const CardMessageHandler = require('./services/handler/card-handler');
const BattleMessageHandler = require('./services/handler/battle-handler');
const FishMessageHandler = require('./services/handler/fish-handler');
const ChatMessageHandler = require('./services/handler/chat-handler');
const ChessMessageHandler = require('./services/handler/chess-handler');
const TurnOverHandler = require('./services/handler/turn-over-handler');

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
    [],
    'bo-forward-retry'
);
serverReload.addHandler(rngSubscribeLog);
rngSubscribeLog.start();

//Turn over
const turnOverToSubscribeLog = new SubscribeLogNoFilter(
    'turn-over',
    new TurnOverHandler(), 
    config.SOURCE_KAKFA_TURN_OVER_TOPICS, 
    config.TURN_OVER_CONSUMER_GROUP_ID || 'subscribe-tracking-turn-over-to-es-2',
    config.MAX_NB_MSG,
    [""],
    [],
    'bo-forward-retry'
);
serverReload.addHandler(turnOverToSubscribeLog);
turnOverToSubscribeLog.start();
