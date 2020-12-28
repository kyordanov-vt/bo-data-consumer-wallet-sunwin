require('dotenv').config({path: `${__dirname}/../.env`});
const JackpotInfoMessageHandler = require('./services/handler/jackpot-info-handler');

const config = require('./config');
const serverReload = require('./lib/server')(config.JACKPOT_INFO_SERVER_PORT);

const jackpotInfoHandler = new JackpotInfoMessageHandler();
jackpotInfoHandler.start();

serverReload.addHandler({
    stop : (cb) => {
        jackpotInfoHandler.stop(cb);
    }
});