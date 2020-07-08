const { Client } = require('@elastic/elasticsearch');
const config = require('../config');
const esClient = new Client({ node: config.ES_HOST });

exports.getESClient = () => {
    return esClient;
};