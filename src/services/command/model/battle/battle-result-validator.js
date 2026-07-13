const BattleResult6995Validator = require('./validate/6996/battle-6996-raw-msg-validate');
class BattleResultValidator {
    static validate(battleResult) {
        const battleResultModel = battleResult.msg;
        const battleRawMessage = battleResult.rawMsg;

        if (!this.commonBattleValidate(battleResultModel)) {
            return false;
        }
        switch (battleResultModel.serviceId) {
            case '6996':
                BattleResult6995Validator.validate(battleRawMessage);
                break;
        
            default:
                break;
        }
        return true;
    }

    static commonBattleValidate(battleResult) {
        if (!battleResult.serviceId) {
            return false;
        }
        
        return true;
    }
}

module.exports = BattleResultValidator;