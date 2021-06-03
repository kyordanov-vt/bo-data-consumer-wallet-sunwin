var diff = require('deep-diff');
const testUtil = require('../../common/test-util');

const battleResultModel = require('../../../src/services/command/model/battle/battle-result.model');
const battleEndSessionModel = require('../../../src/services/command/model/battle/battle-session-result.model');

const userService = require('../../../src/services/user-service');


userService.setCached({userId: 'user1', userType : 'USER', brandId : 'xxx', displayName : 'USER 1'});

function runTestSuccess(testcase) {
    console.log(`test-battle-result-6998-horse3D -> ${testcase}: \x1b[32m Passed ✓ \x1b[0m`);

}

function runTestFail(testcase,differences) {
    console.log(`test-battle-result-6998-horse3D -> ${testcase}: \x1b[31m Fail 𐄂 \x1b[0m`);
    console.log(differences);
    process.exit();

}
// ----Horse 🐎  3D ----
const battle_log = {"userId":"","playSessionId":"5cdbda25ac5a40c384cb32783f7f79ac","internal":"6998","category":"battle","requestId":"","service":"kts_6998","logInfo":{"payload":{"tableId":"699800"},"result":{"currentResultObj":{"matchStartAt":1622636214131,"mapId":1,"result":"0998761210439055341980232673062873850255073466408008483055676891438881076211765749325028056701516504942016305306086391424322200281618787687461664673468046854688469246954695470034167582","duration":65000},"startTime":1622636089480,"endTime":1622636279212,"details":{"rs":"4673468046854688469246954695470034167582","ri":"0998761210439055341980232673062873850255073466408008483055676891438881076211765749325028056701516504942016305306086391424322200281618787687461664673468046854688469246954695470034167582","hi":[{"id":1,"name":"HOÀNG SƠN","dex":0,"armor":0,"str":0,"strength":61.25,"curHealth":0,"agility":31.19,"groupNames":["HOÀNG SƠN"],"health":0,"tag":0},{"id":2,"name":"PHƯỚC VÂN","dex":0,"armor":0,"str":0,"strength":56.59,"curHealth":0,"agility":38.82,"groupNames":["PHƯỚC VÂN"],"health":0,"tag":0},{"id":3,"name":"PHIÊN VŨ","dex":0,"armor":0,"str":0,"strength":50.2,"curHealth":0,"agility":50,"groupNames":["PHIÊN VŨ"],"health":0,"tag":0},{"id":4,"name":"ĐẠM ANH","dex":0,"armor":0,"str":0,"strength":57.25,"curHealth":0,"agility":37.98,"groupNames":["ĐẠM ANH"],"health":0,"tag":0},{"id":5,"name":"SONG CÂU","dex":0,"armor":0,"str":0,"strength":38.12,"curHealth":0,"agility":71.9,"groupNames":["SONG CÂU"],"health":0,"tag":0},{"id":6,"name":"THANH HOA","dex":0,"armor":0,"str":0,"strength":46.08,"curHealth":0,"agility":57.8,"groupNames":["THANH HOA"],"health":0,"tag":0},{"id":7,"name":"THOẠI LAN","dex":0,"armor":0,"str":0,"strength":42.45,"curHealth":0,"agility":64.01,"groupNames":["THOẠI LAN"],"health":0,"tag":0},{"id":8,"name":"DUỆ TÔNG","dex":0,"armor":0,"str":0,"strength":63.52,"curHealth":0,"agility":27.65,"groupNames":["DUỆ TÔNG"],"health":0,"tag":0}]},"gateLogs":[{"betMoneyBot":0,"winMoneyPlayer":0,"betMoney":1000,"gateId":1,"totalBot":0,"status":"l","code":"1","totalRealPlayer":1,"winMoney":0,"winMoneyBot":0,"betMoneyPlayer":1000,"rates":[7.7]},{"betMoneyBot":0,"winMoneyPlayer":0,"betMoney":1000,"gateId":2,"totalBot":0,"status":"l","code":"2","totalRealPlayer":1,"winMoney":0,"winMoneyBot":0,"betMoneyPlayer":1000,"rates":[8.7]},{"betMoneyBot":0,"winMoneyPlayer":7500,"betMoney":1000,"gateId":3,"totalBot":0,"status":"w","code":"3","totalRealPlayer":1,"winMoney":7500,"winMoneyBot":0,"betMoneyPlayer":1000,"rates":[6.5]},{"betMoneyBot":0,"winMoneyPlayer":0,"betMoney":1000,"gateId":4,"totalBot":0,"status":"l","code":"4","totalRealPlayer":1,"winMoney":0,"winMoneyBot":0,"betMoneyPlayer":1000,"rates":[6.2]},{"betMoneyBot":0,"winMoneyPlayer":0,"betMoney":1000,"gateId":5,"totalBot":0,"status":"l","code":"5","totalRealPlayer":1,"winMoney":0,"winMoneyBot":0,"betMoneyPlayer":1000,"rates":[35.4]},{"betMoneyBot":0,"winMoneyPlayer":0,"betMoney":1000,"gateId":6,"totalBot":0,"status":"l","code":"6","totalRealPlayer":1,"winMoney":0,"winMoneyBot":0,"betMoneyPlayer":1000,"rates":[3.5]},{"betMoneyBot":0,"winMoneyPlayer":0,"betMoney":1000,"gateId":7,"totalBot":0,"status":"l","code":"7","totalRealPlayer":1,"winMoney":0,"winMoneyBot":0,"betMoneyPlayer":1000,"rates":[17.3]},{"betMoneyBot":0,"winMoneyPlayer":0,"betMoney":1000,"gateId":8,"totalBot":0,"status":"l","code":"8","totalRealPlayer":1,"winMoney":0,"winMoneyBot":0,"betMoneyPlayer":1000,"rates":[7.6]},{"betMoneyBot":0,"winMoneyPlayer":0,"betMoney":0,"gateId":9,"totalBot":0,"status":"l","code":"1_2","totalRealPlayer":0,"winMoney":0,"winMoneyBot":0,"betMoneyPlayer":0,"rates":[26.5]},{"betMoneyBot":0,"winMoneyPlayer":0,"betMoney":0,"gateId":10,"totalBot":0,"status":"l","code":"1_3","totalRealPlayer":0,"winMoney":0,"winMoneyBot":0,"betMoneyPlayer":0,"rates":[22.9]},{"betMoneyBot":0,"winMoneyPlayer":0,"betMoney":0,"gateId":11,"totalBot":0,"status":"l","code":"1_4","totalRealPlayer":0,"winMoney":0,"winMoneyBot":0,"betMoneyPlayer":0,"rates":[21.9]},{"betMoneyBot":0,"winMoneyPlayer":0,"betMoney":0,"gateId":12,"totalBot":0,"status":"l","code":"1_5","totalRealPlayer":0,"winMoney":0,"winMoneyBot":0,"betMoneyPlayer":0,"rates":[77.8]},{"betMoneyBot":0,"winMoneyPlayer":0,"betMoney":0,"gateId":13,"totalBot":0,"status":"l","code":"1_6","totalRealPlayer":0,"winMoney":0,"winMoneyBot":0,"betMoneyPlayer":0,"rates":[13]},{"betMoneyBot":0,"winMoneyPlayer":0,"betMoney":0,"gateId":14,"totalBot":0,"status":"l","code":"1_7","totalRealPlayer":0,"winMoney":0,"winMoneyBot":0,"betMoneyPlayer":0,"rates":[45.8]},{"betMoneyBot":0,"winMoneyPlayer":0,"betMoney":0,"gateId":15,"totalBot":0,"status":"l","code":"1_8","totalRealPlayer":0,"winMoney":0,"winMoneyBot":0,"betMoneyPlayer":0,"rates":[22.7]},{"betMoneyBot":0,"winMoneyPlayer":0,"betMoney":0,"gateId":16,"totalBot":0,"status":"l","code":"2_3","totalRealPlayer":0,"winMoney":0,"winMoneyBot":0,"betMoneyPlayer":0,"rates":[25.3]},{"betMoneyBot":0,"winMoneyPlayer":0,"betMoney":0,"gateId":17,"totalBot":0,"status":"l","code":"2_4","totalRealPlayer":0,"winMoney":0,"winMoneyBot":0,"betMoneyPlayer":0,"rates":[25]},{"betMoneyBot":0,"winMoneyPlayer":0,"betMoney":0,"gateId":18,"totalBot":0,"status":"l","code":"2_5","totalRealPlayer":0,"winMoney":0,"winMoneyBot":0,"betMoneyPlayer":0,"rates":[80.5]},{"betMoneyBot":0,"winMoneyPlayer":0,"betMoney":0,"gateId":19,"totalBot":0,"status":"l","code":"2_6","totalRealPlayer":0,"winMoney":0,"winMoneyBot":0,"betMoneyPlayer":0,"rates":[14.6]},{"betMoneyBot":0,"winMoneyPlayer":0,"betMoney":0,"gateId":20,"totalBot":0,"status":"l","code":"2_7","totalRealPlayer":0,"winMoney":0,"winMoneyBot":0,"betMoneyPlayer":0,"rates":[55.2]},{"betMoneyBot":0,"winMoneyPlayer":0,"betMoney":0,"gateId":21,"totalBot":0,"status":"l","code":"2_8","totalRealPlayer":0,"winMoney":0,"winMoneyBot":0,"betMoneyPlayer":0,"rates":[26.3]},{"betMoneyBot":0,"winMoneyPlayer":0,"betMoney":0,"gateId":22,"totalBot":0,"status":"w","code":"3_4","totalRealPlayer":0,"winMoney":0,"winMoneyBot":0,"betMoneyPlayer":0,"rates":[20.9]},{"betMoneyBot":0,"winMoneyPlayer":0,"betMoney":0,"gateId":23,"totalBot":0,"status":"l","code":"3_5","totalRealPlayer":0,"winMoney":0,"winMoneyBot":0,"betMoneyPlayer":0,"rates":[60.5]},{"betMoneyBot":0,"winMoneyPlayer":0,"betMoney":0,"gateId":24,"totalBot":0,"status":"l","code":"3_6","totalRealPlayer":0,"winMoney":0,"winMoneyBot":0,"betMoneyPlayer":0,"rates":[12.9]},{"betMoneyBot":0,"winMoneyPlayer":0,"betMoney":0,"gateId":25,"totalBot":0,"status":"l","code":"3_7","totalRealPlayer":0,"winMoney":0,"winMoneyBot":0,"betMoneyPlayer":0,"rates":[45.9]},{"betMoneyBot":0,"winMoneyPlayer":0,"betMoney":0,"gateId":26,"totalBot":0,"status":"l","code":"3_8","totalRealPlayer":0,"winMoney":0,"winMoneyBot":0,"betMoneyPlayer":0,"rates":[22.9]},{"betMoneyBot":0,"winMoneyPlayer":0,"betMoney":0,"gateId":27,"totalBot":0,"status":"l","code":"4_5","totalRealPlayer":0,"winMoney":0,"winMoneyBot":0,"betMoneyPlayer":0,"rates":[62.1]},{"betMoneyBot":0,"winMoneyPlayer":0,"betMoney":0,"gateId":28,"totalBot":0,"status":"l","code":"4_6","totalRealPlayer":0,"winMoney":0,"winMoneyBot":0,"betMoneyPlayer":0,"rates":[11.5]},{"betMoneyBot":0,"winMoneyPlayer":0,"betMoney":0,"gateId":29,"totalBot":0,"status":"l","code":"4_7","totalRealPlayer":0,"winMoney":0,"winMoneyBot":0,"betMoneyPlayer":0,"rates":[43.4]},{"betMoneyBot":0,"winMoneyPlayer":0,"betMoney":0,"gateId":30,"totalBot":0,"status":"l","code":"4_8","totalRealPlayer":0,"winMoney":0,"winMoneyBot":0,"betMoneyPlayer":0,"rates":[23.5]},{"betMoneyBot":0,"winMoneyPlayer":0,"betMoney":0,"gateId":31,"totalBot":0,"status":"l","code":"5_6","totalRealPlayer":0,"winMoney":0,"winMoneyBot":0,"betMoneyPlayer":0,"rates":[36.8]},{"betMoneyBot":0,"winMoneyPlayer":0,"betMoney":0,"gateId":32,"totalBot":0,"status":"l","code":"5_7","totalRealPlayer":0,"winMoney":0,"winMoneyBot":0,"betMoneyPlayer":0,"rates":[175.9]},{"betMoneyBot":0,"winMoneyPlayer":0,"betMoney":0,"gateId":33,"totalBot":0,"status":"l","code":"5_8","totalRealPlayer":0,"winMoney":0,"winMoneyBot":0,"betMoneyPlayer":0,"rates":[76.3]},{"betMoneyBot":0,"winMoneyPlayer":0,"betMoney":0,"gateId":34,"totalBot":0,"status":"l","code":"6_7","totalRealPlayer":0,"winMoney":0,"winMoneyBot":0,"betMoneyPlayer":0,"rates":[32.2]},{"betMoneyBot":0,"winMoneyPlayer":0,"betMoney":0,"gateId":35,"totalBot":0,"status":"l","code":"6_8","totalRealPlayer":0,"winMoney":0,"winMoneyBot":0,"betMoneyPlayer":0,"rates":[12.3]},{"betMoneyBot":0,"winMoneyPlayer":0,"betMoney":0,"gateId":36,"totalBot":0,"status":"l","code":"7_8","totalRealPlayer":0,"winMoney":0,"winMoneyBot":0,"betMoneyPlayer":0,"rates":[44.4]}],"gameNum":"#010009","history":{"rs":"4673468046854688469246954695470034167582","gameNum":"#010009","matchDuration":65000,"gr":{"1":7.7,"2":8.7,"3":6.5,"4":6.2,"5":35.4,"6":3.5,"7":17.3,"8":7.6},"matchStartAt":1622636214131,"mapId":1},"playerLogs":[{"playerId":"user1","playerType":"USER","jackpotWinAmount":0,"totalWin":7500,"displayName":"Ktek U.1113","betInfos":[{"gate":8,"moneyBet":1000,"rate":7.6,"moneyWin":0},{"gate":6,"moneyBet":1000,"rate":3.5,"moneyWin":0},{"gate":7,"moneyBet":1000,"rate":17.3,"moneyWin":0},{"gate":3,"moneyBet":1000,"rate":6.5,"moneyWin":7500},{"gate":5,"moneyBet":1000,"rate":35.4,"moneyWin":0},{"gate":2,"moneyBet":1000,"rate":8.7,"moneyWin":0},{"gate":1,"moneyBet":1000,"rate":7.7,"moneyWin":0},{"gate":4,"moneyBet":1000,"rate":6.2,"moneyWin":0}],"betEndTime":1622636119414,"totalBet":8000,"betStartTime":1622636119399}],"gameResult":[{"ri":"0998761210439055341980232673062873850255073466408008483055676891438881076211765749325028056701516504942016305306086391424322200281618787687461664673468046854688469246954695470034167582"}],"totalMoneyBet":8000,"totalMoneyWin":7500}},"logType":"GameResult","timeUTC":1622636279212,"requestType":"Command","kafkaInfo":{"key":null,"offset":2759415416,"partition":0,"timestamp":1622636280972,"topic":"staging"}};


