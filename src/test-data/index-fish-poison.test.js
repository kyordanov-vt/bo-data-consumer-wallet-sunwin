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

// poison
// const msg = { "lTp": "Poison","ver": 1,"cat": "fish","sId": "ktf_1988","iId": "1988","svId": "61220","act": "Bet","uId": "ktek_user1286","dn": "Ktek U.1286","uTp": "USER","gKd": "3","dId": "cd9c11af-e272-469b-8f3e-a7254147dd3a","psId": "b7357975-c674-438c-acf9-bd684a222efd","cont": { "bAmt": 5000,"mulRe": 157,"wAmt": 785000,"bId": 70,"fKd": 47,"fid": 1620103977071,"fon": 4,"dt": [ { "wAmt": 15000,"pay": 3,"fKd": 1,"status": "WIN"},{ "wAmt": 20000,"pay": 4,"fKd": 2,"status": "WIN"},{ "wAmt": 30000,"pay": 6,"fKd": 4,"status": "WIN"},{ "wAmt": 30000,"pay": 6,"fKd": 4,"status": "WIN"},{ "wAmt": 30000,"pay": 6,"fKd": 4,"status": "WIN"},{ "wAmt": 30000,"pay": 6,"fKd": 4,"status": "WIN"},{ "wAmt": 30000,"pay": 6,"fKd": 4,"status": "WIN"},{ "wAmt": 40000,"pay": 8,"fKd": 6,"status": "WIN"},{ "wAmt": 40000,"pay": 8,"fKd": 6,"status": "WIN"},{ "wAmt": 50000,"pay": 10,"fKd": 8,"status": "WIN"},{ "wAmt": 50000,"pay": 10,"fKd": 8,"status": "WIN"},{ "wAmt": 90000,"pay": 18,"fKd": 11,"status": "WIN"},{ "wAmt": 90000,"pay": 18,"fKd": 11,"status": "WIN"},{ "wAmt": 90000,"pay": 18,"fKd": 11,"status": "WIN"},{ "wAmt": 150000,"pay": 30,"fKd": 14,"status": "WIN"},{ "wAmt": 0,"pay": 30,"fKd": 14,"status": "LOSE"}],"status": "WIN","tiUtc": 1620104014029},"kafkaInfo": { "key": "default","offset": 751397,"partition": 0,"timestamp": 1620104014029,"topic": "staging-fish-v2"}}
// const msg = { "lTp": "Poison","ver": 1,"cat": "fish","sId": "ktf_1988","iId": "1988","svId": "61220","act": "Bet","uId": "ktek_user1286","dn": "Ktek U.1286","uTp": "USER","gKd": "3","dId": "cd9c11af-e272-469b-8f3e-a7254147dd3a","psId": "b7357975-c674-438c-acf9-bd684a222efd","cont": { "bAmt": 5000,"mulRe": 45,"wAmt": 225000,"bId": 70,"fKd": 47,"fid": 1620103977071,"fon": 3,"dt": [ { "wAmt": 15000,"pay": 3,"fKd": 1,"status": "WIN"},{ "wAmt": 0,"pay": 3,"fKd": 1,"status": "LOSE"},{ "wAmt": 0,"pay": 4,"fKd": 2,"status": "LOSE"},{ "wAmt": 20000,"pay": 4,"fKd": 2,"status": "WIN"},{ "wAmt": 20000,"pay": 4,"fKd": 2,"status": "WIN"},{ "wAmt": 20000,"pay": 4,"fKd": 2,"status": "WIN"},{ "wAmt": 0,"pay": 6,"fKd": 4,"status": "LOSE"},{ "wAmt": 0,"pay": 6,"fKd": 4,"status": "LOSE"},{ "wAmt": 0,"pay": 6,"fKd": 4,"status": "LOSE"},{ "wAmt": 0,"pay": 6,"fKd": 4,"status": "LOSE"},{ "wAmt": 0,"pay": 6,"fKd": 4,"status": "LOSE"},{ "wAmt": 0,"pay": 8,"fKd": 6,"status": "LOSE"},{ "wAmt": 0,"pay": 8,"fKd": 6,"status": "LOSE"},{ "wAmt": 0,"pay": 10,"fKd": 8,"status": "LOSE"},{ "wAmt": 0,"pay": 10,"fKd": 8,"status": "LOSE"},{ "wAmt": 0,"pay": 18,"fKd": 11,"status": "LOSE"},{ "wAmt": 0,"pay": 18,"fKd": 11,"status": "LOSE"},{ "wAmt": 0,"pay": 18,"fKd": 11,"status": "LOSE"},{ "wAmt": 0,"pay": 30,"fKd": 14,"status": "LOSE"},{ "wAmt": 0,"pay": 30,"fKd": 14,"status": "LOSE"},{ "wAmt": 150000,"pay": 30,"fKd": 14,"status": "WIN"},{ "wAmt": 0,"pay": 100,"fKd": 20,"status": "LOSE"},{ "wAmt": 0,"pay": 120,"fKd": 20,"status": "LOSE"},{ "wAmt": 0,"pay": 180,"fKd": 22,"status": "LOSE"},{ "wAmt": 0,"pay": 220,"fKd": 23,"status": "LOSE"}],"status": "WIN","tiUtc": 1620104014021},"kafkaInfo": { "key": "default","offset": 751396,"partition": 0,"timestamp": 1620104014021,"topic": "staging-fish-v2"}}

