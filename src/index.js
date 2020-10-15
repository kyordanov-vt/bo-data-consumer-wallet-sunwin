require('dotenv').config({path: `${__dirname}/../.env`});
const subscribeLog = require('./source/subscribe-log-sync');
const consumerHandler = require('./services/consumer-forward-handler');
const config = require('./config');
require('./lib/server')({
  serverPort  : config.SERVER_PORT,
  subscribeLog,
});

subscribeLog.start({
  subscribeTopics  : config.SOURCE_KAFKA_TOPICS,
  subscribeGroupId : config.CONSUMER_GROUP_ID || 'subscribe-tracking-result-es-1',
  subscribeHandler : consumerHandler,
  subscribeMaxMsg  : config.MAX_NB_MSG,
  serviceIds       : [ 'kt' ],
  retryTopic       : 'bo-forward-retry',
});
