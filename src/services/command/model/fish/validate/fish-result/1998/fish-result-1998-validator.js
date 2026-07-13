const TITLE_ERROR = '[ERROR-LOG] 1998';
const FISH_SESSION_TYPE_SKILL = {
    NORMAL: 'normal',
    LAZER: 'lazer',
    BOOM: 'boom',
    FIRE_STORM: 'fire-storm',
    FIRE_STORM_BULLET: 'fire-storm-bullet',
};
const fishIdCurrent = [
    '1998-event-lantern-trung-thu-2024', 'dap-nieu', '1998-mid-autumn-25', 
    '27' , '30', '31', '32', '43', 'lazer', 'boom'
];
for (let i =1; i<= 25; i++) {
    fishIdCurrent.push(i.toString());
}
const TITLE_LANTERN = '1998-event-lantern-trung-thu-2024';
const MONEY_BONUS = {
    normal: {
        min: 10000,
        max: 150000    
    },
    vip: {
        min: 100000,
        max: 1500000
    }
}
class FishResult1998Validator {
    static validate(fishResult) {
        try {
            if (fishResult.eventInfo && fishResult.eventInfo.eventId === '1998-euro-24') {
                return true;
            }
            this.checkExitField(fishResult);
            this.checkLogicBetWin(fishResult.betAmount, fishResult.winAmount, fishResult.winloss, fishResult)
            this.checkLogicSessionSatusAndWinloss(fishResult);
            this.checkLogicWinInfo(fishResult);
            this.checkEventLanterns(fishResult);
            return true;   
        } catch (error) {
            console.log(error);
            return false;   
        }
    }

    static checkExitField(fishResult) {
        /**
         * Kiểm tra refishId
         * Chỉ chấp nhận những id cá và event đã, đang có
        */
        if (fishResult.refFishId && !fishIdCurrent.includes(fishResult.refFishId.toString())) {
            throw new Error(`${TITLE_ERROR} new refFishId in log: \n ${JSON.stringify(fishResult)}`);
        }

        /**
         * Kiểm tra BetInfo
         * Mõi log đều phải có betInfo và betInfo không rỗng
        */
        if (!fishResult.betInfo || (fishResult.betInfo && fishResult.betInfo.length === 0)) {
            const isLazerExpire = fishResult.sessionStatus ==='win' && fishResult.sessionType === 'lazer' &&  fishResult.winInfo && fishResult.winInfo.length === 0;
            const isDragon = fishResult.sessionType === "dragon";
            const isEvent25 = fishResult.sessionType === "fish-1998-TT-25";

            const specialCase = isDragon || isLazerExpire || isEvent25;
            if (!specialCase) {
                throw new Error(`${TITLE_ERROR} Missing betInfo in log: \n ${JSON.stringify(fishResult)}`);
            }
        } 
    }

