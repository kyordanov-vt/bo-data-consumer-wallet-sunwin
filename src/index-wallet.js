require("dotenv").config();
const subscribeLog = require("./source/subscribe-log");
const walletHandler = require("./services/wallet-handler");
const config = require("./config");
require("./lib/logger")();
require("./lib/server")({
  serverPort: config.RNG_SERVER_PORT,
  subscribeLog,
});

subscribeLog.start({
  subscribeGroupId: "subscribe-tracking-rng-result",
  subscribeHandler: walletHandler,
  serviceIds: ["ktrng_3", "ktmn_5998"],
});
