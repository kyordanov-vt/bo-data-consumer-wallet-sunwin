require('dotenv').config();
const migrate = require('../top-winner-es-bo');
const moment = require('moment-timezone');

async function run() {
  const startTime = new moment('2021-03-10T00:00:00+07:00').valueOf();
  const endTime = new moment('2021-03-25T00:00:00+07:00').valueOf();

  await migrate.execute('chess', 1800000, startTime, endTime);
}
run();
