var diff = require('deep-diff');
const {
    compareRawMessage,
    runTestFail,
    runTestSuccess,
    testModelFish
} = require('../../../common/test-util');

const FishResultEventDotPhao = require('../../../../src/services/command/model/fish/fish-event-dot-phao-result.model');
const FishResultV0 = require('../../../../src/services/command/model/fish/fish-result.model');
const userService = require('../../../../src/services/user-service');

userService.setCached({userId: 'user1', userType : 'USER', brandId : 'xxx', displayName : 'USER 1'});
const SERVICE = '1990';

async function testNormalBetFishLose() {
    const funcName = `${SERVICE}${arguments.callee.name}`;
    const fish_log = {"logType":"GameResult","requestType":"Command","category":"fish","service":"ktf_1990","internal":"1990","action":"Bet","logInfo":{"result":{"playSessionId":"e1d985e0-e07d-46d6-a00e-6e172204c49e","betAmt":1000,"betId":50,"godzillaRound":"","payout":20,"multiplier":1,"fcate":"range-fish","skillBetAmt":0,"gameServerID":"61000","gameServerKind":"3","desk":"61000_9","winAmount":0,"bullet":1000,"earn":0,"fishKind":15,"fishID":103961,"bulletID":0,"ticketId":0,"bulletID2":"8ad2ed61-5ccd-47a9-a3a5-4184a316c73f","ticketId2":"8ad2ed61-5ccd-47a9-a3a5-4184a316c73f","currentWallet":1518401751,"description":"Bet result - lose","status":"LOSE","isAuto":false,"fireType":1},"userId":"user1"},"playSessionId":"e1d985e0-e07d-46d6-a00e-6e172204c49e","userId":"user1","userType":"USER","timeUTC":1622544743732};
    const fish_log_raw_message = {message : fish_log};
    const fish_log_expected = 
    {
        "rawMsg": fish_log_raw_message,
        "msg": {"serviceId":"1990","sessionId":"e1d985e0-e07d-46d6-a00e-6e172204c49e","sessionStatus":"lose","fishStatus":"lose","sessionType":"bullet","timestamp":1622544743732,"userId":"user1","totalBullet":1,"refFishId":15,"winAmount":0,"betAmount":1000,"winloss":-1000,"tableType":"vip","tableId":"61000_9","fireType":1,"metaData":{},"userType":"user","displayName":"USER 1","userBrand":"xxx","betIdsAggs":[{"betId":"50","count":1}],"fishIds":[15],"winFishDetails":[],"jpWinAmount":0,"godzillaInfo":null,"gameKind":"3","jpWinIds":[],"totalDragonBall":null,"isFinishedDragon":false,"eventSanta":null,"eventNewYearInfo":{"gold":[],"lixi":[],"lixiCount":0},"isAuto":false,"isSkipped":false,"formatVersion":"0-0","userInfo":{"userId":"user1","userType":"user","userBrand":"xxx","displayName":"USER 1"},"betInfo":[{"betId":50,"type":"bullet","unitAmount":1000,"amount":1000,"fishId":15,"fishCount":1}],"winInfo":[]},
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
async function testNormalBetFishWin() {
    const funcName = `${SERVICE}${arguments.callee.name}`;
    const fish_log = {"logType":"GameResult","requestType":"Command","category":"fish","service":"ktf_1990","internal":"1990","action":"Bet","logInfo":{"result":{"playSessionId":"e1d985e0-e07d-46d6-a00e-6e172204c49e","betAmt":1000,"betId":50,"godzillaRound":"","payout":20,"multiplier":1,"fcate":"range-fish","skillBetAmt":0,"gameServerID":"61000","gameServerKind":"3","desk":"61000_9","winAmount":10000,"bullet":1000,"earn":0,"fishKind":15,"fishID":103961,"bulletID":0,"ticketId":0,"bulletID2":"209c9678-09d0-4481-8272-d7f0025fc0a7","ticketId2":"209c9678-09d0-4481-8272-d7f0025fc0a7","currentWallet":1518398751,"description":"Bet result - lose","status":"WIN","isAuto":false,"fireType":1},"userId":"user1"},"playSessionId":"e1d985e0-e07d-46d6-a00e-6e172204c49e","userId":"user1","userType":"USER","timeUTC":1622544744268};
    const fish_log_raw_message = {message : fish_log};
    const fish_log_expected = 
    {
        "rawMsg": fish_log_raw_message,
        "msg": {"serviceId":"1990","sessionId":"e1d985e0-e07d-46d6-a00e-6e172204c49e","sessionStatus":"win","fishStatus":"win","sessionType":"bullet","timestamp":1622544744268,"userId":"user1","totalBullet":1,"refFishId":15,"winAmount":10000,"betAmount":1000,"winloss":9000,"tableType":"vip","tableId":"61000_9","fireType":1,"metaData":{},"userType":"user","displayName":"USER 1","userBrand":"xxx","betIdsAggs":[{"betId":"50","count":1}],"fishIds":[15],"winFishDetails":[{"fishId":15,"winAmount":10000,"betId":50,"betAmount":1000}],"jpWinAmount":0,"godzillaInfo":null,"gameKind":"3","jpWinIds":[],"totalDragonBall":null,"isFinishedDragon":false,"eventSanta":null,"eventNewYearInfo":{"gold":[],"lixi":[],"lixiCount":0},"isAuto":false,"isSkipped":false,"formatVersion":"0-0","userInfo":{"userId":"user1","userType":"user","userBrand":"xxx","displayName":"USER 1"},"betInfo":[{"betId":50,"type":"bullet","unitAmount":1000,"amount":1000,"fishId":15,"fishCount":1}],"winInfo":[{"betId":50,"type":"bullet","amount":10000,"fishId":15,"fishStatus":"win","unitAmount":10000,"totalAmount":10000,"totalRewardAmount":0,"fishCount":1,"itemRewards":[]}]},
        "transformVersion":"1.0",
        "_isValid":true
    }
    
    const fish_log_output = await FishResultV0.build(fish_log, fish_log_raw_message);
    const fish_log_output_cloned = JSON.parse(JSON.stringify(fish_log_output));
    
    compareRawMessage(fish_log_output, fish_log_raw_message);

    const differences = diff(fish_log_output_cloned, fish_log_expected);

    if (differences) {
        runTestFail(SERVICE,funcName,differences);
    }

    testModelFish(fish_log_output, SERVICE, funcName);

    runTestSuccess(SERVICE,funcName);
}

// special fish 
async function testNormalBet_Bomb_43_Win() {
    const funcName = `${SERVICE}${arguments.callee.name}`;
    const fish_log = { "logType": "GameResult","requestType": "Command","category": "fish","service": "ktf_1990","internal": "1990","action": "Bet","logInfo": { "result": { "playSessionId": "b997ddf4-a119-4835-a816-d8daa92f80de","betAmt": 10000,"betId": 90,"godzillaRound": "","payout": 600,"multiplier": 1,"fcate": "special-fish","skillBetAmt": 0,"gameServerID": "61000","gameServerKind": "3","desk": "61000_9","winAmount": 0,"bullet": 10000,"earn": 0,"fishKind": 43,"fishID": 72862,"bulletID": 0,"ticketId": 0,"bulletID2": "4e259727-e6fd-4c47-953d-d5e4f04d5c63","ticketId2": "4e259727-e6fd-4c47-953d-d5e4f04d5c63","currentWallet": 105512344,"description": "Bet result - win","status": "WIN","isAuto": false,"fireType": 0},"userId": "user1"},"playSessionId": "b997ddf4-a119-4835-a816-d8daa92f80de","userId": "user1","userType": "USER","timeUTC": 1622530171611,"kafkaInfo": { "key": "default","offset": 2625748626,"partition": 0,"timestamp": 1622530171611,"topic": "staging-fish"}}
    ;
    const fish_log_raw_message = {message : fish_log};
    const fish_log_expected = 
    {
        "rawMsg": fish_log_raw_message,
        "msg": {"serviceId":"1990","sessionId":"b997ddf4-a119-4835-a816-d8daa92f80de","sessionStatus":"lose","fishStatus":"win","sessionType":"bullet","timestamp":1622530171611,"userId":"user1","totalBullet":1,"refFishId":43,"winAmount":0,"betAmount":10000,"winloss":-10000,"tableType":"vip","tableId":"61000_9","fireType":0,"metaData":{},"userType":"user","displayName":"USER 1","userBrand":"xxx","betIdsAggs":[{"betId":"90","count":1}],"fishIds":[43],"winFishDetails":[{"fishId":43,"winAmount":0,"betId":90,"betAmount":10000}],"jpWinAmount":0,"godzillaInfo":null,"gameKind":"3","jpWinIds":[],"totalDragonBall":null,"isFinishedDragon":false,"eventSanta":null,"eventNewYearInfo":{"gold":[],"lixi":[],"lixiCount":0},"isAuto":false,"isSkipped":false,"formatVersion":"0-0","userInfo":{"userId":"user1","userType":"user","userBrand":"xxx","displayName":"USER 1"},"betInfo":[{"betId":90,"type":"bullet","unitAmount":10000,"amount":10000,"fishId":43,"fishCount":1}],"winInfo":[]},
        "transformVersion":"1.0",
        "_isValid":true
    }
    
    const fish_log_output = await FishResultV0.build(fish_log, fish_log_raw_message);
    const fish_log_output_cloned = JSON.parse(JSON.stringify(fish_log_output));
    
    compareRawMessage(fish_log_output, fish_log_raw_message);

    const differences = diff(fish_log_output_cloned, fish_log_expected);

    if (differences) {
        runTestFail(SERVICE,funcName,differences);
    }

    testModelFish(fish_log_output, SERVICE, funcName);

    runTestSuccess(SERVICE,funcName);
}
async function testNormalBet_Bomb_43_Lose() {
    const funcName = `${SERVICE}${arguments.callee.name}`;
    const fish_log = {"logType":"GameResult","requestType":"Command","category":"fish","service":"ktf_1990","internal":"1990","action":"Bet","logInfo":{"result":{"playSessionId":"e1d985e0-e07d-46d6-a00e-6e172204c49e","betAmt":1000,"betId":50,"godzillaRound":"","payout":600,"multiplier":1,"fcate":"special-fish","skillBetAmt":0,"gameServerID":"61000","gameServerKind":"3","desk":"61000_9","winAmount":0,"bullet":1000,"earn":0,"fishKind":43,"fishID":103955,"bulletID":0,"ticketId":0,"bulletID2":"85839228-f3e5-41c4-81db-110088db2c4e","ticketId2":"85839228-f3e5-41c4-81db-110088db2c4e","currentWallet":1518385751,"description":"Bet result - lose","status":"LOSE","isAuto":false,"fireType":1},"userId":"user1"},"playSessionId":"e1d985e0-e07d-46d6-a00e-6e172204c49e","userId":"user1","userType":"USER","timeUTC":1622544746517};
    const fish_log_raw_message = {message : fish_log};
    const fish_log_expected = 
    {
        "rawMsg": fish_log_raw_message,
        "msg": {"serviceId":"1990","sessionId":"e1d985e0-e07d-46d6-a00e-6e172204c49e","sessionStatus":"lose","fishStatus":"lose","sessionType":"bullet","timestamp":1622544746517,"userId":"user1","totalBullet":1,"refFishId":43,"winAmount":0,"betAmount":1000,"winloss":-1000,"tableType":"vip","tableId":"61000_9","fireType":1,"metaData":{},"userType":"user","displayName":"USER 1","userBrand":"xxx","betIdsAggs":[{"betId":"50","count":1}],"fishIds":[43],"winFishDetails":[],"jpWinAmount":0,"godzillaInfo":null,"gameKind":"3","jpWinIds":[],"totalDragonBall":null,"isFinishedDragon":false,"eventSanta":null,"eventNewYearInfo":{"gold":[],"lixi":[],"lixiCount":0},"isAuto":false,"isSkipped":false,"formatVersion":"0-0","userInfo":{"userId":"user1","userType":"user","userBrand":"xxx","displayName":"USER 1"},"betInfo":[{"betId":50,"type":"bullet","unitAmount":1000,"amount":1000,"fishId":43,"fishCount":1}],"winInfo":[]},
        "transformVersion":"1.0",
        "_isValid":true
    }
    
    const fish_log_output = await FishResultV0.build(fish_log, fish_log_raw_message);
    const fish_log_output_cloned = JSON.parse(JSON.stringify(fish_log_output));
    
    compareRawMessage(fish_log_output, fish_log_raw_message);

    const differences = diff(fish_log_output_cloned, fish_log_expected);

    if (differences) {
        runTestFail(SERVICE,funcName,differences);
    }

    testModelFish(fish_log_output, SERVICE, funcName);

    runTestSuccess(SERVICE,funcName);
}
async function testNormalBet_Laser_27_Win() {
    const funcName = `${SERVICE}${arguments.callee.name}`;
    const fish_log = { "logType": "GameResult","requestType": "Command","category": "fish","service": "ktf_1990","internal": "1990","action": "Bet","logInfo": { "result": { "playSessionId": "a80ba3b2-b60b-48bf-a52f-ad5291776059","betAmt": 10000,"betId": 90,"godzillaRound": "","payout": 350,"multiplier": 1,"fcate": "special-fish","skillBetAmt": 0,"gameServerID": "61000","gameServerKind": "3","desk": "61000_9","winAmount": 0,"bullet": 10000,"earn": 0,"fishKind": 27,"fishID": 82416,"bulletID": 0,"ticketId": 0,"bulletID2": "031b7253-f0eb-4620-a3f2-ee394e3103dd","ticketId2": "031b7253-f0eb-4620-a3f2-ee394e3103dd","currentWallet": 82630000,"description": "Bet result - win","status": "WIN","isAuto": false,"fireType": 0},"userId": "user1"},"playSessionId": "a80ba3b2-b60b-48bf-a52f-ad5291776059","userId": "user1","userType": "USER","timeUTC": 1622533709371,"kafkaInfo": { "key": "default","offset": 2625797292,"partition": 0,"timestamp": 1622533709371,"topic": "staging-fish"}};
    const fish_log_raw_message = {message : fish_log};
    const fish_log_expected = 
    {
        "rawMsg": fish_log_raw_message,
        "msg": {"serviceId":"1990","sessionId":"a80ba3b2-b60b-48bf-a52f-ad5291776059","sessionStatus":"lose","fishStatus":"win","sessionType":"bullet","timestamp":1622533709371,"userId":"user1","totalBullet":1,"refFishId":27,"winAmount":0,"betAmount":10000,"winloss":-10000,"tableType":"vip","tableId":"61000_9","fireType":0,"metaData":{},"userType":"user","displayName":"USER 1","userBrand":"xxx","betIdsAggs":[{"betId":"90","count":1}],"fishIds":[27],"winFishDetails":[{"fishId":27,"winAmount":0,"betId":90,"betAmount":10000}],"jpWinAmount":0,"godzillaInfo":null,"gameKind":"3","jpWinIds":[],"totalDragonBall":null,"isFinishedDragon":false,"eventSanta":null,"eventNewYearInfo":{"gold":[],"lixi":[],"lixiCount":0},"isAuto":false,"isSkipped":false,"formatVersion":"0-0","userInfo":{"userId":"user1","userType":"user","userBrand":"xxx","displayName":"USER 1"},"betInfo":[{"betId":90,"type":"bullet","unitAmount":10000,"amount":10000,"fishId":27,"fishCount":1}],"winInfo":[]},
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
async function testNormalBet_Laser_27_Lose() {
    const funcName = `${SERVICE}${arguments.callee.name}`;
    const fish_log = { "logType": "GameResult","requestType": "Command","category": "fish","service": "ktf_1990","internal": "1990","action": "Bet","logInfo": { "result": { "playSessionId": "f702c999-33e0-4ae7-87b1-5c6980769615","betAmt": 10000,"betId": 90,"godzillaRound": "","payout": 350,"multiplier": 1,"fcate": "special-fish","skillBetAmt": 0,"gameServerID": "61000","gameServerKind": "3","desk": "61000_9","winAmount": 0,"bullet": 10000,"earn": 0,"fishKind": 27,"fishID": 72003,"bulletID": 0,"ticketId": 0,"bulletID2": "211be2a1-a95d-4275-8134-3675312783a2","ticketId2": "211be2a1-a95d-4275-8134-3675312783a2","currentWallet": 101252344,"description": "Bet result - lose","status": "LOSE","isAuto": false,"fireType": 0},"userId": "user1"},"playSessionId": "f702c999-33e0-4ae7-87b1-5c6980769615","userId": "user1","userType": "USER","timeUTC": 1622529698981,"kafkaInfo": { "key": "default","offset": 2625743596,"partition": 0,"timestamp": 1622529698981,"topic": "staging-fish"}};
    const fish_log_raw_message = {message : fish_log};
    const fish_log_expected = 
    {
        "rawMsg": fish_log_raw_message,
        "msg": {"serviceId":"1990","sessionId":"f702c999-33e0-4ae7-87b1-5c6980769615","sessionStatus":"lose","fishStatus":"lose","sessionType":"bullet","timestamp":1622529698981,"userId":"user1","totalBullet":1,"refFishId":27,"winAmount":0,"betAmount":10000,"winloss":-10000,"tableType":"vip","tableId":"61000_9","fireType":0,"metaData":{},"userType":"user","displayName":"USER 1","userBrand":"xxx","betIdsAggs":[{"betId":"90","count":1}],"fishIds":[27],"winFishDetails":[],"jpWinAmount":0,"godzillaInfo":null,"gameKind":"3","jpWinIds":[],"totalDragonBall":null,"isFinishedDragon":false,"eventSanta":null,"eventNewYearInfo":{"gold":[],"lixi":[],"lixiCount":0},"isAuto":false,"isSkipped":false,"formatVersion":"0-0","userInfo":{"userId":"user1","userType":"user","userBrand":"xxx","displayName":"USER 1"},"betInfo":[{"betId":90,"type":"bullet","unitAmount":10000,"amount":10000,"fishId":27,"fishCount":1}],"winInfo":[]},
        "transformVersion":"1.0",
        "_isValid":true
    }
    
    const fish_log_output = await FishResultV0.build(fish_log, fish_log_raw_message);
    const fish_log_output_cloned = JSON.parse(JSON.stringify(fish_log_output));
    
    compareRawMessage(fish_log_output, fish_log_raw_message);

    const differences = diff(fish_log_output_cloned, fish_log_expected);

    if (differences) {
        runTestFail(SERVICE,funcName,differences);
    }

    testModelFish(fish_log_output, SERVICE, funcName);

    runTestSuccess(SERVICE,funcName);
}

async function test_Bomb_Skill() {
    const funcName = `${SERVICE}${arguments.callee.name}`;
    const fish_log = { "logType": "GameResult","requestType": "SkillResult","category": "fish","service": "ktf_1990","internal": "1990","action": "Bet","logInfo": { "result": { "betAmount": 0,"skillBetId": 90,"skillBetAmount": 10000,"skillEffect": "Boom (Ngu loi)","fishKind": 43,"fishes": [ { "winAmount": 20000,"payout": 2,"fishId": 73227,"fishKind": 0,"status": "win","randNumber": 5275112,"ratioWin": 100000000},{ "winAmount": 20000,"payout": 2,"fishId": 73228,"fishKind": 0,"status": "win","randNumber": 94037418,"ratioWin": 100000000},{ "winAmount": 20000,"payout": 2,"fishId": 73229,"fishKind": 0,"status": "win","randNumber": 97035481,"ratioWin": 100000000},{ "winAmount": 20000,"payout": 2,"fishId": 73230,"fishKind": 0,"status": "win","randNumber": 60792428,"ratioWin": 100000000},{ "winAmount": 20000,"payout": 2,"fishId": 73231,"fishKind": 0,"status": "win","randNumber": 4657359,"ratioWin": 100000000},{ "winAmount": 20000,"payout": 2,"fishId": 73232,"fishKind": 0,"status": "win","randNumber": 96688443,"ratioWin": 100000000},{ "winAmount": 20000,"payout": 2,"fishId": 73233,"fishKind": 0,"status": "win","randNumber": 70772792,"ratioWin": 100000000},{ "winAmount": 20000,"payout": 2,"fishId": 73234,"fishKind": 0,"status": "win","randNumber": 86934495,"ratioWin": 100000000},{ "winAmount": 20000,"payout": 2,"fishId": 73235,"fishKind": 0,"status": "win","randNumber": 26243576,"ratioWin": 100000000},{ "winAmount": 20000,"payout": 2,"fishId": 73236,"fishKind": 0,"status": "win","randNumber": 52335506,"ratioWin": 100000000},{ "winAmount": 20000,"payout": 2,"fishId": 73237,"fishKind": 0,"status": "win","randNumber": 311523,"ratioWin": 100000000},{ "winAmount": 20000,"payout": 2,"fishId": 73238,"fishKind": 0,"status": "win","randNumber": 28204622,"ratioWin": 100000000},{ "winAmount": 50000,"payout": 5,"fishId": 73239,"fishKind": 3,"status": "win","randNumber": 22048614,"ratioWin": 100000000},{ "winAmount": 50000,"payout": 5,"fishId": 73240,"fishKind": 3,"status": "win","randNumber": 97004403,"ratioWin": 100000000},{ "winAmount": 50000,"payout": 5,"fishId": 73241,"fishKind": 3,"status": "win","randNumber": 97557618,"ratioWin": 100000000},{ "winAmount": 50000,"payout": 5,"fishId": 73242,"fishKind": 3,"status": "win","randNumber": 30303366,"ratioWin": 100000000},{ "winAmount": 50000,"payout": 5,"fishId": 73243,"fishKind": 3,"status": "win","randNumber": 34467578,"ratioWin": 100000000},{ "winAmount": 50000,"payout": 5,"fishId": 73244,"fishKind": 3,"status": "win","randNumber": 39698089,"ratioWin": 100000000},{ "winAmount": 90000,"payout": 9,"fishId": 73245,"fishKind": 7,"status": "win","randNumber": 81118147,"ratioWin": 100000000},{ "winAmount": 90000,"payout": 9,"fishId": 73246,"fishKind": 7,"status": "win","randNumber": 34727114,"ratioWin": 100000000},{ "winAmount": 90000,"payout": 9,"fishId": 73247,"fishKind": 7,"status": "win","randNumber": 25883930,"ratioWin": 100000000},{ "winAmount": 90000,"payout": 9,"fishId": 73248,"fishKind": 7,"status": "win","randNumber": 35697234,"ratioWin": 100000000},{ "winAmount": 100000,"payout": 10,"fishId": 73249,"fishKind": 8,"status": "win","randNumber": 90942049,"ratioWin": 100000000},{ "winAmount": 100000,"payout": 10,"fishId": 73250,"fishKind": 8,"status": "win","randNumber": 34980884,"ratioWin": 100000000},{ "winAmount": 100000,"payout": 10,"fishId": 73251,"fishKind": 8,"status": "win","randNumber": 79225932,"ratioWin": 100000000},{ "winAmount": 100000,"payout": 10,"fishId": 73252,"fishKind": 8,"status": "win","randNumber": 74428843,"ratioWin": 100000000},{ "winAmount": 0,"payout": 30,"fishId": 73222,"fishKind": 17,"status": "lose","randNumber": 34660865,"ratioWin": 4886731},{ "winAmount": 0,"payout": 30,"fishId": 73225,"fishKind": 17,"status": "lose","randNumber": 5057507,"ratioWin": 4886731},{ "winAmount": 0,"payout": 50,"fishId": 73104,"fishKind": 16,"status": "lose","randNumber": 77878391,"ratioWin": 4886731},{ "winAmount": 0,"payout": 50,"fishId": 73197,"fishKind": 16,"status": "lose","randNumber": 51404354,"ratioWin": 4886731},{ "winAmount": 0,"payout": 50,"fishId": 73253,"fishKind": 16,"status": "lose","randNumber": 11477675,"ratioWin": 4886731},{ "winAmount": 0,"payout": 60,"fishId": 73156,"fishKind": 15,"status": "lose","randNumber": 46674896,"ratioWin": 4886731},{ "winAmount": 0,"payout": 80,"fishId": 73198,"fishKind": 18,"status": "lose","randNumber": 37256652,"ratioWin": 4886731},{ "winAmount": 0,"payout": 80,"fishId": 73224,"fishKind": 18,"status": "lose","randNumber": 97351019,"ratioWin": 4886731},{ "winAmount": 1000000,"payout": 100,"fishId": 73148,"fishKind": 19,"status": "win","randNumber": 743699,"ratioWin": 4886731},{ "winAmount": 0,"payout": 100,"fishId": 73254,"fishKind": 19,"status": "lose","randNumber": 52745339,"ratioWin": 4886731},{ "winAmount": 0,"payout": 120,"fishId": 73190,"fishKind": 20,"status": "lose","randNumber": 76912693,"ratioWin": 4886731},{ "winAmount": 0,"payout": 140,"fishId": 73191,"fishKind": 20,"status": "lose","randNumber": 31669543,"ratioWin": 4886731},{ "winAmount": 0,"payout": 150,"fishId": 73192,"fishKind": 21,"status": "lose","randNumber": 53345742,"ratioWin": 4886731},{ "winAmount": 0,"payout": 150,"fishId": 73193,"fishKind": 21,"status": "lose","randNumber": 67772020,"ratioWin": 4886731},{ "winAmount": 0,"payout": 180,"fishId": 73194,"fishKind": 22,"status": "lose","randNumber": 94614128,"ratioWin": 4886731},{ "winAmount": 0,"payout": 220,"fishId": 73195,"fishKind": 23,"status": "lose","randNumber": 27785390,"ratioWin": 4886731},{ "winAmount": 0,"payout": 300,"fishId": 73196,"fishKind": 25,"status": "lose","randNumber": 64363535,"ratioWin": 4886731},{ "winAmount": 0,"payout": 300,"fishId": 73256,"fishKind": 25,"status": "lose","randNumber": 83015629,"ratioWin": 4886731},{ "winAmount": 0,"payout": 400,"fishId": 73088,"fishKind": 24,"status": "lose","randNumber": 10449867,"ratioWin": 4886731},{ "winAmount": 0,"payout": 500,"fishId": 73255,"fishKind": 24,"status": "lose","randNumber": 95190417,"ratioWin": 4886731},{ "winAmount": 100000,"payout": 10,"fishId": 73257,"fishKind": 8,"status": "win","randNumber": 89905550,"ratioWin": 100000000},{ "winAmount": 50000,"payout": 5,"fishId": 73258,"fishKind": 3,"status": "win","randNumber": 64087164,"ratioWin": 100000000},{ "winAmount": 40000,"payout": 4,"fishId": 73259,"fishKind": 2,"status": "win","randNumber": 34893390,"ratioWin": 100000000}],"gameServerKind": "3","desk": "61000_9","winAmount": 2490000,"bulletID2": "66bfa833-d01f-4631-9ada-6da63ab9450d","ticketId2": "66bfa833-d01f-4631-9ada-6da63ab9450d","status": "win","isAuto": false,"fireType": 0}},"playSessionId": "b997ddf4-a119-4835-a816-d8daa92f80de","userId": "user1","userType": "USER","timeUTC": 1622530328099,"kafkaInfo": { "key": "default","offset": 2625750967,"partition": 0,"timestamp": 1622530328099,"topic": "staging-fish"}};
    const fish_log_raw_message = {message : fish_log};
    const fish_log_expected = 
    {
        "rawMsg": fish_log_raw_message,
        "msg": {"serviceId":"1990","sessionId":"b997ddf4-a119-4835-a816-d8daa92f80de","sessionStatus":"win","fishStatus":"win","sessionType":"boom","timestamp":1622530328099,"userId":"user1","totalBullet":0,"refFishId":43,"winAmount":2490000,"betAmount":0,"winloss":2490000,"tableType":"vip","tableId":"61000_9","fireType":0,"metaData":{},"userType":"user","displayName":"USER 1","userBrand":"xxx","betIdsAggs":null,"fishIds":[0,0,0,0,0,0,0,0,0,0,0,0,3,3,3,3,3,3,7,7,7,7,8,8,8,8,17,17,16,16,16,15,18,18,19,19,20,20,21,21,22,23,25,25,24,24,8,3,2],"winFishDetails":[{"fishId":0,"winAmount":20000,"betId":"boom","betAmount":0},{"fishId":0,"winAmount":20000,"betId":"boom","betAmount":0},{"fishId":0,"winAmount":20000,"betId":"boom","betAmount":0},{"fishId":0,"winAmount":20000,"betId":"boom","betAmount":0},{"fishId":0,"winAmount":20000,"betId":"boom","betAmount":0},{"fishId":0,"winAmount":20000,"betId":"boom","betAmount":0},{"fishId":0,"winAmount":20000,"betId":"boom","betAmount":0},{"fishId":0,"winAmount":20000,"betId":"boom","betAmount":0},{"fishId":0,"winAmount":20000,"betId":"boom","betAmount":0},{"fishId":0,"winAmount":20000,"betId":"boom","betAmount":0},{"fishId":0,"winAmount":20000,"betId":"boom","betAmount":0},{"fishId":0,"winAmount":20000,"betId":"boom","betAmount":0},{"fishId":3,"winAmount":50000,"betId":"boom","betAmount":0},{"fishId":3,"winAmount":50000,"betId":"boom","betAmount":0},{"fishId":3,"winAmount":50000,"betId":"boom","betAmount":0},{"fishId":3,"winAmount":50000,"betId":"boom","betAmount":0},{"fishId":3,"winAmount":50000,"betId":"boom","betAmount":0},{"fishId":3,"winAmount":50000,"betId":"boom","betAmount":0},{"fishId":7,"winAmount":90000,"betId":"boom","betAmount":0},{"fishId":7,"winAmount":90000,"betId":"boom","betAmount":0},{"fishId":7,"winAmount":90000,"betId":"boom","betAmount":0},{"fishId":7,"winAmount":90000,"betId":"boom","betAmount":0},{"fishId":8,"winAmount":100000,"betId":"boom","betAmount":0},{"fishId":8,"winAmount":100000,"betId":"boom","betAmount":0},{"fishId":8,"winAmount":100000,"betId":"boom","betAmount":0},{"fishId":8,"winAmount":100000,"betId":"boom","betAmount":0},{"fishId":19,"winAmount":1000000,"betId":"boom","betAmount":0},{"fishId":8,"winAmount":100000,"betId":"boom","betAmount":0},{"fishId":3,"winAmount":50000,"betId":"boom","betAmount":0},{"fishId":2,"winAmount":40000,"betId":"boom","betAmount":0}],"jpWinAmount":0,"godzillaInfo":null,"gameKind":"3","jpWinIds":[],"totalDragonBall":null,"isFinishedDragon":false,"eventSanta":null,"eventNewYearInfo":{"gold":[],"lixi":[],"lixiCount":0},"isAuto":false,"isSkipped":false,"formatVersion":"0-0","userInfo":{"userId":"user1","userType":"user","userBrand":"xxx","displayName":"USER 1"},"betInfo":[{"betId":90,"type":"boom","unitAmount":10000,"amount":0,"fishId":"0","fishCount":12},{"betId":90,"type":"boom","unitAmount":10000,"amount":0,"fishId":"2","fishCount":1},{"betId":90,"type":"boom","unitAmount":10000,"amount":0,"fishId":"3","fishCount":7},{"betId":90,"type":"boom","unitAmount":10000,"amount":0,"fishId":"7","fishCount":4},{"betId":90,"type":"boom","unitAmount":10000,"amount":0,"fishId":"8","fishCount":5},{"betId":90,"type":"boom","unitAmount":10000,"amount":0,"fishId":"15","fishCount":1},{"betId":90,"type":"boom","unitAmount":10000,"amount":0,"fishId":"16","fishCount":3},{"betId":90,"type":"boom","unitAmount":10000,"amount":0,"fishId":"17","fishCount":2},{"betId":90,"type":"boom","unitAmount":10000,"amount":0,"fishId":"18","fishCount":2},{"betId":90,"type":"boom","unitAmount":10000,"amount":0,"fishId":"19","fishCount":2},{"betId":90,"type":"boom","unitAmount":10000,"amount":0,"fishId":"20","fishCount":2},{"betId":90,"type":"boom","unitAmount":10000,"amount":0,"fishId":"21","fishCount":2},{"betId":90,"type":"boom","unitAmount":10000,"amount":0,"fishId":"22","fishCount":1},{"betId":90,"type":"boom","unitAmount":10000,"amount":0,"fishId":"23","fishCount":1},{"betId":90,"type":"boom","unitAmount":10000,"amount":0,"fishId":"24","fishCount":2},{"betId":90,"type":"boom","unitAmount":10000,"amount":0,"fishId":"25","fishCount":2}],"winInfo":[{"betId":90,"type":"boom","fishId":"0","fishStatus":"win","unitAmount":20000,"amount":240000,"totalAmount":240000,"count":1,"fishCount":12},{"betId":90,"type":"boom","fishId":"2","fishStatus":"win","unitAmount":40000,"amount":40000,"totalAmount":40000,"count":1,"fishCount":1},{"betId":90,"type":"boom","fishId":"3","fishStatus":"win","unitAmount":50000,"amount":350000,"totalAmount":350000,"count":1,"fishCount":7},{"betId":90,"type":"boom","fishId":"7","fishStatus":"win","unitAmount":90000,"amount":360000,"totalAmount":360000,"count":1,"fishCount":4},{"betId":90,"type":"boom","fishId":"8","fishStatus":"win","unitAmount":100000,"amount":500000,"totalAmount":500000,"count":1,"fishCount":5},{"betId":90,"type":"boom","fishId":"19","fishStatus":"win","unitAmount":1000000,"amount":1000000,"totalAmount":1000000,"count":1,"fishCount":1},{"betId":90,"type":"bullet","fishId":43,"fishStatus":"win","unitAmount":2490000,"amount":2490000,"totalAmount":2490000,"count":1,"fishCount":1}]},
        "transformVersion":"1.0",
        "_isValid":true
    }
    
    const fish_log_output = await FishResultV0.build(fish_log, fish_log_raw_message);
    const fish_log_output_cloned = JSON.parse(JSON.stringify(fish_log_output));
    
    compareRawMessage(fish_log_output, fish_log_raw_message);

    const differences = diff(fish_log_output_cloned, fish_log_expected);

    if (differences) {
        runTestFail(SERVICE,funcName,differences);
    }

    testModelFish(fish_log_output, SERVICE, funcName);

    runTestSuccess(SERVICE,funcName);
}

async function test_Laser_Skill() {
    const funcName = `${SERVICE}${arguments.callee.name}`;
    const fish_log = { "logType": "GameResult","requestType": "SkillResult","category": "fish","service": "ktf_1990","internal": "1990","action": "Bet","logInfo": { "result": { "betAmount": 0,"skillBetId": 90,"skillBetAmount": 10000,"skillEffect": "Lazer","fishKind": 27,"fishes": [ { "winAmount": 30000,"payout": 3,"fishId": 85017,"fishKind": 1,"status": "win","randNumber": 11443728,"ratioWin": 100000000},{ "winAmount": 30000,"payout": 3,"fishId": 85019,"fishKind": 1,"status": "win","randNumber": 19512336,"ratioWin": 100000000},{ "winAmount": 30000,"payout": 3,"fishId": 85021,"fishKind": 1,"status": "win","randNumber": 95837539,"ratioWin": 100000000},{ "winAmount": 30000,"payout": 3,"fishId": 85023,"fishKind": 1,"status": "win","randNumber": 65461551,"ratioWin": 100000000},{ "winAmount": 30000,"payout": 3,"fishId": 85025,"fishKind": 1,"status": "win","randNumber": 9796701,"ratioWin": 100000000},{ "winAmount": 30000,"payout": 3,"fishId": 85057,"fishKind": 1,"status": "win","randNumber": 62632630,"ratioWin": 100000000},{ "winAmount": 30000,"payout": 3,"fishId": 85058,"fishKind": 1,"status": "win","randNumber": 16696804,"ratioWin": 100000000},{ "winAmount": 30000,"payout": 3,"fishId": 85059,"fishKind": 1,"status": "win","randNumber": 96678219,"ratioWin": 100000000},{ "winAmount": 30000,"payout": 3,"fishId": 85060,"fishKind": 1,"status": "win","randNumber": 54893323,"ratioWin": 100000000},{ "winAmount": 40000,"payout": 4,"fishId": 85028,"fishKind": 2,"status": "win","randNumber": 69992920,"ratioWin": 100000000},{ "winAmount": 40000,"payout": 4,"fishId": 85029,"fishKind": 2,"status": "win","randNumber": 98938078,"ratioWin": 100000000},{ "winAmount": 40000,"payout": 4,"fishId": 85030,"fishKind": 2,"status": "win","randNumber": 18670924,"ratioWin": 100000000},{ "winAmount": 40000,"payout": 4,"fishId": 85031,"fishKind": 2,"status": "win","randNumber": 71999965,"ratioWin": 100000000},{ "winAmount": 40000,"payout": 4,"fishId": 85033,"fishKind": 2,"status": "win","randNumber": 51483439,"ratioWin": 100000000},{ "winAmount": 40000,"payout": 4,"fishId": 85034,"fishKind": 2,"status": "win","randNumber": 41911127,"ratioWin": 100000000},{ "winAmount": 40000,"payout": 4,"fishId": 85035,"fishKind": 2,"status": "win","randNumber": 30577781,"ratioWin": 100000000},{ "winAmount": 70000,"payout": 7,"fishId": 85036,"fishKind": 5,"status": "win","randNumber": 41574010,"ratioWin": 100000000},{ "winAmount": 70000,"payout": 7,"fishId": 85037,"fishKind": 5,"status": "win","randNumber": 18442103,"ratioWin": 100000000},{ "winAmount": 70000,"payout": 7,"fishId": 85038,"fishKind": 5,"status": "win","randNumber": 49573088,"ratioWin": 100000000},{ "winAmount": 70000,"payout": 7,"fishId": 85039,"fishKind": 5,"status": "win","randNumber": 97741133,"ratioWin": 100000000},{ "winAmount": 70000,"payout": 7,"fishId": 85040,"fishKind": 5,"status": "win","randNumber": 1541633,"ratioWin": 100000000},{ "winAmount": 70000,"payout": 7,"fishId": 85041,"fishKind": 5,"status": "win","randNumber": 65184428,"ratioWin": 100000000},{ "winAmount": 80000,"payout": 8,"fishId": 85042,"fishKind": 6,"status": "win","randNumber": 6806876,"ratioWin": 100000000},{ "winAmount": 80000,"payout": 8,"fishId": 85043,"fishKind": 6,"status": "win","randNumber": 97823078,"ratioWin": 100000000},{ "winAmount": 0,"payout": 20,"fishId": 84956,"fishKind": 15,"status": "lose","randNumber": 45766055,"ratioWin": 2439759},{ "winAmount": 0,"payout": 30,"fishId": 85047,"fishKind": 14,"status": "lose","randNumber": 97879769,"ratioWin": 2439759},{ "winAmount": 0,"payout": 30,"fishId": 85052,"fishKind": 14,"status": "lose","randNumber": 63279286,"ratioWin": 2439759},{ "winAmount": 0,"payout": 30,"fishId": 85061,"fishKind": 14,"status": "lose","randNumber": 11938821,"ratioWin": 2439759},{ "winAmount": 0,"payout": 40,"fishId": 85053,"fishKind": 15,"status": "lose","randNumber": 98552648,"ratioWin": 2439759},{ "winAmount": 0,"payout": 50,"fishId": 84862,"fishKind": 16,"status": "lose","randNumber": 26974240,"ratioWin": 2439759},{ "winAmount": 0,"payout": 50,"fishId": 84950,"fishKind": 16,"status": "lose","randNumber": 89964373,"ratioWin": 2439759},{ "winAmount": 0,"payout": 50,"fishId": 84957,"fishKind": 16,"status": "lose","randNumber": 62884879,"ratioWin": 2439759},{ "winAmount": 0,"payout": 50,"fishId": 84986,"fishKind": 16,"status": "lose","randNumber": 98147337,"ratioWin": 2439759},{ "winAmount": 0,"payout": 50,"fishId": 85048,"fishKind": 15,"status": "lose","randNumber": 25868985,"ratioWin": 2439759},{ "winAmount": 0,"payout": 50,"fishId": 85049,"fishKind": 16,"status": "lose","randNumber": 87352409,"ratioWin": 2439759},{ "winAmount": 0,"payout": 60,"fishId": 84969,"fishKind": 15,"status": "lose","randNumber": 82235763,"ratioWin": 2439759},{ "winAmount": 0,"payout": 60,"fishId": 84992,"fishKind": 20,"status": "lose","randNumber": 96592181,"ratioWin": 2439759},{ "winAmount": 0,"payout": 100,"fishId": 84930,"fishKind": 24,"status": "lose","randNumber": 68996248,"ratioWin": 2439759},{ "winAmount": 0,"payout": 100,"fishId": 84932,"fishKind": 19,"status": "lose","randNumber": 68592798,"ratioWin": 2439759},{ "winAmount": 1000000,"payout": 100,"fishId": 84970,"fishKind": 19,"status": "win","randNumber": 174745,"ratioWin": 2439759},{ "winAmount": 0,"payout": 100,"fishId": 84975,"fishKind": 19,"status": "lose","randNumber": 51125292,"ratioWin": 2439759},{ "winAmount": 0,"payout": 100,"fishId": 84976,"fishKind": 19,"status": "lose","randNumber": 66162735,"ratioWin": 2439759},{ "winAmount": 0,"payout": 100,"fishId": 84987,"fishKind": 19,"status": "lose","randNumber": 14920964,"ratioWin": 2439759},{ "winAmount": 0,"payout": 120,"fishId": 84965,"fishKind": 20,"status": "lose","randNumber": 97580881,"ratioWin": 2439759},{ "winAmount": 0,"payout": 150,"fishId": 84945,"fishKind": 21,"status": "lose","randNumber": 15553804,"ratioWin": 2439759},{ "winAmount": 0,"payout": 150,"fishId": 84958,"fishKind": 21,"status": "lose","randNumber": 21872000,"ratioWin": 2439759},{ "winAmount": 0,"payout": 150,"fishId": 85013,"fishKind": 21,"status": "lose","randNumber": 99178392,"ratioWin": 2439759},{ "winAmount": 0,"payout": 150,"fishId": 85050,"fishKind": 21,"status": "lose","randNumber": 36801002,"ratioWin": 2439759},{ "winAmount": 0,"payout": 150,"fishId": 85062,"fishKind": 21,"status": "lose","randNumber": 33558874,"ratioWin": 2439759},{ "winAmount": 0,"payout": 180,"fishId": 84939,"fishKind": 22,"status": "lose","randNumber": 42776354,"ratioWin": 2439759},{ "winAmount": 0,"payout": 180,"fishId": 85055,"fishKind": 22,"status": "lose","randNumber": 52269157,"ratioWin": 2439759},{ "winAmount": 0,"payout": 180,"fishId": 85063,"fishKind": 20,"status": "lose","randNumber": 62355227,"ratioWin": 2439759},{ "winAmount": 0,"payout": 220,"fishId": 84816,"fishKind": 23,"status": "lose","randNumber": 42976515,"ratioWin": 2439759},{ "winAmount": 0,"payout": 220,"fishId": 85051,"fishKind": 23,"status": "lose","randNumber": 22827408,"ratioWin": 2439759},{ "winAmount": 0,"payout": 300,"fishId": 85054,"fishKind": 24,"status": "lose","randNumber": 18702470,"ratioWin": 2439759},{ "winAmount": 60000,"payout": 6,"fishId": 85065,"fishKind": 4,"status": "win","randNumber": 62660025,"ratioWin": 100000000}],"gameServerKind": "3","desk": "61000_9","winAmount": 2190000,"bulletID2": "32422b35-aa34-449d-9a24-6abb4ce0e246","ticketId2": "32422b35-aa34-449d-9a24-6abb4ce0e246","status": "win","isAuto": false,"fireType": 0}},"playSessionId": "ddc389ac-186e-412e-9878-bd175ef1961c","userId": "user1","userType": "USER","timeUTC": 1622534689981,"kafkaInfo": { "key": "default","offset": 2625807820,"partition": 0,"timestamp": 1622534689981,"topic": "staging-fish"}};
    const fish_log_raw_message = {message : fish_log};
    const fish_log_expected = 
    {
        "rawMsg": fish_log_raw_message,
        "msg": {"serviceId":"1990","sessionId":"ddc389ac-186e-412e-9878-bd175ef1961c","sessionStatus":"win","fishStatus":"win","sessionType":"lazer","timestamp":1622534689981,"userId":"user1","totalBullet":0,"refFishId":27,"winAmount":2190000,"betAmount":0,"winloss":2190000,"tableType":"vip","tableId":"61000_9","fireType":0,"metaData":{},"userType":"user","displayName":"USER 1","userBrand":"xxx","betIdsAggs":null,"fishIds":[1,1,1,1,1,1,1,1,1,2,2,2,2,2,2,2,5,5,5,5,5,5,6,6,15,14,14,14,15,16,16,16,16,15,16,15,20,24,19,19,19,19,19,20,21,21,21,21,21,22,22,20,23,23,24,4],"winFishDetails":[{"fishId":1,"winAmount":30000,"betId":"lazer","betAmount":0},{"fishId":1,"winAmount":30000,"betId":"lazer","betAmount":0},{"fishId":1,"winAmount":30000,"betId":"lazer","betAmount":0},{"fishId":1,"winAmount":30000,"betId":"lazer","betAmount":0},{"fishId":1,"winAmount":30000,"betId":"lazer","betAmount":0},{"fishId":1,"winAmount":30000,"betId":"lazer","betAmount":0},{"fishId":1,"winAmount":30000,"betId":"lazer","betAmount":0},{"fishId":1,"winAmount":30000,"betId":"lazer","betAmount":0},{"fishId":1,"winAmount":30000,"betId":"lazer","betAmount":0},{"fishId":2,"winAmount":40000,"betId":"lazer","betAmount":0},{"fishId":2,"winAmount":40000,"betId":"lazer","betAmount":0},{"fishId":2,"winAmount":40000,"betId":"lazer","betAmount":0},{"fishId":2,"winAmount":40000,"betId":"lazer","betAmount":0},{"fishId":2,"winAmount":40000,"betId":"lazer","betAmount":0},{"fishId":2,"winAmount":40000,"betId":"lazer","betAmount":0},{"fishId":2,"winAmount":40000,"betId":"lazer","betAmount":0},{"fishId":5,"winAmount":70000,"betId":"lazer","betAmount":0},{"fishId":5,"winAmount":70000,"betId":"lazer","betAmount":0},{"fishId":5,"winAmount":70000,"betId":"lazer","betAmount":0},{"fishId":5,"winAmount":70000,"betId":"lazer","betAmount":0},{"fishId":5,"winAmount":70000,"betId":"lazer","betAmount":0},{"fishId":5,"winAmount":70000,"betId":"lazer","betAmount":0},{"fishId":6,"winAmount":80000,"betId":"lazer","betAmount":0},{"fishId":6,"winAmount":80000,"betId":"lazer","betAmount":0},{"fishId":19,"winAmount":1000000,"betId":"lazer","betAmount":0},{"fishId":4,"winAmount":60000,"betId":"lazer","betAmount":0}],"jpWinAmount":0,"godzillaInfo":null,"gameKind":"3","jpWinIds":[],"totalDragonBall":null,"isFinishedDragon":false,"eventSanta":null,"eventNewYearInfo":{"gold":[],"lixi":[],"lixiCount":0},"isAuto":false,"isSkipped":false,"formatVersion":"0-0","userInfo":{"userId":"user1","userType":"user","userBrand":"xxx","displayName":"USER 1"},"betInfo":[{"betId":90,"type":"lazer","unitAmount":10000,"amount":0,"fishId":"1","fishCount":9},{"betId":90,"type":"lazer","unitAmount":10000,"amount":0,"fishId":"2","fishCount":7},{"betId":90,"type":"lazer","unitAmount":10000,"amount":0,"fishId":"4","fishCount":1},{"betId":90,"type":"lazer","unitAmount":10000,"amount":0,"fishId":"5","fishCount":6},{"betId":90,"type":"lazer","unitAmount":10000,"amount":0,"fishId":"6","fishCount":2},{"betId":90,"type":"lazer","unitAmount":10000,"amount":0,"fishId":"14","fishCount":3},{"betId":90,"type":"lazer","unitAmount":10000,"amount":0,"fishId":"15","fishCount":4},{"betId":90,"type":"lazer","unitAmount":10000,"amount":0,"fishId":"16","fishCount":5},{"betId":90,"type":"lazer","unitAmount":10000,"amount":0,"fishId":"19","fishCount":5},{"betId":90,"type":"lazer","unitAmount":10000,"amount":0,"fishId":"20","fishCount":3},{"betId":90,"type":"lazer","unitAmount":10000,"amount":0,"fishId":"21","fishCount":5},{"betId":90,"type":"lazer","unitAmount":10000,"amount":0,"fishId":"22","fishCount":2},{"betId":90,"type":"lazer","unitAmount":10000,"amount":0,"fishId":"23","fishCount":2},{"betId":90,"type":"lazer","unitAmount":10000,"amount":0,"fishId":"24","fishCount":2}],"winInfo":[{"betId":90,"type":"lazer","fishId":"1","fishStatus":"win","unitAmount":30000,"amount":270000,"totalAmount":270000,"count":1,"fishCount":9},{"betId":90,"type":"lazer","fishId":"2","fishStatus":"win","unitAmount":40000,"amount":280000,"totalAmount":280000,"count":1,"fishCount":7},{"betId":90,"type":"lazer","fishId":"4","fishStatus":"win","unitAmount":60000,"amount":60000,"totalAmount":60000,"count":1,"fishCount":1},{"betId":90,"type":"lazer","fishId":"5","fishStatus":"win","unitAmount":70000,"amount":420000,"totalAmount":420000,"count":1,"fishCount":6},{"betId":90,"type":"lazer","fishId":"6","fishStatus":"win","unitAmount":80000,"amount":160000,"totalAmount":160000,"count":1,"fishCount":2},{"betId":90,"type":"lazer","fishId":"19","fishStatus":"win","unitAmount":1000000,"amount":1000000,"totalAmount":1000000,"count":1,"fishCount":1},{"betId":90,"type":"bullet","fishId":27,"fishStatus":"win","unitAmount":2190000,"amount":2190000,"totalAmount":2190000,"count":1,"fishCount":1}]},
        "transformVersion":"1.0",
        "_isValid":true
    }
    
    const fish_log_output = await FishResultV0.build(fish_log, fish_log_raw_message);
    const fish_log_output_cloned = JSON.parse(JSON.stringify(fish_log_output));
    
    compareRawMessage(fish_log_output, fish_log_raw_message);

    const differences = diff(fish_log_output_cloned, fish_log_expected);

    if (differences) {
        runTestFail(SERVICE,funcName,differences);
    }

    testModelFish(fish_log_output, SERVICE, funcName);

    runTestSuccess(SERVICE,funcName);
}

async function testBetEndSessionGhostShipLose() {
    const funcName = `${SERVICE}${arguments.callee.name}`;
    const fish_log = { "logType": "GameResult","requestType": "GhostShipBetInfo","category": "fish","service": "ktf_1990","internal": "1990","action": "Bet","logInfo": { "schemaVersion": 2,"result": { "bulletKindCountMap": { "50": 18,"60": 2,"70": 2,"90": 2,"110": 2,"120": 2,"130": 247},"totalBetAmount": 24914000,"totalProgressiveAmount": 19931200,"winAmount": 0,"winPercentage": 0,"directWinAmount": 0,"directWinPercentage": 0,"partnerWinAmount": 0,"partnerWinPercentage": 0,"fishId": "ae7d5809-9d5f-4a1e-b009-88eca65840d1","latestBulletMultiple": 100000,"isKiller": false,"fishKind": 44,"desk": "61000_9","gameServerID": "61000","gameServerKind": "3","isAuto": false},"userId": "user1","deskId": "61000_9","gameServerID": "61000","gameServerKind": "3","stateLevel": 10},"playSessionId": "f38a1451-e616-4748-ba81-9e22178629b9","userId": "user1","userType": "USER","timeUTC": 1622602021861,"kafkaInfo": { "key": "default","offset": 2626147138,"partition": 0,"timestamp": 1622602021861,"topic": "staging-fish"}};
    const fish_log_raw_message = {message : fish_log};
    const fish_log_expected = 
    {
        "rawMsg": fish_log_raw_message,
        "msg": {"serviceId":"1990","sessionId":"f38a1451-e616-4748-ba81-9e22178629b9","sessionStatus":"lose","fishStatus":"lose","sessionType":"ghost-ship","timestamp":1622602021861,"userId":"user1","totalBullet":275,"refFishId":44,"winAmount":0,"betAmount":24914000,"winloss":-24914000,"tableType":"vip","tableId":"61000_9","fireType":0,"metaData":{"winPercentage":0},"userType":"user","displayName":"USER 1","userBrand":"xxx","betIdsAggs":[{"betId":"50","count":18},{"betId":"60","count":2},{"betId":"70","count":2},{"betId":"90","count":2},{"betId":"110","count":2},{"betId":"120","count":2},{"betId":"130","count":247}],"fishIds":[44],"winFishDetails":[],"jpWinAmount":0,"godzillaInfo":null,"ghostShipInfo":{"id":"ae7d5809-9d5f-4a1e-b009-88eca65840d1","level":10},"gameKind":"3","jpWinIds":[],"totalDragonBall":null,"isFinishedDragon":false,"eventSanta":null,"eventNewYearInfo":{"gold":[],"lixi":[],"lixiCount":0},"isAuto":false,"isSkipped":false,"formatVersion":"0-0","userInfo":{"userId":"user1","userType":"user","userBrand":"xxx","displayName":"USER 1"},"betInfo":[],"winInfo":[]},
        "transformVersion":"1.0",
        "_isValid":true
    }
    
    const fish_log_output = await FishResultV0.build(fish_log, fish_log_raw_message);
    const fish_log_output_cloned = JSON.parse(JSON.stringify(fish_log_output));
    
    compareRawMessage(fish_log_output, fish_log_raw_message);

    const differences = diff(fish_log_output_cloned, fish_log_expected);

    if (differences) {
        runTestFail(SERVICE,funcName,differences);
    }

    testModelFish(fish_log_output, SERVICE, funcName);

    runTestSuccess(SERVICE,funcName);
}

async function testBetEndSessionGhostShipWin() {
    const funcName = `${SERVICE}${arguments.callee.name}`;
    const fish_log = { "logType": "GameResult","requestType": "GhostShipBetInfo","category": "fish","service": "ktf_1990","internal": "1990","action": "Bet","logInfo": { "schemaVersion": 2,"result": { "bulletKindCountMap": { "130": 8},"totalBetAmount": 800000,"totalProgressiveAmount": 640000,"winAmount": 1640000,"winPercentage": 1,"directWinAmount": 820000,"directWinPercentage": 0.5,"partnerWinAmount": 820000,"partnerWinPercentage": 1,"fishId": "1e330a78-9494-4b2d-bd2f-e98c193112c1","latestBulletMultiple": 100000,"isKiller": true,"fishKind": 44,"desk": "61000_9","gameServerID": "61000","gameServerKind": "3","isAuto": false},"userId": "user1","deskId": "61000_9","gameServerID": "61000","gameServerKind": "3","stateLevel": 3},"playSessionId": "c41be5d4-960d-4864-9063-abf4e8c3e2bb","userId": "user1","userType": "USER","timeUTC": 1622602270419,"kafkaInfo": { "key": "default","offset": 2626149013,"partition": 0,"timestamp": 1622602270419,"topic": "staging-fish"}};
    const fish_log_raw_message = {message : fish_log};
    const fish_log_expected = 
    {
        "rawMsg": fish_log_raw_message,
        "msg": {"serviceId":"1990","sessionId":"c41be5d4-960d-4864-9063-abf4e8c3e2bb","sessionStatus":"win","fishStatus":"win","sessionType":"ghost-ship","timestamp":1622602270419,"userId":"user1","totalBullet":8,"refFishId":44,"winAmount":1640000,"betAmount":800000,"winloss":840000,"tableType":"vip","tableId":"61000_9","fireType":0,"metaData":{"winPercentage":1},"userType":"user","displayName":"USER 1","userBrand":"xxx","betIdsAggs":[{"betId":"130","count":8}],"fishIds":[44],"winFishDetails":[{"betAmount":0,"betId":"ghost-ship-kill","fishId":44,"winAmount":1640000}],"jpWinAmount":0,"godzillaInfo":null,"ghostShipInfo":{"id":"1e330a78-9494-4b2d-bd2f-e98c193112c1","level":3},"gameKind":"3","jpWinIds":[],"totalDragonBall":null,"isFinishedDragon":false,"eventSanta":null,"eventNewYearInfo":{"gold":[],"lixi":[],"lixiCount":0},"isAuto":false,"isSkipped":false,"formatVersion":"0-0","userInfo":{"userId":"user1","userType":"user","userBrand":"xxx","displayName":"USER 1"},"betInfo":[],"winInfo":[]},
        "transformVersion":"1.0",
        "_isValid":true
    }
    
    const fish_log_output = await FishResultV0.build(fish_log, fish_log_raw_message);
    const fish_log_output_cloned = JSON.parse(JSON.stringify(fish_log_output));
    
    compareRawMessage(fish_log_output, fish_log_raw_message);

    const differences = diff(fish_log_output_cloned, fish_log_expected);

    if (differences) {
        runTestFail(SERVICE,funcName,differences);
    }

    testModelFish(fish_log_output, SERVICE, funcName);

    runTestSuccess(SERVICE,funcName);
}

async function testNormalBetGodzilaLose() {
    const funcName = `${SERVICE}${arguments.callee.name}`;
    const fish_log = { "logType": "GameResult","requestType": "Command","category": "fish","service": "ktf_1990","internal": "1990","action": "Bet","logInfo": { "result": { "playSessionId": "e1d985e0-e07d-46d6-a00e-6e172204c49e","betAmt": 1000,"betId": 50,"godzillaRound": "c0f3b8f2-d713-44dd-bd5a-cf8372943bf3","payout": 0,"multiplier": 1,"fcate": "bossGodzilla","skillBetAmt": 0,"gameServerID": "61000","gameServerKind": "3","desk": "61000_9","winAmount": 0,"bullet": 1000,"earn": 0,"fishKind": 45,"fishID": 450000,"bulletID": 0,"ticketId": 0,"bulletID2": "0b3ea9ed-06ca-431b-ae51-fadd564e3275","ticketId2": "0b3ea9ed-06ca-431b-ae51-fadd564e3275","currentWallet": 1517833305,"description": "Bet result - lose","status": "LOSE","isAuto": false,"fireType": 1,"listFish": [ ],"typeWin": "","godzillaState": "Do Magma"},"userId": "user1"},"playSessionId": "e1d985e0-e07d-46d6-a00e-6e172204c49e","userId": "user1","userType": "USER","timeUTC": 1622544251136,"kafkaInfo": { "key": "default","offset": 2625913167,"partition": 0,"timestamp": 1622544251136,"topic": "staging-fish"}};
    const fish_log_raw_message = {message : fish_log};
    const fish_log_expected = 
    {
        "rawMsg": fish_log_raw_message,
        "msg": {"serviceId":"1990","sessionId":"e1d985e0-e07d-46d6-a00e-6e172204c49e","sessionStatus":"lose","fishStatus":"lose","sessionType":"bullet","timestamp":1622544251136,"userId":"user1","totalBullet":1,"refFishId":45,"winAmount":0,"betAmount":1000,"winloss":-1000,"tableType":"vip","tableId":"61000_9","fireType":1,"metaData":{},"userType":"user","displayName":"USER 1","userBrand":"xxx","betIdsAggs":[{"betId":"50","count":1}],"fishIds":[45],"winFishDetails":[],"jpWinAmount":0,"godzillaInfo":null,"gameKind":"3","jpWinIds":[],"totalDragonBall":null,"isFinishedDragon":false,"eventSanta":null,"eventNewYearInfo":{"gold":[],"lixi":[],"lixiCount":0},"isAuto":false,"isSkipped":false,"formatVersion":"0-0","userInfo":{"userId":"user1","userType":"user","userBrand":"xxx","displayName":"USER 1"},"betInfo":[{"betId":50,"type":"bullet","unitAmount":1000,"amount":1000,"fishId":45,"fishCount":1}],"winInfo":[]},
        "transformVersion":"1.0",
        "_isValid":true
    }
    
    const fish_log_output = await FishResultV0.build(fish_log, fish_log_raw_message);
    const fish_log_output_cloned = JSON.parse(JSON.stringify(fish_log_output));
    
    compareRawMessage(fish_log_output, fish_log_raw_message);

    const differences = diff(fish_log_output_cloned, fish_log_expected);

    if (differences) {
        runTestFail(SERVICE,funcName,differences);
    }

    testModelFish(fish_log_output, SERVICE, funcName);

    runTestSuccess(SERVICE,funcName);
}

async function testNormalBetGodzilaJackpotWin() {
    const funcName = `${SERVICE}${arguments.callee.name}`;
    const fish_log = { "logType": "GameResult","requestType": "Command","category": "fish","service": "ktf_1990","internal": "1990","action": "Bet","logInfo": { "result": { "playSessionId": "bfdf6550-c78e-4423-b95d-e8b52ef1c53f","betAmt": 100000,"betId": 130,"godzillaRound": "50939211-81c9-48ab-846c-6728f4a7b1fd","payout": 0,"multiplier": 1,"fcate": "bossGodzilla","skillBetAmt": 0,"gameServerID": "61000","gameServerKind": "3","desk": "61000_9","winAmount": 35280918,"bullet": 100000,"earn": 35280918,"fishKind": 45,"fishID": 450000,"bulletID": 0,"ticketId": 0,"bulletID2": "0eb4ae50-2b2c-4b32-acf9-67f216494724","ticketId2": "0eb4ae50-2b2c-4b32-acf9-67f216494724","currentWallet": 4834029669,"description": "Bet result - win","status": "WIN","isAuto": false,"fireType": 2,"listFish": [ ],"typeWin": "Jackpot","godzillaState": "Xanh","jackpotInfo": [ { "jackpotId": "TPDD1990_JP_GRAND","jackpotAmount": 35280918,"winTime": 1622617797000,"userId": "user1"}]},"userId": "user1"},"playSessionId": "bfdf6550-c78e-4423-b95d-e8b52ef1c53f","userId": "user1","userType": "USER","timeUTC": 1622617797476,"kafkaInfo": { "key": "default","offset": 2626218807,"partition": 0,"timestamp": 1622617797476,"topic": "staging-fish"}};
    const fish_log_raw_message = {message : fish_log};
    const fish_log_expected = 
    {
        "rawMsg": fish_log_raw_message,
        "msg": {"serviceId":"1990","sessionId":"bfdf6550-c78e-4423-b95d-e8b52ef1c53f","sessionStatus":"win","fishStatus":"win","sessionType":"bullet","timestamp":1622617797476,"userId":"user1","totalBullet":1,"refFishId":45,"winAmount":35280918,"betAmount":100000,"winloss":35180918,"tableType":"vip","tableId":"61000_9","fireType":2,"metaData":{},"userType":"user","displayName":"USER 1","userBrand":"xxx","betIdsAggs":[{"betId":"130","count":1}],"fishIds":[45],"winFishDetails":[{"fishId":45,"winAmount":35280918}],"jpWinAmount":35280918,"godzillaInfo":{"typeWin":"Jackpot"},"gameKind":"3","jpWinIds":["TPDD1990_JP_GRAND"],"totalDragonBall":null,"isFinishedDragon":false,"eventSanta":null,"eventNewYearInfo":{"gold":[],"lixi":[],"lixiCount":0},"isAuto":false,"isSkipped":false,"formatVersion":"0-0","userInfo":{"userId":"user1","userType":"user","userBrand":"xxx","displayName":"USER 1"},"betInfo":[{"betId":130,"type":"bullet","unitAmount":100000,"amount":100000,"fishId":45,"fishCount":1}],"winInfo":[{"betId":130,"type":"bullet","fishId":45,"fishStatus":"win","unitAmount":35280918,"amount":35280918,"totalAmount":35280918,"fishCount":1,"itemRewards":[],"totalRewardAmount":0}]},
        "transformVersion":"1.0",
        "_isValid":true
    }
    
    const fish_log_output = await FishResultV0.build(fish_log, fish_log_raw_message);
    const fish_log_output_cloned = JSON.parse(JSON.stringify(fish_log_output));
    
    compareRawMessage(fish_log_output, fish_log_raw_message);

    const differences = diff(fish_log_output_cloned, fish_log_expected);

    if (differences) {
        runTestFail(SERVICE,funcName,differences);
    }

    testModelFish(fish_log_output, SERVICE, funcName);

    runTestSuccess(SERVICE,funcName);
}

async function testNormalBetGodzilaCrystalWin() {
    const funcName = `${SERVICE}${arguments.callee.name}`;
    const fish_log = {"logType":"GameResult","requestType":"Command","category":"fish","service":"ktf_1990","internal":"1990","action":"Bet","logInfo":{"result":{"playSessionId":"494b2bbc-43e1-42fd-be56-6f74d87fb097","betAmt":100000,"betId":130,"godzillaRound":"5fa42e98-3a74-4f47-b442-46d4f78351aa","payout":0,"multiplier":1,"fcate":"bossGodzilla","skillBetAmt":0,"gameServerID":"61000","gameServerKind":"3","desk":"61000_9","winAmount":50000000,"bullet":100000,"earn":50000000,"fishKind":45,"fishID":450000,"bulletID":0,"ticketId":0,"bulletID2":"56eb969e-6af9-4daa-812c-7648417e9595","ticketId2":"56eb969e-6af9-4daa-812c-7648417e9595","currentWallet":6339829669,"description":"Bet result - lose","status":"LOSE","isAuto":true,"fireType":4,"listFish":[],"typeWin":"Crystal","godzillaState":"Xanh","factor":500},"userId":"user1"},"playSessionId":"494b2bbc-43e1-42fd-be56-6f74d87fb097","userId":"user1","userType":"USER","timeUTC":1622619840084,"kafkaInfo":{"key":"default","offset":2626242194,"partition":0,"timestamp":1622619840084,"topic":"staging-fish"}};
    const fish_log_raw_message = {message : fish_log};
    const fish_log_expected = 
    {
        "rawMsg": fish_log_raw_message,
        "msg": {"serviceId":"1990","sessionId":"494b2bbc-43e1-42fd-be56-6f74d87fb097","sessionStatus":"win","fishStatus":"lose","sessionType":"bullet","timestamp":1622619840084,"userId":"user1","totalBullet":1,"refFishId":45,"winAmount":50000000,"betAmount":100000,"winloss":49900000,"tableType":"vip","tableId":"61000_9","fireType":4,"metaData":{},"userType":"user","displayName":"USER 1","userBrand":"xxx","betIdsAggs":[{"betId":"130","count":1}],"fishIds":[45],"winFishDetails":[],"jpWinAmount":0,"godzillaInfo":{"typeWin":"Crystal","factor":500},"gameKind":"3","jpWinIds":[],"totalDragonBall":null,"isFinishedDragon":false,"eventSanta":null,"eventNewYearInfo":{"gold":[],"lixi":[],"lixiCount":0},"isAuto":true,"isSkipped":false,"formatVersion":"0-0","userInfo":{"userId":"user1","userType":"user","userBrand":"xxx","displayName":"USER 1"},"betInfo":[{"betId":130,"type":"bullet","unitAmount":100000,"amount":100000,"fishId":45,"fishCount":1}],"winInfo":[{"betId":130,"type":"bullet","fishId":45,"fishStatus":"lose","unitAmount":50000000,"amount":50000000,"totalAmount":50000000,"fishCount":1,"itemRewards":[],"totalRewardAmount":0}]},
        "transformVersion":"1.0",
        "_isValid":true
    }
    
    const fish_log_output = await FishResultV0.build(fish_log, fish_log_raw_message);
    const fish_log_output_cloned = JSON.parse(JSON.stringify(fish_log_output));
    
    compareRawMessage(fish_log_output, fish_log_raw_message);

    const differences = diff(fish_log_output_cloned, fish_log_expected);

    if (differences) {
        runTestFail(SERVICE,funcName,differences);
    }

    testModelFish(fish_log_output, SERVICE, funcName);

    runTestSuccess(SERVICE,funcName);
}

async function testNormalBetGodzilaPlasmaWin() {
    const funcName = `${SERVICE}${arguments.callee.name}`;
    const fish_log = { "logType": "GameResult","requestType": "Command","category": "fish","service": "ktf_1990","internal": "1990","action": "Bet","logInfo": { "result": { "playSessionId": "9657c857-0c53-41f1-b647-2a21726f522a","betAmt": 100000,"betId": 130,"godzillaRound": "c04ce4fb-47f1-4e57-b694-57ab994fa6c9","payout": 0,"multiplier": 1,"fcate": "bossGodzilla","skillBetAmt": 0,"gameServerID": "61000","gameServerKind": "3","desk": "61000_9","winAmount": 30000000,"bullet": 100000,"earn": 30000000,"fishKind": 45,"fishID": 450000,"bulletID": 0,"ticketId": 0,"bulletID2": "d289cc1f-bb24-4449-96ad-6a2403ab8e68","ticketId2": "d289cc1f-bb24-4449-96ad-6a2403ab8e68","currentWallet": 9791094456,"description": "Bet result - lose","status": "LOSE","isAuto": true,"fireType": 4,"listFish": [ { "winAmount": 400000,"fishKind": 2},{ "winAmount": 900000,"fishKind": 7},{ "winAmount": 200000,"fishKind": 0},{ "winAmount": 1000000,"fishKind": 8},{ "winAmount": 1800000,"fishKind": 11},{ "winAmount": 1800000,"fishKind": 11},{ "winAmount": 1000000,"fishKind": 8},{ "winAmount": 600000,"fishKind": 4},{ "winAmount": 1000000,"fishKind": 8},{ "winAmount": 1000000,"fishKind": 8},{ "winAmount": 900000,"fishKind": 7},{ "winAmount": 500000,"fishKind": 3},{ "winAmount": 600000,"fishKind": 4},{ "winAmount": 900000,"fishKind": 7},{ "winAmount": 500000,"fishKind": 3},{ "winAmount": 500000,"fishKind": 3},{ "winAmount": 1000000,"fishKind": 8},{ "winAmount": 600000,"fishKind": 4},{ "winAmount": 600000,"fishKind": 4},{ "winAmount": 1000000,"fishKind": 8},{ "winAmount": 900000,"fishKind": 7},{ "winAmount": 1500000,"fishKind": 10},{ "winAmount": 400000,"fishKind": 2},{ "winAmount": 500000,"fishKind": 3},{ "winAmount": 200000,"fishKind": 0},{ "winAmount": 1500000,"fishKind": 10},{ "winAmount": 800000,"fishKind": 6},{ "winAmount": 500000,"fishKind": 3},{ "winAmount": 600000,"fishKind": 4},{ "winAmount": 1000000,"fishKind": 8},{ "winAmount": 500000,"fishKind": 3},{ "winAmount": 500000,"fishKind": 3},{ "winAmount": 1200000,"fishKind": 9},{ "winAmount": 1000000,"fishKind": 8},{ "winAmount": 700000,"fishKind": 5},{ "winAmount": 1000000,"fishKind": 8},{ "winAmount": 200000,"fishKind": 0},{ "winAmount": 200000,"fishKind": 0}],"typeWin": "Plasma","godzillaState": "Xanh"},"userId": "user1"},"playSessionId": "9657c857-0c53-41f1-b647-2a21726f522a","userId": "user1","userType": "USER","timeUTC": 1622621392154,"kafkaInfo": { "key": "default","offset": 2626255751,"partition": 0,"timestamp": 1622621392154,"topic": "staging-fish"}};
    const fish_log_raw_message = {message : fish_log};
    const fish_log_expected = 
    {
        "rawMsg": fish_log_raw_message,
        "msg": {"serviceId":"1990","sessionId":"9657c857-0c53-41f1-b647-2a21726f522a","sessionStatus":"win","fishStatus":"lose","sessionType":"bullet","timestamp":1622621392154,"userId":"user1","totalBullet":1,"refFishId":45,"winAmount":30000000,"betAmount":100000,"winloss":29900000,"tableType":"vip","tableId":"61000_9","fireType":4,"metaData":{},"userType":"user","displayName":"USER 1","userBrand":"xxx","betIdsAggs":[{"betId":"130","count":1}],"fishIds":[2,7,0,8,11,11,8,4,8,8,7,3,4,7,3,3,8,4,4,8,7,10,2,3,0,10,6,3,4,8,3,3,9,8,5,8,0,0,45],"winFishDetails":[{"fishId":2,"winAmount":400000,"betId":"Plasma","betAmount":0},{"fishId":7,"winAmount":900000,"betId":"Plasma","betAmount":0},{"fishId":0,"winAmount":200000,"betId":"Plasma","betAmount":0},{"fishId":8,"winAmount":1000000,"betId":"Plasma","betAmount":0},{"fishId":11,"winAmount":1800000,"betId":"Plasma","betAmount":0},{"fishId":11,"winAmount":1800000,"betId":"Plasma","betAmount":0},{"fishId":8,"winAmount":1000000,"betId":"Plasma","betAmount":0},{"fishId":4,"winAmount":600000,"betId":"Plasma","betAmount":0},{"fishId":8,"winAmount":1000000,"betId":"Plasma","betAmount":0},{"fishId":8,"winAmount":1000000,"betId":"Plasma","betAmount":0},{"fishId":7,"winAmount":900000,"betId":"Plasma","betAmount":0},{"fishId":3,"winAmount":500000,"betId":"Plasma","betAmount":0},{"fishId":4,"winAmount":600000,"betId":"Plasma","betAmount":0},{"fishId":7,"winAmount":900000,"betId":"Plasma","betAmount":0},{"fishId":3,"winAmount":500000,"betId":"Plasma","betAmount":0},{"fishId":3,"winAmount":500000,"betId":"Plasma","betAmount":0},{"fishId":8,"winAmount":1000000,"betId":"Plasma","betAmount":0},{"fishId":4,"winAmount":600000,"betId":"Plasma","betAmount":0},{"fishId":4,"winAmount":600000,"betId":"Plasma","betAmount":0},{"fishId":8,"winAmount":1000000,"betId":"Plasma","betAmount":0},{"fishId":7,"winAmount":900000,"betId":"Plasma","betAmount":0},{"fishId":10,"winAmount":1500000,"betId":"Plasma","betAmount":0},{"fishId":2,"winAmount":400000,"betId":"Plasma","betAmount":0},{"fishId":3,"winAmount":500000,"betId":"Plasma","betAmount":0},{"fishId":0,"winAmount":200000,"betId":"Plasma","betAmount":0},{"fishId":10,"winAmount":1500000,"betId":"Plasma","betAmount":0},{"fishId":6,"winAmount":800000,"betId":"Plasma","betAmount":0},{"fishId":3,"winAmount":500000,"betId":"Plasma","betAmount":0},{"fishId":4,"winAmount":600000,"betId":"Plasma","betAmount":0},{"fishId":8,"winAmount":1000000,"betId":"Plasma","betAmount":0},{"fishId":3,"winAmount":500000,"betId":"Plasma","betAmount":0},{"fishId":3,"winAmount":500000,"betId":"Plasma","betAmount":0},{"fishId":9,"winAmount":1200000,"betId":"Plasma","betAmount":0},{"fishId":8,"winAmount":1000000,"betId":"Plasma","betAmount":0},{"fishId":5,"winAmount":700000,"betId":"Plasma","betAmount":0},{"fishId":8,"winAmount":1000000,"betId":"Plasma","betAmount":0},{"fishId":0,"winAmount":200000,"betId":"Plasma","betAmount":0},{"fishId":0,"winAmount":200000,"betId":"Plasma","betAmount":0}],"jpWinAmount":0,"godzillaInfo":{"typeWin":"Plasma"},"gameKind":"3","jpWinIds":[],"totalDragonBall":null,"isFinishedDragon":false,"eventSanta":null,"eventNewYearInfo":{"gold":[],"lixi":[],"lixiCount":0},"isAuto":true,"isSkipped":false,"formatVersion":"0-0","userInfo":{"userId":"user1","userType":"user","userBrand":"xxx","displayName":"USER 1"},"betInfo":[{"betId":130,"type":"bullet","unitAmount":100000,"amount":100000,"fishId":45,"fishCount":1}],"winInfo":[{"betId":130,"type":"bullet","fishId":45,"fishStatus":"lose","unitAmount":30000000,"amount":30000000,"totalAmount":30000000,"fishCount":1,"itemRewards":[],"totalRewardAmount":0}]},
        "transformVersion":"1.0",
        "_isValid":true
    }
    
    const fish_log_output = await FishResultV0.build(fish_log, fish_log_raw_message);
    const fish_log_output_cloned = JSON.parse(JSON.stringify(fish_log_output));
    
    compareRawMessage(fish_log_output, fish_log_raw_message);

    const differences = diff(fish_log_output_cloned, fish_log_expected);

    if (differences) {
        runTestFail(SERVICE,funcName,differences);
    }

    testModelFish(fish_log_output, SERVICE, funcName);

    runTestSuccess(SERVICE,funcName);
}

async function testNormalBetMinibossWin_ARMOR() {
    const funcName = `${SERVICE}${arguments.callee.name}`;
    const fish_log = { "logType": "GameResult","requestType": "Command","category": "fish","service": "ktf_1990","internal": "1990","action": "Bet","logInfo": { "result": { "playSessionId": "e1d985e0-e07d-46d6-a00e-6e172204c49e","betAmt": 1000,"betId": 50,"godzillaRound": "","payout": 150,"multiplier": 1,"fcate": "mini-boss","skillBetAmt": 0,"gameServerID": "61000","gameServerKind": "3","desk": "61000_9","winAmount": 4000,"bullet": 1000,"earn": 4000,"fishKind": 33,"fishID": 103008,"bulletID": 0,"ticketId": 0,"bulletID2": "c836ad6f-3c26-4125-911e-c8aaed1cd0c7","ticketId2": "c836ad6f-3c26-4125-911e-c8aaed1cd0c7","currentWallet": 1517712305,"description": "Bet result - win","status": "WIN","isAuto": false,"fireType": 1,"miniBossInfo": { "itemId": 1,"itemName": "ARMOR","itemMultiple": 4,"isKillMiniBoss": false,"bonusItems": [ ],"bonusFishes": 0}},"userId": "user1"},"playSessionId": "e1d985e0-e07d-46d6-a00e-6e172204c49e","userId": "user1","userType": "USER","timeUTC": 1622544441219,"kafkaInfo": { "key": "default","offset": 2625914038,"partition": 0,"timestamp": 1622544441219,"topic": "staging-fish"}};
    const fish_log_raw_message = {message : fish_log};
    const fish_log_expected = 
    {
        "rawMsg": fish_log_raw_message,
        "msg": {"serviceId":"1990","sessionId":"e1d985e0-e07d-46d6-a00e-6e172204c49e","sessionStatus":"win","fishStatus":"win","sessionType":"bullet","timestamp":1622544441219,"userId":"user1","totalBullet":1,"refFishId":33,"winAmount":4000,"betAmount":1000,"winloss":3000,"tableType":"vip","tableId":"61000_9","fireType":1,"metaData":{"miniBoss":{"itemId":1,"itemName":"ARMOR","itemMultiple":4,"isKillMiniBoss":false,"bonusItems":[],"bonusFishes":0}},"userType":"user","displayName":"USER 1","userBrand":"xxx","betIdsAggs":[{"betId":"50","count":1}],"fishIds":[33],"winFishDetails":[{"fishId":33,"winAmount":4000,"betId":50,"betAmount":1000}],"jpWinAmount":0,"godzillaInfo":null,"gameKind":"3","jpWinIds":[],"totalDragonBall":null,"isFinishedDragon":false,"miniBossInfo":{"itemId":1,"itemName":"ARMOR","itemMultiple":4,"isKillMiniBoss":false,"bonusItems":[],"bonusFishes":0},"eventSanta":null,"eventNewYearInfo":{"gold":[],"lixi":[],"lixiCount":0},"isAuto":false,"isSkipped":false,"formatVersion":"0-0","userInfo":{"userId":"user1","userType":"user","userBrand":"xxx","displayName":"USER 1"},"betInfo":[{"betId":50,"type":"bullet","unitAmount":1000,"amount":1000,"fishId":33,"fishCount":1}],"winInfo":[{"betId":50,"type":"bullet","fishId":33,"fishStatus":"win","unitAmount":4000,"amount":4000,"totalAmount":4000,"fishCount":1,"itemRewards":[{"id":"miniboss","name":"ARMOR","refItem":null,"bulletMultiple":4,"type":1,"unitAmount":1000,"amount":4000,"count":1}],"totalRewardAmount":4000}]},
        "transformVersion":"1.0",
        "_isValid":true
    }
    
    const fish_log_output = await FishResultV0.build(fish_log, fish_log_raw_message);
    const fish_log_output_cloned = JSON.parse(JSON.stringify(fish_log_output));
    
    compareRawMessage(fish_log_output, fish_log_raw_message);

    const differences = diff(fish_log_output_cloned, fish_log_expected);

    if (differences) {
        runTestFail(SERVICE,funcName,differences);
    }

    testModelFish(fish_log_output, SERVICE, funcName);

    runTestSuccess(SERVICE,funcName);
}

async function testNormalBetMinibossWin_HAND() {
    const funcName = `${SERVICE}${arguments.callee.name}`;
    const fish_log = { "logType": "GameResult","requestType": "Command","category": "fish","service": "ktf_1990","internal": "1990","action": "Bet","logInfo": { "result": { "playSessionId": "039f7063-7dbc-4e1c-8937-77dfc5e47a17","betAmt": 100000,"betId": 130,"godzillaRound": "","payout": 150,"multiplier": 1,"fcate": "mini-boss","skillBetAmt": 0,"gameServerID": "61000","gameServerKind": "3","desk": "61000_9","winAmount": 6000000,"bullet": 100000,"earn": 6000000,"fishKind": 33,"fishID": 183141,"bulletID": 0,"ticketId": 0,"bulletID2": "4764a5f6-abbc-4c97-9efa-b7ecc84a388c","ticketId2": "4764a5f6-abbc-4c97-9efa-b7ecc84a388c","currentWallet": 9862034156,"description": "Bet result - win","status": "WIN","isAuto": true,"fireType": 4,"miniBossInfo": { "itemId": 2,"itemName": "HAND","itemMultiple": 60,"isKillMiniBoss": false,"bonusItems": [ ],"bonusFishes": 0}},"userId": "user1"},"playSessionId": "039f7063-7dbc-4e1c-8937-77dfc5e47a17","userId": "user1","userType": "USER","timeUTC": 1622623789729,"kafkaInfo": { "key": "default","offset": 2626280679,"partition": 0,"timestamp": 1622623789729,"topic": "staging-fish"}};
    const fish_log_raw_message = {message : fish_log};
    const fish_log_expected = 
    {
        "rawMsg": fish_log_raw_message,
        "msg": {"serviceId":"1990","sessionId":"039f7063-7dbc-4e1c-8937-77dfc5e47a17","sessionStatus":"win","fishStatus":"win","sessionType":"bullet","timestamp":1622623789729,"userId":"user1","totalBullet":1,"refFishId":33,"winAmount":6000000,"betAmount":100000,"winloss":5900000,"tableType":"vip","tableId":"61000_9","fireType":4,"metaData":{"miniBoss":{"itemId":2,"itemName":"HAND","itemMultiple":60,"isKillMiniBoss":false,"bonusItems":[],"bonusFishes":0}},"userType":"user","displayName":"USER 1","userBrand":"xxx","betIdsAggs":[{"betId":"130","count":1}],"fishIds":[33],"winFishDetails":[{"fishId":33,"winAmount":6000000,"betId":130,"betAmount":100000}],"jpWinAmount":0,"godzillaInfo":null,"gameKind":"3","jpWinIds":[],"totalDragonBall":null,"isFinishedDragon":false,"miniBossInfo":{"itemId":2,"itemName":"HAND","itemMultiple":60,"isKillMiniBoss":false,"bonusItems":[],"bonusFishes":0},"eventSanta":null,"eventNewYearInfo":{"gold":[],"lixi":[],"lixiCount":0},"isAuto":true,"isSkipped":false,"formatVersion":"0-0","userInfo":{"userId":"user1","userType":"user","userBrand":"xxx","displayName":"USER 1"},"betInfo":[{"betId":130,"type":"bullet","unitAmount":100000,"amount":100000,"fishId":33,"fishCount":1}],"winInfo":[{"betId":130,"type":"bullet","fishId":33,"fishStatus":"win","unitAmount":6000000,"amount":6000000,"totalAmount":6000000,"fishCount":1,"itemRewards":[{"id":"miniboss","name":"HAND","refItem":null,"bulletMultiple":60,"type":2,"unitAmount":100000,"amount":6000000,"count":1}],"totalRewardAmount":6000000}]},
        "transformVersion":"1.0",
        "_isValid":true
    }
    
    const fish_log_output = await FishResultV0.build(fish_log, fish_log_raw_message);
    const fish_log_output_cloned = JSON.parse(JSON.stringify(fish_log_output));
    
    compareRawMessage(fish_log_output, fish_log_raw_message);

    const differences = diff(fish_log_output_cloned, fish_log_expected);

    if (differences) {
        runTestFail(SERVICE,funcName,differences);
    }

    testModelFish(fish_log_output, SERVICE, funcName);

    runTestSuccess(SERVICE,funcName);
}

async function testNormalBetMinibossWin_SHIELD() {
    const funcName = `${SERVICE}${arguments.callee.name}`;
    const fish_log = { "logType": "GameResult","requestType": "Command","category": "fish","service": "ktf_1990","internal": "1990","action": "Bet","logInfo": { "result": { "playSessionId": "039f7063-7dbc-4e1c-8937-77dfc5e47a17","betAmt": 100000,"betId": 130,"godzillaRound": "","payout": 150,"multiplier": 1,"fcate": "mini-boss","skillBetAmt": 0,"gameServerID": "61000","gameServerKind": "3","desk": "61000_9","winAmount": 12000000,"bullet": 100000,"earn": 12000000,"fishKind": 33,"fishID": 183141,"bulletID": 0,"ticketId": 0,"bulletID2": "92ecd750-f5fe-4338-b803-5430d74765bb","ticketId2": "92ecd750-f5fe-4338-b803-5430d74765bb","currentWallet": 9841734156,"description": "Bet result - win","status": "WIN","isAuto": true,"fireType": 4,"miniBossInfo": { "itemId": 5,"itemName": "SHIELD","itemMultiple": 120,"isKillMiniBoss": false,"bonusItems": [ ],"bonusFishes": 0}},"userId": "user1"},"playSessionId": "039f7063-7dbc-4e1c-8937-77dfc5e47a17","userId": "user1","userType": "USER","timeUTC": 1622623787165,"kafkaInfo": { "key": "default","offset": 2626280626,"partition": 0,"timestamp": 1622623787165,"topic": "staging-fish"}};
    const fish_log_raw_message = {message : fish_log};
    const fish_log_expected = 
    {
        "rawMsg": fish_log_raw_message,
        "msg": {"serviceId":"1990","sessionId":"039f7063-7dbc-4e1c-8937-77dfc5e47a17","sessionStatus":"win","fishStatus":"win","sessionType":"bullet","timestamp":1622623787165,"userId":"user1","totalBullet":1,"refFishId":33,"winAmount":12000000,"betAmount":100000,"winloss":11900000,"tableType":"vip","tableId":"61000_9","fireType":4,"metaData":{"miniBoss":{"itemId":5,"itemName":"SHIELD","itemMultiple":120,"isKillMiniBoss":false,"bonusItems":[],"bonusFishes":0}},"userType":"user","displayName":"USER 1","userBrand":"xxx","betIdsAggs":[{"betId":"130","count":1}],"fishIds":[33],"winFishDetails":[{"fishId":33,"winAmount":12000000,"betId":130,"betAmount":100000}],"jpWinAmount":0,"godzillaInfo":null,"gameKind":"3","jpWinIds":[],"totalDragonBall":null,"isFinishedDragon":false,"miniBossInfo":{"itemId":5,"itemName":"SHIELD","itemMultiple":120,"isKillMiniBoss":false,"bonusItems":[],"bonusFishes":0},"eventSanta":null,"eventNewYearInfo":{"gold":[],"lixi":[],"lixiCount":0},"isAuto":true,"isSkipped":false,"formatVersion":"0-0","userInfo":{"userId":"user1","userType":"user","userBrand":"xxx","displayName":"USER 1"},"betInfo":[{"betId":130,"type":"bullet","unitAmount":100000,"amount":100000,"fishId":33,"fishCount":1}],"winInfo":[{"betId":130,"type":"bullet","fishId":33,"fishStatus":"win","unitAmount":12000000,"amount":12000000,"totalAmount":12000000,"fishCount":1,"itemRewards":[{"id":"miniboss","name":"SHIELD","refItem":null,"bulletMultiple":120,"type":5,"unitAmount":100000,"amount":12000000,"count":1}],"totalRewardAmount":12000000}]},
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
        console.log(JSON.stringify(fish_log_output_cloned.msg));
        throw new Error('Test fail!');
    }

    testModelFish(fish_log_output, SERVICE, funcName);

    runTestSuccess(SERVICE,funcName);
}

async function testNormalBetMinibossWin_TRIDENT() {
    const funcName = `${SERVICE}${arguments.callee.name}`;
    const fish_log = { "logType": "GameResult","requestType": "Command","category": "fish","service": "ktf_1990","internal": "1990","action": "Bet","logInfo": { "result": { "playSessionId": "039f7063-7dbc-4e1c-8937-77dfc5e47a17","betAmt": 100000,"betId": 130,"godzillaRound": "","payout": 150,"multiplier": 1,"fcate": "mini-boss","skillBetAmt": 0,"gameServerID": "61000","gameServerKind": "3","desk": "61000_9","winAmount": 12000000,"bullet": 100000,"earn": 12000000,"fishKind": 33,"fishID": 183141,"bulletID": 0,"ticketId": 0,"bulletID2": "9d6350f1-f63d-41cc-89ad-21c5fda127ff","ticketId2": "9d6350f1-f63d-41cc-89ad-21c5fda127ff","currentWallet": 9854334156,"description": "Bet result - win","status": "WIN","isAuto": true,"fireType": 4,"miniBossInfo": { "itemId": 4,"itemName": "TRIDENT","itemMultiple": 120,"isKillMiniBoss": false,"bonusItems": [ ],"bonusFishes": 0}},"userId": "user1"},"playSessionId": "039f7063-7dbc-4e1c-8937-77dfc5e47a17","userId": "user1","userType": "USER","timeUTC": 1622623787833,"kafkaInfo": { "key": "default","offset": 2626280642,"partition": 0,"timestamp": 1622623787833,"topic": "staging-fish"}};
    const fish_log_raw_message = {message : fish_log};
    const fish_log_expected = 
    {
        "rawMsg": fish_log_raw_message,
        "msg": {"serviceId":"1990","sessionId":"039f7063-7dbc-4e1c-8937-77dfc5e47a17","sessionStatus":"win","fishStatus":"win","sessionType":"bullet","timestamp":1622623787833,"userId":"user1","totalBullet":1,"refFishId":33,"winAmount":12000000,"betAmount":100000,"winloss":11900000,"tableType":"vip","tableId":"61000_9","fireType":4,"metaData":{"miniBoss":{"itemId":4,"itemName":"TRIDENT","itemMultiple":120,"isKillMiniBoss":false,"bonusItems":[],"bonusFishes":0}},"userType":"user","displayName":"USER 1","userBrand":"xxx","betIdsAggs":[{"betId":"130","count":1}],"fishIds":[33],"winFishDetails":[{"fishId":33,"winAmount":12000000,"betId":130,"betAmount":100000}],"jpWinAmount":0,"godzillaInfo":null,"gameKind":"3","jpWinIds":[],"totalDragonBall":null,"isFinishedDragon":false,"miniBossInfo":{"itemId":4,"itemName":"TRIDENT","itemMultiple":120,"isKillMiniBoss":false,"bonusItems":[],"bonusFishes":0},"eventSanta":null,"eventNewYearInfo":{"gold":[],"lixi":[],"lixiCount":0},"isAuto":true,"isSkipped":false,"formatVersion":"0-0","userInfo":{"userId":"user1","userType":"user","userBrand":"xxx","displayName":"USER 1"},"betInfo":[{"betId":130,"type":"bullet","unitAmount":100000,"amount":100000,"fishId":33,"fishCount":1}],"winInfo":[{"betId":130,"type":"bullet","fishId":33,"fishStatus":"win","unitAmount":12000000,"amount":12000000,"totalAmount":12000000,"fishCount":1,"itemRewards":[{"id":"miniboss","name":"TRIDENT","refItem":null,"bulletMultiple":120,"type":4,"unitAmount":100000,"amount":12000000,"count":1}],"totalRewardAmount":12000000}]},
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
        console.log(JSON.stringify(fish_log_output_cloned.msg));
        throw new Error('Test fail!');
    }

    testModelFish(fish_log_output, SERVICE, funcName);

    runTestSuccess(SERVICE,funcName);
}

async function testNormalBetMinibossWin_GEM() {
    const funcName = `${SERVICE}${arguments.callee.name}`;
    const fish_log = {"logType":"GameResult","requestType":"Command","category":"fish","service":"ktf_1990","internal":"1990","action":"Bet","logInfo":{"result":{"playSessionId":"5fc53a7d-ac7c-4658-8a53-ef793b75dadd","betAmt":10000,"betId":90,"godzillaRound":"","payout":150,"multiplier":1,"fcate":"mini-boss","skillBetAmt":0,"gameServerID":"51030","gameServerKind":"1","desk":"51030_23","winAmount":5100000,"bullet":10000,"earn":5100000,"fishKind":33,"fishID":2469,"bulletID":0,"ticketId":0,"bulletID2":"53988dfe-d508-440e-93d1-f792fe8399ed","ticketId2":"53988dfe-d508-440e-93d1-f792fe8399ed","currentWallet":1865066889,"description":"Bet result - win","status":"WIN","isAuto":false,"fireType":2,"miniBossInfo":{"itemId":6,"itemName":"GEM","itemMultiple":150,"isKillMiniBoss":true,"bonusItems":[{"id":4,"name":"TRIDENT","multiple":120,"goldReward":1200000}],"bonusFishes":[{"multiple":40,"id":2452,"kind":37,"goldReward":400000},{"multiple":20,"id":2453,"kind":35,"goldReward":200000},{"multiple":20,"id":2454,"kind":35,"goldReward":200000},{"multiple":20,"id":2455,"kind":35,"goldReward":200000},{"multiple":80,"id":2456,"kind":34,"goldReward":800000},{"multiple":5,"id":2457,"kind":36,"goldReward":50000},{"multiple":5,"id":2458,"kind":36,"goldReward":50000},{"multiple":5,"id":2459,"kind":36,"goldReward":50000},{"multiple":5,"id":2460,"kind":36,"goldReward":50000},{"multiple":5,"id":2461,"kind":36,"goldReward":50000},{"multiple":5,"id":2462,"kind":36,"goldReward":50000},{"multiple":5,"id":2463,"kind":36,"goldReward":50000},{"multiple":5,"id":2464,"kind":36,"goldReward":50000},{"multiple":5,"id":2465,"kind":36,"goldReward":50000},{"multiple":5,"id":2466,"kind":36,"goldReward":50000},{"multiple":5,"id":2467,"kind":36,"goldReward":50000},{"multiple":5,"id":2468,"kind":36,"goldReward":50000}]}},"userId":"user1"},"playSessionId":"5fc53a7d-ac7c-4658-8a53-ef793b75dadd","userId":"user1","userType":"USER","timeUTC":1622629747332};
    const fish_log_raw_message = {message : fish_log};
    const fish_log_expected = 
    {
        "rawMsg": fish_log_raw_message,
        "msg": {"serviceId":"1990","sessionId":"5fc53a7d-ac7c-4658-8a53-ef793b75dadd","sessionStatus":"win","fishStatus":"win","sessionType":"bullet","timestamp":1622629747332,"userId":"user1","totalBullet":1,"refFishId":33,"winAmount":5100000,"betAmount":10000,"winloss":5090000,"tableType":"normal","tableId":"51030_23","fireType":2,"metaData":{"miniBoss":{"itemId":6,"itemName":"GEM","itemMultiple":150,"isKillMiniBoss":true,"bonusItems":[{"id":4,"name":"TRIDENT","multiple":120,"goldReward":1200000}],"bonusFishes":[{"multiple":40,"id":2452,"kind":37,"goldReward":400000},{"multiple":20,"id":2453,"kind":35,"goldReward":200000},{"multiple":20,"id":2454,"kind":35,"goldReward":200000},{"multiple":20,"id":2455,"kind":35,"goldReward":200000},{"multiple":80,"id":2456,"kind":34,"goldReward":800000},{"multiple":5,"id":2457,"kind":36,"goldReward":50000},{"multiple":5,"id":2458,"kind":36,"goldReward":50000},{"multiple":5,"id":2459,"kind":36,"goldReward":50000},{"multiple":5,"id":2460,"kind":36,"goldReward":50000},{"multiple":5,"id":2461,"kind":36,"goldReward":50000},{"multiple":5,"id":2462,"kind":36,"goldReward":50000},{"multiple":5,"id":2463,"kind":36,"goldReward":50000},{"multiple":5,"id":2464,"kind":36,"goldReward":50000},{"multiple":5,"id":2465,"kind":36,"goldReward":50000},{"multiple":5,"id":2466,"kind":36,"goldReward":50000},{"multiple":5,"id":2467,"kind":36,"goldReward":50000},{"multiple":5,"id":2468,"kind":36,"goldReward":50000}]}},"userType":"user","displayName":"USER 1","userBrand":"xxx","betIdsAggs":[{"betId":"90","count":1}],"fishIds":[33],"winFishDetails":[{"fishId":33,"winAmount":5100000,"betId":90,"betAmount":10000}],"jpWinAmount":0,"godzillaInfo":null,"gameKind":"1","jpWinIds":[],"totalDragonBall":null,"isFinishedDragon":false,"miniBossInfo":{"itemId":6,"itemName":"GEM","itemMultiple":150,"isKillMiniBoss":true,"bonusItems":[{"id":4,"name":"TRIDENT","multiple":120,"goldReward":1200000}],"bonusFishes":[{"multiple":40,"id":2452,"kind":37,"goldReward":400000},{"multiple":20,"id":2453,"kind":35,"goldReward":200000},{"multiple":20,"id":2454,"kind":35,"goldReward":200000},{"multiple":20,"id":2455,"kind":35,"goldReward":200000},{"multiple":80,"id":2456,"kind":34,"goldReward":800000},{"multiple":5,"id":2457,"kind":36,"goldReward":50000},{"multiple":5,"id":2458,"kind":36,"goldReward":50000},{"multiple":5,"id":2459,"kind":36,"goldReward":50000},{"multiple":5,"id":2460,"kind":36,"goldReward":50000},{"multiple":5,"id":2461,"kind":36,"goldReward":50000},{"multiple":5,"id":2462,"kind":36,"goldReward":50000},{"multiple":5,"id":2463,"kind":36,"goldReward":50000},{"multiple":5,"id":2464,"kind":36,"goldReward":50000},{"multiple":5,"id":2465,"kind":36,"goldReward":50000},{"multiple":5,"id":2466,"kind":36,"goldReward":50000},{"multiple":5,"id":2467,"kind":36,"goldReward":50000},{"multiple":5,"id":2468,"kind":36,"goldReward":50000}]},"eventSanta":null,"eventNewYearInfo":{"gold":[],"lixi":[],"lixiCount":0},"isAuto":false,"isSkipped":false,"formatVersion":"0-0","userInfo":{"userId":"user1","userType":"user","userBrand":"xxx","displayName":"USER 1"},"betInfo":[{"betId":90,"type":"bullet","unitAmount":10000,"amount":10000,"fishId":33,"fishCount":1}],"winInfo":[{"betId":90,"type":"bullet","fishId":33,"fishStatus":"win","unitAmount":5100000,"amount":5100000,"totalAmount":5100000,"fishCount":1,"itemRewards":[{"id":"miniboss","name":"GEM","refItem":null,"bulletMultiple":150,"type":6,"unitAmount":10000,"amount":1500000,"count":1},{"id":"miniboss","name":"TRIDENT","refItem":6,"bulletMultiple":120,"type":4,"unitAmount":10000,"amount":1200000,"count":1}],"totalRewardAmount":2700000}]},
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
        console.log(JSON.stringify(fish_log_output_cloned.msg));
        throw new Error('Test fail!');
    }

    testModelFish(fish_log_output, SERVICE, funcName);

    runTestSuccess(SERVICE,funcName);
}

async function testNewYearEvent_CollectPhao() {
    const funcName = `${SERVICE}${arguments.callee.name}`;
    const fish_log = {"logType":"GameResult","requestType":"Command","category":"fish","service":"ktf_1990","internal":"1990","action":"Bet","logInfo":{"result":{"playSessionId":"ab3dc858-d877-4bfe-943d-65754ad8a3fb","betAmt":100000,"betId":130,"godzillaRound":"","eventItem":{"id":"2af50752-6b55-4330-80d6-790f1197cfc3","type":"1990-new-year-event-22","status":"running","fishKind":24,"startTime":1637050190262,"endTime":1638080390262,"totalTime":1030200000,"wonItemId":1,"itemIds":[1,2,1,3,1,1,2,1,1,1],"itemCount":9},"payout":3,"multiplier":1,"fcate":"normal-fish","skillBetAmt":0,"gameServerID":"61000","gameServerKind":"3","desk":"61000_2","winAmount":0,"bullet":100000,"earn":0,"fishKind":1,"fishID":127147,"bulletID":0,"ticketId":0,"bulletID2":"4058d60b-13d6-4830-83e2-b5f183543699","ticketId2":"4058d60b-13d6-4830-83e2-b5f183543699","currentWallet":10408402009,"description":"Bet result - lose","status":"LOSE","isAuto":false,"fireType":0,"roundIndex":0,"roundTick":1638180280241,"cWallet":10408402009,"cJPAmt":30348530},"userId":"game_user124"},"playSessionId":"ab3dc858-d877-4bfe-943d-65754ad8a3fb","userId":"user1","userType":"USER","timeUTC":1638180309325};
    const fish_log_raw_message = {message : fish_log};
    const fish_log_expected = 
    {
        "rawMsg": fish_log_raw_message,
        "msg": {"serviceId":"1990","sessionId":"ab3dc858-d877-4bfe-943d-65754ad8a3fb","sessionStatus":"lose","fishStatus":"lose","sessionType":"bullet","timestamp":1638180309325,"userId":"user1","totalBullet":1,"refFishId":1,"winAmount":0,"betAmount":100000,"winloss":-100000,"tableType":"vip","tableId":"61000_2","fireType":0,"metaData":{"dotphaoEvent":{"type":"1990-new-year-event-22","status":"running","fishKind":24,"startTime":1637050190262,"endTime":1638080390262,"totalTime":1030200000,"wonItemId":1,"itemIds":[1,2,1,3,1,1,2,1,1,1],"itemCount":9}},"roundIndex":0,"roundStartTime":1638180280241,"userType":"user","displayName":"USER 1","userBrand":"xxx","betIdsAggs":[{"betId":"130","count":1}],"fishIds":[1],"winFishDetails":[],"jpWinAmount":0,"godzillaInfo":null,"gameKind":"3","jpWinIds":[],"totalDragonBall":null,"isFinishedDragon":false,"eventSanta":null,"eventNewYearInfo":{"gold":[],"lixi":[],"lixiCount":0},"isAuto":false,"isSkipped":false,"formatVersion":"0-0","userInfo":{"userId":"user1","userType":"user","userBrand":"xxx","displayName":"USER 1"},"betInfo":[{"betId":130,"type":"bullet","unitAmount":100000,"amount":100000,"fishId":1,"fishCount":1}],"winInfo":[{"betId":130,"type":"bullet","fishId":1,"fishStatus":"lose","unitAmount":0,"amount":0,"totalAmount":0,"fishCount":1,"itemRewards":[{"id":"1990-new-year-event-22-collect-phao","type":1,"unitAmount":0,"amount":0,"count":1}],"totalRewardAmount":0}]},
        "transformVersion":"1.0",
        "_isValid":true
    }
    
    const fish_log_output = await FishResultV0.build(fish_log, fish_log_raw_message);
    const fish_log_output_cloned = JSON.parse(JSON.stringify(fish_log_output));
    
    compareRawMessage(fish_log_output, fish_log_raw_message);

    const differences = diff(fish_log_output_cloned, fish_log_expected);

    if (differences) {
        console.log(JSON.stringify(fish_log_output_cloned.msg));
        throw new Error('Test fail!');
    }

    testModelFish(fish_log_output, SERVICE, funcName);

    runTestSuccess(SERVICE,funcName);
}

async function testNewYearEvent_DotPhao() {
    const funcName = `${SERVICE}${arguments.callee.name}`;
    const fish_log = {"logType":"MiniGameEvent","requestType":"1990_MiniGameEvent_NewYear","category":"fish","service":"ktf_1990","internal":"1990","action":"Bet","logInfo":{"result":{"goldReward":50000000,"goldBase":2500000,"bonusMultiple":2,"bonusItemInfo":{"value":2,"time":1637565839788},"listRewards":[{"id":"1","value":10000,"multiple":1,"time":1637565831675},{"id":"1","value":10000,"multiple":1,"time":1637565831675},{"id":"1","value":40000,"multiple":4,"time":1637565833790},{"id":"1","value":20000,"multiple":2,"time":1637565835762},{"id":"1","value":10000,"multiple":1,"time":1637565831675},{"id":"1","value":10000,"multiple":1,"time":1637565833790},{"id":"1","value":30000,"multiple":3,"time":1637565835762},{"id":"1","value":10000,"multiple":1,"time":1637565831675},{"id":"1","value":10000,"multiple":1,"time":1637565833790},{"id":"1","value":20000,"multiple":2,"time":1637565835762},{"id":"2","value":20000,"multiple":7,"time":1637565837783},{"id":"2","value":30000,"multiple":9,"time":1637565837785},{"id":"2","value":20000,"multiple":7,"time":1637565837783},{"id":"2","value":30000,"multiple":9,"time":1637565837785},{"id":"2","value":20000,"multiple":7,"time":1637565837783},{"id":"2","value":30000,"multiple":9,"time":1637565837785},{"id":"3","value":90000,"multiple":7,"time":1637565837789},{"id":"3","value":120000,"multiple":10,"time":1637565839788},{"id":"3","value":90000,"multiple":7,"time":1637565837789},{"id":"3","value":120000,"multiple":10,"time":1637565839788},{"id":"3","value":90000,"multiple":7,"time":1637565837789},{"id":"3","value":120000,"multiple":10,"time":1637565839788}],"value":0,"cellId":3,"playSessionId":0,"gameServerID":"3200","gameServerKind":0,"desk":0,"currentWallet":100769500,"env":2},"userId":"game_user174"},"playSessionId":0,"userId":"game_user174","userType":"USER","displayName":"Game user 174","timeUTC":1637565839789};
    const fish_log_raw_message = fish_log;
    const fish_log_expected = 
    {
        "rawMsg": fish_log_raw_message,
        "msg": {"eventId":"1990-new-year-event-22","timestamp":1637565839789,"serviceId":"1990","userId":"game_user174","tableType":"vip","betAmt":0,"winAmt":50000000,"type":{"subType1":2,"subType2":22},"sessionId":0,"metaData":{"displayName":"Game user 174","userType":"USER","listPhao":[{"id":"1","value":10000,"multiple":1,"time":1637565831675},{"id":"1","value":10000,"multiple":1,"time":1637565831675},{"id":"1","value":40000,"multiple":4,"time":1637565833790},{"id":"1","value":20000,"multiple":2,"time":1637565835762},{"id":"1","value":10000,"multiple":1,"time":1637565831675},{"id":"1","value":10000,"multiple":1,"time":1637565833790},{"id":"1","value":30000,"multiple":3,"time":1637565835762},{"id":"1","value":10000,"multiple":1,"time":1637565831675},{"id":"1","value":10000,"multiple":1,"time":1637565833790},{"id":"1","value":20000,"multiple":2,"time":1637565835762},{"id":"2","value":20000,"multiple":7,"time":1637565837783},{"id":"2","value":30000,"multiple":9,"time":1637565837785},{"id":"2","value":20000,"multiple":7,"time":1637565837783},{"id":"2","value":30000,"multiple":9,"time":1637565837785},{"id":"2","value":20000,"multiple":7,"time":1637565837783},{"id":"2","value":30000,"multiple":9,"time":1637565837785},{"id":"3","value":90000,"multiple":7,"time":1637565837789},{"id":"3","value":120000,"multiple":10,"time":1637565839788},{"id":"3","value":90000,"multiple":7,"time":1637565837789},{"id":"3","value":120000,"multiple":10,"time":1637565839788},{"id":"3","value":90000,"multiple":7,"time":1637565837789},{"id":"3","value":120000,"multiple":10,"time":1637565839788}],"goldBase":2500000,"bonusItemInfo":{"value":2,"time":1637565839788}}},
        "transformVersion":"1.0",
        "_isValid":true,
        "_isSkipped": false
    }
    
    const fish_log_output = await FishResultEventDotPhao.build(fish_log, fish_log_raw_message);
    const fish_log_output_cloned = JSON.parse(JSON.stringify(fish_log_output));
    
    //compareRawMessage(fish_log_output, fish_log_raw_message);

    const differences = diff(fish_log_output_cloned, fish_log_expected);

    if (differences) {
        console.log(JSON.stringify(fish_log_output.msg));
        runTestFail(SERVICE,funcName,differences);
    }

    //testModelFish(fish_log_output, SERVICE, funcName);

    runTestSuccess(SERVICE,funcName);
}

async function runTest() {
    console.log('\n===== Begin Unit Test Fish 1990 =====\n');

    await testNormalBetFishLose();
    await testNormalBetFishWin();

    // special skill
    await testNormalBet_Bomb_43_Win();
    await testNormalBet_Bomb_43_Lose();
    await testNormalBet_Laser_27_Win();
    await testNormalBet_Laser_27_Lose();

    await test_Bomb_Skill();
    await test_Laser_Skill();

    // ghost ship
    await testBetEndSessionGhostShipLose();
    await testBetEndSessionGhostShipWin();

    // godzila
    await testNormalBetGodzilaLose();
    await testNormalBetGodzilaJackpotWin();
    await testNormalBetGodzilaCrystalWin();
    await testNormalBetGodzilaPlasmaWin();

    // mininboss
    await testNormalBetMinibossWin_ARMOR();
    await testNormalBetMinibossWin_HAND();
    await testNormalBetMinibossWin_SHIELD();
    await testNormalBetMinibossWin_TRIDENT();
    await testNormalBetMinibossWin_GEM();

    // event new year
    await testNewYearEvent_CollectPhao();
    await testNewYearEvent_DotPhao();
}


// runTest();

module.exports = {
    runTest
}