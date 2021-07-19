var diff = require('deep-diff');
const {
    compareRawMessage,
    runTestFail,
    runTestSuccess,
    testModelFish
} = require('../../../../common/test-util');

const FishResultV1 = require('../../../../../src/services/command/model/fish-v1/fish-result.model');
const userService = require('../../../../../src/services/user-service');

userService.setCached({userId: 'user1', userType : 'USER', brandId : 'xxx', displayName : 'USER 1'});

const SERVICE = '1988';

async function testNormalFishLose() {
    const funcName = `${SERVICE}${arguments.callee.name}`;

    const normal_fish_1_1 = {"lTp":"Normal","ver":1,"cat":"fish","sId":"ktf_1988","iId":"1988","svId":"61200","act":"Bet","conts":[{"bId":120,"bAmt":50000,"jpAmt":30073700,"fKd":4,"fcate":"normal-fish","payout":6,"status":"LOSE","wAmt":0,"frTy":0,"rTyp":1,"rIdx":0,"brTi":16178077,"srTi":1622789847263,"tiUtc":1622806025340,"skInf":{"skId":0,"prog":0,"score":0,"lvl":0,"per":0},"items":[]},{"bId":120,"bAmt":50000,"jpAmt":30073700,"fKd":4,"fcate":"normal-fish","payout":6,"status":"WIN","wAmt":300000,"frTy":0,"rTyp":1,"rIdx":0,"brTi":16178181,"srTi":1622789847263,"tiUtc":1622806025444,"skInf":{"skId":0,"prog":0,"score":0,"lvl":0,"per":0},"items":[]},{"bId":120,"bAmt":50000,"jpAmt":30073700,"fKd":0,"fcate":"normal-fish","payout":2,"status":"LOSE","wAmt":0,"frTy":0,"rTyp":1,"rIdx":0,"brTi":16178230,"srTi":1622789847263,"tiUtc":1622806025493,"skInf":{"skId":0,"prog":0,"score":0,"lvl":0,"per":0},"items":[]}],"uId":"user1","dn":"USER 1","uTp":"USER","gKd":"3","dId":"444f5106-e957-48b1-a302-1b16751b1a13","psId":"30f0b745-3b92-456f-ba46-4621032281f2"};
    const normal_fish_1_1_raw_message = {message : normal_fish_1_1};
    const normal_fish_1_1_expected = require('./expected_logs/normal-fish-lose.json');
    const fish_log_output = await FishResultV1.buildV1(normal_fish_1_1, normal_fish_1_1_raw_message);
    const normal_fish_1_1_output_cloned = JSON.parse(JSON.stringify(fish_log_output));
    
    fish_log_output.forEach( fishResultData => {
        compareRawMessage(fishResultData, normal_fish_1_1_raw_message);
        testModelFish(fishResultData, SERVICE, funcName);
    })

    const differences = diff(normal_fish_1_1_output_cloned, normal_fish_1_1_expected);

    if (differences) {
        console.log(JSON.stringify(normal_fish_1_1_output_cloned));
        runTestFail(SERVICE,funcName,differences);
    }

    runTestSuccess(SERVICE,funcName)
}

async function testNormalFishWin() {
    const funcName = `${SERVICE}${arguments.callee.name}`;

    const normal_fish_1_1 = {"lTp":"Normal","ver":1,"cat":"fish","sId":"ktf_1988","iId":"1988","svId":"61200","act":"Bet","conts":[{"bId":120,"bAmt":50000,"jpAmt":30074100,"fKd":2,"fcate":"normal-fish","payout":4,"status":"WIN","wAmt":200000,"frTy":0,"rTyp":1,"rIdx":0,"brTi":17699132,"srTi":1622789847263,"tiUtc":1622807546395,"skInf":{"skId":0,"prog":0,"score":0,"lvl":0,"per":0},"items":[]},{"bId":120,"bAmt":50000,"jpAmt":30074200,"fKd":0,"fcate":"normal-fish","payout":2,"status":"WIN","wAmt":100000,"frTy":0,"rTyp":1,"rIdx":0,"brTi":17701137,"srTi":1622789847263,"tiUtc":1622807548400,"skInf":{"skId":0,"prog":0,"score":0,"lvl":0,"per":0},"items":[]}],"uId":"user1","dn":"USER 1","uTp":"USER","gKd":"3","dId":"444f5106-e957-48b1-a302-1b16751b1a13","psId":"a9bdbee7-a69f-42f5-9ad2-94db1d91e2a1"};
    const normal_fish_1_1_raw_message = {message : normal_fish_1_1};
    const normal_fish_1_1_expected = require('./expected_logs/normal-fish-win.json');
    const fish_log_output = await FishResultV1.buildV1(normal_fish_1_1, normal_fish_1_1_raw_message);
    const normal_fish_1_1_output_cloned = JSON.parse(JSON.stringify(fish_log_output));
    
    fish_log_output.forEach( fishResultData => {
        compareRawMessage(fishResultData, normal_fish_1_1_raw_message);
        testModelFish(fishResultData, SERVICE, funcName);
    })

    const differences = diff(normal_fish_1_1_output_cloned, normal_fish_1_1_expected);

    if (differences) {
        console.log(JSON.stringify(normal_fish_1_1_output_cloned));
        runTestFail(SERVICE,funcName,differences);
    }

    runTestSuccess(SERVICE,funcName);
}

