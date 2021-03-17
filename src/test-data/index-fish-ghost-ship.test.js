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

// ----- Ghost ship -----
// Command - not use
// const msg = {"logType":"GameResult","requestType":"Command","category":"fish","service":"ktf_1990","internal":"1990","action":"Bet","logInfo":{"result":{"playSessionId":"6b2ee221-bbac-46c3-9539-ddb92b58284e","betAmt":10000,"betId":90,"dragonRound":"","payout":40,"multiplier":1,"fcate":"GhostShip","skillBetAmt":0,"gameServerID":"51020","gameServerKind":"1","desk":"aa818987-efc2-41f6-abd7-d89ef1217a08","winAmount":0,"bullet":10000,"earn":0,"fishKind":44,"fishID":"fbcd3cbf-29e9-420e-8d0c-a178dc4db739","bulletID":0,"ticketId":0,"bulletID2":"942664ba-dac0-4544-ba97-cee349822062","ticketId2":"942664ba-dac0-4544-ba97-cee349822062","currentWallet":18087582388,"description":"Bet result - lose","status":"LOSE","isAuto":false},"userId":"ktek_user1068"},"playSessionId":"6b2ee221-bbac-46c3-9539-ddb92b58284e","userId":"ktek_user1068","userType":"USER","timeUTC":1609293625008}
// // GhostShipBetInfo - fish-result log
// const msg = {"logType":"GameResult","requestType":"GhostShipBetInfo","category":"fish","service":"ktf_1990","internal":"1990","action":"Bet","logInfo":{"result":{"bulletKindCountMap":{"90":15},"totalBetAmount":150000,"winAmount":564444.4199156222,"winPercentage":0.5,"fishId":68,"latestBulletMultiple":10000,"isKiller":true,"desk":"aa818987-efc2-41f6-abd7-d89ef1217a08","fishKind":44,"isAuto":false,"gameServerID":5110,"gameServerKind":1},"userId":"ktek_user1068"},"playSessionId":"1229a01a-93a3-4b14-adbc-56fb44b9e7ca","userId":"ktek_user1068","userType":"USER","timeUTC":1609314589470}
// // GhostShipSessionEnd - ghost-ship-session
// const msg = {"logType":"GameResult","requestType":"GhostShipSessionEnd","category":"fish","service":"ktf_1990","internal":"1990","action":"bet","logInfo":{"fishId":"fbcd3cbf-29e9-420e-8d0c-a178dc4db739","fishKind":44,"factor":16,"rtp":0.98,"originJackpotRTP":0.05,"originJackpotAmount":1000000,"init":{"buildTick":1609393399667,"jackpotAmount":1000000},"end":{"buildTick":1609393519782,"isWin":false,"jackpotAmount":1185098.9065189583,"wonUsers":[{"isWinner":true,"userId":"ktek_user1068","betAmount":120500,"winAmount":548980.5256271483}],"betUsers":[{"userId":"ktek_user1068","betAmount":120500,"historyBetAmount":1000000}]}},"timeUTC":1609393519783}
// // GhostShipSessionExpiry // Desk is stopped due to exceeding idling time
// const msg = {"logType":"GameResult","requestType":"GhostShipSessionExpiry","category":"fish","service":"ktf_1990","internal":"1990","action":"TerminateGhostShipSession","logInfo":{"schemaVersion":2,"gameKindId":"3","serverId":"61000","deskId":"61000_1","fishId":"fbcd3cbf-29e9-420e-8d0c-a178dc4db739","fishKind":44,"status":"expired","logVersion":1,"initTime":1615286057810,"originJackpotRTP":0.05,"originJackpotAmount":1000000,"jackpotAmount":1500000,"to":[{"deskId":"61000_2","fishId":"fbcd3cbf-29e9-420e-8d0c-a178dc4db739","amount":500000}]},"timeUTC":1609393519783}
// // GhostShipSessionExpiry // Desk is stopped due to manually set
// const msg = {"logType":"GameResult","requestType":"GhostShipSessionExpiry","category":"fish","service":"51000","internal":"1990","action":"TerminateGhostShipSessionManually","logInfo":{"schemaVersion":2,"gameKindId":"1","serverId":"51000","deskId":"51000_4","fishId":"e64c58bd-8c3d-4b93-ab2d-24496786dfc2","fishKind":44,"originJackpotRTP":0.8,"originJackpotAmount":100000,"initTime":1615371120004,"status":"expired","logVersion":67,"jackpotAmount":500000,"stateLevel":7,"to":[],"user":{"userId":"689dbca2-6115-4fdb-adc9-bde0daddc7fe","userType":"sampleType","userBrand":"sampleBrand"}},"timeUTC":1615699718406,"kafkaInfo":{"key":"default","offset":2575709417,"partition":0,"timestamp":1615699718406,"topic":"staging-fish"}}
// // GhostShipInheritance // Inherit MiniJackpot Amount from other Desks
// const msg = {"logType":"GameResult","requestType":"GhostShipInheritance","category":"fish","service":"ktf_1990","internal":"1990","action":"InheritMiniJackpot","logInfo":{"schemaVersion":2,"gameKindId":"3","serverId":"61000","deskId":"61000_1","fishId":"fbcd3cbf-29e9-420e-8d0c-a178dc4db739","fishKind":44,"status":"running","logVersion":1,"initTime":1615286057810,"originJackpotRTP":0.05,"originJackpotAmount":1000000,"jackpotAmount":1500000,"from":[{"type":"server","deskId":"61000_2","fishId":"4b6599a1-24e5-426c-a820-c17c34654d1b","amount":200000}]},"timeUTC":1609393519783}
// GhostShipAmountUpdated // Ship amount manual update
// const msg = {"logType":"GameResult","requestType":"GhostShipAmountUpdated","category":"fish","service":"51020","internal":"1990","action":"UpdateGhostShipAmountManually","logInfo":{"schemaVersion":2,"gameKindId":"1","serverId":"51020","deskId":"51020_74","fishId":"0b3419a7-afcd-4c97-93a5-d0e3aced2d77","fishKind":44,"originJackpotRTP":0.8,"originJackpotAmount":100000,"initTime":1615535134800,"status":"running","logVersion":19,"stateLevel":1,"jackpotAmountBefore":5890000,"jackpotAmountAfter":100000,"user":{"userId":"689dbca2-6115-4fdb-adc9-bde0daddc7fe","userType":"sampleType","userBrand":"sampleBrand"}},"timeUTC":1615783771068,"kafkaInfo":{"key":"default","offset":2589576286,"partition":0,"timestamp":1615783771068,"topic":"staging-fish"}}
// GhostShipAmountUpdated // UpdateGhostShipAmountFromConfig
// const msg = {"logType":"GameResult","requestType":"GhostShipAmountUpdated","category":"fish","service":"51020","internal":"1990","action":"UpdateGhostShipAmountFromConfig","logInfo":{"schemaVersion":2,"gameKindId":"1","fundId":"1","serverId":"51020","deskId":"51020_83","fishId":"d728fee2-be6f-4b1d-ad99-49302ff78b7c","fishKind":44,"originJackpotRTP":0.8,"originJackpotAmount":100000,"initTime":1615445352683,"status":"running","logVersion":17,"stateLevel":7,"jackpotAmountBefore":399000,"jackpotAmountAfter":459000},"timeUTC":1615784899299,"kafkaInfo":{"key":"default","offset":2589582390,"partition":0,"timestamp":1615784899299,"topic":"staging-fish"}}

