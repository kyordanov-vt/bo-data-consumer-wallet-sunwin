const moment = require('moment');

module.exports = {
  parseToDateColumn,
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
