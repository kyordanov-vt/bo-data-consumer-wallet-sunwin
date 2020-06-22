require('dotenv').config();
require('./lib/logger')();
const config = require('./config');
const handler = require('./services/scheduler-handler')
const Scheduler = require('./lib/scheduler');

const scheduler = new Scheduler({
  timer: config.CREATE_TABLE_SCHEDULER_TIMER,
  cb: handler,
});

scheduler.start();
handler();