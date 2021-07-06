const diff = require('deep-diff');
const {
    compareRawMessage,
    runTestFail,
    runTestSuccess,
    testModelFish
} = require('../../../../common/test-util');
const fs = require('fs');
const path = require("path");
const FishResultV1 = require('../../../../../src/services/command/model/fish-v1/fish-result.model');
const FishNoahEndSessionModel = require('../../../../../src/services/command/model/fish-v1/fish-noah-end-session.model');
const userService = require('../../../../../src/services/user-service');

userService.setCached({userId: 'user1', userType : 'USER', brandId : 'xxx', displayName : 'USER 1'});


//Ca 3D
const SERVICE = '1996';

async function testNormalFishLose() {
    const funcName = arguments.callee.name;

    const fish_log = {"ver":1,"cat":"fish","sId":"ktf_1996","iId":"1996","svId":"6420","act":"Bet","uId":"user1","dn":"YunoBigboy","uTp":"USER","gKd":"3","dId":"desk_0","psId":"9c9d6e83-bbfe-40fb-84d7-1820dbc1fadf","lTp":"Normal","conts":[{"bId":50,"bAmt":1000,"fId":233,"fKd":25,"fcate":"normal","payout":100,"status":"LOSE","wAmt":0,"frTy":0,"tiUtc":1623741979608,"items":[],"uid":0}]};

    const fish_log_raw_message = {message : fish_log};
    const fish_log_expected = [
        {
            "rawMsg": fish_log_raw_message,
            "msg": {"serviceId":"1996","sessionId":"9c9d6e83-bbfe-40fb-84d7-1820dbc1fadf","sessionStatus":"lose","fishStatus":"lose","sessionType":"bullet","timestamp":1623741979608,"totalBullet":1,"userId":"user1","refFishId":25,"winAmount":0,"betAmount":1000,"winloss":-1000,"tableType":"vip","tableId":"desk_0","fireType":0,"userType":"user","displayName":"YunoBigboy","userBrand":"xxx","betIdsAggs":[{"betId":50,"count":1}],"fishIds":[25],"winFishDetails":[],"jpWinAmount":0,"formatVersion":"1-0","userInfo":{"userId":"user1","userType":"user","userBrand":"xxx","displayName":"YunoBigboy"},"betInfo":[{"betId":50,"type":"bullet","unitAmount":1000,"amount":1000,"fishId":25,"fishCount":1}],"winInfo":[],"isSkipped":false,"gameKind":"3"},
            "transformVersion":"2.0",
            "_isValid":true
        }
    ]
    const fish_log_output = await FishResultV1.buildV1(fish_log, fish_log_raw_message);
    const fish_log_output_cloned = JSON.parse(JSON.stringify(fish_log_output));
    
    fish_log_output.forEach( fishResultData => {
        compareRawMessage(fishResultData, fish_log_raw_message);
        testModelFish(fishResultData, SERVICE, funcName);
    })

    const differences = diff(fish_log_output_cloned, fish_log_expected);

    if (differences) {
        console.log(`data: ${JSON.stringify(fish_log_output_cloned[0].msg)}`);
        runTestFail(SERVICE,funcName,differences);
    }

    runTestSuccess(SERVICE,funcName);
}


async function testNormalFishWin() {
    const funcName = arguments.callee.name;
    const fish_log = {"ver":1,"cat":"fish","sId":"ktf_1996","iId":"1996","svId":"6420","act":"Bet","uId":"user1","dn":"YunoBigboy","uTp":"USER","gKd":"3","dId":"desk_0","psId":"9c9d6e83-bbfe-40fb-84d7-1820dbc1fadf","lTp":"Normal","conts":[{"bId":50,"bAmt":1000,"fId":242,"fKd":19,"fcate":"normal","payout":22,"status":"LOSE","wAmt":0,"frTy":0,"tiUtc":1623741979882,"items":[],"uid":0},{"bId":50,"bAmt":1000,"fId":242,"fKd":19,"fcate":"normal","payout":22,"status":"LOSE","wAmt":0,"frTy":0,"tiUtc":1623741980149,"items":[],"uid":0},{"bId":50,"bAmt":1000,"fId":242,"fKd":19,"fcate":"normal","payout":22,"status":"LOSE","wAmt":0,"frTy":0,"tiUtc":1623741980428,"items":[],"uid":0},{"bId":50,"bAmt":1000,"fId":282,"fKd":2,"fcate":"normal","payout":3,"status":"WIN","wAmt":3000,"frTy":0,"tiUtc":1623741985494,"items":[],"uid":0},{"bId":50,"bAmt":1000,"fId":284,"fKd":2,"fcate":"normal","payout":3,"status":"WIN","wAmt":3000,"frTy":0,"tiUtc":1623741986000,"items":[],"uid":0},{"bId":50,"bAmt":1000,"fId":278,"fKd":2,"fcate":"normal","payout":3,"status":"WIN","wAmt":3000,"frTy":0,"tiUtc":1623741986345,"items":[],"uid":0},{"bId":50,"bAmt":1000,"fId":283,"fKd":2,"fcate":"normal","payout":3,"status":"WIN","wAmt":3000,"frTy":0,"tiUtc":1623741986649,"items":[],"uid":0},{"bId":50,"bAmt":1000,"fId":281,"fKd":2,"fcate":"normal","payout":3,"status":"LOSE","wAmt":0,"frTy":0,"tiUtc":1623741986980,"items":[],"uid":0},{"bId":50,"bAmt":1000,"fId":281,"fKd":2,"fcate":"normal","payout":3,"status":"LOSE","wAmt":0,"frTy":0,"tiUtc":1623741987392,"items":[],"uid":0}]};
    const fish_log_raw_message = {message : fish_log};
    const fish_log_expected = require('./expected_logs/normal-fish-win.json');
    const fish_log_output = await FishResultV1.buildV1(fish_log, fish_log_raw_message);
    const fish_log_output_cloned = JSON.parse(JSON.stringify(fish_log_output));
    

    fish_log_output.forEach( fishResultData => {
        compareRawMessage(fishResultData, fish_log_raw_message);
        testModelFish(fishResultData, SERVICE, funcName);
    })

    const differences = diff(fish_log_output_cloned, fish_log_expected);

    if (differences) {
        console.log(`data: ${JSON.stringify(fish_log_output_cloned)}`);
        runTestFail(SERVICE,funcName,differences);
    }

    runTestSuccess(SERVICE,funcName);
}

//FISH-BOMB

async function testFish_Bomb_43_Lose() {
    const funcName = arguments.callee.name;

    const fish_log = {"ver":1,"cat":"fish","sId":"ktf_1996","iId":"1996","svId":"6420","act":"Bet","uId":"user1","dn":"YunoBigboy","uTp":"USER","gKd":"3","dId":"desk_0","psId":"5cadc308-4536-4b36-bd6d-710643438d3e","lTp":"Normal","conts":[{"bId":50,"bAmt":1000,"fId":1216,"fKd":43,"fcate":"normal","payout":400,"status":"LOSE","wAmt":0,"frTy":3,"tiUtc":1623745617774,"items":[],"uid":0},{"bId":50,"bAmt":1000,"fId":1216,"fKd":43,"fcate":"normal","payout":400,"status":"LOSE","wAmt":0,"frTy":3,"tiUtc":1623745617901,"items":[],"uid":0},{"bId":50,"bAmt":1000,"fId":1216,"fKd":43,"fcate":"normal","payout":400,"status":"LOSE","wAmt":0,"frTy":3,"tiUtc":1623745617999,"items":[],"uid":0},{"bId":50,"bAmt":1000,"fId":1216,"fKd":43,"fcate":"normal","payout":400,"status":"LOSE","wAmt":0,"frTy":3,"tiUtc":1623745618113,"items":[],"uid":0},{"bId":50,"bAmt":1000,"fId":1216,"fKd":43,"fcate":"normal","payout":400,"status":"LOSE","wAmt":0,"frTy":3,"tiUtc":1623745618231,"items":[],"uid":0},{"bId":50,"bAmt":1000,"fId":1216,"fKd":43,"fcate":"normal","payout":400,"status":"LOSE","wAmt":0,"frTy":3,"tiUtc":1623745618350,"items":[],"uid":0},{"bId":50,"bAmt":1000,"fId":1216,"fKd":43,"fcate":"normal","payout":400,"status":"LOSE","wAmt":0,"frTy":3,"tiUtc":1623745618464,"items":[],"uid":0},{"bId":50,"bAmt":1000,"fId":1216,"fKd":43,"fcate":"normal","payout":400,"status":"LOSE","wAmt":0,"frTy":3,"tiUtc":1623745618586,"items":[],"uid":0},{"bId":50,"bAmt":1000,"fId":1216,"fKd":43,"fcate":"normal","payout":400,"status":"LOSE","wAmt":0,"frTy":3,"tiUtc":1623745618696,"items":[],"uid":0},{"bId":50,"bAmt":1000,"fId":1216,"fKd":43,"fcate":"normal","payout":400,"status":"LOSE","wAmt":0,"frTy":3,"tiUtc":1623745618816,"items":[],"uid":0},{"bId":50,"bAmt":1000,"fId":1216,"fKd":43,"fcate":"normal","payout":400,"status":"LOSE","wAmt":0,"frTy":3,"tiUtc":1623745618933,"items":[],"uid":0},{"bId":50,"bAmt":1000,"fId":1216,"fKd":43,"fcate":"normal","payout":400,"status":"LOSE","wAmt":0,"frTy":3,"tiUtc":1623745619051,"items":[],"uid":0},{"bId":50,"bAmt":1000,"fId":1216,"fKd":43,"fcate":"normal","payout":400,"status":"LOSE","wAmt":0,"frTy":3,"tiUtc":1623745619169,"items":[],"uid":0},{"bId":50,"bAmt":1000,"fId":1216,"fKd":43,"fcate":"normal","payout":400,"status":"LOSE","wAmt":0,"frTy":3,"tiUtc":1623745619278,"items":[],"uid":0},{"bId":50,"bAmt":1000,"fId":1216,"fKd":43,"fcate":"normal","payout":400,"status":"LOSE","wAmt":0,"frTy":3,"tiUtc":1623745619422,"items":[],"uid":0},{"bId":50,"bAmt":1000,"fId":1216,"fKd":43,"fcate":"normal","payout":400,"status":"LOSE","wAmt":0,"frTy":3,"tiUtc":1623745619520,"items":[],"uid":0},{"bId":50,"bAmt":1000,"fId":1216,"fKd":43,"fcate":"normal","payout":400,"status":"LOSE","wAmt":0,"frTy":3,"tiUtc":1623745619630,"items":[],"uid":0},{"bId":50,"bAmt":1000,"fId":1216,"fKd":43,"fcate":"normal","payout":400,"status":"LOSE","wAmt":0,"frTy":3,"tiUtc":1623745619744,"items":[],"uid":0},{"bId":50,"bAmt":1000,"fId":1216,"fKd":43,"fcate":"normal","payout":400,"status":"LOSE","wAmt":0,"frTy":3,"tiUtc":1623745619863,"items":[],"uid":0}]};
    const fish_log_raw_message = {message : fish_log};
    const fish_log_expected =  require('./expected_logs/fish-bomb-lose.json');;
    const fish_log_output = await FishResultV1.buildV1(fish_log, fish_log_raw_message);
    const fish_log_output_cloned = JSON.parse(JSON.stringify(fish_log_output));
    


    fish_log_output.forEach( fishResultData => {
        compareRawMessage(fishResultData, fish_log_raw_message);
        testModelFish(fishResultData, SERVICE, funcName);
    })

    const differences = diff(fish_log_output_cloned, fish_log_expected);

    if (differences) {
        console.log(`data: ${JSON.stringify(fish_log_output_cloned)}`);
        runTestFail(SERVICE,funcName,differences);
    }

    runTestSuccess(SERVICE,funcName);
}

