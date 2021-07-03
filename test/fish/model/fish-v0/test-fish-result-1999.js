var diff = require('deep-diff');
const {
    compareRawMessage,
    runTestFail,
    runTestSuccess,
    testModelFish
} = require('../../../common/test-util');

const FishResultV0 = require('../../../../src/services/command/model/fish/fish-result.model');
const userService = require('../../../../src/services/user-service');

userService.setCached({userId: 'user1', userType : 'USER', brandId : 'xxx', displayName : 'USER 1'});
const SERVICE = '1999';

async function testNormalFishWin() {
    const funcName = `${SERVICE}${arguments.callee.name}`;
    const fish_log = {"logType":"GameResult","requestType":"Command","category":"fish","service":"ktf_1999","internal":"1999","action":"Bet","logInfo":{"result":{"playSessionId":"4914272a-51dd-4900-8211-74d23fe25e11","betAmt":1000,"betId":50,"dragonRound":"","payout":8,"multiplier":1,"fcate":"normal-fish","skillBetAmt":0,"gameServerID":"6110","gameServerKind":"3","desk":"8dde8663-f268-485c-be50-ed86d2193ee8","winAmount":8000,"bullet":1000,"earn":8000,"fishKind":6,"fishID":23747,"bulletID":0,"ticketId":0,"bulletID2":"18c716af-5b2f-4b37-bd88-df45041508b1","ticketId2":"18c716af-5b2f-4b37-bd88-df45041508b1","currentWallet":27620111842,"description":"Bet result - win","status":"WIN","isAuto":true},"userId":"user1"},"playSessionId":"4914272a-51dd-4900-8211-74d23fe25e11","userId":"user1","userType":"USER","timeUTC":1610617055200};
    const fish_log_raw_message = {message : fish_log};
    const fish_log_expected = 
    {
        "rawMsg": fish_log_raw_message,
        "msg": {"serviceId":"1999","sessionId":"4914272a-51dd-4900-8211-74d23fe25e11","sessionStatus":"win","fishStatus":"win","sessionType":"bullet","timestamp":1610617055200,"userId":"user1","totalBullet":1,"refFishId":6,"winAmount":8000,"betAmount":1000,"winloss":7000,"tableType":"vip","tableId":"8dde8663-f268-485c-be50-ed86d2193ee8","fireType":0,"metaData":{},"userType":"user","displayName":"USER 1","userBrand":"xxx","betIdsAggs":[{"betId":"50","count":1}],"fishIds":[6],"winFishDetails":[{"fishId":6,"winAmount":8000,"betId":50,"betAmount":1000}],"jpWinAmount":0,"godzillaInfo":null,"gameKind":"3","jpWinIds":[],"dragonRound":"","totalDragonBall":null,"isFinishedDragon":false,"eventSanta":null,"eventNewYearInfo":{"gold":[],"lixi":[],"lixiCount":0},"isAuto":true,"isSkipped":false,"formatVersion":"0-0","userInfo":{"userId":"user1","userType":"user","userBrand":"xxx","displayName":"USER 1"},"betInfo":[{"betId":50,"type":"bullet","unitAmount":1000,"amount":1000,"fishId":6,"fishCount":1}],"winInfo":[{"betId":50,"type":"bullet","fishId":6,"fishStatus":"win","unitAmount":8000,"amount":8000,"totalAmount":8000,"fishCount":1,"itemRewards":[],"totalRewardAmount":0}]},
        "transformVersion":"1.0",
        "_isValid":true
    }
    
    const fish_log_output = await FishResultV0.build(fish_log, fish_log_raw_message);
    const fish_log_output_cloned = JSON.parse(JSON.stringify(fish_log_output));
    
    compareRawMessage(fish_log_output, fish_log_raw_message);

    const differences = diff(fish_log_output_cloned, fish_log_expected);

    if (differences) {
        console.log(JSON.stringify(fish_log_output.msg));
        runTestFail(SERVICE,funcName,differences);
    }

    testModelFish(fish_log_output, SERVICE, funcName);

    runTestSuccess(SERVICE,funcName);
}

async function testNormalFishLose() {
    const funcName = `${SERVICE}${arguments.callee.name}`;
    const fish_log = {"logType":"GameResult","requestType":"Command","category":"fish","service":"ktf_1999","internal":"1999","action":"Bet","logInfo":{"result":{"playSessionId":"4914272a-51dd-4900-8211-74d23fe25e11","betAmt":1000,"betId":50,"dragonRound":"","payout":7,"multiplier":1,"fcate":"normal-fish","skillBetAmt":0,"gameServerID":"6110","gameServerKind":"3","desk":"8dde8663-f268-485c-be50-ed86d2193ee8","winAmount":0,"bullet":1000,"earn":0,"fishKind":5,"fishID":23763,"bulletID":0,"ticketId":0,"bulletID2":"59a0acfc-ec4f-4919-91a5-9bea7883d971","ticketId2":"59a0acfc-ec4f-4919-91a5-9bea7883d971","currentWallet":27620110842,"description":"Bet result - lose","status":"LOSE","isAuto":true},"userId":"user1"},"playSessionId":"4914272a-51dd-4900-8211-74d23fe25e11","userId":"user1","userType":"USER","timeUTC":1610617055264};
    const fish_log_raw_message = {message : fish_log};
    const fish_log_expected = 
    {
        "rawMsg": fish_log_raw_message,
        "msg": {"serviceId":"1999","sessionId":"4914272a-51dd-4900-8211-74d23fe25e11","sessionStatus":"lose","fishStatus":"lose","sessionType":"bullet","timestamp":1610617055264,"userId":"user1","totalBullet":1,"refFishId":5,"winAmount":0,"betAmount":1000,"winloss":-1000,"tableType":"vip","tableId":"8dde8663-f268-485c-be50-ed86d2193ee8","fireType":0,"metaData":{},"userType":"user","displayName":"USER 1","userBrand":"xxx","betIdsAggs":[{"betId":"50","count":1}],"fishIds":[5],"winFishDetails":[],"jpWinAmount":0,"godzillaInfo":null,"gameKind":"3","jpWinIds":[],"dragonRound":"","totalDragonBall":null,"isFinishedDragon":false,"eventSanta":null,"eventNewYearInfo":{"gold":[],"lixi":[],"lixiCount":0},"isAuto":true,"isSkipped":false,"formatVersion":"0-0","userInfo":{"userId":"user1","userType":"user","userBrand":"xxx","displayName":"USER 1"},"betInfo":[{"betId":50,"type":"bullet","unitAmount":1000,"amount":1000,"fishId":5,"fishCount":1}],"winInfo":[]},
        "transformVersion":"1.0",
        "_isValid":true
    }
    
    const fish_log_output = await FishResultV0.build(fish_log, fish_log_raw_message);
    const fish_log_output_cloned = JSON.parse(JSON.stringify(fish_log_output));
    
    compareRawMessage(fish_log_output, fish_log_raw_message);

    const differences = diff(fish_log_output_cloned, fish_log_expected);

    if (differences) {
        console.log(JSON.stringify(fish_log_output.msg));
        runTestFail(SERVICE,funcName,differences);
    }

    testModelFish(fish_log_output, SERVICE, funcName);

    runTestSuccess(SERVICE,funcName);
}

async function testNormalFish_Lazer_27_lose() {
    const funcName = `${SERVICE}${arguments.callee.name}`;
    const fish_log = {"logType":"GameResult","requestType":"Command","category":"fish","service":"ktf_1999","internal":"1999","action":"Bet","logInfo":{"result":{"playSessionId":"cab365a8-64b0-4cf7-9cb4-ce32f8ac2c0f","betAmt":100000,"betId":130,"dragonRound":"","payout":350,"multiplier":1,"fcate":"special-fish","skillBetAmt":0,"gameServerID":"6100","gameServerKind":"3","desk":"bf93b07c-cff8-444e-b643-34a90420e4ff","winAmount":0,"bullet":100000,"earn":0,"fishKind":27,"fishID":156448,"bulletID":0,"ticketId":0,"bulletID2":"fcd0c275-de2d-4197-9746-e95c7873e64f","ticketId2":"fcd0c275-de2d-4197-9746-e95c7873e64f","currentWallet":2234643081,"description":"Bet result - lose","status":"LOSE","isAuto":false,"fireType":2,"cWallet":2234643081,"cJPAmt":20000000,"eventEuro21Info":{"goldReward":0,"itemId":"","listCurrentItem":""}},"userId":"user1"},"playSessionId":"cab365a8-64b0-4cf7-9cb4-ce32f8ac2c0f","userId":"user1","userType":"USER","timeUTC":1622522403204};
    const fish_log_raw_message = {message : fish_log};
    const fish_log_expected = 
    {
        "rawMsg": fish_log_raw_message,
        "msg": {"serviceId":"1999","sessionId":"cab365a8-64b0-4cf7-9cb4-ce32f8ac2c0f","sessionStatus":"lose","fishStatus":"lose","sessionType":"bullet","timestamp":1622522403204,"userId":"user1","totalBullet":1,"refFishId":27,"winAmount":0,"betAmount":100000,"winloss":-100000,"tableType":"vip","tableId":"bf93b07c-cff8-444e-b643-34a90420e4ff","fireType":2,"metaData":{"euro21":{"type":"","amount":0,"betAmount":100000,"betId":130,"currentItems":""}},"userType":"user","displayName":"USER 1","userBrand":"xxx","betIdsAggs":[{"betId":"130","count":1}],"fishIds":[27],"winFishDetails":[],"jpWinAmount":0,"godzillaInfo":null,"gameKind":"3","jpWinIds":[],"dragonRound":"","totalDragonBall":null,"isFinishedDragon":false,"eventSanta":null,"eventNewYearInfo":{"gold":[],"lixi":[],"lixiCount":0},"isAuto":false,"isSkipped":false,"formatVersion":"0-0","userInfo":{"userId":"user1","userType":"user","userBrand":"xxx","displayName":"USER 1"},"betInfo":[{"betId":130,"type":"bullet","unitAmount":100000,"amount":100000,"fishId":27,"fishCount":1}],"winInfo":[]},
        "transformVersion":"1.0",
        "_isValid":true
    }
    
    const fish_log_output = await FishResultV0.build(fish_log, fish_log_raw_message);
    const fish_log_output_cloned = JSON.parse(JSON.stringify(fish_log_output));
    
    compareRawMessage(fish_log_output, fish_log_raw_message);

    const differences = diff(fish_log_output_cloned, fish_log_expected);

    if (differences) {
        console.log(JSON.stringify(fish_log_output.msg));
        runTestFail(SERVICE,funcName,differences);
    }

    testModelFish(fish_log_output, SERVICE, funcName);

    runTestSuccess(SERVICE,funcName);
}

async function testNormalFish_Lazer_27_Win() {
    const funcName = `${SERVICE}${arguments.callee.name}`;
    const fish_log = {"logType":"GameResult","requestType":"Command","category":"fish","service":"ktf_1999","internal":"1999","action":"Bet","logInfo":{"result":{"playSessionId":"cab365a8-64b0-4cf7-9cb4-ce32f8ac2c0f","betAmt":100000,"betId":130,"dragonRound":"","payout":350,"multiplier":1,"fcate":"special-fish","skillBetAmt":0,"gameServerID":"6100","gameServerKind":"3","desk":"bf93b07c-cff8-444e-b643-34a90420e4ff","winAmount":0,"bullet":100000,"earn":0,"fishKind":27,"fishID":156448,"bulletID":0,"ticketId":0,"bulletID2":"87307117-e2b8-4048-a686-f5e5de55c19d","ticketId2":"87307117-e2b8-4048-a686-f5e5de55c19d","currentWallet":2234543081,"description":"Bet result - win","status":"WIN","isAuto":false,"fireType":2,"cWallet":2234543081,"cJPAmt":20000000,"eventEuro21Info":{"goldReward":0,"itemId":"","listCurrentItem":""}},"userId":"user1"},"playSessionId":"cab365a8-64b0-4cf7-9cb4-ce32f8ac2c0f","userId":"user1","userType":"USER","timeUTC":1622522411517};
    const fish_log_raw_message = {message : fish_log};
    const fish_log_expected = 
    {
        "rawMsg": fish_log_raw_message,
        "msg": {"serviceId":"1999","sessionId":"cab365a8-64b0-4cf7-9cb4-ce32f8ac2c0f","sessionStatus":"lose","fishStatus":"win","sessionType":"bullet","timestamp":1622522411517,"userId":"user1","totalBullet":1,"refFishId":27,"winAmount":0,"betAmount":100000,"winloss":-100000,"tableType":"vip","tableId":"bf93b07c-cff8-444e-b643-34a90420e4ff","fireType":2,"metaData":{"euro21":{"type":"","amount":0,"betAmount":100000,"betId":130,"currentItems":""}},"userType":"user","displayName":"USER 1","userBrand":"xxx","betIdsAggs":[{"betId":"130","count":1}],"fishIds":[27],"winFishDetails":[{"fishId":27,"winAmount":0,"betId":130,"betAmount":100000}],"jpWinAmount":0,"godzillaInfo":null,"gameKind":"3","jpWinIds":[],"dragonRound":"","totalDragonBall":null,"isFinishedDragon":false,"eventSanta":null,"eventNewYearInfo":{"gold":[],"lixi":[],"lixiCount":0},"isAuto":false,"isSkipped":false,"formatVersion":"0-0","userInfo":{"userId":"user1","userType":"user","userBrand":"xxx","displayName":"USER 1"},"betInfo":[{"betId":130,"type":"bullet","unitAmount":100000,"amount":100000,"fishId":27,"fishCount":1}],"winInfo":[]},
        "transformVersion":"1.0",
        "_isValid":true
    }
    
    const fish_log_output = await FishResultV0.build(fish_log, fish_log_raw_message);
    const fish_log_output_cloned = JSON.parse(JSON.stringify(fish_log_output));
    
    compareRawMessage(fish_log_output, fish_log_raw_message);

    const differences = diff(fish_log_output_cloned, fish_log_expected);

    if (differences) {
        console.log(JSON.stringify(fish_log_output.msg));
        runTestFail(SERVICE,funcName,differences);
    }

    testModelFish(fish_log_output, SERVICE, funcName);
    
    runTestSuccess(SERVICE,funcName);
}

async function testNormalFish_Bomb_43_lose() {
    const funcName = `${SERVICE}${arguments.callee.name}`;
    const fish_log = {"logType":"GameResult","requestType":"Command","category":"fish","service":"ktf_1999","internal":"1999","action":"Bet","logInfo":{"result":{"playSessionId":"83ce1a6b-888c-4f9d-a93a-b4217f9ec5c9","betAmt":10000,"betId":90,"dragonRound":"","payout":600,"multiplier":1,"fcate":"special-fish","skillBetAmt":0,"gameServerID":"6100","gameServerKind":"3","desk":"bf93b07c-cff8-444e-b643-34a90420e4ff","winAmount":0,"bullet":10000,"earn":0,"fishKind":43,"fishID":157451,"bulletID":0,"ticketId":0,"bulletID2":"7d796b01-e1d3-417a-9687-26cb6ab1280c","ticketId2":"7d796b01-e1d3-417a-9687-26cb6ab1280c","currentWallet":2260293081,"description":"Bet result - lose","status":"LOSE","isAuto":false,"fireType":0,"cWallet":2260293081,"cJPAmt":20000000,"eventEuro21Info":{"goldReward":0,"itemId":"","listCurrentItem":""}},"userId":"user1"},"playSessionId":"83ce1a6b-888c-4f9d-a93a-b4217f9ec5c9","userId":"user1","userType":"USER","timeUTC":1622523214733};
    const fish_log_raw_message = {message : fish_log};
    const fish_log_expected = 
    {
        "rawMsg": fish_log_raw_message,
        "msg": {"serviceId":"1999","sessionId":"83ce1a6b-888c-4f9d-a93a-b4217f9ec5c9","sessionStatus":"lose","fishStatus":"lose","sessionType":"bullet","timestamp":1622523214733,"userId":"user1","totalBullet":1,"refFishId":43,"winAmount":0,"betAmount":10000,"winloss":-10000,"tableType":"vip","tableId":"bf93b07c-cff8-444e-b643-34a90420e4ff","fireType":0,"metaData":{"euro21":{"type":"","amount":0,"betAmount":10000,"betId":90,"currentItems":""}},"userType":"user","displayName":"USER 1","userBrand":"xxx","betIdsAggs":[{"betId":"90","count":1}],"fishIds":[43],"winFishDetails":[],"jpWinAmount":0,"godzillaInfo":null,"gameKind":"3","jpWinIds":[],"dragonRound":"","totalDragonBall":null,"isFinishedDragon":false,"eventSanta":null,"eventNewYearInfo":{"gold":[],"lixi":[],"lixiCount":0},"isAuto":false,"isSkipped":false,"formatVersion":"0-0","userInfo":{"userId":"user1","userType":"user","userBrand":"xxx","displayName":"USER 1"},"betInfo":[{"betId":90,"type":"bullet","unitAmount":10000,"amount":10000,"fishId":43,"fishCount":1}],"winInfo":[]},
        "transformVersion":"1.0",
        "_isValid":true
    }
    
    const fish_log_output = await FishResultV0.build(fish_log, fish_log_raw_message);
    const fish_log_output_cloned = JSON.parse(JSON.stringify(fish_log_output));
    
    compareRawMessage(fish_log_output, fish_log_raw_message);

    const differences = diff(fish_log_output_cloned, fish_log_expected);

    if (differences) {
        console.log(JSON.stringify(fish_log_output.msg));
        runTestFail(SERVICE,funcName,differences);
    }

    testModelFish(fish_log_output, SERVICE, funcName);

    runTestSuccess(SERVICE,funcName);
}

