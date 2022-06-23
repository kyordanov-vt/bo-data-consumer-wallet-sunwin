const logger = require('../../../../lib/logger');
const telegram = require('../../../../lib/telegram');
const config = require('../../../../config');
const userService = require('../../../user-service');
const FORMAT_VERSION = 0;
function buildMissionDetails(missionInfos) {
  if(!missionInfos)
    return [];
  
  return missionInfos.map(missionInfo =>{
    const missionConvert = {
      missionId: missionInfo.missionId,
      refFishId: missionInfo.refishId,
      continuousAward: missionInfo.continuousAward,
      isComplete: false,
      score: missionInfo.score,
      maxScore: missionInfo.maxScore
    }
    if (missionConvert.score && missionConvert.maxScore && missionConvert.score >= missionConvert.maxScore) {
      missionConvert.isComplete = true;
    }
    return missionConvert;
  });
}
class Fish1996EventMissionResultModel {
  constructor(data) {
    Object.assign(this, data);
    this._isValid = true;
  }
  static async build(gameresult, rawMsg) {
    try {
      gameresult = gameresult || {};
      gameresult.cont = gameresult.conts || {};
      const serviceId = gameresult.iId || '';
      const userId = gameresult.uId;
      const userInfo = await userService.getUserInfo({ userId, userType: gameresult.uTp.toLowerCase(), displayName: gameresult.dn });
      const formatVersion = [gameresult.ver || 0, FORMAT_VERSION].join('-');
      const dataCommand = [];
      gameresult.conts.forEach( cont => {
        const eventInfo = cont.poseidonEvent;
        if (eventInfo) {
          const missionDetails = buildMissionDetails(eventInfo.missionDetails);
          if (missionDetails.length > 0) {
            const data = new Fish1996EventMissionResultModel({
              msg: {
                userId: userInfo.userId,
                userType: userInfo.userType,
                displayName: userInfo.displayName,
                userBrand: userInfo.userBrand,
                serviceId,
                timestamp: cont.tiUtc,
                type: eventInfo.type, // type: gỗ, bạc vàng
                level: eventInfo.level, // day 1: x1gameresult, 2: x2,... 7: x7gameresult,
                eventId: eventInfo.eventId || '1996-poseidon-chest-2022',
                sessionId: eventInfo.sessionId,
                missionDetails,
                formatVersion,
              },
              rawMsg
            }); 
            dataCommand.push(data);
          }
        }
      });
      return dataCommand;
    } catch (err) {
      logger.logErrorObj('Fish1996EventPoseidonChestResultModel.build Validation Error %s %j: ', err, err);
      logger.logDebug('Fish1996EventPoseidonChestResultModel.build error: %s - rawMsg: %j', err, rawMsg);
      telegram.sendMessage(
        config.TELEGRAM_USER_ID,
        `Fish1996EventPoseidonChestResultModel.build has error: ${err.message} - rawMsg: ${JSON.stringify(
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

module.exports = Fish1996EventMissionResultModel;