async function testNormalFishPoisonLose() {
    const funcName = `${SERVICE}${arguments.callee.name}`;

    const normal_fish_1_1 = {"lTp":"Normal","ver":1,"cat":"fish","sId":"ktf_1988","iId":"1988","svId":"61200","act":"Bet","conts":[{"bId":130,"bAmt":100000,"jpAmt":30099500,"fKd":47,"fcate":"special-fish","payout":600,"status":"LOSE","wAmt":0,"frTy":2,"rTyp":1,"rIdx":0,"brTi":129894668,"srTi":1622902204574,"tiUtc":1623032099242,"skInf":{"skId":0,"prog":0,"score":0,"lvl":0,"per":0},"items":[]},{"bId":130,"bAmt":100000,"jpAmt":30099500,"fKd":47,"fcate":"special-fish","payout":600,"status":"LOSE","wAmt":0,"frTy":2,"rTyp":1,"rIdx":0,"brTi":129894819,"srTi":1622902204574,"tiUtc":1623032099393,"skInf":{"skId":0,"prog":0,"score":0,"lvl":0,"per":0},"items":[]},{"bId":130,"bAmt":100000,"jpAmt":30099500,"fKd":47,"fcate":"special-fish","payout":600,"status":"LOSE","wAmt":0,"frTy":2,"rTyp":1,"rIdx":0,"brTi":129894995,"srTi":1622902204574,"tiUtc":1623032099569,"skInf":{"skId":0,"prog":0,"score":0,"lvl":0,"per":0},"items":[]},{"bId":130,"bAmt":100000,"jpAmt":30099500,"fKd":47,"fcate":"special-fish","payout":600,"status":"LOSE","wAmt":0,"frTy":2,"rTyp":1,"rIdx":0,"brTi":129895152,"srTi":1622902204574,"tiUtc":1623032099726,"skInf":{"skId":0,"prog":0,"score":0,"lvl":0,"per":0},"items":[]}],"uId":"user1","dn":"USER 1","uTp":"USER","gKd":"3","dId":"d1e59e02-ec73-4438-b8eb-7ea64b8e33b6","psId":"dc971061-ff6b-4b20-9b37-b01a8c46da01"};
    const normal_fish_1_1_raw_message = {message : normal_fish_1_1};
    const normal_fish_1_1_expected = require('./expected_logs/normal-fish-poison-lose.json');
    const fish_log_output = await FishResultV1.buildV1(normal_fish_1_1, normal_fish_1_1_raw_message);
    const normal_fish_1_1_output_cloned = JSON.parse(JSON.stringify(fish_log_output));
    
    fish_log_output.forEach( fishResultData => {
        compareRawMessage(fishResultData, normal_fish_1_1_raw_message);
        testModelFish(fishResultData, SERVICE, funcName);
    })

    const differences = diff(normal_fish_1_1_output_cloned, normal_fish_1_1_expected);

    if (differences) {
        console.log(JSON.stringify(normal_fish_1_1_output_cloned));
        runTestFail(SERVICE,funcName,differences);
    }

    runTestSuccess(SERVICE,funcName)
}

async function testNormalFishPoisonWin() {
    const funcName = `${SERVICE}${arguments.callee.name}`;

    const normal_fish_1_1 = {"lTp":"Normal","ver":1,"cat":"fish","sId":"ktf_1988","iId":"1988","svId":"61200","act":"Bet","conts":[{"bId":130,"bAmt":100000,"jpAmt":30126300,"fKd":47,"fcate":"special-fish","payout":600,"status":"WIN","wAmt":0,"frTy":2,"rTyp":1,"rIdx":0,"brTi":17850001,"srTi":1623032252240,"tiUtc":1623050102241,"skInf":{"skId":0,"prog":0,"score":0,"lvl":0,"per":0},"items":[]}],"uId":"user1","dn":"USER 1","uTp":"USER","gKd":"3","dId":"d1e59e02-ec73-4438-b8eb-7ea64b8e33b6","psId":"47d38365-d6fc-488d-9d4c-b3d5fea9be4d"};
    const normal_fish_1_1_raw_message = {message : normal_fish_1_1};
    const normal_fish_1_1_expected = require('./expected_logs/normal-fish-poison-win.json');
    const fish_log_output = await FishResultV1.buildV1(normal_fish_1_1, normal_fish_1_1_raw_message);
    const normal_fish_1_1_output_cloned = JSON.parse(JSON.stringify(fish_log_output));
    
    fish_log_output.forEach( fishResultData => {
        compareRawMessage(fishResultData, normal_fish_1_1_raw_message);
        testModelFish(fishResultData, SERVICE, funcName);
    })

    const differences = diff(normal_fish_1_1_output_cloned, normal_fish_1_1_expected);

    if (differences) {
        console.log(JSON.stringify(normal_fish_1_1_output_cloned));
        runTestFail(SERVICE,funcName,differences);
    }

    runTestSuccess(SERVICE,funcName)
}

