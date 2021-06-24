var diff = require('deep-diff');
const testUtil = require('../../common/test-util');

const battleResultModel = require('../../../src/services/command/model/battle/battle-result.model');
const battleEndSessionModel = require('../../../src/services/command/model/battle/battle-session-result.model');

const userService = require('../../../src/services/user-service');


userService.setCached({userId: 'user1', userType : 'USER', brandId : 'xxx', displayName : 'USER 1'});

function runTestSuccess(testcase) {
    console.log(`test-battle-result-6999-da-ga -> ${testcase}: \x1b[32m Passed ✓ \x1b[0m`);

}

function runTestFail(testcase,differences) {
    console.log(`test-battle-result-6999-da-ga -> ${testcase}: \x1b[31m Fail 𐄂 \x1b[0m`);
    console.log(differences);
    process.exit();

}
// ----COCK FIGHTING - DA 🐓 : ----
const battle_log = {"service":"ktb_6999","internal":"6999","logInfo":{"payload":{"tableId":"69991215743194"},"result":{"playerLogs":[{"displayName":"Ktek U.1178","betStartTime":1600836288071,"totalBet":160000,"jackpotWinAmount":0,"totalWin":99000,"betInfos":[{"gate":1,"moneyWin":0,"rate":0.98,"moneyBet":10000,"round":1},{"gate":2,"moneyWin":99000,"rate":0.98,"moneyBet":50000,"round":1},{"gate":3,"moneyWin":0,"rate":0.98,"moneyBet":100000,"round":1}],"betEndTime":1600836293314,"playerId":"user1","playerType":"USER"}],"startTime":1600836283109,"details":{"acts":"3|0,3|0,-3:3:65:60;5|5:3:-4:1:1:140,7|2:2:4,1:4:61:60;8|3,8|3,1:4:61:60;8|3,8|3,1:4:61:60;8|3,8|3,1:4:61:60;8|3,8|3,1:4:61:60;8|3,8|3,1:4:61:60;8|3,8|3,1:4:61:60;8|3,8|3,1:4:61:60;8|3,8|3,1:4:61:60;8|2,8|1,1:4:61:60;10|3:-5:1:1,6|0:1:4,1:4:56:60;5|2:3:0:1:2:140,10|3:-4:1:5,2:5:56:56;8|1,8|2,2:5:56:56;8|2,8|1,2:5:56:56;11|4:0:0,11|3:0:3,0:3:56:56;8|3,8|3,0:3:56:56;11|4:0:-2,11|3:0:1,-2:1:56:56;11|3:0:0,11|4:0:3,0:3:56:56;12|4:3:0:1:2,12|4:3:0:1:3,2:3:56:56;3|300,3|190,2:3:56:56;5|5:1:0:1:1:150,5|4:1:-3:1:4:150,1:4:56:53;5|5:2:0:1:2:120,10|1:-5:1:5,2:5:56:48;8|3,8|3,2:5:56:48;5|4:3:0:1:2:150,5|3:3:-5:1:5:150,2:5:56:43;8|3,8|3,2:5:56:43;11|4:0:0,11|3:0:3,0:3:56:43;8|1,8|2,0:3:56:43;8|3,8|3,0:3:56:43;11|4:0:-2,11|3:0:1,-2:1:56:43;8|1,8|2,-2:1:56:43;11|1:0:-3,11|2:-4:0,-3:0:56:39;8|3,8|3,-3:0:56:39;5|5:2:-5:1:-2:120,7|2:2:1,-2:1:51:39;5|5:2:0:1:-1:150,4|1:2,-1:2:51:39;11|3:0:1,11|4:0:4,1:4:51:39;11|4:0:-1,11|3:0:2,-1:2:51:39;11|4:0:-3,11|3:0:0,-3:0:51:39;5|5:3:0:1:0:140,4|3:-4,0:-4:51:39;4|2:1,5|5:3:0:1:-2:100,1:-2:51:39;8|2,8|1,1:-2:51:39;11|4:0:3,11|3:0:0,3:0:51:39;8|3,8|3,3:0:51:39;11|13:0:2,11|14:-5:-1,2:-1:51:34;5|5:3:-4:1:3:130,5|4:3:0:1:0:130,3:0:47:34;4|2:4,5|5:2:0:1:1:110,4:1:47:34;6|-6:1:4,6|0:1:1,4:1:41:34;5|5:1:0:1:1:110,4|3:5,1:5:41:34;5|4:3:0:1:2:110,5|3:3:0:1:5:110,2:5:41:34;4|2:1,5|5:3:0:1:4:100,1:4:41:34;5|4:3:0:1:1:150,5|3:3:0:1:4:150,1:4:41:34;4|1:0,5|5:1:0:1:3:130,0:3:41:34;5|2:3:0:1:1:130,10|3:-5:1:4,1:4:41:29;5|4:1:-6:1:0:130,5|3:1:0:1:3:130,0:3:35:29;12|5:2:0:1:1,12|4:2:0:1:2,1:2:35:29;5|3:1:0:1:0:120,5|4:1:0:1:3:120,0:3:35:29;5|4:2:0:1:0:100,5|5:2:0:1:3:100,0:3:35:29;5|5:3:0:1:1:100,4|2:4,1:4:35:29;12|4:3:-5:1:3,12|4:3:0:1:4,3:4:30:29;5|3:3:0:1:2:140,5|4:3:0:1:5:140,2:5:30:29;5|4:3:0:1:2:140,5|3:3:0:1:5:140,2:5:30:29;5|4:1:0:1:1:150,5|4:1:0:1:4:150,1:4:30:29;10|1:-6:1:0,5|5:1:0:1:3:150,0:3:24:29;5|5:1:0:1:1:120,4|1:4,1:4:24:29;12|5:2:0:1:2,12|4:2:-8:2:3,2:3:24:21;11|12:-5:2,11|11:0:3,2:3:19:21;5|4:1:-6:1:1:110,5|3:1:0:1:4:110,1:4:13:21;11|1:0:0,11|2:-5:3,0:3:13:16;6|0:1:0,6|0:1:3,0:3:13:16;11|3:0:2,11|4:0:5,2:5:13:16;11|4:0:0,11|3:0:3,0:3:13:16;11|3:0:2,11|4:0:5,2:5:13:16;5|2:3:0:1:2:110,6|-5:1:5,2:5:13:11;8|3,8|3,2:5:13:11;8|3,8|3,2:5:13:11;8|1,8|2,2:5:13:11;8|2,8|1,2:5:13:11;8|1,8|2,2:5:13:11;6|0:1:2,6|0:1:5,2:5:13:11;8|3,8|3,2:5:13:11;8|1,8|2,2:5:13:11;5|4:3:0:1:2:110,5|3:3:0:1:5:110,2:5:13:11;8|1,8|2,2:5:13:11;8|3,8|3,2:5:13:11;8|3,8|3,2:5:13:11;8|3,8|3,2:5:13:11;8|2,8|1,2:5:13:11;8|2,8|1,2:5:13:11;8|2,8|1,2:5:13:11;8|1,8|2,2:5:13:11;8|3,8|3,2:5:13:11;8|2,8|1,2:5:13:11;8|3,8|3,2:5:13:11;8|3,8|3,2:5:13:11;8|2,8|1,2:5:13:11;8|2,8|1,2:5:13:11;11|4:0:0,11|3:0:3,0:3:13:11;5|3:1:0:1:0:130,5|4:1:0:1:3:130,0:3:13:11;11|4:0:-2,11|3:0:1,-2:1:13:11;8|2,8|1,-2:1:13:11;8|1,8|2,-2:1:13:11;8|3,8|3,-2:1:13:11;8|3,8|3,-2:1:13:11;8|3,8|3,-2:1:13:11;8|3,8|3,-2:1:13:11;8|3,8|3,-2:1:13:11;8|2,8|1,-2:1:13:11;11|14:-4:-3,11|13:0:0,-3:0:9:11;8|3,8|3,-3:0:9:11;11|4:0:-5,11|3:0:-2,-5:-2:9:11;5|5:1:0:1:-5:100,5|4:1:0:1:-2:100,-5:-2:9:11;8|3,8|3,-5:-2:9:11;8|3,8|3,-5:-2:9:11;5|2:1:0:1:-4:120,6|-5:1:-1,-4:-1:9:6;11|13:0:-3,11|14:-4:0,-3:0:9:2;8|2,8|1,-3:0:9:2;8|2,8|1,-3:0:9:2;5|5:3:0:1:-2:100,5|4:3:0:1:1:100,-2:1:9:2;8|3,8|3,-2:1:9:2;10|1:-4:1:-3,5|5:1:0:1:0:100,-3:0:5:2;8|3,8|3,-3:0:5:2;5|4:2:0:1:-3:110,5|4:2:0:1:0:110,-3:0:5:2;11|4:0:-5,11|3:0:-2,-5:-2:5:2;8|3,8|3,-5:-2:5:2;8|3,8|3,-5:-2:5:2;8|2,8|1,-5:-2:5:2;8|2,8|1,-5:-2:5:2;8|3,8|3,-5:-2:5:2;5|4:1:0:1:-5:100,5|5:1:0:1:-2:100,-5:-2:5:2;8|3,8|3,-5:-2:5:2;8|1,8|2,-5:-2:5:2;8|3,8|3,-5:-2:5:2;8|1,8|2,-5:-2:5:2;8|1,8|2,-5:-2:5:2;5|5:2:0:1:-4:140,4|1:-1,-4:-1:5:2;8|1,8|2,-4:-1:5:2;8|3,8|3,-4:-1:5:2;8|2,8|1,-4:-1:5:2;5|4:3:0:1:-4:150,5|5:3:0:1:-1:150,-4:-1:5:2;5|4:3:0:1:-3:120,5|4:3:0:1:0:120,-3:0:5:2;8|1,8|2,-3:0:5:2;11|14:-6:-4,11|13:0:-1,-4:-1:0:2;"},"currentResultObj":{"fBId":2,"fIdWin":2,"fAId":1},"totalMoneyBet":160000,"gateLogs":[{"winMoney":0,"totalBot":0,"betMoneyBot":0,"status":"l","totalRealPlayer":1,"winMoneyBot":0,"round":1,"winMoneyPlayer":0,"betMoney":10000,"gateId":1,"rate":0.98,"betMoneyPlayer":10000},{"winMoney":0,"totalBot":0,"betMoneyBot":0,"status":"w","totalRealPlayer":0,"winMoneyBot":0,"round":2,"winMoneyPlayer":0,"betMoney":0,"gateId":2,"rate":0.98,"betMoneyPlayer":0},{"winMoney":0,"totalBot":0,"betMoneyBot":0,"status":"l","totalRealPlayer":0,"winMoneyBot":0,"round":3,"winMoneyPlayer":0,"betMoney":0,"gateId":3,"rate":0.98,"betMoneyPlayer":0},{"winMoney":99000,"totalBot":0,"betMoneyBot":0,"status":"w","totalRealPlayer":1,"winMoneyBot":0,"round":1,"winMoneyPlayer":99000,"betMoney":50000,"gateId":2,"rate":0.98,"betMoneyPlayer":50000},{"winMoney":0,"totalBot":0,"betMoneyBot":0,"status":"l","totalRealPlayer":0,"winMoneyBot":0,"round":2,"winMoneyPlayer":0,"betMoney":0,"gateId":3,"rate":0.98,"betMoneyPlayer":0},{"winMoney":0,"totalBot":0,"betMoneyBot":0,"status":"l","totalRealPlayer":1,"winMoneyBot":0,"round":1,"winMoneyPlayer":0,"betMoney":100000,"gateId":3,"rate":0.98,"betMoneyPlayer":100000},{"winMoney":0,"totalBot":0,"betMoneyBot":0,"status":"l","totalRealPlayer":0,"winMoneyBot":0,"round":3,"winMoneyPlayer":0,"betMoney":0,"gateId":1,"rate":0.98,"betMoneyPlayer":0},{"winMoney":0,"totalBot":0,"betMoneyBot":0,"status":"l","totalRealPlayer":0,"winMoneyBot":0,"round":2,"winMoneyPlayer":0,"betMoney":0,"gateId":1,"rate":0.98,"betMoneyPlayer":0},{"winMoney":0,"totalBot":0,"betMoneyBot":0,"status":"w","totalRealPlayer":0,"winMoneyBot":0,"round":3,"winMoneyPlayer":0,"betMoney":0,"gateId":2,"rate":0.98,"betMoneyPlayer":0}],"endTime":1600836424556,"history":{"gameNum":"#100130","fighterIds":[1,2],"fighterIdWin":2,"matchStartAt":1600836283109,"findKey":"1_2","matchDuration":107411},"gameNum":"#100130","totalMoneyWin":99000,"gameResult":[{"f2":2,"f1":1,"hp1":0,"hp2":2}]}},"requestId":"","category":"battle","playSessionId":"ddcb6292971d45ccba99171ebc471465","userId":"","timeUTC":1600836424556,"logType":"GameResult","requestType":"Command","kafkaInfo":{"key":null,"offset":667921514,"partition":0,"timestamp":1600836426515,"topic":"staging"}};

