require('dotenv').config();
const subscribeLog = require('./source/subscribe-log');
const slotHandler = require('./services/rtp-slot-handler');
const config = require('./config');
require('./lib/server')({
  serverPort  : config.SLOT_RTP_SERVER_PORT,
  subscribeLog,
});

subscribeLog.start({
  subscribeTopics  : config.SOURCE_KAFKA_SLOT_TOPICS,
  subscribeGroupId : config.SLOT_RTP_CONSUMER_GROUP_ID || 'subscribe-tracking-rtp-slot-result-es-5',
  subscribeHandler : slotHandler,
  subscribeMaxMsg  : config.SLOT_RTP_MAX_NB_MSG,
  serviceIds       : [ 'kts_9', 'ktmn_5999' ],
  retryTopic       : 'bo-slot-retry',
});
