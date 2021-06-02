var diff = require('deep-diff');
const testUtil = require('../../../common/test-util');

const FishResultV1 = require('../../../../src/services/command/model/fish-v1/fish-result.model');
const FishNoahEndSessionModel = require('../../../../src/services/command/model/fish-v1/fish-noah-end-session.model');
const userService = require('../../../../src/services/user-service');

const expected_logs_bomb_lose = require('./expected_logs/1992-expected-bomb-lose.logs.json');
const expected_logs_kraken_lose = require('./expected_logs/1992-expected-kraken-lose.logs.json');

userService.setCached({userId: 'user1', userType : 'USER', brandId : 'xxx', displayName : 'USER 1'});

function runTestSuccess(testcase) {
    console.log(`test-fish-result-1992 -> ${testcase}: \x1b[32m Passed! \x1b[0m`);

}

function runTestFail(testcase,differences) {
    console.log(`test-fish-result-1992 -> ${testcase}: \x1b[31m Fail! \x1b[0m`);
    console.log(differences);
    process.exit();

}

async function testNormalFishLose() {
    const funcName = arguments.callee.name;

    const fish_log = {"ver":1,"cat":"fish","sId":"ktf_1992","iId":"1992","svId":"5800","act":"Bet","uId":"user1","dn":"USER 1","uTp":"USER","gKd":1,"dId":"5800_2","psId":"1ece2e21-b067-46ae-b821-ed93e0e09f5c","lTp":"Normal","conts":[{"bId":90,"bAmt":10000,"fId":130497,"fKd":1,"fcate":"normal-fish","payout":3,"status":"LOSE","wAmt":0,"frTy":3,"tiUtc":1616518042066,"skInf":{"skId":3,"prog":0.5,"score":240730,"lvl":3,"per":14.07}}]};

    const fish_log_raw_message = {message : fish_log};
    const fish_log_expected = [
        {
            "rawMsg": fish_log_raw_message,
            "msg": {"serviceId":"1992","sessionId":"1ece2e21-b067-46ae-b821-ed93e0e09f5c","sessionStatus":"lose","fishStatus":"lose","sessionType":"bullet","timestamp":1616518042066,"totalBullet":1,"userId":"user1","refFishId":1,"winAmount":0,"betAmount":10000,"winloss":-10000,"tableType":"normal","tableId":"5800_2","fireType":3,"userType":"user","displayName":"USER 1","userBrand":"xxx","betIdsAggs":[{"betId":90,"count":1}],"fishIds":[1],"winFishDetails":[],"jpWinAmount":0,"formatVersion":"1-0","userInfo":{"userId":"user1","userType":"user","userBrand":"xxx","displayName":"USER 1"},"betInfo":[{"betId":90,"type":"bullet","unitAmount":10000,"amount":10000,"fishId":1,"fishCount":1}],"winInfo":[],"isSkipped":false,"gameKind":1},
            "transformVersion":"2.0",
            "_isValid":true
        }
    ]
    const fish_log_output = await FishResultV1.buildV1(fish_log, fish_log_raw_message);
    const fish_log_output_cloned = JSON.parse(JSON.stringify(fish_log_output));
    
    fish_log_output.forEach( fishResultData => {
        testUtil.compareRawMessage(fishResultData, fish_log_raw_message);
    })

    const differences = diff(fish_log_output_cloned, fish_log_expected);

    if (differences) {
        runTestFail(funcName,differences);
    }
    runTestSuccess('testNormalFishLose')
}


async function testNormalFishWin() {
    const funcName = arguments.callee.name;
    const fish_log = {"ver":1,"cat":"fish","sId":"ktf_1992","iId":"1992","svId":"5830","act":"Bet","uId":"user1","dn":"USER 1","uTp":"USER","gKd":1,"dId":"5830_1","tiUtc":1622624800418,"psId":"4896d71e-59b3-4463-95b8-5d28127fa5c9","lTp":"Normal","conts":[{"bId":90,"bAmt":10000,"fId":509,"fKd":23,"fcate":"normal-fish","payout":220,"status":"WIN","wAmt":2200000,"frTy":0,"tiUtc":1622624800417,"skInf":{"skId":1,"prog":0.005,"score":100,"lvl":1,"per":0.83},"cWallet":102210000,"cJPAmt":0}]};
    const fish_log_raw_message = {message : fish_log};
    const fish_log_expected = [
        {
            "rawMsg": fish_log_raw_message,
            "msg": {"serviceId":"1992","sessionId":"4896d71e-59b3-4463-95b8-5d28127fa5c9","sessionStatus":"win","fishStatus":"win","sessionType":"bullet","timestamp":1622624800417,"totalBullet":1,"userId":"user1","refFishId":23,"winAmount":2200000,"betAmount":10000,"winloss":2190000,"tableType":"normal","tableId":"5830_1","fireType":0,"userType":"user","displayName":"USER 1","userBrand":"xxx","betIdsAggs":[{"betId":90,"count":1}],"fishIds":[23],"winFishDetails":[{"fishId":23,"winAmount":0,"betId":90,"betAmount":10000}],"jpWinAmount":0,"formatVersion":"1-0","userInfo":{"userId":"user1","userType":"user","userBrand":"xxx","displayName":"USER 1"},"betInfo":[{"betId":90,"type":"bullet","unitAmount":10000,"amount":10000,"fishId":23,"fishCount":1}],"winInfo":[{"betId":90,"subTypes":{"subType1":"unknown","subType2":"unknown","subType3":"unknown","subType4":"unknown"},"type":"bullet","count":0,"fishId":23,"fishStatus":"win","unitAmount":2200000,"amount":2200000,"totalAmount":2200000,"totalRewardAmount":0,"itemRewards":[],"skillRewards":[],"jackpotRewards":[],"eventRewards":[],"fishCount":1}],"isSkipped":false,"gameKind":1},
            "transformVersion":"2.0",
            "_isValid":true
        }
    ]
    const fish_log_output = await FishResultV1.buildV1(fish_log, fish_log_raw_message);
    const fish_log_output_cloned = JSON.parse(JSON.stringify(fish_log_output));
    

    // console.log(`data: ${JSON.stringify(fish_log_output_cloned[0].msg)}`);
    fish_log_output.forEach( fishResultData => {
        testUtil.compareRawMessage(fishResultData, fish_log_raw_message);
    })

    const differences = diff(fish_log_output_cloned, fish_log_expected);

    if (differences) {
        runTestFail(funcName,differences);
    }
    runTestSuccess(funcName);
}

