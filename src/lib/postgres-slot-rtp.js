const config = require('../../src/config');
const { Pool, types } = require('pg');
const pool = new Pool({
	connectionString: config.POSTGRES_SLOT_RTP_URL,
});

types.setTypeParser(20, 'text', parseInt);

pool.on('connection', function (connection) {
	console.log('Pool connection');
});
pool.on('error', (err, client) => {
	logger.logError('Unexpected error on idle client %s', err);
	process.exit(-1)
});

module.exports = {
	postgres: pool
}