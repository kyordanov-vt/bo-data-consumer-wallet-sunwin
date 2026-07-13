require('dotenv').config({path: `${__dirname}/../.env`});
const SubscribeLog = require('./source/subscribe-log-kafka-class');
const SubscribeLogNoFilter = require('./source/subscribe-log-kafka-class-no-filter');
const SubscribeZeromqLog = require('./source/subscribe-log-zeromq-class');
const SlotMessageHandler = require('./services/handler/slot-handler');
const RngMessageHandler = require('./services/handler/rng-handler');
const ZombieMessageHandler = require('./services/handler/zombie-handler');
const CardMessageHandler = require('./services/handler/card-handler');
const BattleMessageHandler = require('./services/handler/battle-handler');
const FishMessageHandler = require('./services/handler/fish-handler');
const WalletMessageHandler = require('./services/handler/wallet-handler');
const ChatMessageHandler = require('./services/handler/chat-handler');
const TurnOverHandler = require('./services/handler/turn-over-handler');
const ChessMessageHandler = require('./services/handler/chess-handler');
const TopWinnerMessageHandler = require('./services/handler/top-winner-handler');
const PromotionMessageHandler = require('./services/handler/promotion-handler');
const ActivityMessageHandler = require('./services/handler/activity-handler');

const config = require('./config');

const serverReload = require('./lib/server')(config.SERVER_PORT);


// activity
const activitySubscribeLog = new SubscribeLogNoFilter(
    'activity',
    new ActivityMessageHandler(),
    config.SOURCE_KAFKA_ACTIVITY_TOPICS, 
    config.ACTIVITY_CONSUMER_GROUP_ID || 'subscribe-tracking-activity-es-1',
    config.MAX_NB_MSG,
    [''],
    [],
    'bo-forward-retry'
);
serverReload.addHandler(activitySubscribeLog);
activitySubscribeLog.start();

// slot
const slotSubscribeLog = new SubscribeLog(
    'slot',
    new SlotMessageHandler(), 
    config.SOURCE_KAFKA_SLOT_TOPICS, 
    config.SLOT_CONSUMER_GROUP_ID || 'subscribe-tracking-slot-result-es-1',
    config.MAX_NB_MSG,
    ['slot'],
    ['kts'],
    ['kts_6999', 'kts_6998'],
    'bo-forward-retry'
);
serverReload.addHandler(slotSubscribeLog);
slotSubscribeLog.start();

// rng
const rngSubscribeLog = new SubscribeLog(
    'rng',
    new RngMessageHandler(), 
    config.SOURCE_KAFKA_RNG_TOPICS, 
    config.RNG_CONSUMER_GROUP_ID || 'subscribe-tracking-rng-result-es-1',
    config.MAX_NB_MSG,
    ['rng'],
    ['ktrng','ktmn_5998'],
    ['ktrng_3973','ktrng_3965','ktrng_3966'],
    'bo-forward-retry'
);
serverReload.addHandler(rngSubscribeLog);
rngSubscribeLog.start();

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

// wallet
const walletSubscribeLog = new SubscribeLog(
    'wallet',
    new WalletMessageHandler(), 
    config.SOURCE_KAFKA_WALLET_TOPICS, 
    config.WALLET_CONSUMER_GROUP_ID || 'subscribe-tracking-wallet-report-es-1',
    config.MAX_NB_MSG,
    ['wallet'],
    ['ktek_wallet', 'game_wallet'],
    [],
    'bo-forward-retry'
);
serverReload.addHandler(walletSubscribeLog);
walletSubscribeLog.start();

// Chat
const chatSubscribeLog = new SubscribeZeromqLog(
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

//Turn over
const TurnOverToSubscribeLog = new SubscribeLogNoFilter(
    'turn-over',
    new TurnOverHandler(), 
    config.SOURCE_KAKFA_TURN_OVER_TOPICS, 
    config.TURN_OVER_CONSUMER_GROUP_ID || 'subscribe-tracking-turn-over-to-es-2',
    config.MAX_NB_MSG,
    [""],
    [],
    'bo-forward-retry'
);
serverReload.addHandler(TurnOverToSubscribeLog);
TurnOverToSubscribeLog.start();

//Promotion
const promotionToSubscribeLog = new SubscribeLogNoFilter(
    'promotion',
    new PromotionMessageHandler(), 
    config.SOURCE_KAFKA_PROMOTION_TOPICS, 
    config.PROMOTION_CONSUMER_GROUP_ID || 'subscribe-tracking-promotion-to-es-2',
    config.MAX_NB_MSG,
    [""],
    [],
    'bo-forward-retry'
);
serverReload.addHandler(promotionToSubscribeLog);
promotionToSubscribeLog.start();

// chess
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

// top winner
const topWinnerSubscribeLog = new SubscribeLog(
    'top-winner',
    new TopWinnerMessageHandler(), 
    config.SOURCE_KAFKA_TOP_WINNER_TOPICS, 
    config.TOP_WINNER_CONSUMER_GROUP_ID || 'subscribe-tracking-top-winner-es-1',
    config.MAX_NB_MSG,
    ['rng', 'slot', 'chess', 'fish', 'battle', 'zombie'],
    ['kt'],
    ['ktek_wallet'],
    'bo-forward-retry'
);
serverReload.addHandler(topWinnerSubscribeLog);
topWinnerSubscribeLog.start();