//BOUNTY FISH with Full Item
async function testBountyFishWin() {
    const funcName = arguments.callee.name;

    const fish_log = {"ver":1,"cat":"fish","sId":"ktf_1992","iId":"1992","svId":"6830","act":"Bet","uId":"user1","dn":"USER 1","uTp":"USER","gKd":2,"dId":"6830_1","tiUtc":1622626377838,"psId":"af587a7d-580f-42aa-a8f3-1b8fffc93b07","lTp":"Normal","conts":[{"bId":180,"bAmt":50000,"fId":77,"fKd":25,"fcate":"normal-fish","payout":300,"status":"WIN","wAmt":15000000,"frTy":2,"tiUtc":1622626373835,"skInf":{"skId":1,"prog":0.005,"score":350,"lvl":1,"per":2.92},"cWallet":118660000,"cJPAmt":10076595,"eIn":{"id":"3c9fe0fd-8370-4389-83a4-5b983dae3893","type":"bounty","level":3,"status":3,"fishKind":25,"minBet":1500,"reward":1500000,"bountyId":6,"startTime":1622626245002,"endTime":1622626425002,"totalTime":180000,"wAmt":1500000},"items":[{"id":"bounty-meat","type":"","unitAmount":999650,"amount":999650,"count":1},{"id":"bounty-dark-fruit","type":2,"unitAmount":10000000,"amount":10000000,"count":1},{"id":"bounty-dark-fruit","type":4,"unitAmount":1000000,"amount":1000000,"count":1},{"id":"bounty-bomb","type":"","unitAmount":"","amount":"","count":1}]}]};
    const fish_log_raw_message = {message : fish_log};
    const fish_log_expected = [
        {
            "rawMsg": fish_log_raw_message,
            "msg": {"serviceId":"1992","sessionId":"af587a7d-580f-42aa-a8f3-1b8fffc93b07","sessionStatus":"win","fishStatus":"win","sessionType":"bullet","timestamp":1622626373835,"totalBullet":1,"userId":"user1","refFishId":25,"winAmount":27500000,"betAmount":50000,"winloss":27450000,"tableType":"vip","tableId":"6830_1","fireType":2,"userType":"user","displayName":"USER 1","userBrand":"xxx","betIdsAggs":[{"betId":180,"count":1}],"fishIds":[25],"winFishDetails":[{"fishId":25,"winAmount":0,"betId":180,"betAmount":50000}],"jpWinAmount":0,"formatVersion":"1-0","userInfo":{"userId":"user1","userType":"user","userBrand":"xxx","displayName":"USER 1"},"betInfo":[{"betId":180,"type":"bullet","unitAmount":50000,"amount":50000,"fishId":25,"fishCount":1}],"winInfo":[{"betId":180,"subTypes":{"subType1":"unknown","subType2":"unknown","subType3":"unknown","subType4":"unknown"},"type":"bullet","count":0,"fishId":25,"fishStatus":"win","unitAmount":15000000,"amount":15000000,"totalAmount":27500000,"totalRewardAmount":12500000,"itemRewards":[{"id":"bounty-meat","refItem":"unknown","type":"unknown","unitAmount":999650,"amount":999650,"count":1},{"id":"bounty-dark-fruit","refItem":"unknown","type":2,"unitAmount":10000000,"amount":10000000,"count":1},{"id":"bounty-dark-fruit","refItem":"unknown","type":4,"unitAmount":1000000,"amount":1000000,"count":1},{"id":"bounty-bomb","refItem":"unknown","type":"unknown","unitAmount":0,"amount":0,"count":1}],"skillRewards":[],"jackpotRewards":[],"eventRewards":[{"id":"3c9fe0fd-8370-4389-83a4-5b983dae3893","type":"bounty","level":3,"status":3,"fishKind":25,"minBet":1500,"reward":1500000,"wAmt":1500000,"startTime":1622626245002,"endTime":1622626425002,"totalTime":180000,"bountyId":6}],"fishCount":1}],"isSkipped":false,"gameKind":2},
            "transformVersion":"2.0",
            "_isValid":true
        }
    ]
    const fish_log_output = await FishResultV1.buildV1(fish_log, fish_log_raw_message);
    const fish_log_output_cloned = JSON.parse(JSON.stringify(fish_log_output));
    

    // console.log(`data: ${JSON.stringify(fish_log_output_cloned[0].msg)}`);

    fish_log_output.forEach( fishResultData => {
        testUtil.compareRawMessage(fishResultData, fish_log_raw_message);
    })

    const differences = diff(fish_log_output_cloned, fish_log_expected);

    if (differences) {
        runTestFail(funcName,differences);
    }
    runTestSuccess(funcName);
}

// async function testBountyFishLose() {
//     const funcName = arguments.callee.name;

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
//         testUtil.compareRawMessage(fishResultData, fish_log_raw_message);
//     })

//     const differences = diff(fish_log_output_cloned, fish_log_expected);

//     if (differences) {
//         runTestFail(funcName,differences);
//     }
//     runTestSuccess(funcName);
// }

