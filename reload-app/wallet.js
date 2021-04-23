require('dotenv').config({path: `${__dirname}/../.env`});
const axios = require('axios');
const config = require('../src/config')
async function reloadZombieApp(){
    try {
        let response = await axios.get(`http://localhost:${config.WALLET_SERVER_PORT}/reload`);
        console.log(response.data);
    } catch (err) {
        console.log(err);
    }
}
reloadZombieApp();
