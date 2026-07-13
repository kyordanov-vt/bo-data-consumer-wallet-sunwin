const TITLE_ERROR = '[ERROR-LOG] 6996 message raw:';
const MAXIMUM_SIZE_STRING = 10;
class BattleRawMessage6996Validator {
    static validate(battleRawMessage) {
        if (!battleRawMessage.message.logInfo.result) {
            throw new Error(`${TITLE_ERROR} Missing logInfo.result in log: \n ${JSON.stringify(battleRawMessage)}`);
        }
        const currency = battleRawMessage.message.logInfo.result.currency;
        const lang = battleRawMessage.message.logInfo.result.lang;

        if (!currency) { 
            throw new Error(`${TITLE_ERROR} Missing currency in log: \n ${JSON.stringify(battleRawMessage)}`);
        }

        if (currency.length > MAXIMUM_SIZE_STRING) { 
            throw new Error(`${TITLE_ERROR} Currency can have large length in log: \n ${JSON.stringify(battleRawMessage)}`);
        }
        if (currency.toUpperCase() != currency) { 
            throw new Error(`${TITLE_ERROR} value 'currency' is not UpperCase in log: \n ${JSON.stringify(battleRawMessage)}`);
        }

        if (!lang) { 
            throw new Error(`${TITLE_ERROR} Missing lang in log: \n ${JSON.stringify(battleRawMessage)}`);
        }

        if (lang.length > MAXIMUM_SIZE_STRING) { 
            throw new Error(`${TITLE_ERROR} Lang can have large length in log: \n ${JSON.stringify(battleRawMessage)}`);
        }

        // if (lang.toLowerCase() != lang) { 
        //     throw new Error(`${TITLE_ERROR} value 'Lang' is not lowerCase in log: \n ${JSON.stringify(battleRawMessage)}`);
        // }
        return true;
    }
}

module.exports = BattleRawMessage6996Validator