async function testFishPoisonFireLevel1() {
    const funcName = `${SERVICE}${arguments.callee.name}`;

    const normal_fish_1_1 = {"lTp":"Poison","ver":1,"cat":"fish","sId":"ktf_1988","iId":"1988","svId":"61200","act":"Bet","uId":"user1","dn":"USER 1","uTp":"USER","gKd":"3","dId":"d1e59e02-ec73-4438-b8eb-7ea64b8e33b6","psId":"47d38365-d6fc-488d-9d4c-b3d5fea9be4d","cont":{"bAmt":100000,"mulRe":25,"wAmt":2500000,"jpAmt":30126700,"bId":130,"fKd":47,"fid":1623050082985,"fon":1,"dt":[{"wAmt":200000,"payout":2,"fKd":0,"status":"WIN"},{"wAmt":200000,"payout":2,"fKd":0,"status":"WIN"},{"wAmt":0,"payout":2,"fKd":0,"status":"LOSE"},{"wAmt":200000,"payout":2,"fKd":0,"status":"WIN"},{"wAmt":200000,"payout":2,"fKd":0,"status":"WIN"},{"wAmt":200000,"payout":2,"fKd":0,"status":"WIN"},{"wAmt":300000,"payout":3,"fKd":1,"status":"WIN"},{"wAmt":0,"payout":3,"fKd":1,"status":"LOSE"},{"wAmt":300000,"payout":3,"fKd":1,"status":"WIN"},{"wAmt":300000,"payout":3,"fKd":1,"status":"WIN"},{"wAmt":0,"payout":3,"fKd":1,"status":"LOSE"},{"wAmt":300000,"payout":3,"fKd":1,"status":"WIN"},{"wAmt":300000,"payout":3,"fKd":1,"status":"WIN"},{"wAmt":0,"payout":4,"fKd":2,"status":"LOSE"},{"wAmt":0,"payout":4,"fKd":2,"status":"LOSE"}],"status":"WIN","tiUtc":1623050106244}};
    const normal_fish_1_1_raw_message = {message : normal_fish_1_1};
    const normal_fish_1_1_expected = require('./expected_logs/fish-poison-fire-level1.json');
    const fish_log_output = await FishResultV1.buildV1(normal_fish_1_1, normal_fish_1_1_raw_message);
    const normal_fish_1_1_output_cloned = JSON.parse(JSON.stringify(fish_log_output));
    
    fish_log_output.forEach( fishResultData => {
        compareRawMessage(fishResultData, normal_fish_1_1_raw_message);
        testModelFish(fishResultData, SERVICE, funcName);
    })

    const differences = diff(normal_fish_1_1_output_cloned, normal_fish_1_1_expected);

    if (differences) {
        console.log(JSON.stringify(normal_fish_1_1_output_cloned));
        runTestFail(SERVICE,funcName,differences);
    }

    runTestSuccess(SERVICE,funcName)
}

