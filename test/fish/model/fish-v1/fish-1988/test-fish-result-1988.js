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

    const normal_fish_1_1 = {"lTp":"Normal","ver":1,"cat":"fish","sId":"ktf_1988","iId":"1988","svId":"61200","act":"Bet","conts":[{"bId":130,"bAmt":100000,"jpAmt":30436047,"fKd":63,"fcate":"boss-boris","payout":0,"status":"LOSE","wAmt":0,"frTy":0,"rTyp":1,"rIdx":0,"brTi":102277778,"srTi":1627039274535,"tiUtc":1627141552313,"skInf":{"skId":0,"prog":0,"score":0,"lvl":0,"per":0},"items":[],"cWallet":554373714699,"cJPAmt":30436047},{"bId":130,"bAmt":100000,"jpAmt":30436047,"fKd":63,"fcate":"boss-boris","payout":0,"status":"LOSE","wAmt":0,"frTy":0,"rTyp":1,"rIdx":0,"brTi":102277947,"srTi":1627039274535,"tiUtc":1627141552482,"skInf":{"skId":0,"prog":0,"score":0,"lvl":0,"per":0},"items":[],"cWallet":554373614699,"cJPAmt":30436047},{"bId":130,"bAmt":100000,"jpAmt":30436047,"fKd":63,"fcate":"boss-boris","payout":0,"status":"LOSE","wAmt":0,"frTy":0,"rTyp":1,"rIdx":0,"brTi":102278136,"srTi":1627039274535,"tiUtc":1627141552671,"skInf":{"skId":0,"prog":0,"score":0,"lvl":0,"per":0},"items":[],"cWallet":554373514699,"cJPAmt":30436047}],"uId":"user1","dn":"USER 1","uTp":"USER","gKd":"3","dId":"61200_1","psId":"ea5512dd-f4ae-4686-bb36-98ae6610aed5","cont":[]};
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

    const normal_fish_1_1 = {"lTp":"Normal","ver":1,"cat":"fish","sId":"ktf_1988","iId":"1988","svId":"61200","act":"Bet","conts":[{"bId":130,"bAmt":100000,"jpAmt":30736047,"fKd":3,"fcate":"normal-fish","payout":5,"status":"WIN","wAmt":500000,"frTy":0,"rTyp":1,"rIdx":2,"brTi":85373,"srTi":1627141783044,"tiUtc":1627141868417,"skInf":{"skId":0,"prog":0,"score":0,"lvl":0,"per":0},"items":[],"cWallet":555338689699,"cJPAmt":30736047},{"bId":130,"bAmt":100000,"jpAmt":30736047,"fKd":0,"fcate":"normal-fish","payout":2,"status":"WIN","wAmt":200000,"frTy":0,"rTyp":1,"rIdx":2,"brTi":85444,"srTi":1627141783044,"tiUtc":1627141868488,"skInf":{"skId":0,"prog":0,"score":0,"lvl":0,"per":0},"items":[],"cWallet":555338789699,"cJPAmt":30736047}],"uId":"user1","dn":"USER 1","uTp":"USER","gKd":"3","dId":"61200_1","psId":"ea5512dd-f4ae-4686-bb36-98ae6610aed5"};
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

    const normal_fish_1_1 = {"lTp":"Poison","ver":1,"cat":"fish","sId":"ktf_1988","iId":"1988","svId":"61200","act":"Bet","uId":"user1","dn":"USER 1","uTp":"USER","gKd":"3","dId":"61200_1","psId":"978f102a-8be3-42ae-9a22-8dbc3d2b48f1","cont":{"bAmt":1000,"mulRe":790,"wAmt":790000,"jpAmt":33134466,"bId":50,"fKd":47,"fid":2133,"fon":1,"dt":[{"wAmt":2000,"payout":2,"fKd":0,"status":"WIN"},{"wAmt":2000,"payout":2,"fKd":0,"status":"WIN"},{"wAmt":2000,"payout":2,"fKd":0,"status":"WIN"},{"wAmt":2000,"payout":2,"fKd":0,"status":"WIN"},{"wAmt":3000,"payout":3,"fKd":1,"status":"WIN"},{"wAmt":3000,"payout":3,"fKd":1,"status":"WIN"},{"wAmt":3000,"payout":3,"fKd":1,"status":"WIN"},{"wAmt":3000,"payout":3,"fKd":1,"status":"WIN"},{"wAmt":3000,"payout":3,"fKd":1,"status":"WIN"},{"wAmt":3000,"payout":3,"fKd":1,"status":"WIN"},{"wAmt":4000,"payout":4,"fKd":2,"status":"WIN"},{"wAmt":4000,"payout":4,"fKd":2,"status":"WIN"},{"wAmt":4000,"payout":4,"fKd":2,"status":"WIN"},{"wAmt":4000,"payout":4,"fKd":2,"status":"WIN"},{"wAmt":4000,"payout":4,"fKd":2,"status":"WIN"},{"wAmt":6000,"payout":6,"fKd":4,"status":"WIN"},{"wAmt":6000,"payout":6,"fKd":4,"status":"WIN"},{"wAmt":8000,"payout":8,"fKd":6,"status":"WIN"},{"wAmt":8000,"payout":8,"fKd":6,"status":"WIN"},{"wAmt":10000,"payout":10,"fKd":8,"status":"WIN"},{"wAmt":10000,"payout":10,"fKd":8,"status":"WIN"},{"wAmt":10000,"payout":10,"fKd":8,"status":"WIN"},{"wAmt":18000,"payout":18,"fKd":11,"status":"WIN"},{"wAmt":18000,"payout":18,"fKd":11,"status":"WIN"},{"wAmt":30000,"payout":30,"fKd":14,"status":"WIN"},{"wAmt":100000,"payout":100,"fKd":20,"status":"WIN"},{"wAmt":120000,"payout":120,"fKd":20,"status":"WIN"},{"wAmt":180000,"payout":180,"fKd":22,"status":"WIN"},{"wAmt":220000,"payout":220,"fKd":23,"status":"WIN"}],"status":"WIN","tiUtc":1627381967194,"cWallet":559497518099,"cJPAmt":33134466}};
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

    const normal_fish_1_1 = {"lTp":"Poison","ver":1,"cat":"fish","sId":"ktf_1988","iId":"1988","svId":"61200","act":"Bet","uId":"user1","dn":"USER 1","uTp":"USER","gKd":"3","dId":"61200_1","psId":"978f102a-8be3-42ae-9a22-8dbc3d2b48f1","cont":{"bAmt":30000,"mulRe":423,"wAmt":12690000,"jpAmt":33233406,"bId":110,"fKd":47,"fid":3954,"fon":2,"dt":[{"wAmt":90000,"payout":3,"fKd":1,"status":"WIN"},{"wAmt":90000,"payout":3,"fKd":1,"status":"WIN"},{"wAmt":210000,"payout":7,"fKd":5,"status":"WIN"},{"wAmt":900000,"payout":30,"fKd":15,"status":"WIN"},{"wAmt":3000000,"payout":100,"fKd":19,"status":"WIN"},{"wAmt":3000000,"payout":100,"fKd":19,"status":"WIN"},{"wAmt":5400000,"payout":180,"fKd":22,"status":"WIN"}],"status":"WIN","tiUtc":1627382617060,"cWallet":560314126099,"cJPAmt":33233406}};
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

    const normal_fish_1_1 = {"lTp":"Poison","ver":1,"cat":"fish","sId":"ktf_1988","iId":"1988","svId":"61200","act":"Bet","uId":"user1","dn":"USER 1","uTp":"USER","gKd":"3","dId":"61200_1","psId":"978f102a-8be3-42ae-9a22-8dbc3d2b48f1","cont":{"bAmt":30000,"mulRe":456,"wAmt":13680000,"jpAmt":33144284,"bId":110,"fKd":47,"fid":2925,"fon":3,"dt":[{"wAmt":90000,"payout":3,"fKd":1,"status":"WIN"},{"wAmt":90000,"payout":3,"fKd":1,"status":"WIN"},{"wAmt":90000,"payout":3,"fKd":1,"status":"WIN"},{"wAmt":120000,"payout":4,"fKd":2,"status":"WIN"},{"wAmt":120000,"payout":4,"fKd":2,"status":"WIN"},{"wAmt":120000,"payout":4,"fKd":2,"status":"WIN"},{"wAmt":120000,"payout":4,"fKd":2,"status":"WIN"},{"wAmt":120000,"payout":4,"fKd":2,"status":"WIN"},{"wAmt":150000,"payout":5,"fKd":3,"status":"WIN"},{"wAmt":150000,"payout":5,"fKd":3,"status":"WIN"},{"wAmt":150000,"payout":5,"fKd":3,"status":"WIN"},{"wAmt":180000,"payout":6,"fKd":4,"status":"WIN"},{"wAmt":180000,"payout":6,"fKd":4,"status":"WIN"},{"wAmt":180000,"payout":6,"fKd":4,"status":"WIN"},{"wAmt":300000,"payout":10,"fKd":8,"status":"WIN"},{"wAmt":300000,"payout":10,"fKd":8,"status":"WIN"},{"wAmt":300000,"payout":10,"fKd":8,"status":"WIN"},{"wAmt":540000,"payout":18,"fKd":11,"status":"WIN"},{"wAmt":540000,"payout":18,"fKd":11,"status":"WIN"},{"wAmt":540000,"payout":18,"fKd":11,"status":"WIN"},{"wAmt":600000,"payout":20,"fKd":12,"status":"WIN"},{"wAmt":900000,"payout":30,"fKd":14,"status":"WIN"},{"wAmt":1500000,"payout":50,"fKd":16,"status":"WIN"},{"wAmt":1500000,"payout":50,"fKd":16,"status":"WIN"},{"wAmt":1800000,"payout":60,"fKd":20,"status":"WIN"},{"wAmt":3000000,"payout":100,"fKd":20,"status":"WIN"}],"status":"WIN","tiUtc":1627382213186,"cWallet":559693071099,"cJPAmt":33144284}};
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

    const normal_fish_1_1 = {"lTp":"Poison","ver":1,"cat":"fish","sId":"ktf_1988","iId":"1988","svId":"61200","act":"Bet","uId":"user1","dn":"USER 1","uTp":"USER","gKd":"3","dId":"61200_1","psId":"978f102a-8be3-42ae-9a22-8dbc3d2b48f1","cont":{"bAmt":1000,"mulRe":0,"wAmt":0,"jpAmt":33134592,"bId":50,"fKd":47,"fid":2296,"fon":4,"dt":[],"status":"LOSE","tiUtc":1627382030130,"cWallet":559504139099,"cJPAmt":33134592}};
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

    const normal_fish_1_1 = {"lTp":"Laser","ver":1,"cat":"fish","sId":"ktf_1988","iId":"1988","svId":"61200","act":"Bet","uId":"user1","dn":"Gâu Ẳng Mèo Méo Meo","uTp":"USER","gKd":"3","dId":"61200_1","psId":"e8eef058-b271-42fd-a684-053ad22ec7af","cont":{"bAmt":100000,"mulRe":268,"wAmt":26800000,"jpAmt":31140916,"bId":130,"fKd":27,"fid":1684,"fon":1,"dt":[{"wAmt":300000,"payout":3,"fKd":1,"status":"WIN"},{"wAmt":300000,"payout":3,"fKd":1,"status":"WIN"},{"wAmt":400000,"payout":4,"fKd":2,"status":"WIN"},{"wAmt":400000,"payout":4,"fKd":2,"status":"WIN"},{"wAmt":700000,"payout":7,"fKd":5,"status":"WIN"},{"wAmt":0,"payout":30,"fKd":14,"status":"LOSE"},{"wAmt":0,"payout":50,"fKd":15,"status":"LOSE"},{"wAmt":5000000,"payout":50,"fKd":16,"status":"WIN"},{"wAmt":0,"payout":100,"fKd":20,"status":"LOSE"},{"wAmt":0,"payout":100,"fKd":19,"status":"LOSE"},{"wAmt":10000000,"payout":100,"fKd":19,"status":"WIN"},{"wAmt":0,"payout":150,"fKd":21,"status":"LOSE"},{"wAmt":0,"payout":220,"fKd":23,"status":"LOSE"},{"wAmt":1800000,"payout":18,"fKd":11,"status":"WIN"},{"wAmt":800000,"payout":8,"fKd":6,"status":"WIN"},{"wAmt":800000,"payout":8,"fKd":6,"status":"WIN"},{"wAmt":600000,"payout":6,"fKd":4,"status":"WIN"},{"wAmt":800000,"payout":8,"fKd":6,"status":"WIN"},{"wAmt":400000,"payout":4,"fKd":2,"status":"WIN"},{"wAmt":1500000,"payout":15,"fKd":10,"status":"WIN"},{"wAmt":1000000,"payout":10,"fKd":8,"status":"WIN"},{"wAmt":1800000,"payout":18,"fKd":11,"status":"WIN"},{"wAmt":200000,"payout":2,"fKd":0,"status":"WIN"}],"status":"WIN","tiUtc":1628220262018,"cWallet":105762597,"cJPAmt":31140916}};
    const normal_fish_1_1_raw_message = {message : normal_fish_1_1};
    const normal_fish_1_1_expected = require('./expected_logs/fish-laser-fire.json');
    const fish_log_output = await FishResultV1.buildV1(normal_fish_1_1, normal_fish_1_1_raw_message);
    const normal_fish_1_1_output_cloned = JSON.parse(JSON.stringify(fish_log_output));
    
    fish_log_output.forEach( fishResultData => {
        compareRawMessage(fishResultData, normal_fish_1_1_raw_message);
        // testModelFish(fishResultData, SERVICE, funcName);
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

    const normal_fish_1_1 = {"lTp":"Drill","ver":1,"cat":"fish","sId":"ktf_1988","iId":"1988","svId":"61200","act":"Bet","uId":"user1","dn":"USER 1","uTp":"USER","gKd":"3","dId":"61200_1","psId":"978f102a-8be3-42ae-9a22-8dbc3d2b48f1","cont":{"bAmt":30000,"mulRe":1263,"wAmt":37890000,"jpAmt":33236734,"bId":110,"fKd":46,"fid":4276,"fon":1,"dt":[{"wAmt":90000,"payout":3,"fKd":1,"status":"WIN"},{"wAmt":90000,"payout":3,"fKd":1,"status":"WIN"},{"wAmt":90000,"payout":3,"fKd":1,"status":"WIN"},{"wAmt":90000,"payout":3,"fKd":1,"status":"WIN"},{"wAmt":90000,"payout":3,"fKd":1,"status":"WIN"},{"wAmt":90000,"payout":3,"fKd":1,"status":"WIN"},{"wAmt":120000,"payout":4,"fKd":2,"status":"WIN"},{"wAmt":120000,"payout":4,"fKd":2,"status":"WIN"},{"wAmt":120000,"payout":4,"fKd":2,"status":"WIN"},{"wAmt":120000,"payout":4,"fKd":2,"status":"WIN"},{"wAmt":150000,"payout":5,"fKd":3,"status":"WIN"},{"wAmt":150000,"payout":5,"fKd":3,"status":"WIN"},{"wAmt":180000,"payout":6,"fKd":4,"status":"WIN"},{"wAmt":180000,"payout":6,"fKd":4,"status":"WIN"},{"wAmt":270000,"payout":9,"fKd":7,"status":"WIN"},{"wAmt":270000,"payout":9,"fKd":7,"status":"WIN"},{"wAmt":300000,"payout":10,"fKd":8,"status":"WIN"},{"wAmt":450000,"payout":15,"fKd":10,"status":"WIN"},{"wAmt":450000,"payout":15,"fKd":10,"status":"WIN"},{"wAmt":750000,"payout":25,"fKd":13,"status":"WIN"},{"wAmt":1500000,"payout":50,"fKd":16,"status":"WIN"},{"wAmt":3000000,"payout":100,"fKd":19,"status":"WIN"},{"wAmt":3600000,"payout":120,"fKd":20,"status":"WIN"},{"wAmt":5400000,"payout":180,"fKd":22,"status":"WIN"},{"wAmt":6000000,"payout":200,"fKd":20,"status":"WIN"},{"wAmt":6600000,"payout":220,"fKd":23,"status":"WIN"},{"wAmt":6600000,"payout":220,"fKd":23,"status":"WIN"},{"wAmt":210000,"payout":7,"fKd":5,"status":"WIN"},{"wAmt":120000,"payout":4,"fKd":2,"status":"WIN"},{"wAmt":150000,"payout":5,"fKd":3,"status":"WIN"},{"wAmt":210000,"payout":7,"fKd":5,"status":"WIN"},{"wAmt":210000,"payout":7,"fKd":5,"status":"WIN"},{"wAmt":60000,"payout":2,"fKd":0,"status":"WIN"},{"wAmt":60000,"payout":2,"fKd":0,"status":"WIN"}],"status":"WIN","tiUtc":1627382784546,"cWallet":560452096099,"cJPAmt":33236734}};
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

    const normal_fish_1_1 = {"lTp":"Normal","ver":1,"cat":"fish","sId":"ktf_1988","iId":"1988","svId":"61200","act":"Bet","conts":[{"bId":130,"bAmt":100000,"jpAmt":30429447,"fKd":63,"fcate":"boss-boris","payout":0,"status":"LOSE","wAmt":0,"frTy":0,"rTyp":1,"rIdx":0,"brTi":102275634,"srTi":1627039274535,"tiUtc":1627141550169,"skInf":{"skId":0,"prog":0,"score":0,"lvl":0,"per":0},"items":[{"id":"boris-item","type":2,"count":1,"refType":"bullet","unitAmount":125000,"amount":125000},{"id":"boris-item","type":3,"count":1,"refType":"bullet","unitAmount":300000,"amount":300000}],"cWallet":554374814699,"cJPAmt":30429447}],"uId":"user1","dn":"USER 1","uTp":"USER","gKd":"3","dId":"d1e59e02-ec73-4438-b8eb-7ea64b8e33b6","psId":"0f0bdb87-7242-43b9-aa4c-b538fb746a15"};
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

    const normal_fish_1_1 = {"ver":1,"cat":"fish","sId":"ktf_1988","iId":"1988","svId":"61220","act":"Bet","uId":"ktek_user1000","dn":"DDarkness","uTp":"USER","gKd":"3","dId":"61220_1","psId":"47d64ad4-ed9e-4b32-9ea4-22723d322142","lTp":"BorisEndSession","cont":{"meta":{"boris":{"listCurrentItems":[1,2,3,4,5,6,7]}},"walletAmt":9902589900,"wAmt":0,"jpAmt":30302000,"fKd":63,"status":"WIN","tiUtc":1632309882472,"items":[],"jpInf":[{"jpId":"TPDD1988_JP_GRAND","jpAmt":30302000,"wti":1632309882000}],"cWallet":9902589900,"cJPAmt":30302000},"kafkaInfo":{"topic":"staging-fish-v2","partition":0,"offset":"21161608"}};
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