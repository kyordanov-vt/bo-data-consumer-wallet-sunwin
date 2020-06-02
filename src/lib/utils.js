const moment = require('moment');

module.exports = {
  parseToDateColumn,
  getValueField,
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
 * Get value of a key in object
 *
 * Example:
 *   cont obj = { key: 'value' };  getValueField(obj, ['key']); // output: value
 *   cont obj = { nested: { key: 'value' } };  getValueField(obj, ['nested', 'key']); // output: value
 *
 * @author HL
 * @param obj
 * @param fieldPath {Array of string}
 */
function getValueField(obj, fieldPath = []) {
  let originObj = obj;
  let i = 0;
  while (i < fieldPath.length - 1 && obj) {
    obj = obj[fieldPath[i++]];
  }
  if (obj) {
    return obj[fieldPath[fieldPath.length - 1]];
  } else {
    console.error(`Cannnot find ${fieldPath.join('/')} in obj: ${JSON.stringify(originObj)}`);
    return null;
  }
}
