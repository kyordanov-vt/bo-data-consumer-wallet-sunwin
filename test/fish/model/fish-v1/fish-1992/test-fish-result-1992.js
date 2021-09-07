const diff = require('deep-diff');
const {
    compareRawMessage,
    runTestFail,
    runTestSuccess,
    testModelFish
} = require('../../../../common/test-util');

const FishResultV1 = require('../../../../../src/services/command/model/fish-v1/fish-result.model');
const FishNoahEndSessionModel = require('../../../../../src/services/command/model/fish-v1/fish-noah-end-session.model');
const userService = require('../../../../../src/services/user-service');
const FishEventXmas21ExchangeModel = require('../../../../../src/services/command/model/fish-v1/fish-event-xmas21-\u001Dexchange.model');

userService.setCached({userId: 'user1', userType : 'USER', brandId : 'xxx', displayName : 'USER 1'});

const SERVICE = '1992';

async function testNormalFishLose() {
    const funcName = `${SERVICE}${arguments.callee.name}`;

    const fish_log = {"ver":1,"cat":"fish","sId":"ktf_1992","iId":"1992","svId":"6800","act":"Bet","uId":"user1","dn":"Tờ U Tu Sắc Cá","uTp":"USER","gKd":2,"dId":"6800_1","tiUtc":1626073898448,"psId":"2b3d2e3d-f0cf-427c-bc07-024b1fb5e38c","lTp":"Normal","conts":[{"bId":70,"bAmt":5000,"fId":654,"fKd":3,"fcate":"normal-fish","payout":5,"status":"LOSE","wAmt":0,"frTy":1,"tiUtc":1626073894869,"skInf":{"skId":2,"prog":0.005,"score":978154,"lvl":3,"per":87.82},"cWallet":530015557,"cJPAmt":10155375},{"bId":70,"bAmt":5000,"fId":555,"fKd":16,"fcate":"normal-fish","payout":50,"status":"LOSE","wAmt":0,"frTy":1,"tiUtc":1626073895307,"skInf":{"skId":2,"prog":0.005,"score":978224,"lvl":3,"per":87.82},"cWallet":530030557,"cJPAmt":10155375},{"bId":70,"bAmt":5000,"fId":555,"fKd":16,"fcate":"normal-fish","payout":50,"status":"LOSE","wAmt":0,"frTy":1,"tiUtc":1626073895467,"skInf":{"skId":2,"prog":0.005,"score":978259,"lvl":3,"per":87.83},"cWallet":530025557,"cJPAmt":10155375},{"bId":70,"bAmt":5000,"fId":555,"fKd":16,"fcate":"normal-fish","payout":50,"status":"LOSE","wAmt":0,"frTy":1,"tiUtc":1626073895627,"skInf":{"skId":2,"prog":0.005,"score":978294,"lvl":3,"per":87.83},"cWallet":530020557,"cJPAmt":10155375},{"bId":70,"bAmt":5000,"fId":555,"fKd":16,"fcate":"normal-fish","payout":50,"status":"LOSE","wAmt":0,"frTy":1,"tiUtc":1626073895876,"skInf":{"skId":2,"prog":0.005,"score":978329,"lvl":3,"per":87.83},"cWallet":530015557,"cJPAmt":10155375},{"bId":70,"bAmt":5000,"fId":555,"fKd":16,"fcate":"normal-fish","payout":50,"status":"LOSE","wAmt":0,"frTy":1,"tiUtc":1626073896036,"skInf":{"skId":2,"prog":0.005,"score":978364,"lvl":3,"per":87.84},"cWallet":530010557,"cJPAmt":10155555},{"bId":70,"bAmt":5000,"fId":555,"fKd":16,"fcate":"normal-fish","payout":50,"status":"LOSE","wAmt":0,"frTy":1,"tiUtc":1626073896183,"skInf":{"skId":2,"prog":0.005,"score":978399,"lvl":3,"per":87.84},"cWallet":530005557,"cJPAmt":10155555},{"bId":70,"bAmt":5000,"fId":555,"fKd":16,"fcate":"normal-fish","payout":50,"status":"LOSE","wAmt":0,"frTy":1,"tiUtc":1626073896464,"skInf":{"skId":2,"prog":0.005,"score":978434,"lvl":3,"per":87.84},"cWallet":530000557,"cJPAmt":10155555},{"bId":70,"bAmt":5000,"fId":555,"fKd":16,"fcate":"normal-fish","payout":50,"status":"LOSE","wAmt":0,"frTy":1,"tiUtc":1626073896621,"skInf":{"skId":2,"prog":0.005,"score":978469,"lvl":3,"per":87.85},"cWallet":529995557,"cJPAmt":10155555},{"bId":70,"bAmt":5000,"fId":555,"fKd":16,"fcate":"normal-fish","payout":50,"status":"LOSE","wAmt":0,"frTy":1,"tiUtc":1626073896777,"skInf":{"skId":2,"prog":0.005,"score":978504,"lvl":3,"per":87.85},"cWallet":529990557,"cJPAmt":10155555},{"bId":70,"bAmt":5000,"fId":652,"fKd":1,"fcate":"normal-fish","payout":3,"status":"LOSE","wAmt":0,"frTy":1,"tiUtc":1626073896990,"skInf":{"skId":2,"prog":0.005,"score":978539,"lvl":3,"per":87.85},"cWallet":529985557,"cJPAmt":10155555},{"bId":70,"bAmt":5000,"fId":555,"fKd":16,"fcate":"normal-fish","payout":50,"status":"LOSE","wAmt":0,"frTy":1,"tiUtc":1626073897306,"skInf":{"skId":2,"prog":0.005,"score":978574,"lvl":3,"per":87.86},"cWallet":529980557,"cJPAmt":10155555},{"bId":70,"bAmt":5000,"fId":555,"fKd":16,"fcate":"normal-fish","payout":50,"status":"LOSE","wAmt":0,"frTy":1,"tiUtc":1626073897361,"skInf":{"skId":2,"prog":0.005,"score":978609,"lvl":3,"per":87.86},"cWallet":529975557,"cJPAmt":10155555},{"bId":70,"bAmt":5000,"fId":652,"fKd":1,"fcate":"normal-fish","payout":3,"status":"LOSE","wAmt":0,"frTy":1,"tiUtc":1626073897427,"skInf":{"skId":2,"prog":0.005,"score":978644,"lvl":3,"per":87.86},"cWallet":529970557,"cJPAmt":10155555},{"bId":70,"bAmt":5000,"fId":652,"fKd":1,"fcate":"normal-fish","payout":3,"status":"WIN","wAmt":15000,"frTy":1,"tiUtc":1626073897576,"skInf":{"skId":2,"prog":0.005,"score":978679,"lvl":3,"per":87.87},"cWallet":529980557,"cJPAmt":10155555},{"bId":70,"bAmt":5000,"fId":555,"fKd":16,"fcate":"normal-fish","payout":50,"status":"LOSE","wAmt":0,"frTy":1,"tiUtc":1626073897804,"skInf":{"skId":2,"prog":0.005,"score":978714,"lvl":3,"per":87.87},"cWallet":529975557,"cJPAmt":10155555},{"bId":70,"bAmt":5000,"fId":555,"fKd":16,"fcate":"normal-fish","payout":50,"status":"LOSE","wAmt":0,"frTy":1,"tiUtc":1626073897950,"skInf":{"skId":2,"prog":0.005,"score":978749,"lvl":3,"per":87.87},"cWallet":529970557,"cJPAmt":10155555},{"bId":70,"bAmt":5000,"fId":557,"fKd":25,"fcate":"normal-fish","payout":300,"status":"LOSE","wAmt":0,"frTy":1,"tiUtc":1626073898257,"skInf":{"skId":2,"prog":0.005,"score":978784,"lvl":3,"per":87.88},"cWallet":529965557,"cJPAmt":10155555},{"bId":70,"bAmt":5000,"fId":557,"fKd":25,"fcate":"normal-fish","payout":300,"status":"LOSE","wAmt":0,"frTy":1,"tiUtc":1626073898447,"skInf":{"skId":2,"prog":0.005,"score":978819,"lvl":3,"per":87.88},"cWallet":529960557,"cJPAmt":10155555}]};

    const fish_log_raw_message = {message : fish_log};
    const fish_log_expected = require('./expected_logs/normal-fish-lose.json')
    const fish_log_output = await FishResultV1.buildV1(fish_log, fish_log_raw_message);
    const fish_log_output_cloned = JSON.parse(JSON.stringify(fish_log_output));
    
    fish_log_output.forEach( fishResultData => {
        compareRawMessage(fishResultData, fish_log_raw_message);
        testModelFish(fishResultData, SERVICE, funcName);
    })

    const differences = diff(fish_log_output_cloned, fish_log_expected);

    if (differences) {
        console.log(JSON.stringify(fish_log_output_cloned))
        runTestFail(SERVICE,funcName,differences);
    }

    runTestSuccess(SERVICE,funcName);
}


