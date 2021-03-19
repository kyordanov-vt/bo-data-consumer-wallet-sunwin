const logger = require('../../../../lib/logger');
const telegram = require('../../../../lib/telegram');
const config = require('../../../../config');
const { isEmpty } = require('lodash');

const buildBetInfo = (betId, betDetails) => {
  const betInfo = [];
  let hit = 0;
  for (const betItem in betDetails) {
    betInfo.push({
      betId,
      count: betDetails[betItem] || 0,
    });
    hit += betDetails[betItem] || 0;
  }

  return {
    betInfo,
    hit,
  };
};

const buildLevelInfo = (level, userDetails) => {
  //Level info for each user
  const levelInfo = {
    level,
    totalHit: 0,
    betInfo: [],
  };
  for (const userItem in userDetails) {
    const betInfo = buildBetInfo(userItem, userDetails);
    levelInfo.betInfo = betInfo.betInfo;
    levelInfo.totalHit += betInfo.hit;
  }

  return levelInfo;
};

class FishNoahEndSessionModel {
  constructor(data) {
    Object.assign(this, data);
    this._isValid = true;
  }

  static FORMAT_VERSION = 1;

  static FISH_TABLE_TYPE_MAPPING = {
    1: 'normal',
    3: 'vip',
  };
  static async build(gameresult, rawMsg) {
    try {
      gameresult = gameresult || {};
      gameresult.cont = gameresult.cont || {};

      if (gameresult.cat !== 'fish') {
        return [];
      }

      const serviceId = gameresult.iId || '';
      const tableType =
        FishNoahEndSessionModel.FISH_TABLE_TYPE_MAPPING[gameresult.gKd] ||
        UNKNOWN;
      const tableId = gameresult.dId;
      const formatVersion = [
        gameresult.ver || 0,
        FishNoahEndSessionModel.FORMAT_VERSION,
      ].join('-');

      const cont = gameresult.cont;
      const noahId = cont.noahId;
      const fishId = cont.fid;
      const refFishId = cont.fkd;
      const startTime = cont.startTime;
      const endTime = cont.endTime;

      const totalHit = cont.totalHit;
      const totalBet = cont.totalBet;
      const multiple = cont.currentMultiple;
      const level = cont.currentLevel;

      const userInfo = [];
      const levelInfo = [];
      const winInfo = {};

      //LEVEL GET
      if (!isEmpty(cont.levelGet)) {
        cont.levelGet.forEach((levelDetail) => {
          levelInfo.push({
            level: levelDetail.level,
            beginMutiple: levelDetail.beginMultiple,
            currentMutiple: levelDetail.currentMultiple,
            totalHit: levelDetail.totalHit,
            totalMoney: levelDetail.totalMoney,
            startTime: levelDetail.startTime,
            endTime: levelDetail.endTime,
          });

          //USER INFO
          if (!isEmpty(levelDetail.userBetDetails)) {
            let userDetails = levelDetail.userBetDetails;
            for (const userId in userDetails) {
              //loop trong userInfo ,If Not exist insert else update push level info
              const index = userInfo.findIndex((usr) => usr.userId === userId);

              if (index >= 0) {
                //UPDATE ,add Bet info
                const levelItem = buildLevelInfo(
                  levelDetail.level,
                  userDetails[userId]
                );
                userInfo[index]['levelInfo'].push(levelItem);
              } else {
                //INSERT user Info
                const userItem = {
                  userId: userId,
                  levelInfo: [
                    buildLevelInfo(levelDetail.level, userDetails[userId]),
                  ],
                };
                userInfo.push(userItem);
              }
            }
          }
        });
      }

      //WIN INFO
      if (!isEmpty(cont.winInfo)) {
        winInfo.userId = cont.winInfo.uid;
        winInfo.betId = cont.winInfo.bid;
        winInfo.betAmount = cont.winInfo.bAmt;
        winInfo.currentMultiple = cont.winInfo.currentMultiple;
        winInfo.currentLevel = cont.winInfo.currentLevel;
        winInfo.totalUserHit = cont.winInfo.totalUserHit;
        winInfo.winAmount = cont.winInfo.winAmount;
      }

      return new FishNoahEndSessionModel({
        rawMsg,
        msg: {
          //general field
          serviceId,
          tableType,
          tableId,

          noahId,
          fishId,
          refFishId,
          startTime,
          endTime,
          totalHit,
          totalBet,
          multiple,
          level,

          // fields v1 nested
          formatVersion,
          levelInfo,
          userInfo,
          winInfo,

          isSkipped: false,
        },
        transformVersion: '2.0',
      });
    } catch (error) {
      logger.logErrorObj(
        'FishNoahEndSessionModel.build Validation Error: ',
        error
      );
      logger.logDebug(
        'FishNoahEndSessionModel.build error: %s - rawMsg: %j',
        error,
        rawMsg
      );
      telegram.sendMessage(
        config.TELEGRAM_USER_ID,
        `FishNoahEndSessionModel.build has error: err.message: ${JSON.stringify(
          error
        )} - rawMsg: ${JSON.stringify(rawMsg)}`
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

module.exports = FishNoahEndSessionModel;
