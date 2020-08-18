require("dotenv").config();
const subscribeLog = require("./source/subscribe-log");
const rngHandler = require("./services/rtp-rng-handler");
const config = require("./config");
require("./lib/server")({
  serverPort: config.RNG_SERVER_PORT,
  subscribeLog,
});

subscribeLog.start({
  subscribeTopics: config.SOURCE_KAFKA_RNG_TOPICS,
  subscribeGroupId:
    config.RNG_CONSUMER_GROUP_ID || "subscribe-tracking-rng-result-es-5",
  subscribeHandler: rngHandler,
  subscribeMaxMsg: config.RNG_RTP_MAX_NB_MSG,
  serviceIds: ["ktrng_3", "ktmn_5998"],
  retryTopic: "bo-rng-retry",
});