async function testNormalFishWin() {
    const funcName = `${SERVICE}${arguments.callee.name}`;
    const fish_log = {"ver":1,"cat":"fish","sId":"ktf_1992","iId":"1992","svId":"6800","act":"Bet","uId":"user1","dn":"USER 1","uTp":"USER","gKd":2,"dId":"6800_1","tiUtc":1626073898448,"psId":"2b3d2e3d-f0cf-427c-bc07-024b1fb5e38c","lTp":"Normal","conts":[{"bId":70,"bAmt":5000,"fId":654,"fKd":3,"fcate":"normal-fish","payout":5,"status":"WIN","wAmt":25000,"frTy":1,"tiUtc":1626073895031,"skInf":{"skId":2,"prog":0.005,"score":978189,"lvl":3,"per":87.82},"cWallet":530035557,"cJPAmt":10155375}]};
    const fish_log_raw_message = {message : fish_log};
    const fish_log_expected = require('./expected_logs/normal-fish-win.json')
    const fish_log_output = await FishResultV1.buildV1(fish_log, fish_log_raw_message);
    const fish_log_output_cloned = JSON.parse(JSON.stringify(fish_log_output));
    

    // console.log(`data: ${JSON.stringify(fish_log_output_cloned[0].msg)}`);
    fish_log_output.forEach( fishResultData => {
        compareRawMessage(fishResultData, fish_log_raw_message);
        testModelFish(fishResultData, SERVICE, funcName);
    })

    const differences = diff(fish_log_output_cloned, fish_log_expected);

    if (differences) {
        console.log(JSON.stringify(fish_log_output_cloned));
        runTestFail(SERVICE,funcName,differences);
    }

    runTestSuccess(SERVICE,funcName);
}

//BOUNTY FISH with Full Item
async function testBountyFishWin() {
    const funcName = `${SERVICE}${arguments.callee.name}`;

    const fish_log = {"ver":1,"cat":"fish","sId":"ktf_1992","iId":"1992","svId":"5830","act":"Bet","uId":"user1","dn":"Ktek U.1035","uTp":"USER","gKd":1,"dId":"5830_1","tiUtc":1622697960482,"psId":"92818a54-bc70-4cc1-aa3c-61755ec7aa53","lTp":"Normal","conts":[{"bId":20,"bAmt":300,"fId":1846,"fKd":19,"fcate":"normal-fish","payout":100,"status":"WIN","wAmt":30000,"frTy":2,"tiUtc":1622697956481,"skInf":{"skId":3,"prog":0.005,"score":1001.5,"lvl":1,"per":8.35},"cWallet":780563562,"cJPAmt":0,"eIn":{"id":"f9ccac74-6651-47be-845d-f7a363eb025e","type":"bounty","level":2,"status":3,"fishKind":19,"minBet":300,"reward":200000,"bountyId":3,"startTime":1622697885002,"endTime":1622698065002,"totalTime":180000,"wAmt":200000},"items":[{"id":"bounty-meat","type":"","unitAmount":"","amount":"","count":1,"pwrAmount":100000}]}]};
    const fish_log_raw_message = {message : fish_log};
    const fish_log_expected = require('./expected_logs/fish-bounty-win.json')
    const fish_log_output = await FishResultV1.buildV1(fish_log, fish_log_raw_message);
    const fish_log_output_cloned = JSON.parse(JSON.stringify(fish_log_output));
    

    // console.log(`data: ${JSON.stringify(fish_log_output_cloned[0].msg)}`);

    fish_log_output.forEach( fishResultData => {
        compareRawMessage(fishResultData, fish_log_raw_message);
        testModelFish(fishResultData, SERVICE, funcName);
    })

    const differences = diff(fish_log_output_cloned, fish_log_expected);

    if (differences) {
        console.log(JSON.stringify(fish_log_output_cloned));
        runTestFail(SERVICE,funcName,differences);
    }

    runTestSuccess(SERVICE,funcName);
}

// async function testBountyFishLose() {
//     const funcName = `${SERVICE}${arguments.callee.name}`;