async function testFish_Bomb_43_Win() {
    const funcName = arguments.callee.name;

    const fish_log = {"ver":1,"cat":"fish","sId":"ktf_1996","iId":"1996","svId":"6420","act":"Bet","uId":"user1","dn":"YunoBigboy","uTp":"USER","gKd":"3","dId":"desk_0","psId":"429cb647-b8e6-4c78-af44-01cad1575000","lTp":"Normal","conts":[{"bId":50,"bAmt":1000,"fId":579,"fKd":43,"fcate":"normal","payout":200,"status":"LOSE","wAmt":0,"frTy":3,"tiUtc":1623744380669,"items":[],"uid":0},{"bId":50,"bAmt":1000,"fId":579,"fKd":43,"fcate":"normal","payout":200,"status":"LOSE","wAmt":0,"frTy":3,"tiUtc":1623744380777,"items":[],"uid":0},{"bId":50,"bAmt":1000,"fId":579,"fKd":43,"fcate":"normal","payout":200,"status":"WIN","wAmt":0,"frTy":3,"tiUtc":1623744380894,"items":[],"uid":0}]};
    const fish_log_raw_message = {message : fish_log};
    const fish_log_expected = require('./expected_logs/fish-bomb-win.json');
    const fish_log_output = await FishResultV1.buildV1(fish_log, fish_log_raw_message);
    const fish_log_output_cloned = JSON.parse(JSON.stringify(fish_log_output));
    
    fish_log_output.forEach( fishResultData => {
        compareRawMessage(fishResultData, fish_log_raw_message);
        testModelFish(fishResultData, SERVICE, funcName);
    })

    const differences = diff(fish_log_output_cloned, fish_log_expected);

    if (differences) {
        console.log(`data: ${JSON.stringify(fish_log_output_cloned)}`);
        runTestFail(SERVICE,funcName,differences);
    }

    runTestSuccess(SERVICE,funcName);
}


async function testFish_Bomb_43_Skill_Effect() {
    const funcName = arguments.callee.name;

    const fish_log = {"ver":1,"cat":"fish","sId":"ktf_1996","iId":"1996","svId":"6420","act":"Bet","uId":"user1","dn":"YunoBigboy","uTp":"USER","gKd":"3","dId":"desk_0","psId":"429cb647-b8e6-4c78-af44-01cad1575000","lTp":"Bomb","cont":{"bAmt":1000,"mulRe":0,"wAmt":327000,"bId":50,"skId":5,"skNa":"Bomb","status":"WIN","tiUtc":1623744380895,"mulg":1,"time":0,"count":0,"dt":[{"wAmt":2000,"pay":2,"fKd":1,"status":"WIN"},{"wAmt":2000,"pay":2,"fKd":1,"status":"WIN"},{"wAmt":2000,"pay":2,"fKd":1,"status":"WIN"},{"wAmt":2000,"pay":2,"fKd":1,"status":"WIN"},{"wAmt":2000,"pay":2,"fKd":1,"status":"WIN"},{"wAmt":2000,"pay":2,"fKd":1,"status":"WIN"},{"wAmt":2000,"pay":2,"fKd":1,"status":"WIN"},{"wAmt":2000,"pay":2,"fKd":1,"status":"WIN"},{"wAmt":2000,"pay":2,"fKd":1,"status":"WIN"},{"wAmt":2000,"pay":2,"fKd":1,"status":"WIN"},{"wAmt":2000,"pay":2,"fKd":1,"status":"WIN"},{"wAmt":2000,"pay":2,"fKd":1,"status":"WIN"},{"wAmt":2000,"pay":2,"fKd":1,"status":"WIN"},{"wAmt":3000,"pay":3,"fKd":2,"status":"WIN"},{"wAmt":3000,"pay":3,"fKd":2,"status":"WIN"},{"wAmt":3000,"pay":3,"fKd":2,"status":"WIN"},{"wAmt":3000,"pay":3,"fKd":2,"status":"WIN"},{"wAmt":3000,"pay":3,"fKd":2,"status":"WIN"},{"wAmt":3000,"pay":3,"fKd":2,"status":"WIN"},{"wAmt":3000,"pay":3,"fKd":2,"status":"WIN"},{"wAmt":3000,"pay":3,"fKd":2,"status":"WIN"},{"wAmt":3000,"pay":3,"fKd":2,"status":"WIN"},{"wAmt":3000,"pay":3,"fKd":2,"status":"WIN"},{"wAmt":3000,"pay":3,"fKd":2,"status":"WIN"},{"wAmt":3000,"pay":3,"fKd":2,"status":"WIN"},{"wAmt":3000,"pay":3,"fKd":2,"status":"WIN"},{"wAmt":3000,"pay":3,"fKd":2,"status":"WIN"},{"wAmt":3000,"pay":3,"fKd":2,"status":"WIN"},{"wAmt":3000,"pay":3,"fKd":2,"status":"WIN"},{"wAmt":3000,"pay":3,"fKd":2,"status":"WIN"},{"wAmt":3000,"pay":3,"fKd":2,"status":"WIN"},{"wAmt":3000,"pay":3,"fKd":2,"status":"WIN"},{"wAmt":3000,"pay":3,"fKd":2,"status":"WIN"},{"wAmt":3000,"pay":3,"fKd":2,"status":"WIN"},{"wAmt":3000,"pay":3,"fKd":2,"status":"WIN"},{"wAmt":3000,"pay":3,"fKd":2,"status":"WIN"},{"wAmt":3000,"pay":3,"fKd":2,"status":"WIN"},{"wAmt":3000,"pay":3,"fKd":2,"status":"WIN"},{"wAmt":3000,"pay":3,"fKd":2,"status":"WIN"},{"wAmt":3000,"pay":3,"fKd":2,"status":"WIN"},{"wAmt":3000,"pay":3,"fKd":2,"status":"WIN"},{"wAmt":3000,"pay":3,"fKd":2,"status":"WIN"},{"wAmt":3000,"pay":3,"fKd":2,"status":"WIN"},{"wAmt":3000,"pay":3,"fKd":2,"status":"WIN"},{"wAmt":0,"pay":7,"fKd":6,"status":"LOSE"},{"wAmt":8000,"pay":8,"fKd":7,"status":"WIN"},{"wAmt":0,"pay":8,"fKd":7,"status":"LOSE"},{"wAmt":0,"pay":8,"fKd":7,"status":"LOSE"},{"wAmt":0,"pay":8,"fKd":7,"status":"LOSE"},{"wAmt":0,"pay":10,"fKd":9,"status":"LOSE"},{"wAmt":0,"pay":10,"fKd":9,"status":"LOSE"},{"wAmt":0,"pay":10,"fKd":9,"status":"LOSE"},{"wAmt":0,"pay":10,"fKd":11,"status":"LOSE"},{"wAmt":0,"pay":12,"fKd":13,"status":"LOSE"},{"wAmt":0,"pay":12,"fKd":13,"status":"LOSE"},{"wAmt":0,"pay":12,"fKd":13,"status":"LOSE"},{"wAmt":0,"pay":18,"fKd":15,"status":"LOSE"},{"wAmt":0,"pay":18,"fKd":15,"status":"LOSE"},{"wAmt":0,"pay":20,"fKd":17,"status":"LOSE"},{"wAmt":0,"pay":20,"fKd":17,"status":"LOSE"},{"wAmt":0,"pay":20,"fKd":17,"status":"LOSE"},{"wAmt":0,"pay":22,"fKd":19,"status":"LOSE"},{"wAmt":0,"pay":22,"fKd":19,"status":"LOSE"},{"wAmt":0,"pay":30,"fKd":11,"status":"LOSE"},{"wAmt":0,"pay":30,"fKd":21,"status":"LOSE"},{"wAmt":0,"pay":40,"fKd":23,"status":"LOSE"},{"wAmt":0,"pay":45,"fKd":21,"status":"LOSE"},{"wAmt":50000,"pay":50,"fKd":25,"status":"WIN"},{"wAmt":0,"pay":60,"fKd":21,"status":"LOSE"},{"wAmt":0,"pay":60,"fKd":23,"status":"LOSE"},{"wAmt":0,"pay":100,"fKd":35,"status":"LOSE"},{"wAmt":0,"pay":120,"fKd":25,"status":"LOSE"},{"wAmt":0,"pay":140,"fKd":35,"status":"LOSE"},{"wAmt":150000,"pay":150,"fKd":29,"status":"WIN"},{"wAmt":0,"pay":300,"fKd":30,"status":"LOSE"}]}};
    const fish_log_raw_message = {message : fish_log};
    const fish_log_expected = [
        {
            "rawMsg": fish_log_raw_message,
            "msg": {"serviceId":"1996","sessionId":"429cb647-b8e6-4c78-af44-01cad1575000","sessionStatus":"win","fishStatus":null,"sessionType":"boom","timestamp":1623744380895,"totalBullet":1,"userId":"user1","refFishId":43,"winAmount":327000,"betAmount":0,"winloss":327000,"tableType":"vip","tableId":"desk_0","fireType":0,"metaData":{},"userType":"user","displayName":"YunoBigboy","userBrand":"xxx","betIdsAggs":[{"betId":"boom","count":1}],"fishIds":["1","2","6","7","9","11","13","15","17","19","21","23","25","29","30","35"],"winFishDetails":[{"fishId":"1","winAmount":26000,"betId":50,"betAmount":1000},{"fishId":"2","winAmount":93000,"betId":50,"betAmount":1000},{"fishId":"7","winAmount":8000,"betId":50,"betAmount":1000},{"fishId":"25","winAmount":50000,"betId":50,"betAmount":1000},{"fishId":"29","winAmount":150000,"betId":50,"betAmount":1000}],"jpWinAmount":0,"formatVersion":"1-0","userInfo":{"userId":"user1","userType":"user","userBrand":"xxx","displayName":"YunoBigboy"},"betInfo":[{"betId":50,"type":"boom","unitAmount":1000,"amount":0,"fishId":"1","fishCount":13},{"betId":50,"type":"boom","unitAmount":1000,"amount":0,"fishId":"2","fishCount":31},{"betId":50,"type":"boom","unitAmount":1000,"amount":0,"fishId":"6","fishCount":1},{"betId":50,"type":"boom","unitAmount":1000,"amount":0,"fishId":"7","fishCount":4},{"betId":50,"type":"boom","unitAmount":1000,"amount":0,"fishId":"9","fishCount":3},{"betId":50,"type":"boom","unitAmount":1000,"amount":0,"fishId":"11","fishCount":2},{"betId":50,"type":"boom","unitAmount":1000,"amount":0,"fishId":"13","fishCount":3},{"betId":50,"type":"boom","unitAmount":1000,"amount":0,"fishId":"15","fishCount":2},{"betId":50,"type":"boom","unitAmount":1000,"amount":0,"fishId":"17","fishCount":3},{"betId":50,"type":"boom","unitAmount":1000,"amount":0,"fishId":"19","fishCount":2},{"betId":50,"type":"boom","unitAmount":1000,"amount":0,"fishId":"21","fishCount":3},{"betId":50,"type":"boom","unitAmount":1000,"amount":0,"fishId":"23","fishCount":2},{"betId":50,"type":"boom","unitAmount":1000,"amount":0,"fishId":"25","fishCount":2},{"betId":50,"type":"boom","unitAmount":1000,"amount":0,"fishId":"29","fishCount":1},{"betId":50,"type":"boom","unitAmount":1000,"amount":0,"fishId":"30","fishCount":1},{"betId":50,"type":"boom","unitAmount":1000,"amount":0,"fishId":"35","fishCount":2}],"winInfo":[{"betId":50,"type":"boom","count":1,"fishId":"1","fishStatus":"win","unitAmount":2000,"amount":26000,"totalAmount":26000,"totalRewardAmount":0,"itemRewards":[],"skillRewards":[],"jackpotRewards":[],"eventRewards":[],"fishCount":13},{"betId":50,"type":"boom","count":1,"fishId":"2","fishStatus":"win","unitAmount":3000,"amount":93000,"totalAmount":93000,"totalRewardAmount":0,"itemRewards":[],"skillRewards":[],"jackpotRewards":[],"eventRewards":[],"fishCount":31},{"betId":50,"type":"boom","count":1,"fishId":"7","fishStatus":"win","unitAmount":8000,"amount":8000,"totalAmount":8000,"totalRewardAmount":0,"itemRewards":[],"skillRewards":[],"jackpotRewards":[],"eventRewards":[],"fishCount":1},{"betId":50,"type":"boom","count":1,"fishId":"25","fishStatus":"win","unitAmount":50000,"amount":50000,"totalAmount":50000,"totalRewardAmount":0,"itemRewards":[],"skillRewards":[],"jackpotRewards":[],"eventRewards":[],"fishCount":1},{"betId":50,"type":"boom","count":1,"fishId":"29","fishStatus":"win","unitAmount":150000,"amount":150000,"totalAmount":150000,"totalRewardAmount":0,"itemRewards":[],"skillRewards":[],"jackpotRewards":[],"eventRewards":[],"fishCount":1}],"isSkipped":false,"gameKind":"3"},
            "transformVersion":"2.0",
            "_isValid":true
        }
    ]
    const fish_log_output = await FishResultV1.buildV1(fish_log, fish_log_raw_message);
    const fish_log_output_cloned = JSON.parse(JSON.stringify(fish_log_output));
    


    fish_log_output.forEach( fishResultData => {
        compareRawMessage(fishResultData, fish_log_raw_message);
        testModelFish(fishResultData, SERVICE, funcName);
    })

    const differences = diff(fish_log_output_cloned, fish_log_expected);

    if (differences) {
        console.log(`data: ${JSON.stringify(fish_log_output_cloned[0].msg)}`);
        runTestFail(SERVICE,funcName,differences);
    }

    runTestSuccess(SERVICE,funcName);
}

