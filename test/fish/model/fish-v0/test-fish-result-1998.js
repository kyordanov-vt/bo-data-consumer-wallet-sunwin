var diff = require('deep-diff');
const {
    compareRawMessage,
    runTestFail,
    runTestSuccess,
    testModelFish
} = require('../../../common/test-util');

const FishResultV0 = require('../../../../src/services/command/model/fish/fish-result.model');
const FishResultEventDapNieu = require('../../../../src/services/command/model/fish/fish-event-dap-nieu-result.model');
const userService = require('../../../../src/services/user-service');

userService.setCached({userId: 'user1', userType : 'USER', brandId : 'xxx', displayName : 'USER 1'});
const SERVICE = '1998';


async function testNormalBetFishLose() {
    const funcName = `${SERVICE}${arguments.callee.name}`;
    const fish_log  = {"logType":"GameResult","requestType":"Command","category":"fish","service":"ktf_1998","internal":"1998","action":"Bet","logInfo":{"result":{"playSessionId":"91dc7819-827e-4cf8-a6dd-6af6720488ec","betAmt":100000,"betId":130,"dragonRound":"","payout":6,"multiplier":1,"fcate":"normal-fish","skillBetAmt":0,"gameServerID":"6220","gameServerKind":"3","desk":"22109b74-e790-49cc-99d1-0a5d33834adf","winAmount":0,"bullet":100000,"earn":0,"fishKind":4,"fishID":34652,"bulletID":0,"ticketId":0,"bulletID2":"f9bec0df-90ee-4843-ac20-dfa86122f630","ticketId2":"f9bec0df-90ee-4843-ac20-dfa86122f630","currentWallet":8283562087,"description":"Bet result - lose","status":"LOSE","frTy":1,"cWallet":8283562087,"cJPAmt":"116106557.00000000280851964"},"userId":"user1"},"playSessionId":"91dc7819-827e-4cf8-a6dd-6af6720488ec","userId":"user1","userType":"USER","displayName":"USER 1","timeUTC":1622523029230,"kafkaInfo":{"key":"default","offset":2625732775,"partition":0,"timestamp":1622523029231,"topic":"staging-fish"}};
    const fish_log_raw_message = {message : fish_log};
    const fish_log_expected = 
    {
        "rawMsg": fish_log_raw_message,
        "msg": {"serviceId":"1998","sessionId":"91dc7819-827e-4cf8-a6dd-6af6720488ec","sessionStatus":"lose","fishStatus":"lose","sessionType":"bullet","timestamp":1622523029230,"userId":"user1","totalBullet":1,"refFishId":4,"winAmount":0,"betAmount":100000,"winloss":-100000,"tableType":"vip","tableId":"22109b74-e790-49cc-99d1-0a5d33834adf","fireType":1,"metaData":{},"userType":"user","displayName":"USER 1","userBrand":"unknown","betIdsAggs":[{"betId":"130","count":1}],"fishIds":[4],"winFishDetails":[],"jpWinAmount":0,"godzillaInfo":null,"gameKind":"3","jpWinIds":[],"dragonRound":"","totalDragonBall":null,"isFinishedDragon":false,"eventSanta":null,"eventNewYearInfo":{"gold":[],"lixi":[],"lixiCount":0},"isAuto":false,"isSkipped":false,"formatVersion":"0-0","userInfo":{"userId":"user1","userType":"user","userBrand":"unknown","displayName":"USER 1"},"betInfo":[{"betId":130,"type":"bullet","unitAmount":100000,"amount":100000,"fishId":4,"fishCount":1}],"winInfo":[]},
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
    const fish_log  = {"logType":"GameResult","requestType":"Command","category":"fish","service":"ktf_1998","internal":"1998","action":"Bet","logInfo":{"result":{"playSessionId":"91dc7819-827e-4cf8-a6dd-6af6720488ec","betAmt":100000,"betId":130,"dragonRound":"","payout":6,"multiplier":1,"fcate":"normal-fish","skillBetAmt":0,"gameServerID":"6220","gameServerKind":"3","desk":"22109b74-e790-49cc-99d1-0a5d33834adf","winAmount":600000,"bullet":100000,"earn":600000,"fishKind":4,"fishID":34639,"bulletID":0,"ticketId":0,"bulletID2":"e536bd21-9118-46a1-96ab-93484b3ff865","ticketId2":"e536bd21-9118-46a1-96ab-93484b3ff865","currentWallet":8283762087,"description":"Bet result - win","status":"WIN","frTy":1,"cWallet":8283762087,"cJPAmt":"116106557.00000000280851964"},"userId":"user1"},"playSessionId":"91dc7819-827e-4cf8-a6dd-6af6720488ec","userId":"user1","userType":"USER","displayName":"USER 1","timeUTC":1622523028880,"kafkaInfo":{"key":"default","offset":2625732773,"partition":0,"timestamp":1622523028880,"topic":"staging-fish"}};
    const fish_log_raw_message = {message : fish_log};
    const fish_log_expected = 
    {
        "rawMsg": fish_log_raw_message,
        "msg": {"serviceId":"1998","sessionId":"91dc7819-827e-4cf8-a6dd-6af6720488ec","sessionStatus":"win","fishStatus":"win","sessionType":"bullet","timestamp":1622523028880,"userId":"user1","totalBullet":1,"refFishId":4,"winAmount":600000,"betAmount":100000,"winloss":500000,"tableType":"vip","tableId":"22109b74-e790-49cc-99d1-0a5d33834adf","fireType":1,"metaData":{},"userType":"user","displayName":"USER 1","userBrand":"unknown","betIdsAggs":[{"betId":"130","count":1}],"fishIds":[4],"winFishDetails":[{"fishId":4,"winAmount":600000,"betId":130,"betAmount":100000}],"jpWinAmount":0,"godzillaInfo":null,"gameKind":"3","jpWinIds":[],"dragonRound":"","totalDragonBall":null,"isFinishedDragon":false,"eventSanta":null,"eventNewYearInfo":{"gold":[],"lixi":[],"lixiCount":0},"isAuto":false,"isSkipped":false,"formatVersion":"0-0","userInfo":{"userId":"user1","userType":"user","userBrand":"unknown","displayName":"USER 1"},"betInfo":[{"betId":130,"type":"bullet","unitAmount":100000,"amount":100000,"fishId":4,"fishCount":1}],"winInfo":[{"betId":130,"type":"bullet","fishId":4,"fishStatus":"win","unitAmount":600000,"amount":600000,"totalAmount":600000,"fishCount":1,"itemRewards":[],"totalRewardAmount":0}]},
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

async function testNormalBet_Bomb_43_Win() {
    const funcName = `${SERVICE}${arguments.callee.name}`;
    const fish_log  = {"logType":"GameResult","requestType":"Command","category":"fish","service":"ktf_1998","internal":"1998","action":"Bet","logInfo":{"result":{"playSessionId":"4c9cb2bc-6e8c-445a-b20d-14530fd77580","betAmt":1000,"betId":50,"dragonRound":"","payout":600,"multiplier":1,"fcate":"special-fish","skillBetAmt":0,"gameServerID":"6240","gameServerKind":"3","desk":"e69e5819-4b82-48d2-be19-b1cdc51683be","winAmount":0,"bullet":1000,"earn":0,"fishKind":43,"fishID":7422,"bulletID":0,"ticketId":0,"bulletID2":"e6a5193b-2f0c-4447-9814-0a0b656ba53b","ticketId2":"e6a5193b-2f0c-4447-9814-0a0b656ba53b","currentWallet":340506780,"description":"Bet result - win","status":"WIN","frTy":3,"cWallet":340506780,"cJPAmt":20000000},"userId":"user1"},"playSessionId":"4c9cb2bc-6e8c-445a-b20d-14530fd77580","userId":"user1","userType":"USER","displayName":"USER 1","timeUTC":1622546341738,"kafkaInfo":{"key":"default","offset":2625948216,"partition":0,"timestamp":1622546341738,"topic":"staging-fish"}};
    const fish_log_raw_message = {message : fish_log};
    const fish_log_expected = 
    {
        "rawMsg": fish_log_raw_message,
        "msg": {"serviceId":"1998","sessionId":"4c9cb2bc-6e8c-445a-b20d-14530fd77580","sessionStatus":"lose","fishStatus":"win","sessionType":"bullet","timestamp":1622546341738,"userId":"user1","totalBullet":1,"refFishId":43,"winAmount":0,"betAmount":1000,"winloss":-1000,"tableType":"vip","tableId":"e69e5819-4b82-48d2-be19-b1cdc51683be","fireType":3,"metaData":{},"userType":"user","displayName":"USER 1","userBrand":"unknown","betIdsAggs":[{"betId":"50","count":1}],"fishIds":[43],"winFishDetails":[{"fishId":43,"winAmount":0,"betId":50,"betAmount":1000}],"jpWinAmount":0,"godzillaInfo":null,"gameKind":"3","jpWinIds":[],"dragonRound":"","totalDragonBall":null,"isFinishedDragon":false,"eventSanta":null,"eventNewYearInfo":{"gold":[],"lixi":[],"lixiCount":0},"isAuto":false,"isSkipped":false,"formatVersion":"0-0","userInfo":{"userId":"user1","userType":"user","userBrand":"unknown","displayName":"USER 1"},"betInfo":[{"betId":50,"type":"bullet","unitAmount":1000,"amount":1000,"fishId":43,"fishCount":1}],"winInfo":[]},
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

async function testNormalBet_Bomb_43_Lose() {
    const funcName = `${SERVICE}${arguments.callee.name}`;
    const fish_log  = {"logType":"GameResult","requestType":"Command","category":"fish","service":"ktf_1998","internal":"1998","action":"Bet","logInfo":{"result":{"playSessionId":"14aefc09-c185-4977-a8f4-5d0807bf7c63","betAmt":1000,"betId":50,"dragonRound":"","payout":600,"multiplier":1,"fcate":"special-fish","skillBetAmt":0,"gameServerID":"6240","gameServerKind":"3","desk":"e69e5819-4b82-48d2-be19-b1cdc51683be","winAmount":0,"bullet":1000,"earn":0,"fishKind":43,"fishID":626,"bulletID":0,"ticketId":0,"bulletID2":"94f91985-87ed-4908-85d0-95e68b6a37f8","ticketId2":"94f91985-87ed-4908-85d0-95e68b6a37f8","currentWallet":343178780,"description":"Bet result - lose","status":"LOSE","frTy":3,"cWallet":343178780,"cJPAmt":20000000},"userId":"user1"},"playSessionId":"14aefc09-c185-4977-a8f4-5d0807bf7c63","userId":"user1","userType":"USER","displayName":"USER 1","timeUTC":1622523327970,"kafkaInfo":{"key":"default","offset":2625733479,"partition":0,"timestamp":1622523327970,"topic":"staging-fish"}};
    const fish_log_raw_message = {message : fish_log};
    const fish_log_expected = 
    {
        "rawMsg": fish_log_raw_message,
        "msg": {"serviceId":"1998","sessionId":"14aefc09-c185-4977-a8f4-5d0807bf7c63","sessionStatus":"lose","fishStatus":"lose","sessionType":"bullet","timestamp":1622523327970,"userId":"user1","totalBullet":1,"refFishId":43,"winAmount":0,"betAmount":1000,"winloss":-1000,"tableType":"vip","tableId":"e69e5819-4b82-48d2-be19-b1cdc51683be","fireType":3,"metaData":{},"userType":"user","displayName":"USER 1","userBrand":"unknown","betIdsAggs":[{"betId":"50","count":1}],"fishIds":[43],"winFishDetails":[],"jpWinAmount":0,"godzillaInfo":null,"gameKind":"3","jpWinIds":[],"dragonRound":"","totalDragonBall":null,"isFinishedDragon":false,"eventSanta":null,"eventNewYearInfo":{"gold":[],"lixi":[],"lixiCount":0},"isAuto":false,"isSkipped":false,"formatVersion":"0-0","userInfo":{"userId":"user1","userType":"user","userBrand":"unknown","displayName":"USER 1"},"betInfo":[{"betId":50,"type":"bullet","unitAmount":1000,"amount":1000,"fishId":43,"fishCount":1}],"winInfo":[]},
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

async function testNormalBet_Laser_27_Win() {
    const funcName = `${SERVICE}${arguments.callee.name}`;
    const fish_log  = {"logType":"GameResult","requestType":"Command","category":"fish","service":"ktf_1998","internal":"1998","action":"Bet","logInfo":{"result":{"playSessionId":"d6f6aa69-a12b-4c2f-a6c0-226cef9c2766","betAmt":100000,"betId":130,"dragonRound":"","payout":350,"multiplier":1,"fcate":"special-fish","skillBetAmt":0,"gameServerID":"6220","gameServerKind":"3","desk":"22109b74-e790-49cc-99d1-0a5d33834adf","winAmount":0,"bullet":100000,"earn":0,"fishKind":27,"fishID":38846,"bulletID":0,"ticketId":0,"bulletID2":"a9f4b6dc-2ef9-4733-8238-b57eea8a929c","ticketId2":"a9f4b6dc-2ef9-4733-8238-b57eea8a929c","currentWallet":8330762087,"description":"Bet result - win","status":"WIN","frTy":1,"cWallet":8330762087,"cJPAmt":"118132497.00000000280851964"},"userId":"user1"},"playSessionId":"d6f6aa69-a12b-4c2f-a6c0-226cef9c2766","userId":"user1","userType":"USER","displayName":"USER 1","timeUTC":1622530467702,"kafkaInfo":{"key":"default","offset":2625753250,"partition":0,"timestamp":1622530467702,"topic":"staging-fish"}};
    const fish_log_raw_message = {message : fish_log};
    const fish_log_expected = 
    {
        "rawMsg": fish_log_raw_message,
        "msg": {"serviceId":"1998","sessionId":"d6f6aa69-a12b-4c2f-a6c0-226cef9c2766","sessionStatus":"lose","fishStatus":"win","sessionType":"bullet","timestamp":1622530467702,"userId":"user1","totalBullet":1,"refFishId":27,"winAmount":0,"betAmount":100000,"winloss":-100000,"tableType":"vip","tableId":"22109b74-e790-49cc-99d1-0a5d33834adf","fireType":1,"metaData":{},"userType":"user","displayName":"USER 1","userBrand":"unknown","betIdsAggs":[{"betId":"130","count":1}],"fishIds":[27],"winFishDetails":[{"fishId":27,"winAmount":0,"betId":130,"betAmount":100000}],"jpWinAmount":0,"godzillaInfo":null,"gameKind":"3","jpWinIds":[],"dragonRound":"","totalDragonBall":null,"isFinishedDragon":false,"eventSanta":null,"eventNewYearInfo":{"gold":[],"lixi":[],"lixiCount":0},"isAuto":false,"isSkipped":false,"formatVersion":"0-0","userInfo":{"userId":"user1","userType":"user","userBrand":"unknown","displayName":"USER 1"},"betInfo":[{"betId":130,"type":"bullet","unitAmount":100000,"amount":100000,"fishId":27,"fishCount":1}],"winInfo":[]},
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
    const fish_log  = {"logType":"GameResult","requestType":"Command","category":"fish","service":"ktf_1998","internal":"1998","action":"Bet","logInfo":{"result":{"playSessionId":"4e448f75-e9e7-407e-88e2-2c822febb665","betAmt":10000,"betId":90,"dragonRound":"","payout":350,"multiplier":1,"fcate":"special-fish","skillBetAmt":0,"gameServerID":"6220","gameServerKind":"3","desk":"22109b74-e790-49cc-99d1-0a5d33834adf","winAmount":0,"bullet":10000,"earn":0,"fishKind":27,"fishID":34942,"bulletID":0,"ticketId":0,"bulletID2":"c56483c9-d1b7-462c-84e3-45995439b32c","ticketId2":"c56483c9-d1b7-462c-84e3-45995439b32c","currentWallet":725127000,"description":"Bet result - lose","status":"LOSE","frTy":1,"cWallet":725127000,"cJPAmt":"116178111.00000000280851964"},"userId":"user1"},"playSessionId":"4e448f75-e9e7-407e-88e2-2c822febb665","userId":"user1","userType":"USER","displayName":"USER 1","timeUTC":1622523308289,"kafkaInfo":{"key":"default","offset":2625733320,"partition":0,"timestamp":1622523308289,"topic":"staging-fish"}};
    const fish_log_raw_message = {message : fish_log};
    const fish_log_expected = 
    {
        "rawMsg": fish_log_raw_message,
        "msg": {"serviceId":"1998","sessionId":"4e448f75-e9e7-407e-88e2-2c822febb665","sessionStatus":"lose","fishStatus":"lose","sessionType":"bullet","timestamp":1622523308289,"userId":"user1","totalBullet":1,"refFishId":27,"winAmount":0,"betAmount":10000,"winloss":-10000,"tableType":"vip","tableId":"22109b74-e790-49cc-99d1-0a5d33834adf","fireType":1,"metaData":{},"userType":"user","displayName":"USER 1","userBrand":"unknown","betIdsAggs":[{"betId":"90","count":1}],"fishIds":[27],"winFishDetails":[],"jpWinAmount":0,"godzillaInfo":null,"gameKind":"3","jpWinIds":[],"dragonRound":"","totalDragonBall":null,"isFinishedDragon":false,"eventSanta":null,"eventNewYearInfo":{"gold":[],"lixi":[],"lixiCount":0},"isAuto":false,"isSkipped":false,"formatVersion":"0-0","userInfo":{"userId":"user1","userType":"user","userBrand":"unknown","displayName":"USER 1"},"betInfo":[{"betId":90,"type":"bullet","unitAmount":10000,"amount":10000,"fishId":27,"fishCount":1}],"winInfo":[]},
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

async function test_Bomb_Skill() {
    const funcName = `${SERVICE}${arguments.callee.name}`;
    const fish_log  = {"logType":"GameResult","requestType":"SkillResult","category":"fish","service":"ktf_1998","internal":"1998","action":"Bet","logInfo":{"result":{"betAmount":0,"skillBetId":130,"skillBetAmount":100000,"skillEffect":"Boom (Ngu loi)","fishKind":43,"fishes":[{"winAmount":300000,"payout":3,"fishId":733,"fishKind":1,"status":"win"},{"winAmount":300000,"payout":3,"fishId":734,"fishKind":1,"status":"win"},{"winAmount":300000,"payout":3,"fishId":747,"fishKind":1,"status":"win"},{"winAmount":300000,"payout":3,"fishId":748,"fishKind":1,"status":"win"},{"winAmount":300000,"payout":3,"fishId":749,"fishKind":1,"status":"win"},{"winAmount":300000,"payout":3,"fishId":750,"fishKind":1,"status":"win"},{"winAmount":300000,"payout":3,"fishId":751,"fishKind":1,"status":"win"},{"winAmount":300000,"payout":3,"fishId":765,"fishKind":1,"status":"win"},{"winAmount":300000,"payout":3,"fishId":766,"fishKind":1,"status":"win"},{"winAmount":300000,"payout":3,"fishId":767,"fishKind":1,"status":"win"},{"winAmount":400000,"payout":4,"fishId":735,"fishKind":2,"status":"win"},{"winAmount":400000,"payout":4,"fishId":736,"fishKind":2,"status":"win"},{"winAmount":400000,"payout":4,"fishId":753,"fishKind":2,"status":"win"},{"winAmount":400000,"payout":4,"fishId":754,"fishKind":2,"status":"win"},{"winAmount":400000,"payout":4,"fishId":768,"fishKind":2,"status":"win"},{"winAmount":400000,"payout":4,"fishId":769,"fishKind":2,"status":"win"},{"winAmount":400000,"payout":4,"fishId":770,"fishKind":2,"status":"win"},{"winAmount":400000,"payout":4,"fishId":771,"fishKind":2,"status":"win"},{"winAmount":500000,"payout":5,"fishId":722,"fishKind":3,"status":"win"},{"winAmount":500000,"payout":5,"fishId":737,"fishKind":3,"status":"win"},{"winAmount":500000,"payout":5,"fishId":755,"fishKind":3,"status":"win"},{"winAmount":500000,"payout":5,"fishId":772,"fishKind":3,"status":"win"},{"winAmount":500000,"payout":5,"fishId":773,"fishKind":3,"status":"win"},{"winAmount":500000,"payout":5,"fishId":774,"fishKind":3,"status":"win"},{"winAmount":600000,"payout":6,"fishId":678,"fishKind":4,"status":"win"},{"winAmount":600000,"payout":6,"fishId":738,"fishKind":4,"status":"win"},{"winAmount":600000,"payout":6,"fishId":746,"fishKind":4,"status":"win"},{"winAmount":600000,"payout":6,"fishId":756,"fishKind":4,"status":"win"},{"winAmount":600000,"payout":6,"fishId":764,"fishKind":4,"status":"win"},{"winAmount":600000,"payout":6,"fishId":775,"fishKind":4,"status":"win"},{"winAmount":1000000,"payout":10,"fishId":704,"fishKind":8,"status":"win"},{"winAmount":1000000,"payout":10,"fishId":739,"fishKind":8,"status":"win"},{"winAmount":2000000,"payout":20,"fishId":723,"fishKind":12,"status":"win"},{"winAmount":2000000,"payout":20,"fishId":760,"fishKind":12,"status":"win"},{"winAmount":2000000,"payout":20,"fishId":763,"fishKind":12,"status":"win"},{"winAmount":2000000,"payout":20,"fishId":778,"fishKind":12,"status":"win"},{"winAmount":0,"payout":30,"fishId":686,"fishKind":14,"status":"lose"},{"winAmount":0,"payout":30,"fishId":707,"fishKind":14,"status":"lose"},{"winAmount":0,"payout":30,"fishId":761,"fishKind":14,"status":"lose"},{"winAmount":0,"payout":30,"fishId":780,"fishKind":14,"status":"lose"},{"winAmount":0,"payout":50,"fishId":708,"fishKind":16,"status":"lose"},{"winAmount":5000000,"payout":50,"fishId":714,"fishKind":16,"status":"win"},{"winAmount":0,"payout":50,"fishId":730,"fishKind":16,"status":"lose"},{"winAmount":0,"payout":50,"fishId":741,"fishKind":16,"status":"lose"},{"winAmount":0,"payout":60,"fishId":743,"fishKind":20,"status":"lose"},{"winAmount":0,"payout":80,"fishId":672,"fishKind":18,"status":"lose"},{"winAmount":0,"payout":80,"fishId":742,"fishKind":20,"status":"lose"},{"winAmount":0,"payout":80,"fishId":762,"fishKind":18,"status":"lose"},{"winAmount":8000000,"payout":80,"fishId":781,"fishKind":18,"status":"win"},{"winAmount":0,"payout":140,"fishId":732,"fishKind":20,"status":"lose"},{"winAmount":0,"payout":220,"fishId":582,"fishKind":23,"status":"lose"},{"winAmount":22000000,"payout":220,"fishId":731,"fishKind":23,"status":"win"}],"gameServerKind":"3","desk":"cf1d1fd5-dde9-4c3a-8d78-06c3c38bb501","winAmount":57800000,"bulletID2":"2e4fd9af-d597-4ba6-ac7f-a6c88b412c83","ticketId2":"2e4fd9af-d597-4ba6-ac7f-a6c88b412c83","status":"win"}},"playSessionId":"029a97a8-dbd5-4a2a-9fe1-79b1175ecda2","userId":"user1","userType":"USER","displayName":"USER 1","timeUTC":1622531018848,"kafkaInfo":{"key":"default","offset":2625761736,"partition":0,"timestamp":1622531018848,"topic":"staging-fish"}};
    const fish_log_raw_message = {message : fish_log};
    const fish_log_expected = 
    {
        "rawMsg": fish_log_raw_message,
        "msg": {"serviceId":"1998","sessionId":"029a97a8-dbd5-4a2a-9fe1-79b1175ecda2","sessionStatus":"win","fishStatus":"win","sessionType":"boom","timestamp":1622531018848,"userId":"user1","totalBullet":0,"refFishId":43,"winAmount":57800000,"betAmount":0,"winloss":57800000,"tableType":"vip","tableId":"cf1d1fd5-dde9-4c3a-8d78-06c3c38bb501","fireType":0,"metaData":{},"userType":"user","displayName":"USER 1","userBrand":"unknown","betIdsAggs":null,"fishIds":[1,1,1,1,1,1,1,1,1,1,2,2,2,2,2,2,2,2,3,3,3,3,3,3,4,4,4,4,4,4,8,8,12,12,12,12,14,14,14,14,16,16,16,16,20,18,20,18,18,20,23,23],"winFishDetails":[{"fishId":1,"winAmount":300000,"betId":"boom","betAmount":0},{"fishId":1,"winAmount":300000,"betId":"boom","betAmount":0},{"fishId":1,"winAmount":300000,"betId":"boom","betAmount":0},{"fishId":1,"winAmount":300000,"betId":"boom","betAmount":0},{"fishId":1,"winAmount":300000,"betId":"boom","betAmount":0},{"fishId":1,"winAmount":300000,"betId":"boom","betAmount":0},{"fishId":1,"winAmount":300000,"betId":"boom","betAmount":0},{"fishId":1,"winAmount":300000,"betId":"boom","betAmount":0},{"fishId":1,"winAmount":300000,"betId":"boom","betAmount":0},{"fishId":1,"winAmount":300000,"betId":"boom","betAmount":0},{"fishId":2,"winAmount":400000,"betId":"boom","betAmount":0},{"fishId":2,"winAmount":400000,"betId":"boom","betAmount":0},{"fishId":2,"winAmount":400000,"betId":"boom","betAmount":0},{"fishId":2,"winAmount":400000,"betId":"boom","betAmount":0},{"fishId":2,"winAmount":400000,"betId":"boom","betAmount":0},{"fishId":2,"winAmount":400000,"betId":"boom","betAmount":0},{"fishId":2,"winAmount":400000,"betId":"boom","betAmount":0},{"fishId":2,"winAmount":400000,"betId":"boom","betAmount":0},{"fishId":3,"winAmount":500000,"betId":"boom","betAmount":0},{"fishId":3,"winAmount":500000,"betId":"boom","betAmount":0},{"fishId":3,"winAmount":500000,"betId":"boom","betAmount":0},{"fishId":3,"winAmount":500000,"betId":"boom","betAmount":0},{"fishId":3,"winAmount":500000,"betId":"boom","betAmount":0},{"fishId":3,"winAmount":500000,"betId":"boom","betAmount":0},{"fishId":4,"winAmount":600000,"betId":"boom","betAmount":0},{"fishId":4,"winAmount":600000,"betId":"boom","betAmount":0},{"fishId":4,"winAmount":600000,"betId":"boom","betAmount":0},{"fishId":4,"winAmount":600000,"betId":"boom","betAmount":0},{"fishId":4,"winAmount":600000,"betId":"boom","betAmount":0},{"fishId":4,"winAmount":600000,"betId":"boom","betAmount":0},{"fishId":8,"winAmount":1000000,"betId":"boom","betAmount":0},{"fishId":8,"winAmount":1000000,"betId":"boom","betAmount":0},{"fishId":12,"winAmount":2000000,"betId":"boom","betAmount":0},{"fishId":12,"winAmount":2000000,"betId":"boom","betAmount":0},{"fishId":12,"winAmount":2000000,"betId":"boom","betAmount":0},{"fishId":12,"winAmount":2000000,"betId":"boom","betAmount":0},{"fishId":16,"winAmount":5000000,"betId":"boom","betAmount":0},{"fishId":18,"winAmount":8000000,"betId":"boom","betAmount":0},{"fishId":23,"winAmount":22000000,"betId":"boom","betAmount":0}],"jpWinAmount":0,"godzillaInfo":null,"gameKind":"3","jpWinIds":[],"totalDragonBall":null,"isFinishedDragon":false,"eventSanta":null,"eventNewYearInfo":{"gold":[],"lixi":[],"lixiCount":0},"isAuto":false,"isSkipped":false,"formatVersion":"0-0","userInfo":{"userId":"user1","userType":"user","userBrand":"unknown","displayName":"USER 1"},"betInfo":[{"betId":130,"type":"boom","unitAmount":100000,"amount":0,"fishId":"1","fishCount":10},{"betId":130,"type":"boom","unitAmount":100000,"amount":0,"fishId":"2","fishCount":8},{"betId":130,"type":"boom","unitAmount":100000,"amount":0,"fishId":"3","fishCount":6},{"betId":130,"type":"boom","unitAmount":100000,"amount":0,"fishId":"4","fishCount":6},{"betId":130,"type":"boom","unitAmount":100000,"amount":0,"fishId":"8","fishCount":2},{"betId":130,"type":"boom","unitAmount":100000,"amount":0,"fishId":"12","fishCount":4},{"betId":130,"type":"boom","unitAmount":100000,"amount":0,"fishId":"14","fishCount":4},{"betId":130,"type":"boom","unitAmount":100000,"amount":0,"fishId":"16","fishCount":4},{"betId":130,"type":"boom","unitAmount":100000,"amount":0,"fishId":"18","fishCount":3},{"betId":130,"type":"boom","unitAmount":100000,"amount":0,"fishId":"20","fishCount":3},{"betId":130,"type":"boom","unitAmount":100000,"amount":0,"fishId":"23","fishCount":2}],"winInfo":[{"betId":130,"type":"boom","fishId":"1","fishStatus":"win","unitAmount":300000,"amount":3000000,"totalAmount":3000000,"count":1,"fishCount":10},{"betId":130,"type":"boom","fishId":"2","fishStatus":"win","unitAmount":400000,"amount":3200000,"totalAmount":3200000,"count":1,"fishCount":8},{"betId":130,"type":"boom","fishId":"3","fishStatus":"win","unitAmount":500000,"amount":3000000,"totalAmount":3000000,"count":1,"fishCount":6},{"betId":130,"type":"boom","fishId":"4","fishStatus":"win","unitAmount":600000,"amount":3600000,"totalAmount":3600000,"count":1,"fishCount":6},{"betId":130,"type":"boom","fishId":"8","fishStatus":"win","unitAmount":1000000,"amount":2000000,"totalAmount":2000000,"count":1,"fishCount":2},{"betId":130,"type":"boom","fishId":"12","fishStatus":"win","unitAmount":2000000,"amount":8000000,"totalAmount":8000000,"count":1,"fishCount":4},{"betId":130,"type":"boom","fishId":"16","fishStatus":"win","unitAmount":5000000,"amount":5000000,"totalAmount":5000000,"count":1,"fishCount":1},{"betId":130,"type":"boom","fishId":"18","fishStatus":"win","unitAmount":8000000,"amount":8000000,"totalAmount":8000000,"count":1,"fishCount":1},{"betId":130,"type":"boom","fishId":"23","fishStatus":"win","unitAmount":22000000,"amount":22000000,"totalAmount":22000000,"count":1,"fishCount":1},{"betId":130,"type":"bullet","fishId":43,"fishStatus":"win","unitAmount":57800000,"amount":57800000,"totalAmount":57800000,"count":1,"fishCount":1}]},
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

async function test_Laser_Skill() {
    const funcName = `${SERVICE}${arguments.callee.name}`;
    const fish_log  = {"logType":"GameResult","requestType":"SkillResult","category":"fish","service":"ktf_1998","internal":"1998","action":"Bet","logInfo":{"result":{"betAmount":0,"skillBetId":130,"skillBetAmount":100000,"skillEffect":"Lazer","fishKind":27,"fishes":[{"winAmount":400000,"payout":4,"fishId":182,"fishKind":2,"status":"win"},{"winAmount":400000,"payout":4,"fishId":184,"fishKind":2,"status":"win"},{"winAmount":400000,"payout":4,"fishId":196,"fishKind":2,"status":"win"},{"winAmount":600000,"payout":6,"fishId":174,"fishKind":4,"status":"win"},{"winAmount":800000,"payout":8,"fishId":186,"fishKind":6,"status":"win"},{"winAmount":1000000,"payout":10,"fishId":189,"fishKind":8,"status":"win"},{"winAmount":1800000,"payout":18,"fishId":191,"fishKind":11,"status":"win"},{"winAmount":0,"payout":30,"fishId":207,"fishKind":14,"status":"lose"},{"winAmount":0,"payout":50,"fishId":178,"fishKind":16,"status":"lose"},{"winAmount":0,"payout":80,"fishId":193,"fishKind":20,"status":"lose"},{"winAmount":0,"payout":80,"fishId":211,"fishKind":18,"status":"lose"},{"winAmount":0,"payout":180,"fishId":130,"fishKind":22,"status":"lose"},{"winAmount":0,"payout":200,"fishId":72,"fishKind":30,"status":"lose"},{"winAmount":0,"payout":220,"fishId":132,"fishKind":23,"status":"lose"},{"winAmount":200000,"payout":2,"fishId":212,"fishKind":0,"status":"win"},{"winAmount":600000,"payout":6,"fishId":213,"fishKind":4,"status":"win"},{"winAmount":500000,"payout":5,"fishId":214,"fishKind":3,"status":"win"},{"winAmount":500000,"payout":5,"fishId":215,"fishKind":3,"status":"win"},{"winAmount":1000000,"payout":10,"fishId":216,"fishKind":8,"status":"win"},{"winAmount":800000,"payout":8,"fishId":217,"fishKind":6,"status":"win"},{"winAmount":300000,"payout":3,"fishId":218,"fishKind":1,"status":"win"},{"winAmount":600000,"payout":6,"fishId":219,"fishKind":4,"status":"win"},{"winAmount":500000,"payout":5,"fishId":220,"fishKind":3,"status":"win"},{"winAmount":400000,"payout":4,"fishId":221,"fishKind":2,"status":"win"},{"winAmount":600000,"payout":6,"fishId":222,"fishKind":4,"status":"win"},{"winAmount":600000,"payout":6,"fishId":223,"fishKind":4,"status":"win"}],"gameServerKind":"3","desk":"cf1d1fd5-dde9-4c3a-8d78-06c3c38bb501","winAmount":12000000,"bulletID2":"a9f4b6dc-2ef9-4733-8238-b57eea8a929c","ticketId2":"a9f4b6dc-2ef9-4733-8238-b57eea8a929c","status":"win"}},"playSessionId":"d6f6aa69-a12b-4c2f-a6c0-226cef9c2766","userId":"user1","userType":"USER","displayName":"USER 1","timeUTC":1622530719755,"kafkaInfo":{"key":"default","offset":2625756393,"partition":0,"timestamp":1622530719755,"topic":"staging-fish"}};
    const fish_log_raw_message = {message : fish_log};
    const fish_log_expected = 
    {
        "rawMsg": fish_log_raw_message,
        "msg": {"serviceId":"1998","sessionId":"d6f6aa69-a12b-4c2f-a6c0-226cef9c2766","sessionStatus":"win","fishStatus":"win","sessionType":"lazer","timestamp":1622530719755,"userId":"user1","totalBullet":0,"refFishId":27,"winAmount":12000000,"betAmount":0,"winloss":12000000,"tableType":"vip","tableId":"cf1d1fd5-dde9-4c3a-8d78-06c3c38bb501","fireType":0,"metaData":{},"userType":"user","displayName":"USER 1","userBrand":"unknown","betIdsAggs":null,"fishIds":[2,2,2,4,6,8,11,14,16,20,18,22,30,23,0,4,3,3,8,6,1,4,3,2,4,4],"winFishDetails":[{"fishId":2,"winAmount":400000,"betId":"lazer","betAmount":0},{"fishId":2,"winAmount":400000,"betId":"lazer","betAmount":0},{"fishId":2,"winAmount":400000,"betId":"lazer","betAmount":0},{"fishId":4,"winAmount":600000,"betId":"lazer","betAmount":0},{"fishId":6,"winAmount":800000,"betId":"lazer","betAmount":0},{"fishId":8,"winAmount":1000000,"betId":"lazer","betAmount":0},{"fishId":11,"winAmount":1800000,"betId":"lazer","betAmount":0},{"fishId":0,"winAmount":200000,"betId":"lazer","betAmount":0},{"fishId":4,"winAmount":600000,"betId":"lazer","betAmount":0},{"fishId":3,"winAmount":500000,"betId":"lazer","betAmount":0},{"fishId":3,"winAmount":500000,"betId":"lazer","betAmount":0},{"fishId":8,"winAmount":1000000,"betId":"lazer","betAmount":0},{"fishId":6,"winAmount":800000,"betId":"lazer","betAmount":0},{"fishId":1,"winAmount":300000,"betId":"lazer","betAmount":0},{"fishId":4,"winAmount":600000,"betId":"lazer","betAmount":0},{"fishId":3,"winAmount":500000,"betId":"lazer","betAmount":0},{"fishId":2,"winAmount":400000,"betId":"lazer","betAmount":0},{"fishId":4,"winAmount":600000,"betId":"lazer","betAmount":0},{"fishId":4,"winAmount":600000,"betId":"lazer","betAmount":0}],"jpWinAmount":0,"godzillaInfo":null,"gameKind":"3","jpWinIds":[],"totalDragonBall":null,"isFinishedDragon":false,"eventSanta":null,"eventNewYearInfo":{"gold":[],"lixi":[],"lixiCount":0},"isAuto":false,"isSkipped":false,"formatVersion":"0-0","userInfo":{"userId":"user1","userType":"user","userBrand":"unknown","displayName":"USER 1"},"betInfo":[{"betId":130,"type":"lazer","unitAmount":100000,"amount":0,"fishId":"0","fishCount":1},{"betId":130,"type":"lazer","unitAmount":100000,"amount":0,"fishId":"1","fishCount":1},{"betId":130,"type":"lazer","unitAmount":100000,"amount":0,"fishId":"2","fishCount":4},{"betId":130,"type":"lazer","unitAmount":100000,"amount":0,"fishId":"3","fishCount":3},{"betId":130,"type":"lazer","unitAmount":100000,"amount":0,"fishId":"4","fishCount":5},{"betId":130,"type":"lazer","unitAmount":100000,"amount":0,"fishId":"6","fishCount":2},{"betId":130,"type":"lazer","unitAmount":100000,"amount":0,"fishId":"8","fishCount":2},{"betId":130,"type":"lazer","unitAmount":100000,"amount":0,"fishId":"11","fishCount":1},{"betId":130,"type":"lazer","unitAmount":100000,"amount":0,"fishId":"14","fishCount":1},{"betId":130,"type":"lazer","unitAmount":100000,"amount":0,"fishId":"16","fishCount":1},{"betId":130,"type":"lazer","unitAmount":100000,"amount":0,"fishId":"18","fishCount":1},{"betId":130,"type":"lazer","unitAmount":100000,"amount":0,"fishId":"20","fishCount":1},{"betId":130,"type":"lazer","unitAmount":100000,"amount":0,"fishId":"22","fishCount":1},{"betId":130,"type":"lazer","unitAmount":100000,"amount":0,"fishId":"23","fishCount":1},{"betId":130,"type":"lazer","unitAmount":100000,"amount":0,"fishId":"30","fishCount":1}],"winInfo":[{"betId":130,"type":"lazer","fishId":"0","fishStatus":"win","unitAmount":200000,"amount":200000,"totalAmount":200000,"count":1,"fishCount":1},{"betId":130,"type":"lazer","fishId":"1","fishStatus":"win","unitAmount":300000,"amount":300000,"totalAmount":300000,"count":1,"fishCount":1},{"betId":130,"type":"lazer","fishId":"2","fishStatus":"win","unitAmount":400000,"amount":1600000,"totalAmount":1600000,"count":1,"fishCount":4},{"betId":130,"type":"lazer","fishId":"3","fishStatus":"win","unitAmount":500000,"amount":1500000,"totalAmount":1500000,"count":1,"fishCount":3},{"betId":130,"type":"lazer","fishId":"4","fishStatus":"win","unitAmount":600000,"amount":3000000,"totalAmount":3000000,"count":1,"fishCount":5},{"betId":130,"type":"lazer","fishId":"6","fishStatus":"win","unitAmount":800000,"amount":1600000,"totalAmount":1600000,"count":1,"fishCount":2},{"betId":130,"type":"lazer","fishId":"8","fishStatus":"win","unitAmount":1000000,"amount":2000000,"totalAmount":2000000,"count":1,"fishCount":2},{"betId":130,"type":"lazer","fishId":"11","fishStatus":"win","unitAmount":1800000,"amount":1800000,"totalAmount":1800000,"count":1,"fishCount":1},{"betId":130,"type":"bullet","fishId":27,"fishStatus":"win","unitAmount":12000000,"amount":12000000,"totalAmount":12000000,"count":1,"fishCount":1}]},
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

async function testNormalBetFish_Corona() {
    const funcName = `${SERVICE}${arguments.callee.name}`;
    const fish_log  = {"logType":"GameResult","requestType":"Command","category":"fish","service":"ktf_1998","internal":"1998","action":"Bet","logInfo":{"result":{"playSessionId":"bbbdd864-88d3-4ee7-829f-1bd114e1cf62","betAmt":100000,"betId":130,"dragonRound":"","payout":180,"multiplier":1,"fcate":"normal-fish","skillBetAmt":0,"gameServerID":"6220","gameServerKind":"3","desk":"901babc3-dfa8-4c1a-980f-4e8eba392151","winAmount":18000000,"bullet":100000,"earn":18000000,"fishKind":22,"fishID":21257,"bulletID":0,"ticketId":0,"bulletID2":"e2705719-629f-46f5-b94e-382a23718e09","ticketId2":"e2705719-629f-46f5-b94e-382a23718e09","currentWallet":197155900,"description":"Bet result - win","status":"WIN","frTy":3,"cWallet":197155900,"cJPAmt":"143656909.80000000243308023","eventItem":{"id":"4bdfff5b-58c7-41bd-9fd9-9abffc59f72d","type":"corona","status":2,"reward":10000000,"itemId":3,"startTime":1622617253884,"endTime":1622617253890,"wAmt":10000000}},"userId":"user1"},"playSessionId":"bbbdd864-88d3-4ee7-829f-1bd114e1cf62","userId":"user1","userType":"USER","displayName":"USER 1","timeUTC":1622617253890,"kafkaInfo":{"key":"default","offset":2626213227,"partition":0,"timestamp":1622617253890,"topic":"staging-fish"}};
    const fish_log_raw_message = {message : fish_log};
    const fish_log_expected = 
    {
        "rawMsg": fish_log_raw_message,
        "msg": {"serviceId":"1998","sessionId":"bbbdd864-88d3-4ee7-829f-1bd114e1cf62","sessionStatus":"win","fishStatus":"win","sessionType":"bullet","timestamp":1622617253890,"userId":"user1","totalBullet":1,"refFishId":22,"winAmount":28000000,"betAmount":100000,"winloss":27900000,"tableType":"vip","tableId":"901babc3-dfa8-4c1a-980f-4e8eba392151","fireType":3,"metaData":{"corona":{"id":"4bdfff5b-58c7-41bd-9fd9-9abffc59f72d","type":"corona","status":2,"reward":10000000,"itemId":3,"startTime":1622617253884,"endTime":1622617253890,"wAmt":10000000}},"userType":"user","displayName":"USER 1","userBrand":"unknown","betIdsAggs":[{"betId":"130","count":1}],"fishIds":[22],"winFishDetails":[{"fishId":22,"winAmount":18000000,"betId":130,"betAmount":100000}],"jpWinAmount":0,"godzillaInfo":null,"gameKind":"3","jpWinIds":[],"dragonRound":"","totalDragonBall":null,"isFinishedDragon":false,"eventSanta":null,"eventNewYearInfo":{"gold":[],"lixi":[],"lixiCount":0},"isAuto":false,"isSkipped":false,"formatVersion":"0-0","userInfo":{"userId":"user1","userType":"user","userBrand":"unknown","displayName":"USER 1"},"betInfo":[{"betId":130,"type":"bullet","unitAmount":100000,"amount":100000,"fishId":22,"fishCount":1}],"winInfo":[{"betId":130,"type":"bullet","fishId":22,"fishStatus":"win","unitAmount":18000000,"amount":18000000,"totalAmount":28000000,"fishCount":1,"itemRewards":[{"id":"corona","type":3,"unitAmount":10000000,"amount":10000000,"count":1}],"totalRewardAmount":10000000}]},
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

async function testNormalFish_Dragon() {
    const funcName = `${SERVICE}${arguments.callee.name}`;
    const fish_log  = {"logType":"GameResult","requestType":"Command","category":"fish","service":"ktf_1998","internal":"1998","action":"Bet","logInfo":{"result":{"playSessionId":"31bc95f0-9f92-4d07-bc98-1b769faba38e","betAmt":100000,"betId":130,"dragonRound":"5139e0cb-0c19-454d-9583-c2ad9653588e","payout":0,"multiplier":1,"fcate":"boss","skillBetAmt":0,"gameServerID":"6220","gameServerKind":"3","desk":"15421813-4d4a-4aba-8aaf-c53e8360738d","winAmount":0,"bullet":100000,"earn":0,"fishKind":32,"fishID":320000,"bulletID":0,"ticketId":0,"bulletID2":"79a79a6b-12b8-4783-b9f8-92bf21264dc2","ticketId2":"79a79a6b-12b8-4783-b9f8-92bf21264dc2","currentWallet":101647979105,"description":"Bet result - lose","status":"LOSE","frTy":2,"cWallet":101647979105,"cJPAmt":213081535},"userId":"user1"},"playSessionId":"31bc95f0-9f92-4d07-bc98-1b769faba38e","userId":"user1","userType":"USER","displayName":"USER 1","timeUTC":1622717718754};
    const fish_log_raw_message = {message : fish_log};
    const fish_log_expected = 
    {
        "rawMsg": fish_log_raw_message,
        "msg": {"serviceId":"1998","sessionId":"31bc95f0-9f92-4d07-bc98-1b769faba38e","sessionStatus":"draw","fishStatus":"lose","sessionType":"dragon","timestamp":1622717718754,"userId":"user1","totalBullet":0,"refFishId":32,"winAmount":0,"betAmount":0,"winloss":0,"tableType":"vip","tableId":"15421813-4d4a-4aba-8aaf-c53e8360738d","fireType":2,"metaData":{},"userType":"user","displayName":"USER 1","userBrand":"unknown","betIdsAggs":null,"fishIds":[32],"winFishDetails":[],"jpWinAmount":0,"godzillaInfo":null,"gameKind":"3","jpWinIds":[],"dragonRound":"5139e0cb-0c19-454d-9583-c2ad9653588e","totalDragonBall":null,"isFinishedDragon":false,"eventSanta":null,"eventNewYearInfo":{"gold":[],"lixi":[],"lixiCount":0},"isAuto":false,"isSkipped":false,"formatVersion":"0-0","userInfo":{"userId":"user1","userType":"user","userBrand":"unknown","displayName":"USER 1"},"betInfo":[],"winInfo":[]},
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
    const fish_log  = {"logType":"GameResult","requestType":"DragonBallInfo","category":"fish","service":"ktf_1998","internal":"1998","action":"Bet","logInfo":{"result":{"listKindBullet":{"130":130},"betBulletIdMap":{"130":["9d3c672f-2184-4688-ae88-457f95c2f492","0f8bd85c-e994-4ca5-9f1d-adca18c1b12d","a552f2e8-227d-42bf-a88a-dca7e55166b8","54220c2e-c6eb-4478-8d98-db3b887b2a68","abcd13c6-496e-4b40-89b7-6d85ab82b418","7d02df0c-fa42-4b77-9162-c5fc52489284","bac4c9f4-0587-4410-875a-7f31807aa22d","8b701663-a412-4d6f-a148-7d8418df0485","e56d0f1a-41f4-4cd3-a4f9-256be7ce907f","75cb4e7f-16ae-48a9-8bff-366427b9b655","16c74827-0094-4c17-b4ac-78b54610e208","87bc05f9-bb3b-4df8-83db-fb7b1cbcac45","3d2215e4-ab17-4c95-b8d7-aa6cdd46aaa5","3258f16e-89e1-4b77-b28e-0fcd102f39ab","6f315b25-7d3a-4b01-9254-a5827684c6d6","8422861d-6e65-4653-b486-339a0c6b7d60","dbab46a9-5a03-4fba-8f4e-404028dd61df","27030afd-3add-4500-8148-6382674cd7c6","5d5dfba0-9de8-4890-ac01-35a65d03c314","206987f1-97e4-47c5-9545-975c9542a207","44afedb3-df96-422f-92d2-30509ec14fb3","23887e68-15e9-41a2-b444-b297e9e9af1f","96eeb184-5385-4b2a-8e42-a961141b95e6","7a8d4673-9e3d-44ee-a919-607ddb3a3645","b4e7bf4e-23fe-4364-8a77-fb3b31ae0aed","57c8544b-a96c-4a4e-becf-3399ce8ab804","3d9d4e7d-14e6-4fab-a6ad-21d5c011ccda","41889415-6bea-42da-8ae0-a42070f5514c","50ce6057-e45f-4fc9-a580-020754cbd92e","82ad6a3a-bd01-4c07-a312-7d898c7877d7","f1249df2-274d-47a1-a0b6-aea45fd6e30b","a410e1dc-7c10-4f24-838e-1e692ce21944","9e5dca7a-e22a-4a55-823a-6815d2ab6f79","e40d1e4b-c3e4-4171-a2fe-7ff430a4fec6","518b2f30-b32c-49e6-89d7-c2011a0cfe9f","e264199c-7304-46a8-bfa2-55a68b2c4f1c","8bf4bb80-5552-4048-8524-cb503b97632e","4a654a44-198b-48ae-88e9-3e60cbbd61c9","c9bf7fa6-6ff2-4c40-b2ed-7734209e7ced","5cb8ac6d-3ec4-4b9f-9936-6eee43739910","1f25f424-34f3-445a-b6b8-c5ea26140cfe","3688016c-b5fa-4f0f-9f4b-e2b03085fed1","202e237b-0375-41d6-9e6a-fe767d551287","8d34caba-62cb-4c70-b8be-4b5ddf114981","b8d0500c-e072-41c5-bdb8-8e680fe92075","d205a938-7794-4e0b-a5e3-3d940a60959c","6b4c22e0-fbac-4bd0-9698-f81d840715f7","e736ef9f-b7b3-450d-8b18-e3f5816a659b","6db1b5ac-484b-4468-81c8-e796f5a6eac6","90215897-ebf7-48a5-8e00-0ef6f5a974be","cfdb0286-0986-44ac-bc87-fbf3900c3e41","dbf3104d-9652-4941-8a37-1050552e1e4f","fb1844ad-56a7-4504-a463-f5ef2f54f282","5e91387d-488f-422f-b992-bc3b9dc8207d","c453e06b-4015-426f-89bf-8dfa294c98b4","2f93c3a4-0076-46c0-8fbb-1e634fa44e89","b0db5bf9-1556-49ea-964c-1c17705a94a5","205e15ee-8b3e-46cf-9e5f-36618739ecb9","7849aa19-1d93-4d71-9047-fe56aa2d32f9","e5212f53-2016-44bf-b17b-1e5f07e18058","63e467d6-fd38-4ced-8567-67cdb97c25ea","1f7e1186-78fe-417b-9c03-4ed9de42b6e3","4daa9b32-898b-444c-99ca-f1829a03b9b1","aa4e6747-136f-4de0-ab0a-d4f0e4c163b9","724a5990-ae84-4c03-9e7f-5c273d15d196","11dbe99e-66e9-4364-a173-c40d308f11a3","4d0d254a-9337-4cee-9d2a-8fdb8984470c","d50efabf-a4eb-454e-8c60-f39a649da75d","825b8627-a115-482d-8d46-03d9e1c7d111","b8ef0f89-8e8c-45b1-a1de-bcd319f363d2","71eefa5b-a782-4f42-8214-723784e4c00d","6aab1517-e4f0-4a5b-8741-8dbe73ba4583","9f66d903-49ab-4244-abae-485dd769ff8d","0f74a5b2-c4fc-4678-bce6-0c88daab697c","318d46be-7704-4b1a-8e72-070b32c3d7d0","047312a2-26b9-4dc6-a672-a1bd0e547556","186462d8-9e04-4486-bbcd-b1b373973b0e","007811e7-0e55-44b0-8dd7-e6340e9d4334","6b763998-73b1-4c6d-a3d6-8b04ebb9f4df","b760d262-6457-4d18-b000-80c42fb04ebd","1496b654-b775-42dc-a189-55dde9a8d362","7df9ad88-577c-4936-889a-afab50f6eae1","1ad7c147-dacf-4811-92c3-19040ff55b0f","1cc08ee8-2abc-4c51-b3fa-3a4aea3bf8fc","837a9c7c-3481-4df4-97e5-76736ee24728","047abb21-e501-4c9d-bdae-55aa0f4207b4","b419df01-8234-4b5f-b7e1-e7a654d48941","37e82bf5-0b1b-4c84-9fb3-da5223675249","6b387901-2454-4578-adb2-398198f350b5","27c24006-3ef5-4cfc-9ab7-cec5d1a8fed6","4a914ec1-1b2b-4fd6-852d-bf9415d36427","a4655af2-3c1f-4e89-a957-92a19d7e736c","347a4d9c-a731-4e6f-ac39-3fd9d8ae33c2","e972f367-6c0e-4f3b-894f-8ea54ae83d6d","501cd462-3aaa-4abe-bc69-e12ca293aa07","62645222-9157-4047-8f20-59f610f9413f","ff5a6edb-de51-4efe-8be5-3cb5b172ff22","8ea5b9a7-038f-4100-b618-f09d0abd9e10","448dc6e7-3497-4245-bbb4-bdc534e3bc7f","804a6618-514e-46a8-8cc8-203245f21ef5","0b8665ba-6c2b-447d-8728-75e2e410b528","24109b82-fc30-4259-bb59-67d0dd050255","090059aa-4846-4175-9cc5-98000ddf0d47","8680e09d-21f3-474b-9a2c-181d787978eb","fa826b64-607f-4de9-861f-9ace71565279","e2dfba49-808f-4b58-b0f5-91c81a5548d3","bd8c3be1-591b-434f-8905-f3be57145336","b0edea07-1d4a-4a6e-a254-481893324f79","3ec30ab7-7b7d-4758-8534-a8e0d11f0dcc","32a3db88-95d8-49f6-bbec-54cc5c8f11e1","4fb7bd8f-1e05-4348-a371-975ed9b9a8b8","6aed1289-d48f-4153-bb1b-53932bfea545","6549a544-164c-417b-91c7-0b76cdc6efbc","5705b4d8-ee8b-4925-80cd-2d811146444e","44e31993-6477-42b2-a1c8-204371c8f432","ea5bc4be-f07b-4d9f-8329-eb3527630e96","9c25e55a-6e14-46fa-b9f3-fda7e8ecb1fc","2a617491-6711-4c95-96a7-5fd5b8dcee6b","3b349472-5456-48f0-a94a-66df2923405e","b236f931-df13-4ad8-a5d1-fa3e060ef078","28c7b419-b871-4d2a-a8bc-6022c5a1755f","060aa8f1-1dd4-4598-8e80-3b74a9ec1a68","41c26eab-4e12-48de-9e59-a31cccce8a6f","e421ca66-dfe5-422e-93e8-b3475c72a55e","641ffde8-6811-4c66-94b5-e1bfb02f4493","e64f619e-e5f7-4554-9765-3dd1ddfa3472","8c137896-d9d7-440c-85bf-ed385871aa10","dc6b013d-9557-4e62-8823-11da618029c6","79a79a6b-12b8-4783-b9f8-92bf21264dc2","e9946e4a-d225-4cc7-8099-0f375459b2a0"]},"totalGoldUserFire":13000000,"ballKindWin":5,"totalGoldWin":2000000,"idBoss":"164b5ab0-c45a-11eb-840f-6f6a0bc44817","desk":"15421813-4d4a-4aba-8aaf-c53e8360738d","dragonRound":"5139e0cb-0c19-454d-9583-c2ad9653588e","fishKind":32},"userId":"user1"},"playSessionId":"31bc95f0-9f92-4d07-bc98-1b769faba38e","userId":"user1","userType":"USER","displayName":"USER 1","timeUTC":1622717720556};
    const fish_log_raw_message = {message : fish_log};
    const fish_log_expected = 
    {
        "rawMsg": fish_log_raw_message,
        "msg": {"serviceId":"1998","sessionId":"31bc95f0-9f92-4d07-bc98-1b769faba38e","sessionStatus":"lose","fishStatus":"lose","sessionType":"dragon","timestamp":1622717720556,"userId":"user1","totalBullet":130,"refFishId":32,"winAmount":2000000,"betAmount":13000000,"winloss":-11000000,"tableType":"vip","tableId":"15421813-4d4a-4aba-8aaf-c53e8360738d","fireType":0,"metaData":{"totalDragonBall":5},"userType":"user","displayName":"USER 1","userBrand":"unknown","betIdsAggs":[{"betId":"130","count":130}],"fishIds":[32],"winFishDetails":[],"jpWinAmount":0,"godzillaInfo":null,"gameKind":"unknown","jpWinIds":[],"dragonRound":"5139e0cb-0c19-454d-9583-c2ad9653588e","totalDragonBall":5,"isFinishedDragon":true,"eventSanta":null,"eventNewYearInfo":{"gold":[],"lixi":[],"lixiCount":0},"isAuto":false,"isSkipped":false,"formatVersion":"0-0","userInfo":{"userId":"user1","userType":"user","userBrand":"unknown","displayName":"USER 1"},"betInfo":[],"winInfo":[{"betId":0,"type":"bullet","fishId":32,"fishStatus":"lose","unitAmount":0,"amount":0,"totalAmount":2000000,"totalRewardAmount":2000000,"itemRewards":[{"id":"dragon-ball","type":5,"count":1}],"jackpotRewards":[],"fishCount":1}]},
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
    const fish_log  = {"logType":"GameResult","requestType":"DragonBallInfo","category":"fish","service":"ktf_1998","internal":"1998","action":"Bet","logInfo":{"result":{"listKindBullet":{"130":18},"betBulletIdMap":{"130":["a513ee9b-d726-4931-b485-1ec4caee73f1","6f3afc31-d11d-4b16-97d6-12e0b6f623cd","c01609ff-4392-4149-92f2-911872cf32fc","44a88266-44fb-4e88-ba31-4216e982eec2","992a2210-17ca-48d7-8662-0d04582231b2","d17c538c-4c8c-4d9c-a704-37fc5cd6c80e","76fee22d-3ca1-491d-94f0-fd81a43f3e59","05b50ae4-09e3-4f4c-b2be-d45643cdcd86","1ceb2d11-46bb-48e9-8ce2-f8e61a7a22d3","cbc29e79-c228-44b2-a3b7-6a866aa27877","b837c4a4-6cfa-4236-b0ae-d1ef0b43aa0c","30fe184b-4381-454a-8a7f-03a064f5339c","a4dfff20-9db8-47a1-b2a1-37f9782a40ea","00a2a4c4-02bd-455d-9fde-0e48ef964da3","e398fc21-2bf1-41aa-9f2c-59a8dc93bde5","666b9420-aa42-40be-91d2-755e5a119daa","97952bac-6af2-4844-89df-a66a31af54b8","2afbef85-2285-4705-bc18-6b1b0d636049"]},"totalGoldUserFire":1800000,"ballKindWin":7,"totalGoldWin":21318846,"idBoss":"734ad470-c50e-11eb-8aee-5f2c933a3abd","desk":"9bab6fd6-a11d-46e2-91a5-55310880e4f7","jackpotInfo":[{"jackpotId":"TPDD1998_JP_GRAND","jackpotAmount":21318846,"winTime":1622795146000,"userId":"user1"}],"betAmt":100000,"dragonRound":"c65b4e0c-47f0-49a6-8bb3-987e3de2064b","fishKind":32},"userId":"user1"},"playSessionId":"f7d7ecd6-1901-419b-ba08-5146fff6a9c4","userId":"user1","userType":"USER","displayName":"USER 1","timeUTC":1622795146828,"kafkaInfo":{"key":"default","offset":2628027375,"partition":0,"timestamp":1622795146828,"topic":"staging-fish"}};
    const fish_log_raw_message = {message : fish_log};
    const fish_log_expected = 
    {
        "rawMsg": fish_log_raw_message,
        "msg": {"serviceId":"1998","sessionId":"f7d7ecd6-1901-419b-ba08-5146fff6a9c4","sessionStatus":"win","fishStatus":"win","sessionType":"dragon","timestamp":1622795146828,"userId":"user1","totalBullet":18,"refFishId":32,"winAmount":21318846,"betAmount":1800000,"winloss":19518846,"tableType":"vip","tableId":"9bab6fd6-a11d-46e2-91a5-55310880e4f7","fireType":0,"metaData":{"totalDragonBall":7},"userType":"user","displayName":"USER 1","userBrand":"unknown","betIdsAggs":[{"betId":"130","count":18}],"fishIds":[32],"winFishDetails":[{"fishId":32,"winAmount":21318846}],"jpWinAmount":21318846,"godzillaInfo":null,"gameKind":"unknown","jpWinIds":["TPDD1998_JP_GRAND"],"dragonRound":"c65b4e0c-47f0-49a6-8bb3-987e3de2064b","totalDragonBall":7,"isFinishedDragon":true,"eventSanta":null,"eventNewYearInfo":{"gold":[],"lixi":[],"lixiCount":0},"isAuto":false,"isSkipped":false,"formatVersion":"0-0","userInfo":{"userId":"user1","userType":"user","userBrand":"unknown","displayName":"USER 1"},"betInfo":[],"winInfo":[{"betId":0,"type":"bullet","fishId":32,"fishStatus":"win","unitAmount":0,"amount":0,"totalAmount":21318846,"totalRewardAmount":21318846,"itemRewards":[{"id":"dragon-ball","type":7,"count":1}],"jackpotRewards":[{"id":"TPDD1998_JP_GRAND","winAmount":21318846,"amount":21318846,"winTime":1622795146000}],"fishCount":1}]},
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

// event Tet - dap nieu
async function testNormalFish_EventDapNieu() {
    const funcName = `${SERVICE}${arguments.callee.name}`;
    const fish_log  = {"logType":"GameResult","requestType":"1998_MiniGameEvent_NewYear","category":"fish","service":"ktf_1998","internal":"1998","action":"Bet","isGoldHammer":false,"logInfo":{"result":{"goldReward":1760000,"listDapNieu":[{"id":"money","value":10000,"multiple":1,"time":1637652688545},{"id":"money","value":20000,"multiple":1,"time":1637652690799},{"id":"money","value":800000,"multiple":1,"time":1637652692976},{"id":"money","value":20000,"multiple":1,"time":1637652695807},{"id":"money","value":20000,"multiple":1,"time":1637652697935},{"id":"multiple","value":2,"multiple":2,"time":1637652700017},{"id":"money","value":20000,"multiple":2,"time":1637652842076},{"id":"empty","value":0,"multiple":1,"time":1637652844606}],"value":0,"cellId":14,"playSessionId":"d589ffc9-fad6-4a4e-a8d4-b4e88b7ccb20","gameServerID":"5200","gameServerKind":"1","desk":"e5d6b80d-0606-4036-8168-caca93f15aaf","currentWallet":108749100,"env":2},"userId":"game_user174"},"playSessionId":"d589ffc9-fad6-4a4e-a8d4-b4e88b7ccb20","userId":"game_user174","userType":"USER","displayName":"Game user 174","timeUTC":1637652844608};
    const fish_log_raw_message = {message : fish_log};
    const fish_log_expected = 
    {
        "rawMsg": fish_log,
        "msg": {"eventId":"1998-new-year-event-25","timestamp":1637652844608,"serviceId":"1998","userId":"game_user174","tableType":"normal","betAmt":0,"winAmt":1760000,"type":{"subType1":7,"subType2":null},"sessionId":"d589ffc9-fad6-4a4e-a8d4-b4e88b7ccb20","metaData":{"displayName":"Game user 174","userType":"USER","listDapNieu":[{"id":"money","value":10000,"multiple":1,"time":1637652688545},{"id":"money","value":20000,"multiple":1,"time":1637652690799},{"id":"money","value":800000,"multiple":1,"time":1637652692976},{"id":"money","value":20000,"multiple":1,"time":1637652695807},{"id":"money","value":20000,"multiple":1,"time":1637652697935},{"id":"multiple","value":2,"multiple":2,"time":1637652700017},{"id":"money","value":20000,"multiple":2,"time":1637652842076},{"id":"empty","value":0,"multiple":1,"time":1637652844606}],"isGoldHammer":false}},
        "transformVersion":"1.0",
        "_isValid":true,
        "_isSkipped":false,
    }
    
    const fish_log_output = await FishResultEventDapNieu.build(fish_log, fish_log_raw_message);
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

async function testNormalFish_EventDapNieu_winHammer() {
    const funcName = `${SERVICE}${arguments.callee.name}`;
    const fish_log  = 
    {"logType":"GameResult","requestType":"Command","category":"fish","service":"ktf_1998","internal":"1998","action":"Bet","logInfo":{"result":{"playSessionId":"0427f223-2d3e-4368-8a34-4bba9cc927ca","betAmt":10000,"betId":90,"dragonRound":"","payout":180,"multiplier":1,"fcate":"normal-fish","skillBetAmt":0,"gameServerID":"5200","gameServerKind":"1","desk":"e5d6b80d-0606-4036-8168-caca93f15aaf","winAmount":0,"bullet":10000,"earn":0,"fishKind":22,"fishID":977,"bulletID":0,"ticketId":0,"bulletID2":"d1177a5b-663c-46aa-addd-71cd38b6ed29","ticketId2":"d1177a5b-663c-46aa-addd-71cd38b6ed29","currentWallet":110639100,"description":"Bet result - lose","status":"LOSE","frTy":3,"cWallet":110639100,"cJPAmt":0,"env":2,"eventItem":{"id":"2af50752-6b55-4330-80d6-790f1197cfc3","type":"1998-new-year-event-24","status":"running","fishKind":22,"startTime":1637050190262,"endTime":1638080390262,"totalTime":1030200000,"itemCount":5,"numberOfPlays":8,"isWinItem":true,"isWinHammer":true,"isGoldHammer":false}},"userId":"game_user174"},"playSessionId":"0427f223-2d3e-4368-8a34-4bba9cc927ca","userId":"game_user174","userType":"USER","displayName":"Game user 174","timeUTC":1637653335741};
    const fish_log_raw_message = {message : fish_log};
    const fish_log_expected = 
    {
        "rawMsg": fish_log_raw_message,
        "msg": {"serviceId":"1998","sessionId":"0427f223-2d3e-4368-8a34-4bba9cc927ca","sessionStatus":"lose","fishStatus":"lose","sessionType":"bullet","timestamp":1637653335741,"userId":"game_user174","totalBullet":1,"refFishId":22,"winAmount":0,"betAmount":10000,"winloss":-10000,"tableType":"normal","tableId":"e5d6b80d-0606-4036-8168-caca93f15aaf","fireType":3,"metaData":{"dapNieuEvent":{"type":"1998-new-year-event-24","status":"running","fishKind":22,"startTime":1637050190262,"endTime":1638080390262,"totalTime":1030200000,"currentItemCount":5,"numberOfPlays":8,"isWinItem":true,"isWinHammer":true,"isGoldHammer":false,"wAmt":0,"betAmt":10000}},"userType":"user","displayName":"Game user 174","userBrand":"unknown","betIdsAggs":[{"betId":"90","count":1}],"fishIds":[22],"winFishDetails":[],"jpWinAmount":0,"godzillaInfo":null,"gameKind":"1","jpWinIds":[],"dragonRound":"","totalDragonBall":null,"isFinishedDragon":false,"eventSanta":null,"eventNewYearInfo":{"gold":[],"lixi":[],"lixiCount":0},"isAuto":false,"isSkipped":false,"formatVersion":"0-0","userInfo":{"userId":"game_user174","userType":"user","userBrand":"unknown","displayName":"Game user 174"},"betInfo":[{"betId":90,"type":"bullet","unitAmount":10000,"amount":10000,"fishId":22,"fishCount":1}],"winInfo":[{"betId":90,"type":"bullet","fishId":22,"fishStatus":"lose","unitAmount":0,"amount":0,"totalAmount":0,"fishCount":1,"itemRewards":[{"id":"1998-new-year-event-24-collect-hammer","type":"item-hammer-normal","unitAmount":0,"amount":0,"count":1},{"id":"1998-new-year-event-24-collect-hammer","type":"hammer-normal","unitAmount":0,"amount":0,"count":1}],"totalRewardAmount":0}]},
        "transformVersion":"1.0",
        "_isValid":true
    }
    
    const fish_log_output = await FishResultV0.build(fish_log, fish_log_raw_message);
    const fish_log_output_cloned = JSON.parse(JSON.stringify(fish_log_output));
    

    const differences = diff(fish_log_output_cloned, fish_log_expected);

    if (differences) {
        console.log(JSON.stringify(fish_log_output.msg));
        runTestFail(SERVICE,funcName,differences);
    }


    runTestSuccess(SERVICE,funcName);
}

async function runTest() {
    console.log('\n===== Begin Unit Test Fish 1998 =====\n');

    await testNormalBetFishLose();
    await testNormalBetFishWin();

    await testNormalBet_Bomb_43_Win();
    await testNormalBet_Bomb_43_Lose();
    await testNormalBet_Laser_27_Win();
    await testNormalBet_Laser_27_Lose();

    // special skill
    await test_Bomb_Skill();
    await test_Laser_Skill();

    // corona
    await testNormalBetFish_Corona();

    // dragon
    await testNormalFish_Dragon();
    await testNormalFish_Dragon_with_ball();
    await testNormalFish_Dragon_with_jp();

    // event dap nieu 22
    await testNormalFish_EventDapNieu_winHammer();
    await testNormalFish_EventDapNieu();
}
// runTest();

module.exports = {
    runTest
}