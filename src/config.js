const fs = require('fs-extra');

const {
  SOURCE_KAFKA_HOST,
  SOURCE_KAFKA_TOPIC,
  POSTGRES_URL,
  PG_USER_URL,
  FISH_SERVER_PORT,
  RNG_SERVER_PORT,
  SLOT_SERVER_PORT,
  WALLET_SERVER_PORT,
  FISH_NB_PROCESS_MSG,
  FISH_MAX_CONNECTION,
  FISH_MAX_NB_MSG,
  CREATE_TABLE_SCHEDULER_TIMER,
  PWD
} = process.env;

const SQL_SCRIPT = {
  FISH: fs.readFileSync(`${PWD}/db-script/fish.sql`).toString(),
  RNG: fs.readFileSync(`${PWD}/db-script/rng.sql`).toString(),
  SLOT: fs.readFileSync(`${PWD}/db-script/slot.sql`).toString(),
  SLOT_DETAIL: fs.readFileSync(`${PWD}/db-script/slot-detail.sql`).toString(),
}

module.exports = {
  SOURCE_KAFKA_HOST,
  SOURCE_KAFKA_TOPIC,
  POSTGRES_URL,
  PG_USER_URL,
  FISH_SERVER_PORT,
  RNG_SERVER_PORT,
  SLOT_SERVER_PORT,
  WALLET_SERVER_PORT,
  FISH_NB_PROCESS_MSG,
  FISH_MAX_CONNECTION,
  FISH_MAX_NB_MSG,
  SQL_SCRIPT,
  CREATE_TABLE_SCHEDULER_TIMER
};
