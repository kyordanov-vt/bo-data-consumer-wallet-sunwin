const mysql = require('mysql');

const config = require('../config');
const pool  = mysql.createPool(config.MYSQL_SLOT_RTP_URL);

pool.on('connection', function (connection) {
  console.log('Pool connection');
});

module.exports = pool;