require('dotenv').config();
const migrate = require('../top-winner-es-bo');
const moment = require('moment-timezone');

let startTime   =  new moment("2020-08-16T00:00:00+07:00").valueOf();
let endTime     =  new moment("2020-08-30T23:59:59+07:00").valueOf() + 999;

console.log(startTime, endTime);
migrate.execute('slot', 1800000, startTime, endTime);