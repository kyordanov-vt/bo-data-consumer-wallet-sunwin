require('dotenv').config();
const migrate = require('../top-winner-es-bo');
const moment = require('moment-timezone');

async function run () {
    const startTimeFish   =  new moment("2020-08-01T00:00:00+07:00").valueOf();
    const endTimeFish     =  new moment("2020-09-01T00:00:00+07:00").valueOf();
    await migrate.execute('fish', 1000000, startTimeFish, endTimeFish);
}

run();