// ----- Ghost Ship Funding -----
// GhostShipFundAmountUpdated // Funding Update --- have not seen staging log
// const msg = {"logType":"GameResult","requestType":"GhostShipFundAmountUpdated","category":"fish","service":"31000","internal":"1990","action":"UpdateGhostShipFundAmount","logInfo":{"schemaVersion":2,"gameKindId":"1","fundId":"1","fundBefore":56000000,"fundAfter":55000000,"amount":-1000000,"user":{"userId":"vpk","userType":"bo","userBrand":""}},"timeUTC":1615965553882,"kafkaInfo":{"key":"default","offset":2590018091,"partition":0,"timestamp":1615965553882,"topic":"staging-fish"}}
// GhostShipFundAmountDeposit // GhostShipFundAmountDeposit
// const msg = {"logType":"GameResult","requestType":"GhostShipFundAmountDeposit","category":"fish","service":"ktf_1990","internal":"1990","action":"DeposiUpdateGhostShipFundAmount","logInfo":{"schemaVersion":2,"gameKindId":"3","serverId":"61000","fundId":"3","fundBefore":1350000,"fundAfter":1550000,"amount":200000,"from":[{"type":"server","deskId":"61000_2","fishId":"4b6599a1-24e5-426c-a820-c17c34654d1b","amount":200000}]},"timeUTC":1609393519783}
// GhostShipFundAmountWithdrawal
// const msg = {"logType":"GameResult","requestType":"GhostShipFundAmountWithdrawal","category":"fish","service":"51020","internal":"1990","action":"WithdrawUpdateGhostShipFundAmount","logInfo":{"schemaVersion":2,"gameKindId":"1","serverId":"51020","fundId":"1","fundBefore":1.3999999999999773,"fundAfter":-998.6,"amount":1000,"to":[{"type":"server","deskId":"51020_83","fishId":"d728fee2-be6f-4b1d-ad99-49302ff78b7c","amount":1000}]},"timeUTC":1615798303040,"kafkaInfo":{"key":"default","offset":2589608547,"partition":0,"timestamp":1615798303040,"topic":"staging-fish"}}
// new FishMessageHandler().processData(msg, {msg})