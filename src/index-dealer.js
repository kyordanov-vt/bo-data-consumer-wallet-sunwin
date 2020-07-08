require('dotenv').config();
const subscribeLog = require('./source/subscribe-log');
const dealerHandler = require('./services/dealer-handler');
const config = require('./config');
require('./lib/server')({
  serverPort: config.DEALER_SERVER_PORT,
  subscribeLog,
});

subscribeLog.start({
  subscribeTopics  : config.SOURCE_KAFKA_DEALER_TOPICS,
  subscribeGroupId : config.DEALER_CONSUMER_GROUP_ID || 'subscribe-tracking-dealer-report-es-7',
  subscribeHandler : dealerHandler,
  subscribeMaxMsg  : config.DEALER_MAX_NB_MSG,
  serviceIds       : ['ktc_7995', /*'ktcg_7998'*/],
  retryTopic       : 'bo-dealer-retry',
});
