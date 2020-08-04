require('dotenv').config();
const axios = require('axios');
const config = require('../../src/config')

const TELEGRAM_BOT_TOKEN = config.TELEGRAM_BOT_TOKEN;
const TELEGRAM_RECEIVER = config.TELEGRAM_RECEIVER;

exports.send = (message) => {
    axios.get(`https://api.telegram.org/${TELEGRAM_BOT_TOKEN}/sendmessage`, {
        params: {
            chat_id : TELEGRAM_RECEIVER,
            text : message
        }
    })
    .then(function (response) {
        console.error('Send messsage telegram success.');
    })
    .catch(function (error) {
        console.error('Cannot send messsage telegram.', error);
    })
    .finally(function () {
        // always executed
    }); 
}