const { Pool, types } = require('pg');
const config = require('../config');

const pool = new Pool({
  connectionString: config.POSTGRES_URL,
});

types.setTypeParser(20, 'text', parseInt);

pool.on('connection', function (connection) {
  console.log('Pool connection');
});

module.exports = pool;
