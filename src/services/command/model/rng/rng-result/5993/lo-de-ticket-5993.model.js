const _ = require("lodash");
const userService = require("../../../../../user-service");

const logger = require("../../../../../../lib/logger");
const telegram = require("../../../../../../lib/telegram");
const config = require("../../../../../../config");
const {
  minusNumberWithDecimal,
  addNumberWithDecimal,
  transformsLanguageString
} = require("../../../../../../lib/utils");

class LoDeTicket5993Model {
  constructor(data) {
    Object.assign(this, data);
  }

  static async build(gameresult, rawMsg) {
    const loDeTicketModels = [];
    try {
      gameresult = gameresult || {};
      gameresult.logInfo = gameresult.logInfo || {};
      gameresult.logInfo.payload = gameresult.logInfo.payload || {};
      gameresult.logInfo.result = gameresult.logInfo.result || {};
      gameresult.logInfo.result.history =
        gameresult.logInfo.result.history || {};
      let sessionResult = {};
      if (gameresult.logInfo.result.gameResultObj) {
        sessionResult = gameresult.logInfo.result.gameResultObj;
      }
      const serviceId = gameresult.internal;

      for (const playerLog of gameresult.logInfo.result.playerLogs) {
        const userId = playerLog.playerId;
        const userInfo = await userService.populateBasicUser({ userId });
        const totalBetAmount = playerLog.totalBet;
        const totalRefundAmount = playerLog.totalBack || 0;
        let totalWinAmount = playerLog.totalWin;

        const totalWinloss = minusNumberWithDecimal(
          addNumberWithDecimal(totalWinAmount, totalRefundAmount),
          totalBetAmount
        );
        let sessionStatus = "unknown";
        sessionStatus = totalWinloss > 0 ? "win" : sessionStatus;
        sessionStatus = totalWinloss < 0 ? "lose" : sessionStatus;
        sessionStatus = totalWinloss === 0 ? "draw" : sessionStatus;

        if (!_.isEmpty(playerLog.betInfos)) {
          for (const bi of playerLog.betInfos) {
            let extraData = {};
            if (bi.exDa) {
              extraData = bi.exDa;
            }

            const betNumberInfo = extraData.betNumbers || [];
            let index = 0;
            for (const numberInfo of betNumberInfo) {
                let betNumbers = [];
                await (async () => {
                    (numberInfo.numbers || []).forEach((numberBet) => {
                    const fistDigit = numberBet[numberBet.length - 1];
                    const secondDigit = numberBet[numberBet.length - 2];
                    const thirdDigit = numberBet[numberBet.length - 3];
                    const fourthDigit = numberBet[numberBet.length - 4];
                    const fifthDigit = numberBet[numberBet.length - 5];
                    const sixthDigit = numberBet[numberBet.length - 6];

                    const numberModelInfo = {
                        fullNumber: numberBet,
                        status: numberInfo.win,
                        numberResult: [],
                        fistDigit,
                        secondDigit,
                        thirdDigit,
                        fourthDigit,
                        fifthDigit,
                        sixthDigit
                    };
                    const numberResult = [];
                    (numberInfo.matchedNumbers || []).forEach((matchedNumber) => {
                        (matchedNumber.numbers || []).forEach(
                        (numberResultByMatched) => {
                            const numberBetForCompare = `${numberBet[numberBet.length - 2]}${numberBet[numberBet.length - 1]}`;
                            const numberResultByMatchedForCompare = `${numberResultByMatched[numberResultByMatched.length - 2]}${numberResultByMatched[numberResultByMatched.length - 1]}`;
                            if (
                                numberResultByMatchedForCompare ===
                                numberBetForCompare
                            ) {
                            const rank =
                                gameresult.logInfo.result.history.numbersResults.find(
                                (num) =>
                                    num.listOfNumbers.includes(
                                        numberResultByMatched
                                    )
                                ).rank;
                            numberResult.push({
                                rank: rank,
                                fullNumber: numberResultByMatched,
                                matchNumber: numberResultByMatched.slice(
                                    [numberResultByMatched.length - 2],
                                    [numberResultByMatched.length - 1]
                                ),
                                fistDigit,
                                secondDigit,
                                thirdDigit,
                                fourthDigit,
                                fifthDigit,
                                sixthDigit
                            });
                            }
                        }
                        );
                    });
                        numberModelInfo.numberResult = numberResult;
                        betNumbers.push(numberModelInfo);
                    });
                })();
                const oneTicketBet = {
                    index,
                    totalBet: numberInfo.totalBet,
                    moneyBet: numberInfo.moneyBet,
                    moneyWin: numberInfo.moneyWin,
                    numbers: numberInfo.numbers,
                    highLightNumbers: numberInfo.highLightNumbers,
                    time: numberInfo.time,
                    matchedNumbers: numberInfo.matchedNumbers,
                }
                const modelInfoByOneNumberInfo = new LoDeTicket5993Model(
                    {
                        rawMsg,
                        msg: {
                            userId,
                            gateId          : bi.gate,
                            groupId         : bi.groupId,
                            totalBetAmount  :  oneTicketBet.moneyBet,
                            totalWinAmount  : oneTicketBet.moneyWin,
                            totalWinLoss    : minusNumberWithDecimal( oneTicketBet.moneyWin,  oneTicketBet.moneyBet),
                            rate            : bi.rate,
                            userType        : (
                                playerLog.playerType ||
                                userInfo.userType ||
                                "USER"
                            ).toLowerCase(),
                            userBrand       : userInfo.userBrand,
                            serviceCategory : gameresult.service,
                            betNumber       : oneTicketBet,
                            betNumberCombine: betNumbers,
                            serviceId,
                            sessionId       : gameresult.playSessionId,
                            currency        : gameresult.currency || config.DEFAULT_CURRENCY_VND,
                            lang            : transformsLanguageString(gameresult.lang || gameresult.logInfo.result.lang || config.DEFAULT_LANGUAGE_VI),
                            gameNum         : gameresult.logInfo.result.gameNum,
                            tableId         : gameresult.logInfo.payload.tableId,
                            sessionStartTime: gameresult.logInfo.result.startTime,
                            sessionEndTime  : gameresult.logInfo.result.endTime,
                            betTime         : oneTicketBet.time,
                            sessionResult,
                            isSkipped       : LoDeTicket5993Model.ignoreRngResult({ userType: playerLog.playerType }),
                        },
                        transformVersion: "1.0",
                    }
                );
                index++;
                loDeTicketModels.push(modelInfoByOneNumberInfo);
            }
          }
        }
      }
      return loDeTicketModels;
    } catch (error) {
      logger.logError(
        "LoDeTicket5993Model.build has error: %s - rawMsg: %j",
        error.message,
        rawMsg
      );
      logger.logDebug("error: %s - rawMsg: %j", error, rawMsg);
      telegram.sendMessage(
        config.TELEGRAM_USER_ID,
        `LoDeTicket5993Model.build has error: ${
          error.message
        } - rawMsg: ${JSON.stringify(rawMsg)}`
      );
      return [];
    }
  }

  isSkipped() {
    return this.msg.isSkipped;
  }

  static ignoreRngResult(user) {
    const userType = user.userType ? user.userType.toLowerCase() : "";
    return userType === "bot";
  }
}

module.exports = LoDeTicket5993Model;