const TITLE_ERROR = 'message1996Validator: ';
const { minusNumberWithDecimal, addNumberWithDecimal, multiplyNumberWithDecimal } = require('../../../../../../../lib/utils');

let FISH_IDS_VERSION_1 = [];
// fish version 1
for (let i =1; i<= 18; i++) {
    FISH_IDS_VERSION_1.push(i.toString());
};
const ITEM_STATUS = ['WIN', 'LOSE'];

// new fish version 2 and big event
const NEW_FISH_ID_VERSION_2 = [
    '47',
    '27',
    '43',
    '54',
    '51',
    '32'
];
const FISH_IDS_CURRENT = [...FISH_IDS_VERSION_1, ...NEW_FISH_ID_VERSION_2];

const FISH_LOG_TYPE = {
    NORMAL: 'Normal',
    DRILL_THANG_BOM: 'ThangBomLaser',
    DRILL_THANG_BOM_EXPIRE: 'ThangBomLaser',
    MINI_BOSS_PHU_ONG_TRE: 'BambooEndSession',
};

class message1996RawMessageValidator {
    static validate(message) {
        this.checkExitFishIdField(message);
        // this.checkExitMCML(message); tạm con này chưa có nên BE chưa log -> skip
        const  lTp = message.lTp;
        switch (lTp) {
            case FISH_LOG_TYPE.NORMAL:
                this.checkExitFishIdField(message);
                this.checkExitNormalFishWithMul(message);
                // check logic win
                break;
            case FISH_LOG_TYPE.DRILL_THANG_BOM:
                break;
            case FISH_LOG_TYPE.MINI_BOSS_PHU_ONG_TRE: {
                this.checkValidPhuOngTreEndSession(message);
                break;
            }
            
            default:
                break;
        }

        return true;
    }
    static checkExitMCML(message) {
        if (!message.curIf) {
            throw new Error(`${TITLE_ERROR} exit curIf in log: \n ${JSON.stringify(message)}`);
        }
        if (message.curIf && !message.curIf.cur) {
            throw new Error(`${TITLE_ERROR} exit currency in log: \n ${JSON.stringify(message)}`);
        }
        if (message.curIf && !message.curIf.lang) {
            throw new Error(`${TITLE_ERROR} exit language in log: \n ${JSON.stringify(message)}`);
        }
    }
    static checkExitFishIdField(message) {
        (message.conts || []).forEach((cont)=> {
            /**
             * Kiểm tra refishId
             * Chỉ chấp nhận những id cá và event đã, đang có
            */
            if (cont.fKd && !FISH_IDS_CURRENT.includes(cont.fKd.toString())) {
                throw new Error(`${TITLE_ERROR} new refFishId in log: \n ${JSON.stringify(message)}`);
            }
        })
        if (message.cont) {
            if (message.cont.fKd && !FISH_IDS_CURRENT.includes(message.cont.fKd.toString())) {
                throw new Error(`${TITLE_ERROR} new refFishId in log: \n ${JSON.stringify(message)}`);
            }
        }
    }
    static checkLogicWinItemFishWithMul(message) {
        (message.conts || []).forEach((cont)=> {
            if (cont.mulg) {
                const calWinAmount = multiplyNumberWithDecimal(multiplyNumberWithDecimal(cont.mulg, cont.payout), cont.bAmt);
                if (calWinAmount != cont.wAmt) {
                    throw new Error(`${TITLE_ERROR} log Normal [cont.wAmt not true] in log: \n ${JSON.stringify(message)}`);
                }
            }
            if (cont.items) {
                (cont.items || []).forEach((item)=>{
                    const calItemWinAmount = multiplyNumberWithDecimal(item.mulg, cont.bAmt);
                    if (calItemWinAmount != item.wAmt) {
                        throw new Error(`${TITLE_ERROR} log Normal logic winAmount [cont.wAmt.items[...,{${JSON.stringify(item)}}] not true] in log: \n ${JSON.stringify(message)}`);
                    }
                });
            }
        })
       
    }
    static checkExitNormalFishWithMul(message) {
        (message.conts || []).forEach((cont)=> {
            if (cont.mulg) {
                const calWinAmount = multiplyNumberWithDecimal(multiplyNumberWithDecimal(cont.mulg, cont.payout), cont.bAmt);
                if (calWinAmount != cont.wAmt) {
                    throw new Error(`${TITLE_ERROR} log Normal [cont.wAmt not true] in log: \n ${JSON.stringify(message)}`);
                }
            }
        })
       
    }


