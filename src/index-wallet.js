require('dotenv').config();
const subscribeLog = require('./source/subscribe-log');
const walletHandler = require('./services/wallet-handler');
const config = require('./config');
require('./lib/server')({
  serverPort: config.WALLET_SERVER_PORT,
  subscribeLog,
});

subscribeLog.start({
  subscribeTopics  : config.SOURCE_KAFKA_WALLET_TOPICS,
  subscribeGroupId : 'subscribe-tracking-wallet-report',
  subscribeHandler : walletHandler,
  serviceIds       : ['ktek_wallet'],
});
