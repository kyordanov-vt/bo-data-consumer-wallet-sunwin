const utils = require('../../../../lib/utils');
const _ = require('lodash');
const userService = require('../../../user-service');

const logger = require('../../../../lib/logger');
const telegram = require('../../../../lib/telegram');
const config = require('../../../../config');
const { transformsLanguageString } =  require('../../../../lib/utils');

const SLOT_ACTION = {
    NORMAL      : 'NormalGame',
    FREE        : 'FreeGame',
    RESPIN      : 'RespinGame',
    FREE_OPTION : 'FreeGameOption',
    BONUS       : 'BonusGame',
    GAMBLE      : 'GambleGame',
    LIGHTNING   : 'LightningGame',
    POWER_UP    : 'PowerUpGame',
};
const SLOT_MODE_MAPPING = {
    'NormalGame'      : 'normal',
    'FreeGame'        : 'free',
    'RespinGame'      : 'respin',
    'FreeGameOption'  : 'free_option',
    'BonusGame'       : 'bonus',
    'GambleGame'      : 'gamble',
    'LightningGame'   : 'lightning',
    'PowerUpGame'     : 'power_up',
};

const SLOT_MODE_MATRIX_FORMAT_FIELD_MAPPING = { // the format of result
    'NormalGame'      : ['normalGameTableFormat'],
    'FreeGame'        : ['freeGameTableFormat'],
    'BonusGame'       : ['bonusGameTableFormat'],
    'RespinGame'      : ['respinGameTableFormat'],
    'LightningGame'   : ['extraData', 'lightningMatrixFormat'],
    // 'GambleGame'   // not exists in this action
    // 'PowerUpGame'  // not exists in this action
};

class SlotResultModel {
    constructor(data) {
      Object.assign(this, data);
      this._isValid = true;
      this.msg.isSkipped = this.ignoreSlotResult();
      this.msg.isWinEvent = this.isWinSlotEvent();
    }

