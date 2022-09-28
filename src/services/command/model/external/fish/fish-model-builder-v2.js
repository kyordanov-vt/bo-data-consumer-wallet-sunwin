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
    const CATEGORY_EVENT_1993_GRAND_FESTIVE_22 = 'ShootingBallWorldCupGrandFestive22';
    const CATEGORY_EVENT = [CATEGORY_EVENT_1993_GRAND_FESTIVE_22];
    //ignore category is not fish
    const isNotV1Log = _.isEmpty(message) || (gameresult.category !== 'fish' && !CATEGORY_EVENT.includes(gameresult.requestType));
    const isNotV2Log = _.isEmpty(message) || gameresult.cat !== 'fish';
    if (isNotV1Log && isNotV2Log  ) {
      return {};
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

        //1993 event
        if (!_.isEmpty(modelLibResult.fish1993ExtraModel)) {
          modelResult.fish1993ExtraModel = Object.assign({}, modelLibResult.fish1993ExtraModel, {
            grandFestive22: transformEvent(modelLibResult.fish1993ExtraModel['grandFestive22'],rawMsg),
          });
        }
      }
      return modelResult;
    } catch (err) {
      logger.logError('FishModelBuilderLib.build has error: %s - rawMsg: %j', err.message, rawMsg);
      logger.logDebug('error: %s - rawMsg: %j', err, rawMsg);
      telegram.sendMessage(
        config.TELEGRAM_USER_ID,
        `FishModelBuilderLib.build has error: ${err.message} - rawMsg: ${JSON.stringify(rawMsg)}`
      );
      const fishResult = new FishModelBuilder({});
      fishResult.setValid(false);
      return fishResult;
    }
  }

  setValid(isValid) {
    this._isValid = isValid;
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
