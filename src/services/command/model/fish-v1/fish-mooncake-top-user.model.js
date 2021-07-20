const logger = require('../../../../lib/logger');
const telegram = require('../../../../lib/telegram');
const config = require('../../../../config');
const _ = require('lodash');
const userService = require('../../../user-service');

const UNKNOWN = 'unknown';

class FishMoonCakeTopUserModel {
  constructor(data) {
    Object.assign(this, data);
    this._isValid = true;
  }

  static async build(gameresult, rawMsg) {
    try {
      gameresult = gameresult || {};
      gameresult.cont = gameresult.cont || {};

      if (gameresult.cat !== 'fish' || _.isEmpty(gameresult.cont.listUser)) {
        return [];
      }

      const serviceId = gameresult.iId || '';
    //   const tableType = FishMoonCakeTopUserModel.FISH_TABLE_TYPE_MAPPING[gameresult.gKd] || UNKNOWN;
    //   const tableId = gameresult.dId;
    //   const formatVersion = [gameresult.ver || 0, FishMoonCakeTopUserModel.FORMAT_VERSION].join(
    //     '-'
    //   );

      const cont = gameresult.cont || {};
      const listUser = gameresult.cont.listUser;

      const data = [];

      for (const userDetail of listUser) {
        const userId = userDetail.userID || '';
        const userInfo = await userService.getUserInfo({
          userId,
          displayName: userDetail.nickname,
        });
        const timestamp = cont.tiUtc;

        data.push(new FishMoonCakeTopUserModel({
          msg: {
            userId: userId,
            userType: userInfo.userType,
            displayName: userInfo.displayName,
            userBrand: userInfo.userBrand,
            serviceId,
            timestamp,
            rank: userDetail.rank,
            point: userDetail.point,
            numCake: userDetail.numCake,
            betAmt: 0,
            winAmt: userDetail.coin || 0,
          },
          rawMsg: rawMsg,
        }));
      }

      return data;
    } catch (err) {
      logger.logErrorObj('FishMoonCakeTopUserModel.build Validation Error %s %j: ', err, err);
      logger.logDebug('FishMoonCakeTopUserModel.build error: %s - rawMsg: %j', err, rawMsg);
      telegram.sendMessage(
        config.TELEGRAM_USER_ID,
        `FishMoonCakeTopUserModel.build has error: ${err.message} - rawMsg: ${JSON.stringify(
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

module.exports = FishMoonCakeTopUserModel;
