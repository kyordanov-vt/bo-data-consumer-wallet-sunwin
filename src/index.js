require('dotenv').config();
const subscribeLog = require('./source/subscribe-log');
const moment = require('moment');

let log = console.log;
console.log = function (message, ...optionalParams) {
  log(moment().format("YYYY-MM-DD HH:mm:ss:SSS"), ":", message, ...optionalParams);
}

let errorLog = console.error;
console.error = function (message, ...optionalParams) {
  errorLog(moment().format("YYYY-MM-DD HH:mm:ss:SSS"), ":", message, ...optionalParams);
}

listenProgramExit();
subscribeLog.start();

function listenProgramExit() {
  /* when app is closing */
  process.on('exit', code => {
    console.error(`Process exited with code: ${code}`)
  });

  /* catches ctrl+c event */
  // catching signals and do something before exit
  ['SIGHUP', 'SIGINT', 'SIGQUIT', 'SIGILL', 'SIGTRAP', 'SIGABRT',
    'SIGBUS', 'SIGFPE', 'SIGUSR1', 'SIGSEGV', 'SIGUSR2', 'SIGTERM'
  ].forEach(function (sig) {
    process.on(sig, function () {
      console.error('Stopping consumer & tracking game result.');
      subscribeLog.stop(() => {
        process.exit();
      });
    });
  });
}
