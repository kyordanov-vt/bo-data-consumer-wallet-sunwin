const FishRawMessage1984Validator = require("./1984/fish-raw-message-1984-validator");
const FishResult1987Validator = require("./1987/fish-raw-message-1987-validator");
const FishResult1988Validator = require("./1988/fish-result-1988-validator");
const FishResult1990Validator = require("./1990/fish-result-1990-validator");
const FishResult1992Validator = require("./1992/fish-result-1992-validator");
const FishResult1993Validator = require("./1993/fish-result-1993-validator");
const FishResult1996Validator = require("./1996/fish-result-1996-validator");
const FishResult1997Validator = require("./1997/fish-result-1997-validator");
const FishResult1998Validator = require("./1998/fish-result-1998-validator");
const Fish1998EuroMessageKafkaValidator = require("./1998/fish-result-1998-euro-24-validator");

const FishResult1999Validator = require("./1999/fish-result-1999-validator");
const FisRawMessage1999Validator = require("./1999/message-kafka-1999-validator");


const FishResult1996RawMessageValidator = require("./1996/fish-raw-message-1996-validator");
const FishRawMessage1992EventMidAutumn23Validator = require("./1992/fish-result-1992-mid-autumn-23-validator");
const FishRawMessage1992EventMidAutumn24Validator = require("./1992/fish-result-1992-mid-autumn-24-validator");

const FishResult1992RawMessageXmasBingoValidator = require("./1992/fish-result-1992-event-xmas-validator");

class FishResultValidator {
    static validate(fishResult) {
        const fishResultModel = fishResult.msg;
        const rawMessage = fishResult.rawMsg;
        if (!this.commonFishValidate(fishResultModel)) {
            return false;
        }

        switch (fishResultModel.serviceId) {
            case '1999' : {
                FisRawMessage1999Validator.validate(rawMessage);
                return FishResult1999Validator.validate(fishResultModel);
            }
            case '1998' : {
                Fish1998EuroMessageKafkaValidator.validate(rawMessage);
                return FishResult1998Validator.validate(fishResultModel);
            }
            case '1997' : {
                return FishResult1997Validator.validate(fishResultModel);
            }
            case '1996' : {
                FishResult1996RawMessageValidator.validate(rawMessage);
                return FishResult1996Validator.validate(fishResultModel);
            }
            case '1993' : {
                return FishResult1993Validator.validate(fishResultModel);
            }
            case '1992' : {
                // FishResult1992RawMessageXmasBingoValidator.validate(rawMessage);
                FishRawMessage1992EventMidAutumn23Validator.validate(rawMessage);
                FishRawMessage1992EventMidAutumn24Validator.validate(rawMessage);
                return FishResult1992Validator.validate(fishResultModel);
            }
            case '1990' : {
                return FishResult1990Validator.validate(fishResultModel);
            }
            case '1988' : {
                return FishResult1988Validator.validate(fishResultModel);
            }
            case '1987' : {
                return FishResult1987Validator.validate(fishResultModel);
            }
            case '1984': {
                return FishRawMessage1984Validator.validate(rawMessage);
            }
        }

        return true;
    }

    static commonFishValidate(fishResult) {
        if (!fishResult.serviceId) {
            return false;
        }
        
        return true;
    }
}

module.exports = FishResultValidator;