    /**
     * Kiểm tra tính logic trong event lantern 2022 
     *  Nếu có là event này thì :
     *  - Đối với lazer từ event: MetaData.midAutumnLantern22 = { eventId : "1998-event-lantern-trung-thu-2024", lanternId: 'string' }
     * 
     *  Nếu có bonus ở tranh 6 thì:
     *  - giá trị là:  500 000 + (100 000 || súng lazer)(phòng thường) (xem game lại)
     *  - giá trị là:  5000 000 + (1000 000 || súng lazer) (phòng vip) (xem game lại)
     *  
    */
    static checkEventLanterns(fishResult) {
        if (fishResult.refFishId === TITLE_LANTERN &&  fishResult.sessionType === 'lazer') {
            const metaData = fishResult.metaData;
            if (!metaData.midAutumnLantern22) {
                throw new Error(`${TITLE_ERROR} Missing logic metaData.midAutumnLantern22 in log: \n ${JSON.stringify(fishResult)}`);
            }

            if (metaData.midAutumnLantern22.eventId != TITLE_LANTERN) { 
                throw new Error(`${TITLE_ERROR} Missing logic metaData.midAutumnLantern22 and  midAutumnLantern22.eventId  in log: \n ${JSON.stringify(fishResult)}`);
            }

            if (!metaData.midAutumnLantern22.lanternId) { 
                throw new Error(`${TITLE_ERROR} Missing logic metaData.midAutumnLantern22 and  midAutumnLantern22.lanternId  in log: \n ${JSON.stringify(fishResult)}`);
            }
        }
        const winInfo = fishResult.winInfo;
        if(winInfo) {
            for (let indexWinInfo = 0; indexWinInfo < winInfo.length; indexWinInfo++) {
                const itemWinInfo = winInfo[indexWinInfo];
                if (itemWinInfo.itemRewards) {
                    for (let index = 0; index < itemWinInfo.itemRewards.length; index++) {
                        const itemReward = itemWinInfo.itemRewards[index];
                        if(itemReward.id && itemReward.id.includes('lantern-reward-6') && !itemReward.id.includes('lantern-reward-6-0')) {
                            if (!(MONEY_BONUS.vip.min <= itemReward.amount && itemReward.amount <=  MONEY_BONUS.vip.max) && fishResult.tableType === 'vip' ) {
                                if(itemReward.amount != 0 || (itemReward.amount == 0  && itemReward.type !='lantern-reward-bonus' ) ) {
                                    throw new Error(`${TITLE_ERROR} table:${fishResult.tableType} have bonus not matching  in log: \n ${JSON.stringify(fishResult)}`);
                                }
                            }
                            if (!(MONEY_BONUS.normal.min <= itemReward.amount  && itemReward.amount <=  MONEY_BONUS.normal.max) && fishResult.tableType === 'normal' ) {
                                if(itemReward.amount != 0 || (itemReward.amount == 0  && itemReward.type !='lantern-reward-bonus' ) ) {
                                    throw new Error(`${TITLE_ERROR} table:${fishResult.tableType} have bonus not matching  in log: \n ${JSON.stringify(fishResult)}`);
                                }
                            }
                        }
                    }
                }
            }
        }
    }

