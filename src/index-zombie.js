require("dotenv").config({ path: `${__dirname}/../.env` });
const subscribeLog = require("./source/subscribe-log-sync");
const zombieHandler = require("./services/handler/zombie-handler");
const config = require("./config");
require("./lib/server")({
  serverPort: config.ZOMBIE_SERVER_PORT,
  subscribeLog,
});

subscribeLog.start({
  subscribeTopics: config.SOURCE_KAFKA_ZOMBIE_TOPICS,
  subscribeGroupId:
    config.ZOMBIE_CONSUMER_GROUP_ID || "subscribe-tracking-zombie-result-es-1",
  subscribeHandler: zombieHandler,
  serviceIds: ["ktf_1995"],
  retryTopic: "bo-zombie-retry",
});

// zombieHandler.setCommitMessage(() => {});
// zombieHandler.setEmitErrorMessage(() => {});

// // data with action: timeoutItem
// let exObject = {"logType":"GameResult","requestType":"Command","category":"zombie","service":"ktf_1995","internal":1995,"action":"timeoutItem","logInfo":{"result":{"roomKind":"1","itemDetails":[{"id":3,"bullet":0,"createDate":1602733006647,"endDate":1602736606647,"timeExpired":0,"dam":5}]}},"userId":"ktek_user1219","userType":"USER","timeUTC":1602733042340,"kafkaInfo":{"key":"default","offset":1549296351,"partition":0,"timestamp":1602733042340,"topic":"staging-fish"}}
// // data with action: wingold
// let exObject = {"logType":"GameResult","requestType":"Command","category":"zombie","service":"ktf_1995","internal":1995,"game_version":"9","action":"wingold","logInfo":{"result":{"playSessionId":"7f79fa41-3de9-498e-b42d-cc1d7644598f","gameServerKind":"1","roomKind":0,"desk":"6590_0","zombieId":"2301_1602991181447","zombieKind":9,"hp":12,"totalDamHit":12.000000000000002,"payout":900,"betAmt":900,"totalDamTarget":9,"totalDamEffect":3.7,"winAmt":277,"betDetails":[{"betAmt":300,"betId":"20","betKind":1,"dam":1,"factorDam":3,"isSkill":false,"damEffect":1.6500000000000001,"damTarget":3},{"betAmt":300,"betId":"20","betKind":1,"dam":1,"factorDam":3,"isSkill":false,"damEffect":1.2000000000000002,"damTarget":3},{"betAmt":300,"betId":"20","betKind":1,"dam":1,"factorDam":3,"isSkill":false,"damEffect":0.8499999999999996,"damTarget":3,"isKillZoombie":true}],"bonusDetails":[{"id":3,"bullet":32,"tmep":3600}],"itemInfos":{"idB":1,"listGoodGun":{"3":{"id":3,"bullet":32,"createDate":1602991209092,"endDate":1602994809092,"timeExpired":3600}},"listSpecialGun":{"101":{"id":101,"bullet":4,"createDate":1602908548592,"endDate":1602994948592,"timeExpired":55008}}}}},"playSessionId":"7f79fa41-3de9-498e-b42d-cc1d7644598f","userId":"ktek_user1169","userType":"USER","timeUTC":1602991209099,"kafkaInfo":{"key":"default","offset":1555059765,"partition":0,"timestamp":1602991209099,"topic":"staging-fish"}};
// let rawMsg = { msg: exObject }
// zombieHandler.processData(exObject, rawMsg);