//FISH-FIRESTORM

async function testFish_FireStorm_49_Lose() {
    const funcName = arguments.callee.name;

    const fish_log = {"ver":1,"cat":"fish","sId":"ktf_1996","iId":"1996","svId":"6420","act":"Bet","uId":"user1","dn":"YunoBigboy","uTp":"USER","gKd":"3","dId":"desk_0","psId":"73bf0e38-c130-4829-8c5c-0308a38093c0","lTp":"Normal","conts":[{"bId":50,"bAmt":1000,"fId":1525,"fKd":49,"fcate":"normal","payout":500,"status":"LOSE","wAmt":0,"frTy":3,"tiUtc":1623746809262,"items":[],"uid":0},{"bId":50,"bAmt":1000,"fId":1525,"fKd":49,"fcate":"normal","payout":500,"status":"LOSE","wAmt":0,"frTy":3,"tiUtc":1623746809315,"items":[],"uid":0},{"bId":50,"bAmt":1000,"fId":1525,"fKd":49,"fcate":"normal","payout":500,"status":"LOSE","wAmt":0,"frTy":3,"tiUtc":1623746809589,"items":[],"uid":0},{"bId":50,"bAmt":1000,"fId":1525,"fKd":49,"fcate":"normal","payout":500,"status":"LOSE","wAmt":0,"frTy":3,"tiUtc":1623746809670,"items":[],"uid":0},{"bId":50,"bAmt":1000,"fId":1525,"fKd":49,"fcate":"normal","payout":500,"status":"LOSE","wAmt":0,"frTy":3,"tiUtc":1623746810013,"items":[],"uid":0},{"bId":50,"bAmt":1000,"fId":1525,"fKd":49,"fcate":"normal","payout":500,"status":"LOSE","wAmt":0,"frTy":3,"tiUtc":1623746810125,"items":[],"uid":0},{"bId":50,"bAmt":1000,"fId":1525,"fKd":49,"fcate":"normal","payout":500,"status":"LOSE","wAmt":0,"frTy":3,"tiUtc":1623746810267,"items":[],"uid":0},{"bId":50,"bAmt":1000,"fId":1525,"fKd":49,"fcate":"normal","payout":500,"status":"LOSE","wAmt":0,"frTy":3,"tiUtc":1623746810466,"items":[],"uid":0},{"bId":50,"bAmt":1000,"fId":1525,"fKd":49,"fcate":"normal","payout":500,"status":"LOSE","wAmt":0,"frTy":3,"tiUtc":1623746810595,"items":[],"uid":0},{"bId":50,"bAmt":1000,"fId":1525,"fKd":49,"fcate":"normal","payout":500,"status":"LOSE","wAmt":0,"frTy":3,"tiUtc":1623746810714,"items":[],"uid":0},{"bId":50,"bAmt":1000,"fId":1525,"fKd":49,"fcate":"normal","payout":500,"status":"LOSE","wAmt":0,"frTy":3,"tiUtc":1623746810996,"items":[],"uid":0},{"bId":50,"bAmt":1000,"fId":1525,"fKd":49,"fcate":"normal","payout":500,"status":"LOSE","wAmt":0,"frTy":3,"tiUtc":1623746811059,"items":[],"uid":0},{"bId":50,"bAmt":1000,"fId":1525,"fKd":49,"fcate":"normal","payout":500,"status":"LOSE","wAmt":0,"frTy":3,"tiUtc":1623746811176,"items":[],"uid":0},{"bId":50,"bAmt":1000,"fId":1525,"fKd":49,"fcate":"normal","payout":500,"status":"LOSE","wAmt":0,"frTy":3,"tiUtc":1623746811297,"items":[],"uid":0},{"bId":50,"bAmt":1000,"fId":1525,"fKd":49,"fcate":"normal","payout":500,"status":"LOSE","wAmt":0,"frTy":3,"tiUtc":1623746811533,"items":[],"uid":0},{"bId":50,"bAmt":1000,"fId":1525,"fKd":49,"fcate":"normal","payout":500,"status":"LOSE","wAmt":0,"frTy":3,"tiUtc":1623746811677,"items":[],"uid":0},{"bId":50,"bAmt":1000,"fId":1525,"fKd":49,"fcate":"normal","payout":500,"status":"LOSE","wAmt":0,"frTy":3,"tiUtc":1623746811773,"items":[],"uid":0},{"bId":50,"bAmt":1000,"fId":1525,"fKd":49,"fcate":"normal","payout":500,"status":"LOSE","wAmt":0,"frTy":3,"tiUtc":1623746812043,"items":[],"uid":0},{"bId":50,"bAmt":1000,"fId":1525,"fKd":49,"fcate":"normal","payout":500,"status":"LOSE","wAmt":0,"frTy":3,"tiUtc":1623746812121,"items":[],"uid":0},{"bId":50,"bAmt":1000,"fId":1525,"fKd":49,"fcate":"normal","payout":500,"status":"LOSE","wAmt":0,"frTy":3,"tiUtc":1623746812239,"items":[],"uid":0}]};
    const fish_log_raw_message = {message : fish_log};
    const fish_log_expected =  require('./expected_logs/fish-firestorm-lose.json');
    const fish_log_output = await FishResultV1.buildV1(fish_log, fish_log_raw_message);
    const fish_log_output_cloned = JSON.parse(JSON.stringify(fish_log_output));
    


    fish_log_output.forEach( fishResultData => {
        compareRawMessage(fishResultData, fish_log_raw_message);
        testModelFish(fishResultData, SERVICE, funcName);
    })

    const differences = diff(fish_log_output_cloned, fish_log_expected);

    if (differences) {
        console.log(`data: ${JSON.stringify(fish_log_output_cloned)}`);
        runTestFail(SERVICE,funcName,differences);
    }

    runTestSuccess(SERVICE,funcName);
}

