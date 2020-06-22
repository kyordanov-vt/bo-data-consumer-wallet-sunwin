const cron = require('node-cron');

class Scheduler {
  constructor({timer = '', cb = '', options = {}}) {
    this.timer = timer;
    this.cb = cb;
    this.options = {scheduled: false, ...options};
    this.init();
  }

  init() {
    try {
      const { timer, cb, options } = this,
        isScheduler = this.isScheduler();
      if(isScheduler) {
        this.task = cron.schedule(timer, cb, options);
      }
    } catch(err) {
      console.log(err)
    }
  }

  isScheduler() {
    const conditionTimer = cron.validate(this.timer);
    const conditionCB = !this.cb || typeof this.cb !== 'function';
    if(conditionTimer || conditionCB) {
      return false
    }
    return true;
  }

  start() {
    const isScheduler = this.isScheduler();
    if(isScheduler) {
      try {
        this.task.start();
      } catch(err) {
        this.handleError(err)
      }
    }
  }
  
  stop() {
    const isScheduler = this.isScheduler();
    if(isScheduler) {
      try {
        this.task.stop();
      } catch(err) {
        this.handleError(err)
      }
    }
  }

  destroy() {
    const isScheduler = this.isScheduler();
    if(isScheduler) {
      try {
        this.task.destroy();
      } catch(err) {
        this.handleError(err)
      }
    }
  }

  handleError(err) {
    console.log(err)
  }
}

module.exports = Scheduler;