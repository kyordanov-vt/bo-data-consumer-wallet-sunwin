const logger = require('../../../../../../../lib/logger');
const telegram = require('../../../../../../../lib/telegram');
const config = require('../../../../../../../config');
const PIRATE_PARTY_OSECHI_1992_EVENT_ID = '1992-pirate-party-osechi-22';
class FishOsechiEventModel {
  constructor(data) {
    Object.assign(this, data);
    this._isValid = true;
  }
  static async build(gameResult, rawMsg) {
    try {
        const winAmount = 0;
        const totalWinAmount = (gameResult.erwOsechi || []).reduce((prev, curr) => {
            return prev + curr.amount * curr.count;
        }, winAmount);
        // eventList
        return new FishOsechiEventModel({
            msg: {
                eventId: PIRATE_PARTY_OSECHI_1992_EVENT_ID,
                sessionId: gameResult.psId,
                timestamp: gameResult.tiUtc,
                serviceId: gameResult.iId,
                userId: gameResult.uId,
                tableType: '',
                betAmt: 5,
                type: {
                    subType1: PIRATE_PARTY_OSECHI_1992_EVENT_ID,
                    subType2: gameResult.resource,
                    subType3: gameResult.erwOsechi[0].id,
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
                },
            },
            rawMsg,
        });
    } catch (err) {
      logger.logErrorObj('FishOsechiEventModel.build Validation Error %s %j: ', err, err);
      logger.logDebug('FishOsechiEventModel.build error: %s - rawMsg: %j', err, rawMsg);
      telegram.sendMessage(
        config.TELEGRAM_USER_ID,
        `FishOsechiEventModel.build has error: ${err.message} - rawMsg: ${JSON.stringify(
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

module.exports = FishOsechiEventModel;
