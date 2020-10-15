require('dotenv').config({path: `${__dirname}/../.env`});
const subscribeLog = require('./source/subscribe-log-sync');
const slotHandler = require('./services/slot-handler-test');
const config = require('./config');
require('./lib/server')({
  serverPort  : config.SLOT_SERVER_PORT,
  subscribeLog,
});

subscribeLog.start({
  subscribeTopics  : config.SOURCE_KAFKA_SLOT_TOPICS,
  subscribeGroupId : config.SLOT_CONSUMER_GROUP_ID || 'subscribe-tracking-slot-result-es-577',
  subscribeHandler : slotHandler,
  subscribeMaxMsg  : config.SLOT_MAX_NB_MSG,
  serviceIds       : [ 'kts_9', 'ktmn_5999' ],
  retryTopic       : 'bo-slot-retry',
});

// main slot
// const exObject = {"logInfo":{"result":{"messageWallet":"0","bonusGameWinAmount":0,"betDenom":25,"normalWinAmount":700,"jackpotWinAmount":0,"wonWildCount":0,"freeGameWinAmount":0,"selectedOption":0,"bonusGamePlayRemain":0,"normalMatrixCode":["9","6","6","6","10","8","R","9","6","4","7","2","6","5","5"],"promotionRemain":0,"lastWinAmount":0,"normalGameTableFormat":[3,3,3,3,3],"isFinish":true,"commandId":"834f6da713ec48e4b255a4d328601ccf","state":"NormalGame","promotionTotal":0,"freeGameTotal":0,"bonusGameRemain":0,"betId":"10","betAmt":500,"playSessionId":"66acbca1-bbec-4e87-aeb3-9849c2f6fbf4","latestPaylines":"[6;700.00;3;2;14]","multiplier":0,"freeGameRemain":0,"bonusGameTotal":0,"normalMatrixName":["Q","Ank","Ank","Ank","10","K","Magic Ank","Q","Ank","Anubis","A","Ramses","Ank","Pyramid","Pyramid"],"paylineNormal":"3.6x2 ","totalWinAmount":700}},"logType":"GameResult","userId":"ktek_user1188","service":"kts_9988","internal":"9988","category":"slot","timeUTC":1601256103919,"playSessionId":"66acbca1-bbec-4e87-aeb3-9849c2f6fbf4","requestType":"Command","action":"NormalGame","displayName":"HL","requestId":"834f6da713ec48e4b255a4d328601ccf","userType":"USER","kafkaInfo":{"key":null,"offset":669138125,"partition":0,"timestamp":1601256106866,"topic":"staging"}}
// gamble
// const exObject = {"logInfo":{"result":{"messageWallet":"0","bonusGameWinAmount":0,"betDenom":25,"normalWinAmount":0,"jackpotWinAmount":0,"wonWildCount":0,"freeGameWinAmount":0,"selectedOption":0,"bonusGamePlayRemain":0,"promotionRemain":0,"lastWinAmount":0,"extraData":{"level":2,"psRefId":"66acbca1-bbec-4e87-aeb3-9849c2f6fbf4","gambleRemain":4,"gambleUserBet":1400,"gambleTotal":5,"isFinishGamble":false,"userSelected":"RIGHT","gambleUserWin":2800,"sysSelected":"RIGHT"},"isFinish":true,"commandId":"39518322ff67444dae7fb56484c608f8","state":"GambleGame","promotionTotal":0,"freeGameTotal":0,"bonusGameRemain":0,"betId":"10","betAmt":700,"playSessionId":"e960419a-5b14-426a-85b4-a439eadf30cb","multiplier":0,"freeGameRemain":0,"bonusGameTotal":0,"totalWinAmount":1400}},"logType":"GameResult","userId":"ktek_user1188","service":"kts_9988","internal":"9988","category":"slot","timeUTC":1601256107901,"playSessionId":"e960419a-5b14-426a-85b4-a439eadf30cd","requestType":"Command","action":"GambleGame","displayName":"HL","requestId":"39518322ff67444dae7fb56484c608f8","userType":"USER","kafkaInfo":{"key":null,"offset":669138128,"partition":0,"timestamp":1601256109874,"topic":"staging"}}
// const rawMsg = {msg:exObject}
// slotHandler.processData(exObject,rawMsg);
