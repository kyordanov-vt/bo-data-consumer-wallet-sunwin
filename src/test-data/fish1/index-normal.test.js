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
// new FishMessageHandler().processData(msg, {msg});