    static async build(gameresult, rawMsg) {
        try {
          gameresult = gameresult || {};
          gameresult.logInfo = gameresult.logInfo || {};
          gameresult.logInfo.result = gameresult.logInfo.result || {};
          gameresult.logInfo.result.extraData = gameresult.logInfo.result.extraData || {};
  
          await userService.populateBasicUser(gameresult);
  
          let betId = gameresult.logInfo.result.betId;
          const extraBet = betId && betId.slice(betId.length - 1, betId.length);
          let baseBet = betId && `${betId.slice(0, 1)}0`;
          const walletOption = _.get(gameresult, 'logInfo.result.wo', 0);
          const totalBetAmount = gameresult.logInfo.result.betAmt;
          const totalWinAmount = gameresult.logInfo.result.totalWinAmount;
          const totalWinloss = utils.minusNumberWithDecimal(totalWinAmount, totalBetAmount);
          const multiplier = gameresult.logInfo.result.multiplier || 0;

          const quest =  gameresult.logInfo.result.quest || {};

          let sessionStatus = 'unknown';
          sessionStatus = totalWinloss > 0 ? 'win'  : sessionStatus;
          sessionStatus = totalWinloss < 0 ? 'lose' : sessionStatus;
          sessionStatus = totalWinloss === 0 ? 'draw' : sessionStatus;
          sessionStatus = !gameresult.logInfo.result.isFinish ? 'running' : sessionStatus;
          let totalJpWinAmount = 0;
          let totalJpWinIds = [];
          let totalJpBonusAmount = 0;
  
          let latestWinJackpotInfo = null;
          const paylines = gameresult.logInfo.result.latestPaylines;

          const jpInfoArr = gameresult.logInfo.result.jpInfoAmt ? gameresult.logInfo.result.jpInfoAmt.split(',') : [];
          const jpInfoAmt = jpInfoArr.map((item) => {
            const arr = item.split(";");
            return {
                jpId: arr[0] || '',
                amount: parseFloat(arr[1]) || 0
            }
          });

          const {
            amtA = 0,
            amtA1 = 0,
            amtA2 = 0,
          } = gameresult.logInfo.result.extraData;
          const scatterAmount = {
            amtA,
            amtA1,
            amtA2,
          };

          /* jackpot */
          const jackpotInfo = [];
          if (!_.isEmpty(gameresult.logInfo.result.jackpotInfo)) {
              for (const jpInfo of gameresult.logInfo.result.jackpotInfo) {
                jackpotInfo.push({
                  jackpotId:jpInfo.jackpotId,
                  jackpotAmount: jpInfo.jackpotAmount,
                  eventExtraAmount: jpInfo.eventExtraAmount || 0,
                  eventExtraPercent: jpInfo.eventExtraPercent || 0,
                  winTime:jpInfo.winTime,
                  state:SLOT_MODE_MAPPING[jpInfo.state]
                })

                totalJpWinAmount = utils.addNumberWithDecimal(totalJpWinAmount, jpInfo.jackpotAmount);
                totalJpBonusAmount = utils.addNumberWithDecimal(totalJpBonusAmount, (jpInfo.eventExtraAmount || 0));
                totalJpWinIds.push(jpInfo.jackpotId);
              }
          }
  
          if (!_.isEmpty(gameresult.logInfo.result.latestJackpotInfo)) {
              let latestJackpotInfo = gameresult.logInfo.result.latestJackpotInfo;
              latestWinJackpotInfo = {
                jackpotId : latestJackpotInfo.jackpotId,
                jackpotAmount : latestJackpotInfo.jackpotAmount,
                winTime: latestJackpotInfo.winTime,
                initJPDefault: latestJackpotInfo.initJPDefault,
                eventName: latestJackpotInfo.eventName,
                userId: latestJackpotInfo.userId,
                level: latestJackpotInfo.level
              }
          }

          let isExternalRandom = false;
          if (!_.isEmpty(gameresult.logInfo.result.random)) {
            const random = gameresult.logInfo.result.random;
            if(random.internal === false) 
                isExternalRandom = !random.internal;
          }

  
          /* last win amount */
          let winAmount = gameresult.logInfo.result.lastWinAmount;
          if (SLOT_ACTION.NORMAL === gameresult.action) {
              winAmount = gameresult.logInfo.result.normalWinAmount;
          }
  
          let promotion = null;
  
          if (gameresult.logInfo.result.promotionCode) {
              promotion = {
              code : gameresult.logInfo.result.promotionCode,
              total : gameresult.logInfo.result.promotionTotal,
              remain : gameresult.logInfo.result.promotionRemain,
              betId : gameresult.logInfo.result.promotionBetId,
              }
          }

          const metaData = {
            prevPlaySessionId: gameresult.logInfo.result.prevPlaySessionId,
            gambleUserBet: gameresult.logInfo.result.gambleUserBet,
            lastestMegaSymbolFormat: gameresult.logInfo.result.extraData ? gameresult.logInfo.result.extraData.lastestMegaSymbolFormat : null,
            ...gameresult.logInfo.result.metaData
          };
          
          if (gameresult.internal === '9969') {
            metaData.czTalwAmt = gameresult.logInfo.result.czTalwAmt;
            metaData.blTalwAmt = gameresult.logInfo.result.blTalwAmt;
            metaData.btyList = gameresult.logInfo.result.btyList;
          }

          if (gameresult.internal === '9952') {
            metaData.slideWildMode = gameresult.logInfo.result.slideWildMode;
          }

          return new SlotResultModel({
            rawMsg,
            msg               : {
              result               : gameresult.logInfo.result,
              resultMeta           : _.omit(gameresult, 'logInfo'),
              serviceId            : gameresult.internal,
              sessionId            : gameresult.playSessionId,
              tableId              : gameresult.logInfo.result.tableId || '',
              sessionStatus        : sessionStatus,
              timestamp            : gameresult.timeUTC,
              mode                 : SLOT_MODE_MAPPING[gameresult.action] || 'unknown',
              matrixFormat         : utils.getValueField(gameresult.logInfo.result, SLOT_MODE_MATRIX_FORMAT_FIELD_MAPPING[gameresult.action]) || [],
              matrixName           : SlotResultModel.getMatrixName(gameresult),
              matrixResult         : SlotResultModel.getMatrixCode(gameresult),
              matrix               : SlotResultModel.getMatrixByUser(gameresult),
              winAmount,
              remainingFreeSpins   : gameresult.logInfo.result.freeGameRemain,
              remainingBonusSpins  : gameresult.logInfo.result.bonusGameRemain,
              remainingBonusPlays  : gameresult.logInfo.result.bonusGamePlayRemain || 0,
              userId               : gameresult.userId,
              userType             : gameresult.userType,
              userBrand            : gameresult.userBrand,
              displayName          : gameresult.displayName,
              avatar               : gameresult.avatar,
              betId,
              extraBet,
              baseBet,
              walletOption,
              totalBetAmount,
              totalWinAmount,
              totalWinloss,
              totalNormalWinAmount : gameresult.logInfo.result.normalWinAmount,
              totalFreeWinAmount   : gameresult.logInfo.result.freeGameWinAmount,
              totalBonusWinAmount  : gameresult.logInfo.result.bonusGameWinAmount,
              totalJpWinAmount,
              totalJpBonusAmount,
              totalJpWinIds,
              freeGameTotal        : gameresult.logInfo.result.freeGameTotal || 0,
              bonusGameTotal       : gameresult.logInfo.result.bonusGameTotal || 0,
              isFinished           : gameresult.logInfo.result.isFinish,
              extraData            : gameresult.logInfo.result.extraData,
              commandId            : gameresult.logInfo.result.commandId,
              betDenom             : gameresult.logInfo.result.betDenom,
              bettingLines         : SlotResultModel.getBettingLines(gameresult),
              multiplier,
              latestWinJackpotInfo,
              paylines,
              promotion,
              scatterAmount,
              jpInfoAmt,
              jackpotInfo,
              psRefId              : gameresult.logInfo.result.extraData.psRefId,
              level                : gameresult.logInfo.result.extraData.level,
              selectedOption       : gameresult.logInfo.result.selectedOption,
              metaData,
              winType              : gameresult.logInfo.result.winType,
              quest,
              groupType            : gameresult.logInfo.result.groupType || 0,
              env                  : gameresult.env || 'unknown',
              ssid                 : gameresult.ssid || 'unknown',
              currency             : gameresult.logInfo.result.currency || config.DEFAULT_CURRENCY_VND,
              lang                 : transformsLanguageString(gameresult.logInfo.result.lang || config.DEFAULT_LANGUAGE_VI),
              userLevel            : gameresult.level || 'unknown',
              isSkipped            : false,
              isWinEvent           : false,
              isExternalRandom,
              logVersion           : gameresult.logInfo.result.extraData.logVersion || 0,
            },
            transformVersion  : '1.0',
          });
        } catch (err) {
          logger.logError('SlotResultModel.build has error: %s - rawMsg: %j', err.message, rawMsg);
          logger.logDebug('error: %s - rawMsg: %j', err, rawMsg);
          telegram.sendMessage(config.TELEGRAM_USER_ID, `SlotResultModel.build has error: ${err.message} - rawMsg: ${JSON.stringify(rawMsg)}`);
          const slotResult = new SlotResultModel({});
          slotResult.setValid(false);
          return slotResult;
        }
    }