//
async function testNormalFish_Bomb_43_Win() {
    const funcName = `${SERVICE}${arguments.callee.name}`;
    const fish_log = {"logType":"GameResult","requestType":"Command","category":"fish","service":"ktf_1999","internal":"1999","action":"Bet","logInfo":{"result":{"playSessionId":"83ce1a6b-888c-4f9d-a93a-b4217f9ec5c9","betAmt":10000,"betId":90,"dragonRound":"","payout":600,"multiplier":1,"fcate":"special-fish","skillBetAmt":0,"gameServerID":"6100","gameServerKind":"3","desk":"bf93b07c-cff8-444e-b643-34a90420e4ff","winAmount":0,"bullet":10000,"earn":0,"fishKind":43,"fishID":157451,"bulletID":0,"ticketId":0,"bulletID2":"f1698937-b358-481c-a7bb-96702e3dd4c0","ticketId2":"f1698937-b358-481c-a7bb-96702e3dd4c0","currentWallet":2260283081,"description":"Bet result - win","status":"WIN","isAuto":false,"fireType":0,"cWallet":2260283081,"cJPAmt":20000000,"eventEuro21Info":{"goldReward":0,"itemId":"","listCurrentItem":""}},"userId":"user1"},"playSessionId":"83ce1a6b-888c-4f9d-a93a-b4217f9ec5c9","userId":"user1","userType":"USER","timeUTC":1622523224125};
    const fish_log_raw_message = {message : fish_log};
    const fish_log_expected = 
    {
        "rawMsg": fish_log_raw_message,
        "msg": {"serviceId":"1999","sessionId":"83ce1a6b-888c-4f9d-a93a-b4217f9ec5c9","sessionStatus":"lose","fishStatus":"win","sessionType":"bullet","timestamp":1622523224125,"userId":"user1","totalBullet":1,"refFishId":43,"winAmount":0,"betAmount":10000,"winloss":-10000,"tableType":"vip","tableId":"bf93b07c-cff8-444e-b643-34a90420e4ff","fireType":0,"metaData":{"euro21":{"type":"","amount":0,"betAmount":10000,"betId":90,"currentItems":""}},"userType":"user","displayName":"USER 1","userBrand":"xxx","betIdsAggs":[{"betId":"90","count":1}],"fishIds":[43],"winFishDetails":[{"fishId":43,"winAmount":0,"betId":90,"betAmount":10000}],"jpWinAmount":0,"godzillaInfo":null,"gameKind":"3","jpWinIds":[],"dragonRound":"","totalDragonBall":null,"isFinishedDragon":false,"eventSanta":null,"eventNewYearInfo":{"gold":[],"lixi":[],"lixiCount":0},"isAuto":false,"isSkipped":false,"formatVersion":"0-0","userInfo":{"userId":"user1","userType":"user","userBrand":"xxx","displayName":"USER 1"},"betInfo":[{"betId":90,"type":"bullet","unitAmount":10000,"amount":10000,"fishId":43,"fishCount":1}],"winInfo":[]},
        "transformVersion":"1.0",
        "_isValid":true
    }
    
    const fish_log_output = await FishResultV0.build(fish_log, fish_log_raw_message);
    const fish_log_output_cloned = JSON.parse(JSON.stringify(fish_log_output));
    
    compareRawMessage(fish_log_output, fish_log_raw_message);

    const differences = diff(fish_log_output_cloned, fish_log_expected);

    if (differences) {
        console.log(JSON.stringify(fish_log_output.msg));
        runTestFail(SERVICE,funcName,differences);
    }

    testModelFish(fish_log_output, SERVICE, funcName);

    runTestSuccess(SERVICE,funcName);
}

async function testNormalFish_Skill_Lazer() {
    const funcName = `${SERVICE}${arguments.callee.name}`;
    const fish_log = {"logType":"GameResult","requestType":"SkillResult","category":"fish","service":"ktf_1999","internal":"1999","action":"Bet","logInfo":{"result":{"betAmount":0,"skillBetId":90,"skillBetAmount":10000,"skillEffect":"Lazer","fishKind":27,"fishes":[{"winAmount":20000,"payout":2,"fishId":157407,"fishKind":0,"status":"win","randNumber":67766759,"ratioWin":100000000},{"winAmount":30000,"payout":3,"fishId":157404,"fishKind":1,"status":"win","randNumber":80514916,"ratioWin":100000000},{"winAmount":30000,"payout":3,"fishId":157403,"fishKind":1,"status":"win","randNumber":90764281,"ratioWin":100000000},{"winAmount":40000,"payout":4,"fishId":157411,"fishKind":2,"status":"win","randNumber":92348944,"ratioWin":100000000},{"winAmount":40000,"payout":4,"fishId":157410,"fishKind":2,"status":"win","randNumber":84806276,"ratioWin":100000000},{"winAmount":80000,"payout":8,"fishId":157372,"fishKind":6,"status":"win","randNumber":54081917,"ratioWin":100000000},{"winAmount":100000,"payout":10,"fishId":157376,"fishKind":8,"status":"win","randNumber":10323823,"ratioWin":100000000},{"winAmount":180000,"payout":18,"fishId":157384,"fishKind":11,"status":"win","randNumber":96248004,"ratioWin":100000000},{"winAmount":0,"payout":30,"fishId":157388,"fishKind":14,"status":"lose","randNumber":91537196,"ratioWin":23725490},{"winAmount":0,"payout":30,"fishId":157387,"fishKind":14,"status":"lose","randNumber":70544973,"ratioWin":23725490},{"winAmount":0,"payout":80,"fishId":157396,"fishKind":20,"status":"lose","randNumber":88863476,"ratioWin":23725490},{"winAmount":0,"payout":180,"fishId":157391,"fishKind":22,"status":"lose","randNumber":32163418,"ratioWin":23725490},{"winAmount":0,"payout":180,"fishId":157390,"fishKind":22,"status":"lose","randNumber":50602252,"ratioWin":23725490},{"winAmount":2200000,"payout":220,"fishId":157393,"fishKind":23,"status":"win","randNumber":6919738,"ratioWin":23725490},{"winAmount":0,"payout":300,"fishId":157332,"fishKind":30,"status":"lose","randNumber":54147554,"ratioWin":23725490}],"gameServerKind":"3","desk":"bf93b07c-cff8-444e-b643-34a90420e4ff","winAmount":2720000,"bulletID2":"64cd24d7-751f-426a-b1fa-6eb0c35c68e3","ticketId2":"64cd24d7-751f-426a-b1fa-6eb0c35c68e3","status":"win","isAuto":false,"eventEuro21Info":{"goldReward":0,"itemId":"","listCurrentItem":""}}},"playSessionId":"83ce1a6b-888c-4f9d-a93a-b4217f9ec5c9","userId":"user1","userType":"USER","timeUTC":1622523173589};
    const fish_log_raw_message = {message : fish_log};
    const fish_log_expected = 
    {
        "rawMsg": fish_log_raw_message,
        "msg": {"serviceId":"1999","sessionId":"83ce1a6b-888c-4f9d-a93a-b4217f9ec5c9","sessionStatus":"win","fishStatus":"win","sessionType":"lazer","timestamp":1622523173589,"userId":"user1","totalBullet":0,"refFishId":27,"winAmount":2720000,"betAmount":0,"winloss":2720000,"tableType":"vip","tableId":"bf93b07c-cff8-444e-b643-34a90420e4ff","fireType":0,"metaData":{},"userType":"user","displayName":"USER 1","userBrand":"xxx","betIdsAggs":null,"fishIds":[0,1,1,2,2,6,8,11,14,14,20,22,22,23,30],"winFishDetails":[{"fishId":0,"winAmount":20000,"betId":"lazer","betAmount":0},{"fishId":1,"winAmount":30000,"betId":"lazer","betAmount":0},{"fishId":1,"winAmount":30000,"betId":"lazer","betAmount":0},{"fishId":2,"winAmount":40000,"betId":"lazer","betAmount":0},{"fishId":2,"winAmount":40000,"betId":"lazer","betAmount":0},{"fishId":6,"winAmount":80000,"betId":"lazer","betAmount":0},{"fishId":8,"winAmount":100000,"betId":"lazer","betAmount":0},{"fishId":11,"winAmount":180000,"betId":"lazer","betAmount":0},{"fishId":23,"winAmount":2200000,"betId":"lazer","betAmount":0}],"jpWinAmount":0,"godzillaInfo":null,"gameKind":"3","jpWinIds":[],"totalDragonBall":null,"isFinishedDragon":false,"eventSanta":null,"eventNewYearInfo":{"gold":[],"lixi":[],"lixiCount":0},"isAuto":false,"isSkipped":false,"formatVersion":"0-0","userInfo":{"userId":"user1","userType":"user","userBrand":"xxx","displayName":"USER 1"},"betInfo":[{"betId":90,"type":"lazer","unitAmount":10000,"amount":0,"fishId":"0","fishCount":1},{"betId":90,"type":"lazer","unitAmount":10000,"amount":0,"fishId":"1","fishCount":2},{"betId":90,"type":"lazer","unitAmount":10000,"amount":0,"fishId":"2","fishCount":2},{"betId":90,"type":"lazer","unitAmount":10000,"amount":0,"fishId":"6","fishCount":1},{"betId":90,"type":"lazer","unitAmount":10000,"amount":0,"fishId":"8","fishCount":1},{"betId":90,"type":"lazer","unitAmount":10000,"amount":0,"fishId":"11","fishCount":1},{"betId":90,"type":"lazer","unitAmount":10000,"amount":0,"fishId":"14","fishCount":2},{"betId":90,"type":"lazer","unitAmount":10000,"amount":0,"fishId":"20","fishCount":1},{"betId":90,"type":"lazer","unitAmount":10000,"amount":0,"fishId":"22","fishCount":2},{"betId":90,"type":"lazer","unitAmount":10000,"amount":0,"fishId":"23","fishCount":1},{"betId":90,"type":"lazer","unitAmount":10000,"amount":0,"fishId":"30","fishCount":1}],"winInfo":[{"betId":90,"type":"lazer","fishId":"0","fishStatus":"win","unitAmount":20000,"amount":20000,"totalAmount":20000,"count":1,"fishCount":1},{"betId":90,"type":"lazer","fishId":"1","fishStatus":"win","unitAmount":30000,"amount":60000,"totalAmount":60000,"count":1,"fishCount":2},{"betId":90,"type":"lazer","fishId":"2","fishStatus":"win","unitAmount":40000,"amount":80000,"totalAmount":80000,"count":1,"fishCount":2},{"betId":90,"type":"lazer","fishId":"6","fishStatus":"win","unitAmount":80000,"amount":80000,"totalAmount":80000,"count":1,"fishCount":1},{"betId":90,"type":"lazer","fishId":"8","fishStatus":"win","unitAmount":100000,"amount":100000,"totalAmount":100000,"count":1,"fishCount":1},{"betId":90,"type":"lazer","fishId":"11","fishStatus":"win","unitAmount":180000,"amount":180000,"totalAmount":180000,"count":1,"fishCount":1},{"betId":90,"type":"lazer","fishId":"20","fishStatus":"win","unitAmount":0,"amount":0,"totalAmount":0,"count":1,"fishCount":1},{"betId":90,"type":"lazer","fishId":"22","fishStatus":"win","unitAmount":0,"amount":0,"totalAmount":0,"count":1,"fishCount":2},{"betId":90,"type":"lazer","fishId":"23","fishStatus":"win","unitAmount":2200000,"amount":2200000,"totalAmount":2200000,"count":1,"fishCount":1}]},
        "transformVersion":"1.0",
        "_isValid":true
    }
    
    const fish_log_output = await FishResultV0.build(fish_log, fish_log_raw_message);
    const fish_log_output_cloned = JSON.parse(JSON.stringify(fish_log_output));
    
    compareRawMessage(fish_log_output, fish_log_raw_message);

    const differences = diff(fish_log_output_cloned, fish_log_expected);

    if (differences) {
        console.log(JSON.stringify(fish_log_output.msg));
        runTestFail(SERVICE,funcName,differences);
    }

    testModelFish(fish_log_output, SERVICE, funcName);

    runTestSuccess(SERVICE,funcName);
}

