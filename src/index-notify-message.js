require('dotenv').config({path: `${__dirname}/../.env`});
const SubscribeLog = require('./source/subscribe-log-kafka-class-no-filter');
const NotifyMessageHandler = require('./services/handler/notify-message-handler');

const config = require('./config');
const serverReload = require('./lib/server')(config.NOTIFY_MESSAGE_SERVER_PORT);

const NotifyMessageSubscribeLog = new SubscribeLog(
    'notify-message-handler',
    new NotifyMessageHandler(), 
    [config.SOURCE_KAFKA_NOTIFY_TOPIC],
    config.NOTIFY_MESSAGE_CONSUMER_GROUP_ID || 'notify-message-group-1',
    config.MAX_NB_MSG,
    [],
    [],
    'bo-forward-retry'
);
serverReload.addHandler(NotifyMessageSubscribeLog);
NotifyMessageSubscribeLog.start();
