require('dotenv').config({path: `${__dirname}/../.env`});
const axios = require('axios');
const config = require('../src/config')
async function reloadSlotApp(){
    await axios.get(`http://localhost:${config.SLOT_SERVER_PORT}/reload`);
}
reloadSlotApp();
