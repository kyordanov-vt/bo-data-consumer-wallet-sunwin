require('dotenv').config({path: `${__dirname}/../.env`});
const SubscribeLog = require('./source/subscribe-log-kafka-class');
const FishMessageHandler = require('./services/handler/fish-handler');
const WalletMessageHandler = require('./services/handler/wallet-handler');

const config = require('./config');

const serverReload = require('./lib/server')(config.SERVER_PORT);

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
