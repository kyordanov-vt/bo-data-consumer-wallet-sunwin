const axios = require('axios');
const {TELEGRAM_BOT_TOKEN, TELEGRAM_URL} = require('../config');

class Telegram {
  constructor() {
    this.token = TELEGRAM_BOT_TOKEN || '';
    this.api = TELEGRAM_URL;
    this.ignoreMessage = false;
  }

  sendMessage(userId, message) {
    try {
      if (this.ignoreMessage) {
        return;
      }
      axios.get(`${this.api}${this.token}/sendmessage?chat_id=${userId}&text=${message}`)
      .then(() => {
      }, err => {
        console.log(err);
        this.ignoreMessage = true;
        setTimeout( () => {
          this.ignoreMessage = false;
        }, 5000);
      })
    }catch(err) {
      console.log(err)
    }
  }
}

module.exports = new Telegram();