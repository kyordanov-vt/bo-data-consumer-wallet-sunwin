require('dotenv').config({path: `${__dirname}/../.env`});
const SubscribeLogNoFilter = require('./source/subscribe-log-kafka-class-no-filter');
const ActivityMessageHandler = require('./services/handler/activity-handler');

const config = require('./config');
const serverReload = require('./lib/server')(config.ACTIVITY_SERVER_PORT);

// activity
const activitySubscribeLog = new SubscribeLogNoFilter(
    'activity',
    new ActivityMessageHandler(), 
    config.SOURCE_KAFKA_ACTIVITY_TOPICS, 
    config.ACTIVITY_CONSUMER_GROUP_ID || 'subscribe-tracking-activity-to-es-2',
    config.MAX_NB_MSG,
    [],
    [],
    'bo-forward-retry'
);
serverReload.addHandler(activitySubscribeLog);
activitySubscribeLog.start();