//CHARACTER-SKILL
async function testCharacterSkill() {
    const funcName = arguments.callee.name;

    const fish_log = {"ver":1,"cat":"fish","sId":"ktf_1992","iId":"1992","svId":"6830","act":"Bet","uId":"user1","dn":"Ktek U.1138","uTp":"USER","gKd":2,"dId":"6830_1","tiUtc":1622634779123,"psId":"67e3de39-29de-4a48-bb43-dacbd66dcc29","lTp":"Skill","cont":{"bAmt":1000,"mulRe":1000,"scrUse":1000000,"lvlUse":3,"wAmt":890000,"bId":1000,"skId":1,"skNa":"LUFFY","dt":[{"wAmt":2000,"pay":2,"fKd":0,"status":"WIN"},{"wAmt":2000,"pay":2,"fKd":0,"status":"WIN"},{"wAmt":2000,"pay":2,"fKd":0,"status":"WIN"},{"wAmt":2000,"pay":2,"fKd":0,"status":"WIN"},{"wAmt":2000,"pay":2,"fKd":0,"status":"WIN"},{"wAmt":2000,"pay":2,"fKd":0,"status":"WIN"},{"wAmt":2000,"pay":2,"fKd":0,"status":"WIN"},{"wAmt":2000,"pay":2,"fKd":0,"status":"WIN"},{"wAmt":2000,"pay":2,"fKd":0,"status":"WIN"},{"wAmt":2000,"pay":2,"fKd":0,"status":"WIN"},{"wAmt":2000,"pay":2,"fKd":0,"status":"WIN"},{"wAmt":2000,"pay":2,"fKd":0,"status":"WIN"},{"wAmt":2000,"pay":2,"fKd":0,"status":"WIN"},{"wAmt":2000,"pay":2,"fKd":0,"status":"WIN"},{"wAmt":2000,"pay":2,"fKd":0,"status":"WIN"},{"wAmt":2000,"pay":2,"fKd":0,"status":"WIN"},{"wAmt":2000,"pay":2,"fKd":0,"status":"WIN"},{"wAmt":2000,"pay":2,"fKd":0,"status":"WIN"},{"wAmt":2000,"pay":2,"fKd":0,"status":"WIN"},{"wAmt":2000,"pay":2,"fKd":0,"status":"WIN"},{"wAmt":3000,"pay":3,"fKd":1,"status":"WIN"},{"wAmt":3000,"pay":3,"fKd":1,"status":"WIN"},{"wAmt":3000,"pay":3,"fKd":1,"status":"WIN"},{"wAmt":3000,"pay":3,"fKd":1,"status":"WIN"},{"wAmt":3000,"pay":3,"fKd":1,"status":"WIN"},{"wAmt":3000,"pay":3,"fKd":1,"status":"WIN"},{"wAmt":3000,"pay":3,"fKd":1,"status":"WIN"},{"wAmt":3000,"pay":3,"fKd":1,"status":"WIN"},{"wAmt":3000,"pay":3,"fKd":1,"status":"WIN"},{"wAmt":3000,"pay":3,"fKd":1,"status":"WIN"},{"wAmt":3000,"pay":3,"fKd":1,"status":"WIN"},{"wAmt":3000,"pay":3,"fKd":1,"status":"WIN"},{"wAmt":3000,"pay":3,"fKd":1,"status":"WIN"},{"wAmt":4000,"pay":4,"fKd":2,"status":"WIN"},{"wAmt":4000,"pay":4,"fKd":2,"status":"WIN"},{"wAmt":4000,"pay":4,"fKd":2,"status":"WIN"},{"wAmt":4000,"pay":4,"fKd":2,"status":"WIN"},{"wAmt":4000,"pay":4,"fKd":2,"status":"WIN"},{"wAmt":4000,"pay":4,"fKd":2,"status":"WIN"},{"wAmt":4000,"pay":4,"fKd":2,"status":"WIN"},{"wAmt":4000,"pay":4,"fKd":2,"status":"WIN"},{"wAmt":4000,"pay":4,"fKd":2,"status":"WIN"},{"wAmt":4000,"pay":4,"fKd":2,"status":"WIN"},{"wAmt":4000,"pay":4,"fKd":2,"status":"WIN"},{"wAmt":4000,"pay":4,"fKd":2,"status":"WIN"},{"wAmt":6000,"pay":6,"fKd":4,"status":"WIN"},{"wAmt":6000,"pay":6,"fKd":4,"status":"WIN"},{"wAmt":6000,"pay":6,"fKd":4,"status":"WIN"},{"wAmt":6000,"pay":6,"fKd":4,"status":"WIN"},{"wAmt":6000,"pay":6,"fKd":4,"status":"WIN"},{"wAmt":6000,"pay":6,"fKd":4,"status":"WIN"},{"wAmt":6000,"pay":6,"fKd":4,"status":"WIN"},{"wAmt":8000,"pay":8,"fKd":6,"status":"WIN"},{"wAmt":8000,"pay":8,"fKd":6,"status":"WIN"},{"wAmt":8000,"pay":8,"fKd":6,"status":"WIN"},{"wAmt":8000,"pay":8,"fKd":6,"status":"WIN"},{"wAmt":8000,"pay":8,"fKd":6,"status":"WIN"},{"wAmt":8000,"pay":8,"fKd":6,"status":"WIN"},{"wAmt":10000,"pay":10,"fKd":8,"status":"WIN"},{"wAmt":10000,"pay":10,"fKd":8,"status":"WIN"},{"wAmt":10000,"pay":10,"fKd":8,"status":"WIN"},{"wAmt":10000,"pay":10,"fKd":8,"status":"WIN"},{"wAmt":10000,"pay":10,"fKd":8,"status":"WIN"},{"wAmt":10000,"pay":10,"fKd":8,"status":"WIN"},{"wAmt":18000,"pay":18,"fKd":11,"status":"WIN"},{"wAmt":18000,"pay":18,"fKd":11,"status":"WIN"},{"wAmt":18000,"pay":18,"fKd":11,"status":"WIN"},{"wAmt":18000,"pay":18,"fKd":11,"status":"WIN"},{"wAmt":18000,"pay":18,"fKd":11,"status":"WIN"},{"wAmt":30000,"pay":30,"fKd":14,"status":"WIN"},{"wAmt":30000,"pay":30,"fKd":14,"status":"WIN"},{"wAmt":30000,"pay":30,"fKd":14,"status":"WIN"},{"wAmt":80000,"pay":80,"fKd":18,"status":"WIN"},{"wAmt":220000,"pay":220,"fKd":23,"status":"WIN"},{"wAmt":18000,"pay":18,"fKd":11,"status":"WIN"},{"wAmt":18000,"pay":18,"fKd":11,"status":"WIN"},{"wAmt":18000,"pay":18,"fKd":11,"status":"WIN"},{"wAmt":18000,"pay":18,"fKd":11,"status":"WIN"},{"wAmt":18000,"pay":18,"fKd":11,"status":"WIN"},{"wAmt":18000,"pay":18,"fKd":11,"status":"WIN"},{"wAmt":18000,"pay":18,"fKd":11,"status":"WIN"},{"wAmt":7000,"pay":7,"fKd":5,"status":"WIN"}],"status":"WIN","skInf":{"skId":1,"score":1000000,"lvl":4,"per":0},"tiUtc":1622634779122}};
    const fish_log_raw_message = {message : fish_log};
    const fish_log_expected = [
        {
            "rawMsg": fish_log_raw_message,
            "msg": {"serviceId":"1992","sessionId":"67e3de39-29de-4a48-bb43-dacbd66dcc29","sessionStatus":"win","fishStatus":null,"sessionType":"skill","timestamp":1622634779122,"totalBullet":1,"userId":"user1","winAmount":890000,"betAmount":1000,"winloss":890000,"tableType":"vip","tableId":"6830_1","fireType":0,"metaData":{"skillId":1,"score":1000000,"level":4},"userType":"user","displayName":"Ktek U.1138","userBrand":"xxx","betIdsAggs":[{"betId":"character-skill","counnt":1}],"fishIds":["0","1","2","4","5","6","8","11","14","18","23"],"winFishDetails":[{"fishId":"0","winAmount":40000,"betId":1000,"betAmount":1000},{"fishId":"1","winAmount":39000,"betId":1000,"betAmount":1000},{"fishId":"2","winAmount":48000,"betId":1000,"betAmount":1000},{"fishId":"4","winAmount":42000,"betId":1000,"betAmount":1000},{"fishId":"5","winAmount":7000,"betId":1000,"betAmount":1000},{"fishId":"6","winAmount":48000,"betId":1000,"betAmount":1000},{"fishId":"8","winAmount":60000,"betId":1000,"betAmount":1000},{"fishId":"11","winAmount":216000,"betId":1000,"betAmount":1000},{"fishId":"14","winAmount":90000,"betId":1000,"betAmount":1000},{"fishId":"18","winAmount":80000,"betId":1000,"betAmount":1000},{"fishId":"23","winAmount":220000,"betId":1000,"betAmount":1000}],"jpWinAmount":0,"formatVersion":"1-0","userInfo":{"userId":"user1","userType":"user","userBrand":"xxx","displayName":"Ktek U.1138"},"betInfo":[{"betId":1000,"subTypes":{"subType1":1,"subType2":"LUFFY","subType3":3},"type":"character-skill","unitAmount":1000,"amount":0,"fishId":"0","count":1,"fishCount":20},{"betId":1000,"subTypes":{"subType1":1,"subType2":"LUFFY","subType3":3},"type":"character-skill","unitAmount":1000,"amount":0,"fishId":"1","count":1,"fishCount":13},{"betId":1000,"subTypes":{"subType1":1,"subType2":"LUFFY","subType3":3},"type":"character-skill","unitAmount":1000,"amount":0,"fishId":"2","count":1,"fishCount":12},{"betId":1000,"subTypes":{"subType1":1,"subType2":"LUFFY","subType3":3},"type":"character-skill","unitAmount":1000,"amount":0,"fishId":"4","count":1,"fishCount":7},{"betId":1000,"subTypes":{"subType1":1,"subType2":"LUFFY","subType3":3},"type":"character-skill","unitAmount":1000,"amount":0,"fishId":"5","count":1,"fishCount":1},{"betId":1000,"subTypes":{"subType1":1,"subType2":"LUFFY","subType3":3},"type":"character-skill","unitAmount":1000,"amount":0,"fishId":"6","count":1,"fishCount":6},{"betId":1000,"subTypes":{"subType1":1,"subType2":"LUFFY","subType3":3},"type":"character-skill","unitAmount":1000,"amount":0,"fishId":"8","count":1,"fishCount":6},{"betId":1000,"subTypes":{"subType1":1,"subType2":"LUFFY","subType3":3},"type":"character-skill","unitAmount":1000,"amount":0,"fishId":"11","count":1,"fishCount":12},{"betId":1000,"subTypes":{"subType1":1,"subType2":"LUFFY","subType3":3},"type":"character-skill","unitAmount":1000,"amount":0,"fishId":"14","count":1,"fishCount":3},{"betId":1000,"subTypes":{"subType1":1,"subType2":"LUFFY","subType3":3},"type":"character-skill","unitAmount":1000,"amount":0,"fishId":"18","count":1,"fishCount":1},{"betId":1000,"subTypes":{"subType1":1,"subType2":"LUFFY","subType3":3},"type":"character-skill","unitAmount":1000,"amount":0,"fishId":"23","count":1,"fishCount":1}],"winInfo":[{"betId":1000,"subTypes":{"subType1":1,"subType2":"LUFFY","subType3":3},"type":"character-skill","fishId":"0","fishStatus":"win","unitAmount":2000,"amount":40000,"totalAmount":40000,"totalRewardAmount":0,"count":1,"fishCount":20},{"betId":1000,"subTypes":{"subType1":1,"subType2":"LUFFY","subType3":3},"type":"character-skill","fishId":"1","fishStatus":"win","unitAmount":3000,"amount":39000,"totalAmount":39000,"totalRewardAmount":0,"count":1,"fishCount":13},{"betId":1000,"subTypes":{"subType1":1,"subType2":"LUFFY","subType3":3},"type":"character-skill","fishId":"2","fishStatus":"win","unitAmount":4000,"amount":48000,"totalAmount":48000,"totalRewardAmount":0,"count":1,"fishCount":12},{"betId":1000,"subTypes":{"subType1":1,"subType2":"LUFFY","subType3":3},"type":"character-skill","fishId":"4","fishStatus":"win","unitAmount":6000,"amount":42000,"totalAmount":42000,"totalRewardAmount":0,"count":1,"fishCount":7},{"betId":1000,"subTypes":{"subType1":1,"subType2":"LUFFY","subType3":3},"type":"character-skill","fishId":"5","fishStatus":"win","unitAmount":7000,"amount":7000,"totalAmount":7000,"totalRewardAmount":0,"count":1,"fishCount":1},{"betId":1000,"subTypes":{"subType1":1,"subType2":"LUFFY","subType3":3},"type":"character-skill","fishId":"6","fishStatus":"win","unitAmount":8000,"amount":48000,"totalAmount":48000,"totalRewardAmount":0,"count":1,"fishCount":6},{"betId":1000,"subTypes":{"subType1":1,"subType2":"LUFFY","subType3":3},"type":"character-skill","fishId":"8","fishStatus":"win","unitAmount":10000,"amount":60000,"totalAmount":60000,"totalRewardAmount":0,"count":1,"fishCount":6},{"betId":1000,"subTypes":{"subType1":1,"subType2":"LUFFY","subType3":3},"type":"character-skill","fishId":"11","fishStatus":"win","unitAmount":18000,"amount":216000,"totalAmount":216000,"totalRewardAmount":0,"count":1,"fishCount":12},{"betId":1000,"subTypes":{"subType1":1,"subType2":"LUFFY","subType3":3},"type":"character-skill","fishId":"14","fishStatus":"win","unitAmount":30000,"amount":90000,"totalAmount":90000,"totalRewardAmount":0,"count":1,"fishCount":3},{"betId":1000,"subTypes":{"subType1":1,"subType2":"LUFFY","subType3":3},"type":"character-skill","fishId":"18","fishStatus":"win","unitAmount":80000,"amount":80000,"totalAmount":80000,"totalRewardAmount":0,"count":1,"fishCount":1},{"betId":1000,"subTypes":{"subType1":1,"subType2":"LUFFY","subType3":3},"type":"character-skill","fishId":"23","fishStatus":"win","unitAmount":220000,"amount":220000,"totalAmount":220000,"totalRewardAmount":0,"count":1,"fishCount":1}],"meta":{"subType1":1,"subType2":"LUFFY","subType3":3},"isSkipped":false,"gameKind":2},
            "transformVersion":"2.0",
            "_isValid":true
        }
    ]
    const fish_log_output = await FishResultV1.buildV1(fish_log, fish_log_raw_message);
    const fish_log_output_cloned = JSON.parse(JSON.stringify(fish_log_output));
    

    // console.log(`data: ${JSON.stringify(fish_log_output_cloned[0].msg)}`);

    fish_log_output.forEach( fishResultData => {
        testUtil.compareRawMessage(fishResultData, fish_log_raw_message);
    })

    const differences = diff(fish_log_output_cloned, fish_log_expected);

    if (differences) {
        runTestFail(funcName,differences);
    }
    runTestSuccess(funcName);
}

