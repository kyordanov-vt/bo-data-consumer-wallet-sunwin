const logger = require('../../../../lib/logger');
const telegram = require('../../../../lib/telegram');
const config = require('../../../../config');
const _ = require('lodash');
const userService = require('../../../user-service');
const { string } = require('pg-format');

const UNKNOWN = 'unknown';

class Fish1993EventPoseidonChestMissionResultModel {
  constructor(data) {
    Object.assign(this, data);
    this._isValid = true;
  }
  static async build(gameresult, rawMsg) {
    try {
      gameresult = gameresult || {};
      gameresult.cont = gameresult.cont || {};

      if (gameresult.cat !== 'fish' || _.isEmpty(gameresult.metaData.poseidonEvent)) {
        return [];
      }
      const  eventInfo = gameresult.metaData.poseidonEvent;
      const data = new Fish1993EventPoseidonChestMissionResultModel({
            msg: {
                userId: gameresult.userId,
                userType: gameresult.userType,
                displayName: gameresult.displayName,
                userBrand: gameresult.userBrand,
                serviceId: gameresult.serviceId,
                timestamp: gameresult.timestamp,
                type: eventInfo.type, // type: gỗ, bạc vàng
                level: eventInfo.type, // day 1: x1gameresult, 2: x2,... 7: x7gameresult,
                listItem: eventInfo.listItem,
                fishId: eventInfo.fishId, // "event" is mean chest is dropped from mission || fishId is mean  box is dropped from fish
                totalWin: eventInfo.totalWin,
                chestId: eventInfo.chestId,
                eventId: eventInfo.eventId,
                sessionId: eventInfo.sessionId,
                version: eventInfo.version,
                missionDetails: eventInfo.missionInfo,
                totalWin: eventInfo.totalWin,
                rewardId: eventInfo.rewardId,

            },
            rawMsg: rawMsg,
        });

      return data;
    } catch (err) {
      logger.logErrorObj('Fish1993EventPoseidonChestResultModel.build Validation Error %s %j: ', err, err);
      logger.logDebug('Fish1993EventPoseidonChestResultModel.build error: %s - rawMsg: %j', err, rawMsg);
      telegram.sendMessage(
        config.TELEGRAM_USER_ID,
        `Fish1993EventPoseidonChestResultModel.build has error: ${err.message} - rawMsg: ${JSON.stringify(
          rawMsg
        )}`
      );
      return [];
    }
  }

  isSkipped() {
    return this._isSkipped;
  }

  isValid() {
    return this._isValid;
  }
}

module.exports = Fish1993EventPoseidonChestMissionResultModel;
