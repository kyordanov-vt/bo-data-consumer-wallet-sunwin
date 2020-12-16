const axios = require('axios');
const config = require('../src/config')
async function reloadRngApp(){
    await axios.get(`http://localhost:${config.RNG_SERVER_PORT}/reload`);
}
reloadRngApp();
