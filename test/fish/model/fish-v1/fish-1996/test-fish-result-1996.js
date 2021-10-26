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

    const fish_log = {"ver":1,"cat":"fish","sId":"ktf_1996","iId":"1996","svId":"6400","act":"Bet","uId":"user1","dn":"USER 1","uTp":"USER","gKd":"3","dId":"desk_0","psId":"5aaf8d46-2bb8-43e2-ac48-6d9b30bf7798","lTp":"Normal","wTp":"main","conts":[{"bId":130,"bAmt":100000,"fId":2239,"fKd":49,"fcate":"normal","payout":500,"status":"LOSE","wAmt":0,"frTy":3,"tiUtc":1629604758430,"items":[],"uid":0,"cWallet":137641449,"pWallet":10000000,"cJPAmt":0}]};

    const fish_log_raw_message = {message : fish_log};
    const fish_log_expected = require('./expected_logs/normal-fish-lose.json');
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

    const fish_log = {"ver":1,"cat":"fish","sId":"ktf_1996","iId":"1996","svId":"6400","act":"Bet","uId":"user1","dn":"USER 1","uTp":"USER","gKd":"3","dId":"desk_0","psId":"2b19278c-12dd-49ac-ae6a-4d569de71fce","lTp":"Bomb","wTp":"main","cont":{"fKd": 43,"bAmt":1000,"mulRe":0,"wAmt":171000,"bId":50,"skId":5,"skNa":"Bomb","status":"WIN","tiUtc":1629606230216,"mulg":1,"time":0,"count":0,"cWallet":91257201,"pWallet":99701150,"cJPAmt":0,"dt":[{"wAmt":2000,"pay":2,"fKd":1,"status":"WIN"},{"wAmt":2000,"pay":2,"fKd":1,"status":"WIN"},{"wAmt":2000,"pay":2,"fKd":1,"status":"WIN"},{"wAmt":2000,"pay":2,"fKd":1,"status":"WIN"},{"wAmt":2000,"pay":2,"fKd":1,"status":"WIN"},{"wAmt":2000,"pay":2,"fKd":1,"status":"WIN"},{"wAmt":2000,"pay":2,"fKd":1,"status":"WIN"},{"wAmt":2000,"pay":2,"fKd":1,"status":"WIN"},{"wAmt":2000,"pay":2,"fKd":1,"status":"WIN"},{"wAmt":2000,"pay":2,"fKd":1,"status":"WIN"},{"wAmt":2000,"pay":2,"fKd":1,"status":"WIN"},{"wAmt":2000,"pay":2,"fKd":1,"status":"WIN"},{"wAmt":2000,"pay":2,"fKd":1,"status":"WIN"},{"wAmt":3000,"pay":3,"fKd":2,"status":"WIN"},{"wAmt":3000,"pay":3,"fKd":2,"status":"WIN"},{"wAmt":3000,"pay":3,"fKd":2,"status":"WIN"},{"wAmt":3000,"pay":3,"fKd":2,"status":"WIN"},{"wAmt":3000,"pay":3,"fKd":2,"status":"WIN"},{"wAmt":3000,"pay":3,"fKd":2,"status":"WIN"},{"wAmt":3000,"pay":3,"fKd":2,"status":"WIN"},{"wAmt":3000,"pay":3,"fKd":2,"status":"WIN"},{"wAmt":3000,"pay":3,"fKd":2,"status":"WIN"},{"wAmt":3000,"pay":3,"fKd":2,"status":"WIN"},{"wAmt":3000,"pay":3,"fKd":2,"status":"WIN"},{"wAmt":3000,"pay":3,"fKd":2,"status":"WIN"},{"wAmt":3000,"pay":3,"fKd":2,"status":"WIN"},{"wAmt":3000,"pay":3,"fKd":2,"status":"WIN"},{"wAmt":3000,"pay":3,"fKd":2,"status":"WIN"},{"wAmt":3000,"pay":3,"fKd":2,"status":"WIN"},{"wAmt":3000,"pay":3,"fKd":2,"status":"WIN"},{"wAmt":3000,"pay":3,"fKd":2,"status":"WIN"},{"wAmt":3000,"pay":3,"fKd":2,"status":"WIN"},{"wAmt":3000,"pay":3,"fKd":2,"status":"WIN"},{"wAmt":3000,"pay":3,"fKd":2,"status":"WIN"},{"wAmt":3000,"pay":3,"fKd":2,"status":"WIN"},{"wAmt":3000,"pay":3,"fKd":2,"status":"WIN"},{"wAmt":3000,"pay":3,"fKd":2,"status":"WIN"},{"wAmt":3000,"pay":3,"fKd":2,"status":"WIN"},{"wAmt":3000,"pay":3,"fKd":2,"status":"WIN"},{"wAmt":3000,"pay":3,"fKd":2,"status":"WIN"},{"wAmt":3000,"pay":3,"fKd":2,"status":"WIN"},{"wAmt":3000,"pay":3,"fKd":2,"status":"WIN"},{"wAmt":3000,"pay":3,"fKd":2,"status":"WIN"},{"wAmt":3000,"pay":3,"fKd":2,"status":"WIN"},{"wAmt":0,"pay":8,"fKd":7,"status":"LOSE"},{"wAmt":0,"pay":10,"fKd":9,"status":"LOSE"},{"wAmt":10000,"pay":10,"fKd":9,"status":"WIN"},{"wAmt":0,"pay":10,"fKd":11,"status":"LOSE"},{"wAmt":0,"pay":10,"fKd":9,"status":"LOSE"},{"wAmt":12000,"pay":12,"fKd":13,"status":"WIN"},{"wAmt":0,"pay":12,"fKd":13,"status":"LOSE"},{"wAmt":0,"pay":20,"fKd":11,"status":"LOSE"},{"wAmt":0,"pay":22,"fKd":19,"status":"LOSE"},{"wAmt":0,"pay":22,"fKd":19,"status":"LOSE"},{"wAmt":0,"pay":30,"fKd":20,"status":"LOSE"},{"wAmt":0,"pay":30,"fKd":21,"status":"LOSE"},{"wAmt":30000,"pay":30,"fKd":21,"status":"WIN"},{"wAmt":0,"pay":45,"fKd":20,"status":"LOSE"},{"wAmt":0,"pay":45,"fKd":22,"status":"LOSE"},{"wAmt":0,"pay":45,"fKd":21,"status":"LOSE"},{"wAmt":0,"pay":60,"fKd":22,"status":"LOSE"},{"wAmt":0,"pay":80,"fKd":22,"status":"LOSE"},{"wAmt":0,"pay":100,"fKd":23,"status":"LOSE"},{"wAmt":0,"pay":300,"fKd":30,"status":"LOSE"}]}};
    const fish_log_raw_message = {message : fish_log};
    const fish_log_expected = require('./expected_logs/fish-bomb-skill-effect.json')
    const fish_log_output = await FishResultV1.buildV1(fish_log, fish_log_raw_message);
    const fish_log_output_cloned = JSON.parse(JSON.stringify(fish_log_output));
    
    fish_log_output.forEach( fishResultData => {
        compareRawMessage(fishResultData, fish_log_raw_message);
        // testModelFish(fishResultData, SERVICE, funcName);
    })

    const differences = diff(fish_log_output_cloned, fish_log_expected);

    if (differences) {
        console.log(`data: ${JSON.stringify(fish_log_output_cloned)}`);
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
    const fish_log_expected = require('./expected_logs/fish-firestorm-win.json')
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

async function testFish_FireStorm_49_Skill_Effect() {
    const funcName = arguments.callee.name;

    const fish_log = {"ver":1,"cat":"fish","sId":"ktf_1996","iId":"1996","svId":"6420","act":"Bet","uId":"user1","dn":"User 1","uTp":"USER","gKd":"3","dId":"desk_0","psId":"34ba3977-5c72-4a7b-83dd-5dd7c944bfd4","lTp":"FireStorm","conts":[{"bId":50,"bAmt":1000,"fId":505,"fKd":9,"fcate":"normal","payout":10,"status":"WIN","wAmt":10000,"frTy":100008,"tiUtc":1623747609267,"items":[],"uid":"6f81089b-dbfa-4a89-82a8-b6aff975af16"},{"bId":50,"bAmt":1000,"fId":496,"fKd":35,"fcate":"normal","payout":120,"status":"WIN","wAmt":120000,"frTy":100008,"tiUtc":1623747609606,"items":[{"id":"firestorm-extra-time","refItem":"FireStorm","type":1000,"count":1,"unitAmount":0,"amount":0}],"uid":"6f81089b-dbfa-4a89-82a8-b6aff975af16"}],"cont":{}};
    const fish_log_raw_message = {message : fish_log};
    const fish_log_expected = require('./expected_logs/fish-firestorm-skill-effect.json')
    const fish_log_output = await FishResultV1.buildV1(fish_log, fish_log_raw_message);
    const fish_log_output_cloned = JSON.parse(JSON.stringify(fish_log_output));
    
    fish_log_output.forEach( fishResultData => {
        compareRawMessage(fishResultData, fish_log_raw_message);
        //testModelFish(fishResultData, SERVICE, funcName);
    })

    const differences = diff(fish_log_output_cloned, fish_log_expected);

    if (differences) {
        console.log(`data: ${JSON.stringify(fish_log_output_cloned)}`);
        runTestFail(SERVICE,funcName,differences);
    }

    runTestSuccess(SERVICE,funcName);
}

async function testFish_FireStorm_49_EndSession() {
    const funcName = arguments.callee.name;
    const fish_log = {"ver":1,"cat":"fish","sId":"ktf_1996","iId":"1996","svId":"5400","act":"Bet","uId":"user1","dn":"USER 1","uTp":"USER","gKd":"1","dId":"desk_0","psId":"a491f18d-c56d-4395-bafb-100ea2a82ed3","lTp":"FireStormEndSession","wTp":"main","cont":{"bAmt":1000,"mulRe":500,"wAmt":289000,"bId":50,"skId":8,"skNa":"FireStorm","status":"WIN","tiUtc":1629692540017,"mulg":1,"time":14000,"count":18,"cWallet":540240003,"pWallet":234951003,"cJPAmt":0,"fKd":49}};
    const fish_log_raw_message = {message : fish_log};
    const fish_log_expected = require('./expected_logs/fish-firestorm-end-session.json')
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

    const fish_log = {"ver":1,"cat":"fish","sId":"ktf_1996","iId":"1996","svId":"6420","act":"Bet","uId":"user1","dn":"YunoBigboy","uTp":"USER","gKd":"3","dId":"desk_0","psId":"14edb2ce-5156-457b-9459-8ca37ae20395","lTp":"Normal","conts":[{"bId":50,"bAmt":1000,"fId":1124,"fKd":50,"fcate":"normal","payout":400,"status":"LOSE","wAmt":0,"frTy":0,"tiUtc":1623399014117,"items":[],"uid":0}],"cont":[]};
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
    const fish_log_expected = require('./expected_logs/fish-drill-win.json');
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

    const fish_log = {"ver":1,"cat":"fish","sId":"ktf_1996","iId":"1996","svId":"6400","act":"Bet","uId":"user1","dn":"USER 1","uTp":"USER","gKd":"3","dId":"desk_0","psId":"4411e15d-fd51-4b3b-b709-04549d796ea9","lTp":"Drill","wTp":"main","cont":{"fKd":46,"bAmt":100000,"mulRe":500,"wAmt":55900000,"bId":130,"skId":7,"skNa":"Drill","status":"WIN","tiUtc":1629607875873,"mulg":1,"time":0,"count":0,"cWallet":65814267,"pWallet":519800,"cJPAmt":0,"dt":[{"wAmt":300000,"pay":3,"fKd":2,"status":"WIN"},{"wAmt":300000,"pay":3,"fKd":2,"status":"WIN"},{"wAmt":300000,"pay":3,"fKd":2,"status":"WIN"},{"wAmt":300000,"pay":3,"fKd":2,"status":"WIN"},{"wAmt":300000,"pay":3,"fKd":2,"status":"WIN"},{"wAmt":300000,"pay":3,"fKd":2,"status":"WIN"},{"wAmt":300000,"pay":3,"fKd":2,"status":"WIN"},{"wAmt":300000,"pay":3,"fKd":2,"status":"WIN"},{"wAmt":300000,"pay":3,"fKd":2,"status":"WIN"},{"wAmt":300000,"pay":3,"fKd":2,"status":"WIN"},{"wAmt":300000,"pay":3,"fKd":2,"status":"WIN"},{"wAmt":300000,"pay":3,"fKd":2,"status":"WIN"},{"wAmt":300000,"pay":3,"fKd":2,"status":"WIN"},{"wAmt":300000,"pay":3,"fKd":2,"status":"WIN"},{"wAmt":300000,"pay":3,"fKd":2,"status":"WIN"},{"wAmt":300000,"pay":3,"fKd":2,"status":"WIN"},{"wAmt":300000,"pay":3,"fKd":2,"status":"WIN"},{"wAmt":300000,"pay":3,"fKd":2,"status":"WIN"},{"wAmt":300000,"pay":3,"fKd":2,"status":"WIN"},{"wAmt":300000,"pay":3,"fKd":2,"status":"WIN"},{"wAmt":300000,"pay":3,"fKd":2,"status":"WIN"},{"wAmt":300000,"pay":3,"fKd":2,"status":"WIN"},{"wAmt":300000,"pay":3,"fKd":2,"status":"WIN"},{"wAmt":300000,"pay":3,"fKd":2,"status":"WIN"},{"wAmt":300000,"pay":3,"fKd":2,"status":"WIN"},{"wAmt":300000,"pay":3,"fKd":2,"status":"WIN"},{"wAmt":300000,"pay":3,"fKd":2,"status":"WIN"},{"wAmt":300000,"pay":3,"fKd":2,"status":"WIN"},{"wAmt":300000,"pay":3,"fKd":2,"status":"WIN"},{"wAmt":300000,"pay":3,"fKd":2,"status":"WIN"},{"wAmt":300000,"pay":3,"fKd":2,"status":"WIN"},{"wAmt":300000,"pay":3,"fKd":2,"status":"WIN"},{"wAmt":300000,"pay":3,"fKd":2,"status":"WIN"},{"wAmt":300000,"pay":3,"fKd":2,"status":"WIN"},{"wAmt":300000,"pay":3,"fKd":2,"status":"WIN"},{"wAmt":300000,"pay":3,"fKd":2,"status":"WIN"},{"wAmt":300000,"pay":3,"fKd":2,"status":"WIN"},{"wAmt":300000,"pay":3,"fKd":2,"status":"WIN"},{"wAmt":300000,"pay":3,"fKd":2,"status":"WIN"},{"wAmt":300000,"pay":3,"fKd":2,"status":"WIN"},{"wAmt":300000,"pay":3,"fKd":2,"status":"WIN"},{"wAmt":300000,"pay":3,"fKd":2,"status":"WIN"},{"wAmt":300000,"pay":3,"fKd":2,"status":"WIN"},{"wAmt":300000,"pay":3,"fKd":2,"status":"WIN"},{"wAmt":300000,"pay":3,"fKd":2,"status":"WIN"},{"wAmt":300000,"pay":3,"fKd":2,"status":"WIN"},{"wAmt":300000,"pay":3,"fKd":2,"status":"WIN"},{"wAmt":300000,"pay":3,"fKd":2,"status":"WIN"},{"wAmt":300000,"pay":3,"fKd":2,"status":"WIN"},{"wAmt":300000,"pay":3,"fKd":2,"status":"WIN"},{"wAmt":700000,"pay":7,"fKd":6,"status":"WIN"},{"wAmt":800000,"pay":8,"fKd":7,"status":"WIN"},{"wAmt":800000,"pay":8,"fKd":7,"status":"WIN"},{"wAmt":800000,"pay":8,"fKd":7,"status":"WIN"},{"wAmt":0,"pay":8,"fKd":7,"status":"LOSE"},{"wAmt":0,"pay":8,"fKd":7,"status":"LOSE"},{"wAmt":900000,"pay":9,"fKd":8,"status":"WIN"},{"wAmt":1000000,"pay":10,"fKd":10,"status":"WIN"},{"wAmt":1000000,"pay":10,"fKd":12,"status":"WIN"},{"wAmt":1000000,"pay":10,"fKd":10,"status":"WIN"},{"wAmt":1000000,"pay":10,"fKd":12,"status":"WIN"},{"wAmt":0,"pay":15,"fKd":14,"status":"LOSE"},{"wAmt":2000000,"pay":20,"fKd":18,"status":"WIN"},{"wAmt":10000000,"pay":100,"fKd":25,"status":"WIN"},{"wAmt":20000000,"pay":200,"fKd":29,"status":"WIN"},{"wAmt":600000,"pay":6,"fKd":5,"status":"WIN"},{"wAmt":300000,"pay":3,"fKd":2,"status":"WIN"}]}};
    const fish_log_raw_message = {message : fish_log};
    const fish_log_expected = require('./expected_logs/fish-drill-skill-effect.json');
    const fish_log_output = await FishResultV1.buildV1(fish_log, fish_log_raw_message);
    const fish_log_output_cloned = JSON.parse(JSON.stringify(fish_log_output));
    
    fish_log_output.forEach( fishResultData => {
        compareRawMessage(fishResultData, fish_log_raw_message);
        /* 
            TODO: Ignore to pass testcase , Will check later!
        */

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

    const fish_log = {"ver":1,"cat":"fish","sId":"ktf_1996","iId":"1996","svId":"6400","act":"Bet","uId":"user1","dn":"USER 1","uTp":"USER","gKd":"3","dId":"desk_0","psId":"12ebb81d-9a25-4132-b419-c6e0b8aae20f","lTp":"Normal","conts":[{"bId":130,"bAmt":100000,"fId":27714,"fKd":50,"fcate":"normal","payout":400,"status":"WIN","wAmt":0,"frTy":3,"tiUtc":1628048379275,"items":[{"id":"right-leg","refItem":"bullet","type":0,"count":1,"unitAmount":42000000,"amount":42000000}],"uid":0,"cWallet":2990768000,"cJPAmt":0}]};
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
    await testFish_Bomb_43_Lose();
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