//     const fish_log = {"ver":1,"cat":"fish","sId":"ktf_1992","iId":"1992","svId":"6830","act":"Bet","uId":"user1","dn":"USER 1","uTp":"USER","gKd":2,"dId":"6830_1","tiUtc":1622626377838,"psId":"af587a7d-580f-42aa-a8f3-1b8fffc93b07","lTp":"Normal","conts":[{"bId":180,"bAmt":50000,"fId":77,"fKd":25,"fcate":"normal-fish","payout":300,"status":"WIN","wAmt":15000000,"frTy":2,"tiUtc":1622626373835,"skInf":{"skId":1,"prog":0.005,"score":350,"lvl":1,"per":2.92},"cWallet":118660000,"cJPAmt":10076595,"eIn":{"id":"3c9fe0fd-8370-4389-83a4-5b983dae3893","type":"bounty","level":3,"status":3,"fishKind":25,"minBet":1500,"reward":1500000,"bountyId":6,"startTime":1622626245002,"endTime":1622626425002,"totalTime":180000,"wAmt":1500000},"items":[{"id":"bounty-meat","type":"","unitAmount":999650,"amount":999650,"count":1},{"id":"bounty-dark-fruit","type":2,"unitAmount":10000000,"amount":10000000,"count":1},{"id":"bounty-dark-fruit","type":4,"unitAmount":1000000,"amount":1000000,"count":1},{"id":"bounty-bomb","type":"","unitAmount":"","amount":"","count":1}]}]};
//     const fish_log_raw_message = {message : fish_log};
//     const fish_log_expected = [
//         {
//             "rawMsg": fish_log_raw_message,
//             "msg": {"serviceI":"1992","sessionId":"af587a7d-580f-42aa-a8f3-1b8fffc93b07","sessionStatus":"win","fishStatus":"win","sessionType":"bullet","timestamp":1622626373835,"totalBullet":1,"userId":"user1","refFishId":25,"winAmount":27500000,"betAmount":50000,"winloss":27450000,"tableType":"vip","tableId":"6830_1","fireType":2,"userType":"user","displayName":"USER 1","userBrand":"xxx","betIdsAggs":[{"betId":180,"count":1}],"fishIds":[25],"winFishDetails":[{"fishId":25,"winAmount":0,"betId":180,"betAmount":50000}],"jpWinAmount":0,"formatVersion":"1-0","userInfo":{"userId":"user1","userType":"user","userBrand":"xxx","displayName":"USER 1"},"betInfo":[{"betId":180,"type":"bullet","unitAmount":50000,"amount":50000,"fishId":25,"fishCount":1}],"winInfo":[{"betId":180,"subTypes":{"subType1":"unknown","subType2":"unknown","subType3":"unknown","subType4":"unknown"},"type":"bullet","count":0,"fishId":25,"fishStatus":"win","unitAmount":15000000,"amount":15000000,"totalAmount":27500000,"totalRewardAmount":12500000,"itemRewards":[{"id":"bounty-meat","refItem":"unknown","type":"unknown","unitAmount":999650,"amount":999650,"count":1},{"id":"bounty-dark-fruit","refItem":"unknown","type":2,"unitAmount":10000000,"amount":10000000,"count":1},{"id":"bounty-dark-fruit","refItem":"unknown","type":4,"unitAmount":1000000,"amount":1000000,"count":1},{"id":"bounty-bomb","refItem":"unknown","type":"unknown","unitAmount":0,"amount":0,"count":1}],"skillRewards":[],"jackpotRewards":[],"eventRewards":[{"id":"3c9fe0fd-8370-4389-83a4-5b983dae3893","type":"bounty","level":3,"status":3,"fishKind":25,"minBet":1500,"reward":1500000,"wAmt":1500000,"startTime":1622626245002,"endTime":1622626425002,"totalTime":180000,"bountyId":6}],"fishCount":1}],"isSkipped":false,"gameKind":2},
//             "transformVersion":"2.0",
//             "_isValid":true
//         }
//     ]
//     const fish_log_output = await FishResultV1.buildV1(fish_log, fish_log_raw_message);
//     const fish_log_output_cloned = JSON.parse(JSON.stringify(fish_log_output));
    

//     // console.log(`data: ${JSON.stringify(fish_log_output_cloned[0].msg)}`);

//     fish_log_output.forEach( fishResultData => {
//         compareRawMessage(fishResultData, fish_log_raw_message);
//     })

//     const differences = diff(fish_log_output_cloned, fish_log_expected);

//     if (differences) {
//         runTestFail(SERVICE,funcName,differences);
//     }
//     runTestSuccess(SERVICE,funcName);
// }