async function testNormalFish_Skill_Lazer() {
    const funcName = `${SERVICE}${arguments.callee.name}`;
    const fish_log = {"logType":"GameResult","requestType":"SkillResult","category":"fish","service":"ktf_1999","internal":"1999","action":"Bet","logInfo":{"result":{"betAmount":0,"skillBetId":90,"skillBetAmount":10000,"skillEffect":"Lazer","fishKind":27,"fishes":[{"winAmount":20000,"payout":2,"fishId":157407,"fishKind":0,"status":"win","randNumber":67766759,"ratioWin":100000000},{"winAmount":30000,"payout":3,"fishId":157404,"fishKind":1,"status":"win","randNumber":80514916,"ratioWin":100000000},{"winAmount":30000,"payout":3,"fishId":157403,"fishKind":1,"status":"win","randNumber":90764281,"ratioWin":100000000},{"winAmount":40000,"payout":4,"fishId":157411,"fishKind":2,"status":"win","randNumber":92348944,"ratioWin":100000000},{"winAmount":40000,"payout":4,"fishId":157410,"fishKind":2,"status":"win","randNumber":84806276,"ratioWin":100000000},{"winAmount":80000,"payout":8,"fishId":157372,"fishKind":6,"status":"win","randNumber":54081917,"ratioWin":100000000},{"winAmount":100000,"payout":10,"fishId":157376,"fishKind":8,"status":"win","randNumber":10323823,"ratioWin":100000000},{"winAmount":180000,"payout":18,"fishId":157384,"fishKind":11,"status":"win","randNumber":96248004,"ratioWin":100000000},{"winAmount":0,"payout":30,"fishId":157388,"fishKind":14,"status":"lose","randNumber":91537196,"ratioWin":23725490},{"winAmount":0,"payout":30,"fishId":157387,"fishKind":14,"status":"lose","randNumber":70544973,"ratioWin":23725490},{"winAmount":0,"payout":80,"fishId":157396,"fishKind":20,"status":"lose","randNumber":88863476,"ratioWin":23725490},{"winAmount":0,"payout":180,"fishId":157391,"fishKind":22,"status":"lose","randNumber":32163418,"ratioWin":23725490},{"winAmount":0,"payout":180,"fishId":157390,"fishKind":22,"status":"lose","randNumber":50602252,"ratioWin":23725490},{"winAmount":2200000,"payout":220,"fishId":157393,"fishKind":23,"status":"win","randNumber":6919738,"ratioWin":23725490},{"winAmount":0,"payout":300,"fishId":157332,"fishKind":30,"status":"lose","randNumber":54147554,"ratioWin":23725490}],"gameServerKind":"3","desk":"bf93b07c-cff8-444e-b643-34a90420e4ff","winAmount":2720000,"bulletID2":"64cd24d7-751f-426a-b1fa-6eb0c35c68e3","ticketId2":"64cd24d7-751f-426a-b1fa-6eb0c35c68e3","status":"win","isAuto":false,"eventEuro21Info":{"goldReward":0,"itemId":"","listCurrentItem":""}}},"playSessionId":"83ce1a6b-888c-4f9d-a93a-b4217f9ec5c9","userId":"user1","userType":"USER","timeUTC":1622523173589};
    const fish_log_raw_message = {message : fish_log};
    const fish_log_expected = 
    {
        "rawMsg": fish_log_raw_message,
        "msg": {"serviceId":"1999","sessionId":"83ce1a6b-888c-4f9d-a93a-b4217f9ec5c9","sessionStatus":"win","fishStatus":"win","sessionType":"lazer","timestamp":1622523173589,"userId":"user1","totalBullet":0,"refFishId":27,"winAmount":2720000,"betAmount":0,"winloss":2720000,"tableType":"vip","tableId":"bf93b07c-cff8-444e-b643-34a90420e4ff","fireType":0,"metaData":{},"userType":"user","displayName":"USER 1","userBrand":"xxx","betIdsAggs":null,"fishIds":[0,1,1,2,2,6,8,11,14,14,20,22,22,23,30],"winFishDetails":[{"fishId":0,"winAmount":20000,"betId":"lazer","betAmount":0},{"fishId":1,"winAmount":30000,"betId":"lazer","betAmount":0},{"fishId":1,"winAmount":30000,"betId":"lazer","betAmount":0},{"fishId":2,"winAmount":40000,"betId":"lazer","betAmount":0},{"fishId":2,"winAmount":40000,"betId":"lazer","betAmount":0},{"fishId":6,"winAmount":80000,"betId":"lazer","betAmount":0},{"fishId":8,"winAmount":100000,"betId":"lazer","betAmount":0},{"fishId":11,"winAmount":180000,"betId":"lazer","betAmount":0},{"fishId":23,"winAmount":2200000,"betId":"lazer","betAmount":0}],"jpWinAmount":0,"godzillaInfo":null,"gameKind":"3","jpWinIds":[],"totalDragonBall":null,"isFinishedDragon":false,"eventSanta":null,"eventNewYearInfo":{"gold":[],"lixi":[],"lixiCount":0},"isAuto":false,"isSkipped":false,"formatVersion":"0-0","userInfo":{"userId":"user1","userType":"user","userBrand":"xxx","displayName":"USER 1"},"betInfo":[{"betId":90,"type":"lazer","unitAmount":10000,"amount":0,"fishId":"0","fishCount":1},{"betId":90,"type":"lazer","unitAmount":10000,"amount":0,"fishId":"1","fishCount":2},{"betId":90,"type":"lazer","unitAmount":10000,"amount":0,"fishId":"2","fishCount":2},{"betId":90,"type":"lazer","unitAmount":10000,"amount":0,"fishId":"6","fishCount":1},{"betId":90,"type":"lazer","unitAmount":10000,"amount":0,"fishId":"8","fishCount":1},{"betId":90,"type":"lazer","unitAmount":10000,"amount":0,"fishId":"11","fishCount":1},{"betId":90,"type":"lazer","unitAmount":10000,"amount":0,"fishId":"14","fishCount":2},{"betId":90,"type":"lazer","unitAmount":10000,"amount":0,"fishId":"20","fishCount":1},{"betId":90,"type":"lazer","unitAmount":10000,"amount":0,"fishId":"22","fishCount":2},{"betId":90,"type":"lazer","unitAmount":10000,"amount":0,"fishId":"23","fishCount":1},{"betId":90,"type":"lazer","unitAmount":10000,"amount":0,"fishId":"30","fishCount":1}],"winInfo":[{"betId":90,"type":"lazer","fishId":"0","fishStatus":"win","unitAmount":20000,"amount":20000,"totalAmount":20000,"count":1,"fishCount":1},{"betId":90,"type":"lazer","fishId":"1","fishStatus":"win","unitAmount":30000,"amount":60000,"totalAmount":60000,"count":1,"fishCount":2},{"betId":90,"type":"lazer","fishId":"2","fishStatus":"win","unitAmount":40000,"amount":80000,"totalAmount":80000,"count":1,"fishCount":2},{"betId":90,"type":"lazer","fishId":"6","fishStatus":"win","unitAmount":80000,"amount":80000,"totalAmount":80000,"count":1,"fishCount":1},{"betId":90,"type":"lazer","fishId":"8","fishStatus":"win","unitAmount":100000,"amount":100000,"totalAmount":100000,"count":1,"fishCount":1},{"betId":90,"type":"lazer","fishId":"11","fishStatus":"win","unitAmount":180000,"amount":180000,"totalAmount":180000,"count":1,"fishCount":1},{"betId":90,"type":"lazer","fishId":"23","fishStatus":"win","unitAmount":2200000,"amount":2200000,"totalAmount":2200000,"count":1,"fishCount":1}]},
        "transformVersion":"1.0",
        "_isValid":true
    }
    
    const fish_log_output = await FishResultV0.build(fish_log, fish_log_raw_message);
    const fish_log_output_cloned = JSON.parse(JSON.stringify(fish_log_output));
    
    compareRawMessage(fish_log_output, fish_log_raw_message);

    const differences = diff(fish_log_output_cloned, fish_log_expected);

    if (differences) {
        console.log(JSON.stringify(fish_log_output.msg));
        runTestFail(SERVICE,funcName,differences);
    }

    testModelFish(fish_log_output, SERVICE, funcName);

    runTestSuccess('testNormalFish_Skill_Lazer()')
}

async function testNormalFish_Skill_Boom() {
    const funcName = `${SERVICE}${arguments.callee.name}`;
    const fish_log = {"logType":"GameResult","requestType":"SkillResult","category":"fish","service":"ktf_1999","internal":"1999","action":"Bet","logInfo":{"result":{"betAmount":0,"skillBetId":90,"skillBetAmount":10000,"skillEffect":"Boom (Ngu loi)","fishes":[{"winAmount":20000,"payout":2,"fishId":157463,"fishKind":0,"status":"win","randNumber":75948671,"ratioWin":100000000},{"winAmount":20000,"payout":2,"fishId":157465,"fishKind":0,"status":"win","randNumber":7490658,"ratioWin":100000000},{"winAmount":20000,"payout":2,"fishId":157471,"fishKind":0,"status":"win","randNumber":14242976,"ratioWin":100000000},{"winAmount":20000,"payout":2,"fishId":157476,"fishKind":0,"status":"win","randNumber":99765457,"ratioWin":100000000},{"winAmount":20000,"payout":2,"fishId":157477,"fishKind":0,"status":"win","randNumber":53776460,"ratioWin":100000000},{"winAmount":20000,"payout":2,"fishId":157483,"fishKind":0,"status":"win","randNumber":6062710,"ratioWin":100000000},{"winAmount":20000,"payout":2,"fishId":157484,"fishKind":0,"status":"win","randNumber":84505079,"ratioWin":100000000},{"winAmount":20000,"payout":2,"fishId":157492,"fishKind":0,"status":"win","randNumber":23806654,"ratioWin":100000000},{"winAmount":20000,"payout":2,"fishId":157501,"fishKind":0,"status":"win","randNumber":23369818,"ratioWin":100000000},{"winAmount":20000,"payout":2,"fishId":157509,"fishKind":0,"status":"win","randNumber":33933182,"ratioWin":100000000},{"winAmount":20000,"payout":2,"fishId":157510,"fishKind":0,"status":"win","randNumber":47466974,"ratioWin":100000000},{"winAmount":20000,"payout":2,"fishId":157511,"fishKind":0,"status":"win","randNumber":13800913,"ratioWin":100000000},{"winAmount":30000,"payout":3,"fishId":157467,"fishKind":1,"status":"win","randNumber":5769737,"ratioWin":100000000},{"winAmount":30000,"payout":3,"fishId":157473,"fishKind":1,"status":"win","randNumber":62455733,"ratioWin":100000000},{"winAmount":30000,"payout":3,"fishId":157475,"fishKind":1,"status":"win","randNumber":14710915,"ratioWin":100000000},{"winAmount":30000,"payout":3,"fishId":157485,"fishKind":1,"status":"win","randNumber":66851919,"ratioWin":100000000},{"winAmount":30000,"payout":3,"fishId":157486,"fishKind":1,"status":"win","randNumber":10095043,"ratioWin":100000000},{"winAmount":30000,"payout":3,"fishId":157493,"fishKind":1,"status":"win","randNumber":56401359,"ratioWin":100000000},{"winAmount":30000,"payout":3,"fishId":157512,"fishKind":1,"status":"win","randNumber":29139294,"ratioWin":100000000},{"winAmount":40000,"payout":4,"fishId":157478,"fishKind":2,"status":"win","randNumber":75686757,"ratioWin":100000000},{"winAmount":40000,"payout":4,"fishId":157479,"fishKind":2,"status":"win","randNumber":26643641,"ratioWin":100000000},{"winAmount":40000,"payout":4,"fishId":157487,"fishKind":2,"status":"win","randNumber":47530125,"ratioWin":100000000},{"winAmount":40000,"payout":4,"fishId":157488,"fishKind":2,"status":"win","randNumber":54290084,"ratioWin":100000000},{"winAmount":40000,"payout":4,"fishId":157494,"fishKind":2,"status":"win","randNumber":9771338,"ratioWin":100000000},{"winAmount":40000,"payout":4,"fishId":157499,"fishKind":2,"status":"win","randNumber":47733464,"ratioWin":100000000},{"winAmount":40000,"payout":4,"fishId":157502,"fishKind":2,"status":"win","randNumber":29129891,"ratioWin":100000000},{"winAmount":40000,"payout":4,"fishId":157503,"fishKind":2,"status":"win","randNumber":52099589,"ratioWin":100000000},{"winAmount":60000,"payout":6,"fishId":157469,"fishKind":4,"status":"win","randNumber":88127739,"ratioWin":100000000},{"winAmount":60000,"payout":6,"fishId":157489,"fishKind":4,"status":"win","randNumber":93210471,"ratioWin":100000000},{"winAmount":60000,"payout":6,"fishId":157495,"fishKind":4,"status":"win","randNumber":46271758,"ratioWin":100000000},{"winAmount":60000,"payout":6,"fishId":157496,"fishKind":4,"status":"win","randNumber":49558255,"ratioWin":100000000},{"winAmount":60000,"payout":6,"fishId":157504,"fishKind":4,"status":"win","randNumber":7419743,"ratioWin":100000000},{"winAmount":60000,"payout":6,"fishId":157513,"fishKind":4,"status":"win","randNumber":21458500,"ratioWin":100000000},{"winAmount":80000,"payout":8,"fishId":157460,"fishKind":6,"status":"win","randNumber":87885459,"ratioWin":100000000},{"winAmount":80000,"payout":8,"fishId":157461,"fishKind":6,"status":"win","randNumber":44719814,"ratioWin":100000000},{"winAmount":80000,"payout":8,"fishId":157480,"fishKind":6,"status":"win","randNumber":78039966,"ratioWin":100000000},{"winAmount":80000,"payout":8,"fishId":157481,"fishKind":6,"status":"win","randNumber":83545561,"ratioWin":100000000},{"winAmount":0,"payout":30,"fishId":157455,"fishKind":14,"status":"lose","randNumber":68361214,"ratioWin":21562500},{"winAmount":300000,"payout":30,"fishId":157462,"fishKind":14,"status":"win","randNumber":10734602,"ratioWin":21562500},{"winAmount":0,"payout":30,"fishId":157490,"fishKind":14,"status":"lose","randNumber":74895910,"ratioWin":21562500},{"winAmount":300000,"payout":30,"fishId":157491,"fishKind":14,"status":"win","randNumber":20378378,"ratioWin":21562500},{"winAmount":0,"payout":80,"fishId":157456,"fishKind":20,"status":"lose","randNumber":37796151,"ratioWin":21562500},{"winAmount":0,"payout":120,"fishId":157497,"fishKind":20,"status":"lose","randNumber":80702877,"ratioWin":21562500},{"winAmount":0,"payout":180,"fishId":157390,"fishKind":22,"status":"lose","randNumber":74315473,"ratioWin":21562500},{"winAmount":0,"payout":180,"fishId":157498,"fishKind":20,"status":"lose","randNumber":86165232,"ratioWin":21562500},{"winAmount":0,"payout":180,"fishId":157507,"fishKind":22,"status":"lose","randNumber":99259970,"ratioWin":21562500},{"winAmount":0,"payout":220,"fishId":157392,"fishKind":23,"status":"lose","randNumber":42163608,"ratioWin":21562500},{"winAmount":0,"payout":220,"fishId":157441,"fishKind":23,"status":"lose","randNumber":38476746,"ratioWin":21562500},{"winAmount":0,"payout":300,"fishId":157332,"fishKind":30,"status":"lose","randNumber":74991555,"ratioWin":21562500}],"gameServerKind":"3","desk":"bf93b07c-cff8-444e-b643-34a90420e4ff","winAmount":2050000,"bulletID2":"f1698937-b358-481c-a7bb-96702e3dd4c0","ticketId2":"f1698937-b358-481c-a7bb-96702e3dd4c0","status":"win","isAuto":false,"eventEuro21Info":{"goldReward":0,"itemId":"","listCurrentItem":""}}},"playSessionId":"83ce1a6b-888c-4f9d-a93a-b4217f9ec5c9","userId":"user1","userType":"USER","timeUTC":1622523224126};
    const fish_log_raw_message = {message : fish_log};
    const fish_log_expected = 
    {
        "rawMsg": fish_log_raw_message,
        "msg": {"serviceId":"1999","sessionId":"83ce1a6b-888c-4f9d-a93a-b4217f9ec5c9","sessionStatus":"win","fishStatus":"win","sessionType":"boom","timestamp":1622523224126,"userId":"user1","totalBullet":0,"refFishId":43,"winAmount":2050000,"betAmount":0,"winloss":2050000,"tableType":"vip","tableId":"bf93b07c-cff8-444e-b643-34a90420e4ff","fireType":0,"metaData":{},"userType":"user","displayName":"USER 1","userBrand":"xxx","betIdsAggs":null,"fishIds":[0,0,0,0,0,0,0,0,0,0,0,0,1,1,1,1,1,1,1,2,2,2,2,2,2,2,2,4,4,4,4,4,4,6,6,6,6,14,14,14,14,20,20,22,20,22,23,23,30],"winFishDetails":[{"fishId":0,"winAmount":20000,"betId":"boom","betAmount":0},{"fishId":0,"winAmount":20000,"betId":"boom","betAmount":0},{"fishId":0,"winAmount":20000,"betId":"boom","betAmount":0},{"fishId":0,"winAmount":20000,"betId":"boom","betAmount":0},{"fishId":0,"winAmount":20000,"betId":"boom","betAmount":0},{"fishId":0,"winAmount":20000,"betId":"boom","betAmount":0},{"fishId":0,"winAmount":20000,"betId":"boom","betAmount":0},{"fishId":0,"winAmount":20000,"betId":"boom","betAmount":0},{"fishId":0,"winAmount":20000,"betId":"boom","betAmount":0},{"fishId":0,"winAmount":20000,"betId":"boom","betAmount":0},{"fishId":0,"winAmount":20000,"betId":"boom","betAmount":0},{"fishId":0,"winAmount":20000,"betId":"boom","betAmount":0},{"fishId":1,"winAmount":30000,"betId":"boom","betAmount":0},{"fishId":1,"winAmount":30000,"betId":"boom","betAmount":0},{"fishId":1,"winAmount":30000,"betId":"boom","betAmount":0},{"fishId":1,"winAmount":30000,"betId":"boom","betAmount":0},{"fishId":1,"winAmount":30000,"betId":"boom","betAmount":0},{"fishId":1,"winAmount":30000,"betId":"boom","betAmount":0},{"fishId":1,"winAmount":30000,"betId":"boom","betAmount":0},{"fishId":2,"winAmount":40000,"betId":"boom","betAmount":0},{"fishId":2,"winAmount":40000,"betId":"boom","betAmount":0},{"fishId":2,"winAmount":40000,"betId":"boom","betAmount":0},{"fishId":2,"winAmount":40000,"betId":"boom","betAmount":0},{"fishId":2,"winAmount":40000,"betId":"boom","betAmount":0},{"fishId":2,"winAmount":40000,"betId":"boom","betAmount":0},{"fishId":2,"winAmount":40000,"betId":"boom","betAmount":0},{"fishId":2,"winAmount":40000,"betId":"boom","betAmount":0},{"fishId":4,"winAmount":60000,"betId":"boom","betAmount":0},{"fishId":4,"winAmount":60000,"betId":"boom","betAmount":0},{"fishId":4,"winAmount":60000,"betId":"boom","betAmount":0},{"fishId":4,"winAmount":60000,"betId":"boom","betAmount":0},{"fishId":4,"winAmount":60000,"betId":"boom","betAmount":0},{"fishId":4,"winAmount":60000,"betId":"boom","betAmount":0},{"fishId":6,"winAmount":80000,"betId":"boom","betAmount":0},{"fishId":6,"winAmount":80000,"betId":"boom","betAmount":0},{"fishId":6,"winAmount":80000,"betId":"boom","betAmount":0},{"fishId":6,"winAmount":80000,"betId":"boom","betAmount":0},{"fishId":14,"winAmount":300000,"betId":"boom","betAmount":0},{"fishId":14,"winAmount":300000,"betId":"boom","betAmount":0}],"jpWinAmount":0,"godzillaInfo":null,"gameKind":"3","jpWinIds":[],"totalDragonBall":null,"isFinishedDragon":false,"eventSanta":null,"eventNewYearInfo":{"gold":[],"lixi":[],"lixiCount":0},"isAuto":false,"isSkipped":false,"formatVersion":"0-0","userInfo":{"userId":"user1","userType":"user","userBrand":"xxx","displayName":"USER 1"},"betInfo":[{"betId":90,"type":"boom","unitAmount":10000,"amount":0,"fishId":"0","fishCount":12},{"betId":90,"type":"boom","unitAmount":10000,"amount":0,"fishId":"1","fishCount":7},{"betId":90,"type":"boom","unitAmount":10000,"amount":0,"fishId":"2","fishCount":8},{"betId":90,"type":"boom","unitAmount":10000,"amount":0,"fishId":"4","fishCount":6},{"betId":90,"type":"boom","unitAmount":10000,"amount":0,"fishId":"6","fishCount":4},{"betId":90,"type":"boom","unitAmount":10000,"amount":0,"fishId":"14","fishCount":4},{"betId":90,"type":"boom","unitAmount":10000,"amount":0,"fishId":"20","fishCount":3},{"betId":90,"type":"boom","unitAmount":10000,"amount":0,"fishId":"22","fishCount":2},{"betId":90,"type":"boom","unitAmount":10000,"amount":0,"fishId":"23","fishCount":2},{"betId":90,"type":"boom","unitAmount":10000,"amount":0,"fishId":"30","fishCount":1}],"winInfo":[{"betId":90,"type":"boom","fishId":"0","fishStatus":"win","unitAmount":20000,"amount":240000,"totalAmount":240000,"count":1,"fishCount":12},{"betId":90,"type":"boom","fishId":"1","fishStatus":"win","unitAmount":30000,"amount":210000,"totalAmount":210000,"count":1,"fishCount":7},{"betId":90,"type":"boom","fishId":"2","fishStatus":"win","unitAmount":40000,"amount":320000,"totalAmount":320000,"count":1,"fishCount":8},{"betId":90,"type":"boom","fishId":"4","fishStatus":"win","unitAmount":60000,"amount":360000,"totalAmount":360000,"count":1,"fishCount":6},{"betId":90,"type":"boom","fishId":"6","fishStatus":"win","unitAmount":80000,"amount":320000,"totalAmount":320000,"count":1,"fishCount":4},{"betId":90,"type":"boom","fishId":"14","fishStatus":"win","unitAmount":300000,"amount":600000,"totalAmount":600000,"count":1,"fishCount":2}]},
        "transformVersion":"1.0",
        "_isValid":true
    }
    
    const fish_log_output = await FishResultV0.build(fish_log, fish_log_raw_message);
    const fish_log_output_cloned = JSON.parse(JSON.stringify(fish_log_output));
    
    compareRawMessage(fish_log_output, fish_log_raw_message);

    const differences = diff(fish_log_output_cloned, fish_log_expected);

    if (differences) {
        console.log(JSON.stringify(fish_log_output.msg));
        runTestFail(SERVICE,funcName,differences);
    }

    testModelFish(fish_log_output, SERVICE, funcName);

    runTestSuccess(SERVICE,funcName);
}

