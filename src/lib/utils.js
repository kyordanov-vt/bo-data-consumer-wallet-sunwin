const moment = require('moment');

module.exports = {
  parseToDateColumn,
  parseToMinuteColumn,
};

/**
 * This method is to parse a timestamp (in MS) to format YYYYMMDD
 *
 * @param timestamp {int} in milliseconds
 */
function parseToDateColumn(timestamp) {
  let date = moment(timestamp).format('YYYYMMDD');
  date = parseInt(date);
  return date;
}

/**
 * This method is to parse a timestamp (in MS) to format YYYYMMDDHHmm
 *
 * @param timestamp {int} in milliseconds
 */
function parseToMinuteColumn(timestamp) {
  let date = moment(timestamp).format('YYYYMMDDHHmm');
  date = parseInt(date);
  return date;
}
