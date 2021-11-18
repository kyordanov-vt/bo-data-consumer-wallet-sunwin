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
const SERVICE = '1993';

async function testNormalFishWin() {
    const funcName = `${SERVICE}${arguments.callee.name}`;
    const fish_log = {"logType":"GameResult","requestType":"Command","category":"fish","service":"ktf_1993","internal":"1993","action":"Bet","logInfo":{"result":{"playSessionId":"1a16f0fa-a44b-4e96-b032-1ac24ef65d7a","betAmt":5000,"betId":70,"dragonRound":"","payout":2,"multiplier":1,"fcate":"normal-fish","skillBetAmt":0,"gameServerID":"6710","gameServerKind":"3","desk":"17004e68-65e4-4c98-92b0-aaade3b1e168","winAmount":10000,"bullet":5000,"earn":10000,"fishKind":0,"fishID":166572,"bulletID":0,"ticketId":0,"bulletID2":"fd7133dd-39a2-4426-af1b-361c88343e03","ticketId2":"fd7133dd-39a2-4426-af1b-361c88343e03","currentWallet":254140000,"description":"Bet result - win","status":"WIN","isAuto":false,"fireType":3},"userId":"user1"},"playSessionId":"1a16f0fa-a44b-4e96-b032-1ac24ef65d7a","userId":"user1","userType":"USER","displayName":"Ktek U.1100","timeUTC":1632885269432,"kafkaInfo":{"topic":"staging-fish","partition":0,"offset":"2650513035"}};
    const fish_log_raw_message = {message : fish_log};
    const fish_log_expected = 
    {
        "rawMsg": fish_log_raw_message,
        "msg": {"serviceId":"1993","sessionId":"1a16f0fa-a44b-4e96-b032-1ac24ef65d7a","sessionStatus":"win","fishStatus":"win","sessionType":"bullet","timestamp":1632885269432,"userId":"user1","totalBullet":1,"refFishId":0,"winAmount":10000,"betAmount":5000,"winloss":5000,"tableType":"vip","tableId":"17004e68-65e4-4c98-92b0-aaade3b1e168","fireType":3,"metaData":{},"userType":"user","displayName":"Ktek U.1100","userBrand":"xxx","betIdsAggs":[{"betId":"70","count":1}],"fishIds":[0],"winFishDetails":[{"fishId":0,"winAmount":10000,"betId":70,"betAmount":5000}],"jpWinAmount":0,"godzillaInfo":null,"gameKind":"3","jpWinIds":[],"dragonRound":"","totalDragonBall":null,"isFinishedDragon":false,"eventSanta":null,"eventNewYearInfo":{"gold":[],"lixi":[],"lixiCount":0},"isAuto":false,"isSkipped":false,"formatVersion":"0-0","userInfo":{"userId":"user1","userType":"user","userBrand":"xxx","displayName":"Ktek U.1100"},"betInfo":[{"betId":70,"type":"bullet","unitAmount":5000,"amount":5000,"fishId":0,"fishCount":1}],"winInfo":[{"betId":70,"type":"bullet","fishId":0,"fishStatus":"win","unitAmount":10000,"amount":10000,"totalAmount":10000,"fishCount":1,"itemRewards":[],"totalRewardAmount":0}]},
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
    const fish_log = {"logType":"GameResult","requestType":"Command","category":"fish","service":"ktf_1993","internal":"1993","action":"Bet","logInfo":{"result":{"playSessionId":"b8a9b7c1-a7a2-470e-9db6-042ec0db682d","betAmt":2000,"betId":40,"dragonRound":"","payout":180,"multiplier":1,"fcate":"normal-fish","skillBetAmt":0,"gameServerID":"6730","gameServerKind":"3","desk":"39437862-ab5d-411f-8e82-5fd2bb7566ce","winAmount":0,"bullet":2000,"earn":0,"fishKind":22,"fishID":260,"bulletID":0,"ticketId":0,"bulletID2":"88e169aa-a065-4960-9664-41a251f8d5c3","ticketId2":"88e169aa-a065-4960-9664-41a251f8d5c3","currentWallet":96493680,"description":"Bet result - lose","status":"LOSE","isAuto":false,"fireType":0},"userId":"user1"},"playSessionId":"b8a9b7c1-a7a2-470e-9db6-042ec0db682d","userId":"user1","userType":"USER","displayName":"                   HL","timeUTC":1625246723577};
    const fish_log_raw_message = {message : fish_log};
    const fish_log_expected = 
    {
        "rawMsg": fish_log_raw_message,
        "msg": {"serviceId":"1993","sessionId":"b8a9b7c1-a7a2-470e-9db6-042ec0db682d","sessionStatus":"lose","fishStatus":"lose","sessionType":"bullet","timestamp":1625246723577,"userId":"user1","totalBullet":1,"refFishId":22,"winAmount":0,"betAmount":2000,"winloss":-2000,"tableType":"vip","tableId":"39437862-ab5d-411f-8e82-5fd2bb7566ce","fireType":0,"metaData":{},"userType":"user","displayName":"                   HL","userBrand":"xxx","betIdsAggs":[{"betId":"40","count":1}],"fishIds":[22],"winFishDetails":[],"jpWinAmount":0,"godzillaInfo":null,"gameKind":"3","jpWinIds":[],"dragonRound":"","totalDragonBall":null,"isFinishedDragon":false,"eventSanta":null,"eventNewYearInfo":{"gold":[],"lixi":[],"lixiCount":0},"isAuto":false,"isSkipped":false,"formatVersion":"0-0","userInfo":{"userId":"user1","userType":"user","userBrand":"xxx","displayName":"                   HL"},"betInfo":[{"betId":40,"type":"bullet","unitAmount":2000,"amount":2000,"fishId":22,"fishCount":1}],"winInfo":[]},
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


//EVENT TRUNG THU - MID AUTUMN

// 
async function testEventMidAutumn_Items() {
    const funcName = `${SERVICE}${arguments.callee.name}`;
    const fish_log = {"logType":"GameResult","requestType":"Command","category":"fish","service":"ktf_1993","internal":"1993","action":"Bet","logInfo":{"result":{"playSessionId":"e1e8b2fe-38a7-4a50-989a-a99f8f072018","betAmt":100,"betId":10,"dragonRound":"","payout":80,"multiplier":1,"fcate":"range-fish","skillBetAmt":0,"gameServerID":"5730","gameServerKind":"1","desk":"3494434f-28f2-40bc-8400-07ac3d959921","winAmount":0,"bullet":100,"earn":0,"fishKind":20,"fishID":66,"bulletID":0,"ticketId":0,"bulletID2":"41ac34b6-4528-4cec-9517-3842aa6479d1","ticketId2":"41ac34b6-4528-4cec-9517-3842aa6479d1","currentWallet":383820720,"description":"Bet result - lose","status":"LOSE","isAuto":false,"fireType":0,"eventItem":{"id":"2489e749-27f4-4a86-af53-cf8031e3c874","type":"mid-autumn","status":"running","fishKind":20,"wonItemId":3,"itemIds":[3],"startTime":1624416030734,"endTime":1627008046764,"totalTime":2592016030,"combinationId":0,"combinationItems":[],"reward":0,"wAmt":0}},"userId":"user1"},"playSessionId":"e1e8b2fe-38a7-4a50-989a-a99f8f072018","userId":"user1","userType":"USER","displayName":"Ktek U.1183","timeUTC":1624609098965};
    const fish_log_raw_message = {message : fish_log};
    const fish_log_expected = 
    {
        "rawMsg": fish_log_raw_message,
        "msg": {"serviceId":"1993","sessionId":"e1e8b2fe-38a7-4a50-989a-a99f8f072018","sessionStatus":"lose","fishStatus":"lose","sessionType":"bullet","timestamp":1624609098965,"userId":"user1","totalBullet":1,"refFishId":20,"winAmount":0,"betAmount":100,"winloss":-100,"tableType":"normal","tableId":"3494434f-28f2-40bc-8400-07ac3d959921","fireType":0,"metaData":{"midAutumn":{"status":"running","fishKind":20,"startTime":1624416030734,"endTime":1627008046764,"totalTime":2592016030,"combinationId":0,"combinationItems":[],"wonItemId":3,"currentItems":[3],"amount":0,"betAmt":100}},"userType":"user","displayName":"Ktek U.1183","userBrand":"xxx","betIdsAggs":[{"betId":"10","count":1}],"fishIds":[20],"winFishDetails":[],"jpWinAmount":0,"godzillaInfo":null,"gameKind":"1","jpWinIds":[],"dragonRound":"","totalDragonBall":null,"isFinishedDragon":false,"eventSanta":null,"eventNewYearInfo":{"gold":[],"lixi":[],"lixiCount":0},"isAuto":false,"isSkipped":false,"formatVersion":"0-0","userInfo":{"userId":"user1","userType":"user","userBrand":"xxx","displayName":"Ktek U.1183"},"betInfo":[{"betId":10,"type":"bullet","unitAmount":100,"amount":100,"fishId":20,"fishCount":1}],"winInfo":[{"betId":10,"type":"bullet","fishId":20,"fishStatus":"lose","unitAmount":0,"amount":0,"totalAmount":0,"fishCount":1,"itemRewards":[{"id":"mid-autumn-item","type":3,"unitAmount":0,"amount":0,"count":1}],"totalRewardAmount":0}]},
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

    testModelFish(fish_log_output, SERVICE, funcName);

    runTestSuccess(SERVICE,funcName);
}

//dragon with items
async function testEventMidAutumn_Items_Dragon() {
    const funcName = `${SERVICE}${arguments.callee.name}`;
    const fish_log = {"logType":"GameResult","requestType":"Command","category":"fish","service":"ktf_1993","internal":"1993","action":"Bet","logInfo":{"result":{"playSessionId":"b8a9b7c1-a7a2-470e-9db6-042ec0db682d","betAmt":2000,"betId":40,"dragonRound":"2a43e3c0-06e4-402b-9c96-eaec93c13f7a","payout":0,"multiplier":1,"fcate":"boss","skillBetAmt":0,"gameServerID":"6730","gameServerKind":"3","desk":"39437862-ab5d-411f-8e82-5fd2bb7566ce","winAmount":0,"bullet":2000,"earn":0,"fishKind":32,"fishID":320000,"bulletID":0,"ticketId":0,"bulletID2":"e269c80f-9174-4e36-b8a7-bc18e791a020","ticketId2":"e269c80f-9174-4e36-b8a7-bc18e791a020","currentWallet":96451680,"description":"Bet result - lose","status":"LOSE","isAuto":false,"fireType":3,"eventItem":{"id":"6bc0dec7-3d5e-4e07-b54e-4a1b3244975d","type":"mid-autumn","status":"running","fishKind":32,"wonItemId":4,"itemIds":[5,1,5,4],"startTime":1624416030734,"endTime":1627108046764,"totalTime":2692016030,"combinationId":0,"combinationItems":[],"reward":0,"wAmt":0}},"userId":"user1"},"playSessionId":"b8a9b7c1-a7a2-470e-9db6-042ec0db682d","userId":"user1","userType":"USER","displayName":"                   HL","timeUTC":1625246730961};
    const fish_log_raw_message = {message : fish_log};
    const fish_log_expected = 
    {
        "rawMsg": fish_log_raw_message,
        "msg": {"serviceId":"1993","sessionId":"b8a9b7c1-a7a2-470e-9db6-042ec0db682d","sessionStatus":"draw","fishStatus":"lose","sessionType":"dragon","timestamp":1625246730961,"userId":"user1","totalBullet":0,"refFishId":32,"winAmount":0,"betAmount":0,"winloss":0,"tableType":"vip","tableId":"39437862-ab5d-411f-8e82-5fd2bb7566ce","fireType":3,"metaData":{"midAutumn":{"status":"running","fishKind":32,"startTime":1624416030734,"endTime":1627108046764,"totalTime":2692016030,"combinationId":0,"combinationItems":[],"wonItemId":4,"currentItems":[5,1,5,4],"amount":0,"betAmt":2000}},"userType":"user","displayName":"                   HL","userBrand":"xxx","betIdsAggs":null,"fishIds":[32],"winFishDetails":[],"jpWinAmount":0,"godzillaInfo":null,"gameKind":"3","jpWinIds":[],"dragonRound":"2a43e3c0-06e4-402b-9c96-eaec93c13f7a","totalDragonBall":null,"isFinishedDragon":false,"eventSanta":null,"eventNewYearInfo":{"gold":[],"lixi":[],"lixiCount":0},"isAuto":false,"isSkipped":false,"formatVersion":"0-0","userInfo":{"userId":"user1","userType":"user","userBrand":"xxx","displayName":"                   HL"},"betInfo":[],"winInfo":[{"betId":40,"type":"bullet","fishId":32,"fishStatus":"lose","unitAmount":0,"amount":0,"totalAmount":0,"fishCount":1,"itemRewards":[{"id":"mid-autumn-item","type":4,"unitAmount":0,"amount":0,"count":1}],"totalRewardAmount":0}]},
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
        runTestFail(SERVICE,funcName,'Logic check mid autumn with combination fail');
    }

    testModelFish(fish_log_output, SERVICE, funcName);

    runTestSuccess(SERVICE,funcName);
}


//dragon with combination
async function testEventMidAutumn_Combination_Dragon() {
    const funcName = `${SERVICE}${arguments.callee.name}`;
    const fish_log = {"logType":"GameResult","requestType":"Command","category":"fish","service":"ktf_1993","internal":"1993","action":"Bet","logInfo":{"result":{"playSessionId":"b8a9b7c1-a7a2-470e-9db6-042ec0db682d","betAmt":2000,"betId":40,"dragonRound":"2a43e3c0-06e4-402b-9c96-eaec93c13f7a","payout":0,"multiplier":1,"fcate":"boss","skillBetAmt":0,"gameServerID":"6730","gameServerKind":"3","desk":"39437862-ab5d-411f-8e82-5fd2bb7566ce","winAmount":0,"bullet":2000,"earn":0,"fishKind":32,"fishID":320000,"bulletID":0,"ticketId":0,"bulletID2":"b3afe891-8cc4-4e6f-98f5-a62ae4acaf13","ticketId2":"b3afe891-8cc4-4e6f-98f5-a62ae4acaf13","currentWallet":96441680,"description":"Bet result - lose","status":"LOSE","isAuto":false,"fireType":3,"eventItem":{"id":"6bc0dec7-3d5e-4e07-b54e-4a1b3244975d","type":"mid-autumn","status":"running","fishKind":32,"wonItemId":4,"itemIds":[],"startTime":1624416030734,"endTime":1627108046764,"totalTime":2692016030,"combinationId":2,"combinationItems":[5,1,5,4,4],"reward":6000,"wAmt":6000,"avgBetAmt":2000,"multiplier":3}},"userId":"ktek_user1188"},"playSessionId":"b8a9b7c1-a7a2-470e-9db6-042ec0db682d","userId":"user1","userType":"USER","displayName":"                   HL","timeUTC":1625246732404};
    const fish_log_raw_message = {message : fish_log};
    const fish_log_expected = 
    {
        "rawMsg": fish_log_raw_message,
        "msg": {"serviceId":"1993","sessionId":"b8a9b7c1-a7a2-470e-9db6-042ec0db682d","sessionStatus":"win","fishStatus":"lose","sessionType":"dragon","timestamp":1625246732404,"userId":"user1","totalBullet":0,"refFishId":32,"winAmount":6000,"betAmount":0,"winloss":6000,"tableType":"vip","tableId":"39437862-ab5d-411f-8e82-5fd2bb7566ce","fireType":3,"metaData":{"midAutumn":{"status":"running","fishKind":32,"startTime":1624416030734,"endTime":1627108046764,"totalTime":2692016030,"combinationId":2,"combinationItems":[5,1,5,4,4],"avgBetAmt":2000,"multiplier":3,"wonItemId":4,"currentItems":[],"amount":6000,"betAmt":2000}},"userType":"user","displayName":"                   HL","userBrand":"xxx","betIdsAggs":null,"fishIds":[32],"winFishDetails":[],"jpWinAmount":0,"godzillaInfo":null,"gameKind":"3","jpWinIds":[],"dragonRound":"2a43e3c0-06e4-402b-9c96-eaec93c13f7a","totalDragonBall":null,"isFinishedDragon":false,"eventSanta":null,"eventNewYearInfo":{"gold":[],"lixi":[],"lixiCount":0},"isAuto":false,"isSkipped":false,"formatVersion":"0-0","userInfo":{"userId":"user1","userType":"user","userBrand":"xxx","displayName":"                   HL"},"betInfo":[],"winInfo":[{"betId":40,"type":"bullet","fishId":32,"fishStatus":"lose","unitAmount":0,"amount":0,"totalAmount":6000,"fishCount":1,"itemRewards":[{"id":"mid-autumn-combination","type":"2_51544","unitAmount":6000,"amount":6000,"count":1},{"id":"mid-autumn-item","type":4,"unitAmount":0,"amount":0,"count":1}],"totalRewardAmount":6000}]},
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

    testModelFish(fish_log_output, SERVICE, funcName);

    runTestSuccess(SERVICE,funcName);
}




// win items larntern with miniboss
async function testEventMidAutumn_Items_Miniboss() {
    const funcName = `${SERVICE}${arguments.callee.name}`;
    const fish_log = {"logType":"GameResult","requestType":"Command","category":"fish","service":"ktf_1993","internal":"1993","action":"Bet","logInfo":{"result":{"playSessionId":"7ee70c57-809b-45f3-9d7f-43ec993545d3","betAmt":200000,"betId":140,"dragonRound":"","payout":200,"multiplier":1,"fcate":"mini-boss","skillBetAmt":0,"gameServerID":"6730","gameServerKind":"3","desk":"120482fa-53f6-42f8-bb63-ef0f749d168f","winAmount":0,"bullet":200000,"earn":0,"fishKind":31,"fishID":1944,"bulletID":0,"ticketId":0,"bulletID2":"a4726fbd-141d-4484-9600-b7a27eb527c0","ticketId2":"a4726fbd-141d-4484-9600-b7a27eb527c0","currentWallet":258650000,"description":"Bet result - lose","status":"LOSE","isAuto":false,"fireType":2,"eventItem":{"id":"3f98810c-3ae0-436a-b049-4297d04c8375","type":"mid-autumn","status":"running","fishKind":31,"wonItemId":4,"itemIds":[4],"startTime":1624416030734,"endTime":1627108046764,"totalTime":2692016030,"combinationId":0,"combinationItems":[],"reward":0,"wAmt":0}},"userId":"ktek_user1037"},"playSessionId":"7ee70c57-809b-45f3-9d7f-43ec993545d3","userId":"user1","userType":"USER","displayName":"Ktek U.1037","timeUTC":1625226201133};
    const fish_log_raw_message = {message : fish_log};
    const fish_log_expected = 
    {
        "rawMsg": fish_log_raw_message,
        "msg": {"serviceId":"1993","sessionId":"7ee70c57-809b-45f3-9d7f-43ec993545d3","sessionStatus":"lose","fishStatus":"lose","sessionType":"bullet","timestamp":1625226201133,"userId":"user1","totalBullet":1,"refFishId":31,"winAmount":0,"betAmount":200000,"winloss":-200000,"tableType":"vip","tableId":"120482fa-53f6-42f8-bb63-ef0f749d168f","fireType":2,"metaData":{"midAutumn":{"status":"running","fishKind":31,"startTime":1624416030734,"endTime":1627108046764,"totalTime":2692016030,"combinationId":0,"combinationItems":[],"wonItemId":4,"currentItems":[4],"amount":0,"betAmt":200000}},"userType":"user","displayName":"Ktek U.1037","userBrand":"xxx","betIdsAggs":[{"betId":"140","count":1}],"fishIds":[31],"winFishDetails":[],"jpWinAmount":0,"godzillaInfo":null,"gameKind":"3","jpWinIds":[],"dragonRound":"","totalDragonBall":null,"isFinishedDragon":false,"eventSanta":null,"eventNewYearInfo":{"gold":[],"lixi":[],"lixiCount":0},"isAuto":false,"isSkipped":false,"formatVersion":"0-0","userInfo":{"userId":"user1","userType":"user","userBrand":"xxx","displayName":"Ktek U.1037"},"betInfo":[{"betId":140,"type":"bullet","unitAmount":200000,"amount":200000,"fishId":31,"fishCount":1}],"winInfo":[{"betId":140,"type":"bullet","fishId":31,"fishStatus":"lose","unitAmount":0,"amount":0,"totalAmount":0,"fishCount":1,"itemRewards":[{"id":"mid-autumn-item","type":4,"unitAmount":0,"amount":0,"count":1}],"totalRewardAmount":0}]},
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
        runTestFail(SERVICE,funcName,'Logic check mid autumn with combination fail');
    }

    testModelFish(fish_log_output, SERVICE, funcName);

    runTestSuccess(SERVICE,funcName);
}


async function testEventMidAutumn_Combination_Miniboss() {
    const funcName = `${SERVICE}${arguments.callee.name}`;
    const fish_log = {"logType":"GameResult","requestType":"Command","category":"fish","service":"ktf_1993","internal":"1993","action":"Bet","logInfo":{"result":{"playSessionId":"7ee70c57-809b-45f3-9d7f-43ec993545d3","betAmt":200000,"betId":140,"dragonRound":"","payout":200,"multiplier":1,"fcate":"mini-boss","skillBetAmt":0,"gameServerID":"6730","gameServerKind":"3","desk":"120482fa-53f6-42f8-bb63-ef0f749d168f","winAmount":0,"bullet":200000,"earn":0,"fishKind":31,"fishID":1944,"bulletID":0,"ticketId":0,"bulletID2":"a4726fbd-141d-4484-9600-b7a27eb527c0","ticketId2":"a4726fbd-141d-4484-9600-b7a27eb527c0","currentWallet":258650000,"description":"Bet result - lose","status":"LOSE","isAuto":false,"fireType":2,"eventItem":{"id":"3f98810c-3ae0-436a-b049-4297d04c8375","type":"mid-autumn","status":"running","fishKind":31,"wonItemId":4,"itemIds":[4],"startTime":1624416030734,"endTime":1627108046764,"totalTime":2692016030,"combinationId":2,"combinationItems":[5,1,5,4,4],"reward":6000,"wAmt":6000,"avgBetAmt":2000,"multiplier":3}},"userId":"ktek_user1037"},"playSessionId":"7ee70c57-809b-45f3-9d7f-43ec993545d3","userId":"user1","userType":"USER","displayName":"Ktek U.1037","timeUTC":1625226201133};
    const fish_log_raw_message = {message : fish_log};
    const fish_log_expected = 
    {
        "rawMsg": fish_log_raw_message,
        "msg": {"serviceId":"1993","sessionId":"7ee70c57-809b-45f3-9d7f-43ec993545d3","sessionStatus":"lose","fishStatus":"lose","sessionType":"bullet","timestamp":1625226201133,"userId":"user1","totalBullet":1,"refFishId":31,"winAmount":6000,"betAmount":200000,"winloss":-194000,"tableType":"vip","tableId":"120482fa-53f6-42f8-bb63-ef0f749d168f","fireType":2,"metaData":{"midAutumn":{"status":"running","fishKind":31,"startTime":1624416030734,"endTime":1627108046764,"totalTime":2692016030,"combinationId":2,"combinationItems":[5,1,5,4,4],"avgBetAmt":2000,"multiplier":3,"wonItemId":4,"currentItems":[4],"amount":6000,"betAmt":200000}},"userType":"user","displayName":"Ktek U.1037","userBrand":"xxx","betIdsAggs":[{"betId":"140","count":1}],"fishIds":[31],"winFishDetails":[],"jpWinAmount":0,"godzillaInfo":null,"gameKind":"3","jpWinIds":[],"dragonRound":"","totalDragonBall":null,"isFinishedDragon":false,"eventSanta":null,"eventNewYearInfo":{"gold":[],"lixi":[],"lixiCount":0},"isAuto":false,"isSkipped":false,"formatVersion":"0-0","userInfo":{"userId":"user1","userType":"user","userBrand":"xxx","displayName":"Ktek U.1037"},"betInfo":[{"betId":140,"type":"bullet","unitAmount":200000,"amount":200000,"fishId":31,"fishCount":1}],"winInfo":[{"betId":140,"type":"bullet","fishId":31,"fishStatus":"lose","unitAmount":0,"amount":0,"totalAmount":6000,"fishCount":1,"itemRewards":[{"id":"mid-autumn-combination","type":"2_51544","unitAmount":6000,"amount":6000,"count":1},{"id":"mid-autumn-item","type":4,"unitAmount":0,"amount":0,"count":1}],"totalRewardAmount":6000}]},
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

    testModelFish(fish_log_output, SERVICE, funcName);

    runTestSuccess(SERVICE,funcName);
}



// 5 items -> win combination with money!
async function testEventMidAutumn_Combination() {
    const funcName = `${SERVICE}${arguments.callee.name}`;
    const fish_log = {"logType":"GameResult","requestType":"Command","category":"fish","service":"ktf_1993","internal":"1993","action":"Bet","logInfo":{"result":{"playSessionId":"0d4b5726-6361-40a4-b51b-58b1f10077b8","betAmt":100,"betId":10,"dragonRound":"","payout":18,"multiplier":1,"fcate":"normal-fish","skillBetAmt":0,"gameServerID":"5730","gameServerKind":"1","desk":"7338c34a-558e-4ac6-b29e-b67ef2ad9374","winAmount":0,"bullet":100,"earn":0,"fishKind":11,"fishID":55,"bulletID":0,"ticketId":0,"bulletID2":"7499924a-e3b5-47a9-9c9f-9935092cf7c7","ticketId2":"7499924a-e3b5-47a9-9c9f-9935092cf7c7","currentWallet":159143480,"description":"Bet result - lose","status":"LOSE","isAuto":false,"fireType":3,"eventItem":{"id":"2c7e6063-37fe-417a-a2d2-0e953fd15031","type":"mid-autumn","status":"running","fishKind":11,"wonItemId":5,"itemIds":[],"startTime":1624416030734,"endTime":1627108046764,"totalTime":2692016030,"combinationId":5,"combinationItems":[1,2,3,4,5],"reward":2100,"wAmt":2100,"avgBetAmt":100,"multiplier":21}},"userId":"ktek_user1183"},"playSessionId":"0d4b5726-6361-40a4-b51b-58b1f10077b8","userId":"user1","userType":"USER","displayName":"Ktek U.1183","timeUTC":1625131516848};
    const fish_log_raw_message = {message : fish_log};
    const fish_log_expected = 
    {
        "rawMsg": fish_log_raw_message,
        "msg": {"serviceId":"1993","sessionId":"0d4b5726-6361-40a4-b51b-58b1f10077b8","sessionStatus":"win","fishStatus":"lose","sessionType":"bullet","timestamp":1625131516848,"userId":"user1","totalBullet":1,"refFishId":11,"winAmount":2100,"betAmount":100,"winloss":2000,"tableType":"normal","tableId":"7338c34a-558e-4ac6-b29e-b67ef2ad9374","fireType":3,"metaData":{"midAutumn":{"status":"running","fishKind":11,"startTime":1624416030734,"endTime":1627108046764,"totalTime":2692016030,"combinationId":5,"combinationItems":[1,2,3,4,5],"avgBetAmt":100,"multiplier":21,"wonItemId":5,"currentItems":[],"amount":2100,"betAmt":100}},"userType":"user","displayName":"Ktek U.1183","userBrand":"xxx","betIdsAggs":[{"betId":"10","count":1}],"fishIds":[11],"winFishDetails":[],"jpWinAmount":0,"godzillaInfo":null,"gameKind":"1","jpWinIds":[],"dragonRound":"","totalDragonBall":null,"isFinishedDragon":false,"eventSanta":null,"eventNewYearInfo":{"gold":[],"lixi":[],"lixiCount":0},"isAuto":false,"isSkipped":false,"formatVersion":"0-0","userInfo":{"userId":"user1","userType":"user","userBrand":"xxx","displayName":"Ktek U.1183"},"betInfo":[{"betId":10,"type":"bullet","unitAmount":100,"amount":100,"fishId":11,"fishCount":1}],"winInfo":[{"betId":10,"type":"bullet","fishId":11,"fishStatus":"lose","unitAmount":0,"amount":0,"totalAmount":2100,"fishCount":1,"itemRewards":[{"id":"mid-autumn-combination","type":"5_12345","unitAmount":2100,"amount":2100,"count":1},{"id":"mid-autumn-item","type":5,"unitAmount":0,"amount":0,"count":1}],"totalRewardAmount":2100}]},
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

    testModelFish(fish_log_output, SERVICE, funcName);

    runTestSuccess(SERVICE,funcName);
}

//EVENT XMAS21

async function testEventXmas21_CurNode() {
    const funcName = `${SERVICE}${arguments.callee.name}`;
    const fish_log = {"logType":"GameResult","requestType":"Command","category":"fish","service":"ktf_1993","internal":"1993","action":"Bet","logInfo":{"result":{"playSessionId":"8c0f6c5a-bee5-4334-8b08-123af4a525d6","betAmt":200000,"betId":140,"dragonRound":"","payout":6,"multiplier":1,"fcate":"normal-fish","skillBetAmt":0,"gameServerID":"6720","gameServerKind":"3","desk":"80f04b2a-8d81-4ed3-845c-066af68227af","winAmount":0,"bullet":200000,"earn":0,"fishKind":4,"fishID":5333,"bulletID":0,"ticketId":0,"bulletID2":"f560aa3d-24ec-4e93-bd67-e4e1c81ff723","ticketId2":"f560aa3d-24ec-4e93-bd67-e4e1c81ff723","currentWallet":58145000,"description":"Bet result - lose","status":"LOSE","isAuto":false,"fireType":3,"eventItem":{"id":"xmas-21-event","curNode":18}},"userId":"user1"},"playSessionId":"8c0f6c5a-bee5-4334-8b08-123af4a525d6","userId":"user1","userType":"USER","displayName":"Ktek U.1100","timeUTC":1632882835760,"kafkaInfo":{"topic":"staging-fish","partition":0,"offset":"2650496489"}};
    const fish_log_raw_message = {message : fish_log};
    const fish_log_expected = 
    {
        "rawMsg": fish_log_raw_message,
        "msg": {"serviceId":"1993","sessionId":"8c0f6c5a-bee5-4334-8b08-123af4a525d6","sessionStatus":"lose","fishStatus":"lose","sessionType":"bullet","timestamp":1632882835760,"userId":"user1","totalBullet":1,"refFishId":4,"winAmount":0,"betAmount":200000,"winloss":-200000,"tableType":"vip","tableId":"80f04b2a-8d81-4ed3-845c-066af68227af","fireType":3,"metaData":{"xmasEvent21":{"currentNode":18,"betAmt":200000}},"userType":"user","displayName":"Ktek U.1100","userBrand":"xxx","betIdsAggs":[{"betId":"140","count":1}],"fishIds":[4],"winFishDetails":[],"jpWinAmount":0,"godzillaInfo":null,"gameKind":"3","jpWinIds":[],"dragonRound":"","totalDragonBall":null,"isFinishedDragon":false,"eventSanta":null,"eventNewYearInfo":{"gold":[],"lixi":[],"lixiCount":0},"isAuto":false,"isSkipped":false,"formatVersion":"0-0","userInfo":{"userId":"user1","userType":"user","userBrand":"xxx","displayName":"Ktek U.1100"},"betInfo":[{"betId":140,"type":"bullet","unitAmount":200000,"amount":200000,"fishId":4,"fishCount":1}],"winInfo":[]},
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

async function testEventXmas21_Win() {
    const funcName = `${SERVICE}${arguments.callee.name}`;
    const fish_log = {"logType":"GameResult","requestType":"Command","category":"fish","service":"ktf_1993","internal":"1993","action":"Bet","logInfo":{"result":{"playSessionId":"9f63ad82-c2c4-4c79-8f4c-650ac6c217de","betAmt":10000,"betId":90,"dragonRound":"","payout":180,"multiplier":1,"fcate":"normal-fish","skillBetAmt":0,"gameServerID":"5730","gameServerKind":"1","desk":"68d25a2e-e1f0-4b4a-9125-d80373178145","winAmount":0,"bullet":10000,"earn":0,"fishKind":22,"fishID":61,"bulletID":0,"ticketId":0,"bulletID2":"f4d886b8-ca8e-45ac-bb7b-4d6ea6044e2f","ticketId2":"f4d886b8-ca8e-45ac-bb7b-4d6ea6044e2f","currentWallet":1271841724,"description":"Bet result - lose","status":"LOSE","isAuto":false,"fireType":0,"eventItem":{"id":"xmas-21-event","type":3,"status":"running","fishKind":22,"wonItemId":3,"node":25,"extraItem":0,"startTime":1629703659828,"endTime":1630806208768,"totalTime":1102548940,"reward":10000,"wAmt":10000,"isWin":true,"numOfRoll":4}},"userId":"user1"},"playSessionId":"9f63ad82-c2c4-4c79-8f4c-650ac6c217de","userId":"user1","userType":"USER","displayName":"Ktek U.1220","timeUTC":1629885439131};
    const fish_log_raw_message = {message : fish_log};
    const fish_log_expected = 
    {
        "rawMsg": fish_log_raw_message,
        "msg": {"serviceId":"1993","sessionId":"9f63ad82-c2c4-4c79-8f4c-650ac6c217de","sessionStatus":"draw","fishStatus":"lose","sessionType":"bullet","timestamp":1629885439131,"userId":"user1","totalBullet":1,"refFishId":22,"winAmount":10000,"betAmount":10000,"winloss":0,"tableType":"normal","tableId":"68d25a2e-e1f0-4b4a-9125-d80373178145","fireType":0,"metaData":{"xmasEvent21":{"type":3,"status":"running","fishKind":22,"startTime":1629703659828,"endTime":1630806208768,"extraItem":0,"totalTime":1102548940,"numOfRoll":4,"isWin":true,"node":25,"wonItemId":3,"wAmt":10000,"betAmt":10000}},"userType":"user","displayName":"Ktek U.1220","userBrand":"xxx","betIdsAggs":[{"betId":"90","count":1}],"fishIds":[22],"winFishDetails":[],"jpWinAmount":0,"godzillaInfo":null,"gameKind":"1","jpWinIds":[],"dragonRound":"","totalDragonBall":null,"isFinishedDragon":false,"eventSanta":null,"eventNewYearInfo":{"gold":[],"lixi":[],"lixiCount":0},"isAuto":false,"isSkipped":false,"formatVersion":"0-0","userInfo":{"userId":"user1","userType":"user","userBrand":"xxx","displayName":"Ktek U.1220"},"betInfo":[{"betId":90,"type":"bullet","unitAmount":10000,"amount":10000,"fishId":22,"fishCount":1}],"winInfo":[{"betId":90,"type":"bullet","fishId":22,"fishStatus":"lose","unitAmount":0,"amount":0,"totalAmount":10000,"fishCount":1,"itemRewards":[{"id":"xmas-21-event","type":3,"unitAmount":10000,"amount":10000,"count":1},{"id":"xmas-21-event-dice-point","type":3,"unitAmount":0,"amount":0,"count":1}],"totalRewardAmount":10000}]},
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

async function testEventXmas_Extra() {
    const funcName = `${SERVICE}${arguments.callee.name}`;
    const fish_log = {"logType":"GameResult","requestType":"Command","category":"fish","service":"ktf_1993","internal":"1993","action":"Bet","logInfo":{"result":{"playSessionId":"9f63ad82-c2c4-4c79-8f4c-650ac6c217de","betAmt":10000,"betId":90,"dragonRound":"","payout":6,"multiplier":1,"fcate":"normal-fish","skillBetAmt":0,"gameServerID":"5730","gameServerKind":"1","desk":"68d25a2e-e1f0-4b4a-9125-d80373178145","winAmount":0,"bullet":10000,"earn":0,"fishKind":4,"fishID":108,"bulletID":0,"ticketId":0,"bulletID2":"59691c1c-0203-4050-9045-5257d8f84943","ticketId2":"59691c1c-0203-4050-9045-5257d8f84943","currentWallet":1281831724,"description":"Bet result - lose","status":"LOSE","isAuto":false,"fireType":0,"eventItem":{"id":"xmas-21-event","type":5,"status":"running","fishKind":4,"wonItemId":25,"node":25,"extraItem":4,"startTime":1629703659826,"endTime":1630806208766,"totalTime":1102548940,"reward":10000000,"wAmt":10000000,"isWin":true}},"userId":"ktek_user1220"},"playSessionId":"9f63ad82-c2c4-4c79-8f4c-650ac6c217de","userId":"user1","userType":"USER","displayName":"Ktek U.1220","timeUTC":1629885448773};
    const fish_log_raw_message = {message : fish_log};
    const fish_log_expected = 
    {
        "rawMsg": fish_log_raw_message,
        "msg": {"serviceId":"1993","sessionId":"9f63ad82-c2c4-4c79-8f4c-650ac6c217de","sessionStatus":"win","fishStatus":"lose","sessionType":"bullet","timestamp":1629885448773,"userId":"user1","totalBullet":1,"refFishId":4,"winAmount":10000000,"betAmount":10000,"winloss":9990000,"tableType":"normal","tableId":"68d25a2e-e1f0-4b4a-9125-d80373178145","fireType":0,"metaData":{"xmasEvent21":{"type":5,"status":"running","fishKind":4,"startTime":1629703659826,"endTime":1630806208766,"extraItem":4,"totalTime":1102548940,"isWin":true,"node":25,"wonItemId":25,"wAmt":10000000,"betAmt":10000}},"userType":"user","displayName":"Ktek U.1220","userBrand":"xxx","betIdsAggs":[{"betId":"90","count":1}],"fishIds":[4],"winFishDetails":[],"jpWinAmount":0,"godzillaInfo":null,"gameKind":"1","jpWinIds":[],"dragonRound":"","totalDragonBall":null,"isFinishedDragon":false,"eventSanta":null,"eventNewYearInfo":{"gold":[],"lixi":[],"lixiCount":0},"isAuto":false,"isSkipped":false,"formatVersion":"0-0","userInfo":{"userId":"user1","userType":"user","userBrand":"xxx","displayName":"Ktek U.1220"},"betInfo":[{"betId":90,"type":"bullet","unitAmount":10000,"amount":10000,"fishId":4,"fishCount":1}],"winInfo":[{"betId":90,"type":"bullet","fishId":4,"fishStatus":"lose","unitAmount":0,"amount":0,"totalAmount":10000000,"fishCount":1,"itemRewards":[{"id":"xmas-21-event","type":25,"unitAmount":10000000,"amount":10000000,"count":1},{"id":"xmas-21-event-dice-point","type":5,"unitAmount":0,"amount":0,"count":1}],"totalRewardAmount":10000000}]},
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


//five-fruits combo
async function testEventFireFruitsCombo() {
    const funcName = `${SERVICE}${arguments.callee.name}`;
    const fish_log = {"logType":"GameResult","requestType":"Command","category":"fish","service":"ktf_1993","internal":"1993","action":"Bet","logInfo":{"result":{"playSessionId":"1b9c3f55-4f6b-4a6f-b9ad-4b7f08c2b0f8","betAmt":200000,"betId":140,"dragonRound":"","payout":2,"multiplier":1,"fcate":"normal-fish","skillBetAmt":0,"gameServerID":"6720","gameServerKind":"3","desk":"ed8c34c6-e2a3-4780-bc6f-97ec7b7118e9","winAmount":400000,"bullet":200000,"earn":400000,"fishKind":0,"fishID":166087,"bulletID":0,"ticketId":0,"bulletID2":"f968eee4-5f59-474e-bd8e-1afc0806787a","ticketId2":"f968eee4-5f59-474e-bd8e-1afc0806787a","currentWallet":59529823880,"description":"Bet result - win","status":"WIN","isAuto":false,"fireType":3,"eventItem":{"id":"1993-new-year-event","type":"combo","fishKind":27,"wonItemIds":[4],"itemIds":[1,5],"startTime":1636175428303,"endTime":1636176428303,"totalTime":1000000,"wAmt":10000000}},"userId":"qc_user17"},"playSessionId":"1b9c3f55-4f6b-4a6f-b9ad-4b7f08c2b0f8","userId":"qc_user17","userType":"USER","displayName":"Str","timeUTC":1636175428303,"kafkaInfo":{"topic":"staging-fish","partition":0,"offset":"2669797973"}};
    const fish_log_raw_message = {message : fish_log};
    const fish_log_expected = 
    {
        "rawMsg": fish_log_raw_message,
        "msg": {"serviceId":"1993","sessionId":"1b9c3f55-4f6b-4a6f-b9ad-4b7f08c2b0f8","sessionStatus":"win","fishStatus":"win","sessionType":"bullet","timestamp":1636175428303,"userId":"qc_user17","totalBullet":1,"refFishId":0,"winAmount":10400000,"betAmount":200000,"winloss":10200000,"tableType":"vip","tableId":"ed8c34c6-e2a3-4780-bc6f-97ec7b7118e9","fireType":3,"metaData":{"fiveFruits":{"id":"1993-new-year-event","type":"combo","fishKind":27,"wonItemIds":[4],"itemIds":[1,5],"startTime":1636175428303,"endTime":1636176428303,"totalTime":1000000,"wAmt":10000000}},"userType":"user","displayName":"Str","userBrand":"unknown","betIdsAggs":[{"betId":"140","count":1}],"fishIds":[0],"winFishDetails":[{"fishId":0,"winAmount":400000,"betId":140,"betAmount":200000}],"jpWinAmount":0,"godzillaInfo":null,"gameKind":"3","jpWinIds":[],"dragonRound":"","totalDragonBall":null,"isFinishedDragon":false,"eventSanta":null,"eventNewYearInfo":{"gold":[],"lixi":[],"lixiCount":0},"isAuto":false,"isSkipped":false,"formatVersion":"0-0","userInfo":{"userId":"qc_user17","userType":"user","userBrand":"unknown","displayName":"Str"},"betInfo":[{"betId":140,"type":"bullet","unitAmount":200000,"amount":200000,"fishId":0,"fishCount":1}],"winInfo":[{"betId":140,"type":"bullet","fishId":0,"fishStatus":"win","unitAmount":400000,"amount":400000,"totalAmount":10400000,"fishCount":1,"itemRewards":[{"id":"1993-new-year-event-combo","type":4,"unitAmount":10000000,"amount":10000000,"count":1}],"totalRewardAmount":10000000}]},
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

//five-fruits double
async function testEventFireFruitsDouble() {
    const funcName = `${SERVICE}${arguments.callee.name}`;
    const fish_log = {"logType":"GameResult","requestType":"Command","category":"fish","service":"ktf_1993","internal":"1993","action":"Bet","logInfo":{"result":{"playSessionId":"1b9c3f55-4f6b-4a6f-b9ad-4b7f08c2b0f8","betAmt":200000,"betId":140,"dragonRound":"","payout":2,"multiplier":1,"fcate":"normal-fish","skillBetAmt":0,"gameServerID":"6720","gameServerKind":"3","desk":"ed8c34c6-e2a3-4780-bc6f-97ec7b7118e9","winAmount":400000,"bullet":200000,"earn":400000,"fishKind":0,"fishID":166087,"bulletID":0,"ticketId":0,"bulletID2":"f968eee4-5f59-474e-bd8e-1afc0806787a","ticketId2":"f968eee4-5f59-474e-bd8e-1afc0806787a","currentWallet":59529823880,"description":"Bet result - win","status":"WIN","isAuto":false,"fireType":3,"eventItem":{"id":"1993-new-year-event","type":"double","fishKind":27,"wonItemIds":[2],"itemIds":[1,5],"startTime":1636175428303,"endTime":1636176428303,"totalTime":1000000,"wAmt":100000}},"userId":"qc_user17"},"playSessionId":"1b9c3f55-4f6b-4a6f-b9ad-4b7f08c2b0f8","userId":"qc_user17","userType":"USER","displayName":"Str","timeUTC":1636175428303,"kafkaInfo":{"topic":"staging-fish","partition":0,"offset":"2669797973"}}
    const fish_log_raw_message = {message : fish_log};
    const fish_log_expected = 
    {
        "rawMsg": fish_log_raw_message,
        "msg": {"serviceId":"1993","sessionId":"1b9c3f55-4f6b-4a6f-b9ad-4b7f08c2b0f8","sessionStatus":"win","fishStatus":"win","sessionType":"bullet","timestamp":1636175428303,"userId":"qc_user17","totalBullet":1,"refFishId":0,"winAmount":500000,"betAmount":200000,"winloss":300000,"tableType":"vip","tableId":"ed8c34c6-e2a3-4780-bc6f-97ec7b7118e9","fireType":3,"metaData":{"fiveFruits":{"id":"1993-new-year-event","type":"double","fishKind":27,"wonItemIds":[2],"itemIds":[1,5],"startTime":1636175428303,"endTime":1636176428303,"totalTime":1000000,"wAmt":100000}},"userType":"user","displayName":"Str","userBrand":"unknown","betIdsAggs":[{"betId":"140","count":1}],"fishIds":[0],"winFishDetails":[{"fishId":0,"winAmount":400000,"betId":140,"betAmount":200000}],"jpWinAmount":0,"godzillaInfo":null,"gameKind":"3","jpWinIds":[],"dragonRound":"","totalDragonBall":null,"isFinishedDragon":false,"eventSanta":null,"eventNewYearInfo":{"gold":[],"lixi":[],"lixiCount":0},"isAuto":false,"isSkipped":false,"formatVersion":"0-0","userInfo":{"userId":"qc_user17","userType":"user","userBrand":"unknown","displayName":"Str"},"betInfo":[{"betId":140,"type":"bullet","unitAmount":200000,"amount":200000,"fishId":0,"fishCount":1}],"winInfo":[{"betId":140,"type":"bullet","fishId":0,"fishStatus":"win","unitAmount":400000,"amount":400000,"totalAmount":500000,"fishCount":1,"itemRewards":[{"id":"1993-new-year-event-double","type":2,"unitAmount":100000,"amount":100000,"count":1}],"totalRewardAmount":100000}]},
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
    console.log('\n===== Begin Unit Test Fish 1993 =====\n');


    await testNormalFishWin();
    await testNormalFishLose();


    //// event trung thu
    await testEventMidAutumn_Items();
    await testEventMidAutumn_Combination();

    //event mid autumn miniboss
    await testEventMidAutumn_Items_Miniboss();
    await testEventMidAutumn_Combination_Miniboss();

    // event midautumn dragon
    await testEventMidAutumn_Combination_Dragon();
    await testEventMidAutumn_Items_Dragon();

    await testEventXmas21_CurNode();
    await testEventXmas21_Win();
    await testEventXmas_Extra();

    await testEventFireFruitsCombo();
    await testEventFireFruitsDouble();

}




// runTest();

module.exports = {
    runTest
}