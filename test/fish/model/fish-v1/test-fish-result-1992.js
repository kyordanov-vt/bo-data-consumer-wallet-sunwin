var diff = require('deep-diff');
const testUtil = require('../../../common/test-util');

const FishResultV1 = require('../../../../src/services/command/model/fish-v1/fish-result.model');
const userService = require('../../../../src/services/user-service');

userService.setCached({userId: 'user1', userType : 'USER', brandId : 'xxx', displayName : 'USER 1'});

function runTestSuccess(testcase) {
    console.log(`test-fish-result-1992 -> ${testcase}: passed`);
}

async function testNormalFishLose() {
    const normal_fish_1_1 = {"ver":1,"cat":"fish","sId":"ktf_1992","iId":"1992","svId":"5800","act":"Bet","uId":"user1","dn":"USER 1","uTp":"USER","gKd":1,"dId":"5800_2","psId":"1ece2e21-b067-46ae-b821-ed93e0e09f5c","lTp":"Normal","conts":[{"bId":90,"bAmt":10000,"fId":130497,"fKd":1,"fcate":"normal-fish","payout":3,"status":"LOSE","wAmt":0,"frTy":3,"tiUtc":1616518042066,"skInf":{"skId":3,"prog":0.5,"score":240730,"lvl":3,"per":14.07}}]};
    const normal_fish_1_1_raw_message = {message : normal_fish_1_1};
    const normal_fish_1_1_expected = [
        {
            "rawMsg": normal_fish_1_1_raw_message,
            "msg": {"serviceId":"1992","sessionId":"1ece2e21-b067-46ae-b821-ed93e0e09f5c","sessionStatus":"lose","fishStatus":"lose","sessionType":"bullet","timestamp":1616518042066,"totalBullet":1,"userId":"user1","refFishId":1,"winAmount":0,"betAmount":10000,"winloss":-10000,"tableType":"normal","tableId":"5800_2","fireType":3,"userType":"user","displayName":"USER 1","userBrand":"xxx","betIdsAggs":[{"betId":90,"count":1}],"fishIds":[1],"winFishDetails":[],"jpWinAmount":0,"formatVersion":"1-0","userInfo":{"userId":"user1","userType":"user","userBrand":"xxx","displayName":"USER 1"},"betInfo":[{"betId":90,"type":"bullet","unitAmount":10000,"amount":10000,"fishId":1,"fishCount":1}],"winInfo":[],"isSkipped":false,"gameKind":1},
            "transformVersion":"2.0",
            "_isValid":true
        }
    ]
    const normal_fish_1_1_output = await FishResultV1.buildV1(normal_fish_1_1, normal_fish_1_1_raw_message);
    const normal_fish_1_1_output_cloned = JSON.parse(JSON.stringify(normal_fish_1_1_output));
    
    normal_fish_1_1_output.forEach( fishResultData => {
        testUtil.compareRawMessage(fishResultData, normal_fish_1_1_raw_message);
    })

    const differences = diff(normal_fish_1_1_output_cloned, normal_fish_1_1_expected);

    if (differences) {
        console.log(differences);
        throw new Error('Test fail!');
    }
    runTestSuccess('testNormalFishLose()')
}

async function runTest() {
    await testNormalFishLose();
}


runTest();