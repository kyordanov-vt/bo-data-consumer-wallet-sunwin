require('dotenv').config();
const subscribeLog = require('./source/subscribe-log');
const slotHandler = require('./services/slot-handler');
const config = require('./config');
require('./lib/server')({
  serverPort  : config.SLOT_SERVER_PORT,
  subscribeLog,
});

subscribeLog.start({
  subscribeTopics  : config.SOURCE_KAFKA_SLOT_TOPICS,
  subscribeGroupId : 'subscribe-tracking-slot-result',
  subscribeHandler : slotHandler,
  serviceIds       : [ 'kts_9', 'ktmn_5999' ]
});