//FISH-BOMB

async function testFish_Bomb_43_Lose() {
    const funcName = arguments.callee.name;

    const fish_log = {"ver":1,"cat":"fish","sId":"ktf_1992","iId":"1992","svId":"6830","act":"Bet","uId":"user1","dn":"Ktek U.1138","uTp":"USER","gKd":2,"dId":"6830_1","tiUtc":1622638775595,"psId":"0a6faa0e-3903-444c-a6d5-85f0c0559d2d","lTp":"Normal","conts":[{"bId":30,"bAmt":500,"fId":1628,"fKd":43,"fcate":"special-fish","payout":400,"status":"LOSE","wAmt":0,"frTy":2,"tiUtc":1622638772793,"skInf":{"skId":1,"prog":0.005,"score":25769.5,"lvl":2,"per":13.77},"cWallet":167802850,"cJPAmt":10041663},{"bId":30,"bAmt":500,"fId":1628,"fKd":43,"fcate":"special-fish","payout":400,"status":"LOSE","wAmt":0,"frTy":2,"tiUtc":1622638772945,"skInf":{"skId":1,"prog":0.005,"score":25772.5,"lvl":2,"per":13.77},"cWallet":167802350,"cJPAmt":10041663},{"bId":30,"bAmt":500,"fId":1628,"fKd":43,"fcate":"special-fish","payout":400,"status":"LOSE","wAmt":0,"frTy":2,"tiUtc":1622638773090,"skInf":{"skId":1,"prog":0.005,"score":25775.5,"lvl":2,"per":13.78},"cWallet":167801850,"cJPAmt":10041684},{"bId":30,"bAmt":500,"fId":1628,"fKd":43,"fcate":"special-fish","payout":400,"status":"LOSE","wAmt":0,"frTy":2,"tiUtc":1622638773233,"skInf":{"skId":1,"prog":0.005,"score":25778.5,"lvl":2,"per":13.78},"cWallet":167801350,"cJPAmt":10041684},{"bId":30,"bAmt":500,"fId":1628,"fKd":43,"fcate":"special-fish","payout":400,"status":"LOSE","wAmt":0,"frTy":2,"tiUtc":1622638773381,"skInf":{"skId":1,"prog":0.005,"score":25781.5,"lvl":2,"per":13.78},"cWallet":167800850,"cJPAmt":10041684},{"bId":30,"bAmt":500,"fId":1628,"fKd":43,"fcate":"special-fish","payout":400,"status":"LOSE","wAmt":0,"frTy":2,"tiUtc":1622638773527,"skInf":{"skId":1,"prog":0.005,"score":25784.5,"lvl":2,"per":13.78},"cWallet":167800350,"cJPAmt":10041684},{"bId":30,"bAmt":500,"fId":1628,"fKd":43,"fcate":"special-fish","payout":400,"status":"LOSE","wAmt":0,"frTy":2,"tiUtc":1622638773688,"skInf":{"skId":1,"prog":0.005,"score":25787.5,"lvl":2,"per":13.79},"cWallet":167799850,"cJPAmt":10041684},{"bId":30,"bAmt":500,"fId":1628,"fKd":43,"fcate":"special-fish","payout":400,"status":"LOSE","wAmt":0,"frTy":2,"tiUtc":1622638773883,"skInf":{"skId":1,"prog":0.005,"score":25790.5,"lvl":2,"per":13.79},"cWallet":167799350,"cJPAmt":10041684},{"bId":30,"bAmt":500,"fId":1628,"fKd":43,"fcate":"special-fish","payout":400,"status":"LOSE","wAmt":0,"frTy":2,"tiUtc":1622638773970,"skInf":{"skId":1,"prog":0.005,"score":25793.5,"lvl":2,"per":13.79},"cWallet":167798850,"cJPAmt":10041684},{"bId":30,"bAmt":500,"fId":1628,"fKd":43,"fcate":"special-fish","payout":400,"status":"LOSE","wAmt":0,"frTy":2,"tiUtc":1622638774119,"skInf":{"skId":1,"prog":0.005,"score":25796.5,"lvl":2,"per":13.8},"cWallet":167798350,"cJPAmt":10041684},{"bId":30,"bAmt":500,"fId":1628,"fKd":43,"fcate":"special-fish","payout":400,"status":"LOSE","wAmt":0,"frTy":2,"tiUtc":1622638774260,"skInf":{"skId":1,"prog":0.005,"score":25799.5,"lvl":2,"per":13.8},"cWallet":167797850,"cJPAmt":10041684},{"bId":30,"bAmt":500,"fId":1628,"fKd":43,"fcate":"special-fish","payout":400,"status":"LOSE","wAmt":0,"frTy":2,"tiUtc":1622638774411,"skInf":{"skId":1,"prog":0.005,"score":25802.5,"lvl":2,"per":13.8},"cWallet":167797350,"cJPAmt":10041684},{"bId":30,"bAmt":500,"fId":1628,"fKd":43,"fcate":"special-fish","payout":400,"status":"LOSE","wAmt":0,"frTy":2,"tiUtc":1622638774589,"skInf":{"skId":1,"prog":0.005,"score":25805.5,"lvl":2,"per":13.81},"cWallet":167796850,"cJPAmt":10041684},{"bId":30,"bAmt":500,"fId":1628,"fKd":43,"fcate":"special-fish","payout":400,"status":"LOSE","wAmt":0,"frTy":2,"tiUtc":1622638774712,"skInf":{"skId":1,"prog":0.005,"score":25808.5,"lvl":2,"per":13.81},"cWallet":167796350,"cJPAmt":10041684},{"bId":30,"bAmt":500,"fId":1628,"fKd":43,"fcate":"special-fish","payout":400,"status":"LOSE","wAmt":0,"frTy":2,"tiUtc":1622638774847,"skInf":{"skId":1,"prog":0.005,"score":25811.5,"lvl":2,"per":13.81},"cWallet":167795850,"cJPAmt":10041684},{"bId":30,"bAmt":500,"fId":1628,"fKd":43,"fcate":"special-fish","payout":400,"status":"LOSE","wAmt":0,"frTy":2,"tiUtc":1622638774994,"skInf":{"skId":1,"prog":0.005,"score":25814.5,"lvl":2,"per":13.81},"cWallet":167795350,"cJPAmt":10041684},{"bId":30,"bAmt":500,"fId":1628,"fKd":43,"fcate":"special-fish","payout":400,"status":"LOSE","wAmt":0,"frTy":2,"tiUtc":1622638775151,"skInf":{"skId":1,"prog":0.005,"score":25817.5,"lvl":2,"per":13.82},"cWallet":167794850,"cJPAmt":10041684},{"bId":30,"bAmt":500,"fId":1628,"fKd":43,"fcate":"special-fish","payout":400,"status":"LOSE","wAmt":0,"frTy":2,"tiUtc":1622638775302,"skInf":{"skId":1,"prog":0.005,"score":25820.5,"lvl":2,"per":13.82},"cWallet":167794350,"cJPAmt":10041684},{"bId":30,"bAmt":500,"fId":1628,"fKd":43,"fcate":"special-fish","payout":400,"status":"LOSE","wAmt":0,"frTy":2,"tiUtc":1622638775439,"skInf":{"skId":1,"prog":0.005,"score":25823.5,"lvl":2,"per":13.82},"cWallet":167793850,"cJPAmt":10041684},{"bId":30,"bAmt":500,"fId":1628,"fKd":43,"fcate":"special-fish","payout":400,"status":"LOSE","wAmt":0,"frTy":2,"tiUtc":1622638775594,"skInf":{"skId":1,"prog":0.005,"score":25826.5,"lvl":2,"per":13.83},"cWallet":167793350,"cJPAmt":10041684}]};
    const fish_log_raw_message = {message : fish_log};
    const fish_log_expected = expected_logs_bomb_lose;
    const fish_log_output = await FishResultV1.buildV1(fish_log, fish_log_raw_message);
    const fish_log_output_cloned = JSON.parse(JSON.stringify(fish_log_output));
    

    // console.log(`data: ${JSON.stringify(fish_log_output_cloned)}`);

    fish_log_output.forEach( fishResultData => {
        testUtil.compareRawMessage(fishResultData, fish_log_raw_message);
    })

    const differences = diff(fish_log_output_cloned, fish_log_expected);

    if (differences) {
        runTestFail(funcName,differences);
    }
    runTestSuccess(funcName);
}

