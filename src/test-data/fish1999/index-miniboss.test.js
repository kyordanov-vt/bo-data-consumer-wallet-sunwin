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

// miniboss 
// Command not win euro21Reward
// const message = { "logType": "GameResult","requestType": "Command","category": "fish","service": "ktf_1999","internal": "1999","action": "Bet","logInfo": { "result": { "playSessionId": "67209907-8411-4021-b244-fe61b1b354c1","betAmt": 1000,"betId": 50,"dragonRound": "","payout": 150,"multiplier": 1,"fcate": "mini-boss","skillBetAmt": 0,"gameServerID": "6150","gameServerKind": "3","desk": "b5029e1c-8bed-4f21-9275-a8c9ffd0cc0f","winAmount": 0,"bullet": 1000,"earn": 0,"fishKind": 33,"fishID": 73574,"bulletID": 0,"ticketId": 0,"bulletID2": "2c018821-498e-49f2-9d30-dba14b551117","ticketId2": "2c018821-498e-49f2-9d30-dba14b551117","currentWallet": 99591000,"description": "Bet result - lose","status": "LOSE","isAuto": false,"fireType": 0,"cWallet": 99591000,"cJPAmt": 20000000,"eventEuro21Info": { "goldReward": 0,"itemId": "","listCurrentItem": "3,5,6,4,2"}},"userId": "gemi_user1074"},"playSessionId": "67209907-8411-4021-b244-fe61b1b354c1","userId": "gemi_user1074","userType": "USER","timeUTC": 1621398154668,"kafkaInfo": { "key": "default","offset": 2616601199,"partition": 0,"timestamp": 1621398154668,"topic": "staging-fish"}}

// Command win a euro21 letter
// const message = { "logType": "GameResult","requestType": "Command","category": "fish","service": "ktf_1999","internal": "1999","action": "Bet","logInfo": { "result": { "playSessionId": "67209907-8411-4021-b244-fe61b1b354c1","betAmt": 1000,"betId": 50,"dragonRound": "","payout": 150,"multiplier": 1,"fcate": "mini-boss","skillBetAmt": 0,"gameServerID": "6150","gameServerKind": "3","desk": "b5029e1c-8bed-4f21-9275-a8c9ffd0cc0f","winAmount": 0,"bullet": 1000,"earn": 0,"fishKind": 33,"fishID": 73574,"bulletID": 0,"ticketId": 0,"bulletID2": "d56624ff-d118-459c-b841-4e05e4ad7bce","ticketId2": "d56624ff-d118-459c-b841-4e05e4ad7bce","currentWallet": 99568000,"description": "Bet result - lose","status": "LOSE","isAuto": false,"fireType": 3,"cWallet": 99568000,"cJPAmt": 20000000,"eventEuro21Info": { "goldReward": 0,"itemId": "2","listCurrentItem": "3,5,6,4,2"}},"userId": "gemi_user1074"},"playSessionId": "67209907-8411-4021-b244-fe61b1b354c1","userId": "gemi_user1074","userType": "USER","timeUTC": 1621398165623,"kafkaInfo": { "key": "default","offset": 2616601492,"partition": 0,"timestamp": 1621398165623,"topic": "staging-fish"}}

// Command win euro21Reward
// const message = { "logType": "GameResult","requestType": "Command","category": "fish","service": "ktf_1999","internal": "1999","action": "Bet","logInfo": { "result": { "playSessionId": "67209907-8411-4021-b244-fe61b1b354c1","betAmt": 1000,"betId": 50,"dragonRound": "","payout": 150,"multiplier": 1,"fcate": "mini-boss","skillBetAmt": 0,"gameServerID": "6150","gameServerKind": "3","desk": "b5029e1c-8bed-4f21-9275-a8c9ffd0cc0f","winAmount": 0,"bullet": 1000,"earn": 0,"fishKind": 33,"fishID": 73574,"bulletID": 0,"ticketId": 0,"bulletID2": "0b7b891f-3805-4d0c-bb36-678abeda2695","ticketId2": "0b7b891f-3805-4d0c-bb36-678abeda2695","currentWallet": 104550000,"description": "Bet result - lose","status": "LOSE","isAuto": false,"fireType": 3,"cWallet": 104550000,"cJPAmt": 20000000,"eventEuro21Info": { "goldReward": 5000000,"itemId": "1","listCurrentItem": "3,5,6,4,2,1"}},"userId": "gemi_user1074"},"playSessionId": "67209907-8411-4021-b244-fe61b1b354c1","userId": "gemi_user1074","userType": "USER","timeUTC": 1621398170357,"kafkaInfo": { "key": "default","offset": 2616601642,"partition": 0,"timestamp": 1621398170357,"topic": "staging-fish"}}

