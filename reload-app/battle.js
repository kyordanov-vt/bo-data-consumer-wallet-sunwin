require('dotenv').config({path: `${__dirname}/../.env`});
const axios = require('axios');
const config = require('../src/config')
async function reloadBattleApp(){
    let response = await axios.get(`http://localhost:${config.BATTLE_SERVER_PORT}/reload`);
    console.log(response.data);
}
reloadBattleApp();
