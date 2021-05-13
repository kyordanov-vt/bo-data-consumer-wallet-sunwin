require('dotenv').config({path: `${__dirname}/../../../.env`});
const SubscribeLog = require('../../source/subscribe-log-kafka-class');
const FishMessageHandler = require('../../services/handler/fish-handler');

const config = require('../../config');
const serverReload = require('../../lib/server')(config.FISH_SERVER_PORT);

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

// normal data
// const msg = {"ver":1,"cat":"fish","sId":"ktf_1992","iId":"1992","svId":"5800","act":"Bet","uId":"gemi_user1083","dn":"Gemi User1083","uTp":"USER","gKd":1,"dId":"5800_340","psId":"dd170aa5-a6e9-4302-8dae-27f4d96f2dd4","lTp":"Bomb","cont":{"bAmt":100,"mulRe":400,"wAmt":45000,"bId":10,"fKd":43,"dt":[{"wAmt":300,"pay":3,"fKd":1,"status":"WIN"},{"wAmt":300,"pay":3,"fKd":1,"status":"WIN"},{"wAmt":300,"pay":3,"fKd":1,"status":"WIN"},{"wAmt":300,"pay":3,"fKd":1,"status":"WIN"},{"wAmt":300,"pay":3,"fKd":1,"status":"WIN"},{"wAmt":300,"pay":3,"fKd":1,"status":"WIN"},{"wAmt":300,"pay":3,"fKd":1,"status":"WIN"},{"wAmt":300,"pay":3,"fKd":1,"status":"WIN"},{"wAmt":400,"pay":4,"fKd":2,"status":"WIN"},{"wAmt":400,"pay":4,"fKd":2,"status":"WIN"},{"wAmt":400,"pay":4,"fKd":2,"status":"WIN"},{"wAmt":400,"pay":4,"fKd":2,"status":"WIN"},{"wAmt":400,"pay":4,"fKd":2,"status":"WIN"},{"wAmt":400,"pay":4,"fKd":2,"status":"WIN"},{"wAmt":500,"pay":5,"fKd":3,"status":"WIN"},{"wAmt":500,"pay":5,"fKd":3,"status":"WIN"},{"wAmt":500,"pay":5,"fKd":3,"status":"WIN"},{"wAmt":500,"pay":5,"fKd":3,"status":"WIN"},{"wAmt":600,"pay":6,"fKd":4,"status":"WIN"},{"wAmt":600,"pay":6,"fKd":4,"status":"WIN"},{"wAmt":600,"pay":6,"fKd":4,"status":"WIN"},{"wAmt":600,"pay":6,"fKd":4,"status":"WIN"},{"wAmt":1000,"pay":10,"fKd":8,"status":"WIN"},{"wAmt":1000,"pay":10,"fKd":8,"status":"WIN"},{"wAmt":1000,"pay":10,"fKd":8,"status":"WIN"},{"wAmt":1800,"pay":18,"fKd":11,"status":"WIN"},{"wAmt":0,"pay":20,"fKd":12,"status":"LOSE"},{"wAmt":0,"pay":20,"fKd":12,"status":"LOSE"},{"wAmt":0,"pay":20,"fKd":12,"status":"LOSE"},{"wAmt":3000,"pay":30,"fKd":14,"status":"WIN"},{"wAmt":10,"pay":30,"fKd":14,"status":"LOSE"},{"wAmt":5000,"pay":50,"fKd":16,"status":"WIN"},{"wAmt":0,"pay":50,"fKd":16,"status":"LOSE"},{"wAmt":0,"pay":80,"fKd":18,"status":"LOSE"},{"wAmt":0,"pay":80,"fKd":18,"status":"LOSE"},{"wAmt":0,"pay":80,"fKd":20,"status":"LOSE"},{"wAmt":0,"pay":180,"fKd":20,"status":"LOSE"},{"wAmt":22000,"pay":220,"fKd":23,"status":"WIN"},{"wAmt":600,"pay":6,"fKd":4,"status":"WIN"},{"wAmt":400,"pay":4,"fKd":2,"status":"WIN"}],"status":"WIN","tiUtc":1615435021641}}

// add field rIdx - round Index, rTi - roundTime of bullet, srTi - start round time
const msg = {"ver":1,"cat":"fish","sId":"ktf_1992","iId":"1992","svId":"5800","act":"Bet","uId":"ktek_user1064","dn":"†Blavk†","uTp":"USER","gKd":1,"dId":"5800_2","psId":"1ece2e21-b067-46ae-b821-ed93e0e09f5c","lTp":"Normal","conts":[{"bId":130,"bAmt":100000,"jpAmt":200,"fKd":0,"fcate":"normal-fish","payout":2,"status":"LOSE","wAmt":0,"frTy":3,"rIdx":0,"rTyp":"normal","brTi":8799,"srTi":1620887781747,"tiUtc":1620887790546,"skInf":{"skId":0,"prog":0,"score":0,"lvl":0,"per":0},"items":[]}],"kafkaInfo":{"key":"default","offset":304445,"partition":0,"timestamp":1616518014050,"topic":"staging-fish-v2"}}

new FishMessageHandler().processData(msg, {msg})