async function testFish_Bomb_43_Win() {
    const funcName = arguments.callee.name;

    const fish_log = {"ver":1,"cat":"fish","sId":"ktf_1992","iId":"1992","svId":"6830","act":"Bet","uId":"user1","dn":"Ktek U.1138","uTp":"USER","gKd":2,"dId":"6830_1","tiUtc":1622637464866,"psId":"7eb6ad4a-abe5-4b85-b9e0-070bb5dde6cc","lTp":"Normal","conts":[{"bId":180,"bAmt":50000,"fId":763,"fKd":43,"fcate":"special-fish","payout":400,"status":"WIN","wAmt":0,"frTy":2,"tiUtc":1622637464865,"skInf":{"skId":1,"prog":0.005,"score":8532.5,"lvl":1,"per":71.1},"cWallet":141475350,"cJPAmt":10035621,"sklRward":[{"id":43,"count":1}]}]};
    const fish_log_raw_message = {message : fish_log};
    const fish_log_expected = [
        {
            "rawMsg": fish_log_raw_message,
            "msg": {"serviceId":"1992","sessionId":"7eb6ad4a-abe5-4b85-b9e0-070bb5dde6cc","sessionStatus":"lose","fishStatus":"win","sessionType":"bullet","timestamp":1622637464865,"totalBullet":1,"userId":"user1","refFishId":43,"winAmount":0,"betAmount":50000,"winloss":-50000,"tableType":"vip","tableId":"6830_1","fireType":2,"userType":"user","displayName":"Ktek U.1138","userBrand":"xxx","betIdsAggs":[{"betId":180,"count":1}],"fishIds":[43],"winFishDetails":[{"fishId":43,"winAmount":0,"betId":180,"betAmount":50000}],"jpWinAmount":0,"formatVersion":"1-0","userInfo":{"userId":"user1","userType":"user","userBrand":"xxx","displayName":"Ktek U.1138"},"betInfo":[{"betId":180,"type":"bullet","unitAmount":50000,"amount":50000,"fishId":43,"fishCount":1}],"winInfo":[{"betId":180,"subTypes":{"subType1":"unknown","subType2":"unknown","subType3":"unknown","subType4":"unknown"},"type":"bullet","count":0,"fishId":43,"fishStatus":"lose","unitAmount":0,"amount":0,"totalAmount":0,"totalRewardAmount":0,"itemRewards":[],"skillRewards":[],"jackpotRewards":[],"eventRewards":[],"fishCount":1}],"isSkipped":false,"gameKind":2},
            "transformVersion":"2.0",
            "_isValid":true
        }
    ]
    const fish_log_output = await FishResultV1.buildV1(fish_log, fish_log_raw_message);
    const fish_log_output_cloned = JSON.parse(JSON.stringify(fish_log_output));
    

    // console.log(`data: ${JSON.stringify(fish_log_output_cloned[0].msg)}`);

    fish_log_output.forEach( fishResultData => {
        testUtil.compareRawMessage(fishResultData, fish_log_raw_message);
    })

    const differences = diff(fish_log_output_cloned, fish_log_expected);

    if (differences) {
        runTestFail(funcName,differences);
    }
    runTestSuccess(funcName);
}