    /**
     * Kiểm tra tính logic trong winInfo
     * - Tổng các totalAmount trong winInfo phải bằng totalAmount ở gameresult(tổng)
     * - Kiểm tra giá trị totalAmount trong winInfo và (totalRewardAmount + amount) tring win Info
     *   theo công thức winInfo[n].totalAmount = winInfo[n].totalRewardAmount + winInfo[n].amount) )
     * - Kiểm tra tính hợp lý trong itemRewards
     *      itemRewards.count > 0 
     *      itemRewards.unitAmount >= 0 
     *      itemRewards.amount >= 0
    */
    static checkLogicWinInfo(fishResult) {
        const winInfo = fishResult.winInfo
        if (winInfo) {
            if (fishResult.sessionType === 'bullet') {
                const totalAmount = winInfo.reduce((totalBullet, winInfo) => {
                        totalBullet += winInfo.totalAmount;
                    return totalBullet;
                }, 0)
                // Check logic totalAmount winInfo with totalAmount in log
                if (totalAmount != fishResult.winAmount) {
                    throw new Error(`${TITLE_ERROR} Missing logic winInfo, diff  winAmount and  winInfo.totalAmount  in log: \n ${JSON.stringify(fishResult)}`);
                }
                winInfo.forEach( itemWin =>{
                    const totalRewardAmount = itemWin.totalRewardAmount || 0;
                    const amount = itemWin.amount || 0;
                    const itemRewards = itemWin.itemRewards || [];
                    // Check logic totalAmount itemWin with totalRewardAmount+amount
                    if(itemWin.totalAmount != (totalRewardAmount+amount)) {
                        throw new Error(`${TITLE_ERROR} Missing logic winInfo, diff winInfo(totalRewardAmount+amount) and  winInfo.totalAmount  in log: \n ${JSON.stringify(fishResult)}`);
                    }
                    let totalRewardAmountCurrent = 0;
                    if (itemRewards) {
                        for (let index = 0; index < itemRewards.length; index++) {
                            const item = itemRewards[index];
                            if (item.count <=0 ) {
                                throw new Error(`${TITLE_ERROR} Missing logic winInfo.itemRewards, diff  itemRewards.count <= 0  in log: \n ${JSON.stringify(fishResult)}`);
                            }   
                            if (item.unitAmount <0 ) {
                                throw new Error(`${TITLE_ERROR} Missing logic winInfo.itemRewards, diff  itemRewards.unitAmount < 0  in log: \n ${JSON.stringify(fishResult)}`);
                            }  
                            if (item.amount <0 ) {
                                throw new Error(`${TITLE_ERROR} Missing logic winInfo.itemRewards, diff  itemRewards.amount < 0  in log: \n ${JSON.stringify(fishResult)}`);
                            }
                            totalRewardAmountCurrent +=  item.amount || 0;                 
                        }
                    }
                    
                    if (itemWin.fishStatus === 'lose' && itemWin.amount > 0) {
                        throw new Error(`${TITLE_ERROR} Missing logic, Session lose but winloss(${fishResult.winloss}) > 0 in log: \n ${JSON.stringify(fishResult)}`);
                    }
            
                    if (itemWin.fishStatus === 'win' && itemWin.amount < 0) {
                        throw new Error(`${TITLE_ERROR} Missing logic, Session won but winloss(${fishResult.winloss}) < 0 in log: \n ${JSON.stringify(fishResult)}`);
                    }
            
                    if (itemWin.fishStatus === 'draw' && itemWin.amount != 0) {
                        throw new Error(`${TITLE_ERROR} Missing logic, Session won but winloss(${fishResult.winloss}) != 0 in log: \n ${JSON.stringify(fishResult)}`);
                    }
                    
                    if (totalRewardAmountCurrent != totalRewardAmount) {
                        throw new Error(`${TITLE_ERROR} Missing logic totalRewardAmount, diff  itemRewards.amount   in log: \n ${JSON.stringify(fishResult)}`);
                    }
                });
            }

            if (FISH_SESSION_TYPE_SKILL[fishResult.sessionType]) {
                const totalAmount = winInfo.reduce((totalBullet, winInfo) => {
                    if(FISH_SESSION_TYPE_SKILL[winInfo.type]) {
                        return totalBullet + winInfo.totalAmount;
                    }
                    return totalBullet;
                }, 0)
                // Check logic totalAmount winInfo with totalAmount in log
                if (totalAmount != fishResult.winAmount) {
                    throw new Error(`${TITLE_ERROR} Missing logic winInfo, diff  winAmount and  winInfo.totalAmount  in log: \n ${JSON.stringify(fishResult)}`);
                }
                winInfo.forEach( itemWin =>{
                    const totalRewardAmount = itemWin.totalRewardAmount || 0;
                    const amount = itemWin.amount || 0;
                    const itemRewards = itemWin.itemRewards || [];
                    // Check logic totalAmount itemWin with totalRewardAmount+amount
                    if(itemWin.totalAmount != (totalRewardAmount+amount)) {
                        throw new Error(`${TITLE_ERROR} Missing logic winInfo, diff winInfo(totalRewardAmount+amount) and  winInfo.totalAmount  in log: \n ${JSON.stringify(fishResult)}`);
                    }
                    let totalRewardAmountCurrent = 0;

                    if (itemRewards) {
                        for (let index = 0; index < itemRewards.length; index++) {
                            const item = itemRewards[index];
                            if (item.count <= 0 ) {
                                throw new Error(`${TITLE_ERROR} Missing logic winInfo.itemRewards, diff  itemRewards.count <= 0  in log: \n ${JSON.stringify(fishResult)}`);
                            }   
                            if (item.unitAmount < 0 ) {
                                throw new Error(`${TITLE_ERROR} Missing logic winInfo.itemRewards, diff  itemRewards.unitAmount < 0  in log: \n ${JSON.stringify(fishResult)}`);
                            }  
                            if (item.amount < 0 ) {
                                throw new Error(`${TITLE_ERROR} Missing logic winInfo.itemRewards, diff  itemRewards.amount < 0  in log: \n ${JSON.stringify(fishResult)}`);
                            }
                            if (item.type != 'bullet') {
                                totalRewardAmountCurrent +=  item.amount || 0;                 
                            }
                        }
                    }
                    
                    if (itemWin.fishStatus === 'lose' && itemWin.amount > 0) {
                        throw new Error(`${TITLE_ERROR} Missing logic, Session lose but winloss(${fishResult.winloss}) > 0 in log: \n ${JSON.stringify(fishResult)}`);
                    }
            
                    if (itemWin.fishStatus === 'win' && itemWin.amount < 0) {
                        throw new Error(`${TITLE_ERROR} Missing logic, Session won but winloss(${fishResult.winloss}) < 0 in log: \n ${JSON.stringify(fishResult)}`);
                    }
            
                    if (itemWin.fishStatus === 'draw' && itemWin.amount != 0) {
                        throw new Error(`${TITLE_ERROR} Missing logic, Session won but winloss(${fishResult.winloss}) != 0 in log: \n ${JSON.stringify(fishResult)}`);
                    }
                    
                    if (totalRewardAmountCurrent != totalRewardAmount) {
                        throw new Error(`${TITLE_ERROR} Missing logic totalRewardAmount, diff  itemRewards.amount   in log: \n ${JSON.stringify(fishResult)}`);
                    }
                });
            }
        }
    }

