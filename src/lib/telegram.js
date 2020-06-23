const axios = require('axios');
const {TELEGRAM_BOT_TOKEN, TELEGRAM_URL} = require('../config');

class Telegram {
  constructor() {
    this.token = TELEGRAM_BOT_TOKEN || '';
    this.api = TELEGRAM_URL;
  }

  sendMessage(userId, message) {
    try {
      axios.get(`${this.api}${this.token}/sendmessage?chat_id=${userId}&text=${message}`)
      .then(() => {

      }, err => {
        console.log(err)
      })
    }catch(err) {
      console.log(err)
    }
  }
}

module.exports = new Telegram();