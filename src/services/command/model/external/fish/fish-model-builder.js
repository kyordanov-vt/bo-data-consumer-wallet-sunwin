const config = require('../../../../../config');
const _ = require('lodash');
const logger = require('../../../../../lib/logger');
const telegram = require('../../../../../lib/telegram');
const { FishModelBuilderImpl } = require('../../../../../../fish-model-lib/fish-model-builder');

const fishModelBuilder = new FishModelBuilderImpl();
class FishModelBuilder {
  constructor(data) {
    Object.assign(this, data);
    this._isValid = true;
  }
  static async build(gameresult, rawMsg) {
    const message = {
      message: gameresult,
    }; // format v2

    //ignore category is not fish
    if (_.isEmpty(message) || gameresult.category !== 'fish') {
      return new FishModelBuilder({ msg: { isSkipped: true } });
    }

    try {
      // init builder from lib
      const modelLibResult = await fishModelBuilder.build(message);
      const modelResult = {};
      // fish result
      if (!_.isEmpty(modelLibResult)) {
        modelResult.fishResult = (modelLibResult.fishResult || []).map((model) => {
          return new FishModelBuilder({
            rawMsg,
            msg: model,
            transformVersion: '1.0',
          });
        });

        //1990 event
        if (!_.isEmpty(modelLibResult.fish1990ExtraModel)) {
          modelResult.fish1990ExtraModel = Object.assign({}, modelLibResult.fish1990ExtraModel, {
            eventLanNgu: transformEvent(modelLibResult.fish1990ExtraModel['eventLanNgu'],rawMsg),
          });
        }
      }
      return modelResult;
    } catch (err) {
      logger.logError('FishModelBuilder.build has error: %s - rawMsg: %j', err.message, rawMsg);
      logger.logDebug('error: %s - rawMsg: %j', err, rawMsg);
      telegram.sendMessage(
        config.TELEGRAM_USER_ID,
        `FishModelBuilder.build has error: ${err.message} - rawMsg: ${JSON.stringify(rawMsg)}`
      );
      const fishResult = new FishModelBuilder({});
      fishResult.setValid(false);
      return fishResult;
    }
  }
}

function transformEvent(eventModel, rawMsg) {
  if (!_.isEmpty(eventModel)) {
    return eventModel.map((model) => {
      return new FishModelBuilder({
        rawMsg,
        msg: model,
        transformVersion: '1.0',
      });
    });
  }
}

module.exports = FishModelBuilder;
