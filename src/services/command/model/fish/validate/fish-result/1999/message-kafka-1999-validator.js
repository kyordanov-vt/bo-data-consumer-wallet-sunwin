const TITLE_ERROR = '[ERROR-LOG] 1999:';
const STATUS_GAME = ['WIN', 'LOSE'];
const { CONTRACT_MESSAGE_NORMAL,  CONTRACT_MESSAGE_JP_GOD_MONEY } = require('./contractMessage')
class FishRawMessage1992EventMidAutumn23Validator {
    static validate(rawMessage) {
        try {
            // common field
            // feature jackpot god of money ; god of wealth
            this.validateNormal(rawMessage);
            this.validateJackpotGodOfMoney(rawMessage);
            return true;   
        } catch (error) {
            console.log(error);
            return false;   
        }
    }
    static checkExitField(field, TITLE_VALIDATE = 'CHECK FIELD') {
        if (!field) {
            throw new Error(`${TITLE_ERROR} [${TITLE_VALIDATE}] The message is missing the uId ${Object.keys(field)} in log: \n ${JSON.stringify(rawMessage)}`);
        }
    }
    static compareTypeOfField(field, fieldExpect, TITLE_VALIDATE) {
        if (typeof field != typeof fieldExpect) {
            throw new Error(`${TITLE_ERROR} [${TITLE_VALIDATE}] The message is missing the uId ${Object.keys(field)} in log: \n ${JSON.stringify(rawMessage)}`);
        }
    }
    static validateNormal(rawMessage) {
        const TITLE_VALIDATE = 'validateNormal';
        if (typeof rawMessage.lTp  ===  CONTRACT_MESSAGE_NORMAL.lTp) {
            const arrayFieldCheckExitInfo = [
                { fieldInfo: { 'rawMessage.uId': rawMessage.uId }, standardField: CONTRACT_MESSAGE_NORMAL.uId, titleValidate: TITLE_VALIDATE  },
                { fieldInfo: { 'rawMessage.gKd': rawMessage.gKd }, standardField: CONTRACT_MESSAGE_NORMAL.gKd,  titleValidate: TITLE_VALIDATE  },
                { fieldInfo: { 'rawMessage.psId': rawMessage.psId }, standardField: CONTRACT_MESSAGE_NORMAL.psId, titleValidate: TITLE_VALIDATE  },
                { fieldInfo: { 'rawMessage.ver': rawMessage.ver }, standardField: CONTRACT_MESSAGE_NORMAL.ver, titleValidate: TITLE_VALIDATE  },
            ];
            arrayFieldCheckExitInfo.forEach(field=>{
                this.compareTypeOfField(field.fieldInfo, fieldInfo.standardField, fieldInfo.titleValidate);
            });
        }

    }

    static validateJackpotGodOfMoney(rawMessage) {
        this.validateNormal(rawMessage);
        const conts = rawMessage && rawMessage.conts;
        if (conts) {
            conts.forEach(contInfo=>{
                if (contInfo.fKd == '79') {
                    const arrayFieldCheckExitInfo = [
                        { fieldInfo: { 'contInfo.wAmt': contInfo.wAmt }, standardField: CONTRACT_MESSAGE_JP_GOD_MONEY.conts[0].wAmt },
                        { fieldInfo: { 'contInfo.lv': contInfo.lv }, standardField: CONTRACT_MESSAGE_JP_GOD_MONEY.conts[0].lv },
                        { fieldInfo: { 'contInfo.items': contInfo.items }, standardField: CONTRACT_MESSAGE_JP_GOD_MONEY.conts[0].items },
                    ];
                    arrayFieldCheckExitInfo.forEach(field=>{
                        if (fieldInfo.standardField) {
                            this.compareTypeOfField(field.fieldInfo, fieldInfo.standardField, fieldInfo.titleValidate);
                        }
                    });
                    // if (contInfo.wAmt > 0) {
                    //     throw new Error(`${TITLE_ERROR} [validateJackpotGodOfMoney] wrong logic wAmt > 0, its must to zeros because payout = 0 in log: \n ${JSON.stringify(rawMessage)}`);
                    // }
                    // if (!contInfo.items || (contInfo.items && !contInfo.items.length) || (contInfo.items && !Array.isArray(contInfo.items))) {
                    //     throw new Error(`${TITLE_ERROR} [validateJackpotGodOfMoney] wrong cont.items is invalid in log: \n ${JSON.stringify(rawMessage)}`);
                    // }
                    contInfo.items.forEach(itemInfo=> {
                        const arrayFieldCheckExitInfoForItems = [
                            { fieldInfo: { 'contInfo.items.id': itemInfo.id }, standardField: CONTRACT_MESSAGE_JP_GOD_MONEY.conts[0].items[0].id },
                            { fieldInfo: { 'contInfo.items.amount': itemInfo.amount }, standardField: CONTRACT_MESSAGE_JP_GOD_MONEY.conts[0].items[0].amount },
                            { fieldInfo: { 'contInfo.items.type': itemInfo.type }, standardField: CONTRACT_MESSAGE_JP_GOD_MONEY.conts[0].items[0].type },
                        ];
                        arrayFieldCheckExitInfoForItems.forEach(field=>{
                            if (fieldInfo.standardField) {
                                this.compareTypeOfField(field.fieldInfo, fieldInfo.standardField, fieldInfo.titleValidate);
                            }
                        });
                    })
                }
            })
        }
    }
}
module.exports = FishRawMessage1992EventMidAutumn23Validator;