async function testFishPoisonFireLevel2() {
    const funcName = `${SERVICE}${arguments.callee.name}`;

    const normal_fish_1_1 = {"lTp":"Poison","ver":1,"cat":"fish","sId":"ktf_1988","iId":"1988","svId":"61200","act":"Bet","uId":"user1","dn":"USER 1","uTp":"USER","gKd":"3","dId":"d1e59e02-ec73-4438-b8eb-7ea64b8e33b6","psId":"47d38365-d6fc-488d-9d4c-b3d5fea9be4d","cont":{"bAmt":100000,"mulRe":66,"wAmt":6600000,"jpAmt":30126700,"bId":130,"fKd":47,"fid":1623050082985,"fon":2,"dt":[{"wAmt":200000,"payout":2,"fKd":0,"status":"WIN"},{"wAmt":0,"payout":2,"fKd":0,"status":"LOSE"},{"wAmt":200000,"payout":2,"fKd":0,"status":"WIN"},{"wAmt":200000,"payout":2,"fKd":0,"status":"WIN"},{"wAmt":0,"payout":2,"fKd":0,"status":"LOSE"},{"wAmt":300000,"payout":3,"fKd":1,"status":"WIN"},{"wAmt":0,"payout":3,"fKd":1,"status":"LOSE"},{"wAmt":300000,"payout":3,"fKd":1,"status":"WIN"},{"wAmt":400000,"payout":4,"fKd":2,"status":"WIN"},{"wAmt":400000,"payout":4,"fKd":2,"status":"WIN"},{"wAmt":0,"payout":4,"fKd":2,"status":"LOSE"},{"wAmt":0,"payout":4,"fKd":2,"status":"LOSE"},{"wAmt":400000,"payout":4,"fKd":2,"status":"WIN"},{"wAmt":400000,"payout":4,"fKd":2,"status":"WIN"},{"wAmt":400000,"payout":4,"fKd":2,"status":"WIN"},{"wAmt":600000,"payout":6,"fKd":4,"status":"WIN"},{"wAmt":0,"payout":6,"fKd":4,"status":"LOSE"},{"wAmt":0,"payout":6,"fKd":4,"status":"LOSE"},{"wAmt":0,"payout":6,"fKd":4,"status":"LOSE"},{"wAmt":0,"payout":6,"fKd":4,"status":"LOSE"},{"wAmt":0,"payout":8,"fKd":6,"status":"LOSE"},{"wAmt":0,"payout":8,"fKd":6,"status":"LOSE"},{"wAmt":0,"payout":8,"fKd":6,"status":"LOSE"},{"wAmt":0,"payout":8,"fKd":6,"status":"LOSE"},{"wAmt":0,"payout":10,"fKd":8,"status":"LOSE"},{"wAmt":0,"payout":10,"fKd":8,"status":"LOSE"},{"wAmt":1000000,"payout":10,"fKd":8,"status":"WIN"},{"wAmt":0,"payout":10,"fKd":8,"status":"LOSE"},{"wAmt":0,"payout":18,"fKd":11,"status":"LOSE"},{"wAmt":0,"payout":18,"fKd":11,"status":"LOSE"},{"wAmt":1800000,"payout":18,"fKd":11,"status":"WIN"},{"wAmt":0,"payout":18,"fKd":11,"status":"LOSE"},{"wAmt":0,"payout":18,"fKd":11,"status":"LOSE"},{"wAmt":0,"payout":30,"fKd":14,"status":"LOSE"},{"wAmt":0,"payout":30,"fKd":14,"status":"LOSE"},{"wAmt":0,"payout":30,"fKd":14,"status":"LOSE"},{"wAmt":0,"payout":80,"fKd":20,"status":"LOSE"},{"wAmt":0,"payout":160,"fKd":20,"status":"LOSE"},{"wAmt":0,"payout":180,"fKd":22,"status":"LOSE"},{"wAmt":0,"payout":180,"fKd":22,"status":"LOSE"},{"wAmt":0,"payout":220,"fKd":23,"status":"LOSE"}],"status":"WIN","tiUtc":1623050108245}};
    const normal_fish_1_1_raw_message = {message : normal_fish_1_1};
    const normal_fish_1_1_expected = require('./expected_logs/fish-poison-fire-level2.json');
    const fish_log_output = await FishResultV1.buildV1(normal_fish_1_1, normal_fish_1_1_raw_message);
    const normal_fish_1_1_output_cloned = JSON.parse(JSON.stringify(fish_log_output));
    
    fish_log_output.forEach( fishResultData => {
        compareRawMessage(fishResultData, normal_fish_1_1_raw_message);
        testModelFish(fishResultData, SERVICE, funcName);
    })

    const differences = diff(normal_fish_1_1_output_cloned, normal_fish_1_1_expected);

    if (differences) {
        console.log(JSON.stringify(normal_fish_1_1_output_cloned));
        runTestFail(SERVICE,funcName,differences);
    }

    runTestSuccess(SERVICE,funcName)
}

async function testFishPoisonFireLevel3() {
    const funcName = `${SERVICE}${arguments.callee.name}`;

    const normal_fish_1_1 = {"lTp":"Poison","ver":1,"cat":"fish","sId":"ktf_1988","iId":"1988","svId":"61200","act":"Bet","uId":"user1","dn":"USER 1","uTp":"USER","gKd":"3","dId":"d1e59e02-ec73-4438-b8eb-7ea64b8e33b6","psId":"47d38365-d6fc-488d-9d4c-b3d5fea9be4d","cont":{"bAmt":100000,"mulRe":36,"wAmt":3600000,"jpAmt":30126700,"bId":130,"fKd":47,"fid":1623050082985,"fon":3,"dt":[{"wAmt":200000,"payout":2,"fKd":0,"status":"WIN"},{"wAmt":200000,"payout":2,"fKd":0,"status":"WIN"},{"wAmt":0,"payout":3,"fKd":1,"status":"LOSE"},{"wAmt":0,"payout":4,"fKd":2,"status":"LOSE"},{"wAmt":0,"payout":4,"fKd":2,"status":"LOSE"},{"wAmt":600000,"payout":6,"fKd":4,"status":"WIN"},{"wAmt":0,"payout":6,"fKd":4,"status":"LOSE"},{"wAmt":0,"payout":6,"fKd":4,"status":"LOSE"},{"wAmt":0,"payout":6,"fKd":4,"status":"LOSE"},{"wAmt":0,"payout":8,"fKd":6,"status":"LOSE"},{"wAmt":0,"payout":8,"fKd":6,"status":"LOSE"},{"wAmt":800000,"payout":8,"fKd":6,"status":"WIN"},{"wAmt":800000,"payout":8,"fKd":6,"status":"WIN"},{"wAmt":1000000,"payout":10,"fKd":8,"status":"WIN"},{"wAmt":0,"payout":10,"fKd":8,"status":"LOSE"},{"wAmt":0,"payout":18,"fKd":11,"status":"LOSE"},{"wAmt":0,"payout":18,"fKd":11,"status":"LOSE"},{"wAmt":0,"payout":18,"fKd":11,"status":"LOSE"},{"wAmt":0,"payout":30,"fKd":14,"status":"LOSE"},{"wAmt":0,"payout":30,"fKd":14,"status":"LOSE"},{"wAmt":0,"payout":30,"fKd":14,"status":"LOSE"},{"wAmt":0,"payout":80,"fKd":20,"status":"LOSE"},{"wAmt":0,"payout":160,"fKd":20,"status":"LOSE"},{"wAmt":0,"payout":180,"fKd":22,"status":"LOSE"},{"wAmt":0,"payout":180,"fKd":22,"status":"LOSE"},{"wAmt":0,"payout":220,"fKd":23,"status":"LOSE"}],"status":"WIN","tiUtc":1623050110246}};
    const normal_fish_1_1_raw_message = {message : normal_fish_1_1};
    const normal_fish_1_1_expected = require('./expected_logs/fish-poison-fire-level3.json');
    const fish_log_output = await FishResultV1.buildV1(normal_fish_1_1, normal_fish_1_1_raw_message);
    const normal_fish_1_1_output_cloned = JSON.parse(JSON.stringify(fish_log_output));
    
    fish_log_output.forEach( fishResultData => {
        compareRawMessage(fishResultData, normal_fish_1_1_raw_message);
        testModelFish(fishResultData, SERVICE, funcName);
    })

    const differences = diff(normal_fish_1_1_output_cloned, normal_fish_1_1_expected);

    if (differences) {
        console.log(JSON.stringify(normal_fish_1_1_output_cloned));
        runTestFail(SERVICE,funcName,differences);
    }

    runTestSuccess(SERVICE,funcName)
}