async function testFish_FireStorm_49_Win() {
    const funcName = arguments.callee.name;

    const fish_log = {"ver":1,"cat":"fish","sId":"ktf_1996","iId":"1996","svId":"6420","act":"Bet","uId":"user1","dn":"YunoBigboy","uTp":"USER","gKd":"3","dId":"desk_0","psId":"34ba3977-5c72-4a7b-83dd-5dd7c944bfd4","lTp":"Normal","conts":[{"bId":50,"bAmt":1000,"fId":330,"fKd":49,"fcate":"normal","payout":500,"status":"WIN","wAmt":0,"frTy":3,"tiUtc":1623747555602,"items":[],"uid":"6f81089b-dbfa-4a89-82a8-b6aff975af16"}]};
    const fish_log_raw_message = {message : fish_log};
    const fish_log_expected = [
        {
            "rawMsg": fish_log_raw_message,
            "msg": {"serviceId":"1996","sessionId":"34ba3977-5c72-4a7b-83dd-5dd7c944bfd4","sessionStatus":"lose","fishStatus":"win","sessionType":"bullet","timestamp":1623747555602,"totalBullet":1,"userId":"user1","refFishId":49,"winAmount":0,"betAmount":1000,"winloss":-1000,"tableType":"vip","tableId":"desk_0","fireType":3,"userType":"user","displayName":"YunoBigboy","userBrand":"xxx","betIdsAggs":[{"betId":50,"count":1}],"fishIds":[49],"winFishDetails":[{"fishId":49,"winAmount":0,"betId":50,"betAmount":1000}],"jpWinAmount":0,"formatVersion":"1-0","userInfo":{"userId":"user1","userType":"user","userBrand":"xxx","displayName":"YunoBigboy"},"betInfo":[{"betId":50,"type":"bullet","unitAmount":1000,"amount":1000,"fishId":49,"fishCount":1}],"winInfo":[{"betId":50,"subTypes":{"subType1":"unknown","subType2":"unknown","subType3":"unknown","subType4":"unknown"},"type":"bullet","count":0,"fishId":49,"fishStatus":"lose","unitAmount":0,"amount":0,"totalAmount":0,"totalRewardAmount":0,"itemRewards":[],"skillRewards":[],"jackpotRewards":[],"eventRewards":[],"fishCount":1}],"isSkipped":false,"gameKind":"3"},
            "transformVersion":"2.0",
            "_isValid":true
        }
    ]
    const fish_log_output = await FishResultV1.buildV1(fish_log, fish_log_raw_message);
    const fish_log_output_cloned = JSON.parse(JSON.stringify(fish_log_output));
    
    fish_log_output.forEach( fishResultData => {
        compareRawMessage(fishResultData, fish_log_raw_message);
        testModelFish(fishResultData, SERVICE, funcName);
    })

    const differences = diff(fish_log_output_cloned, fish_log_expected);

    if (differences) {
        console.log(`data: ${JSON.stringify(fish_log_output_cloned[0].msg)}`);
        runTestFail(SERVICE,funcName,differences);
    }

    runTestSuccess(SERVICE,funcName);
}