async function testFish_Bomb_43_Skill_Effect() {
    const funcName = arguments.callee.name;

    const fish_log = {"ver":1,"cat":"fish","sId":"ktf_1992","iId":"1992","svId":"6830","act":"Bet","uId":"user1","dn":"Ktek U.1138","uTp":"USER","gKd":2,"dId":"6830_1","tiUtc":1622637464868,"psId":"7eb6ad4a-abe5-4b85-b9e0-070bb5dde6cc","lTp":"Bomb","cont":{"bAmt":50000,"mulRe":400,"wAmt":19500000,"bId":180,"fKd":43,"dt":[{"wAmt":100000,"pay":2,"fKd":0,"status":"WIN"},{"wAmt":100000,"pay":2,"fKd":0,"status":"WIN"},{"wAmt":100000,"pay":2,"fKd":0,"status":"WIN"},{"wAmt":100000,"pay":2,"fKd":0,"status":"WIN"},{"wAmt":100000,"pay":2,"fKd":0,"status":"WIN"},{"wAmt":100000,"pay":2,"fKd":0,"status":"WIN"},{"wAmt":100000,"pay":2,"fKd":0,"status":"WIN"},{"wAmt":100000,"pay":2,"fKd":0,"status":"WIN"},{"wAmt":100000,"pay":2,"fKd":0,"status":"WIN"},{"wAmt":100000,"pay":2,"fKd":0,"status":"WIN"},{"wAmt":100000,"pay":2,"fKd":0,"status":"WIN"},{"wAmt":100000,"pay":2,"fKd":0,"status":"WIN"},{"wAmt":100000,"pay":2,"fKd":0,"status":"WIN"},{"wAmt":100000,"pay":2,"fKd":0,"status":"WIN"},{"wAmt":100000,"pay":2,"fKd":0,"status":"WIN"},{"wAmt":100000,"pay":2,"fKd":0,"status":"WIN"},{"wAmt":100000,"pay":2,"fKd":0,"status":"WIN"},{"wAmt":100000,"pay":2,"fKd":0,"status":"WIN"},{"wAmt":100000,"pay":2,"fKd":0,"status":"WIN"},{"wAmt":150000,"pay":3,"fKd":1,"status":"WIN"},{"wAmt":150000,"pay":3,"fKd":1,"status":"WIN"},{"wAmt":150000,"pay":3,"fKd":1,"status":"WIN"},{"wAmt":150000,"pay":3,"fKd":1,"status":"WIN"},{"wAmt":150000,"pay":3,"fKd":1,"status":"WIN"},{"wAmt":150000,"pay":3,"fKd":1,"status":"WIN"},{"wAmt":150000,"pay":3,"fKd":1,"status":"WIN"},{"wAmt":150000,"pay":3,"fKd":1,"status":"WIN"},{"wAmt":150000,"pay":3,"fKd":1,"status":"WIN"},{"wAmt":150000,"pay":3,"fKd":1,"status":"WIN"},{"wAmt":150000,"pay":3,"fKd":1,"status":"WIN"},{"wAmt":150000,"pay":3,"fKd":1,"status":"WIN"},{"wAmt":150000,"pay":3,"fKd":1,"status":"WIN"},{"wAmt":200000,"pay":4,"fKd":2,"status":"WIN"},{"wAmt":200000,"pay":4,"fKd":2,"status":"WIN"},{"wAmt":200000,"pay":4,"fKd":2,"status":"WIN"},{"wAmt":200000,"pay":4,"fKd":2,"status":"WIN"},{"wAmt":200000,"pay":4,"fKd":2,"status":"WIN"},{"wAmt":200000,"pay":4,"fKd":2,"status":"WIN"},{"wAmt":200000,"pay":4,"fKd":2,"status":"WIN"},{"wAmt":200000,"pay":4,"fKd":2,"status":"WIN"},{"wAmt":200000,"pay":4,"fKd":2,"status":"WIN"},{"wAmt":200000,"pay":4,"fKd":2,"status":"WIN"},{"wAmt":200000,"pay":4,"fKd":2,"status":"WIN"},{"wAmt":300000,"pay":6,"fKd":4,"status":"WIN"},{"wAmt":300000,"pay":6,"fKd":4,"status":"WIN"},{"wAmt":300000,"pay":6,"fKd":4,"status":"WIN"},{"wAmt":300000,"pay":6,"fKd":4,"status":"WIN"},{"wAmt":1500000,"pay":30,"fKd":14,"status":"WIN"},{"wAmt":1500000,"pay":30,"fKd":14,"status":"WIN"},{"wAmt":0,"pay":30,"fKd":14,"status":"LOSE"},{"wAmt":0,"pay":80,"fKd":20,"status":"LOSE"},{"wAmt":0,"pay":80,"fKd":18,"status":"LOSE"},{"wAmt":9000000,"pay":180,"fKd":22,"status":"WIN"},{"wAmt":0,"pay":220,"fKd":23,"status":"LOSE"},{"wAmt":250000,"pay":5,"fKd":3,"status":"WIN"}],"status":"WIN","tiUtc":1622637464867}};
    const fish_log_raw_message = {message : fish_log};
    const fish_log_expected = [
        {
            "rawMsg": fish_log_raw_message,
            "msg": {"serviceId":"1992","sessionId":"7eb6ad4a-abe5-4b85-b9e0-070bb5dde6cc","sessionStatus":"win","fishStatus":null,"sessionType":"boom","timestamp":1622637464867,"totalBullet":1,"userId":"user1","refFishId":43,"winAmount":19500000,"betAmount":0,"winloss":19500000,"tableType":"vip","tableId":"6830_1","fireType":0,"metaData":{},"userType":"user","displayName":"Ktek U.1138","userBrand":"xxx","betIdsAggs":[{"betId":"boom","count":1}],"fishIds":["0","1","2","3","4","14","18","20","22","23"],"winFishDetails":[{"fishId":"0","winAmount":1900000,"betId":180,"betAmount":50000},{"fishId":"1","winAmount":1950000,"betId":180,"betAmount":50000},{"fishId":"2","winAmount":2200000,"betId":180,"betAmount":50000},{"fishId":"3","winAmount":250000,"betId":180,"betAmount":50000},{"fishId":"4","winAmount":1200000,"betId":180,"betAmount":50000},{"fishId":"14","winAmount":3000000,"betId":180,"betAmount":50000},{"fishId":"22","winAmount":9000000,"betId":180,"betAmount":50000}],"jpWinAmount":0,"formatVersion":"1-0","userInfo":{"userId":"user1","userType":"user","userBrand":"xxx","displayName":"Ktek U.1138"},"betInfo":[{"betId":180,"type":"boom","unitAmount":50000,"amount":0,"fishId":"0","fishCount":19},{"betId":180,"type":"boom","unitAmount":50000,"amount":0,"fishId":"1","fishCount":13},{"betId":180,"type":"boom","unitAmount":50000,"amount":0,"fishId":"2","fishCount":11},{"betId":180,"type":"boom","unitAmount":50000,"amount":0,"fishId":"3","fishCount":1},{"betId":180,"type":"boom","unitAmount":50000,"amount":0,"fishId":"4","fishCount":4},{"betId":180,"type":"boom","unitAmount":50000,"amount":0,"fishId":"14","fishCount":3},{"betId":180,"type":"boom","unitAmount":50000,"amount":0,"fishId":"18","fishCount":1},{"betId":180,"type":"boom","unitAmount":50000,"amount":0,"fishId":"20","fishCount":1},{"betId":180,"type":"boom","unitAmount":50000,"amount":0,"fishId":"22","fishCount":1},{"betId":180,"type":"boom","unitAmount":50000,"amount":0,"fishId":"23","fishCount":1}],"winInfo":[{"betId":180,"type":"boom","count":1,"fishId":"0","fishStatus":"win","unitAmount":100000,"amount":1900000,"totalAmount":1900000,"totalRewardAmount":0,"itemRewards":[],"skillRewards":[],"jackpotRewards":[],"eventRewards":[],"fishCount":19},{"betId":180,"type":"boom","count":1,"fishId":"1","fishStatus":"win","unitAmount":150000,"amount":1950000,"totalAmount":1950000,"totalRewardAmount":0,"itemRewards":[],"skillRewards":[],"jackpotRewards":[],"eventRewards":[],"fishCount":13},{"betId":180,"type":"boom","count":1,"fishId":"2","fishStatus":"win","unitAmount":200000,"amount":2200000,"totalAmount":2200000,"totalRewardAmount":0,"itemRewards":[],"skillRewards":[],"jackpotRewards":[],"eventRewards":[],"fishCount":11},{"betId":180,"type":"boom","count":1,"fishId":"3","fishStatus":"win","unitAmount":250000,"amount":250000,"totalAmount":250000,"totalRewardAmount":0,"itemRewards":[],"skillRewards":[],"jackpotRewards":[],"eventRewards":[],"fishCount":1},{"betId":180,"type":"boom","count":1,"fishId":"4","fishStatus":"win","unitAmount":300000,"amount":1200000,"totalAmount":1200000,"totalRewardAmount":0,"itemRewards":[],"skillRewards":[],"jackpotRewards":[],"eventRewards":[],"fishCount":4},{"betId":180,"type":"boom","count":1,"fishId":"14","fishStatus":"win","unitAmount":1500000,"amount":3000000,"totalAmount":3000000,"totalRewardAmount":0,"itemRewards":[],"skillRewards":[],"jackpotRewards":[],"eventRewards":[],"fishCount":2},{"betId":180,"type":"boom","count":1,"fishId":"22","fishStatus":"win","unitAmount":9000000,"amount":9000000,"totalAmount":9000000,"totalRewardAmount":0,"itemRewards":[],"skillRewards":[],"jackpotRewards":[],"eventRewards":[],"fishCount":1}],"isSkipped":false,"gameKind":2},
            "transformVersion":"2.0",
            "_isValid":true
        }
    ]
    const fish_log_output = await FishResultV1.buildV1(fish_log, fish_log_raw_message);
    const fish_log_output_cloned = JSON.parse(JSON.stringify(fish_log_output));
    

    // console.log(`data: ${JSON.stringify(fish_log_output_cloned[0].msg)}`);

    fish_log_output.forEach( fishResultData => {
        testUtil.compareRawMessage(fishResultData, fish_log_raw_message);
    })

    const differences = diff(fish_log_output_cloned, fish_log_expected);

    if (differences) {
        runTestFail(funcName,differences);
    }
    runTestSuccess(funcName);
}

//KRAKEN