    static checkValidPhuOngTreEndSession(message) {
          // check exit field
          if (!message.cont) {
            throw new Error(`${TITLE_ERROR} exit cont in log: \n ${JSON.stringify(message)}`);
        }
        if (!message.cont.items) {
            throw new Error(`${TITLE_ERROR} exit items in log: \n ${JSON.stringify(message)}`);
        }
        if (!message.cont.mulg) {
            throw new Error(`${TITLE_ERROR} exit mulg in log: \n ${JSON.stringify(message)}`);
        }
        if (!message.cont.wAmt) {
            throw new Error(`${TITLE_ERROR} exit wAmt in log: \n ${JSON.stringify(message)}`);
        }
        if (!message.cont.tiUtc) {
            throw new Error(`${TITLE_ERROR} exit tiUtc in log: \n ${JSON.stringify(message)}`);
        }
        if (!message.cont.fKd) {
            throw new Error(`${TITLE_ERROR} exit fKd in log: \n ${JSON.stringify(message)}`);
        }
        // muglDetails
        if (!message.cont.muglDetails) {
            throw new Error(`${TITLE_ERROR} exit muglDetails in log: \n ${JSON.stringify(message)}`);
        }
        if (!message.cont.muglDetails.multiple) {
            throw new Error(`${TITLE_ERROR} exit multiple in log: \n ${JSON.stringify(message)}`);
        }
        if (!message.cont.muglDetails.addition) {
            throw new Error(`${TITLE_ERROR} exit addition in log: \n ${JSON.stringify(message)}`);
        }
        // check logic win
        // muglDetails.multiple + muglDetails.addition <= 8
        if(message.cont.muglDetails.multiple.length + message.cont.muglDetails.addition.length > 8) {
            throw new Error(`${TITLE_ERROR} logic winAmount [muglDetails.multiple + muglDetails.addition <= 8] in log: \n ${JSON.stringify(message)}`);
        }
        // check logic winAmount
        // wAmt = mulg * mulRe
        if (message.cont.mulg * message.cont.bAmt != message.cont.wAmt) {
            throw new Error(`${TITLE_ERROR} logic winAmount [wAmt != mulg * mulRe] in log: \n ${JSON.stringify(message)}`);
        }
    }
    static checkIsNumberArray(array) {
        return array.every(item => typeof item === 'number');
    }
    static checkWinBetByFireStormItem(isNumberValue, message) {
        if(!isNumberValue) {
            throw new Error(`${TITLE_ERROR} FireStormItem [value not number] in log: \n ${JSON.stringify(message)}`);
        }
    }
    static checkStatusByFireStormItem(ITEM_STATUS, item, message) {
        if (!ITEM_STATUS.includes(item.status)) {
            throw new Error(`${TITLE_ERROR} FireStormItem [item.status not in ${ITEM_STATUS}] in log: \n ${JSON.stringify(message)}`);
        }
        if (item.wAmt == 0 && item.status === 'WIN') {
            throw new Error(`${TITLE_ERROR} FireStormItem [item.winAmt = 0 cant mapping status WIN] in log: \n ${JSON.stringify(message)}`);
        }
    }
    static checkLogicFireStormBullet(message) {
        (message.conts|| []).forEach(item=>{
            const isNumberValue = this.checkIsNumberArray([item.wAmt, item.bAmt]);
            this.checkWinBetByFireStormItem(isNumberValue, message);
            this.checkStatusByFireStormItem(ITEM_STATUS, item, message);
        });
    }
    static checkLogicFireStorm(message) {
        if (message.lTp === FISH_SESSION_TYPE.FIRE_STORM) {
            this.checkLogicFireStormBullet(message);
        } 
    }

}
module.exports = message1996RawMessageValidator;
