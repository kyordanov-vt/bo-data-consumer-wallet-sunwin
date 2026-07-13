const _ = require('lodash');

const logger = require('../../../../lib/logger');
const telegram = require('../../../../lib/telegram');
const momentTz = require('moment-timezone');
const config = require('../../../../config');

class TurnOverModel {
  constructor(data) {
    Object.assign(this, data);
  }

  static async build(listGameresult, rawMsg) {
    try {
      let helper = {};
      listGameresult = listGameresult.reduce(function (r, o) {
        let logTimeFrame = buildTimeFrame(o.message.timeUTC, 5, 'YYYY-MM-DD_hh-mm', 'Asia/Ho_Chi_Minh');
        o.message.logTimeFrame = logTimeFrame;
        var key = o.message.serviceId + '-' + o.message.userType + '-' + logTimeFrame + '-' + o.message.logType;

        if (!helper[key]) {
            helper[key] = Object.assign({}, o.message); // create a copy of o
            r.push(helper[key]);
        } else {
            helper[key].totalWin += o.message.totalWin;
            helper[key].totalBet += o.message.totalBet
            helper[key].count += o.message.count;
            helper[key].countWin += o.message.countWin;
        }
        return r;
    }, []);
    return listGameresult.map( gameresult => {
      return new TurnOverModel({
        rawMsg,
        msg:{
          userType: gameresult.userType,
          serviceId: gameresult.serviceId,
          category: gameresult.logType,
          totalBet: gameresult.totalBet,
          totalWin: gameresult.totalWin,
          totalWinLoss: gameresult.totalWin - gameresult.totalBet,
          count: gameresult.count,
          countWin: gameresult.countWin,
          timeUTC: gameresult.timeUTC,
          logTimeFrame: gameresult.logTimeFrame,
          currency: gameresult.currency || 'VND',
        }
      })
    })
    } catch (error) {
      logger.logError('TurnOverModel.build has error: %s - rawMsg: %j', error.message, rawMsg);
      logger.logDebug('error: %s - rawMsg: %j', err, rawMsg);
      telegram.sendMessage(config.TELEGRAM_USER_ID, `TurnOverModel.build has error: ${error.message} - rawMsg: ${JSON.stringify(rawMsg)}`);
      return [];
    }
  }
}

function buildTimeFrame(time, interval, format = 'YYYY-MM-DD hh:mm', timeZone = 'Asia/Ho_Chi_Minh'){
  let minute = momentTz(time).tz(timeZone).get('minute');
  minute = interval * Math.floor(minute/interval);
  let timeFormat = momentTz(time).tz(timeZone).set('minute',minute).format(format);
  return timeFormat
}

module.exports = TurnOverModel