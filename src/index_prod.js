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

const serverReload = require('./lib/server')(config.SERVER_PORT);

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

// fish
const fishSubscribeLog = new SubscribeLog(
    'fish',
    new FishMessageHandler(), 
    config.SOURCE_KAFKA_FISH_TOPICS, 
    config.FISH_CONSUMER_GROUP_ID || 'subscribe-tracking-fish-result-es-1',
    config.MAX_NB_MSG,
    ['fish'],
    ['ktf_1'],
    [],
    'bo-forward-retry'
);
serverReload.addHandler(fishSubscribeLog);
fishSubscribeLog.start();


// Chat
const chatSubscribeLog = new SubscribeLogZeroMQ(
    'chat',
    new ChatMessageHandler(), 
    config.SOURCE_KAFKA_CHAT_TOPICS, 
    config.MAX_NB_MSG,
    [],
    [],
    'bo-forward-retry'
);
serverReload.addHandler(chatSubscribeLog);
chatSubscribeLog.start();


// Chess
const chessSubscribeLog = new SubscribeLog(
    'chess',
    new ChessMessageHandler(), 
    config.SOURCE_KAFKA_CHESS_TOPICS, 
    config.CHESS_CONSUMER_GROUP_ID || 'subscribe-tracking-chess-result-es-1',
    config.MAX_NB_MSG,
    ['chess'],
    ['ktc_7993'],
    [ 'ktcg_7998'],
    'bo-forward-retry'
);
serverReload.addHandler(chessSubscribeLog);
chessSubscribeLog.start();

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