//CHARACTER-SKILL
async function testCharacterSkill() {
    const funcName = `${SERVICE}${arguments.callee.name}`;

    const fish_log = {"ver":1,"cat":"fish","sId":"ktf_1992","iId":"1992","svId":"6830","act":"Bet","uId":"user1","dn":"Ktek U.1138","uTp":"USER","gKd":2,"dId":"6830_1","tiUtc":1622634779123,"psId":"67e3de39-29de-4a48-bb43-dacbd66dcc29","lTp":"Skill","cont":{"bAmt":1000,"mulRe":1000,"scrUse":1000000,"lvlUse":3,"wAmt":890000,"bId":1000,"skId":1,"skNa":"LUFFY","dt":[{"wAmt":2000,"pay":2,"fKd":0,"status":"WIN"},{"wAmt":2000,"pay":2,"fKd":0,"status":"WIN"},{"wAmt":2000,"pay":2,"fKd":0,"status":"WIN"},{"wAmt":2000,"pay":2,"fKd":0,"status":"WIN"},{"wAmt":2000,"pay":2,"fKd":0,"status":"WIN"},{"wAmt":2000,"pay":2,"fKd":0,"status":"WIN"},{"wAmt":2000,"pay":2,"fKd":0,"status":"WIN"},{"wAmt":2000,"pay":2,"fKd":0,"status":"WIN"},{"wAmt":2000,"pay":2,"fKd":0,"status":"WIN"},{"wAmt":2000,"pay":2,"fKd":0,"status":"WIN"},{"wAmt":2000,"pay":2,"fKd":0,"status":"WIN"},{"wAmt":2000,"pay":2,"fKd":0,"status":"WIN"},{"wAmt":2000,"pay":2,"fKd":0,"status":"WIN"},{"wAmt":2000,"pay":2,"fKd":0,"status":"WIN"},{"wAmt":2000,"pay":2,"fKd":0,"status":"WIN"},{"wAmt":2000,"pay":2,"fKd":0,"status":"WIN"},{"wAmt":2000,"pay":2,"fKd":0,"status":"WIN"},{"wAmt":2000,"pay":2,"fKd":0,"status":"WIN"},{"wAmt":2000,"pay":2,"fKd":0,"status":"WIN"},{"wAmt":2000,"pay":2,"fKd":0,"status":"WIN"},{"wAmt":3000,"pay":3,"fKd":1,"status":"WIN"},{"wAmt":3000,"pay":3,"fKd":1,"status":"WIN"},{"wAmt":3000,"pay":3,"fKd":1,"status":"WIN"},{"wAmt":3000,"pay":3,"fKd":1,"status":"WIN"},{"wAmt":3000,"pay":3,"fKd":1,"status":"WIN"},{"wAmt":3000,"pay":3,"fKd":1,"status":"WIN"},{"wAmt":3000,"pay":3,"fKd":1,"status":"WIN"},{"wAmt":3000,"pay":3,"fKd":1,"status":"WIN"},{"wAmt":3000,"pay":3,"fKd":1,"status":"WIN"},{"wAmt":3000,"pay":3,"fKd":1,"status":"WIN"},{"wAmt":3000,"pay":3,"fKd":1,"status":"WIN"},{"wAmt":3000,"pay":3,"fKd":1,"status":"WIN"},{"wAmt":3000,"pay":3,"fKd":1,"status":"WIN"},{"wAmt":4000,"pay":4,"fKd":2,"status":"WIN"},{"wAmt":4000,"pay":4,"fKd":2,"status":"WIN"},{"wAmt":4000,"pay":4,"fKd":2,"status":"WIN"},{"wAmt":4000,"pay":4,"fKd":2,"status":"WIN"},{"wAmt":4000,"pay":4,"fKd":2,"status":"WIN"},{"wAmt":4000,"pay":4,"fKd":2,"status":"WIN"},{"wAmt":4000,"pay":4,"fKd":2,"status":"WIN"},{"wAmt":4000,"pay":4,"fKd":2,"status":"WIN"},{"wAmt":4000,"pay":4,"fKd":2,"status":"WIN"},{"wAmt":4000,"pay":4,"fKd":2,"status":"WIN"},{"wAmt":4000,"pay":4,"fKd":2,"status":"WIN"},{"wAmt":4000,"pay":4,"fKd":2,"status":"WIN"},{"wAmt":6000,"pay":6,"fKd":4,"status":"WIN"},{"wAmt":6000,"pay":6,"fKd":4,"status":"WIN"},{"wAmt":6000,"pay":6,"fKd":4,"status":"WIN"},{"wAmt":6000,"pay":6,"fKd":4,"status":"WIN"},{"wAmt":6000,"pay":6,"fKd":4,"status":"WIN"},{"wAmt":6000,"pay":6,"fKd":4,"status":"WIN"},{"wAmt":6000,"pay":6,"fKd":4,"status":"WIN"},{"wAmt":8000,"pay":8,"fKd":6,"status":"WIN"},{"wAmt":8000,"pay":8,"fKd":6,"status":"WIN"},{"wAmt":8000,"pay":8,"fKd":6,"status":"WIN"},{"wAmt":8000,"pay":8,"fKd":6,"status":"WIN"},{"wAmt":8000,"pay":8,"fKd":6,"status":"WIN"},{"wAmt":8000,"pay":8,"fKd":6,"status":"WIN"},{"wAmt":10000,"pay":10,"fKd":8,"status":"WIN"},{"wAmt":10000,"pay":10,"fKd":8,"status":"WIN"},{"wAmt":10000,"pay":10,"fKd":8,"status":"WIN"},{"wAmt":10000,"pay":10,"fKd":8,"status":"WIN"},{"wAmt":10000,"pay":10,"fKd":8,"status":"WIN"},{"wAmt":10000,"pay":10,"fKd":8,"status":"WIN"},{"wAmt":18000,"pay":18,"fKd":11,"status":"WIN"},{"wAmt":18000,"pay":18,"fKd":11,"status":"WIN"},{"wAmt":18000,"pay":18,"fKd":11,"status":"WIN"},{"wAmt":18000,"pay":18,"fKd":11,"status":"WIN"},{"wAmt":18000,"pay":18,"fKd":11,"status":"WIN"},{"wAmt":30000,"pay":30,"fKd":14,"status":"WIN"},{"wAmt":30000,"pay":30,"fKd":14,"status":"WIN"},{"wAmt":30000,"pay":30,"fKd":14,"status":"WIN"},{"wAmt":80000,"pay":80,"fKd":18,"status":"WIN"},{"wAmt":220000,"pay":220,"fKd":23,"status":"WIN"},{"wAmt":18000,"pay":18,"fKd":11,"status":"WIN"},{"wAmt":18000,"pay":18,"fKd":11,"status":"WIN"},{"wAmt":18000,"pay":18,"fKd":11,"status":"WIN"},{"wAmt":18000,"pay":18,"fKd":11,"status":"WIN"},{"wAmt":18000,"pay":18,"fKd":11,"status":"WIN"},{"wAmt":18000,"pay":18,"fKd":11,"status":"WIN"},{"wAmt":18000,"pay":18,"fKd":11,"status":"WIN"},{"wAmt":7000,"pay":7,"fKd":5,"status":"WIN"}],"status":"WIN","skInf":{"skId":1,"score":1000000,"lvl":4,"per":0},"tiUtc":1622634779122}};
    const fish_log_raw_message = {message : fish_log};
    const expected_logs = require('./expected_logs/fish-character-skill.json')
    const fish_log_expected = [
        {
            "rawMsg": fish_log_raw_message,
            "msg": expected_logs,
            "transformVersion":"2.0",
            "_isValid":true
        }
    ]
    const fish_log_output = await FishResultV1.buildV1(fish_log, fish_log_raw_message);
    const fish_log_output_cloned = JSON.parse(JSON.stringify(fish_log_output));
    

    // console.log(`data: ${JSON.stringify(fish_log_output_cloned[0].msg)}`);

    fish_log_output.forEach( fishResultData => {
        compareRawMessage(fishResultData, fish_log_raw_message);
        testModelFish(fishResultData, SERVICE, funcName);
    })

    const differences = diff(fish_log_output_cloned, fish_log_expected);

    if (differences) {
        console.log(JSON.stringify(fish_log_output_cloned));

        runTestFail(SERVICE,funcName,differences);
    }

    runTestSuccess(SERVICE,funcName);
}

//FISH-BOMB