async function testNormalFish_Dragon_with_ball() {
    const funcName = `${SERVICE}${arguments.callee.name}`;
    const fish_log = {"logType":"GameResult","requestType":"DragonBallInfo","category":"fish","service":"ktf_1999","internal":"1999","action":"Bet","logInfo":{"result":{"listKindBullet":{"90":20},"betBulletIdMap":{"90":["12f1b70d-f502-42de-bb6a-eeb076f7c1e9","b586c0f3-0552-4a78-a3a0-49c789f94c70","be937736-9c9d-4198-aa24-fd15d5599960","69c4172d-f362-4929-baef-38f0aedb533f","caccfa05-57fa-4b06-9246-6e93d43ea147","1203b7bf-1f3e-4471-bfda-6fd3dc87c802","620b18b6-9d6a-4745-962c-90cecd2a7862","59d2be40-cc39-4b13-9124-a85a50a01f0f","318ff10a-9140-40da-9573-80e9833895d3","a8e065cf-8fcf-4c1c-8f1e-987de1f52c66","0923b849-d73f-4fce-ba8a-0d3c901e617c","6e718c34-bc12-4c79-88b1-5664f3669563","c74404e2-8cc1-4be8-9a05-76f47ea7a81b","bd12c5d5-535b-4a95-bafa-8ad9343b21a9","cef9fa1c-2e01-4fe3-a09c-297d0b4b9ed9","5478c09f-e293-46e4-af5e-f75b128afcf0","4762ad88-1bf0-4e3d-8b26-941f62b02a1d","04decc47-8ea4-4386-85fd-06f53d27096d","6081ef37-8b77-42e6-88ca-f12e0104ee48","8a3e4600-ccdc-4dc4-aa64-1c6a84f027ec"]},"totalGoldUserFire":200000,"ballKindWin":6,"totalGoldWin":10000000,"idBoss":"5162a1f0-c29b-11eb-b051-31db3a4b01a4","desk":"bf93b07c-cff8-444e-b643-34a90420e4ff","dragonRound":"75ef84ff-3b62-43b7-a161-b241c8e9c6bf","fishKind":32,"isAuto":false,"eventEuro21Info":{"goldReward":0,"itemIds":[],"listCurrentItem":""}},"userId":"user1"},"playSessionId":"0b1d90ec-e9ab-47e4-b50b-0ee3391269c1","userId":"user1","userType":"USER","timeUTC":1622525834649};
    const fish_log_raw_message = {message : fish_log};
    const fish_log_expected = 
    {
        "rawMsg": fish_log_raw_message,
        "msg": {"serviceId":"1999","sessionId":"0b1d90ec-e9ab-47e4-b50b-0ee3391269c1","sessionStatus":"win","fishStatus":"lose","sessionType":"dragon","timestamp":1622525834649,"userId":"user1","totalBullet":20,"refFishId":32,"winAmount":10000000,"betAmount":200000,"winloss":9800000,"tableType":"vip","tableId":"bf93b07c-cff8-444e-b643-34a90420e4ff","fireType":0,"metaData":{"totalDragonBall":6},"userType":"user","displayName":"USER 1","userBrand":"xxx","betIdsAggs":[{"betId":"90","count":20}],"fishIds":[32],"winFishDetails":[],"jpWinAmount":0,"godzillaInfo":null,"gameKind":"unknown","jpWinIds":[],"dragonRound":"75ef84ff-3b62-43b7-a161-b241c8e9c6bf","totalDragonBall":6,"isFinishedDragon":true,"eventSanta":null,"eventNewYearInfo":{"gold":[],"lixi":[],"lixiCount":0},"isAuto":false,"isSkipped":false,"formatVersion":"0-0","userInfo":{"userId":"user1","userType":"user","userBrand":"xxx","displayName":"USER 1"},"betInfo":[],"winInfo":[{"betId":0,"type":"bullet","fishId":32,"fishStatus":"lose","unitAmount":0,"amount":0,"totalAmount":10000000,"totalRewardAmount":10000000,"itemRewards":[{"id":"dragon-ball","type":6,"count":1}],"jackpotRewards":[],"fishCount":1}]},
        "transformVersion":"1.0",
        "_isValid":true
    }
    
    const fish_log_output = await FishResultV0.build(fish_log, fish_log_raw_message);
    const fish_log_output_cloned = JSON.parse(JSON.stringify(fish_log_output));
    
    compareRawMessage(fish_log_output, fish_log_raw_message);

    const differences = diff(fish_log_output_cloned, fish_log_expected);

    if (differences) {
        console.log(JSON.stringify(fish_log_output.msg));
        runTestFail(SERVICE,funcName,differences);
    }

    testModelFish(fish_log_output, SERVICE, funcName);

    runTestSuccess(SERVICE,funcName);
}

async function testNormalFish_Dragon_with_jp() {
    const funcName = `${SERVICE}${arguments.callee.name}`;
    const fish_log = {"logType":"GameResult","requestType":"DragonBallInfo","category":"fish","service":"ktf_1999","internal":"1999","action":"Bet","logInfo":{"result":{"listKindBullet":{"90":139,"110":3,"120":1},"betBulletIdMap":{"90":["630948a8-18cb-48d5-a17f-dba762bb908b","e09849bf-abeb-407a-8c43-980b4e2ee4e2","eadfda75-aa8a-4c22-9dba-5057bba36b0c","8c97670e-ccb3-4277-9196-c7e9a0da32a5","623059be-9ae5-452e-8f31-0db6b1c79f7c","d41b7c45-1bdc-4bab-be6b-56c3e34fdc86","0f2e6c54-e3d1-4c11-8d00-46ec31e94c38","40e12360-3091-4559-ae6c-625f868fa14d","08bb09af-a50c-4300-95a4-51d8f3aef054","c814465a-0583-415b-b497-4f4a811fbad4","a5de92b3-4315-4ebf-a7b1-c7f755896eab","99fd5d8b-6804-4708-b9ea-2a5d85d5eba8","d276c7ea-4ffb-495c-ad10-506e457bfb0a","c3413ce1-5dd1-414c-9743-f501df9fbe59","a4be9f5e-acd3-4a20-b6e6-28a881f51967","9fa13484-a13e-4998-bb1f-8b017269e031","da3dc6f6-75bd-4122-a439-1fc5650e6850","95882d6e-983e-4856-ac1b-5b25bd474953","8c78a0bd-93fd-496c-b373-ff8147c70b31","69df828e-7b99-40e4-89f8-fa408fc63a31","65b51bce-a70d-45a2-935e-15364eda7d96","76f6b17b-f3ab-4331-983d-aa8e06843da8","1a9537a8-c4ba-4601-9e8c-de3229e8c20f","b318cd1f-e0f3-4e91-acce-14bd890cb499","cae8a196-8538-4ab9-9e02-6fffa2951cf5","f75949b2-6993-4089-b7e0-8ab2d1584856","dd31a4f9-42e0-4fe9-b21a-22fe7e3b7f75","37daa651-8ef2-47b2-898f-663d09afb314","e4e1ab23-10f5-4266-88fe-59b35282153c","30a8eb6e-4a20-488d-b167-0a49307e6e6e","57fe19d2-9fac-407c-b411-27779d0df011","34c3319d-b598-4a98-b5d9-6e4f8c300dd3","5725b647-2e74-4abe-89e7-32450d1385dc","98f6922b-c89c-4c68-9b48-9121fb6cb7ca","3040125f-172b-4842-8dcf-188ae4741af3","20111983-2d5e-4f4c-8829-4e976b50b3f3","ede1ede7-f361-41ab-802a-922ff5b8a41d","4aea6531-fc71-41f4-a034-aa4fc1539a90","4639dd96-7d9c-4890-a3b6-18ccea78edf0","e9998900-4273-4eb6-ae57-21809375bd77","4976552f-2bb6-4851-b15a-4449446d77f3","e3d2a552-4fad-4234-8429-9cbe3d9a8728","ce08f6cc-2335-4ce9-8f2b-b62e0bbd5575","55bdae6e-da90-42af-93fd-dd9098fb29db","6902472a-e371-45a1-92a9-b5a178665913","bd1d27cc-6a0a-484d-af16-9c8a0e1e2f9f","d7ce27f1-4e17-4a52-b023-ce208011a107","cb76a8f2-bcc9-44b5-a5ea-3aae58ab91c8","f31d60c0-d418-4b46-8e46-9677ca25492b","18e45887-f0f7-4629-95fa-fab96c1d8254","a0a4674f-8f53-407b-8e3d-4106f5b2637b","caeb155e-07c0-4285-bbfc-6870e78a7766","8802b3e7-0543-443a-b7cf-e0b781d804f7","029b2608-8597-4c25-b69b-aa0765eac6e2","98b99120-07f0-49e3-adae-cfda89041045","08730794-2882-4a6a-8362-781e57612a0c","79d8f061-e90d-4544-a5e1-c93627e9a18e","dc0269fc-b33c-423e-ae44-7209eeaa5e92","afafc341-ed37-410f-8b0b-d3d2fceb09fe","d0b5d9d7-d06f-406b-b606-b4093dbdc5e2","f0546a94-07a4-413b-8cbf-5d33c4fc949b","fc142212-e8a3-4a10-999d-7bdb0788aa4f","162be538-6f8b-4abe-9707-0d459838c3cf","d631bc7e-8170-45c6-9334-059af730da24","8a93d9a4-77c7-4418-9872-38f39f83d895","af8cbc50-a4c1-4e9f-aee3-b95a12398cd3","6903f9e0-8ed9-4851-a0ba-8a0c53343ca8","065fc169-ebf4-4067-9a82-c878b8e57598","7a1a1eed-f072-4561-921f-6568fbdd527b","f5619586-ca2b-4c7e-9a1a-59f4049d79de","76298b39-68b2-4ab2-9aab-67c00a13f752","4c040b7e-c8c1-4e63-bd32-4ea799ce7199","eece66f0-cba6-4387-bc01-1df54c8ed838","a9f5d7fe-e097-47ae-9aa3-9b565f7ccdee","e13fb702-8aaf-4433-badd-d3b0bfd3cb47","8c13e696-ca54-48e6-a5f3-ff2157ef69f1","ebd828b2-f27a-4f63-95e3-cc2cf0f6ae1a","31cd5c43-ca4f-4109-a692-d1718bc14211","9e9a6363-a00b-4b27-8c4d-cccba08a6508","3ed81650-76f6-4c0d-bc6b-fdb9d2bdea95","36e365be-c7ab-48f1-87bb-80a932a6e61a","2c16a9af-015e-4866-8464-e39108992dfe","9315332e-fb28-4243-8194-037fc7bfd760","b2ce0ee0-e54b-4494-80f2-b0de716d726c","40cd4761-a2b7-426e-b7c2-49a7082e3842","0bab459b-8b67-4ba8-b11c-98b71c870afc","eb41dbb3-b3f3-4997-8dbb-0917bad52b55","ae8127f2-2ebf-49fc-94a7-63cd8ec9185e","126799a1-c619-4b32-a945-08451b8047d8","7cee4483-474a-4264-9eab-5ffa32270dc1","9ef6e4cd-2e2a-4df5-829a-fdec593f249d","7d12c88d-e73c-40d7-ae87-7b0bf1aded5b","a2148725-81c0-420c-8d83-9e53413c23e2","a246ed7a-d28b-46b2-b2cd-ba197d60c56a","afb2324a-8e44-4483-ba98-32c9d9ff5318","b588f175-2338-4456-b42f-d3b3b41c2ff5","ae8b024f-f193-4b25-8300-af641cc3c27c","ad928af1-b357-4693-88f2-dd15bf699169","96d6f021-4225-462e-9d93-e92bc56c93df","2b7e9303-4b72-4aa9-b3f7-e4b53bf61093","3ab7ce91-d810-4998-894d-4f80894e496e","ae6d86fb-b362-40cc-b4a5-9eff22f64327","cf5674c5-828c-4fb2-8cfa-29d5b10c443c","91fae512-50c1-4125-a31b-c1c81a7ac28d","9aca1146-7f7d-4192-86a7-36250582f79b","85150e41-73b9-4d20-b16a-d86820e2e554","719abb6f-509b-4158-a64c-d336df4e5a68","70f28b2b-953a-4275-a3bd-0dea27f0eb32","3cbd2bfb-eadc-4ad2-ae6b-40d6a6224f4b","3871f4aa-793b-4670-8547-5fdc3e990ffa","dcf962fb-89b4-4a00-8fff-f1989bfce7a4","f47ce02b-d814-4415-baf7-3ae28eb19975","e2afc407-63aa-4ff9-8256-53a0b7dc12e3","127aadce-7fa4-4f3a-b1f8-80d6c006f344","4f614d9b-3ce5-418d-88c3-bb64a54c452c","6d353efd-dbd3-4ab4-9fde-d047405cc035","3860ecc9-197b-452b-b16e-a3057f22c98c","b083eaa7-b3c2-411c-a49b-5eb0792cf7ca","417b07f7-ea8d-4437-9155-6e641aebc26b","124ba870-f0d4-4c18-9899-48ab02e5d855","eb460bb6-bd3a-4b75-a2e0-9a0d0d576050","e8ea83b3-1c7b-4d36-a4a3-fc64e83d687b","b1722bea-0834-47b5-9464-80bcc4fd872f","24193319-63dc-4a9c-8f99-709ed855e117","da84bfc5-5701-426e-888a-267bb6d707cf","bdfef874-33d5-482f-a021-0f9969d39b12","bdadfaa0-79a8-4eaa-b4c2-ab75ba216c39","6b055d8c-0b40-4766-ba86-3400c8254b02","27bebd87-39ba-4408-acf2-025ac26a3a05","2aaa6541-65ee-4169-aeb9-fe3c41bfe868","e95222ef-a449-43b0-8c65-6c0d42b4aeb7","3dca5d33-6d5d-41b3-9181-53627af1400f","fb06ee34-2ef9-40d1-ab9d-fc8f26509666","dc3d62de-5597-4682-9570-6cb798609008","8630e92d-5d18-4929-8334-82d48b014cd4","d4e00fb3-a36f-4564-8c22-19f55b823d90","8f8af73f-a82a-4714-b1f4-3997fcf0c435","5870c1b9-d0ed-424e-8878-1b2d9322d178","d7d5f5d1-e90a-435b-af13-0e2857a5220c"],"110":["e9c212c3-f1f6-4e1f-9aad-23a8298f7f12","fa8a4b10-5c82-4608-b8ce-364475d42063","792b3847-51b5-4776-be5c-961a4e857d04"],"120":["cb6575b3-0113-4d2c-8f6c-dc3085eb5f76"]},"totalGoldUserFire":1530000,"ballKindWin":7,"totalGoldWin":20143058,"idBoss":"413dfbc0-c29c-11eb-b051-31db3a4b01a4","desk":"bf93b07c-cff8-444e-b643-34a90420e4ff","jackpotInfo":[{"jackpotId":"TPDD1999_JP_GRAND","jackpotAmount":20143058,"winTime":1622526220000,"userId":"user1"}],"betAmt":50000,"dragonRound":"83d148dc-ade3-4961-b14a-eb75079235d8","fishKind":32,"isAuto":false,"eventEuro21Info":{"goldReward":0,"itemIds":[],"listCurrentItem":""}},"userId":"user1"},"playSessionId":"f109ae43-ea0a-4b98-a207-8fabd989ef64","userId":"user1","userType":"USER","timeUTC":1622526220021};
    const fish_log_raw_message = {message : fish_log};
    const fish_log_expected = 
    {
        "rawMsg": fish_log_raw_message,
        "msg": {"serviceId":"1999","sessionId":"f109ae43-ea0a-4b98-a207-8fabd989ef64","sessionStatus":"win","fishStatus":"win","sessionType":"dragon","timestamp":1622526220021,"userId":"user1","totalBullet":143,"refFishId":32,"winAmount":20143058,"betAmount":1530000,"winloss":18613058,"tableType":"vip","tableId":"bf93b07c-cff8-444e-b643-34a90420e4ff","fireType":0,"metaData":{"totalDragonBall":7},"userType":"user","displayName":"USER 1","userBrand":"xxx","betIdsAggs":[{"betId":"90","count":139},{"betId":"110","count":3},{"betId":"120","count":1}],"fishIds":[32],"winFishDetails":[{"fishId":32,"winAmount":20143058}],"jpWinAmount":20143058,"godzillaInfo":null,"gameKind":"unknown","jpWinIds":["TPDD1999_JP_GRAND"],"dragonRound":"83d148dc-ade3-4961-b14a-eb75079235d8","totalDragonBall":7,"isFinishedDragon":true,"eventSanta":null,"eventNewYearInfo":{"gold":[],"lixi":[],"lixiCount":0},"isAuto":false,"isSkipped":false,"formatVersion":"0-0","userInfo":{"userId":"user1","userType":"user","userBrand":"xxx","displayName":"USER 1"},"betInfo":[],"winInfo":[{"betId":0,"type":"bullet","fishId":32,"fishStatus":"win","unitAmount":0,"amount":0,"totalAmount":20143058,"totalRewardAmount":20143058,"itemRewards":[{"id":"dragon-ball","type":7,"count":1}],"jackpotRewards":[{"id":"TPDD1999_JP_GRAND","winAmount":20143058,"amount":20143058,"winTime":1622526220000}],"fishCount":1}]},
        "transformVersion":"1.0",
        "_isValid":true
    }
    
    const fish_log_output = await FishResultV0.build(fish_log, fish_log_raw_message);
    const fish_log_output_cloned = JSON.parse(JSON.stringify(fish_log_output));
    
    compareRawMessage(fish_log_output, fish_log_raw_message);

    const differences = diff(fish_log_output_cloned, fish_log_expected);

    if (differences) {
        console.log(JSON.stringify(fish_log_output.msg));
        runTestFail(SERVICE,funcName,differences);
    }

    testModelFish(fish_log_output, SERVICE, funcName);

    runTestSuccess(SERVICE,funcName);
}

