require('dotenv').config({path: `${__dirname}/../.env`});
const SubscribeLog = require('./source/subscribe-log-kafka-class-no-filter');
const PromotionTOHandler = require('./services/handler/promotion-handler');

const config = require('./config');
const serverReload = require('./lib/server')(config.PROMOTION_SERVER_PORT);

const PromotionToSubscribeLog = new SubscribeLog(
    'promotion',
    new PromotionTOHandler(), 
    config.SOURCE_KAKFA_PROMOTION_TOPICS, 
    config.PROMOTION_CONSUMER_GROUP_ID || 'subscribe-tracking-promotion-to-es-2',
    config.MAX_NB_MSG,
    [""],
    [],
    'bo-forward-retry'
);
serverReload.addHandler(PromotionToSubscribeLog);
PromotionToSubscribeLog.start();