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

// FireStormEndSession
// const msg = {"ver":1,"cat":"fish","sId":"ktf_1996","iId":"1996","svId":"5100","act":"Bet","uId":"null","dn":"nick_null","uTp":"0","gKd":"3","dId":"desk_0","psId":"73d5fc37-d25b-442c-af9a-dac019e1122b","lTp":"FireStormEndSession","cont":{"bAmt":1000,"mulRe":500,"wAmt":186000,"bId":50,"skId":8,"skNa":"FireStorm","status":"WIN","tiUtc":1619604163558,"mulg":1,"time":9000,"count":13,"fKd":2}}
// FireStorm
// const msg = {"ver":1,"cat":"fish","sId":"ktf_1996","iId":"1996","svId":"6400","act":"Bet","uId":"ktek_user1086","dn":"Ktek U.1086","uTp":"USER","gKd":"3","dId":"desk_0","psId":"ede812a4-b1fd-40b9-8738-64231f986b64","lTp":"FireStorm","conts":[{"bId":50,"bAmt":1000,"fId":77,"fKd":5,"fcate":"normal","payout":6,"status":"WIN","wAmt":0,"frTy":100008,"tiUtc":1619616024536,"items":[{"id":"firestorm-extra-time","refItem":"FireStorm","type":5000,"count":1,"unitAmount":0,"amount":0}],"uid":"2e23ec6a-67aa-453a-b78b-576376288759"}],"kafkaInfo":{"key":"default","offset":726137,"partition":0,"timestamp":1619672963922,"topic":"staging-fish-v2"}}
// new FishMessageHandler().processData(msg, {msg});