async function testNormalFish_Miniboss_with_ARMOR() {
    const funcName = `${SERVICE}${arguments.callee.name}`;
    const fish_log = {"logType":"GameResult","requestType":"Command","category":"fish","service":"ktf_1999","internal":"1999","action":"Bet","logInfo":{"result":{"playSessionId":"6f9dcb3a-2da3-46a6-8ba7-c7d4f4a4c21d","betAmt":100,"betId":10,"dragonRound":"","payout":150,"multiplier":1,"fcate":"mini-boss","skillBetAmt":0,"gameServerID":"5130","gameServerKind":"1","desk":"feb1beaf-2c60-4ce3-8c4c-7a95ddbdc8e0","winAmount":300,"bullet":100,"earn":300,"fishKind":33,"fishID":218,"bulletID":0,"ticketId":0,"bulletID2":"14fa9c07-14b3-4580-aba0-e00887286a47","ticketId2":"14fa9c07-14b3-4580-aba0-e00887286a47","currentWallet":2290744939,"description":"Bet result - win","status":"WIN","isAuto":false,"fireType":2,"miniBossInfo":{"itemId":1,"itemName":"ARMOR","itemMultiple":3,"isKillMiniBoss":false,"bonusItems":[],"bonusFishes":0}},"userId":"user1"},"playSessionId":"6f9dcb3a-2da3-46a6-8ba7-c7d4f4a4c21d","userId":"user1","userType":"USER","timeUTC":1622528361923};
    const fish_log_raw_message = {message : fish_log};
    const fish_log_expected = 
    {
        "rawMsg": fish_log_raw_message,
        "msg": {"serviceId":"1999","sessionId":"6f9dcb3a-2da3-46a6-8ba7-c7d4f4a4c21d","sessionStatus":"win","fishStatus":"win","sessionType":"bullet","timestamp":1622528361923,"userId":"user1","totalBullet":1,"refFishId":33,"winAmount":300,"betAmount":100,"winloss":200,"tableType":"normal","tableId":"feb1beaf-2c60-4ce3-8c4c-7a95ddbdc8e0","fireType":2,"metaData":{"miniBoss":{"itemId":1,"itemName":"ARMOR","itemMultiple":3,"isKillMiniBoss":false,"bonusItems":[],"bonusFishes":0}},"userType":"user","displayName":"USER 1","userBrand":"xxx","betIdsAggs":[{"betId":"10","count":1}],"fishIds":[33],"winFishDetails":[{"fishId":33,"winAmount":300,"betId":10,"betAmount":100}],"jpWinAmount":0,"godzillaInfo":null,"gameKind":"1","jpWinIds":[],"dragonRound":"","totalDragonBall":null,"isFinishedDragon":false,"miniBossInfo":{"itemId":1,"itemName":"ARMOR","itemMultiple":3,"isKillMiniBoss":false,"bonusItems":[],"bonusFishes":0},"eventSanta":null,"eventNewYearInfo":{"gold":[],"lixi":[],"lixiCount":0},"isAuto":false,"isSkipped":false,"formatVersion":"0-0","userInfo":{"userId":"user1","userType":"user","userBrand":"xxx","displayName":"USER 1"},"betInfo":[{"betId":10,"type":"bullet","unitAmount":100,"amount":100,"fishId":33,"fishCount":1}],"winInfo":[{"betId":10,"type":"bullet","fishId":33,"fishStatus":"win","unitAmount":300,"amount":300,"totalAmount":300,"fishCount":1,"itemRewards":[{"id":"miniboss","name":"ARMOR","refItem":null,"bulletMultiple":3,"type":1,"unitAmount":100,"amount":300,"count":1}],"totalRewardAmount":300}]},
        "transformVersion":"1.0",
        "_isValid":true
    }
    
    const fish_log_output = await FishResultV0.build(fish_log, fish_log_raw_message);
    const fish_log_output_cloned = JSON.parse(JSON.stringify(fish_log_output));
    
    compareRawMessage(fish_log_output, fish_log_raw_message);

    const differences = diff(fish_log_output_cloned, fish_log_expected);

    if (differences) {
        console.log(JSON.stringify(fish_log_output.msg));
        runTestFail(SERVICE,funcName,differences);
    }

    testModelFish(fish_log_output, SERVICE, funcName);

    runTestSuccess(SERVICE,funcName);
}

async function testNormalFish_Miniboss_with_SHIELD() {
    const funcName = `${SERVICE}${arguments.callee.name}`;
    const fish_log = {"logType":"GameResult","requestType":"Command","category":"fish","service":"ktf_1999","internal":"1999","action":"Bet","logInfo":{"result":{"playSessionId":"6f9dcb3a-2da3-46a6-8ba7-c7d4f4a4c21d","betAmt":100,"betId":10,"dragonRound":"","payout":150,"multiplier":1,"fcate":"mini-boss","skillBetAmt":0,"gameServerID":"5130","gameServerKind":"1","desk":"feb1beaf-2c60-4ce3-8c4c-7a95ddbdc8e0","winAmount":12000,"bullet":100,"earn":12000,"fishKind":33,"fishID":218,"bulletID":0,"ticketId":0,"bulletID2":"f6d4e4a0-b6da-42c9-8750-762075d8717f","ticketId2":"f6d4e4a0-b6da-42c9-8750-762075d8717f","currentWallet":2290758939,"description":"Bet result - win","status":"WIN","isAuto":false,"fireType":2,"miniBossInfo":{"itemId":5,"itemName":"SHIELD","itemMultiple":120,"isKillMiniBoss":false,"bonusItems":[],"bonusFishes":0}},"userId":"user1"},"playSessionId":"6f9dcb3a-2da3-46a6-8ba7-c7d4f4a4c21d","userId":"user1","userType":"USER","timeUTC":1622528363061};
    const fish_log_raw_message = {message : fish_log};
    const fish_log_expected = 
    {
        "rawMsg": fish_log_raw_message,
        "msg": {"serviceId":"1999","sessionId":"6f9dcb3a-2da3-46a6-8ba7-c7d4f4a4c21d","sessionStatus":"win","fishStatus":"win","sessionType":"bullet","timestamp":1622528363061,"userId":"user1","totalBullet":1,"refFishId":33,"winAmount":12000,"betAmount":100,"winloss":11900,"tableType":"normal","tableId":"feb1beaf-2c60-4ce3-8c4c-7a95ddbdc8e0","fireType":2,"metaData":{"miniBoss":{"itemId":5,"itemName":"SHIELD","itemMultiple":120,"isKillMiniBoss":false,"bonusItems":[],"bonusFishes":0}},"userType":"user","displayName":"USER 1","userBrand":"xxx","betIdsAggs":[{"betId":"10","count":1}],"fishIds":[33],"winFishDetails":[{"fishId":33,"winAmount":12000,"betId":10,"betAmount":100}],"jpWinAmount":0,"godzillaInfo":null,"gameKind":"1","jpWinIds":[],"dragonRound":"","totalDragonBall":null,"isFinishedDragon":false,"miniBossInfo":{"itemId":5,"itemName":"SHIELD","itemMultiple":120,"isKillMiniBoss":false,"bonusItems":[],"bonusFishes":0},"eventSanta":null,"eventNewYearInfo":{"gold":[],"lixi":[],"lixiCount":0},"isAuto":false,"isSkipped":false,"formatVersion":"0-0","userInfo":{"userId":"user1","userType":"user","userBrand":"xxx","displayName":"USER 1"},"betInfo":[{"betId":10,"type":"bullet","unitAmount":100,"amount":100,"fishId":33,"fishCount":1}],"winInfo":[{"betId":10,"type":"bullet","fishId":33,"fishStatus":"win","unitAmount":12000,"amount":12000,"totalAmount":12000,"fishCount":1,"itemRewards":[{"id":"miniboss","name":"SHIELD","refItem":null,"bulletMultiple":120,"type":5,"unitAmount":100,"amount":12000,"count":1}],"totalRewardAmount":12000}]},
        "transformVersion":"1.0",
        "_isValid":true
    }
    
    const fish_log_output = await FishResultV0.build(fish_log, fish_log_raw_message);
    const fish_log_output_cloned = JSON.parse(JSON.stringify(fish_log_output));
    
    compareRawMessage(fish_log_output, fish_log_raw_message);

    const differences = diff(fish_log_output_cloned, fish_log_expected);

    if (differences) {
        console.log(JSON.stringify(fish_log_output.msg));
        runTestFail(SERVICE,funcName,differences);
    }

    testModelFish(fish_log_output, SERVICE, funcName);

    runTestSuccess(SERVICE,funcName);
}

