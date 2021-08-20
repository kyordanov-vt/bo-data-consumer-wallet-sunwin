var diff = require('deep-diff');
const {
    compareRawMessage,
    runTestFail,
    runTestSuccess,
    testModelFish
} = require('../../../../common/test-util');

const FishResultV1 = require('../../../../../src/services/command/model/fish-v1/fish-result.model');
const FishEventMoonCakeResultModel = require('../../../../../src/services/command/model/fish/fish-event-moon-cake-result.model');
const FishMoonCakeTopUserModel = require('../../../../../src/services/command/model/fish-v1/fish-mooncake-top-user.model');

const userService = require('../../../../../src/services/user-service');

userService.setCached({userId: 'user1', userType : 'USER', brandId : 'xxx', displayName : 'USER 1'});
userService.setCached({userId: 'user2', userType : 'USER', brandId : 'xxx', displayName : 'USER 2'});

const SERVICE = '1999';

async function testNormalFishLose() {
    const funcName = `${SERVICE}${arguments.callee.name}`;

    const normal_fish_1_1 = {"ver":"1","cat":"fish","sId":"ktf_1999","iId":"1999","svId":"6100","act":"Bet","uId":"user1","dn":"Ktek U.1042","uTp":"user","gKd":"3","dId":"19da85b2-e929-42a6-b923-329b9faed6e9","tiUtc":1624245759249,"psId":"6ff4a152-344d-47a4-878a-8d77c137848e","lTp":"Normal","conts":[{"fId":177,"fKd":11,"fcate":"normal-fish","drgRou":"","mplier":1,"payout":18,"bId":130,"bAmt":100000,"wAmt":0,"status":"LOSE","frTy":0,"tiUtc":1624245759248,"cWallet":9869813064,"cJPAmt":20000000}]};
    const normal_fish_1_1_raw_message = {message : normal_fish_1_1};
    const normal_fish_1_1_expected = require('./expected_logs/normal-fish-lose.json');
    const normal_fish_1_1_output = await FishResultV1.buildV1(normal_fish_1_1, normal_fish_1_1_raw_message);
    const normal_fish_1_1_output_cloned = JSON.parse(JSON.stringify(normal_fish_1_1_output));
    
    normal_fish_1_1_output.forEach( fishResultData => {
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

    const normal_fish_1_1 = {"ver":"1","cat":"fish","sId":"ktf_1999","iId":"1999","svId":"6100","act":"Bet","uId":"user1","dn":"Ktek U.1042","uTp":"user","gKd":"3","dId":"db46d90f-a2e9-43be-b9db-60693b78dc6f","tiUtc":1624246791564,"psId":"d3b46ea5-fa62-4221-87d4-7324fdce5924","lTp":"Normal","conts":[{"fId":146,"fKd":6,"fcate":"normal-fish","drgRou":"","mplier":1,"payout":8,"bId":130,"bAmt":100000,"wAmt":0,"status":"LOSE","frTy":0,"tiUtc":1624246768458,"cWallet":9868813064,"cJPAmt":20000000},{"fId":146,"fKd":6,"fcate":"normal-fish","drgRou":"","mplier":1,"payout":8,"bId":130,"bAmt":100000,"wAmt":0,"status":"LOSE","frTy":0,"tiUtc":1624246768726,"cWallet":9868713064,"cJPAmt":20000000},{"fId":146,"fKd":6,"fcate":"normal-fish","drgRou":"","mplier":1,"payout":8,"bId":130,"bAmt":100000,"wAmt":0,"status":"LOSE","frTy":0,"tiUtc":1624246769513,"cWallet":9868613064,"cJPAmt":20000000},{"fId":146,"fKd":6,"fcate":"normal-fish","drgRou":"","mplier":1,"payout":8,"bId":130,"bAmt":100000,"wAmt":0,"status":"LOSE","frTy":0,"tiUtc":1624246769777,"cWallet":9868513064,"cJPAmt":20000000},{"fId":146,"fKd":6,"fcate":"normal-fish","drgRou":"","mplier":1,"payout":8,"bId":130,"bAmt":100000,"wAmt":0,"status":"LOSE","frTy":0,"tiUtc":1624246770024,"cWallet":9868413064,"cJPAmt":20000000},{"fId":146,"fKd":6,"fcate":"normal-fish","drgRou":"","mplier":1,"payout":8,"bId":130,"bAmt":100000,"wAmt":0,"status":"LOSE","frTy":0,"tiUtc":1624246770295,"cWallet":9868313064,"cJPAmt":20000000},{"fId":146,"fKd":6,"fcate":"normal-fish","drgRou":"","mplier":1,"payout":8,"bId":130,"bAmt":100000,"wAmt":0,"status":"LOSE","frTy":0,"tiUtc":1624246770543,"cWallet":9868213064,"cJPAmt":20000000},{"fId":146,"fKd":6,"fcate":"normal-fish","drgRou":"","mplier":1,"payout":8,"bId":130,"bAmt":100000,"wAmt":0,"status":"LOSE","frTy":0,"tiUtc":1624246770778,"cWallet":9868113064,"cJPAmt":20000000},{"fId":146,"fKd":6,"fcate":"normal-fish","drgRou":"","mplier":1,"payout":8,"bId":130,"bAmt":100000,"wAmt":0,"status":"LOSE","frTy":0,"tiUtc":1624246771090,"cWallet":9868013064,"cJPAmt":20000000},{"fId":146,"fKd":6,"fcate":"normal-fish","drgRou":"","mplier":1,"payout":8,"bId":130,"bAmt":100000,"wAmt":800000,"status":"WIN","frTy":0,"tiUtc":1624246771318,"cWallet":9868713064,"cJPAmt":20000000},{"fId":153,"fKd":1,"fcate":"normal-fish","drgRou":"","mplier":1,"payout":3,"bId":130,"bAmt":100000,"wAmt":0,"status":"LOSE","frTy":0,"tiUtc":1624246771578,"cWallet":9868613064,"cJPAmt":20000000},{"fId":153,"fKd":1,"fcate":"normal-fish","drgRou":"","mplier":1,"payout":3,"bId":130,"bAmt":100000,"wAmt":300000,"status":"WIN","frTy":0,"tiUtc":1624246771840,"cWallet":9868813064,"cJPAmt":20000000},{"fId":193,"fKd":0,"fcate":"normal-fish","drgRou":"","mplier":1,"payout":2,"bId":130,"bAmt":100000,"wAmt":200000,"status":"WIN","frTy":0,"tiUtc":1624246791563,"cWallet":9868913064,"cJPAmt":20000000}]};
    const normal_fish_1_1_raw_message = {message : normal_fish_1_1};
    const normal_fish_1_1_expected = require('./expected_logs/normal-fish-win.json');
    const normal_fish_1_1_output = await FishResultV1.buildV1(normal_fish_1_1, normal_fish_1_1_raw_message);
    const normal_fish_1_1_output_cloned = JSON.parse(JSON.stringify(normal_fish_1_1_output));
    
    normal_fish_1_1_output.forEach( fishResultData => {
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

//LAZER

async function testFishLaserLose() {
    const funcName = `${SERVICE}${arguments.callee.name}`;

    const normal_fish_1_1 = {"ver":"1","cat":"fish","sId":"ktf_1999","iId":"1999","svId":"6100","act":"Bet","uId":"user1","dn":"Ktek U.1042","uTp":"user","gKd":"3","dId":"db46d90f-a2e9-43be-b9db-60693b78dc6f","tiUtc":1624247993005,"psId":"823956e5-9d6b-4dad-a607-909dde9bafa9","lTp":"Normal","conts":[{"fId":661,"fKd":27,"fcate":"special-fish","drgRou":"","mplier":1,"payout":350,"bId":130,"bAmt":100000,"wAmt":0,"status":"LOSE","frTy":2,"tiUtc":1624247993004,"cWallet":9868613064,"cJPAmt":20000000}]};
    const normal_fish_1_1_raw_message = {message : normal_fish_1_1};
    const normal_fish_1_1_expected = require('./expected_logs/fish-laser-lose.json');
    const normal_fish_1_1_output = await FishResultV1.buildV1(normal_fish_1_1, normal_fish_1_1_raw_message);
    const normal_fish_1_1_output_cloned = JSON.parse(JSON.stringify(normal_fish_1_1_output));
    
    normal_fish_1_1_output.forEach( fishResultData => {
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

async function testFishLaserWin() {
    const funcName = `${SERVICE}${arguments.callee.name}`;

    const normal_fish_1_1 = {"ver":"1","cat":"fish","sId":"ktf_1999","iId":"1999","svId":"6100","act":"Bet","uId":"user1","dn":"Ktek U.1042","uTp":"user","gKd":"3","dId":"db46d90f-a2e9-43be-b9db-60693b78dc6f","tiUtc":1624250134249,"psId":"96050ccb-9d23-4c90-9fd6-16ecd709feb4","lTp":"Normal","conts":[{"fId":2582,"fKd":27,"fcate":"special-fish","drgRou":"","mplier":1,"payout":350,"bId":130,"bAmt":100000,"wAmt":0,"status":"WIN","frTy":2,"tiUtc":1624250134248,"cWallet":10219773064,"cJPAmt":20000000}]};
    const normal_fish_1_1_raw_message = {message : normal_fish_1_1};
    const normal_fish_1_1_expected = require('./expected_logs/normal-fish-lazer-win.json');
    const normal_fish_1_1_output = await FishResultV1.buildV1(normal_fish_1_1, normal_fish_1_1_raw_message);
    const normal_fish_1_1_output_cloned = JSON.parse(JSON.stringify(normal_fish_1_1_output));
    
    normal_fish_1_1_output.forEach( fishResultData => {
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

async function testFishLaserSKillEffect() {
    const funcName = `${SERVICE}${arguments.callee.name}`;

    const normal_fish_1_1 = {"ver":1,"cat":"fish","sId":"ktf_1999","iId":"1999","svId":"6100","act":"Bet","uId":"user1","dn":"USER 1","uTp":"user","gKd":"3","dId":"d9bf92f7-d36f-4019-899e-5f5c55c354d7","tiUtc":1627623053099,"psId":"61c7dbe9-e420-4a19-8501-d10b0a0a0219","lTp":"Laser","cont":{"bAmt":10000,"mulRe":400,"wAmt":3000000,"frTy":2,"bId":90,"skId":1,"skNa":"Lazer","fKd":27,"dt":[{"wAmt":80000,"payout":8,"fKd":6,"status":"WIN"},{"wAmt":80000,"payout":8,"fKd":6,"status":"WIN"},{"wAmt":100000,"payout":10,"fKd":8,"status":"WIN"},{"wAmt":100000,"payout":10,"fKd":8,"status":"WIN"},{"wAmt":180000,"payout":18,"fKd":11,"status":"WIN"},{"wAmt":180000,"payout":18,"fKd":11,"status":"WIN"},{"wAmt":180000,"payout":18,"fKd":11,"status":"WIN"},{"wAmt":0,"payout":30,"fKd":14,"status":"LOSE"},{"wAmt":0,"payout":30,"fKd":14,"status":"LOSE"},{"wAmt":0,"payout":30,"fKd":14,"status":"LOSE"},{"wAmt":0,"payout":180,"fKd":20,"status":"LOSE"},{"wAmt":1800000,"payout":180,"fKd":22,"status":"WIN"},{"wAmt":0,"payout":220,"fKd":23,"status":"LOSE"},{"wAmt":90000,"payout":9,"fKd":7,"status":"WIN"},{"wAmt":80000,"payout":8,"fKd":6,"status":"WIN"},{"wAmt":50000,"payout":5,"fKd":3,"status":"WIN"},{"wAmt":20000,"payout":2,"fKd":0,"status":"WIN"},{"wAmt":60000,"payout":6,"fKd":4,"status":"WIN"}],"status":"WIN","tiUtc":1627623053098,"cWallet":183600600,"cJPAmt":20424000}};
    ;
    const normal_fish_1_1_raw_message = {message : normal_fish_1_1};
    const normal_fish_1_1_expected = require('./expected_logs/fish-laser-skill-effect.json');
    const normal_fish_1_1_output = await FishResultV1.buildV1(normal_fish_1_1, normal_fish_1_1_raw_message);
    const normal_fish_1_1_output_cloned = JSON.parse(JSON.stringify(normal_fish_1_1_output));
    
    normal_fish_1_1_output.forEach( fishResultData => {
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


async function testFishLaserReset() {
    const funcName = `${SERVICE}${arguments.callee.name}`;

    const normal_fish_1_1 = {"ver":1,"cat":"fish","sId":"ktf_1999","iId":"1999","svId":"","act":"Bet","uId":"user1","dn":"","uTp":"","gKd":"3","dId":"","tiUtc":1627472640038,"psId":"340b06ac-32bc-4f3f-bb42-6bb1ff8b6868","lTp":"Laser","cont":{"bAmt":1000,"mulRe":300,"wAmt":300000,"frTy":0,"bId":50,"skId":1,"skNa":"Lazer","fKd":27,"dt":[],"status":"WIN"}};
    const normal_fish_1_1_raw_message = {message : normal_fish_1_1};
    const normal_fish_1_1_expected = require('./expected_logs/fish-laser-skill-effect.json');
    const normal_fish_1_1_output = await FishResultV1.buildV1(normal_fish_1_1, normal_fish_1_1_raw_message);
    const normal_fish_1_1_output_cloned = JSON.parse(JSON.stringify(normal_fish_1_1_output));
    
    normal_fish_1_1_output.forEach( fishResultData => {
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

//BOMB

async function testFishBombLose() {
    const funcName = `${SERVICE}${arguments.callee.name}`;

    const normal_fish_1_1 = {"ver":"1","cat":"fish","sId":"ktf_1999","iId":"1999","svId":"6100","act":"Bet","uId":"user1","dn":"Ktek U.1042","uTp":"user","gKd":"3","dId":"db46d90f-a2e9-43be-b9db-60693b78dc6f","tiUtc":1624248949193,"psId":"6f8d6d01-271d-4bf1-a6f2-40e5cb980a8a","lTp":"Normal","conts":[{"fId":1731,"fKd":43,"fcate":"special-fish","drgRou":"","mplier":1,"payout":600,"bId":130,"bAmt":100000,"wAmt":0,"status":"LOSE","frTy":2,"tiUtc":1624248945969,"cWallet":9864673064,"cJPAmt":20000000},{"fId":1731,"fKd":43,"fcate":"special-fish","drgRou":"","mplier":1,"payout":600,"bId":130,"bAmt":100000,"wAmt":0,"status":"LOSE","frTy":2,"tiUtc":1624248946130,"cWallet":9864573064,"cJPAmt":20000000},{"fId":1731,"fKd":43,"fcate":"special-fish","drgRou":"","mplier":1,"payout":600,"bId":130,"bAmt":100000,"wAmt":0,"status":"LOSE","frTy":2,"tiUtc":1624248946295,"cWallet":9864473064,"cJPAmt":20000000},{"fId":1731,"fKd":43,"fcate":"special-fish","drgRou":"","mplier":1,"payout":600,"bId":130,"bAmt":100000,"wAmt":0,"status":"LOSE","frTy":2,"tiUtc":1624248946469,"cWallet":9864373064,"cJPAmt":20000000},{"fId":1731,"fKd":43,"fcate":"special-fish","drgRou":"","mplier":1,"payout":600,"bId":130,"bAmt":100000,"wAmt":0,"status":"LOSE","frTy":2,"tiUtc":1624248946631,"cWallet":9864273064,"cJPAmt":20000000},{"fId":1731,"fKd":43,"fcate":"special-fish","drgRou":"","mplier":1,"payout":600,"bId":130,"bAmt":100000,"wAmt":0,"status":"LOSE","frTy":2,"tiUtc":1624248946812,"cWallet":9864173064,"cJPAmt":20000000},{"fId":1731,"fKd":43,"fcate":"special-fish","drgRou":"","mplier":1,"payout":600,"bId":130,"bAmt":100000,"wAmt":0,"status":"LOSE","frTy":2,"tiUtc":1624248946978,"cWallet":9864073064,"cJPAmt":20000000},{"fId":1731,"fKd":43,"fcate":"special-fish","drgRou":"","mplier":1,"payout":600,"bId":130,"bAmt":100000,"wAmt":0,"status":"LOSE","frTy":2,"tiUtc":1624248947145,"cWallet":9863973064,"cJPAmt":20000000},{"fId":1731,"fKd":43,"fcate":"special-fish","drgRou":"","mplier":1,"payout":600,"bId":130,"bAmt":100000,"wAmt":0,"status":"LOSE","frTy":2,"tiUtc":1624248947308,"cWallet":9863873064,"cJPAmt":20000000},{"fId":1731,"fKd":43,"fcate":"special-fish","drgRou":"","mplier":1,"payout":600,"bId":130,"bAmt":100000,"wAmt":0,"status":"LOSE","frTy":2,"tiUtc":1624248947498,"cWallet":9863773064,"cJPAmt":20000000},{"fId":1731,"fKd":43,"fcate":"special-fish","drgRou":"","mplier":1,"payout":600,"bId":130,"bAmt":100000,"wAmt":0,"status":"LOSE","frTy":2,"tiUtc":1624248947662,"cWallet":9863673064,"cJPAmt":20000000},{"fId":1731,"fKd":43,"fcate":"special-fish","drgRou":"","mplier":1,"payout":600,"bId":130,"bAmt":100000,"wAmt":0,"status":"LOSE","frTy":2,"tiUtc":1624248947828,"cWallet":9863573064,"cJPAmt":20000000},{"fId":1731,"fKd":43,"fcate":"special-fish","drgRou":"","mplier":1,"payout":600,"bId":130,"bAmt":100000,"wAmt":0,"status":"LOSE","frTy":2,"tiUtc":1624248947995,"cWallet":9863473064,"cJPAmt":20000000},{"fId":1731,"fKd":43,"fcate":"special-fish","drgRou":"","mplier":1,"payout":600,"bId":130,"bAmt":100000,"wAmt":0,"status":"LOSE","frTy":2,"tiUtc":1624248948165,"cWallet":9863373064,"cJPAmt":20000000},{"fId":1731,"fKd":43,"fcate":"special-fish","drgRou":"","mplier":1,"payout":600,"bId":130,"bAmt":100000,"wAmt":0,"status":"LOSE","frTy":2,"tiUtc":1624248948341,"cWallet":9863273064,"cJPAmt":20000000},{"fId":1731,"fKd":43,"fcate":"special-fish","drgRou":"","mplier":1,"payout":600,"bId":130,"bAmt":100000,"wAmt":0,"status":"LOSE","frTy":2,"tiUtc":1624248948512,"cWallet":9863173064,"cJPAmt":20000000},{"fId":1731,"fKd":43,"fcate":"special-fish","drgRou":"","mplier":1,"payout":600,"bId":130,"bAmt":100000,"wAmt":0,"status":"LOSE","frTy":2,"tiUtc":1624248948675,"cWallet":9863073064,"cJPAmt":20000000},{"fId":1731,"fKd":43,"fcate":"special-fish","drgRou":"","mplier":1,"payout":600,"bId":130,"bAmt":100000,"wAmt":0,"status":"LOSE","frTy":2,"tiUtc":1624248948841,"cWallet":9862973064,"cJPAmt":20000000},{"fId":1731,"fKd":43,"fcate":"special-fish","drgRou":"","mplier":1,"payout":600,"bId":130,"bAmt":100000,"wAmt":0,"status":"LOSE","frTy":2,"tiUtc":1624248949027,"cWallet":9862873064,"cJPAmt":20000000},{"fId":1731,"fKd":43,"fcate":"special-fish","drgRou":"","mplier":1,"payout":600,"bId":130,"bAmt":100000,"wAmt":0,"status":"LOSE","frTy":2,"tiUtc":1624248949192,"cWallet":9862773064,"cJPAmt":20000000}]};
    const normal_fish_1_1_raw_message = {message : normal_fish_1_1};
    const normal_fish_1_1_expected = require('./expected_logs/fish-bomb-lose.json');
    const normal_fish_1_1_output = await FishResultV1.buildV1(normal_fish_1_1, normal_fish_1_1_raw_message);
    const normal_fish_1_1_output_cloned = JSON.parse(JSON.stringify(normal_fish_1_1_output));
    
    normal_fish_1_1_output.forEach( fishResultData => {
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

async function testFishBombWin() {
    const funcName = `${SERVICE}${arguments.callee.name}`;

    const normal_fish_1_1 = {"ver":"1","cat":"fish","sId":"ktf_1999","iId":"1999","svId":"6100","act":"Bet","uId":"user1","dn":"Ktek U.1042","uTp":"user","gKd":"3","dId":"db46d90f-a2e9-43be-b9db-60693b78dc6f","tiUtc":1624249334241,"psId":"96050ccb-9d23-4c90-9fd6-16ecd709feb4","lTp":"Normal","conts":[{"fId":2215,"fKd":8,"fcate":"normal-fish","drgRou":"","mplier":1,"payout":10,"bId":130,"bAmt":100000,"wAmt":1000000,"status":"WIN","frTy":2,"tiUtc":1624249304276,"cWallet":10015473064,"cJPAmt":20000000},{"fId":2276,"fKd":43,"fcate":"special-fish","drgRou":"","mplier":1,"payout":600,"bId":130,"bAmt":100000,"wAmt":0,"status":"WIN","frTy":2,"tiUtc":1624249334240,"cWallet":10017373064,"cJPAmt":20000000}]};
    const normal_fish_1_1_raw_message = {message : normal_fish_1_1};
    const normal_fish_1_1_expected = require('./expected_logs/fish-bomb-win.json');
    const normal_fish_1_1_output = await FishResultV1.buildV1(normal_fish_1_1, normal_fish_1_1_raw_message);
    const normal_fish_1_1_output_cloned = JSON.parse(JSON.stringify(normal_fish_1_1_output));
    
    normal_fish_1_1_output.forEach( fishResultData => {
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

async function testFishBombSkillEffect() {
    const funcName = `${SERVICE}${arguments.callee.name}`;

    const normal_fish_1_1 = {"ver":1,"cat":"fish","sId":"ktf_1999","iId":"1999","svId":"6100","act":"Bet","uId":"user1","dn":"USER 1","uTp":"user","gKd":"3","dId":"d9bf92f7-d36f-4019-899e-5f5c55c354d7","tiUtc":1627541396244,"psId":"18db5a0f-488c-43a8-b341-1f91cc1e9e11","lTp":"Bomb","cont":{"bAmt":10000,"mulRe":300,"wAmt":1490000,"frTy":2,"bId":90,"skId":5,"fKd":43,"dt":[{"wAmt":20000,"payout":2,"fKd":0,"status":"WIN"},{"wAmt":20000,"payout":2,"fKd":0,"status":"WIN"},{"wAmt":20000,"payout":2,"fKd":0,"status":"WIN"},{"wAmt":20000,"payout":2,"fKd":0,"status":"WIN"},{"wAmt":20000,"payout":2,"fKd":0,"status":"WIN"},{"wAmt":20000,"payout":2,"fKd":0,"status":"WIN"},{"wAmt":20000,"payout":2,"fKd":0,"status":"WIN"},{"wAmt":20000,"payout":2,"fKd":0,"status":"WIN"},{"wAmt":20000,"payout":2,"fKd":0,"status":"WIN"},{"wAmt":20000,"payout":2,"fKd":0,"status":"WIN"},{"wAmt":20000,"payout":2,"fKd":0,"status":"WIN"},{"wAmt":20000,"payout":2,"fKd":0,"status":"WIN"},{"wAmt":20000,"payout":2,"fKd":0,"status":"WIN"},{"wAmt":30000,"payout":3,"fKd":1,"status":"WIN"},{"wAmt":30000,"payout":3,"fKd":1,"status":"WIN"},{"wAmt":30000,"payout":3,"fKd":1,"status":"WIN"},{"wAmt":30000,"payout":3,"fKd":1,"status":"WIN"},{"wAmt":30000,"payout":3,"fKd":1,"status":"WIN"},{"wAmt":30000,"payout":3,"fKd":1,"status":"WIN"},{"wAmt":30000,"payout":3,"fKd":1,"status":"WIN"},{"wAmt":30000,"payout":3,"fKd":1,"status":"WIN"},{"wAmt":30000,"payout":3,"fKd":1,"status":"WIN"},{"wAmt":40000,"payout":4,"fKd":2,"status":"WIN"},{"wAmt":40000,"payout":4,"fKd":2,"status":"WIN"},{"wAmt":40000,"payout":4,"fKd":2,"status":"WIN"},{"wAmt":40000,"payout":4,"fKd":2,"status":"WIN"},{"wAmt":40000,"payout":4,"fKd":2,"status":"WIN"},{"wAmt":40000,"payout":4,"fKd":2,"status":"WIN"},{"wAmt":40000,"payout":4,"fKd":2,"status":"WIN"},{"wAmt":40000,"payout":4,"fKd":2,"status":"WIN"},{"wAmt":60000,"payout":6,"fKd":4,"status":"WIN"},{"wAmt":60000,"payout":6,"fKd":4,"status":"WIN"},{"wAmt":60000,"payout":6,"fKd":4,"status":"WIN"},{"wAmt":60000,"payout":6,"fKd":4,"status":"WIN"},{"wAmt":60000,"payout":6,"fKd":4,"status":"WIN"},{"wAmt":60000,"payout":6,"fKd":4,"status":"WIN"},{"wAmt":80000,"payout":8,"fKd":6,"status":"WIN"},{"wAmt":80000,"payout":8,"fKd":6,"status":"WIN"},{"wAmt":80000,"payout":8,"fKd":6,"status":"WIN"},{"wAmt":0,"payout":30,"fKd":14,"status":"LOSE"},{"wAmt":0,"payout":30,"fKd":14,"status":"LOSE"},{"wAmt":0,"payout":30,"fKd":14,"status":"LOSE"},{"wAmt":0,"payout":30,"fKd":14,"status":"LOSE"},{"wAmt":0,"payout":160,"fKd":20,"status":"LOSE"},{"wAmt":0,"payout":180,"fKd":22,"status":"LOSE"},{"wAmt":0,"payout":180,"fKd":22,"status":"LOSE"},{"wAmt":0,"payout":180,"fKd":20,"status":"LOSE"},{"wAmt":0,"payout":200,"fKd":30,"status":"LOSE"},{"wAmt":0,"payout":200,"fKd":20,"status":"LOSE"},{"wAmt":0,"payout":220,"fKd":23,"status":"LOSE"},{"wAmt":0,"payout":220,"fKd":23,"status":"LOSE"},{"wAmt":40000,"payout":4,"fKd":2,"status":"WIN"}],"status":"WIN","tiUtc":1627541396243,"cWallet":147670600,"cJPAmt":22345447}};
    const normal_fish_1_1_raw_message = {message : normal_fish_1_1};
    const normal_fish_1_1_expected = require('./expected_logs/fish-bomb-skill-effect.json');
    const normal_fish_1_1_output = await FishResultV1.buildV1(normal_fish_1_1, normal_fish_1_1_raw_message);
    const normal_fish_1_1_output_cloned = JSON.parse(JSON.stringify(normal_fish_1_1_output));
    
    normal_fish_1_1_output.forEach( fishResultData => {
        compareRawMessage(fishResultData, normal_fish_1_1_raw_message);
        // testModelFish(fishResultData, SERVICE, funcName); // xxxx
    })

    const differences = diff(normal_fish_1_1_output_cloned, normal_fish_1_1_expected);

    if (differences) {
        console.log(JSON.stringify(normal_fish_1_1_output_cloned));
        runTestFail(SERVICE,funcName,differences);
    }

    runTestSuccess(SERVICE,funcName)
}


//MINIBOSS

// - items normal : shield/trident/armor/head...
async function testMiniBoss_Win_Items() {
    const funcName = `${SERVICE}${arguments.callee.name}`;

    const normal_fish_1_1 = {"ver":"1","cat":"fish","sId":"ktf_1999","iId":"1999","svId":"5100","act":"Bet","uId":"user1","dn":"Ktek U.1084","uTp":"user","gKd":"1","dId":"968304ab-7cab-4ddd-abc5-f57eeb6267d3","tiUtc":1624413616386,"psId":"dbbde865-4a5c-46bd-a44f-35c9d03c8bd8","lTp":"Normal","conts":[{"fId":784,"fKd":33,"fcate":"mini-boss","drgRou":"","mplier":1,"payout":150,"bId":50,"bAmt":1000,"wAmt":0,"status":"WIN","frTy":2,"tiUtc":1624413613353,"cWallet":264873520,"cJPAmt":0,"items":[{"type":1,"id":"ARMOR","imul":2,"iskill":false,"amount":2000,"unitAmount":2000,"count":1,"refItem":"bullet"}]},{"fId":784,"fKd":33,"fcate":"mini-boss","drgRou":"","mplier":1,"payout":150,"bId":50,"bAmt":1000,"wAmt":0,"status":"WIN","frTy":2,"tiUtc":1624413613516,"cWallet":264876520,"cJPAmt":0,"items":[{"type":1,"id":"ARMOR","imul":4,"iskill":false,"amount":4000,"unitAmount":4000,"count":1,"refItem":"bullet"}]},{"fId":784,"fKd":33,"fcate":"mini-boss","drgRou":"","mplier":1,"payout":150,"bId":50,"bAmt":1000,"wAmt":0,"status":"WIN","frTy":2,"tiUtc":1624413613684,"cWallet":264881520,"cJPAmt":0,"items":[{"type":1,"id":"ARMOR","imul":6,"iskill":false,"amount":6000,"unitAmount":6000,"count":1,"refItem":"bullet"}]},{"fId":784,"fKd":33,"fcate":"mini-boss","drgRou":"","mplier":1,"payout":150,"bId":50,"bAmt":1000,"wAmt":0,"status":"WIN","frTy":2,"tiUtc":1624413613837,"cWallet":264882520,"cJPAmt":0,"items":[{"type":1,"id":"ARMOR","imul":2,"iskill":false,"amount":2000,"unitAmount":2000,"count":1,"refItem":"bullet"}]},{"fId":784,"fKd":33,"fcate":"mini-boss","drgRou":"","mplier":1,"payout":150,"bId":50,"bAmt":1000,"wAmt":0,"status":"WIN","frTy":2,"tiUtc":1624413613983,"cWallet":264885520,"cJPAmt":0,"items":[{"type":1,"id":"ARMOR","imul":4,"iskill":false,"amount":4000,"unitAmount":4000,"count":1,"refItem":"bullet"}]},{"fId":784,"fKd":33,"fcate":"mini-boss","drgRou":"","mplier":1,"payout":150,"bId":50,"bAmt":1000,"wAmt":0,"status":"WIN","frTy":2,"tiUtc":1624413614150,"cWallet":264886520,"cJPAmt":0,"items":[{"type":1,"id":"ARMOR","imul":2,"iskill":false,"amount":2000,"unitAmount":2000,"count":1,"refItem":"bullet"}]},{"fId":784,"fKd":33,"fcate":"mini-boss","drgRou":"","mplier":1,"payout":150,"bId":50,"bAmt":1000,"wAmt":0,"status":"WIN","frTy":2,"tiUtc":1624413614317,"cWallet":264889520,"cJPAmt":0,"items":[{"type":1,"id":"ARMOR","imul":4,"iskill":false,"amount":4000,"unitAmount":4000,"count":1,"refItem":"bullet"}]},{"fId":784,"fKd":33,"fcate":"mini-boss","drgRou":"","mplier":1,"payout":150,"bId":50,"bAmt":1000,"wAmt":0,"status":"WIN","frTy":2,"tiUtc":1624413614467,"cWallet":265008520,"cJPAmt":0,"items":[{"type":5,"id":"SHIELD","imul":120,"iskill":false,"amount":120000,"unitAmount":120000,"count":1,"refItem":"bullet"}]},{"fId":784,"fKd":33,"fcate":"mini-boss","drgRou":"","mplier":1,"payout":150,"bId":50,"bAmt":1000,"wAmt":0,"status":"WIN","frTy":2,"tiUtc":1624413614636,"cWallet":265009520,"cJPAmt":0,"items":[{"type":1,"id":"ARMOR","imul":2,"iskill":false,"amount":2000,"unitAmount":2000,"count":1,"refItem":"bullet"}]},{"fId":784,"fKd":33,"fcate":"mini-boss","drgRou":"","mplier":1,"payout":150,"bId":50,"bAmt":1000,"wAmt":0,"status":"WIN","frTy":2,"tiUtc":1624413614771,"cWallet":265011520,"cJPAmt":0,"items":[{"type":1,"id":"ARMOR","imul":3,"iskill":false,"amount":3000,"unitAmount":3000,"count":1,"refItem":"bullet"}]},{"fId":784,"fKd":33,"fcate":"mini-boss","drgRou":"","mplier":1,"payout":150,"bId":50,"bAmt":1000,"wAmt":0,"status":"WIN","frTy":2,"tiUtc":1624413614954,"cWallet":265100520,"cJPAmt":0,"items":[{"type":4,"id":"TRIDENT","imul":90,"iskill":false,"amount":90000,"unitAmount":90000,"count":1,"refItem":"bullet"}]},{"fId":784,"fKd":33,"fcate":"mini-boss","drgRou":"","mplier":1,"payout":150,"bId":50,"bAmt":1000,"wAmt":0,"status":"WIN","frTy":2,"tiUtc":1624413615099,"cWallet":265101520,"cJPAmt":0,"items":[{"type":1,"id":"ARMOR","imul":2,"iskill":false,"amount":2000,"unitAmount":2000,"count":1,"refItem":"bullet"}]},{"fId":784,"fKd":33,"fcate":"mini-boss","drgRou":"","mplier":1,"payout":150,"bId":50,"bAmt":1000,"wAmt":0,"status":"WIN","frTy":2,"tiUtc":1624413615266,"cWallet":265103520,"cJPAmt":0,"items":[{"type":1,"id":"ARMOR","imul":3,"iskill":false,"amount":3000,"unitAmount":3000,"count":1,"refItem":"bullet"}]},{"fId":784,"fKd":33,"fcate":"mini-boss","drgRou":"","mplier":1,"payout":150,"bId":50,"bAmt":1000,"wAmt":0,"status":"WIN","frTy":2,"tiUtc":1624413615454,"cWallet":265104520,"cJPAmt":0,"items":[{"type":1,"id":"ARMOR","imul":2,"iskill":false,"amount":2000,"unitAmount":2000,"count":1,"refItem":"bullet"}]},{"fId":784,"fKd":33,"fcate":"mini-boss","drgRou":"","mplier":1,"payout":150,"bId":50,"bAmt":1000,"wAmt":0,"status":"WIN","frTy":2,"tiUtc":1624413615588,"cWallet":265113520,"cJPAmt":0,"items":[{"type":1,"id":"ARMOR","imul":10,"iskill":false,"amount":10000,"unitAmount":10000,"count":1,"refItem":"bullet"}]},{"fId":784,"fKd":33,"fcate":"mini-boss","drgRou":"","mplier":1,"payout":150,"bId":50,"bAmt":1000,"wAmt":0,"status":"WIN","frTy":2,"tiUtc":1624413615752,"cWallet":265116520,"cJPAmt":0,"items":[{"type":1,"id":"ARMOR","imul":4,"iskill":false,"amount":4000,"unitAmount":4000,"count":1,"refItem":"bullet"}]},{"fId":784,"fKd":33,"fcate":"mini-boss","drgRou":"","mplier":1,"payout":150,"bId":50,"bAmt":1000,"wAmt":0,"status":"WIN","frTy":2,"tiUtc":1624413615918,"cWallet":265117520,"cJPAmt":0,"items":[{"type":1,"id":"ARMOR","imul":2,"iskill":false,"amount":2000,"unitAmount":2000,"count":1,"refItem":"bullet"}]},{"fId":784,"fKd":33,"fcate":"mini-boss","drgRou":"","mplier":1,"payout":150,"bId":50,"bAmt":1000,"wAmt":0,"status":"WIN","frTy":2,"tiUtc":1624413616082,"cWallet":265176520,"cJPAmt":0,"items":[{"type":2,"id":"HAND","imul":60,"iskill":false,"amount":60000,"unitAmount":60000,"count":1,"refItem":"bullet"}]},{"fId":784,"fKd":33,"fcate":"mini-boss","drgRou":"","mplier":1,"payout":150,"bId":50,"bAmt":1000,"wAmt":0,"status":"WIN","frTy":2,"tiUtc":1624413616234,"cWallet":265177520,"cJPAmt":0,"items":[{"type":1,"id":"ARMOR","imul":2,"iskill":false,"amount":2000,"unitAmount":2000,"count":1,"refItem":"bullet"}]},{"fId":784,"fKd":33,"fcate":"mini-boss","drgRou":"","mplier":1,"payout":150,"bId":50,"bAmt":1000,"wAmt":0,"status":"WIN","frTy":2,"tiUtc":1624413616385,"cWallet":265178520,"cJPAmt":0,"items":[{"type":1,"id":"ARMOR","imul":2,"iskill":false,"amount":2000,"unitAmount":2000,"count":1,"refItem":"bullet"}]}]};
    const normal_fish_1_1_raw_message = {message : normal_fish_1_1};
    const normal_fish_1_1_expected = require('./expected_logs/miniboss-win-items.json');
    const normal_fish_1_1_output = await FishResultV1.buildV1(normal_fish_1_1, normal_fish_1_1_raw_message);
    const normal_fish_1_1_output_cloned = JSON.parse(JSON.stringify(normal_fish_1_1_output));
    
    normal_fish_1_1_output.forEach( fishResultData => {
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

// items gem with bonus and bonus fish
async function testMiniBoss_Win_WithGem() {
    const funcName = `${SERVICE}${arguments.callee.name}`;

    const normal_fish_1_1 = {"ver":"1","cat":"fish","sId":"ktf_1999","iId":"1999","svId":"5100","act":"Bet","uId":"user1","dn":"Ktek U.1084","uTp":"user","gKd":"1","dId":"968304ab-7cab-4ddd-abc5-f57eeb6267d3","tiUtc":1624413688028,"psId":"dbbde865-4a5c-46bd-a44f-35c9d03c8bd8","lTp":"Normal","conts":[{"fId":784,"fKd":33,"fcate":"mini-boss","drgRou":"","mplier":1,"payout":150,"bId":50,"bAmt":1000,"wAmt":0,"status":"WIN","frTy":2,"tiUtc":1624413616551,"cWallet":265179520,"cJPAmt":0,"items":[{"type":1,"id":"ARMOR","imul":2,"iskill":false,"amount":2000,"unitAmount":2000,"count":1,"refItem":"bullet"}]},{"fId":784,"fKd":33,"fcate":"mini-boss","drgRou":"","mplier":1,"payout":150,"bId":50,"bAmt":1000,"wAmt":0,"status":"WIN","frTy":2,"tiUtc":1624413616717,"cWallet":265180520,"cJPAmt":0,"items":[{"type":1,"id":"ARMOR","imul":2,"iskill":false,"amount":2000,"unitAmount":2000,"count":1,"refItem":"bullet"}]},{"fId":784,"fKd":33,"fcate":"mini-boss","drgRou":"","mplier":1,"payout":150,"bId":50,"bAmt":1000,"wAmt":0,"status":"WIN","frTy":2,"tiUtc":1624413616883,"cWallet":265185520,"cJPAmt":0,"items":[{"type":1,"id":"ARMOR","imul":6,"iskill":false,"amount":6000,"unitAmount":6000,"count":1,"refItem":"bullet"}]},{"fId":784,"fKd":33,"fcate":"mini-boss","drgRou":"","mplier":1,"payout":150,"bId":50,"bAmt":1000,"wAmt":0,"status":"WIN","frTy":2,"tiUtc":1624413617053,"cWallet":265186520,"cJPAmt":0,"items":[{"type":1,"id":"ARMOR","imul":2,"iskill":false,"amount":2000,"unitAmount":2000,"count":1,"refItem":"bullet"}]},{"fId":784,"fKd":33,"fcate":"mini-boss","drgRou":"","mplier":1,"payout":150,"bId":50,"bAmt":1000,"wAmt":0,"status":"WIN","frTy":2,"tiUtc":1624413617202,"cWallet":265187520,"cJPAmt":0,"items":[{"type":1,"id":"ARMOR","imul":2,"iskill":false,"amount":2000,"unitAmount":2000,"count":1,"refItem":"bullet"}]},{"fId":784,"fKd":33,"fcate":"mini-boss","drgRou":"","mplier":1,"payout":150,"bId":50,"bAmt":1000,"wAmt":0,"status":"WIN","frTy":2,"tiUtc":1624413617355,"cWallet":265188520,"cJPAmt":0,"items":[{"type":1,"id":"ARMOR","imul":2,"iskill":false,"amount":2000,"unitAmount":2000,"count":1,"refItem":"bullet"}]},{"fId":784,"fKd":33,"fcate":"mini-boss","drgRou":"","mplier":1,"payout":150,"bId":50,"bAmt":1000,"wAmt":0,"status":"WIN","frTy":2,"tiUtc":1624413617519,"cWallet":265189520,"cJPAmt":0,"items":[{"type":1,"id":"ARMOR","imul":2,"iskill":false,"amount":2000,"unitAmount":2000,"count":1,"refItem":"bullet"}]},{"fId":784,"fKd":33,"fcate":"mini-boss","drgRou":"","mplier":1,"payout":150,"bId":50,"bAmt":1000,"wAmt":0,"status":"WIN","frTy":2,"tiUtc":1624413617684,"cWallet":265191520,"cJPAmt":0,"items":[{"type":1,"id":"ARMOR","imul":3,"iskill":false,"amount":3000,"unitAmount":3000,"count":1,"refItem":"bullet"}]},{"fId":784,"fKd":33,"fcate":"mini-boss","drgRou":"","mplier":1,"payout":150,"bId":50,"bAmt":1000,"wAmt":0,"status":"WIN","frTy":2,"tiUtc":1624413617850,"cWallet":265193520,"cJPAmt":0,"items":[{"type":1,"id":"ARMOR","imul":3,"iskill":false,"amount":3000,"unitAmount":3000,"count":1,"refItem":"bullet"}]},{"fId":784,"fKd":33,"fcate":"mini-boss","drgRou":"","mplier":1,"payout":150,"bId":50,"bAmt":1000,"wAmt":0,"status":"WIN","frTy":2,"tiUtc":1624413618015,"cWallet":265195520,"cJPAmt":0,"items":[{"type":1,"id":"ARMOR","imul":3,"iskill":false,"amount":3000,"unitAmount":3000,"count":1,"refItem":"bullet"}]},{"fId":784,"fKd":33,"fcate":"mini-boss","drgRou":"","mplier":1,"payout":150,"bId":50,"bAmt":1000,"wAmt":0,"status":"WIN","frTy":2,"tiUtc":1624413618182,"cWallet":265198520,"cJPAmt":0,"items":[{"type":1,"id":"ARMOR","imul":4,"iskill":false,"amount":4000,"unitAmount":4000,"count":1,"refItem":"bullet"}]},{"fId":784,"fKd":33,"fcate":"mini-boss","drgRou":"","mplier":1,"payout":150,"bId":50,"bAmt":1000,"wAmt":0,"status":"WIN","frTy":2,"tiUtc":1624413618332,"cWallet":265199520,"cJPAmt":0,"items":[{"type":1,"id":"ARMOR","imul":2,"iskill":false,"amount":2000,"unitAmount":2000,"count":1,"refItem":"bullet"}]},{"fId":784,"fKd":33,"fcate":"mini-boss","drgRou":"","mplier":1,"payout":150,"bId":50,"bAmt":1000,"wAmt":0,"status":"WIN","frTy":2,"tiUtc":1624413618499,"cWallet":265200520,"cJPAmt":0,"items":[{"type":1,"id":"ARMOR","imul":2,"iskill":false,"amount":2000,"unitAmount":2000,"count":1,"refItem":"bullet"}]},{"fId":784,"fKd":33,"fcate":"mini-boss","drgRou":"","mplier":1,"payout":150,"bId":50,"bAmt":1000,"wAmt":0,"status":"WIN","frTy":2,"tiUtc":1624413618667,"cWallet":265201520,"cJPAmt":0,"items":[{"type":1,"id":"ARMOR","imul":2,"iskill":false,"amount":2000,"unitAmount":2000,"count":1,"refItem":"bullet"}]},{"fId":784,"fKd":33,"fcate":"mini-boss","drgRou":"","mplier":1,"payout":150,"bId":50,"bAmt":1000,"wAmt":0,"status":"WIN","frTy":2,"tiUtc":1624413618832,"cWallet":265203520,"cJPAmt":0,"items":[{"type":1,"id":"ARMOR","imul":3,"iskill":false,"amount":3000,"unitAmount":3000,"count":1,"refItem":"bullet"}]},{"fId":784,"fKd":33,"fcate":"mini-boss","drgRou":"","mplier":1,"payout":150,"bId":50,"bAmt":1000,"wAmt":0,"status":"WIN","frTy":2,"tiUtc":1624413618999,"cWallet":265212520,"cJPAmt":0,"items":[{"type":1,"id":"ARMOR","imul":10,"iskill":false,"amount":10000,"unitAmount":10000,"count":1,"refItem":"bullet"}]},{"fId":784,"fKd":33,"fcate":"mini-boss","drgRou":"","mplier":1,"payout":150,"bId":50,"bAmt":1000,"wAmt":0,"status":"WIN","frTy":2,"tiUtc":1624413619166,"cWallet":265631520,"cJPAmt":0,"items":[{"type":6,"id":"GEM","imul":150,"iskill":true,"amount":150000,"unitAmount":150000,"count":1,"refItem":"bullet"},{"id":"HEAD-BONUS","type":3,"mul":30,"amount":30000,"unitAmount":30000,"refItem":"GEM","count":1},{"id":"FISH-BONUS","type":37,"mul":40,"amount":40000,"refItem":"GEM","unitAmount":40000,"count":1},{"id":"FISH-BONUS","type":35,"mul":20,"amount":20000,"refItem":"GEM","unitAmount":20000,"count":1},{"id":"FISH-BONUS","type":35,"mul":20,"amount":20000,"refItem":"GEM","unitAmount":20000,"count":1},{"id":"FISH-BONUS","type":35,"mul":20,"amount":20000,"refItem":"GEM","unitAmount":20000,"count":1},{"id":"FISH-BONUS","type":34,"mul":80,"amount":80000,"refItem":"GEM","unitAmount":80000,"count":1},{"id":"FISH-BONUS","type":36,"mul":5,"amount":5000,"refItem":"GEM","unitAmount":5000,"count":1},{"id":"FISH-BONUS","type":36,"mul":5,"amount":5000,"refItem":"GEM","unitAmount":5000,"count":1},{"id":"FISH-BONUS","type":36,"mul":5,"amount":5000,"refItem":"GEM","unitAmount":5000,"count":1},{"id":"FISH-BONUS","type":36,"mul":5,"amount":5000,"refItem":"GEM","unitAmount":5000,"count":1},{"id":"FISH-BONUS","type":36,"mul":5,"amount":5000,"refItem":"GEM","unitAmount":5000,"count":1},{"id":"FISH-BONUS","type":36,"mul":5,"amount":5000,"refItem":"GEM","unitAmount":5000,"count":1},{"id":"FISH-BONUS","type":36,"mul":5,"amount":5000,"refItem":"GEM","unitAmount":5000,"count":1},{"id":"FISH-BONUS","type":36,"mul":5,"amount":5000,"refItem":"GEM","unitAmount":5000,"count":1},{"id":"FISH-BONUS","type":36,"mul":5,"amount":5000,"refItem":"GEM","unitAmount":5000,"count":1},{"id":"FISH-BONUS","type":36,"mul":5,"amount":5000,"refItem":"GEM","unitAmount":5000,"count":1},{"id":"FISH-BONUS","type":36,"mul":5,"amount":5000,"refItem":"GEM","unitAmount":5000,"count":1},{"id":"FISH-BONUS","type":36,"mul":5,"amount":5000,"refItem":"GEM","unitAmount":5000,"count":1}]},{"fId":740,"fKd":1,"fcate":"normal-fish","drgRou":"","mplier":1,"payout":3,"bId":50,"bAmt":1000,"wAmt":0,"status":"LOSE","frTy":2,"tiUtc":1624413619584,"cWallet":265630520,"cJPAmt":0,"items":[]}]};
    const normal_fish_1_1_raw_message = {message : normal_fish_1_1};
    const normal_fish_1_1_expected = require('./expected_logs/miniboss-win-gem.json')
    const normal_fish_1_1_output = await FishResultV1.buildV1(normal_fish_1_1, normal_fish_1_1_raw_message);
    const normal_fish_1_1_output_cloned = JSON.parse(JSON.stringify(normal_fish_1_1_output));
    
    normal_fish_1_1_output.forEach( fishResultData => {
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


//SANTA NEW EVENT
async function testEventSantaWin() {
    const funcName = `${SERVICE}${arguments.callee.name}`;

    const normal_fish_1_1 = {"ver":1,"cat":"fish","sId":"ktf_1999","iId":"1999","svId":"6500","act":"Bet","uId":"user1","dn":"Ktek U.1084","uTp":"user","gKd":"3","dId":"3ca62e18-be8d-4e92-a62c-d04da5d8e67f","tiUtc":1628854149028,"psId":"e1f011c3-58c4-45e0-b256-6a9ee4cebee4","lTp":"Normal","conts":[{"fId":376,"fKd":23,"fcate":"normal-fish","drgRou":"","mplier":1,"payout":220,"bId":130,"bAmt":100000,"wAmt":0,"status":"LOSE","frTy":2,"tiUtc":1628854146417,"cWallet":159188228,"cJPAmt":20110122,"eventItem":{"id":"santa-event","type":"3","status":"running","fishKind":23,"wonItemId":"3","itemIds":[5,1,3,2],"startTime":"1628561960960","endTime":"1638266962724","totalTime":9705001764,"reward":0,"wAmt":0},"items":[]},{"fId":376,"fKd":23,"fcate":"normal-fish","drgRou":"","mplier":1,"payout":220,"bId":130,"bAmt":100000,"wAmt":0,"status":"LOSE","frTy":2,"tiUtc":1628854146572,"cWallet":179088228,"cJPAmt":20110122,"eventItem":{"id":"santa-event","type":"4","status":"running","fishKind":23,"wonItemId":"4","itemIds":[5,1,3,2,4],"startTime":"1628561960960","endTime":"1638266962724","totalTime":9705001764,"reward":20000000,"wAmt":20000000},"items":[]},{"fId":376,"fKd":23,"fcate":"normal-fish","drgRou":"","mplier":1,"payout":220,"bId":130,"bAmt":100000,"wAmt":0,"status":"LOSE","frTy":2,"tiUtc":1628854146729,"cWallet":178988228,"cJPAmt":20110122,"eventItem":{"id":"santa-event","type":"","status":"running","fishKind":23,"wonItemId":"","itemIds":[],"startTime":"1628561960960","endTime":"1638266962724","totalTime":9705001764,"reward":0,"wAmt":0},"items":[]}]};
    const normal_fish_1_1_raw_message = {message : normal_fish_1_1};
    const normal_fish_1_1_expected = require('./expected_logs/event-santa.json');
    const normal_fish_1_1_output = await FishResultV1.buildV1(normal_fish_1_1, normal_fish_1_1_raw_message);
    const normal_fish_1_1_output_cloned = JSON.parse(JSON.stringify(normal_fish_1_1_output));
    
    normal_fish_1_1_output.forEach( fishResultData => {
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

//DRAGON
async function testDragonLose() {
    const funcName = `${SERVICE}${arguments.callee.name}`;

    const normal_fish_1_1 = {"ver":"1","cat":"fish","sId":"ktf_1999","iId":"1999","svId":"6100","act":"Bet","uId":"user1","dn":"Ktek U.1042","uTp":"user","gKd":"3","dId":"db46d90f-a2e9-43be-b9db-60693b78dc6f","tiUtc":1624250620743,"psId":"1ed25e66-149f-45c8-995d-e70d237d1a50","lTp":"Normal","conts":[{"fId":320000,"fKd":32,"fcate":"boss","drgRou":"407c5a07-25af-4492-a590-8c06c33d66eb","mplier":1,"payout":0,"bId":130,"bAmt":100000,"wAmt":0,"status":"LOSE","frTy":2,"tiUtc":1624250620742,"cWallet":10376973064,"cJPAmt":20000000}]};
    const normal_fish_1_1_raw_message = {message : normal_fish_1_1};
    const normal_fish_1_1_expected = require('./expected_logs/boss-dragon-lose.json');
    const normal_fish_1_1_output = await FishResultV1.buildV1(normal_fish_1_1, normal_fish_1_1_raw_message);
    const normal_fish_1_1_output_cloned = JSON.parse(JSON.stringify(normal_fish_1_1_output));
    
    normal_fish_1_1_output.forEach( fishResultData => {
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

async function testDragonWinItems() {
    const funcName = `${SERVICE}${arguments.callee.name}`;

    const normal_fish_1_1 = {"ver":"1","cat":"fish","sId":"ktf_1999","iId":"1999","svId":"6100","act":"Bet","uId":"user1","dn":"Ktek U.1042","uTp":"user","gKd":"3","dId":"96b3e517-fe48-417f-85a3-6d35924f9eae","tiUtc":1624272793714,"psId":"d18857c9-333b-455d-a943-201b7616829e","lTp":"Normal","conts":[{"fId":320000,"fKd":32,"fcate":"boss","drgRou":"fc2519de-7edc-4981-bbc3-47ce23693ccc","mplier":1,"payout":0,"bId":130,"bAmt":100000,"wAmt":0,"status":"LOSE","frTy":2,"tiUtc":1624272790465,"cWallet":10423747664,"cJPAmt":20000000},{"fId":320000,"fKd":32,"fcate":"boss","drgRou":"fc2519de-7edc-4981-bbc3-47ce23693ccc","mplier":1,"payout":0,"bId":130,"bAmt":100000,"wAmt":0,"status":"LOSE","frTy":2,"tiUtc":1624272790636,"cWallet":10423647664,"cJPAmt":20000000,"items":[{"id":"dragon-ball","type":2,"count":1,"refItem":"bullet","unitAmount":0,"amount":0}]},{"fId":320000,"fKd":32,"fcate":"boss","drgRou":"fc2519de-7edc-4981-bbc3-47ce23693ccc","mplier":1,"payout":0,"bId":130,"bAmt":100000,"wAmt":0,"status":"LOSE","frTy":2,"tiUtc":1624272790785,"cWallet":10423547664,"cJPAmt":20000000},{"fId":320000,"fKd":32,"fcate":"boss","drgRou":"fc2519de-7edc-4981-bbc3-47ce23693ccc","mplier":1,"payout":0,"bId":130,"bAmt":100000,"wAmt":0,"status":"LOSE","frTy":2,"tiUtc":1624272790937,"cWallet":10423447664,"cJPAmt":20000000},{"fId":320000,"fKd":32,"fcate":"boss","drgRou":"fc2519de-7edc-4981-bbc3-47ce23693ccc","mplier":1,"payout":0,"bId":130,"bAmt":100000,"wAmt":0,"status":"LOSE","frTy":2,"tiUtc":1624272791102,"cWallet":10423347664,"cJPAmt":20000000},{"fId":320000,"fKd":32,"fcate":"boss","drgRou":"fc2519de-7edc-4981-bbc3-47ce23693ccc","mplier":1,"payout":0,"bId":130,"bAmt":100000,"wAmt":0,"status":"LOSE","frTy":2,"tiUtc":1624272791250,"cWallet":10423247664,"cJPAmt":20000000},{"fId":320000,"fKd":32,"fcate":"boss","drgRou":"fc2519de-7edc-4981-bbc3-47ce23693ccc","mplier":1,"payout":0,"bId":130,"bAmt":100000,"wAmt":0,"status":"LOSE","frTy":2,"tiUtc":1624272791440,"cWallet":10423147664,"cJPAmt":20000000},{"fId":320000,"fKd":32,"fcate":"boss","drgRou":"fc2519de-7edc-4981-bbc3-47ce23693ccc","mplier":1,"payout":0,"bId":130,"bAmt":100000,"wAmt":0,"status":"LOSE","frTy":2,"tiUtc":1624272791581,"cWallet":10423047664,"cJPAmt":20000000},{"fId":320000,"fKd":32,"fcate":"boss","drgRou":"fc2519de-7edc-4981-bbc3-47ce23693ccc","mplier":1,"payout":0,"bId":130,"bAmt":100000,"wAmt":0,"status":"LOSE","frTy":2,"tiUtc":1624272791746,"cWallet":10422947664,"cJPAmt":20000000,"items":[{"id":"dragon-ball","type":3,"count":1,"refItem":"bullet","unitAmount":0,"amount":0}]},{"fId":320000,"fKd":32,"fcate":"boss","drgRou":"fc2519de-7edc-4981-bbc3-47ce23693ccc","mplier":1,"payout":0,"bId":130,"bAmt":100000,"wAmt":0,"status":"LOSE","frTy":2,"tiUtc":1624272791916,"cWallet":10422847664,"cJPAmt":20000000},{"fId":320000,"fKd":32,"fcate":"boss","drgRou":"fc2519de-7edc-4981-bbc3-47ce23693ccc","mplier":1,"payout":0,"bId":130,"bAmt":100000,"wAmt":0,"status":"LOSE","frTy":2,"tiUtc":1624272792082,"cWallet":10422747664,"cJPAmt":20000000},{"fId":320000,"fKd":32,"fcate":"boss","drgRou":"fc2519de-7edc-4981-bbc3-47ce23693ccc","mplier":1,"payout":0,"bId":130,"bAmt":100000,"wAmt":0,"status":"LOSE","frTy":2,"tiUtc":1624272792248,"cWallet":10422647664,"cJPAmt":20000000},{"fId":320000,"fKd":32,"fcate":"boss","drgRou":"fc2519de-7edc-4981-bbc3-47ce23693ccc","mplier":1,"payout":0,"bId":130,"bAmt":100000,"wAmt":0,"status":"LOSE","frTy":2,"tiUtc":1624272792411,"cWallet":10422547664,"cJPAmt":20000000},{"fId":320000,"fKd":32,"fcate":"boss","drgRou":"fc2519de-7edc-4981-bbc3-47ce23693ccc","mplier":1,"payout":0,"bId":130,"bAmt":100000,"wAmt":0,"status":"LOSE","frTy":2,"tiUtc":1624272792593,"cWallet":10422447664,"cJPAmt":20000000},{"fId":320000,"fKd":32,"fcate":"boss","drgRou":"fc2519de-7edc-4981-bbc3-47ce23693ccc","mplier":1,"payout":0,"bId":130,"bAmt":100000,"wAmt":0,"status":"LOSE","frTy":2,"tiUtc":1624272792798,"cWallet":10422347664,"cJPAmt":20000000},{"fId":320000,"fKd":32,"fcate":"boss","drgRou":"fc2519de-7edc-4981-bbc3-47ce23693ccc","mplier":1,"payout":0,"bId":130,"bAmt":100000,"wAmt":0,"status":"LOSE","frTy":2,"tiUtc":1624272792978,"cWallet":10422247664,"cJPAmt":20000000,"items":[{"id":"dragon-ball","type":6,"count":1,"refItem":"bullet","unitAmount":0,"amount":0}]},{"fId":320000,"fKd":32,"fcate":"boss","drgRou":"fc2519de-7edc-4981-bbc3-47ce23693ccc","mplier":1,"payout":0,"bId":130,"bAmt":100000,"wAmt":0,"status":"LOSE","frTy":2,"tiUtc":1624272793148,"cWallet":10422147664,"cJPAmt":20000000},{"fId":320000,"fKd":32,"fcate":"boss","drgRou":"fc2519de-7edc-4981-bbc3-47ce23693ccc","mplier":1,"payout":0,"bId":130,"bAmt":100000,"wAmt":0,"status":"LOSE","frTy":2,"tiUtc":1624272793350,"cWallet":10422047664,"cJPAmt":20000000},{"fId":320000,"fKd":32,"fcate":"boss","drgRou":"fc2519de-7edc-4981-bbc3-47ce23693ccc","mplier":1,"payout":0,"bId":130,"bAmt":100000,"wAmt":0,"status":"LOSE","frTy":2,"tiUtc":1624272793513,"cWallet":10421947664,"cJPAmt":20000000},{"fId":320000,"fKd":32,"fcate":"boss","drgRou":"fc2519de-7edc-4981-bbc3-47ce23693ccc","mplier":1,"payout":0,"bId":130,"bAmt":100000,"wAmt":0,"status":"LOSE","frTy":2,"tiUtc":1624272793713,"cWallet":10421847664,"cJPAmt":20000000}]};
    const normal_fish_1_1_raw_message = {message : normal_fish_1_1};
    const normal_fish_1_1_expected = require('./expected_logs/boss-dragon-win-items.json');
    const normal_fish_1_1_output = await FishResultV1.buildV1(normal_fish_1_1, normal_fish_1_1_raw_message);
    const normal_fish_1_1_output_cloned = JSON.parse(JSON.stringify(normal_fish_1_1_output));
    
    normal_fish_1_1_output.forEach( fishResultData => {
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

async function testDragonWinJackpot() {
    const funcName = `${SERVICE}${arguments.callee.name}`;

    const normal_fish_1_1 = {"ver":"1","cat":"fish","sId":"ktf_1999","iId":"1999","svId":"6100","act":"Bet","uId":"user1","dn":"Ktek U.1042","uTp":"user","gKd":"3","dId":"96b3e517-fe48-417f-85a3-6d35924f9eae","tiUtc":1624272801835,"psId":"d18857c9-333b-455d-a943-201b7616829e","lTp":"DragonBallInfo","cont":{"fKd":32,"drgRou":"fc2519de-7edc-4981-bbc3-47ce23693ccc","ttFire":4400000,"lBuKind":{"130":44},"ballWin":7,"ttWin":20045000,"tiUtc":1624272801834,"wAmt":0,"items":[{"id":"dragon-ball","type":7,"count":1,"refItem":"bullet","unitAmount":0,"amount":0}],"jpInf":[{"jpId":"TPDD1999_JP_GRAND","jpAmt":20045000,"wti":1624272801000,"jpPer":1,"wAmt":20045000,"bId":130}],"status":"WIN"}};
    const normal_fish_1_1_raw_message = {message : normal_fish_1_1};
    const normal_fish_1_1_expected = require('./expected_logs/boss-dragon-win-jackpot.json');
    const normal_fish_1_1_output = await FishResultV1.buildV1(normal_fish_1_1, normal_fish_1_1_raw_message);
    const normal_fish_1_1_output_cloned = JSON.parse(JSON.stringify(normal_fish_1_1_output));
    
    normal_fish_1_1_output.forEach( fishResultData => {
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

async function testWinMoonCake() {
    const funcName = `${SERVICE}${arguments.callee.name}`;

    const normal_fish_1_1 = {"ver":1,"cat":"fish","sId":"ktf_1999","iId":"1999","svId":"5100","act":"Bet","uId":"user1","dn":"USER 1","uTp":"USER","gKd":"3","dId":"803e489c-4546-4968-9580-f5e272bc0461","tiUtc":1626056657649,"psId":"e56e29a0-8bf9-4e3a-800a-77dba7ac3a67","lTp":"Normal","conts":[{"fId":31,"fKd":2,"fcate":"normal-fish","drgRou":"","mplier":1,"payout":4,"bId":50,"bAmt":1000,"wAmt":2000,"status":"WIN","frTy":0,"tiUtc":1626056653684,"cWallet":1638467000,"cJPAmt":20000000,"items":[{"id":"moon-cake-item","name":null,"refItem":null,"bulletMultiple":null,"type":1,"unitAmount":0,"amount":0,"count":3,"unitPoint":0,"totalPoint":0},{"id":"moon-cake","name":null,"refItem":null,"bulletMultiple":null,"type":8,"unitAmount":100,"amount":100,"count":1,"unitPoint":10,"totalPoint":10},{"id":"moon-cake-item-point","name":null,"refItem":null,"bulletMultiple":null,"type":1,"unitAmount":0,"amount":0,"count":2,"unitPoint":1,"totalPoint":2},{"id":"moon-cake-item-point","name":null,"refItem":null,"bulletMultiple":null,"type":1,"unitAmount":0,"amount":0,"count":2,"unitPoint":1,"totalPoint":2}],"meta":{"moonCake":{"listCItems":[],"cnumCake":149,"cpoint":9065}}},{"fId":50,"fKd":11,"fcate":"normal-fish","drgRou":"","mplier":1,"payout":18,"bId":50,"bAmt":1000,"wAmt":0,"status":"LOSE","frTy":1,"tiUtc":1626056653966,"cWallet":1638466000,"cJPAmt":20000000,"infoEvent":0,"items":[]}]};
    const normal_fish_1_1_raw_message = {message : normal_fish_1_1};
    const normal_fish_1_1_expected = require('./expected_logs/win-moon-cake.json');
    const normal_fish_1_1_output = await FishResultV1.buildV1(normal_fish_1_1, normal_fish_1_1_raw_message);
    const normal_fish_1_1_output_cloned = JSON.parse(JSON.stringify(normal_fish_1_1_output));
    
    normal_fish_1_1_output.forEach( fishResultData => {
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

async function tesMoonCakeLSH() {
    const funcName = `${SERVICE}${arguments.callee.name}`;

    const normal_fish_1_1 = {"rawMsg":{"message":{"ver":1,"cat":"fish","sId":"ktf_1999","iId":"1999","svId":"5100","act":"Bet","uId":"user1","dn":"USER 1","uTp":"USER","gKd":"3","dId":"803e489c-4546-4968-9580-f5e272bc0461","tiUtc":1626056657649,"psId":"e56e29a0-8bf9-4e3a-800a-77dba7ac3a67","lTp":"Normal","conts":[{"fId":31,"fKd":2,"fcate":"normal-fish","drgRou":"","mplier":1,"payout":4,"bId":50,"bAmt":1000,"wAmt":2000,"status":"WIN","frTy":0,"tiUtc":1626056653684,"cWallet":1638467000,"cJPAmt":20000000,"items":[{"id":"moon-cake-item","name":null,"refItem":null,"bulletMultiple":null,"type":1,"unitAmount":0,"amount":0,"count":3,"unitPoint":0,"totalPoint":0},{"id":"moon-cake","name":null,"refItem":null,"bulletMultiple":null,"type":8,"unitAmount":100,"amount":100,"count":1,"unitPoint":10,"totalPoint":10},{"id":"moon-cake-item-point","name":null,"refItem":null,"bulletMultiple":null,"type":1,"unitAmount":0,"amount":0,"count":2,"unitPoint":1,"totalPoint":2},{"id":"moon-cake-item-point","name":null,"refItem":null,"bulletMultiple":null,"type":1,"unitAmount":0,"amount":0,"count":2,"unitPoint":1,"totalPoint":2}],"meta":{"moonCake":{"listCItems":[],"cnumCake":149,"cpoint":9065}}},{"fId":50,"fKd":11,"fcate":"normal-fish","drgRou":"","mplier":1,"payout":18,"bId":50,"bAmt":1000,"wAmt":0,"status":"LOSE","frTy":1,"tiUtc":1626056653966,"cWallet":1638466000,"cJPAmt":20000000,"infoEvent":0,"items":[]}],"cont":[]}},"msg":{"serviceId":"1999","sessionId":"e56e29a0-8bf9-4e3a-800a-77dba7ac3a67","sessionStatus":"win","fishStatus":"win","sessionType":"bullet","timestamp":1626056653684,"totalBullet":1,"userId":"user1","refFishId":2,"winAmount":2100,"betAmount":1000,"winloss":1100,"tableType":"vip","tableId":"803e489c-4546-4968-9580-f5e272bc0461","fireType":0,"metaData":{"moonCake":{"listCItems":[],"cnumCake":149,"cpoint":9065}},"userType":"user","displayName":"USER 1","userBrand":"unknown","betIdsAggs":[{"betId":50,"count":1}],"fishIds":[2],"winFishDetails":[{"fishId":2,"winAmount":2000,"betId":50,"betAmount":1000}],"jpWinAmount":0,"formatVersion":"1-0","userInfo":{"userId":"user1","userType":"user","userBrand":"unknown","displayName":"USER 1"},"betInfo":[{"betId":50,"type":"bullet","unitAmount":1000,"amount":1000,"fishId":2,"fishCount":1}],"winInfo":[{"betId":50,"subTypes":{"subType1":"unknown","subType2":"unknown","subType3":"unknown","subType4":"unknown"},"type":"bullet","count":0,"fishId":2,"fishStatus":"win","unitAmount":2000,"amount":2000,"totalAmount":2100,"totalRewardAmount":100,"itemRewards":[{"id":"moon-cake-item","refItem":"unknown","type":1,"unitAmount":0,"amount":0,"count":3,"pwrAmount":0,"unitPoint":0,"totalPoint":0},{"id":"moon-cake","refItem":"unknown","type":8,"unitAmount":100,"amount":100,"count":1,"pwrAmount":0,"unitPoint":10,"totalPoint":10},{"id":"moon-cake-item-point","refItem":"unknown","type":1,"unitAmount":0,"amount":0,"count":2,"pwrAmount":0,"unitPoint":1,"totalPoint":2},{"id":"moon-cake-item-point","refItem":"unknown","type":1,"unitAmount":0,"amount":0,"count":2,"pwrAmount":0,"unitPoint":1,"totalPoint":2}],"skillRewards":[],"jackpotRewards":[],"eventRewards":[],"fishCount":1}],"isSkipped":false,"gameKind":"3"},"transformVersion":"2.0","_isValid":true};
    const normal_fish_1_1_raw_message = {message : normal_fish_1_1};
    const normal_fish_1_1_expected = require('./expected_logs/history-event-moon-cake.json');
    const normal_fish_1_1_output = await FishEventMoonCakeResultModel.fromFishResult(normal_fish_1_1, normal_fish_1_1_raw_message);
    const normal_fish_1_1_output_cloned = JSON.parse(JSON.stringify(normal_fish_1_1_output));
    
    const differences = diff(normal_fish_1_1_output_cloned, normal_fish_1_1_expected);

    if (differences) {
        console.log(JSON.stringify(normal_fish_1_1_output_cloned));
        runTestFail(SERVICE,funcName,differences);
    }

    runTestSuccess(SERVICE,funcName)
}

async function testTopUserMoonCake() {
    const funcName = `${SERVICE}${arguments.callee.name}`;

    const normal_fish_1_1 = {"ver":"1","cat":"fish","sId":"ktf_1999","iId":"1999","svId":"31100","act":"event","uId":"","dn":"","uTp":"","gKd":0,"dId":0,"tiUtc":1626145873527,"psId":"cc26ef3f-2999-45a0-992f-896ec8a14c9a","lTp":"WinTopUserMoonCake","cont":{"userId":"","nickName":"","listUser":[{"rank":1,"userID":"user1","coin":5500000,"nickName":"USER 1","point":27629,"numCake":47},{"rank":2,"userID":"user2","coin":3300000,"nickName":"USER 2","point":22105,"numCake":58}],"tiUtc":1626145873526}};
    const normal_fish_1_1_raw_message = {message : normal_fish_1_1};
    const normal_fish_1_1_expected = require('./expected_logs/top-user-moon-cake.json');
    const normal_fish_1_1_output = await FishResultV1.buildV1(normal_fish_1_1, normal_fish_1_1_raw_message);
    const normal_fish_1_1_output_cloned = JSON.parse(JSON.stringify(normal_fish_1_1_output));

    const differences = diff(normal_fish_1_1_output_cloned, normal_fish_1_1_expected);

    if (differences) {
        console.log(JSON.stringify(normal_fish_1_1_output_cloned));
        runTestFail(SERVICE,funcName,differences);
    }

    runTestSuccess(SERVICE,funcName)
}

async function testTopUserMoonCakeLSH() {
    const funcName = `${SERVICE}${arguments.callee.name}`;

    const normal_fish_1_1 = {"ver":"1","cat":"fish","sId":"ktf_1999","iId":"1999","svId":"31100","act":"event","uId":"","dn":"","uTp":"","gKd":0,"dId":0,"tiUtc":1626145873527,"psId":"cc26ef3f-2999-45a0-992f-896ec8a14c9a","lTp":"WinTopUserMoonCake","cont":{"userId":"","nickName":"","listUser":[{"rank":1,"userID":"user1","coin":5500000,"nickName":"USER 1","point":27629,"numCake":47},{"rank":2,"userID":"user2","coin":3300000,"nickName":"USER 2","point":22105,"numCake":58}],"tiUtc":1626145873526}};
    const normal_fish_1_1_raw_message = {message : normal_fish_1_1};
    const normal_fish_1_1_expected = require('./expected_logs/history-event-top-user-moon-cake.json');
    const normal_fish_1_1_output = await FishMoonCakeTopUserModel.build(normal_fish_1_1, normal_fish_1_1_raw_message);
    const normal_fish_1_1_output_cloned = JSON.parse(JSON.stringify(normal_fish_1_1_output));

    const differences = diff(normal_fish_1_1_output_cloned, normal_fish_1_1_expected);

    if (differences) {
        console.log(JSON.stringify(normal_fish_1_1_output_cloned));
        runTestFail(SERVICE,funcName,differences);
    }

    runTestSuccess(SERVICE,funcName)
}

async function runTest() {
    console.log('\n===== Begin Unit Test Fish 1999 New =====\n');

	await testNormalFishLose();
	await testNormalFishWin();

	await testFishLaserLose();
	await testFishLaserWin();
	await testFishLaserSKillEffect();

	await testFishBombLose();
	await testFishBombWin();
	await testFishBombSkillEffect();
	//await testFishLaserReset();

	await testMiniBoss_Win_Items();
	await testMiniBoss_Win_WithGem();

	await testEventSantaWin();

	await testDragonLose();
	await testDragonWinItems();
	await testDragonWinJackpot();

	await testWinMoonCake();
	await tesMoonCakeLSH();

	await testTopUserMoonCake();
	await testTopUserMoonCakeLSH();
}

// runTest();

module.exports = {
    runTest
}