require('dotenv').config();
const subscribeLog = require('./source/subscribe-log-sync');
const walletHandler = require('./services/wallet-handler');
const config = require('./config');
require('./lib/server')({
  serverPort: config.WALLET_SERVER_PORT,
  subscribeLog,
});

subscribeLog.start({
  subscribeTopics  : config.SOURCE_KAFKA_WALLET_TOPICS,
  subscribeGroupId : config.WALLET_CONSUMER_GROUP_ID || 'subscribe-tracking-wallet-report-es-7',
  subscribeHandler : walletHandler,
  subscribeMaxMsg  : config.WALLET_MAX_NB_MSG,
  serviceIds       : ['ktek_wallet'],
  retryTopic       : 'bo-wallet-retry',
});
