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

// data with action: 
// let exObject = { "logType": "GameResult", "requestType": "Command", "category": "zombie", "service": "ktf_1995", "internal": 1995, "action": "timeOutItem", "logInfo": { "result": { "playSessionId": "734831d6-dcb9-4574-8440-b4993ec28bd3", "gameServerKind": "3", "desk": "6520_0", "itemId": 3, "amount": 1, "total": 0 }, "userId": "ktek_user1265" }, "playSessionId": "734831d6-dcb9-4574-8440-b4993ec28bd3", "userId": "ktek_user1265", "userType": "USER", "timeUTC": 1600837348921, "kafkaInfo": { "key": "default", "offset": 862040295, "partition": 0, "timestamp": 1600837348921, "topic": "staging-fish" } }
// data with action: wingold
// let exObject = { "logType": "GameResult", "requestType": "Command", "category": "zombie", "service": "ktf_1995", "internal": 1995, "game_version": "1", "action": "wingold", "logInfo": { "result": { "playSessionId": "445b67e1-5e92-405e-a465-e0363366f4ce", "gameServerKind": "1", "desk": "5500_0", "zombieId": "2_1600663787382", "zombieKind": 0, "hp": 5, "totalDamHit": 7.75, "payout": 250, "betAmt": 600, "totalDamTarget": 6, "totalDamEffect": 7.75, "winAmt": 250, "betDetails": [{ "betAmt": 100, "betId": "10", "betKind": 0, "dam": 1, "factorDam": 1, "isSkill": false, "damEffect": 0.75, "damTarget": 1 }, { "betAmt": 100, "betId": "10", "betKind": 0, "dam": 1, "factorDam": 1, "isSkill": false, "damEffect": 0.5, "damTarget": 1 }, { "betAmt": 100, "betId": "10", "betKind": 0, "dam": 1, "factorDam": 1, "isSkill": false, "damEffect": 0.5, "damTarget": 1 }, { "betAmt": 100, "betId": "10", "betKind": 0, "dam": 1, "factorDam": 1, "isSkill": false, "damEffect": 0.5, "damTarget": 1 }, { "betAmt": 100, "betId": "10", "betKind": 0, "dam": 1, "factorDam": 1, "isSkill": false, "damEffect": 0.5, "damTarget": 1 }, { "betAmt": 100, "betId": "10", "betKind": 0, "dam": 1, "factorDam": 1, "isSkill": false, "damEffect": 5, "damTarget": 1, "isKillZoombie": false }], "bonusDetails": [] } }, "playSessionId": "445b67e1-5e92-405e-a465-e0363366f4ce", "userId": "ktek_user1220", "userType": "USER", "timeUTC": 1600663792723 }
// let rawMsg = { msg: exObject }
// zombieHandler.processData(exObject, rawMsg)
