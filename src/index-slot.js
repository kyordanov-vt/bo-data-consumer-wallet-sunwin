require('dotenv').config({path: `${__dirname}/../.env`});
const SubscribeLog = require('./source/subscribe-log-kafka-class');
const SlotMessageHandler = require('./services/handler/slot-handler');

const config = require('./config');
const serverReload = require('./lib/server')(config.SLOT_SERVER_PORT);

// slot
const slotSubscribeLog = new SubscribeLog(
    'slot',
    new SlotMessageHandler(), 
    config.SOURCE_KAFKA_SLOT_TOPICS, 
    config.SLOT_CONSUMER_GROUP_ID || 'subscribe-tracking-slot-result-es-1',
    config.MAX_NB_MSG,
    ['slot'],
    [ 'kts_9'],
    ['kts_6999', 'kts_6998'],
    'bo-forward-retry'
);
serverReload.addHandler(slotSubscribeLog); 
slotSubscribeLog.start();