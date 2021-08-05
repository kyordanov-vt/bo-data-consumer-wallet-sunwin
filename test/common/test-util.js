const { isEmpty } = require("lodash");

function compareRawMessage(model, rawMsg) {
    if (model.rawMsg !== rawMsg) {
        throw new Error('compareRawMessage fail: ' + JSON.stringify(rawMsg));
    }
}

function runTestSuccess(service, testcase) {
    console.log(`test-fish-result-${service} -> ${testcase}: \x1b[32m Passed ✓ \x1b[0m`);

}

function runTestFail(service, testcase, differences) {
    console.log(`test-fish-result-${service} -> ${testcase}: \x1b[31m Fail 𐄂 \x1b[0m`);
    console.log(differences);
    process.exit();

}

function testModelFish(fishModel, service, testcase) {
    try {
        compareFishModel(fishModel);
    } catch (err) {
        runTestFail(service, testcase, err);
    }
}

function compareFishModel(fishModel) {
    const msg = fishModel.msg;

    if (!msg) {
        throw new Error('msg is null');
    }

    if (isEmpty(msg.fishIds) && !['poison'].includes(msg.sessionType)) {
        throw new Error('msg.fishIds is empty');
    }

    const { winAmount, betAmount, winloss } = msg;

    if (
        msg.sessionType === 'skill' // skill in OP
    ) {
        if (winAmount !== winloss) {
            throw new Error('skill: winAmount !== winloss');
        }
    } else {
        if (winAmount - betAmount !== winloss) {
            throw new Error('winAmount - betAmount !== winloss');
        }
    }

    const { betInfo = [] } = msg;

    // test betInfo
    betInfo.forEach( (aBetInfo) => {
        if (aBetInfo.type === 'bullet' & aBetInfo.amount !== aBetInfo.unitAmount * aBetInfo.fishCount) {
            throw new Error('aBetInfo.amount !== aBetInfo.unitAmount * aBetInfo.fishCount');
        }
    })

    // test betAmount vs totalBetInBetInfo
    const totalBetInBetInfo = betInfo.reduce( (totalBet, aBetInfo) => {
        if (aBetInfo.type === 'bullet') {
            totalBet += aBetInfo.amount;
        }

        return totalBet;
    }, 0);

    if (
        msg.sessionType === 'ghost-ship'
        || 
        msg.sessionType === 'dragon'
        || 
        msg.sessionType === 'skill'
    ) { 
        // ignore test betAmount vs totalBetInBetInfo. TODO: try to cover.
    } else {
        if (betAmount !== totalBetInBetInfo) {
            throw new Error('betAmount !== totalBetInBetInfo')
        }
    }

    const { winInfo = [] } = msg;

    // test winInfo
    winInfo.forEach( (aWinInfo) => {
        if (!['drill', 'poison'].includes(msg.sessionType) && aWinInfo.amount !== aWinInfo.fishCount * aWinInfo.unitAmount) {
            throw new Error('aWinInfo.amount !== aWinInfo.fishCount * aWinInfo.unitAmount');
        }

        if (aWinInfo.fishId === 33) { // ignore test with fishId 33. TODO: try to cover.
        } else {
            if (aWinInfo.totalAmount !== aWinInfo.amount + (aWinInfo.totalRewardAmount || 0)) {
                throw new Error('aWinInfo.totalAmount !== aWinInfo.amount + aWinInfo.totalRewardAmount')
            }
        }
    })

    // test winAmount vs totalWinInWinInfo
    const totalWinInWinInfo = winInfo.reduce( (totalWin, aWinInfo) => {
        if(['bullet', 'character-skill', 'boris'].includes(aWinInfo.type)) {
            return totalWin + aWinInfo.totalAmount;
        }
        return totalWin;
    }, 0);

    if (
        msg.sessionType === 'ghost-ship'
        || 
        msg.sessionType === 'dragon'
    ) { // ignore test betAmount vs totalBetInBetInfo. TODO: try to cover.
        // do nothing.
    } else {
        if (winAmount !== totalWinInWinInfo) {
            throw new Error('winAmount !== totalWinInWinInfo')
        }
    }
}
module.exports = {
    compareRawMessage,
    runTestFail,
    runTestSuccess,
    testModelFish
}