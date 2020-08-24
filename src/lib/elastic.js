const { Client } = require('@elastic/elasticsearch');
const config = require('../config');
const esClient = new Client({ node: config.ES_HOST });
const gameResultESClient = new Client({ node: config.GAME_RESULT_ES_HOST });

exports.getESClient = () => {
    return esClient;
};

exports.getGamResultESClient = () => {
    return gameResultESClient;
};