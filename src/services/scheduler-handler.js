require('../lib/logger')();
const fs = require('fs-extra');
const { SQL_SCRIPT } = require('../config');
const pgPool = require('../lib/postgres');
const handler = async () => {
  const commonScript = fs.readFileSync(`${process.env.PWD}/db-script/common.sql`);
  try {
    const client = await pgPool.connect();
    for(const key in SQL_SCRIPT) {
      client.query(SQL_SCRIPT[key]);
    }
    await client.query(commonScript.toString());
    console.log('auto trigger create table successfully')
    client.release();
  } catch (err) {
    client.release();
  }
}


module.exports = handler;
