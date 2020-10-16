require("dotenv").config({ path: `${__dirname}/../.env` });
const subscribeLog = require("./source/subscribe-log");
const zombieHandler = require("./services/zombie-handler");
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
// // let exObject = {"logType":"GameResult","requestType":"Command","category":"zombie","service":"ktf_1995","internal":1995,"game_version":"2","action":"wingold","logInfo":{"result":{"playSessionId":"a64eff35-8df9-494d-bdb2-84b9a9b5ffdc","gameServerKind":"1","roomKind":4,"desk":"5520_1","zombieId":"232_1602733025210","zombieKind":23,"hp":40,"totalDamHit":40,"payout":5600,"betAmt":105000,"totalDamTarget":35,"totalDamEffect":40,"winAmt":null,"betDetails":[{"betAmt":15000,"betId":"80","betKind":2,"dam":1,"factorDam":5,"isSkill":false,"damEffect":10,"damTarget":5},{"betAmt":15000,"betId":"80","betKind":2,"dam":1,"factorDam":5,"isSkill":false,"damEffect":2.5,"damTarget":5},{"betAmt":15000,"betId":"80","betKind":2,"dam":1,"factorDam":5,"isSkill":false,"damEffect":2.5,"damTarget":5},{"betAmt":15000,"betId":"80","betKind":2,"dam":1,"factorDam":5,"isSkill":false,"damEffect":7.5,"damTarget":5},{"betAmt":15000,"betId":"80","betKind":2,"dam":1,"factorDam":5,"isSkill":false,"damEffect":7.5,"damTarget":5},{"betAmt":15000,"betId":"80","betKind":2,"dam":1,"factorDam":5,"isSkill":false,"damEffect":7.5,"damTarget":5},{"betAmt":15000,"betId":"80","betKind":2,"dam":1,"factorDam":5,"isSkill":false,"damEffect":2.5,"damTarget":5,"isKillZoombie":true}],"bonusDetails":[{"id":201,"itemBoxIndex":201,"goldReward":150000}],"itemInfos":{"idB":2,"listGoodGun":{},"listSpecialGun":{"101":{"id":101,"bullet":2,"createDate":1602732993309,"endDate":1602819393309,"timeExpired":86400}}}}},"playSessionId":"a64eff35-8df9-494d-bdb2-84b9a9b5ffdc","userId":"ktek_user1219","userType":"USER","timeUTC":1602733044512,"kafkaInfo":{"key":"default","offset":1549296412,"partition":0,"timestamp":1602733044513,"topic":"staging-fish"}}
// let rawMsg = { msg: exObject }
// zombieHandler.processData(exObject, rawMsg)
