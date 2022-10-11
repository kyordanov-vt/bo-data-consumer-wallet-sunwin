const migrateWalletTicket = require('./migrate/recover-wallet-ticket-in-redis')
const moment = require('moment');
async function run(){
    console.log("------Migrate WALLET TICKET %s-------");
    console.log(
      "date: %s ",
      moment(new Date()).format("YYYY-MM-DD HH:mm:ss"),
    );
    await migrateWalletTicket.execute();
};
run();