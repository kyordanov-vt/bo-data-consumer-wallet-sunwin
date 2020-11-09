require('dotenv').config({ path: `${__dirname}/../.env` });
const subscribeLog = require('./source/subscribe-log');
const fishHandler = require('./services/fish-handler');
const config = require('./config');
require('./lib/server')({
  serverPort  : config.FISH_SERVER_PORT,
  subscribeLog,
});

subscribeLog.start({
  subscribeTopics  : config.SOURCE_KAFKA_FISH_TOPICS,
  subscribeGroupId : config.FISH_CONSUMER_GROUP_ID || 'subscribe-tracking-fish-result-es-5',
  subscribeHandler : fishHandler,
  subscribeMaxMsg  : config.FISH_MAX_NB_MSG,
  serviceIds       : [ 'ktf_1' ],
  retryTopic       : 'bo-fish-retry',
});