    // 
    static getMatrixName(gameresult) {
        let matrixNameResult = [];
      
        switch (gameresult.action) {
          case SLOT_ACTION.NORMAL: {
            matrixNameResult = gameresult.logInfo.result.normalMatrixName;
            break;
          }
          case SLOT_ACTION.FREE: {
            matrixNameResult = gameresult.logInfo.result.freeMatrixName;
            break;
          }
          case SLOT_ACTION.FREE_OPTION: {
            // not exists in this action
            break;
          }
          case SLOT_ACTION.BONUS: {
            matrixNameResult = gameresult.logInfo.result.bonusMatrixName || gameresult.logInfo.result.extraData.bonusMatrixName;
            break;
          }
          case SLOT_ACTION.LIGHTNING: {
            matrixNameResult = gameresult.logInfo.result.extraData.lightningMatrixName;
            break;
          }
          case SLOT_ACTION.GAMBLE: {
            matrixNameResult = [gameresult.logInfo.result.extraData.userSelected, gameresult.logInfo.result.extraData.sysSelected];
            break;
          }
          case SLOT_ACTION.RESPIN: {
            matrixNameResult = gameresult.logInfo.result.respinMatrixName;
            break;
          }
          case SLOT_ACTION.POWER_UP: {
            // not exists in this action
            break;
          }
        }
      
        return (matrixNameResult || []);
    }

