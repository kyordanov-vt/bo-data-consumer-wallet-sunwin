const { Client } = require('@elastic/elasticsearch');
const config = require('../config');
const esClient = new Client({ node: config.ES_HOST,auth: {
    username: 'elastic',
    password: 'changeme'
  } });

exports.getESClient = () => {
    return esClient;
};