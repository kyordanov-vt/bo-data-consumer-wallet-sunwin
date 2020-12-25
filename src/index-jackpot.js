require('dotenv').config({path: `${__dirname}/../.env`});
const JackpotMessageHandler = require('./services/handler/jackpot-handler');

const config = require('./config');
const serverReload = require('./lib/server')(config.JACKPOT_SERVER_PORT);

const jackpotHandler = new JackpotMessageHandler();
jackpotHandler.start();

serverReload.addHandler({
    stop : (cb) => {
        jackpotHandler.stop(cb);
    }
});