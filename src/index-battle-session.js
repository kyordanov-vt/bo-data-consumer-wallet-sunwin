require('dotenv').config();
const subscribeLog = require('./source/subscribe-log');
const battleSessionHandler = require('./services/battle-session-handler');
const config = require('./config');
require('./lib/server')({
  serverPort  : config.BATTLE_SESSION_SERVER_PORT,
  subscribeLog,
});

subscribeLog.start({
  subscribeTopics  : config.SOURCE_KAFKA_BATTLE_SESSION_TOPICS,
  subscribeGroupId : config.BATTLE_SESSION_CONSUMER_GROUP_ID || 'subscribe-tracking-battle-session-result-es-1',
  subscribeHandler : battleSessionHandler,
  serviceIds       : [ 'ktb_' ],
  retryTopic       : 'bo-battle-session-retry',
});

// let exObject = {"internal":"6999","userId":"","service":"ktb_6999","requestType":"Command","logType":"GameResult","category":"battle","timeUTC":1599800328628,"logInfo":{"result":{"startTime":1599800240731,"playerLogs":[{"jackpotWinAmount":0,"betStartTime":1599800272847,"betEndTime":1599800276702,"playerId":"user175","totalBet":14000,"betInfos":[{"moneyBet":7000,"moneyWin":0,"rate":0.98,"round":1,"gate":1},{"moneyBet":4000,"moneyWin":7920,"rate":0.98,"round":1,"gate":2},{"moneyBet":3000,"moneyWin":0,"rate":0.98,"round":1,"gate":3}],"playerType":"USER","totalWin":7920,"displayName":"User No.175"}],"details":{"acts":"3|0,3|0,-3:3:120:104;5|3:1:-4:1:-3,5|3:1:0:1:0,-3:0:116:104;12|3:3:-6:1:-1,12|4:3:0:1:0,-1:0:110:104;5|3:2:-5:1:-2,5|3:2:-3:1:1,-2:1:105:101;8|2,8|1,-2:1:105:101;12|3:2:0:1:-1,12|3:2:-3:1:0,-1:0:105:98;3|0,3|0,-1:0:105:98;11|7:0:0,11|8:0:1,0:1:105:98;3|0,3|0,0:1:105:98;3|0,3|0,0:1:105:98;11|7:0:1,11|8:0:2,1:2:105:98;5|3:1:-4:1:0,5|3:1:-4:1:3,0:3:101:94;5|3:3:0:1:1,6|-3:1:4,1:4:101:91;12|3:1:0:1:1,12|2:1:0:1:2,1:2:101:91;11|12:-5:1,11|11:0:2,1:2:96:91;5|3:2:-4:1:0,5|3:2:0:1:3,0:3:92:91;11|4:0:-2,11|3:0:1,-2:1:92:91;11|4:0:-4,11|3:0:-1,-4:-1:92:91;8|2,8|1,-4:-1:92:91;12|3:1:-6:1:-4,12|3:1:-3:1:-3,-4:-3:86:88;11|11:0:-4,11|12:-5:-3,-4:-3:86:83;5|3:1:0:1:-5,5|3:1:-5:1:-2,-5:-2:86:78;8|3,8|3,-5:-2:86:78;8|3,8|3,-5:-2:86:78;8|2,8|1,-5:-2:86:78;8|2,8|1,-5:-2:86:78;8|2,8|1,-5:-2:86:78;6|-6:1:-5,5|3:3:0:1:-2,-5:-2:80:78;5|4:3:0:1:-4,5|3:3:-5:1:-1,-4:-1:80:73;8|1,8|2,-4:-1:80:73;8|3,8|3,-4:-1:80:73;7|2:1:-5,5|3:3:-5:1:-2,-5:-2:80:68;5|3:3:0:1:-4,10|2:-3:1:-1,-4:-1:80:65;11|3:0:-2,11|4:0:1,-2:1:80:65;8|1,8|2,-2:1:80:65;11|3:0:0,11|4:0:3,0:3:80:65;12|2:2:-6:1:1,12|3:2:-4:1:2,1:2:74:61;5|4:1:-4:1:0,5|5:1:0:1:3,0:3:70:61;5|3:1:0:1:1,10|1:-3:1:4,1:4:70:58;4|3:4,5|3:3:0:1:1,4:1:70:58;5|5:2:-4:1:4,5|4:2:-5:1:1,4:1:66:53;11|13:0:3,11|14:-3:0,3:0:66:50;14|6,13|2,6:0:0:50;"},"gateLogs":[{"betMoneyBot":0,"totalRealPlayer":1,"winMoney":0,"betMoney":7000,"winMoneyBot":0,"betMoneyPlayer":7000,"winMoneyPlayer":0,"status":"l","rate":0.98,"gateId":1,"totalBot":0,"round":1},{"betMoneyBot":0,"totalRealPlayer":0,"winMoney":0,"betMoney":0,"winMoneyBot":0,"betMoneyPlayer":0,"winMoneyPlayer":0,"status":"w","rate":0.98,"gateId":2,"totalBot":0,"round":2},{"betMoneyBot":0,"totalRealPlayer":0,"winMoney":0,"betMoney":0,"winMoneyBot":0,"betMoneyPlayer":0,"winMoneyPlayer":0,"status":"l","rate":0.98,"gateId":3,"totalBot":0,"round":3},{"betMoneyBot":0,"totalRealPlayer":1,"winMoney":7920,"betMoney":4000,"winMoneyBot":0,"betMoneyPlayer":4000,"winMoneyPlayer":7920,"status":"w","rate":0.98,"gateId":2,"totalBot":0,"round":1},{"betMoneyBot":0,"totalRealPlayer":0,"winMoney":0,"betMoney":0,"winMoneyBot":0,"betMoneyPlayer":0,"winMoneyPlayer":0,"status":"l","rate":0.98,"gateId":3,"totalBot":0,"round":2},{"betMoneyBot":0,"totalRealPlayer":1,"winMoney":0,"betMoney":3000,"winMoneyBot":0,"betMoneyPlayer":3000,"winMoneyPlayer":0,"status":"l","rate":0.98,"gateId":3,"totalBot":0,"round":1},{"betMoneyBot":0,"totalRealPlayer":0,"winMoney":0,"betMoney":0,"winMoneyBot":0,"betMoneyPlayer":0,"winMoneyPlayer":0,"status":"l","rate":0.98,"gateId":1,"totalBot":0,"round":3},{"betMoneyBot":0,"totalRealPlayer":0,"winMoney":0,"betMoney":0,"winMoneyBot":0,"betMoneyPlayer":0,"winMoneyPlayer":0,"status":"l","rate":0.98,"gateId":1,"totalBot":0,"round":2},{"betMoneyBot":0,"totalRealPlayer":0,"winMoney":0,"betMoney":0,"winMoneyBot":0,"betMoneyPlayer":0,"winMoneyPlayer":0,"status":"w","rate":0.98,"gateId":2,"totalBot":0,"round":3}],"endTime":1599800328628,"gameNum":"#073458","currentResultObj":{"fAId":1,"fBId":2,"fIdWin":2},"gameResult":[{"hp1":0,"f1":1,"hp2":0,"f2":2}],"totalMoneyWin":7920,"totalMoneyBet":14000,"history":{"fighterIds":[1,2],"gameNum":"#073458","fighterIdWin":1}},"payload":{"tableId":"69991215743193"}},"requestId":"","playSessionId":"485c2cd44d9a4de789e3dbea2e646fb3"}
// let rawMsg = {msg:exObject}
// battleSessionHandler.processData(exObject,rawMsg)



