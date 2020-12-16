require('dotenv').config({path: `${__dirname}/../.env`});
const axios = require('axios');
const config = require('../src/config')
async function reloadCardApp(){
    await axios.get(`http://localhost:${config.CARD_SERVER_PORT}/reload`);
}
reloadCardApp();