async function testKrakenLose() {
    const funcName = arguments.callee.name;

    const fish_log = {"ver":1,"cat":"fish","sId":"ktf_1992","iId":"1992","svId":"6830","act":"Bet","uId":"user1","dn":"Ktek U.1138","uTp":"USER","gKd":2,"dId":"6830_1","tiUtc":1622638922943,"psId":"0a6faa0e-3903-444c-a6d5-85f0c0559d2d","lTp":"Normal","conts":[{"bId":30,"bAmt":500,"fId":1976,"fKd":60,"fcate":"boss-kraken","payout":0,"status":"LOSE","wAmt":0,"frTy":2,"tiUtc":1622638911053,"skInf":{"skId":1,"prog":0.005,"score":26507.5,"lvl":2,"per":14.51},"cWallet":168191850,"cJPAmt":10042417},{"bId":30,"bAmt":500,"fId":1976,"fKd":60,"fcate":"boss-kraken","payout":0,"status":"LOSE","wAmt":0,"frTy":2,"tiUtc":1622638911154,"skInf":{"skId":1,"prog":0.005,"score":26510.5,"lvl":2,"per":14.51},"cWallet":168191350,"cJPAmt":10042417},{"bId":30,"bAmt":500,"fId":1976,"fKd":60,"fcate":"boss-kraken","payout":0,"status":"LOSE","wAmt":0,"frTy":2,"tiUtc":1622638911279,"skInf":{"skId":1,"prog":0.005,"score":26513.5,"lvl":2,"per":14.51},"cWallet":168190850,"cJPAmt":10042417},{"bId":30,"bAmt":500,"fId":1976,"fKd":60,"fcate":"boss-kraken","payout":0,"status":"LOSE","wAmt":0,"frTy":2,"tiUtc":1622638911449,"skInf":{"skId":1,"prog":0.005,"score":26516.5,"lvl":2,"per":14.52},"cWallet":168190350,"cJPAmt":10042417},{"bId":30,"bAmt":500,"fId":1976,"fKd":60,"fcate":"boss-kraken","payout":0,"status":"LOSE","wAmt":0,"frTy":2,"tiUtc":1622638911596,"skInf":{"skId":1,"prog":0.005,"score":26519.5,"lvl":2,"per":14.52},"cWallet":168189850,"cJPAmt":10042417},{"bId":30,"bAmt":500,"fId":1976,"fKd":60,"fcate":"boss-kraken","payout":0,"status":"LOSE","wAmt":0,"frTy":2,"tiUtc":1622638911732,"skInf":{"skId":1,"prog":0.005,"score":26522.5,"lvl":2,"per":14.52},"cWallet":168189350,"cJPAmt":10042417},{"bId":30,"bAmt":500,"fId":1976,"fKd":60,"fcate":"boss-kraken","payout":0,"status":"LOSE","wAmt":0,"frTy":2,"tiUtc":1622638911880,"skInf":{"skId":1,"prog":0.005,"score":26525.5,"lvl":2,"per":14.53},"cWallet":168188850,"cJPAmt":10042417},{"bId":30,"bAmt":500,"fId":1976,"fKd":60,"fcate":"boss-kraken","payout":0,"status":"LOSE","wAmt":0,"frTy":2,"tiUtc":1622638912031,"skInf":{"skId":1,"prog":0.005,"score":26528.5,"lvl":2,"per":14.53},"cWallet":168188350,"cJPAmt":10042417},{"bId":30,"bAmt":500,"fId":1976,"fKd":60,"fcate":"boss-kraken","payout":0,"status":"LOSE","wAmt":0,"frTy":2,"tiUtc":1622638912173,"skInf":{"skId":1,"prog":0.005,"score":26531.5,"lvl":2,"per":14.53},"cWallet":168187850,"cJPAmt":10042417},{"bId":30,"bAmt":500,"fId":1976,"fKd":60,"fcate":"boss-kraken","payout":0,"status":"LOSE","wAmt":0,"frTy":2,"tiUtc":1622638912366,"skInf":{"skId":1,"prog":0.005,"score":26534.5,"lvl":2,"per":14.53},"cWallet":168187350,"cJPAmt":10042417},{"bId":30,"bAmt":500,"fId":1976,"fKd":60,"fcate":"boss-kraken","payout":0,"status":"LOSE","wAmt":0,"frTy":0,"tiUtc":1622638913239,"skInf":{"skId":1,"prog":0.005,"score":26537.5,"lvl":2,"per":14.54},"cWallet":168186850,"cJPAmt":10042417}]};
    const fish_log_raw_message = {message : fish_log};
    const fish_log_expected = expected_logs_kraken_lose;
    const fish_log_output = await FishResultV1.buildV1(fish_log, fish_log_raw_message);
    const fish_log_output_cloned = JSON.parse(JSON.stringify(fish_log_output));
    

    // console.log(`data: ${JSON.stringify(fish_log_output_cloned)}`);

    fish_log_output.forEach( fishResultData => {
        testUtil.compareRawMessage(fishResultData, fish_log_raw_message);
    })

    const differences = diff(fish_log_output_cloned, fish_log_expected);

    if (differences) {
        runTestFail(funcName,differences);
    }
    runTestSuccess(funcName);
}

//Include item and jackpot
// async function testKrakenWin() {
//     const funcName = arguments.callee.name;

