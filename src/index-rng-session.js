require('dotenv').config();
const subscribeLog = require('./source/subscribe-log');
const rngSessionHandler = require('./services/rng-session-handler');
const config = require('./config');
require('./lib/server')({
  serverPort  : config.RNG_SESSION_SERVER_PORT,
  subscribeLog,
});

subscribeLog.start({
  subscribeTopics  : config.SOURCE_KAFKA_RNG_SESSION_TOPICS,
  subscribeGroupId : config.RNG_SESSION_CONSUMER_GROUP_ID || 'subscribe-tracking-rng-session-result-es-1',
  subscribeHandler : rngSessionHandler,
  serviceIds       : [ 'ktrng_3', 'ktmn_5998' ],
  retryTopic       : 'bo-rng-session-retry',
});
