require('dotenv').config({path: `${__dirname}/../.env`});
const SubscribeLog = require('./source/subscribe-log-kafka-class-no-filter');
const TurnOverTOHandler = require('./services/handler/turn-over-handler');

const config = require('./config');
const serverReload = require('./lib/server')(config.TURN_OVER_SERVER_PORT);

const TurnOverToSubscribeLog = new SubscribeLog(
    'turn-over',
    new TurnOverTOHandler(), 
    config.SOURCE_KAKFA_TURN_OVER_TOPICS, 
    config.TURN_OVER_CONSUMER_GROUP_ID || 'subscribe-tracking-turn-over-to-es-2',
    config.MAX_NB_MSG,
    [""],
    [],
    'bo-forward-retry'
);
serverReload.addHandler(TurnOverToSubscribeLog);
TurnOverToSubscribeLog.start();