// bot data
// const msg = { "lTp": "Poison","ver": 1,"cat": "fish","sId": "ktf_1988","iId": "1988","svId": "61220","act": "Bet","uId": "ktek_user1286","dn": "Ktek U.1286","uTp": "BOT","gKd": "3","dId": "cd9c11af-e272-469b-8f3e-a7254147dd3a","psId": "b7357975-c674-438c-acf9-bd684a222efd","cont": { "bAmt": 5000,"mulRe": 45,"wAmt": 225000,"bId": 70,"fKd": 47,"fid": 1620103977071,"fon": 3,"dt": [ { "wAmt": 15000,"pay": 3,"fKd": 1,"status": "WIN"},{ "wAmt": 0,"pay": 3,"fKd": 1,"status": "LOSE"},{ "wAmt": 0,"pay": 4,"fKd": 2,"status": "LOSE"},{ "wAmt": 20000,"pay": 4,"fKd": 2,"status": "WIN"},{ "wAmt": 20000,"pay": 4,"fKd": 2,"status": "WIN"},{ "wAmt": 20000,"pay": 4,"fKd": 2,"status": "WIN"},{ "wAmt": 0,"pay": 6,"fKd": 4,"status": "LOSE"},{ "wAmt": 0,"pay": 6,"fKd": 4,"status": "LOSE"},{ "wAmt": 0,"pay": 6,"fKd": 4,"status": "LOSE"},{ "wAmt": 0,"pay": 6,"fKd": 4,"status": "LOSE"},{ "wAmt": 0,"pay": 6,"fKd": 4,"status": "LOSE"},{ "wAmt": 0,"pay": 8,"fKd": 6,"status": "LOSE"},{ "wAmt": 0,"pay": 8,"fKd": 6,"status": "LOSE"},{ "wAmt": 0,"pay": 10,"fKd": 8,"status": "LOSE"},{ "wAmt": 0,"pay": 10,"fKd": 8,"status": "LOSE"},{ "wAmt": 0,"pay": 18,"fKd": 11,"status": "LOSE"},{ "wAmt": 0,"pay": 18,"fKd": 11,"status": "LOSE"},{ "wAmt": 0,"pay": 18,"fKd": 11,"status": "LOSE"},{ "wAmt": 0,"pay": 30,"fKd": 14,"status": "LOSE"},{ "wAmt": 0,"pay": 30,"fKd": 14,"status": "LOSE"},{ "wAmt": 150000,"pay": 30,"fKd": 14,"status": "WIN"},{ "wAmt": 0,"pay": 100,"fKd": 20,"status": "LOSE"},{ "wAmt": 0,"pay": 120,"fKd": 20,"status": "LOSE"},{ "wAmt": 0,"pay": 180,"fKd": 22,"status": "LOSE"},{ "wAmt": 0,"pay": 220,"fKd": 23,"status": "LOSE"}],"status": "WIN","tiUtc": 1620104014021},"kafkaInfo": { "key": "default","offset": 751396,"partition": 0,"timestamp": 1620104014021,"topic": "staging-fish-v2"}}

// new FishMessageHandler().processData(msg, {msg});