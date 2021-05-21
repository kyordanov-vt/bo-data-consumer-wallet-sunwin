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

// Command
// const msg = { "logType": "GameResult","requestType": "Command","category": "fish","service": "ktf_1990","internal": "1990","action": "Bet","logInfo": { "result": { "playSessionId": "9a4d3bdb-f11d-455f-bce1-74a70843c517","betAmt": 1000,"betId": 50,"godzillaRound": "","payout": 3,"multiplier": 1,"fcate": "normal-fish","skillBetAmt": 0,"gameServerID": "61000","gameServerKind": "3","desk": "61000_37","winAmount": 3000,"bullet": 1000,"earn": 3000,"fishKind": 1,"fishID": 1637,"bulletID": 0,"ticketId": 0,"bulletID2": "723e9f76-445d-463d-94e7-f7ba0de60c80","ticketId2": "723e9f76-445d-463d-94e7-f7ba0de60c80","currentWallet": 53536625,"description": "Bet result - win","status": "WIN","isAuto": false},"userId": "ktek_user1281"},"playSessionId": "9a4d3bdb-f11d-455f-bce1-74a70843c517","userId": "ktek_user1281","userType": "USER","timeUTC": 1610617001881,"kafkaInfo": { "key": "default","offset": 2530150791,"partition": 0,"timestamp": 1610617001881,"topic": "staging-fish"}}

// win fish
// const msg = { "logType": "GameResult","requestType": "Command","category": "fish","service": "ktf_1999","internal": "1999","action": "Bet","logInfo": { "result": { "playSessionId": "e3bbad28-9783-4e0a-8e1f-8b4f9d2d19bc","betAmt": 100000,"betId": 130,"dragonRound": "","payout": 3,"multiplier": 1,"fcate": "normal-fish","skillBetAmt": 0,"gameServerID": "6150","gameServerKind": "3","desk": "4e60679d-73ab-4fee-8e76-269d12910d0c","winAmount": 300000,"bullet": 100000,"earn": 300000,"fishKind": 1,"fishID": 1383,"bulletID": 0,"ticketId": 0,"bulletID2": "915bbe62-efa2-4ccd-9660-ce7d89575010","ticketId2": "915bbe62-efa2-4ccd-9660-ce7d89575010","currentWallet": 950067214,"description": "Bet result - win","status": "WIN","isAuto": true,"fireType": 4,"cWallet": 950067214,"cJPAmt": 20000000,"eventEuro21Info": { "goldReward": 0,"itemId": "5","listCurrentItem": "6,2,1,5"}},"userId": "ktek_user1220"},"playSessionId": "e3bbad28-9783-4e0a-8e1f-8b4f9d2d19bc","userId": "ktek_user1220","userType": "USER","timeUTC": 1621566975880,"kafkaInfo": { "key": "default","offset": 2616830075,"partition": 0,"timestamp": 1621566975880,"topic": "staging-fish"}}

// new FishMessageHandler().processData(msg, {msg});