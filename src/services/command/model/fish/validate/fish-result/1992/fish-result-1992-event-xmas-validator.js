const TITLE_ERROR = '[ERROR-LOG] 1992 Xmas Bingo message raw:';
const message =
{"ver":1,"cat":"fish","sId":"ktf_1992","iId":"1992","svId":"1800","act":"Bet","uId":"game_user109","dn":"user109","uTp":"USER","gKd":1,"dId":"desk_1","tiUtc":1690876362909,"psId":"53bba716-6949-4d2a-b849-8a4c129a9d53","lTp":"CollectPieceMapBingo1992","evInf":{"evId":"1992-xmas-bingo-23","iKd":"piece-18","mapInfos":[{"iDx":1,"iKd":"piece-1","collect":false},{"iDx":2,"iKd":"piece-2","collect":true},{"iDx":3,"iKd":"piece-3","collect":false},{"iDx":4,"iKd":"piece-4","collect":false},{"iDx":5,"iKd":"piece-5","collect":true},{"iDx":6,"iKd":"piece-6","collect":false},{"iDx":7,"iKd":"piece-7","collect":true},{"iDx":8,"iKd":"piece-8","collect":true},{"iDx":9,"iKd":"piece-9","collect":true},{"iDx":10,"iKd":"piece-10","collect":true},{"iDx":11,"iKd":"piece-11","collect":true},{"iDx":12,"iKd":"piece-12","collect":false},{"iDx":13,"iKd":"piece-13","collect":false},{"iDx":14,"iKd":"piece-14","collect":false},{"iDx":15,"iKd":"piece-15","collect":false},{"iDx":16,"iKd":"piece-16","collect":false},{"iDx":17,"iKd":"piece-17","collect":false},{"iDx":18,"iKd":"piece-18","collect":true},{"iDx":19,"iKd":"piece-19","collect":false},{"iDx":20,"iKd":"piece-20","collect":true},{"iDx":21,"iKd":"piece-21","collect":false},{"iDx":22,"iKd":"piece-22","collect":true},{"iDx":23,"iKd":"piece-23","collect":true},{"iDx":24,"iKd":"piece-24","collect":false},{"iDx":25,"iKd":"piece-25","collect":true}],"winInfo":["1,5000000","2,3000000","3,2000000","4,1000000","5,700000","6,50000","7,100000","8,500000","9,300000","10,200000"],"bingo":{}}}
class FishRawMessage1992EventXmasBingo23Validator {
    static validate(rawMessage) {
        try {
            if (rawMessage.lTp && rawMessage.lTp != 'CollectPieceMapBingo1992') {
                this.checkExitFieldMessageCollectPieceMapBingo(rawMessage);
                this.checkLogicTotalAmountBingo(rawMessage);
            }
            return true;   
        } catch (error) {
            console.log(error);
            return false;   
        }
    }

    static checkExitFieldMessageCollectPieceMapBingo(rawMessage) {
        /**
         * Kiểm tra evInf
         * Chỉ chấp nhận những id cá và event đã, đang có
        */
        if (!rawMessage.evInf) {
            throw new Error(`${TITLE_ERROR} new Missing rawMessage.evInf in log: \n ${JSON.stringify(rawMessage)}`);
        }
        if (!rawMessage.evInf.iKd) {
            throw new Error(`${TITLE_ERROR} new Missing rawMessage.evInf.iKd in log: \n ${JSON.stringify(rawMessage)}`);
        }
        if (!rawMessage.evInf.winInfo) {
            throw new Error(`${TITLE_ERROR} new Missing rawMessage.evInf.winRow in log: \n ${JSON.stringify(rawMessage)}`);
        }
        
        this.checkValidateWinInfo(rawMessage);
        this.checkExitFieldValidateMapInfos(rawMessage);
        this.checkExitEvInfBingo(rawMessage);
    }

    static checkExitFieldValidateMapInfos(rawMessage) {
        if (!rawMessage.evInf.mapInfos) {
            throw new Error(`${TITLE_ERROR} new Missing rawMessage.evInf.mapInfos in log: \n ${JSON.stringify(rawMessage)}`);
        }
        rawMessage.evInf.mapInfos.forEach((mapInfo) => {
            if (!mapInfo.iDx) {
                throw new Error(`${TITLE_ERROR} new Missing rawMessage.evInf.mapInfos.iDx in log: \n ${JSON.stringify(rawMessage)}`);
            }
            if (!mapInfo.iKd) {
                throw new Error(`${TITLE_ERROR} new Missing rawMessage.evInf.mapInfos.iKd in log: \n ${JSON.stringify(rawMessage)}`);
            }
        })
    }
    static checkExitFieldValidateWinRow(rawMessage) {
        rawMessage.evInf.winRow.forEach((winRow) => {
            if (!winRow) {
                throw new Error(`${TITLE_ERROR} new Missing rawMessage.evInf.winRow in log: \n ${JSON.stringify(rawMessage)}`);
            }
        })
    }