    /**
     * Kiểm tra tính logic của winloss và bet, win
     * win - bet và kiểm tra xem chúng có cùng giá trị với winloss không
    */
    static checkLogicBetWin(totalBet, totalWin, totalWinLoss, fishResult) {
        const caculateWinloss =  totalWin-totalBet;
        if (totalWinLoss != caculateWinloss) {
            throw new Error(`${TITLE_ERROR} Missing logic, diff (win - bet) and  winloss  are ${caculateWinloss}  in log: \n ${JSON.stringify(fishResult)}`);
        }
        return true;
    }

    /**
     * Kiểm tra tính thống nhất của sessionStatus và winloss
     * sessionStatus chỉ có win, lose, draw không chấp nhận loại khác
     * Kiểm tra sessionStatus và winloss tương ứng:
     *             win            winloss > 0
     *             lose           winloss < 0
     *             draw           winloss == 0
    */
    static checkLogicSessionSatusAndWinloss(fishResult) {
        if (fishResult.sessionStatus === 'lose' && fishResult.winloss > 0) {
            throw new Error(`${TITLE_ERROR} Missing logic, Session lose but winloss(${fishResult.winloss}) > 0 in log: \n ${JSON.stringify(fishResult)}`);
        }

        if (fishResult.sessionStatus === 'win' && fishResult.winloss < 0) {
            throw new Error(`${TITLE_ERROR} Missing logic, Session won but winloss(${fishResult.winloss}) < 0 in log: \n ${JSON.stringify(fishResult)}`);
        }

        if (fishResult.sessionStatus === 'draw' && fishResult.winloss != 0) {
            throw new Error(`${TITLE_ERROR} Missing logic, Session won but winloss(${fishResult.winloss}) != 0 in log: \n ${JSON.stringify(fishResult)}`);
        }


        if (fishResult.sessionStatus != 'win' && fishResult.sessionStatus != 'lose' && fishResult.sessionStatus != 'draw') {
            throw new Error(`${TITLE_ERROR} sessionStatus [ ${fishResult.sessionStatus} ]  not accept in log: \n ${JSON.stringify(fishResult)}`);
        }
    }
}

module.exports = FishResult1998Validator;