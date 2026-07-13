require('dotenv').config({path: `${__dirname}/../.env`});
const axios = require('axios');
const config = require('../src/config')
async function reloadFishApp(){
    let response = await axios.get(`http://localhost:${config.FISH_1999_NY_24_SERVER_PORT}/reload`);
    console.log(response.data);
}
reloadFishApp();
