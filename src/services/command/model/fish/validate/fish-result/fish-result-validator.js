const FishResult1988Validator = require("./1988/fish-result-1988-validator");
const FishResult1990Validator = require("./1990/fish-result-1990-validator");
const FishResult1992Validator = require("./1992/fish-result-1992-validator");
const FishResult1993Validator = require("./1993/fish-result-1993-validator");
const FishResult1996Validator = require("./1996/fish-result-1996-validator");
const FishResult1997Validator = require("./1997/fish-result-1997-validator");
const FishResult1998Validator = require("./1998/fish-result-1998-validator");
const FishResult1999Validator = require("./1999/fish-result-1999-validator");

class FishResultValidator {
    static validate(fishResult) {
        const fishResultModel = fishResult.msg;
        if (!this.commonFishValidate(fishResultModel)) {
            return false;
        }

        switch (fishResultModel.serviceId) {
            case '1999' : {
                return FishResult1999Validator.validate(fishResultModel);
            }
            case '1998' : {
                return FishResult1998Validator.validate(fishResultModel);
            }
            case '1997' : {
                return FishResult1997Validator.validate(fishResultModel);
            }
            case '1996' : {
                return FishResult1996Validator.validate(fishResultModel);
            }
            case '1993' : {
                return FishResult1993Validator.validate(fishResultModel);
            }
            case '1992' : {
                return FishResult1992Validator.validate(fishResultModel);
            }
            case '1990' : {
                return FishResult1990Validator.validate(fishResultModel);
            }
            case '1988' : {
                return FishResult1988Validator.validate(fishResultModel);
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