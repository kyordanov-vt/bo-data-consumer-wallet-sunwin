require('dotenv').config({path: `${__dirname}/../.env`});
const axios = require('axios');
const config = require('../src/config')
async function reloadTurnOverApp(){
    let response = await axios.get(`http://localhost:${config.TURN_OVER_SERVER_PORT}/reload`);
    console.log(response.data);
}
reloadTurnOverApp();
