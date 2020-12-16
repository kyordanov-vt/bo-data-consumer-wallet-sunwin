require('dotenv').config({path: `${__dirname}/../.env`});
const axios = require('axios');
const config = require('../src/config')
async function reloadApp(){
    await axios.get(`http://localhost:${config.SERVER_PORT}/reload`);
}
reloadApp();