async function testLogResult() {
    const funcName = arguments.callee.name;

    const battle_log_raw_message = {message : battle_log};
    const battle_log_expected = [
        {
            "rawMsg": battle_log_raw_message,
            "msg": {"userId":"user1","userType":"user","userBrand":"xxx","sessionStatus":"lose","betInfo":{"betStartTime":1600836288071,"betEndTime":1600836293314,"betGates":[{"gateId":1,"itemId":1,"betAmount":10000,"winAmount":0,"rate":0.98,"round":1},{"gateId":2,"itemId":2,"betAmount":50000,"winAmount":99000,"rate":0.98,"round":1},{"gateId":3,"itemId":"draw-2-1","betAmount":100000,"winAmount":0,"rate":0.98,"round":1}]},"totalBetAmount":160000,"totalWinAmount":99000,"totalWinloss":-61000,"totalNormalWinAmount":99000,"totalJpWinAmount":0,"totalJpWinIds":[],"totalJpWinGateIds":[],"serviceCategory":"ktb_6999","serviceId":"6999","sessionId":"ddcb6292971d45ccba99171ebc471465","gameNum":"#100130","tableId":"69991215743194","sessionStartTime":1600836283109,"sessionEndTime":1600836424556,"sessionResult":{"fBId":2,"fIdWin":2,"fAId":1},"fighterIds":[1,2],"isSkipped":false},
            "transformVersion":"1.0"
        }
    ]
    const battle_log_output = await battleResultModel.build(battle_log, battle_log_raw_message);
    const battle_log_output_cloned = JSON.parse(JSON.stringify(battle_log_output));
    
    // console.log(`data: ${JSON.stringify(battle_log_output_cloned[0].msg)}`);
    battle_log_output.forEach( battleResultData => {
        testUtil.compareRawMessage(battleResultData, battle_log_raw_message);
    })

    const differences = diff(battle_log_output_cloned, battle_log_expected);

    if (differences) {
        runTestFail(funcName,differences);
    }
    runTestSuccess(funcName)
}