async function testFish_Bomb_43_Lose() {
    const funcName = `${SERVICE}${arguments.callee.name}`;

    const fish_log = {"ver":1,"cat":"fish","sId":"ktf_1992","iId":"1992","svId":"6830","act":"Bet","uId":"user1","dn":"Ktek U.1138","uTp":"USER","gKd":2,"dId":"6830_1","tiUtc":1622638775595,"psId":"0a6faa0e-3903-444c-a6d5-85f0c0559d2d","lTp":"Normal","conts":[{"bId":30,"bAmt":500,"fId":1628,"fKd":43,"fcate":"special-fish","payout":400,"status":"LOSE","wAmt":0,"frTy":2,"tiUtc":1622638772793,"skInf":{"skId":1,"prog":0.005,"score":25769.5,"lvl":2,"per":13.77},"cWallet":167802850,"cJPAmt":10041663},{"bId":30,"bAmt":500,"fId":1628,"fKd":43,"fcate":"special-fish","payout":400,"status":"LOSE","wAmt":0,"frTy":2,"tiUtc":1622638772945,"skInf":{"skId":1,"prog":0.005,"score":25772.5,"lvl":2,"per":13.77},"cWallet":167802350,"cJPAmt":10041663},{"bId":30,"bAmt":500,"fId":1628,"fKd":43,"fcate":"special-fish","payout":400,"status":"LOSE","wAmt":0,"frTy":2,"tiUtc":1622638773090,"skInf":{"skId":1,"prog":0.005,"score":25775.5,"lvl":2,"per":13.78},"cWallet":167801850,"cJPAmt":10041684},{"bId":30,"bAmt":500,"fId":1628,"fKd":43,"fcate":"special-fish","payout":400,"status":"LOSE","wAmt":0,"frTy":2,"tiUtc":1622638773233,"skInf":{"skId":1,"prog":0.005,"score":25778.5,"lvl":2,"per":13.78},"cWallet":167801350,"cJPAmt":10041684},{"bId":30,"bAmt":500,"fId":1628,"fKd":43,"fcate":"special-fish","payout":400,"status":"LOSE","wAmt":0,"frTy":2,"tiUtc":1622638773381,"skInf":{"skId":1,"prog":0.005,"score":25781.5,"lvl":2,"per":13.78},"cWallet":167800850,"cJPAmt":10041684},{"bId":30,"bAmt":500,"fId":1628,"fKd":43,"fcate":"special-fish","payout":400,"status":"LOSE","wAmt":0,"frTy":2,"tiUtc":1622638773527,"skInf":{"skId":1,"prog":0.005,"score":25784.5,"lvl":2,"per":13.78},"cWallet":167800350,"cJPAmt":10041684},{"bId":30,"bAmt":500,"fId":1628,"fKd":43,"fcate":"special-fish","payout":400,"status":"LOSE","wAmt":0,"frTy":2,"tiUtc":1622638773688,"skInf":{"skId":1,"prog":0.005,"score":25787.5,"lvl":2,"per":13.79},"cWallet":167799850,"cJPAmt":10041684},{"bId":30,"bAmt":500,"fId":1628,"fKd":43,"fcate":"special-fish","payout":400,"status":"LOSE","wAmt":0,"frTy":2,"tiUtc":1622638773883,"skInf":{"skId":1,"prog":0.005,"score":25790.5,"lvl":2,"per":13.79},"cWallet":167799350,"cJPAmt":10041684},{"bId":30,"bAmt":500,"fId":1628,"fKd":43,"fcate":"special-fish","payout":400,"status":"LOSE","wAmt":0,"frTy":2,"tiUtc":1622638773970,"skInf":{"skId":1,"prog":0.005,"score":25793.5,"lvl":2,"per":13.79},"cWallet":167798850,"cJPAmt":10041684},{"bId":30,"bAmt":500,"fId":1628,"fKd":43,"fcate":"special-fish","payout":400,"status":"LOSE","wAmt":0,"frTy":2,"tiUtc":1622638774119,"skInf":{"skId":1,"prog":0.005,"score":25796.5,"lvl":2,"per":13.8},"cWallet":167798350,"cJPAmt":10041684},{"bId":30,"bAmt":500,"fId":1628,"fKd":43,"fcate":"special-fish","payout":400,"status":"LOSE","wAmt":0,"frTy":2,"tiUtc":1622638774260,"skInf":{"skId":1,"prog":0.005,"score":25799.5,"lvl":2,"per":13.8},"cWallet":167797850,"cJPAmt":10041684},{"bId":30,"bAmt":500,"fId":1628,"fKd":43,"fcate":"special-fish","payout":400,"status":"LOSE","wAmt":0,"frTy":2,"tiUtc":1622638774411,"skInf":{"skId":1,"prog":0.005,"score":25802.5,"lvl":2,"per":13.8},"cWallet":167797350,"cJPAmt":10041684},{"bId":30,"bAmt":500,"fId":1628,"fKd":43,"fcate":"special-fish","payout":400,"status":"LOSE","wAmt":0,"frTy":2,"tiUtc":1622638774589,"skInf":{"skId":1,"prog":0.005,"score":25805.5,"lvl":2,"per":13.81},"cWallet":167796850,"cJPAmt":10041684},{"bId":30,"bAmt":500,"fId":1628,"fKd":43,"fcate":"special-fish","payout":400,"status":"LOSE","wAmt":0,"frTy":2,"tiUtc":1622638774712,"skInf":{"skId":1,"prog":0.005,"score":25808.5,"lvl":2,"per":13.81},"cWallet":167796350,"cJPAmt":10041684},{"bId":30,"bAmt":500,"fId":1628,"fKd":43,"fcate":"special-fish","payout":400,"status":"LOSE","wAmt":0,"frTy":2,"tiUtc":1622638774847,"skInf":{"skId":1,"prog":0.005,"score":25811.5,"lvl":2,"per":13.81},"cWallet":167795850,"cJPAmt":10041684},{"bId":30,"bAmt":500,"fId":1628,"fKd":43,"fcate":"special-fish","payout":400,"status":"LOSE","wAmt":0,"frTy":2,"tiUtc":1622638774994,"skInf":{"skId":1,"prog":0.005,"score":25814.5,"lvl":2,"per":13.81},"cWallet":167795350,"cJPAmt":10041684},{"bId":30,"bAmt":500,"fId":1628,"fKd":43,"fcate":"special-fish","payout":400,"status":"LOSE","wAmt":0,"frTy":2,"tiUtc":1622638775151,"skInf":{"skId":1,"prog":0.005,"score":25817.5,"lvl":2,"per":13.82},"cWallet":167794850,"cJPAmt":10041684},{"bId":30,"bAmt":500,"fId":1628,"fKd":43,"fcate":"special-fish","payout":400,"status":"LOSE","wAmt":0,"frTy":2,"tiUtc":1622638775302,"skInf":{"skId":1,"prog":0.005,"score":25820.5,"lvl":2,"per":13.82},"cWallet":167794350,"cJPAmt":10041684},{"bId":30,"bAmt":500,"fId":1628,"fKd":43,"fcate":"special-fish","payout":400,"status":"LOSE","wAmt":0,"frTy":2,"tiUtc":1622638775439,"skInf":{"skId":1,"prog":0.005,"score":25823.5,"lvl":2,"per":13.82},"cWallet":167793850,"cJPAmt":10041684},{"bId":30,"bAmt":500,"fId":1628,"fKd":43,"fcate":"special-fish","payout":400,"status":"LOSE","wAmt":0,"frTy":2,"tiUtc":1622638775594,"skInf":{"skId":1,"prog":0.005,"score":25826.5,"lvl":2,"per":13.83},"cWallet":167793350,"cJPAmt":10041684}]};
    const fish_log_raw_message = {message : fish_log};
    const fish_log_expected = require('./expected_logs/fish-bomb-lose.json');
    const fish_log_output = await FishResultV1.buildV1(fish_log, fish_log_raw_message);
    const fish_log_output_cloned = JSON.parse(JSON.stringify(fish_log_output));
    

    // console.log(`data: ${JSON.stringify(fish_log_output_cloned)}`);

    fish_log_output.forEach( fishResultData => {
        compareRawMessage(fishResultData, fish_log_raw_message);
        testModelFish(fishResultData, SERVICE, funcName);
    })

    const differences = diff(fish_log_output_cloned, fish_log_expected);

    if (differences) {
        console.log(JSON.stringify(fish_log_output_cloned));
        runTestFail(SERVICE,funcName,differences);
    }

    runTestSuccess(SERVICE,funcName);
}