async function testFish_FireStorm_49_Skill_Effect() {
    const funcName = arguments.callee.name;

    const fish_log = {"ver":1,"cat":"fish","sId":"ktf_1996","iId":"1996","svId":"6420","act":"Bet","uId":"user1","dn":"YunoBigboy","uTp":"USER","gKd":"3","dId":"desk_0","psId":"34ba3977-5c72-4a7b-83dd-5dd7c944bfd4","lTp":"FireStorm","conts":[{"bId":50,"bAmt":1000,"fId":397,"fKd":35,"fcate":"normal","payout":100,"status":"WIN","wAmt":100000,"frTy":100008,"tiUtc":1623747567350,"items":[],"uid":"6f81089b-dbfa-4a89-82a8-b6aff975af16"},{"bId":50,"bAmt":1000,"fId":401,"fKd":4,"fcate":"normal","payout":5,"status":"WIN","wAmt":5000,"frTy":100008,"tiUtc":1623747568141,"items":[],"uid":"6f81089b-dbfa-4a89-82a8-b6aff975af16"},{"bId":50,"bAmt":1000,"fId":396,"fKd":25,"fcate":"normal","payout":80,"status":"WIN","wAmt":80000,"frTy":100008,"tiUtc":1623747568801,"items":[],"uid":"6f81089b-dbfa-4a89-82a8-b6aff975af16"},{"bId":50,"bAmt":1000,"fId":399,"fKd":29,"fcate":"normal","payout":250,"status":"WIN","wAmt":250000,"frTy":100008,"tiUtc":1623747569872,"items":[],"uid":"6f81089b-dbfa-4a89-82a8-b6aff975af16"},{"bId":50,"bAmt":1000,"fId":373,"fKd":7,"fcate":"normal","payout":8,"status":"WIN","wAmt":8000,"frTy":100008,"tiUtc":1623747570301,"items":[],"uid":"6f81089b-dbfa-4a89-82a8-b6aff975af16"},{"bId":50,"bAmt":1000,"fId":395,"fKd":25,"fcate":"normal","payout":50,"status":"WIN","wAmt":50000,"frTy":100008,"tiUtc":1623747570370,"items":[],"uid":"6f81089b-dbfa-4a89-82a8-b6aff975af16"},{"bId":50,"bAmt":1000,"fId":372,"fKd":7,"fcate":"normal","payout":8,"status":"WIN","wAmt":8000,"frTy":100008,"tiUtc":1623747570702,"items":[],"uid":"6f81089b-dbfa-4a89-82a8-b6aff975af16"},{"bId":50,"bAmt":1000,"fId":382,"fKd":34,"fcate":"normal","payout":450,"status":"WIN","wAmt":450000,"frTy":100008,"tiUtc":1623747571064,"items":[],"uid":"6f81089b-dbfa-4a89-82a8-b6aff975af16"},{"bId":50,"bAmt":1000,"fId":402,"fKd":4,"fcate":"normal","payout":5,"status":"WIN","wAmt":5000,"frTy":100008,"tiUtc":1623747571171,"items":[],"uid":"6f81089b-dbfa-4a89-82a8-b6aff975af16"},{"bId":50,"bAmt":1000,"fId":368,"fKd":6,"fcate":"normal","payout":7,"status":"WIN","wAmt":7000,"frTy":100008,"tiUtc":1623747571432,"items":[],"uid":"6f81089b-dbfa-4a89-82a8-b6aff975af16"},{"bId":50,"bAmt":1000,"fId":417,"fKd":5,"fcate":"normal","payout":6,"status":"WIN","wAmt":6000,"frTy":100008,"tiUtc":1623747572078,"items":[],"uid":"6f81089b-dbfa-4a89-82a8-b6aff975af16"},{"bId":50,"bAmt":1000,"fId":404,"fKd":1,"fcate":"normal","payout":2,"status":"WIN","wAmt":2000,"frTy":100008,"tiUtc":1623747573801,"items":[],"uid":"6f81089b-dbfa-4a89-82a8-b6aff975af16"},{"bId":50,"bAmt":1000,"fId":405,"fKd":1,"fcate":"normal","payout":2,"status":"WIN","wAmt":2000,"frTy":100008,"tiUtc":1623747573986,"items":[],"uid":"6f81089b-dbfa-4a89-82a8-b6aff975af16"},{"bId":50,"bAmt":1000,"fId":408,"fKd":1,"fcate":"normal","payout":2,"status":"WIN","wAmt":2000,"frTy":100008,"tiUtc":1623747574037,"items":[],"uid":"6f81089b-dbfa-4a89-82a8-b6aff975af16"},{"bId":50,"bAmt":1000,"fId":427,"fKd":2,"fcate":"normal","payout":3,"status":"WIN","wAmt":3000,"frTy":100008,"tiUtc":1623747574325,"items":[],"uid":"6f81089b-dbfa-4a89-82a8-b6aff975af16"},{"bId":50,"bAmt":1000,"fId":413,"fKd":1,"fcate":"normal","payout":2,"status":"WIN","wAmt":2000,"frTy":100008,"tiUtc":1623747574438,"items":[],"uid":"6f81089b-dbfa-4a89-82a8-b6aff975af16"},{"bId":50,"bAmt":1000,"fId":407,"fKd":1,"fcate":"normal","payout":2,"status":"WIN","wAmt":2000,"frTy":100008,"tiUtc":1623747574902,"items":[],"uid":"6f81089b-dbfa-4a89-82a8-b6aff975af16"},{"bId":50,"bAmt":1000,"fId":430,"fKd":2,"fcate":"normal","payout":3,"status":"WIN","wAmt":3000,"frTy":100008,"tiUtc":1623747576435,"items":[],"uid":"6f81089b-dbfa-4a89-82a8-b6aff975af16"},{"bId":50,"bAmt":1000,"fId":429,"fKd":2,"fcate":"normal","payout":3,"status":"WIN","wAmt":3000,"frTy":100008,"tiUtc":1623747576794,"items":[{"id":"firestorm-extra-time","refItem":"FireStorm","type":1000,"count":1,"unitAmount":0,"amount":0}],"uid":"6f81089b-dbfa-4a89-82a8-b6aff975af16"},{"bId":50,"bAmt":1000,"fId":418,"fKd":2,"fcate":"normal","payout":3,"status":"WIN","wAmt":3000,"frTy":100008,"tiUtc":1623747577112,"items":[],"uid":"6f81089b-dbfa-4a89-82a8-b6aff975af16"},{"bId":50,"bAmt":1000,"fId":420,"fKd":2,"fcate":"normal","payout":3,"status":"WIN","wAmt":3000,"frTy":100008,"tiUtc":1623747577544,"items":[],"uid":"6f81089b-dbfa-4a89-82a8-b6aff975af16"},{"bId":50,"bAmt":1000,"fId":423,"fKd":2,"fcate":"normal","payout":3,"status":"WIN","wAmt":3000,"frTy":100008,"tiUtc":1623747577657,"items":[],"uid":"6f81089b-dbfa-4a89-82a8-b6aff975af16"},{"bId":50,"bAmt":1000,"fId":421,"fKd":2,"fcate":"normal","payout":3,"status":"WIN","wAmt":3000,"frTy":100008,"tiUtc":1623747577978,"items":[],"uid":"6f81089b-dbfa-4a89-82a8-b6aff975af16"},{"bId":50,"bAmt":1000,"fId":419,"fKd":2,"fcate":"normal","payout":3,"status":"WIN","wAmt":3000,"frTy":100008,"tiUtc":1623747578158,"items":[],"uid":"6f81089b-dbfa-4a89-82a8-b6aff975af16"},{"bId":50,"bAmt":1000,"fId":428,"fKd":2,"fcate":"normal","payout":3,"status":"WIN","wAmt":3000,"frTy":100008,"tiUtc":1623747578515,"items":[],"uid":"6f81089b-dbfa-4a89-82a8-b6aff975af16"},{"bId":50,"bAmt":1000,"fId":431,"fKd":4,"fcate":"normal","payout":5,"status":"WIN","wAmt":5000,"frTy":100008,"tiUtc":1623747578978,"items":[],"uid":"6f81089b-dbfa-4a89-82a8-b6aff975af16"},{"bId":50,"bAmt":1000,"fId":406,"fKd":1,"fcate":"normal","payout":2,"status":"WIN","wAmt":2000,"frTy":100008,"tiUtc":1623747579617,"items":[],"uid":"6f81089b-dbfa-4a89-82a8-b6aff975af16"},{"bId":50,"bAmt":1000,"fId":422,"fKd":2,"fcate":"normal","payout":3,"status":"WIN","wAmt":3000,"frTy":100008,"tiUtc":1623747579701,"items":[],"uid":"6f81089b-dbfa-4a89-82a8-b6aff975af16"},{"bId":50,"bAmt":1000,"fId":410,"fKd":1,"fcate":"normal","payout":2,"status":"WIN","wAmt":2000,"frTy":100008,"tiUtc":1623747580112,"items":[],"uid":"6f81089b-dbfa-4a89-82a8-b6aff975af16"},{"bId":50,"bAmt":1000,"fId":426,"fKd":2,"fcate":"normal","payout":3,"status":"WIN","wAmt":3000,"frTy":100008,"tiUtc":1623747580624,"items":[],"uid":"6f81089b-dbfa-4a89-82a8-b6aff975af16"},{"bId":50,"bAmt":1000,"fId":411,"fKd":1,"fcate":"normal","payout":2,"status":"WIN","wAmt":2000,"frTy":100008,"tiUtc":1623747580676,"items":[],"uid":"6f81089b-dbfa-4a89-82a8-b6aff975af16"},{"bId":50,"bAmt":1000,"fId":432,"fKd":3,"fcate":"normal","payout":4,"status":"WIN","wAmt":4000,"frTy":100008,"tiUtc":1623747580799,"items":[],"uid":"6f81089b-dbfa-4a89-82a8-b6aff975af16"},{"bId":50,"bAmt":1000,"fId":438,"fKd":9,"fcate":"normal","payout":10,"status":"WIN","wAmt":10000,"frTy":100008,"tiUtc":1623747581352,"items":[{"id":"firestorm-extra-time","refItem":"FireStorm","type":1000,"count":1,"unitAmount":0,"amount":0}],"uid":"6f81089b-dbfa-4a89-82a8-b6aff975af16"},{"bId":50,"bAmt":1000,"fId":433,"fKd":3,"fcate":"normal","payout":4,"status":"WIN","wAmt":4000,"frTy":100008,"tiUtc":1623747581642,"items":[],"uid":"6f81089b-dbfa-4a89-82a8-b6aff975af16"},{"bId":50,"bAmt":1000,"fId":439,"fKd":9,"fcate":"normal","payout":10,"status":"WIN","wAmt":10000,"frTy":100008,"tiUtc":1623747582086,"items":[],"uid":"6f81089b-dbfa-4a89-82a8-b6aff975af16"},{"bId":50,"bAmt":1000,"fId":440,"fKd":11,"fcate":"normal","payout":20,"status":"WIN","wAmt":20000,"frTy":100008,"tiUtc":1623747582639,"items":[],"uid":"6f81089b-dbfa-4a89-82a8-b6aff975af16"},{"bId":50,"bAmt":1000,"fId":434,"fKd":3,"fcate":"normal","payout":4,"status":"WIN","wAmt":4000,"frTy":100008,"tiUtc":1623747582800,"items":[],"uid":"6f81089b-dbfa-4a89-82a8-b6aff975af16"},{"bId":50,"bAmt":1000,"fId":443,"fKd":13,"fcate":"normal","payout":12,"status":"WIN","wAmt":12000,"frTy":100008,"tiUtc":1623747584213,"items":[],"uid":"6f81089b-dbfa-4a89-82a8-b6aff975af16"},{"bId":50,"bAmt":1000,"fId":435,"fKd":3,"fcate":"normal","payout":4,"status":"WIN","wAmt":4000,"frTy":100008,"tiUtc":1623747584385,"items":[],"uid":"6f81089b-dbfa-4a89-82a8-b6aff975af16"},{"bId":50,"bAmt":1000,"fId":445,"fKd":15,"fcate":"normal","payout":18,"status":"WIN","wAmt":18000,"frTy":100008,"tiUtc":1623747585280,"items":[],"uid":"6f81089b-dbfa-4a89-82a8-b6aff975af16"},{"bId":50,"bAmt":1000,"fId":436,"fKd":3,"fcate":"normal","payout":4,"status":"WIN","wAmt":4000,"frTy":100008,"tiUtc":1623747585334,"items":[],"uid":"6f81089b-dbfa-4a89-82a8-b6aff975af16"},{"bId":50,"bAmt":1000,"fId":446,"fKd":17,"fcate":"normal","payout":20,"status":"WIN","wAmt":20000,"frTy":100008,"tiUtc":1623747585849,"items":[],"uid":"6f81089b-dbfa-4a89-82a8-b6aff975af16"},{"bId":50,"bAmt":1000,"fId":444,"fKd":13,"fcate":"normal","payout":12,"status":"WIN","wAmt":12000,"frTy":100008,"tiUtc":1623747587082,"items":[],"uid":"6f81089b-dbfa-4a89-82a8-b6aff975af16"},{"bId":50,"bAmt":1000,"fId":437,"fKd":3,"fcate":"normal","payout":4,"status":"WIN","wAmt":4000,"frTy":100008,"tiUtc":1623747587145,"items":[],"uid":"6f81089b-dbfa-4a89-82a8-b6aff975af16"},{"bId":50,"bAmt":1000,"fId":456,"fKd":19,"fcate":"normal","payout":22,"status":"WIN","wAmt":22000,"frTy":100008,"tiUtc":1623747588130,"items":[],"uid":"6f81089b-dbfa-4a89-82a8-b6aff975af16"},{"bId":50,"bAmt":1000,"fId":442,"fKd":9,"fcate":"normal","payout":10,"status":"WIN","wAmt":10000,"frTy":100008,"tiUtc":1623747588416,"items":[{"id":"firestorm-extra-time","refItem":"FireStorm","type":1000,"count":1,"unitAmount":0,"amount":0}],"uid":"6f81089b-dbfa-4a89-82a8-b6aff975af16"},{"bId":50,"bAmt":1000,"fId":453,"fKd":15,"fcate":"normal","payout":18,"status":"WIN","wAmt":18000,"frTy":100008,"tiUtc":1623747589117,"items":[],"uid":"6f81089b-dbfa-4a89-82a8-b6aff975af16"},{"bId":50,"bAmt":1000,"fId":447,"fKd":7,"fcate":"normal","payout":8,"status":"WIN","wAmt":8000,"frTy":100008,"tiUtc":1623747589643,"items":[],"uid":"6f81089b-dbfa-4a89-82a8-b6aff975af16"},{"bId":50,"bAmt":1000,"fId":454,"fKd":17,"fcate":"normal","payout":20,"status":"WIN","wAmt":20000,"frTy":100008,"tiUtc":1623747589713,"items":[],"uid":"6f81089b-dbfa-4a89-82a8-b6aff975af16"},{"bId":50,"bAmt":1000,"fId":448,"fKd":7,"fcate":"normal","payout":8,"status":"WIN","wAmt":8000,"frTy":100008,"tiUtc":1623747590408,"items":[],"uid":"6f81089b-dbfa-4a89-82a8-b6aff975af16"},{"bId":50,"bAmt":1000,"fId":452,"fKd":13,"fcate":"normal","payout":12,"status":"WIN","wAmt":12000,"frTy":100008,"tiUtc":1623747591145,"items":[],"uid":"6f81089b-dbfa-4a89-82a8-b6aff975af16"},{"bId":50,"bAmt":1000,"fId":457,"fKd":19,"fcate":"normal","payout":22,"status":"WIN","wAmt":22000,"frTy":100008,"tiUtc":1623747591517,"items":[],"uid":"6f81089b-dbfa-4a89-82a8-b6aff975af16"},{"bId":50,"bAmt":1000,"fId":455,"fKd":17,"fcate":"normal","payout":20,"status":"WIN","wAmt":20000,"frTy":100008,"tiUtc":1623747591839,"items":[],"uid":"6f81089b-dbfa-4a89-82a8-b6aff975af16"},{"bId":50,"bAmt":1000,"fId":458,"fKd":4,"fcate":"normal","payout":5,"status":"WIN","wAmt":5000,"frTy":100008,"tiUtc":1623747592019,"items":[],"uid":"6f81089b-dbfa-4a89-82a8-b6aff975af16"},{"bId":50,"bAmt":1000,"fId":463,"fKd":23,"fcate":"normal","payout":40,"status":"WIN","wAmt":40000,"frTy":100008,"tiUtc":1623747592073,"items":[],"uid":"6f81089b-dbfa-4a89-82a8-b6aff975af16"},{"bId":50,"bAmt":1000,"fId":449,"fKd":7,"fcate":"normal","payout":8,"status":"WIN","wAmt":8000,"frTy":100008,"tiUtc":1623747593155,"items":[],"uid":"6f81089b-dbfa-4a89-82a8-b6aff975af16"},{"bId":50,"bAmt":1000,"fId":460,"fKd":23,"fcate":"normal","payout":60,"status":"WIN","wAmt":60000,"frTy":100008,"tiUtc":1623747594655,"items":[],"uid":"6f81089b-dbfa-4a89-82a8-b6aff975af16"},{"bId":50,"bAmt":1000,"fId":464,"fKd":5,"fcate":"normal","payout":6,"status":"WIN","wAmt":6000,"frTy":100008,"tiUtc":1623747595467,"items":[{"id":"firestorm-extra-time","refItem":"FireStorm","type":1000,"count":1,"unitAmount":0,"amount":0}],"uid":"6f81089b-dbfa-4a89-82a8-b6aff975af16"},{"bId":50,"bAmt":1000,"fId":450,"fKd":7,"fcate":"normal","payout":8,"status":"WIN","wAmt":8000,"frTy":100008,"tiUtc":1623747595962,"items":[],"uid":"6f81089b-dbfa-4a89-82a8-b6aff975af16"},{"bId":50,"bAmt":1000,"fId":465,"fKd":21,"fcate":"normal","payout":45,"status":"WIN","wAmt":45000,"frTy":100008,"tiUtc":1623747597181,"items":[],"uid":"6f81089b-dbfa-4a89-82a8-b6aff975af16"},{"bId":50,"bAmt":1000,"fId":461,"fKd":21,"fcate":"normal","payout":30,"status":"WIN","wAmt":30000,"frTy":100008,"tiUtc":1623747597646,"items":[],"uid":"6f81089b-dbfa-4a89-82a8-b6aff975af16"},{"bId":50,"bAmt":1000,"fId":459,"fKd":4,"fcate":"normal","payout":5,"status":"WIN","wAmt":5000,"frTy":100008,"tiUtc":1623747598023,"items":[],"uid":"6f81089b-dbfa-4a89-82a8-b6aff975af16"},{"bId":50,"bAmt":1000,"fId":451,"fKd":7,"fcate":"normal","payout":8,"status":"WIN","wAmt":8000,"frTy":100008,"tiUtc":1623747598477,"items":[],"uid":"6f81089b-dbfa-4a89-82a8-b6aff975af16"},{"bId":50,"bAmt":1000,"fId":493,"fKd":2,"fcate":"normal","payout":3,"status":"WIN","wAmt":3000,"frTy":100008,"tiUtc":1623747600375,"items":[{"id":"firestorm-extra-time","refItem":"FireStorm","type":1000,"count":1,"unitAmount":0,"amount":0}],"uid":"6f81089b-dbfa-4a89-82a8-b6aff975af16"},{"bId":50,"bAmt":1000,"fId":486,"fKd":2,"fcate":"normal","payout":3,"status":"WIN","wAmt":3000,"frTy":100008,"tiUtc":1623747600706,"items":[],"uid":"6f81089b-dbfa-4a89-82a8-b6aff975af16"},{"bId":50,"bAmt":1000,"fId":491,"fKd":2,"fcate":"normal","payout":3,"status":"WIN","wAmt":3000,"frTy":100008,"tiUtc":1623747601326,"items":[],"uid":"6f81089b-dbfa-4a89-82a8-b6aff975af16"},{"bId":50,"bAmt":1000,"fId":475,"fKd":1,"fcate":"normal","payout":2,"status":"WIN","wAmt":2000,"frTy":100008,"tiUtc":1623747601380,"items":[{"id":"firestorm-extra-time","refItem":"FireStorm","type":1000,"count":1,"unitAmount":0,"amount":0}],"uid":"6f81089b-dbfa-4a89-82a8-b6aff975af16"},{"bId":50,"bAmt":1000,"fId":480,"fKd":35,"fcate":"normal","payout":120,"status":"WIN","wAmt":120000,"frTy":100008,"tiUtc":1623747602722,"items":[{"id":"firestorm-extra-time","refItem":"FireStorm","type":1000,"count":1,"unitAmount":0,"amount":0}],"uid":"6f81089b-dbfa-4a89-82a8-b6aff975af16"},{"bId":50,"bAmt":1000,"fId":478,"fKd":1,"fcate":"normal","payout":2,"status":"WIN","wAmt":2000,"frTy":100008,"tiUtc":1623747602888,"items":[],"uid":"6f81089b-dbfa-4a89-82a8-b6aff975af16"},{"bId":50,"bAmt":1000,"fId":477,"fKd":1,"fcate":"normal","payout":2,"status":"WIN","wAmt":2000,"frTy":100008,"tiUtc":1623747603099,"items":[],"uid":"6f81089b-dbfa-4a89-82a8-b6aff975af16"},{"bId":50,"bAmt":1000,"fId":466,"fKd":1,"fcate":"normal","payout":2,"status":"WIN","wAmt":2000,"frTy":100008,"tiUtc":1623747603318,"items":[{"id":"firestorm-extra-time","refItem":"FireStorm","type":4000,"count":1,"unitAmount":0,"amount":0}],"uid":"6f81089b-dbfa-4a89-82a8-b6aff975af16"},{"bId":50,"bAmt":1000,"fId":467,"fKd":1,"fcate":"normal","payout":2,"status":"WIN","wAmt":2000,"frTy":100008,"tiUtc":1623747603427,"items":[],"uid":"6f81089b-dbfa-4a89-82a8-b6aff975af16"},{"bId":50,"bAmt":1000,"fId":471,"fKd":1,"fcate":"normal","payout":2,"status":"WIN","wAmt":2000,"frTy":100008,"tiUtc":1623747603961,"items":[],"uid":"6f81089b-dbfa-4a89-82a8-b6aff975af16"},{"bId":50,"bAmt":1000,"fId":479,"fKd":5,"fcate":"normal","payout":6,"status":"WIN","wAmt":6000,"frTy":100008,"tiUtc":1623747604546,"items":[],"uid":"6f81089b-dbfa-4a89-82a8-b6aff975af16"},{"bId":50,"bAmt":1000,"fId":494,"fKd":4,"fcate":"normal","payout":5,"status":"WIN","wAmt":5000,"frTy":100008,"tiUtc":1623747608180,"items":[{"id":"firestorm-extra-time","refItem":"FireStorm","type":1000,"count":1,"unitAmount":0,"amount":0}],"uid":"6f81089b-dbfa-4a89-82a8-b6aff975af16"},{"bId":50,"bAmt":1000,"fId":504,"fKd":11,"fcate":"normal","payout":30,"status":"WIN","wAmt":30000,"frTy":100008,"tiUtc":1623747608487,"items":[],"uid":"6f81089b-dbfa-4a89-82a8-b6aff975af16"},{"bId":50,"bAmt":1000,"fId":495,"fKd":9,"fcate":"normal","payout":10,"status":"WIN","wAmt":10000,"frTy":100008,"tiUtc":1623747609151,"items":[],"uid":"6f81089b-dbfa-4a89-82a8-b6aff975af16"},{"bId":50,"bAmt":1000,"fId":505,"fKd":9,"fcate":"normal","payout":10,"status":"WIN","wAmt":10000,"frTy":100008,"tiUtc":1623747609267,"items":[],"uid":"6f81089b-dbfa-4a89-82a8-b6aff975af16"},{"bId":50,"bAmt":1000,"fId":496,"fKd":35,"fcate":"normal","payout":120,"status":"WIN","wAmt":120000,"frTy":100008,"tiUtc":1623747609606,"items":[{"id":"firestorm-extra-time","refItem":"FireStorm","type":1000,"count":1,"unitAmount":0,"amount":0}],"uid":"6f81089b-dbfa-4a89-82a8-b6aff975af16"},{"bId":50,"bAmt":1000,"fId":503,"fKd":11,"fcate":"normal","payout":30,"status":"WIN","wAmt":30000,"frTy":100008,"tiUtc":1623747610579,"items":[],"uid":"6f81089b-dbfa-4a89-82a8-b6aff975af16"},{"bId":50,"bAmt":1000,"fId":497,"fKd":3,"fcate":"normal","payout":4,"status":"WIN","wAmt":4000,"frTy":100008,"tiUtc":1623747612293,"items":[],"uid":"6f81089b-dbfa-4a89-82a8-b6aff975af16"},{"bId":50,"bAmt":1000,"fId":498,"fKd":3,"fcate":"normal","payout":4,"status":"WIN","wAmt":4000,"frTy":100008,"tiUtc":1623747613381,"items":[],"uid":"6f81089b-dbfa-4a89-82a8-b6aff975af16"},{"bId":50,"bAmt":1000,"fId":511,"fKd":13,"fcate":"normal","payout":12,"status":"WIN","wAmt":12000,"frTy":100008,"tiUtc":1623747614329,"items":[],"uid":"6f81089b-dbfa-4a89-82a8-b6aff975af16"},{"bId":50,"bAmt":1000,"fId":508,"fKd":25,"fcate":"normal","payout":50,"status":"WIN","wAmt":50000,"frTy":100008,"tiUtc":1623747614468,"items":[],"uid":"6f81089b-dbfa-4a89-82a8-b6aff975af16"},{"bId":50,"bAmt":1000,"fId":499,"fKd":3,"fcate":"normal","payout":4,"status":"WIN","wAmt":4000,"frTy":100008,"tiUtc":1623747615040,"items":[],"uid":"6f81089b-dbfa-4a89-82a8-b6aff975af16"}]};
    const fish_log_raw_message = {message : fish_log};
    const fish_log_expected = require('./expected_logs/fish-firestorm-skill-effect.json');
    const fish_log_output = await FishResultV1.buildV1(fish_log, fish_log_raw_message);
    const fish_log_output_cloned = JSON.parse(JSON.stringify(fish_log_output));
    


    fish_log_output.forEach( fishResultData => {
        compareRawMessage(fishResultData, fish_log_raw_message);
        // testModelFish(fishResultData, SERVICE, funcName); // xxxx
    })

    const differences = diff(fish_log_output_cloned, fish_log_expected);

    if (differences) {
        // console.log(`data: ${JSON.stringify(fish_log_output_cloned)}`);
        const fullPath = path.join(__dirname,'./expected_logs/fish-firestorm-skill-effect.json');
        fs.writeFileSync(fullPath, JSON.stringify(fish_log_output_cloned));
        runTestFail(SERVICE,funcName,differences);
    }

    runTestSuccess(SERVICE,funcName);
}