async function testLogEndSession() {
    const funcName = arguments.callee.name;

    const battle_log_raw_message = {message : battle_log};
    const battle_log_expected = {
            "rawMsg": battle_log_raw_message,
            "msg": {"history":{"gameNum":"#100130","fighterIds":[1,2],"fighterIdWin":2,"matchStartAt":1600836283109,"findKey":"1_2","matchDuration":107411},"sessionResult":{"fBId":2,"fIdWin":2,"fAId":1},"gameResult":[{"f2":2,"f1":1,"hp1":0,"hp2":2}],"endTime":1600836424556,"startTime":1600836283109,"serviceId":"6999","exServiceId":"ktb_6999","sessionId":"ddcb6292971d45ccba99171ebc471465","totalMoneyWin":99000,"totalMoneyBet":160000},
            "transformVersion":"1.0",
            "_isValid": true
    };

    const battle_log_output = await battleEndSessionModel.build(battle_log, battle_log_raw_message);
    const battle_log_output_cloned = JSON.parse(JSON.stringify(battle_log_output));
    
    // console.log(`data: ${JSON.stringify(battle_log_output_cloned.msg)}`);
        testUtil.compareRawMessage(battle_log_output, battle_log_raw_message);

    const differences = diff(battle_log_output_cloned, battle_log_expected);

    if (differences) {
        runTestFail(funcName,differences);
    }
    runTestSuccess(funcName)
}




async function runTest() {
    await testLogResult();
    await testLogEndSession();

}


runTest();