async function testNormalFish_Miniboss_with_GEM() {
    const funcName = `${SERVICE}${arguments.callee.name}`;
    const fish_log = {"logType":"GameResult","requestType":"Command","category":"fish","service":"ktf_1999","internal":"1999","action":"Bet","logInfo":{"result":{"playSessionId":"6f9dcb3a-2da3-46a6-8ba7-c7d4f4a4c21d","betAmt":100,"betId":10,"dragonRound":"","payout":150,"multiplier":1,"fcate":"mini-boss","skillBetAmt":0,"gameServerID":"5130","gameServerKind":"1","desk":"feb1beaf-2c60-4ce3-8c4c-7a95ddbdc8e0","winAmount":48000,"bullet":100,"earn":48000,"fishKind":33,"fishID":218,"bulletID":0,"ticketId":0,"bulletID2":"617fd7f9-df5a-4763-8de4-3eabc2170834","ticketId2":"617fd7f9-df5a-4763-8de4-3eabc2170834","currentWallet":2290809239,"description":"Bet result - win","status":"WIN","isAuto":false,"fireType":2,"miniBossInfo":{"itemId":6,"itemName":"GEM","itemMultiple":150,"isKillMiniBoss":true,"bonusItems":[{"id":4,"name":"TRIDENT","multiple":90,"goldReward":9000}],"bonusFishes":[{"multiple":40,"id":95,"kind":37,"goldReward":4000},{"multiple":20,"id":96,"kind":35,"goldReward":2000},{"multiple":20,"id":97,"kind":35,"goldReward":2000},{"multiple":20,"id":98,"kind":35,"goldReward":2000},{"multiple":80,"id":99,"kind":34,"goldReward":8000},{"multiple":5,"id":100,"kind":36,"goldReward":500},{"multiple":5,"id":101,"kind":36,"goldReward":500},{"multiple":5,"id":102,"kind":36,"goldReward":500},{"multiple":5,"id":103,"kind":36,"goldReward":500},{"multiple":5,"id":104,"kind":36,"goldReward":500},{"multiple":5,"id":105,"kind":36,"goldReward":500},{"multiple":5,"id":106,"kind":36,"goldReward":500},{"multiple":5,"id":107,"kind":36,"goldReward":500},{"multiple":5,"id":108,"kind":36,"goldReward":500},{"multiple":5,"id":109,"kind":36,"goldReward":500},{"multiple":5,"id":110,"kind":36,"goldReward":500},{"multiple":5,"id":111,"kind":36,"goldReward":500}]}},"userId":"user1"},"playSessionId":"6f9dcb3a-2da3-46a6-8ba7-c7d4f4a4c21d","userId":"user1","userType":"USER","timeUTC":1622528364210};
    const fish_log_raw_message = {message : fish_log};
    const fish_log_expected = 
    {
        "rawMsg": fish_log_raw_message,
        "msg": {"serviceId":"1999","sessionId":"6f9dcb3a-2da3-46a6-8ba7-c7d4f4a4c21d","sessionStatus":"win","fishStatus":"win","sessionType":"bullet","timestamp":1622528364210,"userId":"user1","totalBullet":1,"refFishId":33,"winAmount":48000,"betAmount":100,"winloss":47900,"tableType":"normal","tableId":"feb1beaf-2c60-4ce3-8c4c-7a95ddbdc8e0","fireType":2,"metaData":{"miniBoss":{"itemId":6,"itemName":"GEM","itemMultiple":150,"isKillMiniBoss":true,"bonusItems":[{"id":4,"name":"TRIDENT","multiple":90,"goldReward":9000}],"bonusFishes":[{"multiple":40,"id":95,"kind":37,"goldReward":4000},{"multiple":20,"id":96,"kind":35,"goldReward":2000},{"multiple":20,"id":97,"kind":35,"goldReward":2000},{"multiple":20,"id":98,"kind":35,"goldReward":2000},{"multiple":80,"id":99,"kind":34,"goldReward":8000},{"multiple":5,"id":100,"kind":36,"goldReward":500},{"multiple":5,"id":101,"kind":36,"goldReward":500},{"multiple":5,"id":102,"kind":36,"goldReward":500},{"multiple":5,"id":103,"kind":36,"goldReward":500},{"multiple":5,"id":104,"kind":36,"goldReward":500},{"multiple":5,"id":105,"kind":36,"goldReward":500},{"multiple":5,"id":106,"kind":36,"goldReward":500},{"multiple":5,"id":107,"kind":36,"goldReward":500},{"multiple":5,"id":108,"kind":36,"goldReward":500},{"multiple":5,"id":109,"kind":36,"goldReward":500},{"multiple":5,"id":110,"kind":36,"goldReward":500},{"multiple":5,"id":111,"kind":36,"goldReward":500}]}},"userType":"user","displayName":"USER 1","userBrand":"xxx","betIdsAggs":[{"betId":"10","count":1}],"fishIds":[33],"winFishDetails":[{"fishId":33,"winAmount":48000,"betId":10,"betAmount":100}],"jpWinAmount":0,"godzillaInfo":null,"gameKind":"1","jpWinIds":[],"dragonRound":"","totalDragonBall":null,"isFinishedDragon":false,"miniBossInfo":{"itemId":6,"itemName":"GEM","itemMultiple":150,"isKillMiniBoss":true,"bonusItems":[{"id":4,"name":"TRIDENT","multiple":90,"goldReward":9000}],"bonusFishes":[{"multiple":40,"id":95,"kind":37,"goldReward":4000},{"multiple":20,"id":96,"kind":35,"goldReward":2000},{"multiple":20,"id":97,"kind":35,"goldReward":2000},{"multiple":20,"id":98,"kind":35,"goldReward":2000},{"multiple":80,"id":99,"kind":34,"goldReward":8000},{"multiple":5,"id":100,"kind":36,"goldReward":500},{"multiple":5,"id":101,"kind":36,"goldReward":500},{"multiple":5,"id":102,"kind":36,"goldReward":500},{"multiple":5,"id":103,"kind":36,"goldReward":500},{"multiple":5,"id":104,"kind":36,"goldReward":500},{"multiple":5,"id":105,"kind":36,"goldReward":500},{"multiple":5,"id":106,"kind":36,"goldReward":500},{"multiple":5,"id":107,"kind":36,"goldReward":500},{"multiple":5,"id":108,"kind":36,"goldReward":500},{"multiple":5,"id":109,"kind":36,"goldReward":500},{"multiple":5,"id":110,"kind":36,"goldReward":500},{"multiple":5,"id":111,"kind":36,"goldReward":500}]},"eventSanta":null,"eventNewYearInfo":{"gold":[],"lixi":[],"lixiCount":0},"isAuto":false,"isSkipped":false,"formatVersion":"0-0","userInfo":{"userId":"user1","userType":"user","userBrand":"xxx","displayName":"USER 1"},"betInfo":[{"betId":10,"type":"bullet","unitAmount":100,"amount":100,"fishId":33,"fishCount":1}],"winInfo":[{"betId":10,"type":"bullet","fishId":33,"fishStatus":"win","unitAmount":48000,"amount":48000,"totalAmount":48000,"fishCount":1,"itemRewards":[{"id":"miniboss","name":"GEM","refItem":null,"bulletMultiple":150,"type":6,"unitAmount":100,"amount":15000,"count":1},{"id":"miniboss","name":"TRIDENT","refItem":6,"bulletMultiple":90,"type":4,"unitAmount":100,"amount":9000,"count":1}],"totalRewardAmount":24000}]},
        "transformVersion":"1.0",
        "_isValid":true
    }
    
    const fish_log_output = await FishResultV0.build(fish_log, fish_log_raw_message);
    const fish_log_output_cloned = JSON.parse(JSON.stringify(fish_log_output));
    
    compareRawMessage(fish_log_output, fish_log_raw_message);

    const differences = diff(fish_log_output_cloned, fish_log_expected);

    if (differences) {
        console.log(JSON.stringify(fish_log_output.msg));
        runTestFail(SERVICE,funcName,differences);
    }

    testModelFish(fish_log_output, SERVICE, funcName);

    runTestSuccess(SERVICE,funcName);
}

async function testNormalFishWinEuroLetter() {
    const funcName = `${SERVICE}${arguments.callee.name}`;
    const fish_log = {"logType":"GameResult","requestType":"Command","category":"fish","service":"ktf_1999","internal":"1999","action":"Bet","logInfo":{"result":{"playSessionId":"3504773e-3095-4939-8dc1-1cc2696bc82c","betAmt":1000,"betId":50,"dragonRound":"","payout":6,"multiplier":1,"fcate":"normal-fish","skillBetAmt":0,"gameServerID":"6150","gameServerKind":"3","desk":"7ec1c269-cca1-4b3d-8f0d-786ea924f78a","winAmount":0,"bullet":1000,"earn":0,"fishKind":4,"fishID":36,"bulletID":0,"ticketId":0,"bulletID2":"498be01e-c82c-4aac-b7c8-b36c41b0f947","ticketId2":"498be01e-c82c-4aac-b7c8-b36c41b0f947","currentWallet":102289367484,"description":"Bet result - lose","status":"LOSE","isAuto":false,"fireType":0,"cWallet":102289367484,"cJPAmt":20000000,"eventEuro21Info":{"goldReward":0,"itemId":"3","listCurrentItem":"1,2,3,5"}},"userId":"user1"},"playSessionId":"3504773e-3095-4939-8dc1-1cc2696bc82c","userId":"user1","userType":"USER","timeUTC":1622780847503,"kafkaInfo":{"key":"default","offset":2627766762,"partition":0,"timestamp":1622780847503,"topic":"staging-fish"}};
    const fish_log_raw_message = {message : fish_log};
    const fish_log_expected = 
    {
        "rawMsg": fish_log_raw_message,
        "msg": {"serviceId":"1999","sessionId":"3504773e-3095-4939-8dc1-1cc2696bc82c","sessionStatus":"lose","fishStatus":"lose","sessionType":"bullet","timestamp":1622780847503,"userId":"user1","totalBullet":1,"refFishId":4,"winAmount":0,"betAmount":1000,"winloss":-1000,"tableType":"vip","tableId":"7ec1c269-cca1-4b3d-8f0d-786ea924f78a","fireType":0,"metaData":{"euro21":{"type":"3","amount":0,"betAmount":1000,"betId":50,"currentItems":"1,2,3,5"}},"userType":"user","displayName":"USER 1","userBrand":"xxx","betIdsAggs":[{"betId":"50","count":1}],"fishIds":[4],"winFishDetails":[],"jpWinAmount":0,"godzillaInfo":null,"gameKind":"3","jpWinIds":[],"dragonRound":"","totalDragonBall":null,"isFinishedDragon":false,"eventSanta":null,"eventNewYearInfo":{"gold":[],"lixi":[],"lixiCount":0},"isAuto":false,"isSkipped":false,"formatVersion":"0-0","userInfo":{"userId":"user1","userType":"user","userBrand":"xxx","displayName":"USER 1"},"betInfo":[{"betId":50,"type":"bullet","unitAmount":1000,"amount":1000,"fishId":4,"fishCount":1}],"winInfo":[{"betId":50,"type":"bullet","fishId":4,"fishStatus":"lose","unitAmount":0,"amount":0,"totalAmount":0,"fishCount":1,"itemRewards":[{"id":"euro21","type":"3","amount":0,"count":1}],"totalRewardAmount":0}]},
        "transformVersion":"1.0",
        "_isValid":true
    }
    
    const fish_log_output = await FishResultV0.build(fish_log, fish_log_raw_message);
    const fish_log_output_cloned = JSON.parse(JSON.stringify(fish_log_output));
    
    compareRawMessage(fish_log_output, fish_log_raw_message);

    const differences = diff(fish_log_output_cloned, fish_log_expected);

    if (differences) {
        console.log(JSON.stringify(fish_log_output.msg));
        runTestFail(SERVICE,funcName,differences);
    }

    testModelFish(fish_log_output, SERVICE, funcName);

    runTestSuccess(SERVICE,funcName);
}

async function testNormalFishWinEuroJackpot() {
    const funcName = `${SERVICE}${arguments.callee.name}`;
    const fish_log = {"logType":"GameResult","requestType":"Command","category":"fish","service":"ktf_1999","internal":"1999","action":"Bet","logInfo":{"result":{"playSessionId":"2e705f5c-63b8-40b6-9e59-7b6eba68a2e9","betAmt":100000,"betId":130,"dragonRound":"","payout":2,"multiplier":1,"fcate":"normal-fish","skillBetAmt":0,"gameServerID":"6150","gameServerKind":"3","desk":"7ec1c269-cca1-4b3d-8f0d-786ea924f78a","winAmount":0,"bullet":100000,"earn":0,"fishKind":0,"fishID":291,"bulletID":0,"ticketId":0,"bulletID2":"4928d918-c9e8-4cff-b471-3c9b6e4048a5","ticketId2":"4928d918-c9e8-4cff-b471-3c9b6e4048a5","currentWallet":5290308040,"description":"Bet result - lose","status":"LOSE","isAuto":false,"fireType":3,"cWallet":5290308040,"cJPAmt":20000000,"eventEuro21Info":{"goldReward":5000000,"itemId":"5","listCurrentItem":"6,1,2,4,3,5"}},"userId":"user1"},"playSessionId":"2e705f5c-63b8-40b6-9e59-7b6eba68a2e9","userId":"user1","userType":"USER","timeUTC":1622780969805,"kafkaInfo":{"key":"default","offset":2627769462,"partition":0,"timestamp":1622780969805,"topic":"staging-fish"}};
    const fish_log_raw_message = {message : fish_log};
    const fish_log_expected = 
    {
        "rawMsg": fish_log_raw_message,
        "msg": {"serviceId":"1999","sessionId":"2e705f5c-63b8-40b6-9e59-7b6eba68a2e9","sessionStatus":"win","fishStatus":"lose","sessionType":"bullet","timestamp":1622780969805,"userId":"user1","totalBullet":1,"refFishId":0,"winAmount":5000000,"betAmount":100000,"winloss":4900000,"tableType":"vip","tableId":"7ec1c269-cca1-4b3d-8f0d-786ea924f78a","fireType":3,"metaData":{"euro21":{"type":"5","amount":5000000,"betAmount":100000,"betId":130,"currentItems":"6,1,2,4,3,5"}},"userType":"user","displayName":"USER 1","userBrand":"xxx","betIdsAggs":[{"betId":"130","count":1}],"fishIds":[0],"winFishDetails":[{"fishId":0,"winAmount":5000000,"betId":130,"betAmount":100000}],"jpWinAmount":0,"godzillaInfo":null,"gameKind":"3","jpWinIds":[],"dragonRound":"","totalDragonBall":null,"isFinishedDragon":false,"eventSanta":null,"eventNewYearInfo":{"gold":[],"lixi":[],"lixiCount":0},"isAuto":false,"isSkipped":false,"formatVersion":"0-0","userInfo":{"userId":"user1","userType":"user","userBrand":"xxx","displayName":"USER 1"},"betInfo":[{"betId":130,"type":"bullet","unitAmount":100000,"amount":100000,"fishId":0,"fishCount":1}],"winInfo":[{"betId":130,"type":"bullet","fishId":0,"fishStatus":"lose","unitAmount":0,"amount":0,"totalAmount":5000000,"fishCount":1,"itemRewards":[{"id":"euro21","type":"5","amount":5000000,"count":1}],"totalRewardAmount":5000000}]},
        "transformVersion":"1.0",
        "_isValid":true
    }
    
    const fish_log_output = await FishResultV0.build(fish_log, fish_log_raw_message);
    const fish_log_output_cloned = JSON.parse(JSON.stringify(fish_log_output));
    
    compareRawMessage(fish_log_output, fish_log_raw_message);

    const differences = diff(fish_log_output_cloned, fish_log_expected);

    if (differences) {
        console.log(JSON.stringify(fish_log_output.msg));
        runTestFail(SERVICE,funcName,differences);
    }

    testModelFish(fish_log_output, SERVICE, funcName);

    runTestSuccess(SERVICE,funcName);
}

async function testNormalFish_Lazer_27_Win_Euro_Letter() {
    const funcName = `${SERVICE}${arguments.callee.name}`;
    const fish_log = {"logType":"GameResult","requestType":"Command","category":"fish","service":"ktf_1999","internal":"1999","action":"Bet","logInfo":{"result":{"playSessionId":"3504773e-3095-4939-8dc1-1cc2696bc82c","betAmt":100000,"betId":130,"dragonRound":"","payout":350,"multiplier":1,"fcate":"special-fish","skillBetAmt":0,"gameServerID":"6150","gameServerKind":"3","desk":"7ec1c269-cca1-4b3d-8f0d-786ea924f78a","winAmount":0,"bullet":100000,"earn":0,"fishKind":27,"fishID":453,"bulletID":0,"ticketId":0,"bulletID2":"617d27fd-9713-489a-bda9-8e2f6970797d","ticketId2":"617d27fd-9713-489a-bda9-8e2f6970797d","currentWallet":102295012484,"description":"Bet result - lose","status":"LOSE","isAuto":false,"fireType":0,"cWallet":102295012484,"cJPAmt":20000000,"eventEuro21Info":{"goldReward":0,"itemId":"2","listCurrentItem":"5,2"}},"userId":"user1"},"playSessionId":"3504773e-3095-4939-8dc1-1cc2696bc82c","userId":"user1","userType":"USER","timeUTC":1622781063087,"kafkaInfo":{"key":"default","offset":2627771654,"partition":0,"timestamp":1622781063087,"topic":"staging-fish"}};
    const fish_log_raw_message = {message : fish_log};
    const fish_log_expected = 
    {
        "rawMsg": fish_log_raw_message,
        "msg": {"serviceId":"1999","sessionId":"3504773e-3095-4939-8dc1-1cc2696bc82c","sessionStatus":"lose","fishStatus":"lose","sessionType":"bullet","timestamp":1622781063087,"userId":"user1","totalBullet":1,"refFishId":27,"winAmount":0,"betAmount":100000,"winloss":-100000,"tableType":"vip","tableId":"7ec1c269-cca1-4b3d-8f0d-786ea924f78a","fireType":0,"metaData":{"euro21":{"type":"2","amount":0,"betAmount":100000,"betId":130,"currentItems":"5,2"}},"userType":"user","displayName":"USER 1","userBrand":"xxx","betIdsAggs":[{"betId":"130","count":1}],"fishIds":[27],"winFishDetails":[],"jpWinAmount":0,"godzillaInfo":null,"gameKind":"3","jpWinIds":[],"dragonRound":"","totalDragonBall":null,"isFinishedDragon":false,"eventSanta":null,"eventNewYearInfo":{"gold":[],"lixi":[],"lixiCount":0},"isAuto":false,"isSkipped":false,"formatVersion":"0-0","userInfo":{"userId":"user1","userType":"user","userBrand":"xxx","displayName":"USER 1"},"betInfo":[{"betId":130,"type":"bullet","unitAmount":100000,"amount":100000,"fishId":27,"fishCount":1}],"winInfo":[{"betId":130,"type":"bullet","fishId":27,"fishStatus":"lose","unitAmount":0,"amount":0,"totalAmount":0,"fishCount":1,"itemRewards":[{"id":"euro21","type":"2","amount":0,"count":1}],"totalRewardAmount":0}]},
        "transformVersion":"1.0",
        "_isValid":true
    }
    
    const fish_log_output = await FishResultV0.build(fish_log, fish_log_raw_message);
    const fish_log_output_cloned = JSON.parse(JSON.stringify(fish_log_output));
    
    compareRawMessage(fish_log_output, fish_log_raw_message);

    const differences = diff(fish_log_output_cloned, fish_log_expected);

    if (differences) {
        console.log(JSON.stringify(fish_log_output.msg));
        runTestFail(SERVICE,funcName,differences);
    }

    testModelFish(fish_log_output, SERVICE, funcName);

    runTestSuccess(SERVICE,funcName);
}

