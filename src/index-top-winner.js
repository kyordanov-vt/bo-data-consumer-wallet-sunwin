require('dotenv').config();
const subscribeLog = require('./source/subscribe-log');
const topWinnerHandler = require('./services/top-winner-handler');
const config = require('./config');
require('./lib/server')({
  serverPort  : config.TOP_WINNER_SERVER_PORT,
  subscribeLog,
});

subscribeLog.start({
  subscribeTopics  : config.SOURCE_KAFKA_TOP_WINNER_TOPICS,
  subscribeGroupId : config.TOP_WINNER_CONSUMER_GROUP_ID || 'subscribe-tracking-top-winner-bo',
  subscribeHandler : topWinnerHandler,
  subscribeMaxMsg  : config.TOP_WINNER_MAX_NB_MSG,
  serviceIds       : [ 'kts', 'ktc', 'ktrng', 'ktmn' ,'ktf'],
  retryTopic       : 'bo-top-winner-retry',
});
