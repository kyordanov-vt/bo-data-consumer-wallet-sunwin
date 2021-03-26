require('dotenv').config({path: `${__dirname}/../.env`});
const axios = require('axios');
const config = require('../src/config')
async function reloadApp(){
    let response = await axios.get(`http://localhost:${config.SERVER_PORT3}/reload`);
    console.log(response.data);
}
reloadApp();