async function testFish_FireStorm_49_EndSession() {
    const funcName = arguments.callee.name;
    const fish_log = {"ver":1,"cat":"fish","sId":"ktf_1996","iId":"1996","svId":"6420","act":"Bet","uId":"user1","dn":"YunoBigboy","uTp":"USER","gKd":"3","dId":"desk_0","psId":"34ba3977-5c72-4a7b-83dd-5dd7c944bfd4","lTp":"FireStormEndSession","cont":{"bAmt":1000,"mulRe":500,"wAmt":1930000,"bId":50,"skId":8,"skNa":"FireStorm","status":"WIN","tiUtc":1623747616261,"mulg":1,"time":13000,"count":19,"fKd":49}};
    const fish_log_raw_message = {message : fish_log};
    const fish_log_expected = [
        {
            "rawMsg": fish_log_raw_message,
            "msg": {"serviceId":"1996","sessionId":"34ba3977-5c72-4a7b-83dd-5dd7c944bfd4","sessionStatus":"win","fishStatus":null,"sessionType":"fire-storm","timestamp":1623747616261,"userId":"user1","refFishId":49,"winAmount":1930000,"betAmount":0,"winloss":1930000,"tableType":"vip","tableId":"desk_0","fireType":0,"userType":"user","displayName":"YunoBigboy","userBrand":"xxx","betIdsAggs":[],"fishIds":[49],"jpWinAmount":0,"formatVersion":"1-0","userInfo":{"userId":"user1","userType":"user","userBrand":"xxx","displayName":"YunoBigboy"},"betInfo":[],"winInfo":[{"betId":50,"subTypes":{"subType1":"unknown","subType2":"unknown","subType3":"unknown","subType4":"unknown"},"type":"fire-storm","count":0,"fishId":49,"fishStatus":"WIN","unitAmount":0,"amount":0,"totalAmount":0,"totalRewardAmount":0,"itemRewards":[],"skillRewards":[],"jackpotRewards":[],"eventRewards":[],"fishCount":0,"itemRewardSummaries":[{"id":"multiple","value":1},{"id":"time","value":13000}]}],"isSkipped":false,"gameKind":"3"},
            "transformVersion":"2.0",
            "_isValid":true
        }
    ];
    const fish_log_output = await FishResultV1.buildV1(fish_log, fish_log_raw_message);
    const fish_log_output_cloned = JSON.parse(JSON.stringify(fish_log_output));
    


    fish_log_output.forEach( fishResultData => {
        compareRawMessage(fishResultData, fish_log_raw_message);
        // testModelFish(fishResultData, SERVICE, funcName); // xxxx
    })

    const differences = diff(fish_log_output_cloned, fish_log_expected);

    if (differences) {
        console.log(`data: ${JSON.stringify(fish_log_output_cloned)}`);
        runTestFail(SERVICE,funcName,differences);
    }

    runTestSuccess(SERVICE,funcName);
}


//FISH-BOMB

