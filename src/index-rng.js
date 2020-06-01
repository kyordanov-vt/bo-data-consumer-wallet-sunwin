require('dotenv').config();
const subscribeLog = require('./source/subscribe-log');
const rngHandler = require('../services/rng-handler');
const config = require('./config');
require('./lib/logger')();
require('./lib/server')({
  serverPort  : config.RNG_SERVER_PORT,
  subscribeLog,
});

subscribeLog.start({
  subscribeGroupId : 'subscribe-tracking-rng-result',
  subscribeHandler : rngHandler,
  serviceIds       : [ 'ktrng_3', 'ktmn_5998' ]
});
