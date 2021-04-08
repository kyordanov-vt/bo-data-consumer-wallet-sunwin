const _ = require('lodash');
const userService = require('../../../../user-service');

const logger = require('../../../../../lib/logger');
const telegram = require('../../../../../lib/telegram');
const config = require('../../../../../config');
const { isEmpty } = require('lodash');

class MembershipModel {
  constructor(data) {
    Object.assign(this, data);
    this._isValid = true;
  }

  static async build(gameresult, rawMsg) {
    try {
      gameresult = gameresult || {};
      gameresult.logInfo = gameresult.logInfo || {};
      gameresult.logInfo.result = gameresult.logInfo.result || {};
      gameresult.logInfo.result.history = gameresult.logInfo.result.history || {};

      const serviceId = gameresult.internal;
      const exServiceId = gameresult.service;
      const sessionId = gameresult.playSessionId;
      const action = 'deposit'; //add score
      const gameNum = gameresult.logInfo.result.gameNum;
      const timestamp = gameresult.timeUTC;

      const lsUsers = [];
      if (!isEmpty(gameresult.logInfo.result.playerLogs)) {
        for (const playerLog of gameresult.logInfo.result.playerLogs) {
          if (!playerLog.vipInfo) {
            continue;
          }
          const levelInfo = {};

          const userId = playerLog.playerId;
          //user brand
          const displayName = playerLog.displayName;
          const score = playerLog.vipInfo.current.winCollect || 0;
          const bonus = playerLog.vipInfo.current.vipBonus || 0;

          levelInfo.from = transformLevelInfo(playerLog.vipInfo.from);
          levelInfo.to = transformLevelInfo(playerLog.vipInfo.to);
          const details = playerLog.vipInfo.current.detailLogs.map(
            transfromDetails
          );

          const userInfo = await userService.populateBasicUser({ userId });

          lsUsers.push({
            userId,
            userType: playerLog.playerType || userInfo.userType,
            userBrand: userInfo.userBrand,
            displayName,
            action,
            score,
            bonus,
            levelInfo,
            details,
          });
        }
      }

      return lsUsers.map((user) => {
        return new MembershipModel({
          rawMsg,
          msg: {
            ...user,
            serviceId,
            sessionId,
            exServiceId,
            action,

            sessionId,
            gameNum,
            timestamp,
            isSkipped: MembershipModel.ignoreRngResult(user),
          },
          transformVersion: '1.0',
        });
      });
    } catch (err) {
      logger.logError(
        'MemberShipModel.build has error: %s - rawMsg: %j',
        err.message,
        rawMsg
      );
      logger.logDebug('error: %s - rawMsg: %j', err, rawMsg);
      telegram.sendMessage(
        config.TELEGRAM_USER_ID,
        `MemberShipModel.build has error: err.message - rawMsg: ${JSON.stringify(
          rawMsg
        )}`
      );
      return [];
    }
  }

  static ignoreRngResult(user) {
    const userType = user.userType ? user.userType.toLowerCase() : '';
    return userType === 'bot';
  }

  isSkipped() {
    return this.msg.isSkipped;
  }

  setValid(isValid) {
    this._isValid = isValid;
  }

  isValid() {
    return this._isValid;
  }
}

function transformLevelInfo(data) {
  return {
    level: data.level,
    collectedScore: data.winCollect,
    bonus: data.bonus,
  };
}

function transfromDetails(data) {
  return {
    level: data.level,
    time: data.time,
    score: data.winCollect || 0,
    scoreFrom: data.fromWinCollect || 0,
    scoreTo: data.toWinCollect || 0,
    bonus: data.vipBonus || 0,
    bonusFrom: data.fromVipBonus || 0,
    bonusTo: data.toVipBonus || 0,
  };
}

module.exports = MembershipModel;