async function testFish_Drill_46_Lose() {
    const funcName = arguments.callee.name;

    const fish_log = {"ver":1,"cat":"fish","sId":"ktf_1996","iId":"1996","svId":"6420","act":"Bet","uId":"user1","dn":"YunoBigboy","uTp":"USER","gKd":"3","dId":"desk_0","psId":"107f2f92-56c9-4e12-8d37-a4890a5563fc","lTp":"Normal","conts":[{"bId":50,"bAmt":1000,"fId":1445,"fKd":46,"fcate":"normal","payout":500,"status":"LOSE","wAmt":0,"frTy":3,"tiUtc":1623754928594,"items":[],"uid":0},{"bId":50,"bAmt":1000,"fId":1445,"fKd":46,"fcate":"normal","payout":500,"status":"LOSE","wAmt":0,"frTy":3,"tiUtc":1623754928734,"items":[],"uid":0},{"bId":50,"bAmt":1000,"fId":1445,"fKd":46,"fcate":"normal","payout":500,"status":"LOSE","wAmt":0,"frTy":3,"tiUtc":1623754928828,"items":[],"uid":0},{"bId":50,"bAmt":1000,"fId":1445,"fKd":46,"fcate":"normal","payout":500,"status":"LOSE","wAmt":0,"frTy":3,"tiUtc":1623754928945,"items":[],"uid":0},{"bId":50,"bAmt":1000,"fId":1445,"fKd":46,"fcate":"normal","payout":500,"status":"LOSE","wAmt":0,"frTy":3,"tiUtc":1623754929059,"items":[],"uid":0},{"bId":50,"bAmt":1000,"fId":1445,"fKd":46,"fcate":"normal","payout":500,"status":"LOSE","wAmt":0,"frTy":3,"tiUtc":1623754929177,"items":[],"uid":0},{"bId":50,"bAmt":1000,"fId":1445,"fKd":46,"fcate":"normal","payout":500,"status":"LOSE","wAmt":0,"frTy":3,"tiUtc":1623754929293,"items":[],"uid":0},{"bId":50,"bAmt":1000,"fId":1445,"fKd":46,"fcate":"normal","payout":500,"status":"LOSE","wAmt":0,"frTy":3,"tiUtc":1623754929409,"items":[],"uid":0},{"bId":50,"bAmt":1000,"fId":1445,"fKd":46,"fcate":"normal","payout":500,"status":"LOSE","wAmt":0,"frTy":3,"tiUtc":1623754929526,"items":[],"uid":0},{"bId":50,"bAmt":1000,"fId":1445,"fKd":46,"fcate":"normal","payout":500,"status":"LOSE","wAmt":0,"frTy":3,"tiUtc":1623754929642,"items":[],"uid":0},{"bId":50,"bAmt":1000,"fId":1445,"fKd":46,"fcate":"normal","payout":500,"status":"LOSE","wAmt":0,"frTy":3,"tiUtc":1623754929759,"items":[],"uid":0},{"bId":50,"bAmt":1000,"fId":1445,"fKd":46,"fcate":"normal","payout":500,"status":"LOSE","wAmt":0,"frTy":3,"tiUtc":1623754929877,"items":[],"uid":0},{"bId":50,"bAmt":1000,"fId":1445,"fKd":46,"fcate":"normal","payout":500,"status":"LOSE","wAmt":0,"frTy":3,"tiUtc":1623754929992,"items":[],"uid":0},{"bId":50,"bAmt":1000,"fId":1445,"fKd":46,"fcate":"normal","payout":500,"status":"LOSE","wAmt":0,"frTy":3,"tiUtc":1623754930110,"items":[],"uid":0},{"bId":50,"bAmt":1000,"fId":1445,"fKd":46,"fcate":"normal","payout":500,"status":"LOSE","wAmt":0,"frTy":3,"tiUtc":1623754930231,"items":[],"uid":0},{"bId":50,"bAmt":1000,"fId":1445,"fKd":46,"fcate":"normal","payout":500,"status":"LOSE","wAmt":0,"frTy":3,"tiUtc":1623754930346,"items":[],"uid":0},{"bId":50,"bAmt":1000,"fId":1445,"fKd":46,"fcate":"normal","payout":500,"status":"LOSE","wAmt":0,"frTy":3,"tiUtc":1623754930516,"items":[],"uid":0},{"bId":50,"bAmt":1000,"fId":1445,"fKd":46,"fcate":"normal","payout":500,"status":"LOSE","wAmt":0,"frTy":3,"tiUtc":1623754930584,"items":[],"uid":0},{"bId":50,"bAmt":1000,"fId":1445,"fKd":46,"fcate":"normal","payout":500,"status":"LOSE","wAmt":0,"frTy":3,"tiUtc":1623754930705,"items":[],"uid":0},{"bId":50,"bAmt":1000,"fId":1445,"fKd":46,"fcate":"normal","payout":500,"status":"LOSE","wAmt":0,"frTy":3,"tiUtc":1623754930812,"items":[],"uid":0}]};
    const fish_log_raw_message = {message : fish_log};
    const fish_log_expected = require('./expected_logs/fish-drill-lose.json');
    const fish_log_output = await FishResultV1.buildV1(fish_log, fish_log_raw_message);
    const fish_log_output_cloned = JSON.parse(JSON.stringify(fish_log_output));
    


    fish_log_output.forEach( fishResultData => {
        compareRawMessage(fishResultData, fish_log_raw_message);
        testModelFish(fishResultData, SERVICE, funcName);
    })

    const differences = diff(fish_log_output_cloned, fish_log_expected);

    if (differences) {
        console.log(`data: ${JSON.stringify(fish_log_output_cloned)}`);
        runTestFail(SERVICE,funcName,differences);
    }

    runTestSuccess(SERVICE,funcName);
}

async function testFish_Drill_46_Win() {
    const funcName = arguments.callee.name;

    const fish_log = {"ver":1,"cat":"fish","sId":"ktf_1996","iId":"1996","svId":"6420","act":"Bet","uId":"user1","dn":"YunoBigboy","uTp":"USER","gKd":"3","dId":"desk_0","psId":"7827d85f-042e-4f9b-8184-762b4c1d3a6d","lTp":"Normal","conts":[{"bId":50,"bAmt":1000,"fId":876,"fKd":46,"fcate":"normal","payout":500,"status":"WIN","wAmt":0,"frTy":3,"tiUtc":1623753728395,"items":[],"uid":0}]};
    const fish_log_raw_message = {message : fish_log};
    const fish_log_expected = [
        {
            "rawMsg": fish_log_raw_message,
            "msg": {"serviceId":"1996","sessionId":"7827d85f-042e-4f9b-8184-762b4c1d3a6d","sessionStatus":"lose","fishStatus":"win","sessionType":"bullet","timestamp":1623753728395,"totalBullet":1,"userId":"user1","refFishId":46,"winAmount":0,"betAmount":1000,"winloss":-1000,"tableType":"vip","tableId":"desk_0","fireType":3,"userType":"user","displayName":"YunoBigboy","userBrand":"xxx","betIdsAggs":[{"betId":50,"count":1}],"fishIds":[46],"winFishDetails":[{"fishId":46,"winAmount":0,"betId":50,"betAmount":1000}],"jpWinAmount":0,"formatVersion":"1-0","userInfo":{"userId":"user1","userType":"user","userBrand":"xxx","displayName":"YunoBigboy"},"betInfo":[{"betId":50,"type":"bullet","unitAmount":1000,"amount":1000,"fishId":46,"fishCount":1}],"winInfo":[{"betId":50,"subTypes":{"subType1":"unknown","subType2":"unknown","subType3":"unknown","subType4":"unknown"},"type":"bullet","count":0,"fishId":46,"fishStatus":"lose","unitAmount":0,"amount":0,"totalAmount":0,"totalRewardAmount":0,"itemRewards":[],"skillRewards":[],"jackpotRewards":[],"eventRewards":[],"fishCount":1}],"isSkipped":false,"gameKind":"3"},
            "transformVersion":"2.0",
            "_isValid":true
        }
    ];
    const fish_log_output = await FishResultV1.buildV1(fish_log, fish_log_raw_message);
    const fish_log_output_cloned = JSON.parse(JSON.stringify(fish_log_output));
    
    fish_log_output.forEach( fishResultData => {
        compareRawMessage(fishResultData, fish_log_raw_message);
        testModelFish(fishResultData, SERVICE, funcName);
    })

    const differences = diff(fish_log_output_cloned, fish_log_expected);

    if (differences) {
        console.log(`data: ${JSON.stringify(fish_log_output_cloned)}`);
        runTestFail(SERVICE,funcName,differences);
    }

    runTestSuccess(SERVICE,funcName);
}


