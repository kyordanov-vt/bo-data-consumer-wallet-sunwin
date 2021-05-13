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
// fish dead
// const msg = { "logType": "GameResult","requestType": "Command","category": "fish","service": "ktf_1999","internal": "1999","action": "Bet","logInfo": { "result": { "playSessionId": "1bd4ddba-d100-4eb2-8aff-373a4a38d604","betAmt": 100,"betId": 10,"dragonRound": "","payout": 350,"multiplier": 1,"fcate": "special-fish","skillBetAmt": 0,"gameServerID": "5150","gameServerKind": "1","desk": "44ba2a7e-3d1d-474d-91f7-f4ec43c84974","winAmount": 20000000,"bullet": 100,"earn": 20000000,"fishKind": 27,"fishID": 8645,"bulletID": 0,"ticketId": 0,"bulletID2": "28bf1843-5c0e-4ade-ae06-cceb12466bdc","ticketId2": "28bf1843-5c0e-4ade-ae06-cceb12466bdc","currentWallet": 15001244534,"description": "Bet result - lose","status": "LOSE","isAuto": false,"eventEuro21Info": { "goldReward": 20000000,"itemId": "6","listCurrentItem": "3,1,2,5,4,6"}},"userId": "ktek_user1080"},"playSessionId": "1bd4ddba-d100-4eb2-8aff-373a4a38d604","userId": "ktek_user1080","userType": "USER","timeUTC": 1620207087951,"kafkaInfo": { "key": "default","offset": 2593583119,"partition": 0,"timestamp": 1620207087951,"topic": "staging-fish"}}
// fish alive
// const msg = { "logType": "GameResult","requestType": "Command","category": "fish","service": "ktf_1999","internal": "1999","action": "Bet","logInfo": { "result": { "playSessionId": "ded76623-3862-4588-b542-7c8c5f473ef0","betAmt": 100000,"betId": 130,"dragonRound": "db75f7dc-edc0-405b-881b-e0306c714ba0","payout": 0,"multiplier": 1,"fcate": "boss","skillBetAmt": 0,"gameServerID": "6150","gameServerKind": "3","desk": "e6f8fe69-c2f5-4113-819d-3cf2ee303212","winAmount": 0,"bullet": 100000,"earn": 0,"fishKind": 32,"fishID": 320000,"bulletID": 0,"ticketId": 0,"bulletID2": "fe0a7470-224d-4110-9547-a5a4540bb37e","ticketId2": "fe0a7470-224d-4110-9547-a5a4540bb37e","currentWallet": 15094216236,"description": "Bet result - lose","status": "LOSE","isAuto": false,"eventEuro21Info": { "goldReward": 20000000,"itemId": "6","listCurrentItem": "1,2,5,3,4,6"}},"userId": "ktek_user1080"},"playSessionId": "ded76623-3862-4588-b542-7c8c5f473ef0","userId": "ktek_user1080","userType": "USER","timeUTC": 1620221937162,"kafkaInfo": { "key": "default","offset": 2593598942,"partition": 0,"timestamp": 1620221937162,"topic": "staging-fish"}}

// bot data
// const msg = { "logType": "GameResult","requestType": "Command","category": "fish","service": "ktf_1999","internal": "1999","action": "Bet","logInfo": { "result": { "playSessionId": "ded76623-3862-4588-b542-7c8c5f473ef0","betAmt": 100000,"betId": 130,"dragonRound": "db75f7dc-edc0-405b-881b-e0306c714ba0","payout": 0,"multiplier": 1,"fcate": "boss","skillBetAmt": 0,"gameServerID": "6150","gameServerKind": "3","desk": "e6f8fe69-c2f5-4113-819d-3cf2ee303212","winAmount": 0,"bullet": 100000,"earn": 0,"fishKind": 32,"fishID": 320000,"bulletID": 0,"ticketId": 0,"bulletID2": "fe0a7470-224d-4110-9547-a5a4540bb37e","ticketId2": "fe0a7470-224d-4110-9547-a5a4540bb37e","currentWallet": 15094216236,"description": "Bet result - lose","status": "LOSE","isAuto": false,"eventEuro21Info": { "goldReward": 20000000,"itemId": "6","listCurrentItem": "1,2,5,3,4,6"}},"userId": "ktek_user1080"},"playSessionId": "ded76623-3862-4588-b542-7c8c5f473ef0","userId": "ktek_user1080","userType": "BOT","timeUTC": 1620221937162,"kafkaInfo": { "key": "default","offset": 2593598942,"partition": 0,"timestamp": 1620221937162,"topic": "staging-fish"}}

// new FishMessageHandler().processData(msg, {msg});