async function testFishPoisonFireLevel4() {
    const funcName = `${SERVICE}${arguments.callee.name}`;

    const normal_fish_1_1 = {"lTp":"Poison","ver":1,"cat":"fish","sId":"ktf_1988","iId":"1988","svId":"61200","act":"Bet","uId":"user1","dn":"USER 1","uTp":"USER","gKd":"3","dId":"d1e59e02-ec73-4438-b8eb-7ea64b8e33b6","psId":"47d38365-d6fc-488d-9d4c-b3d5fea9be4d","cont":{"bAmt":100000,"mulRe":118,"wAmt":11800000,"jpAmt":30126700,"bId":130,"fKd":47,"fid":1623050082985,"fon":4,"dt":[{"wAmt":200000,"payout":2,"fKd":0,"status":"WIN"},{"wAmt":200000,"payout":2,"fKd":0,"status":"WIN"},{"wAmt":200000,"payout":2,"fKd":0,"status":"WIN"},{"wAmt":200000,"payout":2,"fKd":0,"status":"WIN"},{"wAmt":200000,"payout":2,"fKd":0,"status":"WIN"},{"wAmt":200000,"payout":2,"fKd":0,"status":"WIN"},{"wAmt":200000,"payout":2,"fKd":0,"status":"WIN"},{"wAmt":200000,"payout":2,"fKd":0,"status":"WIN"},{"wAmt":300000,"payout":3,"fKd":1,"status":"WIN"},{"wAmt":300000,"payout":3,"fKd":1,"status":"WIN"},{"wAmt":300000,"payout":3,"fKd":1,"status":"WIN"},{"wAmt":300000,"payout":3,"fKd":1,"status":"WIN"},{"wAmt":300000,"payout":3,"fKd":1,"status":"WIN"},{"wAmt":300000,"payout":3,"fKd":1,"status":"WIN"},{"wAmt":300000,"payout":3,"fKd":1,"status":"WIN"},{"wAmt":300000,"payout":3,"fKd":1,"status":"WIN"},{"wAmt":400000,"payout":4,"fKd":2,"status":"WIN"},{"wAmt":400000,"payout":4,"fKd":2,"status":"WIN"},{"wAmt":400000,"payout":4,"fKd":2,"status":"WIN"},{"wAmt":400000,"payout":4,"fKd":2,"status":"WIN"},{"wAmt":400000,"payout":4,"fKd":2,"status":"WIN"},{"wAmt":400000,"payout":4,"fKd":2,"status":"WIN"},{"wAmt":400000,"payout":4,"fKd":2,"status":"WIN"},{"wAmt":600000,"payout":6,"fKd":4,"status":"WIN"},{"wAmt":600000,"payout":6,"fKd":4,"status":"WIN"},{"wAmt":600000,"payout":6,"fKd":4,"status":"WIN"},{"wAmt":600000,"payout":6,"fKd":4,"status":"WIN"},{"wAmt":800000,"payout":8,"fKd":6,"status":"WIN"},{"wAmt":800000,"payout":8,"fKd":6,"status":"WIN"},{"wAmt":1000000,"payout":10,"fKd":8,"status":"WIN"},{"wAmt":0,"payout":10,"fKd":8,"status":"LOSE"}],"status":"WIN","tiUtc":1623050112248}};
    const normal_fish_1_1_raw_message = {message : normal_fish_1_1};
    const normal_fish_1_1_expected = require('./expected_logs/fish-poison-fire-level4.json');
    const fish_log_output = await FishResultV1.buildV1(normal_fish_1_1, normal_fish_1_1_raw_message);
    const normal_fish_1_1_output_cloned = JSON.parse(JSON.stringify(fish_log_output));
    
    fish_log_output.forEach( fishResultData => {
        compareRawMessage(fishResultData, normal_fish_1_1_raw_message);
        testModelFish(fishResultData, SERVICE, funcName);
    })

    const differences = diff(normal_fish_1_1_output_cloned, normal_fish_1_1_expected);

    if (differences) {
        console.log(JSON.stringify(normal_fish_1_1_output_cloned));
        runTestFail(SERVICE,funcName,differences);
    }

    runTestSuccess(SERVICE,funcName)
}

