require('dotenv').config({path: `${__dirname}/../../.env`});
const SubscribeLog = require('../source/subscribe-log-kafka-class');
const FishMessageHandler = require('../services/handler/fish-handler');

const config = require('../config');
const serverReload = require('../lib/server')(config.FISH_SERVER_PORT);

// fish
// const fishSubscribeLog = new SubscribeLog(
//     'fish',
//     new FishMessageHandler(), 
//     config.SOURCE_KAFKA_FISH_TOPICS, 
//     config.FISH_CONSUMER_GROUP_ID || 'subscribe-tracking-fish-result-es-1',
//     config.MAX_NB_MSG,
//     ['fish'],
//     ['ktf_1'],
//     [],
//     'bo-forward-retry'
// );
// serverReload.addHandler(fishSubscribeLog);
// fishSubscribeLog.start();

// boris
// const msg = {"ver":1,"cat":"fish","sId":"ktf_1988","iId":"1988","svId":"6400","act":"Bet","uId":"gemi_user1014","dn":"Gemi U.1014","uTp":"USER","gKd":"3","dId":"desk_0","psId":"3f572b1d-adcd-4c23-a4bd-97913fab5e66","lTp":"BorisEndSession","cont":{"wAmt":20120050,"bAmt":2000,"fKd":63,"status":"WIN","tiUtc":1617074086290,"items":[{"id":1,"type":6,"count":1,"amt":0,"wAmt":0},{"id":2,"type":9,"count":1,"amt":0,"wAmt":0},{"id":3,"type":13,"count":1,"amt":0,"wAmt":0},{"id":4,"type":5,"count":1,"amt":0,"wAmt":0}],"bullets":[{"id":50,"count":2,"amount":1000}],"jpInf":[{"jpId":"TPDD1988_BORIS_GRAND","jpAmt":20000050,"wti":1617074086299}]},"kafkaInfo":{"key":"default","offset":374618,"partition":0,"timestamp":1617074086290,"topic":"staging-fish-v2"}}
// new FishMessageHandler().processData(msg, {msg});