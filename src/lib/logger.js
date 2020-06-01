const moment = require('moment');

module.exports = () => {
  let log = console.log;
  console.log = function (message, ...optionalParams) {
    log(moment().format('YYYY-MM-DD HH:mm:ss:SSS'), ':', message, ...optionalParams);
  }

  let errorLog = console.error;
  console.error = function (message, ...optionalParams) {
    errorLog(moment().format('YYYY-MM-DD HH:mm:ss:SSS'), ':', message, ...optionalParams);
  }
};
