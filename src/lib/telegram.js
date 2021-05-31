const axios = require('axios');
const {TELEGRAM_BOT_TOKEN, TELEGRAM_URL} = require('../config');

const MAX_MESSAGE_LENGTH = 4050;

const wait = (time) => {
  return new Promise((resolve, reject) => {
    setTimeout( () => {
      resolve();
    }, time)
  });
}

class Telegram {
  constructor() {
    this.token = TELEGRAM_BOT_TOKEN || '';
    this.api = TELEGRAM_URL;
    this.ignoreMessage = false;
    
    this.queue = [];
    this.isSending = false;
  }

  async _processSenMessage() {
    try {
      while(!this.ignoreMessage && this.queue.length && !this.isSending) {
        this.isSending = true;
        const data = this.queue.shift();
        const message = data.message.length > MAX_MESSAGE_LENGTH ? data.message.substring(0, MAX_MESSAGE_LENGTH - 3) + "..." : data.message;
        await axios.get(`${this.api}${this.token}/sendmessage?chat_id=${data.userId}&text=${message}`);
        await wait(5000);
        this.isSending = false;
        this.ignoreMessage = false;
      }
    }catch(err) {
      console.log(err)
    }
  }

  async sendMessage(userId, message) {
    this.queue.push({userId, message});
    if(!this.isSending) {
      this._processSenMessage();
    }
  }
}

module.exports = new Telegram();