async function testFish_Drill_46_Skill_Effect() {
    const funcName = arguments.callee.name;

    const fish_log = {"ver":1,"cat":"fish","sId":"ktf_1996","iId":"1996","svId":"6420","act":"Bet","uId":"user1","dn":"YunoBigboy","uTp":"USER","gKd":"3","dId":"desk_0","psId":"7827d85f-042e-4f9b-8184-762b4c1d3a6d","lTp":"Drill","cont":{"bAmt":1000,"mulRe":500,"wAmt":968000,"bId":50,"skId":7,"skNa":"Drill","status":"WIN","tiUtc":1623753742291,"mulg":1,"time":0,"count":0,"dt":[{"wAmt":2000,"pay":2,"fKd":1,"status":"WIN"},{"wAmt":2000,"pay":2,"fKd":1,"status":"WIN"},{"wAmt":2000,"pay":2,"fKd":1,"status":"WIN"},{"wAmt":2000,"pay":2,"fKd":1,"status":"WIN"},{"wAmt":2000,"pay":2,"fKd":1,"status":"WIN"},{"wAmt":2000,"pay":2,"fKd":1,"status":"WIN"},{"wAmt":2000,"pay":2,"fKd":1,"status":"WIN"},{"wAmt":2000,"pay":2,"fKd":1,"status":"WIN"},{"wAmt":2000,"pay":2,"fKd":1,"status":"WIN"},{"wAmt":2000,"pay":2,"fKd":1,"status":"WIN"},{"wAmt":2000,"pay":2,"fKd":1,"status":"WIN"},{"wAmt":2000,"pay":2,"fKd":1,"status":"WIN"},{"wAmt":2000,"pay":2,"fKd":1,"status":"WIN"},{"wAmt":3000,"pay":3,"fKd":2,"status":"WIN"},{"wAmt":3000,"pay":3,"fKd":2,"status":"WIN"},{"wAmt":3000,"pay":3,"fKd":2,"status":"WIN"},{"wAmt":3000,"pay":3,"fKd":2,"status":"WIN"},{"wAmt":3000,"pay":3,"fKd":2,"status":"WIN"},{"wAmt":3000,"pay":3,"fKd":2,"status":"WIN"},{"wAmt":3000,"pay":3,"fKd":2,"status":"WIN"},{"wAmt":3000,"pay":3,"fKd":2,"status":"WIN"},{"wAmt":3000,"pay":3,"fKd":2,"status":"WIN"},{"wAmt":3000,"pay":3,"fKd":2,"status":"WIN"},{"wAmt":3000,"pay":3,"fKd":2,"status":"WIN"},{"wAmt":3000,"pay":3,"fKd":2,"status":"WIN"},{"wAmt":3000,"pay":3,"fKd":2,"status":"WIN"},{"wAmt":3000,"pay":3,"fKd":2,"status":"WIN"},{"wAmt":3000,"pay":3,"fKd":2,"status":"WIN"},{"wAmt":3000,"pay":3,"fKd":2,"status":"WIN"},{"wAmt":3000,"pay":3,"fKd":2,"status":"WIN"},{"wAmt":3000,"pay":3,"fKd":2,"status":"WIN"},{"wAmt":3000,"pay":3,"fKd":2,"status":"WIN"},{"wAmt":3000,"pay":3,"fKd":2,"status":"WIN"},{"wAmt":3000,"pay":3,"fKd":2,"status":"WIN"},{"wAmt":3000,"pay":3,"fKd":2,"status":"WIN"},{"wAmt":3000,"pay":3,"fKd":2,"status":"WIN"},{"wAmt":3000,"pay":3,"fKd":2,"status":"WIN"},{"wAmt":3000,"pay":3,"fKd":2,"status":"WIN"},{"wAmt":3000,"pay":3,"fKd":2,"status":"WIN"},{"wAmt":3000,"pay":3,"fKd":2,"status":"WIN"},{"wAmt":3000,"pay":3,"fKd":2,"status":"WIN"},{"wAmt":3000,"pay":3,"fKd":2,"status":"WIN"},{"wAmt":3000,"pay":3,"fKd":2,"status":"WIN"},{"wAmt":3000,"pay":3,"fKd":2,"status":"WIN"},{"wAmt":3000,"pay":3,"fKd":2,"status":"WIN"},{"wAmt":3000,"pay":3,"fKd":2,"status":"WIN"},{"wAmt":3000,"pay":3,"fKd":2,"status":"WIN"},{"wAmt":3000,"pay":3,"fKd":2,"status":"WIN"},{"wAmt":3000,"pay":3,"fKd":2,"status":"WIN"},{"wAmt":3000,"pay":3,"fKd":2,"status":"WIN"},{"wAmt":3000,"pay":3,"fKd":2,"status":"WIN"},{"wAmt":3000,"pay":3,"fKd":2,"status":"WIN"},{"wAmt":3000,"pay":3,"fKd":2,"status":"WIN"},{"wAmt":3000,"pay":3,"fKd":2,"status":"WIN"},{"wAmt":3000,"pay":3,"fKd":2,"status":"WIN"},{"wAmt":3000,"pay":3,"fKd":2,"status":"WIN"},{"wAmt":3000,"pay":3,"fKd":2,"status":"WIN"},{"wAmt":50000,"pay":50,"fKd":25,"status":"WIN"},{"wAmt":100000,"pay":100,"fKd":25,"status":"WIN"},{"wAmt":150000,"pay":150,"fKd":29,"status":"WIN"},{"wAmt":160000,"pay":160,"fKd":35,"status":"WIN"},{"wAmt":350000,"pay":350,"fKd":34,"status":"WIN"}]}};
    const fish_log_raw_message = {message : fish_log};
    const fish_log_expected = [
        {
            "rawMsg": fish_log_raw_message,
            "msg": {"serviceId":"1996","sessionId":"7827d85f-042e-4f9b-8184-762b4c1d3a6d","sessionStatus":"win","fishStatus":null,"sessionType":"drill","timestamp":1623753742291,"totalBullet":1,"userId":"user1","refFishId":46,"winAmount":968000,"betAmount":0,"winloss":968000,"tableType":"vip","tableId":"desk_0","fireType":0,"metaData":{},"userType":"user","displayName":"YunoBigboy","userBrand":"xxx","betIdsAggs":[{"betId":"drill","count":1}],"fishIds":["1","2","25","29","34","35"],"winFishDetails":[{"fishId":"1","winAmount":26000,"betId":50,"betAmount":1000},{"fishId":"2","winAmount":132000,"betId":50,"betAmount":1000},{"fishId":"25","winAmount":150000,"betId":50,"betAmount":1000},{"fishId":"29","winAmount":150000,"betId":50,"betAmount":1000},{"fishId":"34","winAmount":350000,"betId":50,"betAmount":1000},{"fishId":"35","winAmount":160000,"betId":50,"betAmount":1000}],"jpWinAmount":0,"formatVersion":"1-0","userInfo":{"userId":"user1","userType":"user","userBrand":"xxx","displayName":"YunoBigboy"},"betInfo":[{"betId":50,"type":"drill","unitAmount":1000,"amount":0,"fishId":"1","fishCount":13},{"betId":50,"type":"drill","unitAmount":1000,"amount":0,"fishId":"2","fishCount":44},{"betId":50,"type":"drill","unitAmount":1000,"amount":0,"fishId":"25","fishCount":2},{"betId":50,"type":"drill","unitAmount":1000,"amount":0,"fishId":"29","fishCount":1},{"betId":50,"type":"drill","unitAmount":1000,"amount":0,"fishId":"34","fishCount":1},{"betId":50,"type":"drill","unitAmount":1000,"amount":0,"fishId":"35","fishCount":1}],"winInfo":[{"betId":50,"type":"drill","count":1,"fishId":"1","fishStatus":"win","unitAmount":2000,"amount":26000,"totalAmount":26000,"totalRewardAmount":0,"itemRewards":[],"skillRewards":[],"jackpotRewards":[],"eventRewards":[],"fishCount":13},{"betId":50,"type":"drill","count":1,"fishId":"2","fishStatus":"win","unitAmount":3000,"amount":132000,"totalAmount":132000,"totalRewardAmount":0,"itemRewards":[],"skillRewards":[],"jackpotRewards":[],"eventRewards":[],"fishCount":44},{"betId":50,"type":"drill","count":1,"fishId":"25","fishStatus":"win","unitAmount":50000,"amount":150000,"totalAmount":150000,"totalRewardAmount":0,"itemRewards":[],"skillRewards":[],"jackpotRewards":[],"eventRewards":[],"fishCount":2},{"betId":50,"type":"drill","count":1,"fishId":"29","fishStatus":"win","unitAmount":150000,"amount":150000,"totalAmount":150000,"totalRewardAmount":0,"itemRewards":[],"skillRewards":[],"jackpotRewards":[],"eventRewards":[],"fishCount":1},{"betId":50,"type":"drill","count":1,"fishId":"34","fishStatus":"win","unitAmount":350000,"amount":350000,"totalAmount":350000,"totalRewardAmount":0,"itemRewards":[],"skillRewards":[],"jackpotRewards":[],"eventRewards":[],"fishCount":1},{"betId":50,"type":"drill","count":1,"fishId":"35","fishStatus":"win","unitAmount":160000,"amount":160000,"totalAmount":160000,"totalRewardAmount":0,"itemRewards":[],"skillRewards":[],"jackpotRewards":[],"eventRewards":[],"fishCount":1}],"isSkipped":false,"gameKind":"3"},
            "transformVersion":"2.0",
            "_isValid":true
        }
    ]
    const fish_log_output = await FishResultV1.buildV1(fish_log, fish_log_raw_message);
    const fish_log_output_cloned = JSON.parse(JSON.stringify(fish_log_output));
    
    fish_log_output.forEach( fishResultData => {
        compareRawMessage(fishResultData, fish_log_raw_message);
        // testModelFish(fishResultData, SERVICE, funcName); // xxxx: improve winFish payout
    })

    const differences = diff(fish_log_output_cloned, fish_log_expected);

    if (differences) {
        console.log(`data: ${JSON.stringify(fish_log_output_cloned)}`);
        runTestFail(SERVICE,funcName,differences);
    }

    runTestSuccess(SERVICE,funcName);
}


// CRAB KING
async function testFish_CrabKing_Win() {
    const funcName = arguments.callee.name;

    const fish_log = {"ver":1,"cat":"fish","sId":"ktf_1996","iId":"1996","svId":"6420","act":"Bet","uId":"user1","dn":"YunoBigboy","uTp":"USER","gKd":"3","dId":"desk_0","psId":"14edb2ce-5156-457b-9459-8ca37ae20395","lTp":"Normal","conts":[{"bId":50,"bAmt":1000,"fId":1120,"fKd":5,"fcate":"normal","payout":6,"status":"WIN","wAmt":6000,"frTy":0,"tiUtc":1623399013096,"items":[],"uid":0},{"bId":50,"bAmt":1000,"fId":1124,"fKd":50,"fcate":"normal","payout":400,"status":"LOSE","wAmt":0,"frTy":0,"tiUtc":1623399014117,"items":[],"uid":0},{"bId":50,"bAmt":1000,"fId":1124,"fKd":50,"fcate":"normal","payout":400,"status":"WIN","wAmt":480000,"frTy":0,"tiUtc":1623399014199,"items":[{"id":"left-leg","refItem":"bullet","type":0,"count":1,"unitAmount":480000,"amount":480000}],"uid":0},{"bId":50,"bAmt":1000,"fId":1124,"fKd":50,"fcate":"normal","payout":400,"status":"WIN","wAmt":280000,"frTy":0,"tiUtc":1623399014283,"items":[{"id":"right-leg","refItem":"bullet","type":0,"count":1,"unitAmount":280000,"amount":280000}],"uid":0},{"bId":50,"bAmt":1000,"fId":1124,"fKd":50,"fcate":"normal","payout":400,"status":"LOSE","wAmt":0,"frTy":0,"tiUtc":1623399014337,"items":[],"uid":0},{"bId":50,"bAmt":1000,"fId":1124,"fKd":50,"fcate":"normal","payout":400,"status":"LOSE","wAmt":0,"frTy":0,"tiUtc":1623399014445,"items":[],"uid":0},{"bId":50,"bAmt":1000,"fId":1124,"fKd":50,"fcate":"normal","payout":400,"status":"WIN","wAmt":200000,"frTy":0,"tiUtc":1623399014825,"items":[{"id":"body","refItem":"bullet","type":0,"count":1,"unitAmount":200000,"amount":200000}],"uid":0},{"bId":50,"bAmt":1000,"fId":1094,"fKd":29,"fcate":"normal","payout":250,"status":"WIN","wAmt":250000,"frTy":0,"tiUtc":1623399015285,"items":[],"uid":0}]};
    const fish_log_raw_message = {message : fish_log};
    const fish_log_expected = require('./expected_logs/fish-crab-king-win.json');
    const fish_log_output = await FishResultV1.buildV1(fish_log, fish_log_raw_message);
    const fish_log_output_cloned = JSON.parse(JSON.stringify(fish_log_output));
    


    fish_log_output.forEach( fishResultData => {
        compareRawMessage(fishResultData, fish_log_raw_message);
        testModelFish(fishResultData, SERVICE, funcName);
    })

    const differences = diff(fish_log_output_cloned, fish_log_expected);

    if (differences) {
        console.log(`data: ${JSON.stringify(fish_log_output_cloned)}`);
        runTestFail(SERVICE,funcName,differences);
    }

    runTestSuccess(SERVICE,funcName);
}


async function runTest() {
    console.log(`\n===== Begin Unit Test Fish ${SERVICE} =====\n`);
    await testNormalFishLose();
    await testNormalFishWin();
    await testFish_Bomb_43_Lose()
    await testFish_Bomb_43_Win();
    await testFish_Bomb_43_Skill_Effect();
    await testFish_FireStorm_49_Lose();
    await testFish_FireStorm_49_Win();
    await testFish_FireStorm_49_Skill_Effect();
    await testFish_FireStorm_49_EndSession();
    await testFish_Drill_46_Win();
    await testFish_Drill_46_Skill_Effect();
    await testFish_Drill_46_Lose();
    await testFish_CrabKing_Win();
}

// runTest();

module.exports = {
    runTest
}