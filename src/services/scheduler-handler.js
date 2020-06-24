const fs = require('fs-extra');
const pgPool = require('../lib/postgres');
const telegram = require('../lib/telegram');
const {TELEGRAM_USER_ID} = require('../config');

const PROJECT_ABSOLUTE_PATH = process.env.PWD;
const CREATE_FUNCTION_SQL = [
  fs.readFileSync(`${PROJECT_ABSOLUTE_PATH}/db-script/scheduler-generate-table-fish.sql`).toString(),
  fs.readFileSync(`${PROJECT_ABSOLUTE_PATH}/db-script/scheduler-generate-table-rng.sql`).toString(),
  fs.readFileSync(`${PROJECT_ABSOLUTE_PATH}/db-script/scheduler-generate-table-slot.sql`).toString(),
  fs.readFileSync(`${PROJECT_ABSOLUTE_PATH}/db-script/scheduler-generate-table-slot-detail.sql`).toString(),
  fs.readFileSync(`${PROJECT_ABSOLUTE_PATH}/db-script/scheduler-generate-table-wallet.sql`).toString(),
  fs.readFileSync(`${PROJECT_ABSOLUTE_PATH}/db-script/scheduler-generate-table-wallet-fail.sql`).toString(),
  fs.readFileSync(`${PROJECT_ABSOLUTE_PATH}/db-script/scheduler-generate-table.sql`).toString(),
];

const handler = async () => {
  let pgClient;

  try {
    const pgClient = await pgPool.connect();
    await pgClient.query(CREATE_FUNCTION_SQL.join(''));
    console.log('Auto trigger create table successfully.');
  } catch (err) {
    console.error(err);
    const message = encodeURI('Error when auto create table');
    telegram.sendMessage(TELEGRAM_USER_ID, message);
  } finally {
    if (pgClient) {
      pgClient.release();
    }
  }
}

module.exports = handler;
