require('dotenv').config({path: `${__dirname}/../.env`});
const axios = require('axios');
const config = require('../src/config')
async function reloadJackpotApp(){
    let response = await axios.get(`http://localhost:${config.JACKPOT_INFO_SERVER_PORT}/reload`);
    console.log(response.data);
}
reloadJackpotApp();
