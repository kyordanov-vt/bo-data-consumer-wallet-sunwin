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
    if (isNotV1Log && isNotV2Log) {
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

        //1977 event
        if (!_.isEmpty(modelLibResult.fish1977ExtraModel)) {
          modelResult.fish1977ExtraModel = Object.assign({}, modelLibResult.fish1977ExtraModel, {
            eventHistory: transformEvent(modelLibResult.fish1977ExtraModel['eventHistory'],rawMsg),
          });
        }

        //1979 event
        if (!_.isEmpty(modelLibResult.fish1979ExtraModel)) {
          modelResult.fish1979ExtraModel = Object.assign({}, modelLibResult.fish1979ExtraModel, {
            eventHistory: transformEvent(modelLibResult.fish1979ExtraModel['eventHistory'],rawMsg),
          });
        }

        //1980 event
        if (!_.isEmpty(modelLibResult.fish1980ExtraModel)) {
          modelResult.fish1980ExtraModel = Object.assign({}, modelLibResult.fish1980ExtraModel, {
            eventHistory: transformEvent(modelLibResult.fish1980ExtraModel['eventHistory'],rawMsg),
          });
        }

        //1981 event
        if (!_.isEmpty(modelLibResult.fish1981ExtraModel)) {
          modelResult.fish1981ExtraModel = Object.assign({}, modelLibResult.fish1981ExtraModel, {
            eventHistory: transformEvent(modelLibResult.fish1981ExtraModel['eventHistory'],rawMsg),
          });
        }
        //1987 event
        if (!_.isEmpty(modelLibResult.fish1987ExtraModel)) {
          modelResult.fish1987ExtraModel = Object.assign({}, modelLibResult.fish1987ExtraModel, {
            fishEventHistory: transformEvent(modelLibResult.fish1987ExtraModel['fishEventHistory'],rawMsg),
          });
        }
        
        //1990 event
        if (!_.isEmpty(modelLibResult.fish1990ExtraModel)) {
          modelResult.fish1990ExtraModel = Object.assign({}, modelLibResult.fish1990ExtraModel, {
            eventLanNgu: transformEvent(modelLibResult.fish1990ExtraModel['eventLanNgu'],rawMsg),
            eventSeaGame32: transformEvent(modelLibResult.fish1990ExtraModel['eventSeaGame32'],rawMsg),
            eventXmas2023: transformEvent(modelLibResult.fish1990ExtraModel['eventXmas2023'],rawMsg),
            eventNewYear2024: transformEvent(modelLibResult.fish1990ExtraModel['eventNewYear2024'],rawMsg),
            eventWorldCup: transformEvent(modelLibResult.fish1990ExtraModel['eventWorldCup'],rawMsg),
            eventHistory: transformEvent(modelLibResult.fish1990ExtraModel['eventHistory'],rawMsg),
          });
        }

        //1992 event
        if (!_.isEmpty(modelLibResult.fish1992ExtraModel)) {
          modelResult.fish1992ExtraModel = Object.assign({}, modelLibResult.fish1992ExtraModel, {
            eventMidAutumn23: transformEvent(modelLibResult.fish1992ExtraModel['eventMidAutumn23'],rawMsg),
            eventBingoXmas23: transformEvent(modelLibResult.fish1992ExtraModel['eventBingoXmas23'],rawMsg),
            eventNewYearCayKimTien: transformEvent(modelLibResult.fish1992ExtraModel['eventNewYearCayKimTien'],rawMsg),
            eventMidAutumn24: transformEvent(modelLibResult.fish1992ExtraModel['eventMidAutumn24'],rawMsg),
            eventHistory: transformEvent(modelLibResult.fish1992ExtraModel['eventHistory'],rawMsg),
          });
        }

        //1993 event
        if (!_.isEmpty(modelLibResult.fish1993ExtraModel)) {
          modelResult.fish1993ExtraModel = Object.assign({}, modelLibResult.fish1993ExtraModel, {
            grandFestive22: transformEvent(modelLibResult.fish1993ExtraModel['grandFestive22'],rawMsg),
            fish1993NY24HoaDoLong: transformEvent(modelLibResult.fish1993ExtraModel['fish1993NY24HoaDoLong'],rawMsg),
            fish1993Euro24: transformEvent(modelLibResult.fish1993ExtraModel['fish1993Euro24'],rawMsg),
            fish1993MidAutumn24: transformEvent(modelLibResult.fish1993ExtraModel['fish1993MidAutumn24'],rawMsg),
            fish1993Xmas24: transformEvent(modelLibResult.fish1993ExtraModel['fish1993Xmas24'],rawMsg),
            fish1993NewYearNguQua: transformEvent(modelLibResult.fish1993ExtraModel['fish1993NewYearNguQua'],rawMsg),
          });
        }

        //1998 event
        if (!_.isEmpty(modelLibResult.fish1998ExtraModel)) {
          modelResult.fish1998ExtraModel = Object.assign({}, modelLibResult.fish1998ExtraModel, {
            eventEuro2024: transformEvent(modelLibResult.fish1998ExtraModel['fish1998Euro24EventHistory'],rawMsg),
            eventMidAutumn24: transformEvent(modelLibResult.fish1998ExtraModel['fish1998MidAutumn24EventHistory'],rawMsg),
            eventHistory: transformEvent(modelLibResult.fish1998ExtraModel['eventHistory'],rawMsg),
          });
        }
        //1999 event
        if (!_.isEmpty(modelLibResult.fish1999ExtraModel)) {
          modelResult.fish1999ExtraModel = Object.assign({}, modelLibResult.fish1999ExtraModel, {
            eventNewYear2024: transformEvent(modelLibResult.fish1999ExtraModel['eventNewYear2024'],rawMsg),
            eventEuro2024: transformEvent(modelLibResult.fish1999ExtraModel['eventEuro2024'],rawMsg),
            eventMidAutumn2024: transformEvent(modelLibResult.fish1999ExtraModel['eventMidAutumn2024'],rawMsg),
            eventXmas2024: transformEvent(modelLibResult.fish1999ExtraModel['eventXmas2024'],rawMsg),
            eventNYOngTao: transformEvent(modelLibResult.fish1999ExtraModel['eventNYOngTao'],rawMsg),
            eventHistory: transformEvent(modelLibResult.fish1999ExtraModel['eventHistory'],rawMsg),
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
