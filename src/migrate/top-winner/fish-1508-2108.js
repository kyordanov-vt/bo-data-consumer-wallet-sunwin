require('dotenv').config();
const migrate = require('../top-winner-es-bo');
const moment = require('moment-timezone');

let startTime   =  new moment("2020-08-15T00:00:00+07:00").valueOf();
let endTime     =  new moment("2020-08-21T23:59:59+07:00").valueOf() + 999;

console.log(startTime, endTime);
migrate.execute('fish', 1000000, startTime, endTime);