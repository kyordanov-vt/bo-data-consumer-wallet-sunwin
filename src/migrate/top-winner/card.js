require('dotenv').config();
const migrate = require('../top-winner-es-bo');
const moment = require('moment-timezone');

async function run () {
    const startTime   =  new moment("2020-09-01T00:00:00+07:00").valueOf();
    const endTime     =  new moment("2020-09-10T00:00:00+07:00").valueOf();
    
    await migrate.execute('card', 1800000, startTime, endTime);
}

run();