async function testNormalFish_Lazer_27_Win_Euro_Jackpot() {
    const funcName = `${SERVICE}${arguments.callee.name}`;
    const fish_log = {"logType":"GameResult","requestType":"Command","category":"fish","service":"ktf_1999","internal":"1999","action":"Bet","logInfo":{"result":{"playSessionId":"fa0c5203-52e8-47eb-917a-7d401debe5be","betAmt":100000,"betId":130,"dragonRound":"","payout":350,"multiplier":1,"fcate":"special-fish","skillBetAmt":0,"gameServerID":"6150","gameServerKind":"3","desk":"0dbf277a-7680-42a2-a675-a419e303781c","winAmount":0,"bullet":100000,"earn":0,"fishKind":27,"fishID":12929,"bulletID":0,"ticketId":0,"bulletID2":"becd83ad-a26a-4515-95b9-beefa6515e76","ticketId2":"becd83ad-a26a-4515-95b9-beefa6515e76","currentWallet":104390183082,"description":"Bet result - lose","status":"LOSE","isAuto":false,"fireType":2,"cWallet":104390183082,"cJPAmt":20000000,"eventEuro21Info":{"goldReward":5000000,"itemId":"1","listCurrentItem":"2,4,6,3,5,1"}},"userId":"user1"},"playSessionId":"fa0c5203-52e8-47eb-917a-7d401debe5be","userId":"user1","userType":"USER","timeUTC":1622799483438,"kafkaInfo":{"key":"default","offset":2628137086,"partition":0,"timestamp":1622799483438,"topic":"staging-fish"}};
    const fish_log_raw_message = {message : fish_log};
    const fish_log_expected = 
    {
        "rawMsg": fish_log_raw_message,
        "msg": {"serviceId":"1999","sessionId":"fa0c5203-52e8-47eb-917a-7d401debe5be","sessionStatus":"win","fishStatus":"lose","sessionType":"bullet","timestamp":1622799483438,"userId":"user1","totalBullet":1,"refFishId":27,"winAmount":5000000,"betAmount":100000,"winloss":4900000,"tableType":"vip","tableId":"0dbf277a-7680-42a2-a675-a419e303781c","fireType":2,"metaData":{"euro21":{"type":"1","amount":5000000,"betAmount":100000,"betId":130,"currentItems":"2,4,6,3,5,1"}},"userType":"user","displayName":"USER 1","userBrand":"xxx","betIdsAggs":[{"betId":"130","count":1}],"fishIds":[27],"winFishDetails":[{"fishId":27,"winAmount":5000000,"betId":130,"betAmount":100000}],"jpWinAmount":0,"godzillaInfo":null,"gameKind":"3","jpWinIds":[],"dragonRound":"","totalDragonBall":null,"isFinishedDragon":false,"eventSanta":null,"eventNewYearInfo":{"gold":[],"lixi":[],"lixiCount":0},"isAuto":false,"isSkipped":false,"formatVersion":"0-0","userInfo":{"userId":"user1","userType":"user","userBrand":"xxx","displayName":"USER 1"},"betInfo":[{"betId":130,"type":"bullet","unitAmount":100000,"amount":100000,"fishId":27,"fishCount":1}],"winInfo":[{"betId":130,"type":"bullet","fishId":27,"fishStatus":"lose","unitAmount":0,"amount":0,"totalAmount":5000000,"fishCount":1,"itemRewards":[{"id":"euro21","type":"1","amount":5000000,"count":1}],"totalRewardAmount":5000000}]},
        "transformVersion":"1.0",
        "_isValid":true
    }
    
    const fish_log_output = await FishResultV0.build(fish_log, fish_log_raw_message);
    const fish_log_output_cloned = JSON.parse(JSON.stringify(fish_log_output));
    
    compareRawMessage(fish_log_output, fish_log_raw_message);

    const differences = diff(fish_log_output_cloned, fish_log_expected);

    if (differences) {
        console.log(JSON.stringify(fish_log_output.msg));
        runTestFail(SERVICE,funcName,differences);
    }

    testModelFish(fish_log_output, SERVICE, funcName);

    runTestSuccess(SERVICE,funcName);
}

async function testNormalFish_Bomb_43_Win_Euro_Letter() {
    const funcName = `${SERVICE}${arguments.callee.name}`;
    const fish_log = {"logType":"GameResult","requestType":"Command","category":"fish","service":"ktf_1999","internal":"1999","action":"Bet","logInfo":{"result":{"playSessionId":"b95c42e5-8652-42eb-8a6d-a14c4f5db427","betAmt":100000,"betId":130,"dragonRound":"","payout":600,"multiplier":1,"fcate":"special-fish","skillBetAmt":0,"gameServerID":"6150","gameServerKind":"3","desk":"7ec1c269-cca1-4b3d-8f0d-786ea924f78a","winAmount":0,"bullet":100000,"earn":0,"fishKind":43,"fishID":783,"bulletID":0,"ticketId":0,"bulletID2":"63171c7e-dd96-40c5-851c-84b9395ae483","ticketId2":"63171c7e-dd96-40c5-851c-84b9395ae483","currentWallet":102299712484,"description":"Bet result - lose","status":"LOSE","isAuto":false,"fireType":0,"cWallet":102299712484,"cJPAmt":20000000,"eventEuro21Info":{"goldReward":0,"itemId":"5","listCurrentItem":"5,2,1,6"}},"userId":"user1"},"playSessionId":"b95c42e5-8652-42eb-8a6d-a14c4f5db427","userId":"user1","userType":"USER","timeUTC":1622782297314,"kafkaInfo":{"key":"default","offset":2627790531,"partition":0,"timestamp":1622782297314,"topic":"staging-fish"}};
    const fish_log_raw_message = {message : fish_log};
    const fish_log_expected = 
    {
        "rawMsg": fish_log_raw_message,
        "msg": {"serviceId":"1999","sessionId":"b95c42e5-8652-42eb-8a6d-a14c4f5db427","sessionStatus":"lose","fishStatus":"lose","sessionType":"bullet","timestamp":1622782297314,"userId":"user1","totalBullet":1,"refFishId":43,"winAmount":0,"betAmount":100000,"winloss":-100000,"tableType":"vip","tableId":"7ec1c269-cca1-4b3d-8f0d-786ea924f78a","fireType":0,"metaData":{"euro21":{"type":"5","amount":0,"betAmount":100000,"betId":130,"currentItems":"5,2,1,6"}},"userType":"user","displayName":"USER 1","userBrand":"xxx","betIdsAggs":[{"betId":"130","count":1}],"fishIds":[43],"winFishDetails":[],"jpWinAmount":0,"godzillaInfo":null,"gameKind":"3","jpWinIds":[],"dragonRound":"","totalDragonBall":null,"isFinishedDragon":false,"eventSanta":null,"eventNewYearInfo":{"gold":[],"lixi":[],"lixiCount":0},"isAuto":false,"isSkipped":false,"formatVersion":"0-0","userInfo":{"userId":"user1","userType":"user","userBrand":"xxx","displayName":"USER 1"},"betInfo":[{"betId":130,"type":"bullet","unitAmount":100000,"amount":100000,"fishId":43,"fishCount":1}],"winInfo":[{"betId":130,"type":"bullet","fishId":43,"fishStatus":"lose","unitAmount":0,"amount":0,"totalAmount":0,"fishCount":1,"itemRewards":[{"id":"euro21","type":"5","amount":0,"count":1}],"totalRewardAmount":0}]},
        "transformVersion":"1.0",
        "_isValid":true
    }
    
    const fish_log_output = await FishResultV0.build(fish_log, fish_log_raw_message);
    const fish_log_output_cloned = JSON.parse(JSON.stringify(fish_log_output));
    
    compareRawMessage(fish_log_output, fish_log_raw_message);

    const differences = diff(fish_log_output_cloned, fish_log_expected);

    if (differences) {
        console.log(JSON.stringify(fish_log_output.msg));
        runTestFail(SERVICE,funcName,differences);
    }

    testModelFish(fish_log_output, SERVICE, funcName);

    runTestSuccess(SERVICE,funcName);
}

async function testNormalFish_Bomb_43_Win_Euro_Jackpot() {
    const funcName = `${SERVICE}${arguments.callee.name}`;
    const fish_log = {"logType":"GameResult","requestType":"Command","category":"fish","service":"ktf_1999","internal":"1999","action":"Bet","logInfo":{"result":{"playSessionId":"c4771d20-7ed1-4fbe-b8a4-62e9b429f2df","betAmt":30000,"betId":110,"dragonRound":"","payout":600,"multiplier":1,"fcate":"special-fish","skillBetAmt":0,"gameServerID":"6150","gameServerKind":"3","desk":"0dbf277a-7680-42a2-a675-a419e303781c","winAmount":0,"bullet":30000,"earn":0,"fishKind":43,"fishID":3373,"bulletID":0,"ticketId":0,"bulletID2":"8a5f701e-1151-4bb1-9cd5-87ad4268b075","ticketId2":"8a5f701e-1151-4bb1-9cd5-87ad4268b075","currentWallet":104170517082,"description":"Bet result - win","status":"WIN","isAuto":true,"fireType":4,"cWallet":104170517082,"cJPAmt":20000000,"eventEuro21Info":{"goldReward":5000000,"itemId":"4","listCurrentItem":"5,2,1,6,3,4"}},"userId":"user1"},"playSessionId":"c4771d20-7ed1-4fbe-b8a4-62e9b429f2df","userId":"user1","userType":"USER","timeUTC":1622793783644,"kafkaInfo":{"key":"default","offset":2627989756,"partition":0,"timestamp":1622793783644,"topic":"staging-fish"}};
    const fish_log_raw_message = {message : fish_log};
    const fish_log_expected = 
    {
        "rawMsg": fish_log_raw_message,
        "msg": {"serviceId":"1999","sessionId":"c4771d20-7ed1-4fbe-b8a4-62e9b429f2df","sessionStatus":"win","fishStatus":"win","sessionType":"bullet","timestamp":1622793783644,"userId":"user1","totalBullet":1,"refFishId":43,"winAmount":5000000,"betAmount":30000,"winloss":4970000,"tableType":"vip","tableId":"0dbf277a-7680-42a2-a675-a419e303781c","fireType":4,"metaData":{"euro21":{"type":"4","amount":5000000,"betAmount":30000,"betId":110,"currentItems":"5,2,1,6,3,4"}},"userType":"user","displayName":"USER 1","userBrand":"xxx","betIdsAggs":[{"betId":"110","count":1}],"fishIds":[43],"winFishDetails":[{"fishId":43,"winAmount":5000000,"betId":110,"betAmount":30000}],"jpWinAmount":0,"godzillaInfo":null,"gameKind":"3","jpWinIds":[],"dragonRound":"","totalDragonBall":null,"isFinishedDragon":false,"eventSanta":null,"eventNewYearInfo":{"gold":[],"lixi":[],"lixiCount":0},"isAuto":true,"isSkipped":false,"formatVersion":"0-0","userInfo":{"userId":"user1","userType":"user","userBrand":"xxx","displayName":"USER 1"},"betInfo":[{"betId":110,"type":"bullet","unitAmount":30000,"amount":30000,"fishId":43,"fishCount":1}],"winInfo":[{"betId":110,"type":"bullet","fishId":43,"fishStatus":"win","unitAmount":0,"amount":0,"totalAmount":5000000,"fishCount":1,"itemRewards":[{"id":"euro21","type":"4","amount":5000000,"count":1}],"totalRewardAmount":5000000}]},
        "transformVersion":"1.0",
        "_isValid":true
    }
    
    const fish_log_output = await FishResultV0.build(fish_log, fish_log_raw_message);
    const fish_log_output_cloned = JSON.parse(JSON.stringify(fish_log_output));
    
    compareRawMessage(fish_log_output, fish_log_raw_message);

    const differences = diff(fish_log_output_cloned, fish_log_expected);

    if (differences) {
        console.log(JSON.stringify(fish_log_output.msg));
        runTestFail(SERVICE,funcName,differences);
    }

    testModelFish(fish_log_output, SERVICE, funcName);

    runTestSuccess(SERVICE,funcName);
}

async function testNormalFish_Dragon_Euro_Letter() {
    const funcName = `${SERVICE}${arguments.callee.name}`;
    const fish_log = {"logType":"GameResult","requestType":"Command","category":"fish","service":"ktf_1999","internal":"1999","action":"Bet","logInfo":{"result":{"playSessionId":"ded76623-3862-4588-b542-7c8c5f473ef0","betAmt":100000,"betId":130,"dragonRound":"db75f7dc-edc0-405b-881b-e0306c714ba0","payout":0,"multiplier":1,"fcate":"boss","skillBetAmt":0,"gameServerID":"6150","gameServerKind":"3","desk":"e6f8fe69-c2f5-4113-819d-3cf2ee303212","winAmount":0,"bullet":100000,"earn":0,"fishKind":32,"fishID":320000,"bulletID":0,"ticketId":0,"bulletID2":"fe0a7470-224d-4110-9547-a5a4540bb37e","ticketId2":"fe0a7470-224d-4110-9547-a5a4540bb37e","currentWallet":15094216236,"description":"Bet result - lose","status":"LOSE","isAuto":false,"eventEuro21Info":{"goldReward":20000000,"itemId":"6","listCurrentItem":"1,2,5,3,4,6"}},"userId":"user1"},"playSessionId":"ded76623-3862-4588-b542-7c8c5f473ef0","userId":"user1","userType":"USER","timeUTC":1620221937162,"kafkaInfo":{"key":"default","offset":2593598942,"partition":0,"timestamp":1620221937162,"topic":"staging-fish"}};
    const fish_log_raw_message = {message : fish_log};
    const fish_log_expected = 
    {
        "rawMsg": fish_log_raw_message,
        "msg": {"serviceId":"1999","sessionId":"ded76623-3862-4588-b542-7c8c5f473ef0","sessionStatus":"win","fishStatus":"lose","sessionType":"dragon","timestamp":1620221937162,"userId":"user1","totalBullet":0,"refFishId":32,"winAmount":20000000,"betAmount":0,"winloss":20000000,"tableType":"vip","tableId":"e6f8fe69-c2f5-4113-819d-3cf2ee303212","fireType":0,"metaData":{"euro21":{"type":"6","amount":20000000,"betAmount":100000,"betId":130,"currentItems":"1,2,5,3,4,6"}},"userType":"user","displayName":"USER 1","userBrand":"xxx","betIdsAggs":null,"fishIds":[32],"winFishDetails":[],"jpWinAmount":0,"godzillaInfo":null,"gameKind":"3","jpWinIds":[],"dragonRound":"db75f7dc-edc0-405b-881b-e0306c714ba0","totalDragonBall":null,"isFinishedDragon":false,"eventSanta":null,"eventNewYearInfo":{"gold":[],"lixi":[],"lixiCount":0},"isAuto":false,"isSkipped":false,"formatVersion":"0-0","userInfo":{"userId":"user1","userType":"user","userBrand":"xxx","displayName":"USER 1"},"betInfo":[],"winInfo":[{"betId":130,"type":"bullet","fishId":32,"fishStatus":"lose","unitAmount":0,"amount":0,"totalAmount":20000000,"fishCount":1,"itemRewards":[{"id":"euro21","type":"6","amount":20000000,"count":1}],"totalRewardAmount":20000000}]},
        "transformVersion":"1.0",
        "_isValid":true
    }
    
    const fish_log_output = await FishResultV0.build(fish_log, fish_log_raw_message);
    const fish_log_output_cloned = JSON.parse(JSON.stringify(fish_log_output));
    
    compareRawMessage(fish_log_output, fish_log_raw_message);

    const differences = diff(fish_log_output_cloned, fish_log_expected);

    if (differences) {
        console.log(differences);
        console.log(JSON.stringify(differences));
        console.log(JSON.stringify(fish_log_output.msg));

        throw new Error('Test fail!');
    }

    testModelFish(fish_log_output, SERVICE, funcName);

    runTestSuccess(SERVICE,funcName);
}