    static checkValidateWinInfo (rawMessage) {
        if (!rawMessage.evInf.winInfo) {
            throw new Error(`${TITLE_ERROR} new Missing rawMessage.evInf.winInfo in log: \n ${JSON.stringify(rawMessage)}`);
        }

        // check is array rawMessage.evInf.winInfo
        if (!Array.isArray(rawMessage.evInf.winInfo)) {
            throw new Error(`${TITLE_ERROR} new Missing rawMessage.evInf.winInfo in log: \n ${JSON.stringify(rawMessage)}`);
        }

        rawMessage.evInf.winInfo.forEach((winInfo) => {
            if (!winInfo) {
                throw new Error(`${TITLE_ERROR} new Missing rawMessage.evInf.winInfo in log: \n ${JSON.stringify(rawMessage)}`);
            }
            // slip to 2 numnber
            const winInfoSplit = winInfo.split(',');
            if (winInfoSplit.length != 2) {
                throw new Error(`${TITLE_ERROR} new Missing rawMessage.evInf.winInfo in log: \n ${JSON.stringify(rawMessage)}`);
            }
            const [numberLine, amount] = winInfoSplit;
            if (!numberLine) {
                throw new Error(`${TITLE_ERROR} new Missing rawMessage.evInf.winInfo in log: \n ${JSON.stringify(rawMessage)}`);
            }
            if (!amount) {
                throw new Error(`${TITLE_ERROR} new Missing rawMessage.evInf.winInfo in log: \n ${JSON.stringify(rawMessage)}`);
            }
        })
    }

    static checkExitEvInfBingo(rawMessage){
        if (rawMessage.evInf.bingo && rawMessage.evInf.bingo.wAmt) {
            if (!rawMessage.evInf.bingo.wAmt) {
                throw new Error(`${TITLE_ERROR} new Missing rawMessage.evInf.bingo.wAmt in log: \n ${JSON.stringify(rawMessage)}`);
            }
    
            if (!rawMessage.evInf.bingo.uAmt) {
                throw new Error(`${TITLE_ERROR} new Missing rawMessage.evInf.bingo.uAmt in log: \n ${JSON.stringify(rawMessage)}`);
            }
    
            if (!rawMessage.evInf.bingo.rate) {
                throw new Error(`${TITLE_ERROR} new Missing rawMessage.evInf.bingo.rate in log: \n ${JSON.stringify(rawMessage)}`);
            }
    
            if (!rawMessage.evInf.bingo.details) {
                throw new Error(`${TITLE_ERROR} new Missing rawMessage.evInf.bingo.details in log: \n ${JSON.stringify(rawMessage)}`);
            }
    
            rawMessage.evInf.bingo.details.forEach((detail) => {
                if (!detail.winLine) {
                    throw new Error(`${TITLE_ERROR} new Missing rawMessage.evInf.bingo.details.winLine in log: \n ${JSON.stringify(rawMessage)}`);
                }
                if (!detail.wAmt) {
                    throw new Error(`${TITLE_ERROR} new Missing rawMessage.evInf.bingo.details.wAmt in log: \n ${JSON.stringify(rawMessage)}`);
                }
            })
        }

      
    }
    static checkIsNumberArray(array) {
        return array.every(item => typeof item === 'number');
    }

    static checkLogicTotalAmountBingo(rawMessage) {
        const { bingo = {} } = rawMessage.evInf;
        if (bingo.details && bingo.details.length > 0) {
            const { details = [] } = bingo;
            const totalUnitAmount = (details || []).reduce((amount, detail) => {
                amount += detail.wAmt;
                return amount;
            }, 0);
            // Check isNumber all value in this sate
            const isNumberValue = this.checkIsNumberArray([totalUnitAmount, bingo.wAmt, bingo.uAmt, bingo.rate]);
            if (!isNumberValue) {
                throw new Error(`${TITLE_ERROR} new Missing rawMessage.evInf.bingo.details.wAmt in log: \n ${JSON.stringify(rawMessage)}`);
            }
            if (totalUnitAmount != bingo.uAmt) {
                throw new Error(`${TITLE_ERROR} Missing logic winInfo, diff  winAmount and  winInfo.totalAmount  in log: \n ${JSON.stringify(rawMessage)}`);
            }
            
            // Check logic totalAmount winInfo with totalAmount in log
            // rate * uAmt = wAmt
            if (bingo.wAmt != bingo.uAmt * bingo.rate) {
                throw new Error(`${TITLE_ERROR} Missing logic winInfo, diff  winAmount and  winInfo.totalAmount  in log: \n ${JSON.stringify(rawMessage)}`);
            }
        }
    }

}
FishRawMessage1992EventXmasBingo23Validator.validate(message);
module.exports = FishRawMessage1992EventXmasBingo23Validator;