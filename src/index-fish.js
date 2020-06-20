require('dotenv').config();
const subscribeLog = require('./source/subscribe-log');
const fishHandler = require('./services/fish-handler');
const config = require('./config');
require('./lib/logger')();
require('./lib/server')({
  serverPort  : config.FISH_SERVER_PORT,
  subscribeLog,
});

subscribeLog.start({
  subscribeGroupId : 'subscribe-tracking-fish-result',
  subscribeHandler : fishHandler,
  subscribeMaxMsg  : config.FISH_MAX_NB_MSG,
  serviceIds       : [ 'ktf_1' ]
});
