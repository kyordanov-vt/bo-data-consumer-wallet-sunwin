const TITLE_ERROR ='CARD-RESULT';
const { minusNumberWithDecimal, addNumberWithDecimal } = require('../../../../../lib/utils');
const Card7978ResultValidator = require('./card-result-7978-validator');
class CardResultValidator {
    static validate(cardResult) {
        const cardResultModel = cardResult.msg;
        const serviceId = cardResultModel.serviceId;
        switch (serviceId) {
            case '7978':
                return Card7978ResultValidator.validate(cardResultModel);
            default:
                break;
        }
        this.checkValidFieldCommon(cardResultModel);
        this.checkLogicBetWinWithModel(cardResultModel);
        return true;
    }

    static checkValidFieldCommon(cardResultModel) {
        const { userId, userBrand, serviceId, totalWin, totalJpWinAmount } = cardResultModel;
        if (!serviceId) {
            throw new Error(`${TITLE_ERROR} missing serviceId in log: \n ${JSON.stringify(cardResultModel)}`);
        }
        
        if (!userId) {
            throw new Error(`${TITLE_ERROR} missing userId in log: \n ${JSON.stringify(cardResultModel)}`);
        }

        if (!userBrand) {
            throw new Error(`${TITLE_ERROR} missing userBrand in log: \n ${JSON.stringify(cardResultModel)}`);
        }

        if (totalWin < 0) {
            throw new Error(`${TITLE_ERROR} totalWin invalid, totalWin < 0 in log: \n ${JSON.stringify(cardResultModel)}`);
        }

        if (totalJpWinAmount < 0) {
            throw new Error(`${TITLE_ERROR} totalJpWinAmount invalid, totalJpWinAmount < 0 in log: \n ${JSON.stringify(cardResultModel)}`);
        }

    }

    static checkLogicBetWinWithModel(cardResultModel) {
        let totalBetInBetInfo = 0;
        let totalWinInBetInfo = 0;
        let totalBackInBetInfo = 0;

        let totalCrossBetInBetInfo = 0;
        let totalCrossWinInBetInfo = 0;
        
        let totalDealerBetInBetInfo = 0;
        let totalDealerWinInBetInfo = 0;

        const { winloss, betInfo, crossBetInfo, dealerInfo, totalJpWinAmount } = cardResultModel;
        if (betInfo) {
            totalBetInBetInfo = betInfo.betGates.reduce((amount, betInfo) => {
                amount = addNumberWithDecimal(amount, betInfo.betAmount);
                return amount;
            }, 0);

            totalBackInBetInfo= betInfo.betGates.reduce((amount, betInfo) => {
                amount = addNumberWithDecimal(amount, betInfo.refundAmount);
                return amount;
            }, 0)

            totalWinInBetInfo= betInfo.betGates.reduce((amount, betInfo) => {
                amount = addNumberWithDecimal(amount, betInfo.winAmount);
                return amount;
            }, 0)
        }

        if(crossBetInfo) {
            totalCrossBetInBetInfo = crossBetInfo.betGates.reduce((amount, betInfo) => {
                amount = addNumberWithDecimal(amount, betInfo.betAmount);
                return amount;
            }, 0);

            totalCrossWinInBetInfo = crossBetInfo.betGates.reduce((amount, betInfo) => {
                amount = addNumberWithDecimal(amount, betInfo.winAmount);
                return amount;
            }, 0)
        }

        if(dealerInfo) {
            totalDealerBetInBetInfo = dealerInfo.betGates.reduce((amount, betInfo) => {
                amount = addNumberWithDecimal(amount, betInfo.betAmount);
                return amount;
            }, 0);

            totalDealerWinInBetInfo = dealerInfo.betGates.reduce((amount, betInfo) => {
                amount = addNumberWithDecimal(amount, betInfo.winAmount);
                return amount;
            }, 0)
        }
        
        const totalBetFromDetails = addNumberWithDecimal(totalBetInBetInfo, addNumberWithDecimal(totalCrossBetInBetInfo, totalDealerBetInBetInfo));
        const totalWinFromDetails =  addNumberWithDecimal(addNumberWithDecimal(totalWinInBetInfo, totalCrossWinInBetInfo), addNumberWithDecimal(totalDealerWinInBetInfo, totalJpWinAmount || 0))
        const totalWinlossFromDetails = minusNumberWithDecimal(addNumberWithDecimal(totalWinFromDetails, totalBackInBetInfo), totalBetFromDetails);
        if (winloss != totalWinlossFromDetails) {
            throw new Error(`${TITLE_ERROR} Missing logic winloss, diff  winloss and  betInfos.winloss  in log: \n ${JSON.stringify(cardResultModel)}`);
        }
    }

};

module.exports = CardResultValidator;