async function testNormalFishLaserWin() {
    const funcName = `${SERVICE}${arguments.callee.name}`;

    const normal_fish_1_1 = {"lTp":"Normal","ver":1,"cat":"fish","sId":"ktf_1988","iId":"1988","svId":"61200","act":"Bet","conts":[{"bId":130,"bAmt":100000,"jpAmt":30126700,"fKd":27,"fcate":"special-fish","payout":350,"status":"WIN","wAmt":0,"frTy":2,"rTyp":1,"rIdx":0,"brTi":20041470,"srTi":1623032252240,"tiUtc":1623052293710,"skInf":{"skId":0,"prog":0,"score":0,"lvl":0,"per":0},"items":[]}],"uId":"user1","dn":"USER 1","uTp":"USER","gKd":"3","dId":"d1e59e02-ec73-4438-b8eb-7ea64b8e33b6","psId":"e3c5242c-c5ae-49bf-8dba-6ccc6b162088"};
    const normal_fish_1_1_raw_message = {message : normal_fish_1_1};
    const normal_fish_1_1_expected = require('./expected_logs/normal-fish-lazer-win.json');
    const fish_log_output = await FishResultV1.buildV1(normal_fish_1_1, normal_fish_1_1_raw_message);
    const normal_fish_1_1_output_cloned = JSON.parse(JSON.stringify(fish_log_output));
    
    fish_log_output.forEach( fishResultData => {
        compareRawMessage(fishResultData, normal_fish_1_1_raw_message);
        testModelFish(fishResultData, SERVICE, funcName);
    })

    const differences = diff(normal_fish_1_1_output_cloned, normal_fish_1_1_expected);

    if (differences) {
        console.log(JSON.stringify(normal_fish_1_1_output_cloned));
        runTestFail(SERVICE,funcName,differences);
    }

    runTestSuccess(SERVICE,funcName)
}

async function testFishLaser_SkillEffect() {
    const funcName = `${SERVICE}${arguments.callee.name}`;

    const normal_fish_1_1 = {"lTp":"Lazer","ver":1,"cat":"fish","sId":"ktf_1988","iId":"1988","svId":"61200","act":"Bet","uId":"user1","dn":"USER 1","uTp":"USER","gKd":"3","dId":"d1e59e02-ec73-4438-b8eb-7ea64b8e33b6","psId":"e3c5242c-c5ae-49bf-8dba-6ccc6b162088","cont":{"bAmt":100000,"mulRe":489,"wAmt":48900000,"jpAmt":30126900,"bId":130,"fKd":27,"fid":1623052274894,"fon":1,"dt":[{"wAmt":200000,"payout":2,"fKd":0,"status":"WIN"},{"wAmt":200000,"payout":2,"fKd":0,"status":"WIN"},{"wAmt":300000,"payout":3,"fKd":1,"status":"WIN"},{"wAmt":300000,"payout":3,"fKd":1,"status":"WIN"},{"wAmt":300000,"payout":3,"fKd":1,"status":"WIN"},{"wAmt":400000,"payout":4,"fKd":2,"status":"WIN"},{"wAmt":400000,"payout":4,"fKd":2,"status":"WIN"},{"wAmt":600000,"payout":6,"fKd":4,"status":"WIN"},{"wAmt":600000,"payout":6,"fKd":4,"status":"WIN"},{"wAmt":1000000,"payout":10,"fKd":8,"status":"WIN"},{"wAmt":1800000,"payout":18,"fKd":11,"status":"WIN"},{"wAmt":1800000,"payout":18,"fKd":11,"status":"WIN"},{"wAmt":3000000,"payout":30,"fKd":14,"status":"WIN"},{"wAmt":12000000,"payout":120,"fKd":20,"status":"WIN"},{"wAmt":0,"payout":180,"fKd":22,"status":"LOSE"},{"wAmt":22000000,"payout":220,"fKd":23,"status":"WIN"},{"wAmt":1800000,"payout":18,"fKd":11,"status":"WIN"},{"wAmt":400000,"payout":4,"fKd":2,"status":"WIN"},{"wAmt":300000,"payout":3,"fKd":1,"status":"WIN"},{"wAmt":200000,"payout":2,"fKd":0,"status":"WIN"},{"wAmt":800000,"payout":8,"fKd":6,"status":"WIN"},{"wAmt":200000,"payout":2,"fKd":0,"status":"WIN"},{"wAmt":300000,"payout":3,"fKd":1,"status":"WIN"}],"status":"WIN","tiUtc":1623052304994}};
    const normal_fish_1_1_raw_message = {message : normal_fish_1_1};
    const normal_fish_1_1_expected = require('./expected_logs/fish-laser-fire.json');
    const fish_log_output = await FishResultV1.buildV1(normal_fish_1_1, normal_fish_1_1_raw_message);
    const normal_fish_1_1_output_cloned = JSON.parse(JSON.stringify(fish_log_output));
    
    fish_log_output.forEach( fishResultData => {
        compareRawMessage(fishResultData, normal_fish_1_1_raw_message);
        testModelFish(fishResultData, SERVICE, funcName);
    })

    const differences = diff(normal_fish_1_1_output_cloned, normal_fish_1_1_expected);

    if (differences) {
        console.log(JSON.stringify(normal_fish_1_1_output_cloned));
        runTestFail(SERVICE,funcName,differences);
    }

    runTestSuccess(SERVICE,funcName)
}