async function testFish_Bomb_43_Win() {
    const funcName = `${SERVICE}${arguments.callee.name}`;

    const fish_log = {"ver":1,"cat":"fish","sId":"ktf_1992","iId":"1992","svId":"6830","act":"Bet","uId":"user1","dn":"Ktek U.1138","uTp":"USER","gKd":2,"dId":"6830_1","tiUtc":1622637464866,"psId":"7eb6ad4a-abe5-4b85-b9e0-070bb5dde6cc","lTp":"Normal","conts":[{"bId":180,"bAmt":50000,"fId":763,"fKd":43,"fcate":"special-fish","payout":400,"status":"WIN","wAmt":0,"frTy":2,"tiUtc":1622637464865,"skInf":{"skId":1,"prog":0.005,"score":8532.5,"lvl":1,"per":71.1},"cWallet":141475350,"cJPAmt":10035621,"sklRward":[{"id":43,"count":1}]}]};
    const fish_log_raw_message = {message : fish_log};
    const fish_log_expected = require('./expected_logs/fish-bomb-43-win.json');
    const fish_log_output = await FishResultV1.buildV1(fish_log, fish_log_raw_message);
    const fish_log_output_cloned = JSON.parse(JSON.stringify(fish_log_output));
    

    // console.log(`data: ${JSON.stringify(fish_log_output_cloned[0].msg)}`);

    fish_log_output.forEach( fishResultData => {
        compareRawMessage(fishResultData, fish_log_raw_message);
        testModelFish(fishResultData, SERVICE, funcName);
    })

    const differences = diff(fish_log_output_cloned, fish_log_expected);

    if (differences) {
        console.log(JSON.stringify(fish_log_output_cloned));
        runTestFail(SERVICE,funcName,differences);
    }

    runTestSuccess(SERVICE,funcName);
}

/* 
    TODO: Update pay -> payout  * 
*/
async function testFish_Bomb_43_Skill_Effect() {
    const funcName = `${SERVICE}${arguments.callee.name}`;

    const fish_log = {"ver":1,"cat":"fish","sId":"ktf_1992","iId":"1992","svId":"6800","act":"Bet","uId":"user1","dn":"USER 1","uTp":"USER","gKd":2,"dId":"6800_1","tiUtc":1627382966584,"psId":"535210e1-4056-48fe-b457-175d439932a6","lTp":"Bomb","cont":{"bAmt":500,"mulRe":200,"wAmt":125000,"frTy":3,"bId":30,"fKd":43,"dt":[{"wAmt":1000,"pay":2,"payout":2,"fKd":0,"status":"WIN"},{"wAmt":1000,"pay":2,"payout":2,"fKd":0,"status":"WIN"},{"wAmt":1000,"pay":2,"payout":2,"fKd":0,"status":"WIN"},{"wAmt":1000,"pay":2,"payout":2,"fKd":0,"status":"WIN"},{"wAmt":1000,"pay":2,"payout":2,"fKd":0,"status":"WIN"},{"wAmt":1000,"pay":2,"payout":2,"fKd":0,"status":"WIN"},{"wAmt":1000,"pay":2,"payout":2,"fKd":0,"status":"WIN"},{"wAmt":1000,"pay":2,"payout":2,"fKd":0,"status":"WIN"},{"wAmt":1000,"pay":2,"payout":2,"fKd":0,"status":"WIN"},{"wAmt":1000,"pay":2,"payout":2,"fKd":0,"status":"WIN"},{"wAmt":1000,"pay":2,"payout":2,"fKd":0,"status":"WIN"},{"wAmt":1000,"pay":2,"payout":2,"fKd":0,"status":"WIN"},{"wAmt":1000,"pay":2,"payout":2,"fKd":0,"status":"WIN"},{"wAmt":1000,"pay":2,"payout":2,"fKd":0,"status":"WIN"},{"wAmt":2000,"pay":4,"payout":4,"fKd":2,"status":"WIN"},{"wAmt":2000,"pay":4,"payout":4,"fKd":2,"status":"WIN"},{"wAmt":2000,"pay":4,"payout":4,"fKd":2,"status":"WIN"},{"wAmt":2000,"pay":4,"payout":4,"fKd":2,"status":"WIN"},{"wAmt":2000,"pay":4,"payout":4,"fKd":2,"status":"WIN"},{"wAmt":2000,"pay":4,"payout":4,"fKd":2,"status":"WIN"},{"wAmt":2000,"pay":4,"payout":4,"fKd":2,"status":"WIN"},{"wAmt":2000,"pay":4,"payout":4,"fKd":2,"status":"WIN"},{"wAmt":2000,"pay":4,"payout":4,"fKd":2,"status":"WIN"},{"wAmt":2000,"pay":4,"payout":4,"fKd":2,"status":"WIN"},{"wAmt":2500,"pay":5,"payout":5,"fKd":3,"status":"WIN"},{"wAmt":2500,"pay":5,"payout":5,"fKd":3,"status":"WIN"},{"wAmt":2500,"pay":5,"payout":5,"fKd":3,"status":"WIN"},{"wAmt":2500,"pay":5,"payout":5,"fKd":3,"status":"WIN"},{"wAmt":2500,"pay":5,"payout":5,"fKd":3,"status":"WIN"},{"wAmt":2500,"pay":5,"payout":5,"fKd":3,"status":"WIN"},{"wAmt":2500,"pay":5,"payout":5,"fKd":3,"status":"WIN"},{"wAmt":3500,"pay":7,"payout":7,"fKd":5,"status":"WIN"},{"wAmt":3500,"pay":7,"payout":7,"fKd":5,"status":"WIN"},{"wAmt":3500,"pay":7,"payout":7,"fKd":5,"status":"WIN"},{"wAmt":3500,"pay":7,"payout":7,"fKd":5,"status":"WIN"},{"wAmt":3500,"pay":7,"payout":7,"fKd":5,"status":"WIN"},{"wAmt":4500,"pay":9,"payout":9,"fKd":7,"status":"WIN"},{"wAmt":0,"pay":20,"payout":20,"fKd":12,"status":"LOSE"},{"wAmt":0,"pay":20,"payout":20,"fKd":12,"status":"LOSE"},{"wAmt":0,"pay":25,"payout":25,"fKd":13,"status":"LOSE"},{"wAmt":0,"pay":25,"payout":25,"fKd":13,"status":"LOSE"},{"wAmt":0,"pay":50,"payout":50,"fKd":16,"status":"LOSE"},{"wAmt":0,"pay":50,"payout":50,"fKd":16,"status":"LOSE"},{"wAmt":25000,"pay":50,"payout":50,"fKd":16,"status":"WIN"},{"wAmt":25000,"pay":50,"payout":50,"fKd":16,"status":"WIN"},{"wAmt":0,"pay":150,"payout":150,"fKd":21,"status":"LOSE"},{"wAmt":0,"pay":160,"payout":160,"fKd":20,"status":"LOSE"},{"wAmt":0,"pay":200,"payout":200,"fKd":20,"status":"LOSE"},{"wAmt":0,"pay":200,"payout":200,"fKd":20,"status":"LOSE"},{"wAmt":0,"pay":220,"payout":220,"fKd":23,"status":"LOSE"},{"wAmt":0,"pay":300,"payout":300,"fKd":25,"status":"LOSE"},{"wAmt":1500,"pay":3,"payout":3,"fKd":1,"status":"WIN"}],"status":"WIN","tiUtc":1627382966583,"cWallet":122993673993,"cJPAmt":10356360}};
    const fish_log_raw_message = {message : fish_log};
    const fish_log_expected = require('./expected_logs/fish-bomb-43-skill-effect.json');
    const fish_log_output = await FishResultV1.buildV1(fish_log, fish_log_raw_message);
    const fish_log_output_cloned = JSON.parse(JSON.stringify(fish_log_output));
    

    // console.log(`data: ${JSON.stringify(fish_log_output_cloned[0].msg)}`);

    fish_log_output.forEach( fishResultData => {
        compareRawMessage(fishResultData, fish_log_raw_message);
        testModelFish(fishResultData, SERVICE, funcName);
    })

    const differences = diff(fish_log_output_cloned, fish_log_expected);

    if (differences) {
        console.log(JSON.stringify(fish_log_output_cloned))
        runTestFail(SERVICE,funcName,differences);
    }

    runTestSuccess(SERVICE,funcName);
}

