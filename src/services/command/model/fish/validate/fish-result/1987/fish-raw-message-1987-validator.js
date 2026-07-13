const TITLE_ERROR = 'message1987Validator: ';

let FISH_IDS_VERSION_1 = [];
// fish version 1
for (let i =1; i<= 20; i++) {
    FISH_IDS_VERSION_1.push(i.toString());
};
const ITEM_STATUS = ['WIN', 'LOSE'];

// new fish version 2 and big event
const NEW_FISH_ID_VERSION_2 = [
    '27',
    '43',
    '51',
    '52',
    '53',
    '54',
    '66'
];
const FISH_IDS_CURRENT = [...FISH_IDS_VERSION_1, ...NEW_FISH_ID_VERSION_2];

const FISH_LOG_TYPE = {
    NORMAL: 'Normal',
};

const FISH_1987_HOA_DO_LONG_MON_25_EVENT_ID = 'fish-1987-new-year-25'; 
class Message1987RawMessageValidator {
    static validate(message) {
        this.checkExitFishIdField(message);
        // this.checkExitMCML(message); tạm con này chưa có nên BE chưa log -> skip
        const  lTp = message.lTp;
        switch (lTp) {
            case FISH_LOG_TYPE.NORMAL:
                this.checkExitFishIdField(message);
                this.checkEventHoaDoLongMon(message);
                // check logic win
                break;
            
            default:
                break;
        }

        return true;
    }
    static checkEventHoaDoLongMon(message) {
        (message.conts || []).forEach((cont)=> {
            if (cont.evInf && cont.evInf.evId === FISH_1987_HOA_DO_LONG_MON_25_EVENT_ID) {
                if (!cont.evInf.mulg) {
                    throw new Error(`${TITLE_ERROR} exit evInf.mulg in log: \n ${JSON.stringify(cont)}`);
                }
                if (!cont.evInf.collectionsPics) {
                    throw new Error(`${TITLE_ERROR} exit evInf.collectionsPics in log: \n ${JSON.stringify(cont)}`);
                }
                if (!cont.evInf.pieceCount) {
                    throw new Error(`${TITLE_ERROR} exit evInf.pieceCount in log: \n ${JSON.stringify(cont)}`);
                }
                if (!cont.evInf.fKdpiece) {
                    throw new Error(`${TITLE_ERROR} exit evInf.fKdpiece in log: \n ${JSON.stringify(cont)}`);
                }
            }
        })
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

}
module.exports = Message1987RawMessageValidator;