async function testNormalFishDrillWin() {
    const funcName = `${SERVICE}${arguments.callee.name}`;

    const normal_fish_1_1 = {"lTp":"Normal","ver":1,"cat":"fish","sId":"ktf_1988","iId":"1988","svId":"61200","act":"Bet","conts":[{"bId":130,"bAmt":100000,"jpAmt":30127250,"fKd":46,"fcate":"special-fish","payout":600,"status":"WIN","wAmt":0,"frTy":2,"rTyp":1,"rIdx":0,"brTi":22888054,"srTi":1623032252240,"tiUtc":1623055140294,"skInf":{"skId":0,"prog":0,"score":0,"lvl":0,"per":0},"items":[]}],"uId":"user1","dn":"USER 1","uTp":"USER","gKd":"3","dId":"d1e59e02-ec73-4438-b8eb-7ea64b8e33b6","psId":"9ffc885d-ac00-44f6-bebf-844ca3bcc382"};
    const normal_fish_1_1_raw_message = {message : normal_fish_1_1};
    const normal_fish_1_1_expected = require('./expected_logs/normal-fish-drill-win.json');
    const fish_log_output = await FishResultV1.buildV1(normal_fish_1_1, normal_fish_1_1_raw_message);
    const normal_fish_1_1_output_cloned = JSON.parse(JSON.stringify(fish_log_output));
    
    fish_log_output.forEach( fishResultData => {
        compareRawMessage(fishResultData, normal_fish_1_1_raw_message);
        testModelFish(fishResultData, SERVICE, funcName);
    })

    const differences = diff(normal_fish_1_1_output_cloned, normal_fish_1_1_expected);

    if (differences) {
        console.log(JSON.stringify(normal_fish_1_1_output_cloned));
        runTestFail(SERVICE,funcName,differences);
    }

    runTestSuccess(SERVICE,funcName)
}

async function testFishDrillWin() {
    const funcName = `${SERVICE}${arguments.callee.name}`;

    const normal_fish_1_1 = {"lTp":"Drill","ver":1,"cat":"fish","sId":"ktf_1988","iId":"1988","svId":"61200","act":"Bet","uId":"user1","dn":"USER 1","uTp":"USER","gKd":"3","dId":"d1e59e02-ec73-4438-b8eb-7ea64b8e33b6","psId":"9ffc885d-ac00-44f6-bebf-844ca3bcc382","cont":{"bAmt":100000,"mulRe":540,"wAmt":54000000,"jpAmt":30127450,"bId":130,"fKd":46,"fid":1623055104490,"fon":1,"dt":[{"wAmt":200000,"pay":2,"fKd":0,"status":"WIN"},{"wAmt":200000,"pay":2,"fKd":0,"status":"WIN"},{"wAmt":200000,"pay":2,"fKd":0,"status":"WIN"},{"wAmt":300000,"pay":3,"fKd":1,"status":"WIN"},{"wAmt":300000,"pay":3,"fKd":1,"status":"WIN"},{"wAmt":300000,"pay":3,"fKd":1,"status":"WIN"},{"wAmt":400000,"pay":4,"fKd":2,"status":"WIN"},{"wAmt":400000,"pay":4,"fKd":2,"status":"WIN"},{"wAmt":400000,"pay":4,"fKd":2,"status":"WIN"},{"wAmt":400000,"pay":4,"fKd":2,"status":"WIN"},{"wAmt":600000,"pay":6,"fKd":4,"status":"WIN"},{"wAmt":800000,"pay":8,"fKd":6,"status":"WIN"},{"wAmt":800000,"pay":8,"fKd":6,"status":"WIN"},{"wAmt":1000000,"pay":10,"fKd":8,"status":"WIN"},{"wAmt":1000000,"pay":10,"fKd":8,"status":"WIN"},{"wAmt":1000000,"pay":10,"fKd":8,"status":"WIN"},{"wAmt":1000000,"pay":10,"fKd":8,"status":"WIN"},{"wAmt":1800000,"pay":18,"fKd":11,"status":"WIN"},{"wAmt":1800000,"pay":18,"fKd":11,"status":"WIN"},{"wAmt":1800000,"pay":18,"fKd":11,"status":"WIN"},{"wAmt":0,"pay":30,"fKd":14,"status":"LOSE"},{"wAmt":3000000,"pay":30,"fKd":14,"status":"WIN"},{"wAmt":0,"pay":30,"fKd":14,"status":"LOSE"},{"wAmt":0,"pay":140,"fKd":20,"status":"LOSE"},{"wAmt":0,"pay":180,"fKd":22,"status":"LOSE"},{"wAmt":18000000,"pay":180,"fKd":20,"status":"WIN"},{"wAmt":18000000,"pay":180,"fKd":22,"status":"WIN"},{"wAmt":300000,"pay":3,"fKd":1,"status":"WIN"}],"status":"WIN","tiUtc":1623055145516}};
    const normal_fish_1_1_raw_message = {message : normal_fish_1_1};
    const normal_fish_1_1_expected = require('./expected_logs/fish-drill-fire.json');
    const fish_log_output = await FishResultV1.buildV1(normal_fish_1_1, normal_fish_1_1_raw_message);
    const normal_fish_1_1_output_cloned = JSON.parse(JSON.stringify(fish_log_output));
    
    fish_log_output.forEach( fishResultData => {
        compareRawMessage(fishResultData, normal_fish_1_1_raw_message);
        testModelFish(fishResultData, SERVICE, funcName);
    })

    const differences = diff(normal_fish_1_1_output_cloned, normal_fish_1_1_expected);

    if (differences) {
        console.log(JSON.stringify(normal_fish_1_1_output_cloned));
        runTestFail(SERVICE,funcName,differences);
    }

    runTestSuccess(SERVICE,funcName)
}