async function testNormalFish_Dragon_Euro_JP() {
    const funcName = `${SERVICE}${arguments.callee.name}`;
    const fish_log = {"logType":"GameResult","requestType":"Command","category":"fish","service":"ktf_1999","internal":"1999","action":"Bet","logInfo":{"result":{"playSessionId":"fa0c5203-52e8-47eb-917a-7d401debe5be","betAmt":100000,"betId":130,"dragonRound":"7b8a56d0-d79e-4a48-a143-566b232bcf95","payout":0,"multiplier":1,"fcate":"boss","skillBetAmt":0,"gameServerID":"6150","gameServerKind":"3","desk":"0dbf277a-7680-42a2-a675-a419e303781c","winAmount":0,"bullet":100000,"earn":0,"fishKind":32,"fishID":320000,"bulletID":0,"ticketId":0,"bulletID2":"fc076ea3-bc80-4e7a-b3a0-4b94f04eb42a","ticketId2":"fc076ea3-bc80-4e7a-b3a0-4b94f04eb42a","currentWallet":104349552082,"description":"Bet result - lose","status":"LOSE","isAuto":true,"fireType":4,"cWallet":104349552082,"cJPAmt":20000000,"eventEuro21Info":{"goldReward":5000000,"itemId":"2","listCurrentItem":"4,6,5,1,3,2"}},"userId":"user1"},"playSessionId":"fa0c5203-52e8-47eb-917a-7d401debe5be","userId":"user1","userType":"USER","timeUTC":1622798723824,"kafkaInfo":{"key":"default","offset":2628118793,"partition":0,"timestamp":1622798723824,"topic":"staging-fish"}};
    const fish_log_raw_message = {message : fish_log};
    const fish_log_expected = 
    {
        "rawMsg": fish_log_raw_message,
        "msg": {"serviceId":"1999","sessionId":"fa0c5203-52e8-47eb-917a-7d401debe5be","sessionStatus":"win","fishStatus":"lose","sessionType":"dragon","timestamp":1622798723824,"userId":"user1","totalBullet":0,"refFishId":32,"winAmount":5000000,"betAmount":0,"winloss":5000000,"tableType":"vip","tableId":"0dbf277a-7680-42a2-a675-a419e303781c","fireType":4,"metaData":{"euro21":{"type":"2","amount":5000000,"betAmount":100000,"betId":130,"currentItems":"4,6,5,1,3,2"}},"userType":"user","displayName":"USER 1","userBrand":"xxx","betIdsAggs":null,"fishIds":[32],"winFishDetails":[],"jpWinAmount":0,"godzillaInfo":null,"gameKind":"3","jpWinIds":[],"dragonRound":"7b8a56d0-d79e-4a48-a143-566b232bcf95","totalDragonBall":null,"isFinishedDragon":false,"eventSanta":null,"eventNewYearInfo":{"gold":[],"lixi":[],"lixiCount":0},"isAuto":true,"isSkipped":false,"formatVersion":"0-0","userInfo":{"userId":"user1","userType":"user","userBrand":"xxx","displayName":"USER 1"},"betInfo":[],"winInfo":[{"betId":130,"type":"bullet","fishId":32,"fishStatus":"lose","unitAmount":0,"amount":0,"totalAmount":5000000,"fishCount":1,"itemRewards":[{"id":"euro21","type":"2","amount":5000000,"count":1}],"totalRewardAmount":5000000}]},
        "transformVersion":"1.0",
        "_isValid":true
    }
    
    const fish_log_output = await FishResultV0.build(fish_log, fish_log_raw_message);
    const fish_log_output_cloned = JSON.parse(JSON.stringify(fish_log_output));
    
    compareRawMessage(fish_log_output, fish_log_raw_message);

    const differences = diff(fish_log_output_cloned, fish_log_expected);

    if (differences) {
        console.log(JSON.stringify(fish_log_output.msg));
        runTestFail(SERVICE,funcName,differences);
    }

    testModelFish(fish_log_output, SERVICE, funcName);

    runTestSuccess(SERVICE,funcName);
}

async function testNormalFish_Miniboss_with_ARMOR_Euro_Letter() {
    const funcName = `${SERVICE}${arguments.callee.name}`;
    const fish_log = {"logType":"GameResult","requestType":"Command","category":"fish","service":"ktf_1999","internal":"1999","action":"Bet","logInfo":{"result":{"playSessionId":"b95c42e5-8652-42eb-8a6d-a14c4f5db427","betAmt":100000,"betId":130,"dragonRound":"","payout":150,"multiplier":1,"fcate":"mini-boss","skillBetAmt":0,"gameServerID":"6150","gameServerKind":"3","desk":"7ec1c269-cca1-4b3d-8f0d-786ea924f78a","winAmount":200000,"bullet":100000,"earn":200000,"fishKind":33,"fishID":1965,"bulletID":0,"ticketId":0,"bulletID2":"50bae5a5-ef05-4bce-85b8-dbd98eeb5da1","ticketId2":"50bae5a5-ef05-4bce-85b8-dbd98eeb5da1","currentWallet":103123548930,"description":"Bet result - win","status":"WIN","isAuto":true,"fireType":4,"cWallet":103123548930,"cJPAmt":20000000,"miniBossInfo":{"itemId":1,"itemName":"ARMOR","itemMultiple":2,"isKillMiniBoss":false,"bonusItems":[],"bonusFishes":0},"eventEuro21Info":{"goldReward":0,"itemId":"5","listCurrentItem":"5,2,1,6"}},"userId":"user1"},"playSessionId":"b95c42e5-8652-42eb-8a6d-a14c4f5db427","userId":"user1","userType":"USER","timeUTC":1622782646607,"kafkaInfo":{"key":"default","offset":2627796234,"partition":0,"timestamp":1622782646607,"topic":"staging-fish"}};
    const fish_log_raw_message = {message : fish_log};
    const fish_log_expected = 
    {
        "rawMsg": fish_log_raw_message,
        "msg": {"serviceId":"1999","sessionId":"b95c42e5-8652-42eb-8a6d-a14c4f5db427","sessionStatus":"win","fishStatus":"win","sessionType":"bullet","timestamp":1622782646607,"userId":"user1","totalBullet":1,"refFishId":33,"winAmount":200000,"betAmount":100000,"winloss":100000,"tableType":"vip","tableId":"7ec1c269-cca1-4b3d-8f0d-786ea924f78a","fireType":4,"metaData":{"euro21":{"type":"5","amount":0,"betAmount":100000,"betId":130,"currentItems":"5,2,1,6"},"miniBoss":{"itemId":1,"itemName":"ARMOR","itemMultiple":2,"isKillMiniBoss":false,"bonusItems":[],"bonusFishes":0}},"userType":"user","displayName":"USER 1","userBrand":"xxx","betIdsAggs":[{"betId":"130","count":1}],"fishIds":[33],"winFishDetails":[{"fishId":33,"winAmount":200000,"betId":130,"betAmount":100000}],"jpWinAmount":0,"godzillaInfo":null,"gameKind":"3","jpWinIds":[],"dragonRound":"","totalDragonBall":null,"isFinishedDragon":false,"miniBossInfo":{"itemId":1,"itemName":"ARMOR","itemMultiple":2,"isKillMiniBoss":false,"bonusItems":[],"bonusFishes":0},"eventSanta":null,"eventNewYearInfo":{"gold":[],"lixi":[],"lixiCount":0},"isAuto":true,"isSkipped":false,"formatVersion":"0-0","userInfo":{"userId":"user1","userType":"user","userBrand":"xxx","displayName":"USER 1"},"betInfo":[{"betId":130,"type":"bullet","unitAmount":100000,"amount":100000,"fishId":33,"fishCount":1}],"winInfo":[{"betId":130,"type":"bullet","fishId":33,"fishStatus":"win","unitAmount":200000,"amount":200000,"totalAmount":200000,"fishCount":1,"itemRewards":[{"id":"euro21","type":"5","amount":0,"count":1},{"id":"miniboss","name":"ARMOR","refItem":null,"bulletMultiple":2,"type":1,"unitAmount":100000,"amount":200000,"count":1}],"totalRewardAmount":200000}]},
        "transformVersion":"1.0",
        "_isValid":true
    }
    
    const fish_log_output = await FishResultV0.build(fish_log, fish_log_raw_message);
    const fish_log_output_cloned = JSON.parse(JSON.stringify(fish_log_output));
    
    compareRawMessage(fish_log_output, fish_log_raw_message);

    const differences = diff(fish_log_output_cloned, fish_log_expected);

    if (differences) {
        console.log(JSON.stringify(fish_log_output.msg));
        runTestFail(SERVICE,funcName,differences);
    }

    testModelFish(fish_log_output, SERVICE, funcName);

    runTestSuccess(SERVICE,funcName);
}

async function testNormalFish_Miniboss_with_ARMOR_Euro_Jackpot() {
    const funcName = `${SERVICE}${arguments.callee.name}`;
    const fish_log = {"logType":"GameResult","requestType":"Command","category":"fish","service":"ktf_1999","internal":"1999","action":"Bet","logInfo":{"result":{"playSessionId":"c4771d20-7ed1-4fbe-b8a4-62e9b429f2df","betAmt":100000,"betId":130,"dragonRound":"","payout":150,"multiplier":1,"fcate":"mini-boss","skillBetAmt":0,"gameServerID":"6150","gameServerKind":"3","desk":"0dbf277a-7680-42a2-a675-a419e303781c","winAmount":200000,"bullet":100000,"earn":200000,"fishKind":33,"fishID":5009,"bulletID":0,"ticketId":0,"bulletID2":"e4ade2b7-e8ff-40ea-8082-c17d7dee1ae4","ticketId2":"e4ade2b7-e8ff-40ea-8082-c17d7dee1ae4","currentWallet":104211172082,"description":"Bet result - win","status":"WIN","isAuto":true,"fireType":4,"cWallet":104211172082,"cJPAmt":20000000,"miniBossInfo":{"itemId":1,"itemName":"ARMOR","itemMultiple":2,"isKillMiniBoss":false,"bonusItems":[],"bonusFishes":0},"eventEuro21Info":{"goldReward":5000000,"itemId":"4","listCurrentItem":"5,1,6,2,3,4"}},"userId":"user1"},"playSessionId":"c4771d20-7ed1-4fbe-b8a4-62e9b429f2df","userId":"user1","userType":"USER","timeUTC":1622794632301,"kafkaInfo":{"key":"default","offset":2628011680,"partition":0,"timestamp":1622794632301,"topic":"staging-fish"}};
    const fish_log_raw_message = {message : fish_log};
    const fish_log_expected = 
    {
        "rawMsg": fish_log_raw_message,
        "msg": {"serviceId":"1999","sessionId":"c4771d20-7ed1-4fbe-b8a4-62e9b429f2df","sessionStatus":"win","fishStatus":"win","sessionType":"bullet","timestamp":1622794632301,"userId":"user1","totalBullet":1,"refFishId":33,"winAmount":5200000,"betAmount":100000,"winloss":5100000,"tableType":"vip","tableId":"0dbf277a-7680-42a2-a675-a419e303781c","fireType":4,"metaData":{"euro21":{"type":"4","amount":5000000,"betAmount":100000,"betId":130,"currentItems":"5,1,6,2,3,4"},"miniBoss":{"itemId":1,"itemName":"ARMOR","itemMultiple":2,"isKillMiniBoss":false,"bonusItems":[],"bonusFishes":0}},"userType":"user","displayName":"USER 1","userBrand":"xxx","betIdsAggs":[{"betId":"130","count":1}],"fishIds":[33],"winFishDetails":[{"fishId":33,"winAmount":5200000,"betId":130,"betAmount":100000}],"jpWinAmount":0,"godzillaInfo":null,"gameKind":"3","jpWinIds":[],"dragonRound":"","totalDragonBall":null,"isFinishedDragon":false,"miniBossInfo":{"itemId":1,"itemName":"ARMOR","itemMultiple":2,"isKillMiniBoss":false,"bonusItems":[],"bonusFishes":0},"eventSanta":null,"eventNewYearInfo":{"gold":[],"lixi":[],"lixiCount":0},"isAuto":true,"isSkipped":false,"formatVersion":"0-0","userInfo":{"userId":"user1","userType":"user","userBrand":"xxx","displayName":"USER 1"},"betInfo":[{"betId":130,"type":"bullet","unitAmount":100000,"amount":100000,"fishId":33,"fishCount":1}],"winInfo":[{"betId":130,"type":"bullet","fishId":33,"fishStatus":"win","unitAmount":200000,"amount":200000,"totalAmount":5200000,"fishCount":1,"itemRewards":[{"id":"euro21","type":"4","amount":5000000,"count":1},{"id":"miniboss","name":"ARMOR","refItem":null,"bulletMultiple":2,"type":1,"unitAmount":100000,"amount":200000,"count":1}],"totalRewardAmount":5200000}]},
        "transformVersion":"1.0",
        "_isValid":true
    }
    
    const fish_log_output = await FishResultV0.build(fish_log, fish_log_raw_message);
    const fish_log_output_cloned = JSON.parse(JSON.stringify(fish_log_output));
    
    compareRawMessage(fish_log_output, fish_log_raw_message);

    const differences = diff(fish_log_output_cloned, fish_log_expected);

    if (differences) {
        console.log(JSON.stringify(fish_log_output.msg));
        runTestFail(SERVICE,funcName,differences);
    }

    testModelFish(fish_log_output, SERVICE, funcName);

    runTestSuccess(SERVICE,funcName);
}

async function runTest() {
    console.log('\n===== Begin Unit Test Fish 1999 =====\n');


    await testNormalFishWin();
    await testNormalFishLose();
    await testNormalFish_Lazer_27_lose();
    await testNormalFish_Lazer_27_Win();
    await testNormalFish_Bomb_43_lose();
    await testNormalFish_Bomb_43_Win();
    await testNormalFish_Skill_Lazer();
    await testNormalFish_Skill_Boom();
    await testNormalFish_Dragon_with_ball();
    await testNormalFish_Dragon_with_jp();
    await testNormalFish_Miniboss_with_ARMOR();
    await testNormalFish_Miniboss_with_SHIELD();
    await testNormalFish_Miniboss_with_GEM();

    // euro 21
    await testNormalFishWinEuroLetter();
    await testNormalFishWinEuroJackpot();
    await testNormalFish_Lazer_27_Win_Euro_Letter();
    await testNormalFish_Lazer_27_Win_Euro_Jackpot();
    await testNormalFish_Bomb_43_Win_Euro_Letter();
    await testNormalFish_Bomb_43_Win_Euro_Jackpot();
    await testNormalFish_Dragon_Euro_Letter();
    await testNormalFish_Dragon_Euro_JP();
    await testNormalFish_Miniboss_with_ARMOR_Euro_Letter();
    await testNormalFish_Miniboss_with_ARMOR_Euro_Jackpot();
}


// runTest();

module.exports = {
    runTest
}