// Command win euro21Reward and miniboss
// const message = {"logType":"GameResult","requestType":"Command","category":"fish","service":"ktf_1999","internal":"1999","action":"Bet","logInfo":{"result":{"playSessionId":"9bce7f0a-0955-4bd6-827c-5358a11cdbd7","betAmt":5000,"betId":70,"dragonRound":"","payout":150,"multiplier":1,"fcate":"mini-boss","skillBetAmt":0,"gameServerID":"6150","gameServerKind":"3","desk":"267a3794-957b-4840-a8b8-4ee2f6f0efc0","winAmount":600000,"bullet":5000,"earn":600000,"fishKind":33,"fishID":887,"bulletID":0,"ticketId":0,"bulletID2":"a1ad29d2-2a78-4faf-8811-b59b2347e5fb","ticketId2":"a1ad29d2-2a78-4faf-8811-b59b2347e5fb","currentWallet":230863494,"description":"Bet result - win","status":"WIN","isAuto":true,"fireType":4,"cWallet":230863494,"cJPAmt":20000000,"miniBossInfo":{"itemId":5,"itemName":"SHIELD","itemMultiple":120,"isKillMiniBoss":false,"bonusItems":[],"bonusFishes":0},"eventEuro21Info":{"goldReward":0,"itemId":"2","listCurrentItem":"5,3,6,4,2"}},"userId":"gemi_user1074"},"playSessionId":"9bce7f0a-0955-4bd6-827c-5358a11cdbd7","userId":"gemi_user1074","userType":"USER","timeUTC":1621419202388,"kafkaInfo":{"key":"default","offset":2616706018,"partition":0,"timestamp":1621419202388,"topic":"staging-fish"}}
const message = {"logType":"GameResult","requestType":"Command","category":"fish","service":"ktf_1999","internal":"1999","action":"Bet","logInfo":{"result":{"playSessionId":"9bce7f0a-0955-4bd6-827c-5358a11cdbd7","betAmt":5000,"betId":70,"dragonRound":"","payout":150,"multiplier":1,"fcate":"mini-boss","skillBetAmt":0,"gameServerID":"6150","gameServerKind":"3","desk":"267a3794-957b-4840-a8b8-4ee2f6f0efc0","winAmount":900000,"bullet":5000,"earn":600000,"fishKind":33,"fishID":887,"bulletID":0,"ticketId":0,"bulletID2":"a1ad29d2-2a78-4faf-8811-b59b2347e5fb","ticketId2":"a1ad29d2-2a78-4faf-8811-b59b2347e5fb","currentWallet":230863494,"description":"Bet result - win","status":"WIN","isAuto":true,"fireType":4,"cWallet":230863494,"cJPAmt":20000000,"miniBossInfo":{"itemId":5,"itemName":"SHIELD","itemMultiple":120,"isKillMiniBoss":false,"bonusItems":[{"id":2,"name":"HAND","multiple":60,"goldReward":6000000}],"bonusFishes":0},"eventEuro21Info":{"goldReward":0,"itemId":"2","listCurrentItem":"5,3,6,4,2"}},"userId":"gemi_user1074"},"playSessionId":"9bce7f0a-0955-4bd6-827c-5358a11cdbd7","userId":"gemi_user1074","userType":"USER","timeUTC":1621419202388,"kafkaInfo":{"key":"default","offset":2616706018,"partition":0,"timestamp":1621419202388,"topic":"staging-fish"}};

new FishMessageHandler().processData(message, {message});
