const moment = require("moment");
const _ = require("lodash");
const Command = require("../command");
const config = require("../../../../config");

const SLOT_EVENTS_INDEX_PREFIX = config.ES_PREFIX + "slot-events";

class SlotEventsCommand extends Command {
  constructor({ data }) {
    super({ data, type: "slot-events" });
  }

  async execute() {
    return this._buildEsQuery();
  }

  _buildEsQuery() {
    const slotResult = _.get(this, "data.msg", {}); 
   
    const data = {
      sessionId: slotResult.sessionId,
      serviceId: slotResult.serviceId,
      userId: slotResult.userId,
      userType: slotResult.userType,
      userBrand: slotResult.userBrand,
      displayName: slotResult.displayName,
      time: slotResult.timestamp,
      totalBet: slotResult.totalBetAmount,
      totalWin: slotResult.totalWinAmount,
      betId: slotResult.betId,
    };

    return [
      {
        index: {
          _index: this._getIndexName(),
          _id: `${slotResult.userId}_${slotResult.sessionId}`,
        },
      },
      data,
    ];
  }

  getRedisKey(timeFormat) {
    const redisTimeFormat = timeFormat || "YYYY-MM-DD-HH";
    return `${this.type}-${moment(this.getData().timestamp).format(
      redisTimeFormat
    )}`;
  }

  _getIndexName() {
    return SLOT_EVENTS_INDEX_PREFIX;
  }
}

module.exports = SlotEventsCommand;
