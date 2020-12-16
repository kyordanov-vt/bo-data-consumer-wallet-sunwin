require('dotenv').config({path: `${__dirname}/../.env`});
const axios = require('axios');
const config = require('../src/config')
async function reloadFishApp(){
    await axios.get(`http://localhost:${config.FISH_SERVER_PORT}/reload`);
}
reloadFishApp();
