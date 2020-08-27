const winston = require('winston');
const config = require('../config');
const { combine, timestamp, label, printf, splat } = winston.format;

const LOG_LEVEL_SCORE = {
  error: 0,
  info: 1,
  debug: 2
}

const myFormat = printf(({ level, message, label, timestamp }) => {
  return `[${level}] ${timestamp}: ${message}`;
});

const logger = new winston.createLogger({
  level: config.LOG_LEVEL,
  format: combine(
    splat(),
    timestamp(),
    myFormat
  ),
  transports: [
    new winston.transports.Console({ 'timestamp': true, 'level': config.LOG_LEVEL })
  ]
});

let seft = module.exports = exports = {
  logError: (...message) => {
    if (seft.canLog('error'))
      logger.error(...message);
  },
  logInfo: (...message) => {
    if (seft.canLog('info'))
      logger.info(...message);
  },
  logDebug: (...message) => {
    if (seft.canLog('debug'))
      logger.debug(...message);
  },
  logErrorObj: (message, error, ...args) => {
    seft.logError(message, error.message, ...args);
    seft.logDebug('%s', error);
  },
  canLog: (mode) => {
    return LOG_LEVEL_SCORE[logger.level] >= LOG_LEVEL_SCORE[mode];
  }
};
