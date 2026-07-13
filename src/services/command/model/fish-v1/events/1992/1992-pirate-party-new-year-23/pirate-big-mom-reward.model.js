const logger = require('../../../../../../../lib/logger');
const telegram = require('../../../../../../../lib/telegram');
const config = require('../../../../../../../config');
const PIRATE_PARTY_BIG_MOM_REWARD_1992_EVENT_ID = '1992-pirate-party-bigmon-treasure-chest-22';
const BIG_MOM_REWARD = 'bigmon-treasure-chest';
class FishBigMomFishEventModel {
  constructor(data) {
    Object.assign(this, data);
    this._isValid = true;
  }
  static async build(gameResult, rawMsg) {
    try {
        const winAmount = 0;
        const totalWinAmount = (gameResult.erwBM || []).reduce((prev, curr) => {
          if (curr.type === 'gold') { 
            return prev + (curr.payout * curr.count);
          }
          return prev + 0;
        }, winAmount);
        // eventList
        return new FishBigMomFishEventModel({
            msg: {
                eventId: PIRATE_PARTY_BIG_MOM_REWARD_1992_EVENT_ID,
                sessionId: gameResult.psId,
                timestamp: gameResult.tiUtc,
                serviceId: gameResult.iId,
                userId: gameResult.uId,
                tableType: '',
                betAmt: gameResult.score,
                type: {
                    subType1: PIRATE_PARTY_BIG_MOM_REWARD_1992_EVENT_ID,
                    subType2: gameResult.resource,
                    subType3: BIG_MOM_REWARD,
                },
                winAmt: totalWinAmount || 0,
                metaData: {
                    displayName: gameResult.dn,
                    userType: gameResult.uTp,
                    winAmt: totalWinAmount || 0,
                    // clientType: gameResult.clientType,
                    erwOsechi: gameResult.erwOsechi,
                    erwBM: gameResult.erwBM,
                    resource: gameResult.resource,
                    score: gameResult.score,
                    mScore: gameResult.mScore,
                    treasureChestLv: gameResult.score,
                },
            },
            rawMsg,
        });
    } catch (err) {
      logger.logErrorObj('FishBigMomFishEventModel.build Validation Error %s %j: ', err, err);
      logger.logDebug('FishBigMomFishEventModel.build error: %s - rawMsg: %j', err, rawMsg);
      telegram.sendMessage(
        config.TELEGRAM_USER_ID,
        `FishBigMomFishEventModel.build has error: ${err.message} - rawMsg: ${JSON.stringify(
          rawMsg
        )}`
      );
      return {};
    }
  }

  isSkipped() {
    return this._isSkipped;
  }

  isValid() {
    return this._isValid;
  }
}

module.exports = FishBigMomFishEventModel;
