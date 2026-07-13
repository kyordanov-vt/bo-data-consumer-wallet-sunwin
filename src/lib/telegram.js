const axios = require('axios');
const {TELEGRAM_BOT_TOKEN, TELEGRAM_URL} = require('../config');

const MAX_MESSAGE_LENGTH = 4050;

const wait = (time) => {
  return new Promise((resolve) => {
    setTimeout( () => {
      resolve();
    }, time)
  });
}

class Telegram {
  constructor(token = TELEGRAM_BOT_TOKEN || '') {
    this.token = token;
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
        // await axios.get(`${this.api}${this.token}/sendmessage?chat_id=${data.userId}&text=${encodeURIComponent(message)}&parse_mode=Markdown`);
        await axios.post(
            `${this.api}${this.token}/sendMessage`,
            {
              chat_id: data.userId,
              text: message,
              parse_mode: 'Markdown'
            },
            {
              headers: { 'Content-Type': 'application/json' }
            }
          );

        await wait(5000);
        this.isSending = false;
        this.ignoreMessage = false;
      }
    }catch(err) {
      console.log(err)
      this.isSending = false;
    }
  }

  async sendMessage(userId, message) {
    this.queue.push({userId, message: `${message}`});
    if(!this.isSending) {
      console.log(`[Telegram-send-msg]${message}`);
      this._processSenMessage();
    }
  }
}

const telegram = new Telegram();

module.exports = telegram
module.exports.TelegramClass = Telegram;
