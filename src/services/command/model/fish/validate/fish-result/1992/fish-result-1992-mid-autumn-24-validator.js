const TITLE_ERROR = '[ERROR-LOG] 1992 Event trung thu thỏ ngọc 2024 message raw:';
class FishRawMessage1992EventMidAutumn24Validator {
    static validate(rawMessage) {
        try {
            if (rawMessage.evInf && rawMessage.evInf.evId === '1992-jade-rabbit-24' && rawMessage.lTp == 'Normal') {
                this.checkValidateMultipleFromEvent(rawMessage);
            }
            return true;   
        } catch (error) {
            console.log(error);
            return false;   
        }
    }

    static checkValidateMultipleFromEvent(rawMessage) {
        (rawMessage.conts || []).forEach((cont) => {
            const calculateWin =  cont.payout * cont.bAmt
            if ((cont.wAmt > 0 && calculateWin!= cont.wAmt) && !cont.jRabbitMul) {
                throw new Error(`${TITLE_ERROR} [cont.payout * cont.bAmt != cont.wAmt] and miss jRabbitMul in log: \n ${JSON.stringify(rawMessage)}`);
            }
        })
    }
}
module.exports = FishRawMessage1992EventMidAutumn24Validator;