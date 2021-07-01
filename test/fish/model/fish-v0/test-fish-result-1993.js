var diff = require('deep-diff');
const {
    compareRawMessage,
    runTestFail,
    runTestSuccess
} = require('../../../common/test-util');

const FishResultV0 = require('../../../../src/services/command/model/fish/fish-result.model');
const userService = require('../../../../src/services/user-service');

userService.setCached({userId: 'user1', userType : 'USER', brandId : 'xxx', displayName : 'USER 1'});
const SERVICE = '1993';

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
    runTestSuccess(SERVICE,funcName);
}


//EVENT TRUNG THU - MID AUTUMN

// 
async function testEventMidAutumn_Items() {
    const funcName = `${SERVICE}${arguments.callee.name}`;
    const fish_log = {"logType":"GameResult","requestType":"Command","category":"fish","service":"ktf_1993","internal":"1993","action":"Bet","logInfo":{"result":{"playSessionId":"e1e8b2fe-38a7-4a50-989a-a99f8f072018","betAmt":100,"betId":10,"dragonRound":"","payout":80,"multiplier":1,"fcate":"range-fish","skillBetAmt":0,"gameServerID":"5730","gameServerKind":"1","desk":"3494434f-28f2-40bc-8400-07ac3d959921","winAmount":0,"bullet":100,"earn":0,"fishKind":20,"fishID":66,"bulletID":0,"ticketId":0,"bulletID2":"41ac34b6-4528-4cec-9517-3842aa6479d1","ticketId2":"41ac34b6-4528-4cec-9517-3842aa6479d1","currentWallet":383820720,"description":"Bet result - lose","status":"LOSE","isAuto":false,"fireType":0,"eventItem":{"id":"2489e749-27f4-4a86-af53-cf8031e3c874","type":"mid-autumn","status":"running","fishKind":20,"wonItemId":3,"itemIds":[3],"startTime":1624416030734,"endTime":1627008046764,"totalTime":2592016030,"combinationId":0,"combinationItems":[],"reward":0,"wAmt":0}},"userId":"user1"},"playSessionId":"e1e8b2fe-38a7-4a50-989a-a99f8f072018","userId":"user1","userType":"USER","displayName":"Ktek U.1183","timeUTC":1624609098965};
    const fish_log_raw_message = {message : fish_log};
    const fish_log_expected = 
    {
        "rawMsg": fish_log_raw_message,
        "msg": {"serviceId":"1993","sessionId":"e1e8b2fe-38a7-4a50-989a-a99f8f072018","sessionStatus":"lose","fishStatus":"lose","sessionType":"bullet","timestamp":1624609098965,"userId":"user1","totalBullet":1,"refFishId":20,"winAmount":0,"betAmount":100,"winloss":-100,"tableType":"normal","tableId":"3494434f-28f2-40bc-8400-07ac3d959921","fireType":0,"metaData":{"midAutumn":{"status":"running","fishKind":20,"startTime":1624416030734,"endTime":1627008046764,"totalTime":2592016030,"combinationId":0,"currentItems":[3],"amount":0}},"userType":"user","displayName":"Ktek U.1183","userBrand":"xxx","betIdsAggs":[{"betId":"10","count":1}],"fishIds":[20],"winFishDetails":[],"jpWinAmount":0,"godzillaInfo":null,"gameKind":"1","jpWinIds":[],"dragonRound":"","totalDragonBall":null,"isFinishedDragon":false,"eventSanta":null,"eventNewYearInfo":{"gold":[],"lixi":[],"lixiCount":0},"isAuto":false,"isSkipped":false,"formatVersion":"0-0","userInfo":{"userId":"user1","userType":"user","userBrand":"xxx","displayName":"Ktek U.1183"},"betInfo":[{"betId":10,"type":"bullet","unitAmount":100,"amount":100,"fishId":20,"fishCount":1}],"winInfo":[{"betId":10,"type":"bullet","fishId":20,"fishStatus":"lose","unitAmount":0,"amount":0,"totalAmount":0,"fishCount":1,"itemRewards":[{"id":"mid-autumn-item","type":3,"unitAmount":0,"amount":0,"count":1}],"totalRewardAmount":0}]},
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

    //check log will pass isMidAutumn (hascombination to build model mid-autumn-index)
    const passHasCombination = fish_log_output.isMidAutumn(fish_log_output);
    if(passHasCombination) {
        runTestFail(SERVICE,funcName,'Logic check mid autumn item with combination fail');
    }
    runTestSuccess(SERVICE,funcName);
}


// 5 items -> win combination with money!
async function testEventMidAutumn_Combination() {
    const funcName = `${SERVICE}${arguments.callee.name}`;
    const fish_log = {"logType":"GameResult","requestType":"Command","category":"fish","service":"ktf_1993","internal":"1993","action":"Bet","logInfo":{"result":{"playSessionId":"e1e8b2fe-38a7-4a50-989a-a99f8f072018","betAmt":100,"betId":10,"dragonRound":"","payout":10,"multiplier":1,"fcate":"normal-fish","skillBetAmt":0,"gameServerID":"5730","gameServerKind":"1","desk":"3494434f-28f2-40bc-8400-07ac3d959921","winAmount":1000,"bullet":100,"earn":1000,"fishKind":8,"fishID":178,"bulletID":0,"ticketId":0,"bulletID2":"b81bf11f-666d-4c9d-b609-4ca6d253cab3","ticketId2":"b81bf11f-666d-4c9d-b609-4ca6d253cab3","currentWallet":383840120,"description":"Bet result - win","status":"WIN","isAuto":false,"fireType":0,"eventItem":{"id":"2489e749-27f4-4a86-af53-cf8031e3c874","type":"mid-autumn","status":"running","fishKind":8,"wonItemId":1,"itemIds":[],"startTime":1624416030734,"endTime":1627008046764,"totalTime":2592016030,"combinationId":7,"combinationItems":[3,5,2,4,1],"reward":20400,"wAmt":20400}},"userId":"user1"},"playSessionId":"e1e8b2fe-38a7-4a50-989a-a99f8f072018","userId":"user1","userType":"USER","displayName":"Ktek U.1183","timeUTC":1624609183393};
    const fish_log_raw_message = {message : fish_log};
    const fish_log_expected = 
    {
        "rawMsg": fish_log_raw_message,
        "msg": {"serviceId":"1993","sessionId":"e1e8b2fe-38a7-4a50-989a-a99f8f072018","sessionStatus":"win","fishStatus":"win","sessionType":"bullet","timestamp":1624609183393,"userId":"user1","totalBullet":1,"refFishId":8,"winAmount":21400,"betAmount":100,"winloss":21300,"tableType":"normal","tableId":"3494434f-28f2-40bc-8400-07ac3d959921","fireType":0,"metaData":{"midAutumn":{"status":"running","fishKind":8,"startTime":1624416030734,"endTime":1627008046764,"totalTime":2592016030,"combinationId":7,"currentItems":[3,5,2,4,1],"amount":20400}},"userType":"user","displayName":"Ktek U.1183","userBrand":"xxx","betIdsAggs":[{"betId":"10","count":1}],"fishIds":[8],"winFishDetails":[{"fishId":8,"winAmount":1000,"betId":10,"betAmount":100}],"jpWinAmount":0,"godzillaInfo":null,"gameKind":"1","jpWinIds":[],"dragonRound":"","totalDragonBall":null,"isFinishedDragon":false,"eventSanta":null,"eventNewYearInfo":{"gold":[],"lixi":[],"lixiCount":0},"isAuto":false,"isSkipped":false,"formatVersion":"0-0","userInfo":{"userId":"user1","userType":"user","userBrand":"xxx","displayName":"Ktek U.1183"},"betInfo":[{"betId":10,"type":"bullet","unitAmount":100,"amount":100,"fishId":8,"fishCount":1}],"winInfo":[{"betId":10,"type":"bullet","fishId":8,"fishStatus":"win","unitAmount":1000,"amount":1000,"totalAmount":21400,"fishCount":1,"itemRewards":[{"id":"mid-autumn-combination","type":1,"unitAmount":20400,"amount":20400,"count":1}],"totalRewardAmount":20400}]},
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

    //check log will pass isMidAutumn (hascombination to build model mid-autumn-index)
    const passHasCombination = fish_log_output.isMidAutumn(fish_log_output);
    if(!passHasCombination) {
        runTestFail(SERVICE,funcName,'Logic check mid autumn with combination fail');
    }
    runTestSuccess(SERVICE,funcName);
}

async function runTest() {
    console.log('\n===== Begin Unit Test Fish 1993 =====\n');


    // await testNormalFishWin();
    // await testNormalFishLose();


    // event trung thu
    await testEventMidAutumn_Items();
    await testEventMidAutumn_Combination();
}


// runTest();

module.exports = {
    runTest
}