async function testNormalFishBorisWinItems() {
    const funcName = `${SERVICE}${arguments.callee.name}`;

    const normal_fish_1_1 = {"lTp":"Normal","ver":1,"cat":"fish","sId":"ktf_1988","iId":"1988","svId":"61200","act":"Bet","conts":[{"bId":130,"bAmt":100000,"jpAmt":30353850,"fKd":63,"fcate":"boss-boris","payout":0,"status":"LOSE","wAmt":0,"frTy":2,"rTyp":1,"rIdx":0,"brTi":24080837,"srTi":1623032252240,"tiUtc":1623056333077,"skInf":{"skId":0,"prog":0,"score":0,"lvl":0,"per":0},"items":[{"id":"boris-item","type":5,"count":1,"refType":"bullet","unitAmount":2000000,"amount":2000000}]}],"uId":"user1","dn":"USER 1","uTp":"USER","gKd":"3","dId":"d1e59e02-ec73-4438-b8eb-7ea64b8e33b6","psId":"0f0bdb87-7242-43b9-aa4c-b538fb746a15"};
    const normal_fish_1_1_raw_message = {message : normal_fish_1_1};
    const normal_fish_1_1_expected = require('./expected_logs/normal-fish-boris-win-items.json');
    const fish_log_output = await FishResultV1.buildV1(normal_fish_1_1, normal_fish_1_1_raw_message);
    const normal_fish_1_1_output_cloned = JSON.parse(JSON.stringify(fish_log_output));
    
    fish_log_output.forEach( fishResultData => {
        compareRawMessage(fishResultData, normal_fish_1_1_raw_message);
        testModelFish(fishResultData, SERVICE, funcName);
    })

    const differences = diff(normal_fish_1_1_output_cloned, normal_fish_1_1_expected);

    if (differences) {
        console.log(JSON.stringify(normal_fish_1_1_output_cloned));
        runTestFail(SERVICE,funcName,differences);
    }

    runTestSuccess(SERVICE,funcName)
}

async function testNormalFishBorisWinJackpot() {
    const funcName = `${SERVICE}${arguments.callee.name}`;

    const normal_fish_1_1 = {"ver":1,"cat":"fish","sId":"ktf_1988","iId":"1988","svId":"61210","act":"Bet","uId":"user1","dn":"USER 1","uTp":"USER","gKd":"3","dId":"1187cead-0a79-4a01-9e94-c3a8be848439","psId":"1be07d90-26f8-40ea-bd19-6993c0d86585","lTp":"BorisEndSession","cont":{"walletAmt":102041283611,"wAmt":0,"jpAmt":100045400,"xAmt":100045400,"xPer":1,"fKd":63,"status":"WIN","tiUtc":1623121165558,"items":[],"jpInf":[{"jpId":"TPDD1988_JP_GRAND","jpAmt":100045400,"wti":1623121165000,"jpPer":1,"wAmt":100045400}]}};
    const normal_fish_1_1_raw_message = {message : normal_fish_1_1};
    const normal_fish_1_1_expected = require('./expected_logs/normal-fish-boris-win-jackpot.json');
    const fish_log_output = await FishResultV1.buildV1(normal_fish_1_1, normal_fish_1_1_raw_message);
    const normal_fish_1_1_output_cloned = JSON.parse(JSON.stringify(fish_log_output));
    
    fish_log_output.forEach( fishResultData => {
        compareRawMessage(fishResultData, normal_fish_1_1_raw_message);
        testModelFish(fishResultData, SERVICE, funcName);
    })

    const differences = diff(normal_fish_1_1_output_cloned, normal_fish_1_1_expected);

    if (differences) {
        console.log(JSON.stringify(normal_fish_1_1_output_cloned));
        runTestFail(SERVICE,funcName,differences);
    }

    runTestSuccess(SERVICE,funcName)
}

async function runTest() {
    console.log('\n===== Begin Unit Test Fish 1988 =====\n');

    await testNormalFishLose();
    await testNormalFishWin();

    await testNormalFishPoisonLose();
    await testNormalFishPoisonWin();
    await testFishPoisonFireLevel1();
    await testFishPoisonFireLevel2();
    await testFishPoisonFireLevel3();
    await testFishPoisonFireLevel4();

    await testNormalFishLaserWin();
    await testFishLaser_SkillEffect();

    await testNormalFishDrillWin();
    await testFishDrillWin();

    await testNormalFishBorisWinItems();
    await testNormalFishBorisWinJackpot();
}

// runTest();

module.exports = {
    runTest
}