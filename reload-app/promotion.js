require('dotenv').config({path: `${__dirname}/../.env`});
const axios = require('axios');
const config = require('../src/config')
async function reloadFishApp(){
    let response = await axios.get(`http://localhost:${config.PROMOTION_SERVER_PORT}/reload`);
    console.log(response.data);
}
reloadFishApp();
