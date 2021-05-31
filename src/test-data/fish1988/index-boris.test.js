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

// new Rule Boris
// Ticket BO-617
// boris - command
const msg = {"lTp":"Normal","ver":1,"cat":"fish","sId":"ktf_1988","iId":"1988","svId":"61210","act":"Bet","conts":[{"bId":130,"bAmt":100000,"jpAmt":30002100,"fKd":0,"fcate":"normal-fish","payout":2,"status":"LOSE","wAmt":0,"frTy":0,"rTyp":1,"rIdx":0,"brTi":3951187,"srTi":1622015878308,"tiUtc":1622019829495,"skInf":{"skId":0,"prog":0,"score":0,"lvl":0,"per":0},"items":[]},{"bId":130,"bAmt":100000,"jpAmt":30002500,"fKd":63,"fcate":"boss-boris","payout":0,"status":"LOSE","wAmt":0,"frTy":2,"rTyp":1,"rIdx":0,"brTi":3954296,"srTi":1622015878308,"tiUtc":1622019832605,"skInf":{"skId":0,"prog":0,"score":0,"lvl":0,"per":0},"items":[{"id":"boris-item","type":1,"count":1,"refType":"bullet","unitAmount":50000,"amount":50000}]},{"bId":130,"bAmt":100000,"jpAmt":30002500,"fKd":63,"fcate":"boss-boris","payout":0,"status":"LOSE","wAmt":0,"frTy":2,"rTyp":1,"rIdx":0,"brTi":3954477,"srTi":1622015878308,"tiUtc":1622019832785,"skInf":{"skId":0,"prog":0,"score":0,"lvl":0,"per":0},"items":[{"id":"boris-item","type":2,"count":1,"refType":"bullet","unitAmount":125000,"amount":125000}]}],"uId":"ktek_user1188","dn":" HL","uTp":"USER","gKd":"3","dId":"8d7b8252-b953-4aa1-8302-dbcb513687cc","psId":"22f834ee-949d-4ff7-b8b7-506f0517c595","kafkaInfo":{"key":"default","offset":1142556,"partition":0,"timestamp":1622019835965,"topic":"staging-fish-v2"}};

// boris - BorisEndSession
// const msg = { "ver": 1,"cat": "fish","sId": "ktf_1988","iId": "1988","svId": "61210","act": "Bet","uId": "ktek_user1188","dn": " HL","uTp": "USER","gKd": "3","dId": "8d7b8252-b953-4aa1-8302-dbcb513687cc","psId": "ac4255f5-c9ed-41fd-b9e7-7f7b02006b37","lTp": "BorisEndSession","cont": { "walletAmt": 560836971,"wAmt": 53284900,"jpAmt": 30009899.999999996,"xAmt": 30009899.999999996,"xPer": 0.9999999999999999,"fKd": 63,"status": "WIN","tiUtc": 1622024991965,"items": [ ],"jpInf": [ { "jpId": "TPDD1988_JP_GRAND","jpAmt": 30009899.999999996,"wti": 1622024991000,"jpPer": 0.9999999999999999,"wAmt": 30009899.999999996}]},"kafkaInfo": { "key": "default","offset": 1147727,"partition": 0,"timestamp": 1622024991965,"topic": "staging-fish-v2"}};

new FishMessageHandler().processData(msg, {msg});