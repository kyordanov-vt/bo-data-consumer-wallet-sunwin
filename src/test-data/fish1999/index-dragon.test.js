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

// dragon 
// Command
// const msg = { "logType": "GameResult","requestType": "Command","category": "fish","service": "ktf_1999","internal": "1999","action": "Bet","logInfo": { "result": { "playSessionId": "26989fda-41df-4965-97f8-d2b59c7c4498","betAmt": 100000,"betId": 130,"dragonRound": "63e680a5-0b2c-4ee2-8b4d-c78084d37ffe","payout": 0,"multiplier": 1,"fcate": "boss","skillBetAmt": 0,"gameServerID": "6150","gameServerKind": "3","desk": "e6f8fe69-c2f5-4113-819d-3cf2ee303212","winAmount": 0,"bullet": 100000,"earn": 0,"fishKind": 32,"fishID": 320000,"bulletID": 0,"ticketId": 0,"bulletID2": "6ab4d236-013a-4e92-896f-a9c9c4cacb6e","ticketId2": "6ab4d236-013a-4e92-896f-a9c9c4cacb6e","currentWallet": 14811878434,"description": "Bet result - win","status": "WIN","isAuto": false,"eventEuro21Info": { "itemId": "","listCurrentItem": "3,6,2,1,4"}},"userId": "ktek_user1080"},"playSessionId": "26989fda-41df-4965-97f8-d2b59c7c4498","userId": "ktek_user1080","userType": "USER","timeUTC": 1620199279536,"kafkaInfo": { "key": "default","offset": 2593520329,"partition": 0,"timestamp": 1620199279536,"topic": "staging-fish"}}
// const msg = { "logType": "GameResult","requestType": "Command","category": "fish","service": "ktf_1990","internal": "1990","action": "Bet","logInfo": { "result": { "playSessionId": "b61a1aa4-be57-4e94-870b-d6569bb57d4b","betAmt": 1000,"betId": 50,"godzillaRound": "","payout": 350,"multiplier": 1,"fcate": "special-fish","skillBetAmt": 0,"gameServerID": "61000","gameServerKind": "3","desk": "61000_37","winAmount": 0,"bullet": 1000,"earn": 0,"fishKind": 27,"fishID": 2049,"bulletID": 0,"ticketId": 0,"bulletID2": "7063b7bd-3ddf-4e01-aa8b-332fae6ad724","ticketId2": "7063b7bd-3ddf-4e01-aa8b-332fae6ad724","currentWallet": 53711625,"description": "Bet result - lose","status": "LOSE","isAuto": false},"userId": "ktek_user1281"},"playSessionId": "b61a1aa4-be57-4e94-870b-d6569bb57d4b","userId": "ktek_user1281","userType": "USER","timeUTC": 1610617176205,"kafkaInfo": { "key": "default","offset": 2530156134,"partition": 0,"timestamp": 1610617176206,"topic": "staging-fish"}}

// DragonBallInfo
// const msg = {"logType":"GameResult","requestType":"DragonBallInfo","category":"fish","service":"ktf_1999","internal":"1999","action":"Bet","logInfo":{"result":{"listKindBullet":{"130":6},"betBulletIdMap":{"130":["ac4eb3ba-87df-4f6f-8ff3-4e48b5a41003","2d45915b-7462-46a5-9f51-3a281785dddf","2cdf4455-9256-43d1-bc49-a0f9072a0e6b","29f359dc-c8a8-428f-a520-5360cbf94201","44d18601-5638-47e9-8684-71b7e2a9d9f2","6ab4d236-013a-4e92-896f-a9c9c4cacb6e"]},"totalGoldUserFire":600000,"ballKindWin":7,"totalGoldWin":20020600,"idBoss":"7a557530-ad72-11eb-9578-5f7e5dd74cb4","desk":"e6f8fe69-c2f5-4113-819d-3cf2ee303212","jackpotInfo":[{"jackpotId":"TPDD1999_JP_GRAND","jackpotAmount":20020600,"winTime":1620199279000,"userId":"ktek_user1080"}],"betAmt":100000,"dragonRound":"63e680a5-0b2c-4ee2-8b4d-c78084d37ffe","fishKind":32,"isAuto":false,"eventEuro21Info":{"goldReward":0,"itemIds":[1,1,3,3,3],"listCurrentItem":"3,6,2,1,4"}},"userId":"ktek_user1080"},"playSessionId":"26989fda-41df-4965-97f8-d2b59c7c4498","userId":"ktek_user1080","userType":"USER","timeUTC":1620199279535,"kafkaInfo":{"key":"default","offset":2593520328,"partition":0,"timestamp":1620199279535,"topic":"staging-fish"}};
// new FishMessageHandler().processData(msg, {msg});