    static getMatrixCode(gameresult) {
        let matrixCodeResult = [];
      
        switch (gameresult.action) {
          case SLOT_ACTION.NORMAL: {
            matrixCodeResult = gameresult.logInfo.result.normalMatrixCode;
            break;
          }
          case SLOT_ACTION.FREE: {
            matrixCodeResult = gameresult.logInfo.result.freeMatrixCode;
            break;
          }
          case SLOT_ACTION.FREE_OPTION: {
            matrixCodeResult = [gameresult.logInfo.result.selectedOption];
            break;
          }
          case SLOT_ACTION.BONUS: {
            matrixCodeResult = gameresult.logInfo.result.bonusMatrixCode || gameresult.logInfo.result.bonusMatrix;
            break;
          }
          case SLOT_ACTION.LIGHTNING: {
            matrixCodeResult = gameresult.logInfo.result.extraData.lightningMatrixCode;
            break;
          }
          case SLOT_ACTION.GAMBLE: {
            matrixCodeResult = [gameresult.logInfo.result.extraData.userSelected, gameresult.logInfo.result.extraData.sysSelected]
            break;
          }
          case SLOT_ACTION.RESPIN: {
            matrixCodeResult = gameresult.logInfo.result.respinMatrixCode;
            break;
          }
          case SLOT_ACTION.POWER_UP: {
            // not exists in this action
            break;
          }
        }
      
        return matrixCodeResult;
    }

    static getMatrixByUser(gameresult) {
        let matrixByUser = [];
      
        switch (gameresult.action) {
          case SLOT_ACTION.NORMAL: {
            break;
          }
          case SLOT_ACTION.FREE: {
            break;
          }
          case SLOT_ACTION.FREE_OPTION: {
            break;
          }
          case SLOT_ACTION.BONUS: {
            break;
          }
          case SLOT_ACTION.LIGHTNING: {
            break;
          }
          case SLOT_ACTION.GAMBLE: {
            matrixByUser = [gameresult.logInfo.result.extraData.userSelected, gameresult.logInfo.result.extraData.sysSelected];
            break;
          }
          case SLOT_ACTION.POWER_UP: {
            break;
          }
        }
      
        return (matrixByUser || []).filter(item => !_.isEmpty(item));
    }

    static getBettingLines(gameresult) {
        let bettingLines = gameresult.logInfo.result.bettingLines;
        bettingLines = (_.isString(bettingLines) && !_.isEmpty(bettingLines)) ? bettingLines.trim() : '';
      
        if (bettingLines.charAt(0) === '[' || bettingLines.charAt(0) === '{') {
          try {
            bettingLines = JSON.parse(bettingLines);
          } catch (err) {
            logger.logDebug('%s', err);
            logger.logError('_getBettingLines error, cannot parse bettingLines=%s', bettingLines);
          }
        }
      
        return bettingLines || [];
    }

  /**
  * Ignore if
  *  - nothing for now
  *
  * @param gameresult
  */
  ignoreSlotResult() {
    const userId = this.msg.userId;
    const userType = this.msg.userType;
    const isBot = (userId && userId.includes('botslot')) || (userType === 'bot');

    if (isBot) {
      if (this.isWinJackpot() || this.isWinSlotEvent()) {
        return false; // not ignore due to keep to show history.
      } else {
        return true;
      }
    } else {
      return false; // user history
    }
  }

  checkGambleMode() {
    return _.get(this, 'msg.mode', '') === SLOT_MODE_MAPPING.GambleGame && _.get(this, 'msg.level', '') > 0;
  }

  isWinSlotEvent() {
    // 9971
    return this.msg && this.msg.isFinished && this.msg.extraData && this.msg.extraData.subState === 21;
  }

  isHasPromotion() {
    return this.msg && !_.isEmpty(this.msg.promotion) && this.msg.sessionStatus != 'running';
  }

  isWinJackpot() {
    return this.msg && this.msg.totalJpWinAmount > 0;
  }

  setValid(isValid) {
    this._isValid = isValid;
  }

  isValid() {
    return this._isValid;
  }

  isSkipped() {
    return this.msg.isSkipped;
  }

  isFinished() {
    return this.msg.isFinished;
  }
}

module.exports = SlotResultModel