//     const fish_log = {"ver":1,"cat":"fish","sId":"ktf_1992","iId":"1992","svId":"6830","act":"Bet","uId":"user1","dn":"Ktek U.1138","uTp":"USER","gKd":2,"dId":"6830_1","tiUtc":1622637464868,"psId":"7eb6ad4a-abe5-4b85-b9e0-070bb5dde6cc","lTp":"Bomb","cont":{"bAmt":50000,"mulRe":400,"wAmt":19500000,"bId":180,"fKd":43,"dt":[{"wAmt":100000,"pay":2,"fKd":0,"status":"WIN"},{"wAmt":100000,"pay":2,"fKd":0,"status":"WIN"},{"wAmt":100000,"pay":2,"fKd":0,"status":"WIN"},{"wAmt":100000,"pay":2,"fKd":0,"status":"WIN"},{"wAmt":100000,"pay":2,"fKd":0,"status":"WIN"},{"wAmt":100000,"pay":2,"fKd":0,"status":"WIN"},{"wAmt":100000,"pay":2,"fKd":0,"status":"WIN"},{"wAmt":100000,"pay":2,"fKd":0,"status":"WIN"},{"wAmt":100000,"pay":2,"fKd":0,"status":"WIN"},{"wAmt":100000,"pay":2,"fKd":0,"status":"WIN"},{"wAmt":100000,"pay":2,"fKd":0,"status":"WIN"},{"wAmt":100000,"pay":2,"fKd":0,"status":"WIN"},{"wAmt":100000,"pay":2,"fKd":0,"status":"WIN"},{"wAmt":100000,"pay":2,"fKd":0,"status":"WIN"},{"wAmt":100000,"pay":2,"fKd":0,"status":"WIN"},{"wAmt":100000,"pay":2,"fKd":0,"status":"WIN"},{"wAmt":100000,"pay":2,"fKd":0,"status":"WIN"},{"wAmt":100000,"pay":2,"fKd":0,"status":"WIN"},{"wAmt":100000,"pay":2,"fKd":0,"status":"WIN"},{"wAmt":150000,"pay":3,"fKd":1,"status":"WIN"},{"wAmt":150000,"pay":3,"fKd":1,"status":"WIN"},{"wAmt":150000,"pay":3,"fKd":1,"status":"WIN"},{"wAmt":150000,"pay":3,"fKd":1,"status":"WIN"},{"wAmt":150000,"pay":3,"fKd":1,"status":"WIN"},{"wAmt":150000,"pay":3,"fKd":1,"status":"WIN"},{"wAmt":150000,"pay":3,"fKd":1,"status":"WIN"},{"wAmt":150000,"pay":3,"fKd":1,"status":"WIN"},{"wAmt":150000,"pay":3,"fKd":1,"status":"WIN"},{"wAmt":150000,"pay":3,"fKd":1,"status":"WIN"},{"wAmt":150000,"pay":3,"fKd":1,"status":"WIN"},{"wAmt":150000,"pay":3,"fKd":1,"status":"WIN"},{"wAmt":150000,"pay":3,"fKd":1,"status":"WIN"},{"wAmt":200000,"pay":4,"fKd":2,"status":"WIN"},{"wAmt":200000,"pay":4,"fKd":2,"status":"WIN"},{"wAmt":200000,"pay":4,"fKd":2,"status":"WIN"},{"wAmt":200000,"pay":4,"fKd":2,"status":"WIN"},{"wAmt":200000,"pay":4,"fKd":2,"status":"WIN"},{"wAmt":200000,"pay":4,"fKd":2,"status":"WIN"},{"wAmt":200000,"pay":4,"fKd":2,"status":"WIN"},{"wAmt":200000,"pay":4,"fKd":2,"status":"WIN"},{"wAmt":200000,"pay":4,"fKd":2,"status":"WIN"},{"wAmt":200000,"pay":4,"fKd":2,"status":"WIN"},{"wAmt":200000,"pay":4,"fKd":2,"status":"WIN"},{"wAmt":300000,"pay":6,"fKd":4,"status":"WIN"},{"wAmt":300000,"pay":6,"fKd":4,"status":"WIN"},{"wAmt":300000,"pay":6,"fKd":4,"status":"WIN"},{"wAmt":300000,"pay":6,"fKd":4,"status":"WIN"},{"wAmt":1500000,"pay":30,"fKd":14,"status":"WIN"},{"wAmt":1500000,"pay":30,"fKd":14,"status":"WIN"},{"wAmt":0,"pay":30,"fKd":14,"status":"LOSE"},{"wAmt":0,"pay":80,"fKd":20,"status":"LOSE"},{"wAmt":0,"pay":80,"fKd":18,"status":"LOSE"},{"wAmt":9000000,"pay":180,"fKd":22,"status":"WIN"},{"wAmt":0,"pay":220,"fKd":23,"status":"LOSE"},{"wAmt":250000,"pay":5,"fKd":3,"status":"WIN"}],"status":"WIN","tiUtc":1622637464867}};
//     const fish_log_raw_message = {message : fish_log};
//     const fish_log_expected = [
//         {
//             "rawMsg": fish_log_raw_message,
//             "msg": {"serviceId":"1992","sessionId":"7eb6ad4a-abe5-4b85-b9e0-070bb5dde6cc","sessionStatus":"win","fishStatus":null,"sessionType":"boom","timestamp":1622637464867,"totalBullet":1,"userId":"user1","refFishId":43,"winAmount":19500000,"betAmount":0,"winloss":19500000,"tableType":"vip","tableId":"6830_1","fireType":0,"metaData":{},"userType":"user","displayName":"Ktek U.1138","userBrand":"xxx","betIdsAggs":[{"betId":"boom","count":1}],"fishIds":["0","1","2","3","4","14","18","20","22","23"],"winFishDetails":[{"fishId":"0","winAmount":1900000,"betId":180,"betAmount":50000},{"fishId":"1","winAmount":1950000,"betId":180,"betAmount":50000},{"fishId":"2","winAmount":2200000,"betId":180,"betAmount":50000},{"fishId":"3","winAmount":250000,"betId":180,"betAmount":50000},{"fishId":"4","winAmount":1200000,"betId":180,"betAmount":50000},{"fishId":"14","winAmount":3000000,"betId":180,"betAmount":50000},{"fishId":"22","winAmount":9000000,"betId":180,"betAmount":50000}],"jpWinAmount":0,"formatVersion":"1-0","userInfo":{"userId":"user1","userType":"user","userBrand":"xxx","displayName":"Ktek U.1138"},"betInfo":[{"betId":180,"type":"boom","unitAmount":50000,"amount":0,"fishId":"0","fishCount":19},{"betId":180,"type":"boom","unitAmount":50000,"amount":0,"fishId":"1","fishCount":13},{"betId":180,"type":"boom","unitAmount":50000,"amount":0,"fishId":"2","fishCount":11},{"betId":180,"type":"boom","unitAmount":50000,"amount":0,"fishId":"3","fishCount":1},{"betId":180,"type":"boom","unitAmount":50000,"amount":0,"fishId":"4","fishCount":4},{"betId":180,"type":"boom","unitAmount":50000,"amount":0,"fishId":"14","fishCount":3},{"betId":180,"type":"boom","unitAmount":50000,"amount":0,"fishId":"18","fishCount":1},{"betId":180,"type":"boom","unitAmount":50000,"amount":0,"fishId":"20","fishCount":1},{"betId":180,"type":"boom","unitAmount":50000,"amount":0,"fishId":"22","fishCount":1},{"betId":180,"type":"boom","unitAmount":50000,"amount":0,"fishId":"23","fishCount":1}],"winInfo":[{"betId":180,"type":"boom","count":1,"fishId":"0","fishStatus":"win","unitAmount":100000,"amount":1900000,"totalAmount":1900000,"totalRewardAmount":0,"itemRewards":[],"skillRewards":[],"jackpotRewards":[],"eventRewards":[],"fishCount":19},{"betId":180,"type":"boom","count":1,"fishId":"1","fishStatus":"win","unitAmount":150000,"amount":1950000,"totalAmount":1950000,"totalRewardAmount":0,"itemRewards":[],"skillRewards":[],"jackpotRewards":[],"eventRewards":[],"fishCount":13},{"betId":180,"type":"boom","count":1,"fishId":"2","fishStatus":"win","unitAmount":200000,"amount":2200000,"totalAmount":2200000,"totalRewardAmount":0,"itemRewards":[],"skillRewards":[],"jackpotRewards":[],"eventRewards":[],"fishCount":11},{"betId":180,"type":"boom","count":1,"fishId":"3","fishStatus":"win","unitAmount":250000,"amount":250000,"totalAmount":250000,"totalRewardAmount":0,"itemRewards":[],"skillRewards":[],"jackpotRewards":[],"eventRewards":[],"fishCount":1},{"betId":180,"type":"boom","count":1,"fishId":"4","fishStatus":"win","unitAmount":300000,"amount":1200000,"totalAmount":1200000,"totalRewardAmount":0,"itemRewards":[],"skillRewards":[],"jackpotRewards":[],"eventRewards":[],"fishCount":4},{"betId":180,"type":"boom","count":1,"fishId":"14","fishStatus":"win","unitAmount":1500000,"amount":3000000,"totalAmount":3000000,"totalRewardAmount":0,"itemRewards":[],"skillRewards":[],"jackpotRewards":[],"eventRewards":[],"fishCount":2},{"betId":180,"type":"boom","count":1,"fishId":"22","fishStatus":"win","unitAmount":9000000,"amount":9000000,"totalAmount":9000000,"totalRewardAmount":0,"itemRewards":[],"skillRewards":[],"jackpotRewards":[],"eventRewards":[],"fishCount":1}],"isSkipped":false,"gameKind":2},
//             "transformVersion":"2.0",
//             "_isValid":true
//         }
//     ]
//     const fish_log_output = await FishResultV1.buildV1(fish_log, fish_log_raw_message);
//     const fish_log_output_cloned = JSON.parse(JSON.stringify(fish_log_output));
    

//     // console.log(`data: ${JSON.stringify(fish_log_output_cloned[0].msg)}`);

//     fish_log_output.forEach( fishResultData => {
//         testUtil.compareRawMessage(fishResultData, fish_log_raw_message);
//     })

//     const differences = diff(fish_log_output_cloned, fish_log_expected);

//     if (differences) {
//         runTestFail(funcName,differences);
//     }
//     runTestSuccess(funcName);
// }

//NOAH
async function testNoahEndSession() {
    const funcName = arguments.callee.name;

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

    testUtil.compareRawMessage(fish_log_output, fish_log_raw_message);

    const differences = diff(fish_log_output_cloned, fish_log_expected);

    if (differences) {
        runTestFail(funcName,differences);
    }
    runTestSuccess(funcName);
}


async function runTest() {
    await testNormalFishLose();
    await testNormalFishWin();
    await testFish_Bomb_43_Lose()
    await testFish_Bomb_43_Win();
    await testFish_Bomb_43_Skill_Effect();
    await testBountyFishWin();
    await testCharacterSkill();
    await testNoahEndSession();
    await testKrakenLose();
}


runTest();