//KRAKEN

async function testKrakenLose() {
    const funcName = `${SERVICE}${arguments.callee.name}`;

    const fish_log = {"ver":1,"cat":"fish","sId":"ktf_1992","iId":"1992","svId":"6830","act":"Bet","uId":"user1","dn":"Ktek U.1138","uTp":"USER","gKd":2,"dId":"6830_1","tiUtc":1622638922943,"psId":"0a6faa0e-3903-444c-a6d5-85f0c0559d2d","lTp":"Normal","conts":[{"bId":30,"bAmt":500,"fId":1976,"fKd":60,"fcate":"boss-kraken","payout":0,"status":"LOSE","wAmt":0,"frTy":2,"tiUtc":1622638911053,"skInf":{"skId":1,"prog":0.005,"score":26507.5,"lvl":2,"per":14.51},"cWallet":168191850,"cJPAmt":10042417},{"bId":30,"bAmt":500,"fId":1976,"fKd":60,"fcate":"boss-kraken","payout":0,"status":"LOSE","wAmt":0,"frTy":2,"tiUtc":1622638911154,"skInf":{"skId":1,"prog":0.005,"score":26510.5,"lvl":2,"per":14.51},"cWallet":168191350,"cJPAmt":10042417},{"bId":30,"bAmt":500,"fId":1976,"fKd":60,"fcate":"boss-kraken","payout":0,"status":"LOSE","wAmt":0,"frTy":2,"tiUtc":1622638911279,"skInf":{"skId":1,"prog":0.005,"score":26513.5,"lvl":2,"per":14.51},"cWallet":168190850,"cJPAmt":10042417},{"bId":30,"bAmt":500,"fId":1976,"fKd":60,"fcate":"boss-kraken","payout":0,"status":"LOSE","wAmt":0,"frTy":2,"tiUtc":1622638911449,"skInf":{"skId":1,"prog":0.005,"score":26516.5,"lvl":2,"per":14.52},"cWallet":168190350,"cJPAmt":10042417},{"bId":30,"bAmt":500,"fId":1976,"fKd":60,"fcate":"boss-kraken","payout":0,"status":"LOSE","wAmt":0,"frTy":2,"tiUtc":1622638911596,"skInf":{"skId":1,"prog":0.005,"score":26519.5,"lvl":2,"per":14.52},"cWallet":168189850,"cJPAmt":10042417},{"bId":30,"bAmt":500,"fId":1976,"fKd":60,"fcate":"boss-kraken","payout":0,"status":"LOSE","wAmt":0,"frTy":2,"tiUtc":1622638911732,"skInf":{"skId":1,"prog":0.005,"score":26522.5,"lvl":2,"per":14.52},"cWallet":168189350,"cJPAmt":10042417},{"bId":30,"bAmt":500,"fId":1976,"fKd":60,"fcate":"boss-kraken","payout":0,"status":"LOSE","wAmt":0,"frTy":2,"tiUtc":1622638911880,"skInf":{"skId":1,"prog":0.005,"score":26525.5,"lvl":2,"per":14.53},"cWallet":168188850,"cJPAmt":10042417},{"bId":30,"bAmt":500,"fId":1976,"fKd":60,"fcate":"boss-kraken","payout":0,"status":"LOSE","wAmt":0,"frTy":2,"tiUtc":1622638912031,"skInf":{"skId":1,"prog":0.005,"score":26528.5,"lvl":2,"per":14.53},"cWallet":168188350,"cJPAmt":10042417},{"bId":30,"bAmt":500,"fId":1976,"fKd":60,"fcate":"boss-kraken","payout":0,"status":"LOSE","wAmt":0,"frTy":2,"tiUtc":1622638912173,"skInf":{"skId":1,"prog":0.005,"score":26531.5,"lvl":2,"per":14.53},"cWallet":168187850,"cJPAmt":10042417},{"bId":30,"bAmt":500,"fId":1976,"fKd":60,"fcate":"boss-kraken","payout":0,"status":"LOSE","wAmt":0,"frTy":2,"tiUtc":1622638912366,"skInf":{"skId":1,"prog":0.005,"score":26534.5,"lvl":2,"per":14.53},"cWallet":168187350,"cJPAmt":10042417},{"bId":30,"bAmt":500,"fId":1976,"fKd":60,"fcate":"boss-kraken","payout":0,"status":"LOSE","wAmt":0,"frTy":0,"tiUtc":1622638913239,"skInf":{"skId":1,"prog":0.005,"score":26537.5,"lvl":2,"per":14.54},"cWallet":168186850,"cJPAmt":10042417}]};
    const fish_log_raw_message = {message : fish_log};
    const fish_log_expected = require('./expected_logs/fish-kraken-lose.json');
    const fish_log_output = await FishResultV1.buildV1(fish_log, fish_log_raw_message);
    const fish_log_output_cloned = JSON.parse(JSON.stringify(fish_log_output));
    

    // console.log(`data: ${JSON.stringify(fish_log_output_cloned)}`);

    fish_log_output.forEach( fishResultData => {
        compareRawMessage(fishResultData, fish_log_raw_message);
        testModelFish(fishResultData, SERVICE, funcName);
    })

    const differences = diff(fish_log_output_cloned, fish_log_expected);

    if (differences) {
        console.log(JSON.stringify(fish_log_output_cloned))
        runTestFail(SERVICE,funcName,differences);
    }

    runTestSuccess(SERVICE,funcName);
}

