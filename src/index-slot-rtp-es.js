require('dotenv').config();
const subscribeLog = require('./source/subscribe-log');
const slotRTPHandler = require('./services/rtp-slot-handler-es');
const config = require('./config');
require('./lib/server')({
  serverPort  : config.SLOT_RTP_SERVER_PORT,
  subscribeLog,
});

subscribeLog.start({
  subscribeTopics  : config.SOURCE_KAFKA_SLOT_RTP_TOPICS,
  subscribeGroupId : config.SLOT_RTP_CONSUMER_GROUP_ID || 'subscribe-tracking-rtp-slot',
  subscribeHandler : slotRTPHandler,
  subscribeMaxMsg  : config.SLOT_RTP_MAX_NB_MSG,
  serviceIds       : [ 'kt'],
  retryTopic       : 'bo-top-winner-retry',
});
