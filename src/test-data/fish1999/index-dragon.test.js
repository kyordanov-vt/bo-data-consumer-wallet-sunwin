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
// Command not win euro21Reward
// const message = { "logType": "GameResult","requestType": "Command","category": "fish","service": "ktf_1999","internal": "1999","action": "Bet","logInfo": { "result": { "playSessionId": "1e5ecfcb-0766-44da-9615-5c0d02c759d6","betAmt": 1000,"betId": 50,"dragonRound": "1d44469e-cd77-44b1-85d3-0bba81a26e09","payout": 0,"multiplier": 1,"fcate": "boss","skillBetAmt": 0,"gameServerID": "6150","gameServerKind": "3","desk": "e6f8fe69-c2f5-4113-819d-3cf2ee303212","winAmount": 0,"bullet": 1000,"earn": 0,"fishKind": 32,"fishID": 320000,"bulletID": 0,"ticketId": 0,"bulletID2": "cc8f8060-377a-47dd-b271-b3d81ff0e6a2","ticketId2": "cc8f8060-377a-47dd-b271-b3d81ff0e6a2","currentWallet": 14740351130,"description": "Bet result - lose","status": "LOSE","isAuto": false,"eventEuro21Info": { "goldReward": 0,"itemId": "","listCurrentItem": "4,5,6,3"}},"userId": "ktek_user1080"},"playSessionId": "1e5ecfcb-0766-44da-9615-5c0d02c759d6","userId": "ktek_user1080","userType": "USER","timeUTC": 1620198685734,"kafkaInfo": { "key": "default","offset": 2593507132,"partition": 0,"timestamp": 1620198685734,"topic": "staging-fish"}}
// Command win euro21Reward
// const message = { "logType": "GameResult","requestType": "Command","category": "fish","service": "ktf_1999","internal": "1999","action": "Bet","logInfo": { "result": { "playSessionId": "ded76623-3862-4588-b542-7c8c5f473ef0","betAmt": 100000,"betId": 130,"dragonRound": "db75f7dc-edc0-405b-881b-e0306c714ba0","payout": 0,"multiplier": 1,"fcate": "boss","skillBetAmt": 0,"gameServerID": "6150","gameServerKind": "3","desk": "e6f8fe69-c2f5-4113-819d-3cf2ee303212","winAmount": 0,"bullet": 100000,"earn": 0,"fishKind": 32,"fishID": 320000,"bulletID": 0,"ticketId": 0,"bulletID2": "fe0a7470-224d-4110-9547-a5a4540bb37e","ticketId2": "fe0a7470-224d-4110-9547-a5a4540bb37e","currentWallet": 15094216236,"description": "Bet result - lose","status": "LOSE","isAuto": false,"eventEuro21Info": { "goldReward": 20000000,"itemId": "6","listCurrentItem": "1,2,5,3,4,6"}},"userId": "ktek_user1080"},"playSessionId": "ded76623-3862-4588-b542-7c8c5f473ef0","userId": "ktek_user1080","userType": "USER","timeUTC": 1620221937162,"kafkaInfo": { "key": "default","offset": 2593598942,"partition": 0,"timestamp": 1620221937162,"topic": "staging-fish"}}


// DragonBallInfo
// const message = { "logType": "GameResult","requestType": "DragonBallInfo","category": "fish","service": "ktf_1999","internal": "1999","action": "Bet","logInfo": { "result": { "listKindBullet": { "130": 8},"betBulletIdMap": { "130": [ "d4c3b1fb-e375-4595-a4c6-f4a9865caccb","6eb97d0b-207c-4a63-8210-ca9d65960e7c","9773bb8c-df3d-468f-9522-143608b34f65","22b0a19a-14f5-4434-b105-57b8fef11e75","cc2ab192-632a-43ac-889f-06494c70eada","1300b2a3-4558-4078-aeb8-71bd821d34e6","fab3b978-5873-4f01-afa8-c49b43331ca6","b9b33d64-2ad0-46f1-a1d8-db0df6f92ebf"]},"totalGoldUserFire": 800000,"ballKindWin": 7,"totalGoldWin": 20024200,"idBoss": "05c807b0-ad7b-11eb-9578-5f7e5dd74cb4","desk": "e6f8fe69-c2f5-4113-819d-3cf2ee303212","jackpotInfo": [ { "jackpotId": "TPDD1999_JP_GRAND","jackpotAmount": 20024200,"winTime": 1620202949000,"userId": "ktek_user1080"}],"betAmt": 100000,"dragonRound": "0dcf7ed9-c643-4239-8243-4591622114b8","fishKind": 32,"isAuto": false,"eventEuro21Info": { "goldReward": 0,"itemIds": [ 1,1,3,1,1,3,3],"listCurrentItem": "3,1,2,5,4"}},"userId": "ktek_user1080"},"playSessionId": "91af7a73-1172-4b2c-8647-f63b5a3ca504","userId": "ktek_user1080","userType": "USER","timeUTC": 1620202949319,"kafkaInfo": { "key": "default","offset": 2593563638,"partition": 0,"timestamp": 1620202949319,"topic": "staging-fish"}}
// new FishMessageHandler().processData(message, {message});