//Include item and jackpot
async function testKrakenWin() {
    const funcName = `${SERVICE}${arguments.callee.name}`;

    const fish_log = {"ver":1,"cat":"fish","sId":"ktf_1992","iId":"1992","svId":"6830","act":"Bet","uId":"user1","dn":"Ktek U.1138","uTp":"USER","gKd":2,"dId":"6830_1","tiUtc":1622641637025,"psId":"e0322e29-b352-4b68-9465-1ebf6f39f529","lTp":"Normal","conts":[{"bId":180,"bAmt":50000,"fId":4302,"fKd":60,"fcate":"boss-kraken","payout":0,"status":"LOSE","wAmt":200000,"frTy":2,"tiUtc":1622641626850,"skInf":{"skId":1,"prog":0.005,"score":37037.5,"lvl":2,"per":25.04},"cWallet":180386850,"cJPAmt":10048125,"items":[{"id":"coin","refItem":"bullet","type":0,"count":1,"unitAmount":200000,"amount":200000}]}],"kafkaInfo":{"key":"default","offset":1269101,"partition":0,"timestamp":1622641637025,"topic":"staging-fish-v2"}};
    const fish_log_raw_message = {message : fish_log};
    const fish_log_expected = require('./expected_logs/fish-kraken-win.json');
    const fish_log_output = await FishResultV1.buildV1(fish_log, fish_log_raw_message);
    const fish_log_output_cloned = JSON.parse(JSON.stringify(fish_log_output));
    

    // console.log(`data: ${JSON.stringify(fish_log_output_cloned)}`);

    fish_log_output.forEach( fishResultData => {
        compareRawMessage(fishResultData, fish_log_raw_message);
        testModelFish(fishResultData, SERVICE, funcName);
    })

    const differences = diff(fish_log_output_cloned, fish_log_expected);

    if (differences) {
        console.log(JSON.stringify(fish_log_output_cloned))
        runTestFail(SERVICE,funcName,differences);
    }

    runTestSuccess(SERVICE,funcName);
}

//NOAH
async function testNoahEndSession() {
    const funcName = `${SERVICE}${arguments.callee.name}`;

    const fish_log = {"lTp":"NoahEndSession","ver":1,"cat":"fish","sId":"ktf_1992","iId":"1992","svId":"6830","act":"Bet","cont":{"noahId":"14607a56-fc09-4896-96ec-103bf7e71e79","fid":6323,"fkd":50,"startTime":1622635918434,"endTime":1622635938468,"levelGet":[{"level":1,"beginMultiple":101,"currentMultiple":101,"totalHit":1,"totalBet":25000,"startTime":1622635938468,"userBetDetails":{"user1":{"170":1}},"endTime":1622635938468}],"winInfo":{"uid":"user1","bid":170,"bAmt":25000,"currentMultiple":101,"currentLevel":1,"totalUserHit":1,"winAmount":2525000},"totalHit":1,"totalBet":25000,"currentMultiple":101,"currentLevel":1},"gKd":2,"dId":"6830_1"};
    const fish_log_raw_message = {message : fish_log};
    const fish_log_expected = 
        {
            "rawMsg": fish_log_raw_message,
            "msg": {"serviceId":"1992","tableType":"vip","tableId":"6830_1","noahId":"14607a56-fc09-4896-96ec-103bf7e71e79","fishId":6323,"refFishId":50,"startTime":1622635918434,"endTime":1622635938468,"totalHit":1,"totalBet":25000,"multiple":101,"level":1,"status":"die","formatVersion":"1-1","levelInfo":[{"level":1,"beginMutiple":101,"currentMutiple":101,"totalHit":1,"totalBet":25000,"startTime":1622635938468,"endTime":1622635938468}],"userInfo":[{"userId":"user1","levelInfo":[{"level":1,"totalHit":1,"betInfo":[{"betId":"170","count":1}]}]}],"winInfo":{"userId":"user1","betId":170,"betAmount":25000,"currentMultiple":101,"currentLevel":1,"totalUserHit":1,"winAmount":2525000},"isSkipped":false},
            "transformVersion":"2.0",
            "_isValid":true
        };
    
    const fish_log_output = await FishNoahEndSessionModel.build(fish_log, fish_log_raw_message);
    const fish_log_output_cloned = JSON.parse(JSON.stringify(fish_log_output));
    

    // console.log(`data: ${JSON.stringify(fish_log_output_cloned.msg)}`);

    compareRawMessage(fish_log_output, fish_log_raw_message);

    const differences = diff(fish_log_output_cloned, fish_log_expected);

    if (differences) {
        runTestFail(SERVICE,funcName,differences);
    }

    runTestSuccess(SERVICE,funcName);
}

//EVENT 21 EXCHANGE
async function testEventXmas21Exchange() {
    const funcName = `${SERVICE}${arguments.callee.name}`;

    const normal_fish_1_1 = {"ver":1,"cat":"fish","sId":"ktf_1992","iId":"1992","svId":"3800","act":"event","uId":"user1","dn":"Lâm Chấn Thương","uTp":"USER","tiUtc":1630985202070,"lTp":"EventXmas21Exchange","cont":{"listExchange":[{"combineId":1,"listItem":[9,9],"wAmt":200000}]}};
    const normal_fish_1_1_raw_message = {message : normal_fish_1_1};
    const normal_fish_1_1_expected = require('./expected_logs/event-xmas21-exchange.json');
    const normal_fish_1_1_output = await FishResultV1.buildV1(normal_fish_1_1, normal_fish_1_1_raw_message);
    const normal_fish_1_1_output_cloned = JSON.parse(JSON.stringify(normal_fish_1_1_output));

    const differences = diff(normal_fish_1_1_output_cloned, normal_fish_1_1_expected);

    if (differences) {
        console.log(JSON.stringify(normal_fish_1_1_output_cloned));
        runTestFail(SERVICE,funcName,differences);
    }

    runTestSuccess(SERVICE,funcName)
}

async function testEventXmas21ExchangeLSH() {
    const funcName = `${SERVICE}${arguments.callee.name}`;

    const normal_fish_1_1 = {"ver":1,"cat":"fish","sId":"ktf_1992","iId":"1992","svId":"3800","act":"event","uId":"user1","dn":"Lâm Chấn Thương","uTp":"USER","tiUtc":1630985202070,"lTp":"EventXmas21Exchange","cont":{"listExchange":[{"combineId":1,"listItem":[9,9],"wAmt":200000}]}};
    const normal_fish_1_1_raw_message = {message : normal_fish_1_1};
    const normal_fish_1_1_expected = require('./expected_logs/history-event-xmas21-exchange.json');
    const normal_fish_1_1_output = await FishEventXmas21ExchangeModel.build(normal_fish_1_1, normal_fish_1_1_raw_message);
    const normal_fish_1_1_output_cloned = JSON.parse(JSON.stringify(normal_fish_1_1_output));

    const differences = diff(normal_fish_1_1_output_cloned, normal_fish_1_1_expected);

    if (differences) {
        console.log(JSON.stringify(normal_fish_1_1_output_cloned));
        runTestFail(SERVICE,funcName,differences);
    }

    runTestSuccess(SERVICE,funcName)
}


async function runTest() {
    console.log('\n===== Begin Unit Test Fish 1992 =====\n');
    await testNormalFishLose();
    await testNormalFishWin();
    await testFish_Bomb_43_Lose();
    await testFish_Bomb_43_Win();
    await testFish_Bomb_43_Skill_Effect();
    await testBountyFishWin();
    await testCharacterSkill();
    await testNoahEndSession();
    await testKrakenLose();
    await testKrakenWin();
    await testEventXmas21Exchange();
    await testEventXmas21ExchangeLSH();
}

// runTest();

module.exports = {
    runTest
}