async function testLogResult() {
    const funcName = arguments.callee.name;


    const battle_log_raw_message = {message : battle_log};
    const battle_log_expected = [
        {
            "rawMsg": battle_log_raw_message,
            "msg": {"userId":"user1","userType":"user","userBrand":"xxx","sessionStatus":"lose","betInfo":{"betStartTime":1622636119399,"betEndTime":1622636119414,"betGates":[{"gateId":8,"itemId":"8","betAmount":1000,"winAmount":0,"rate":7.6,"round":0},{"gateId":6,"itemId":"6","betAmount":1000,"winAmount":0,"rate":3.5,"round":0},{"gateId":7,"itemId":"7","betAmount":1000,"winAmount":0,"rate":17.3,"round":0},{"gateId":3,"itemId":"3","betAmount":1000,"winAmount":7500,"rate":6.5,"round":0},{"gateId":5,"itemId":"5","betAmount":1000,"winAmount":0,"rate":35.4,"round":0},{"gateId":2,"itemId":"2","betAmount":1000,"winAmount":0,"rate":8.7,"round":0},{"gateId":1,"itemId":"1","betAmount":1000,"winAmount":0,"rate":7.7,"round":0},{"gateId":4,"itemId":"4","betAmount":1000,"winAmount":0,"rate":6.2,"round":0}]},"totalBetAmount":8000,"totalWinAmount":7500,"totalWinloss":-500,"totalNormalWinAmount":7500,"totalJpWinAmount":0,"totalJpWinIds":[],"totalJpWinGateIds":[],"serviceCategory":"kts_6998","serviceId":"6998","sessionId":"5cdbda25ac5a40c384cb32783f7f79ac","gameNum":"#010009","tableId":"699800","sessionStartTime":1622636089480,"sessionEndTime":1622636279212,"sessionResult":{"matchStartAt":1622636214131,"mapId":1,"result":"0998761210439055341980232673062873850255073466408008483055676891438881076211765749325028056701516504942016305306086391424322200281618787687461664673468046854688469246954695470034167582","duration":65000},"matchStartTime":1622636214131,"fighterIds":[],"isSkipped":false},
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
            "msg": {"history":{"rs":"4673468046854688469246954695470034167582","gameNum":"#010009","matchDuration":65000,"gr":{"1":7.7,"2":8.7,"3":6.5,"4":6.2,"5":35.4,"6":3.5,"7":17.3,"8":7.6},"matchStartAt":1622636214131,"mapId":1},"sessionResult":{"matchStartAt":1622636214131,"mapId":1,"result":"0998761210439055341980232673062873850255073466408008483055676891438881076211765749325028056701516504942016305306086391424322200281618787687461664673468046854688469246954695470034167582","duration":65000},"gameResult":[{"ri":"0998761210439055341980232673062873850255073466408008483055676891438881076211765749325028056701516504942016305306086391424322200281618787687461664673468046854688469246954695470034167582"}],"endTime":1622636279212,"startTime":1622636089480,"serviceId":"6998","exServiceId":"kts_6998","sessionId":"5cdbda25ac5a40c384cb32783f7f79ac","totalMoneyWin":7500,"totalMoneyBet":8000},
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