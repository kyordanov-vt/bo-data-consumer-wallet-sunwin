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

// Corona
// Ticket BO-659
// corona - command
const msg = {"logType":"GameResult","requestType":"Command","category":"fish","service":"ktf_1998","internal":"1998","action":"Bet","logInfo":{"result":{"playSessionId":"1c1a1410-6a81-4305-8ad0-6f04ac0b2966","betAmt":10000,"betId":90,"dragonRound":"","payout":40,"multiplier":1,"fcate":"range-fish","skillBetAmt":0,"gameServerID":"5230","gameServerKind":"1","desk":"7fcee70f-28a3-4e75-999c-80b76f5d8e69","winAmount":400000,"bullet":10000,"earn":400000,"fishKind":15,"fishID":221,"bulletID":0,"ticketId":0,"bulletID2":"bc6d9fe6-cf46-4c2b-aa55-1bae9e2fb67a","ticketId2":"bc6d9fe6-cf46-4c2b-aa55-1bae9e2fb67a","currentWallet":2541450770,"description":"Bet result - win","status":"WIN","eventItem":{"id":"e09befb6-87e8-4616-8dba-b1f0fcb1a690","type":"corona","status":2,"reward":5000000,"itemId":2,"startTime":1622168025846,"endTime":1622168072970,"wAmt":5000000}},"userId":"ktek_user1182"},"playSessionId":"1c1a1410-6a81-4305-8ad0-6f04ac0b2966","userId":"ktek_user1182","userType":"USER","displayName":"Ktek U.1182","timeUTC":1622168072970}

new FishMessageHandler().processData(msg, {msg});