require('dotenv').config();
const subscribeLog = require('./source/subscribe-log');
const moment = require('moment');
const express = require('express');
const app = express();
const port = 3000;

bootstrapLogger();
exposeAPIReload();
subscribeLog.start();

function bootstrapLogger() {
  let log = console.log;
  console.log = function (message, ...optionalParams) {
    log(moment().format("YYYY-MM-DD HH:mm:ss:SSS"), ":", message, ...optionalParams);
  }

  let errorLog = console.error;
  console.error = function (message, ...optionalParams) {
    errorLog(moment().format("YYYY-MM-DD HH:mm:ss:SSS"), ":", message, ...optionalParams);
  }
}

function exposeAPIReload() {
  app.get('/reload', (req, res) => {
    console.error('Stopping consumer & tracking game result');

    subscribeLog.stop(() => {
      console.error('Successfully reload app.');
      res.send('Successfully reload app.');
      process.exit();
    });
  })

  app.listen(port, () => {
    console.log(`Server running on port ${port}`);
  });
}
