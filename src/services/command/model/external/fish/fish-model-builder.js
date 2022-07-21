const config = require('../../../../../config');
const _ = require('lodash');
const logger = require('../../../../../lib/logger');
const telegram = require('../../../../../lib/telegram');
const { FishModelBuilder: FishLib, UserService } = require('../../../../../../fish-model-lib/fish-model-builder');

class FishModelBuilder {
  constructor(data) {
    Object.assign(this, data);
    this._isValid = true;
  }
  static async build(gameresult, rawMsg) {
    const message = {
        message: gameresult,
      };

      //ignore category is not fish
    if (_.isEmpty(message) || gameresult.category !== 'fish') {
      return new FishModelBuilder({ msg: { isSkipped: true } });
    }

    try {
        // init builder from lib
        UserService.config = config;
        const fishModelBuilder = new FishLib();
        const validFishResult = fishModelBuilder.build(message);
        return new FishModelBuilder({
            rawMsg,
            msg               : validFishResult,
            transformVersion  : '1.0',
          });
    } catch(err) {
        logger.logError('FishModelBuilder.build has error: %s - rawMsg: %j', err.message, rawMsg);
        logger.logDebug('error: %s - rawMsg: %j', err, rawMsg);
        telegram.sendMessage(config.TELEGRAM_USER_ID, `FishModelBuilder.build has error: ${err.message} - rawMsg: ${JSON.stringify(rawMsg)}`);
        const fishResult = new FishModelBuilder({});
        fishResult.setValid(false);
        return fishResult;
    }
  }
}


module.exports = FishModelBuilder;