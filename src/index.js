require('dotenv').config({path: `${__dirname}/../.env`});
const subscribeLog = require('./source/subscribe-log-sync');
const rngHandler = require('./services/handler/rng-handler');
const slotHandler = require('./services/handler/slot-handler');

const config = require('./config');
require('./lib/server')({
  serverPort  : config.SERVER_PORT,
  subscribeLog,
});

subscribeLog.start({
  subscribeTopics  : config.SOURCE_KAFKA_RNG_TOPICS,
  subscribeGroupId : config.RNG_CONSUMER_GROUP_ID || 'subscribe-tracking-rng-result-es-1',
  subscribeHandler : rngHandler,
  subscribeMaxMsg  : config.MAX_NB_MSG,
  serviceIds       : [ 'kt' ],
  retryTopic       : 'bo-forward-retry',
});

subscribeLog.start({
  subscribeTopics  : config.SOURCE_KAFKA_SLOT_TOPICS,
  subscribeGroupId : config.SLOT_CONSUMER_GROUP_ID || 'subscribe-tracking-slot-result-es-1',
  subscribeHandler : slotHandler,
  subscribeMaxMsg  : config.MAX_NB_MSG,
  serviceIds       : [ 'kts' ],
  retryTopic       : 'bo-forward-retry',
});
