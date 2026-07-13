const moment = require('moment');
const Decimal = require('decimal.js');
const config = require('../../src/config.js');

module.exports = {
  parseToDateColumn,
  getValueField,
  minusNumberWithDecimal,
  addNumberWithDecimal,
  multiplyNumberWithDecimal,
  divisionNumberWithDecimal,
  transformsLanguageString,
  isUUID,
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

/**
 * Calculate number javascript
 *
 * @author Thomas
 * @param minusNumber: number, 
 * @param subtrahend: number, 
 */
// js issue: 5-3.2 = 1.7999999998  
// need result 5-3.2 = 1.8
function minusNumberWithDecimal(minusNumber, subtrahend) {
  try {
      // check is Number a, b
      if (typeof minusNumber !== 'number' || typeof subtrahend !== 'number') {
          return  minusNumber - subtrahend;
      }
      return new Decimal(minusNumber).minus(subtrahend).toNumber();
  }
  catch (error) {
      return minusNumber - subtrahend;
  }
}

/**
 * Calculate number javascript
 *
 * @author Thomas
 * @param number1: number, 
 * @param number2: number, 
 */
function addNumberWithDecimal(number1, number2){
  try {
    // check is Number a, b
    if (typeof number1 !== 'number' || typeof number2 !== 'number') {
        return  number1 + number2;
    }
    return new Decimal(number1).plus(number2).toNumber();
  }
  catch (error) {
    return number1 + number2;
  }
}


/**
 * Nhân 2 số với nhau
* */ 
function multiplyNumberWithDecimal(number1, number2){
  try {
      // check is Number
      if (typeof number1 !== 'number' || typeof number2 !== 'number') {
        return number1 * number2;
      }
      return new Decimal(number1).mul(number2).toNumber();
  } catch (error) {
      return number1 * number2;
  }
}


/**
 * Chia 2 số với nhau
* */ 

function divisionNumberWithDecimal(a, b, opts = {}) {
  const { decimals = null, rounding = Decimal.ROUND_HALF_UP } = opts;

  // Convert input sang Number
  const n1 = Number(a);
  const n2 = Number(b);

  // Bad data: không thể chuyển thành số hợp lệ
  if (!Number.isFinite(n1) || !Number.isFinite(n2)) {
    return NaN; // hoặc return null nếu muốn
  }

  // Chia cho 0
  if (n2 === 0) {
    return NaN; // hoặc Infinity/null tùy quy ước
  }

  let d = new Decimal(n1).div(n2);

  // Tùy chọn làm tròn
  if (typeof decimals === 'number' && decimals >= 0) {
    d = d.toDecimalPlaces(decimals, rounding);
  }

  const result = d.toNumber();

  // Loại bỏ -0
  return Object.is(result, -0) ? 0 : result;
}

/**
 * Calculate number javascript
 *
 * @author Thomas
 * @param language: string, 
 * trim() and toLowCase language
 */
function transformsLanguageString(language) {
  try {
    if (!language) {
      return config.DEFAULT_LANGUAGE_VI;      
    }
    return `${language}`.trim().toLowerCase()
  }
  catch (error) {
    return language;
  }
}

/**
 * Check if a string is a valid UUID (v1-v5).
 * @param {string} str - The string to validate.
 * @returns {boolean} True if valid UUID, otherwise false.
 */
function isUUID(str) {
  const uuidRegex =
    /^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;
  return uuidRegex.test(str);
}

