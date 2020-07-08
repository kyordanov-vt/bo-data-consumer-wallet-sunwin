require('dotenv').config();
const subscribeLog = require('./source/subscribe-log');
const cardHandler = require('./services/card-handler');
const config = require('./config');
require('./lib/server')({
  serverPort: config.CARD_SERVER_PORT,
  subscribeLog,
});

subscribeLog.start({
  subscribeTopics  : config.SOURCE_KAFKA_CARD_TOPICS,
  subscribeGroupId : config.CARD_CONSUMER_GROUP_ID || 'subscribe-tracking-card-report-es-7',
  subscribeHandler : cardHandler,
  subscribeMaxMsg  : config.CARD_MAX_NB_MSG,
  serviceIds       : ['ktc_7995', /*'ktcg_7998'*/],
  retryTopic       : 'bo-card-retry',
});
