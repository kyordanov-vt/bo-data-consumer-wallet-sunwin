require('dotenv').config({path: `${__dirname}/../../.env`});
const SubscribeLog = require('../source/subscribe-log-kafka-class');
const TopWinnerMessageHandler = require('../services/handler/top-winner-handler');

const config = require('../config');
const serverReload = require('../lib/server')(config.RNG_SERVER_PORT);

// top winner
// const topWinnerSubscribeLog = new SubscribeLog(
//     'top-winner',
//     new TopWinnerMessageHandler(), 
//     config.SOURCE_KAFKA_TOP_WINNER_TOPICS, 
//     config.TOP_WINNER_CONSUMER_GROUP_ID || 'subscribe-tracking-top-winner-es-1',
//     config.MAX_NB_MSG,
//     ['rng', 'slot', 'chess', 'fish', 'battle', 'zombie'],
//     ['kt'],
//     ['ktek_wallet'],
//     'bo-forward-retry'
// );
// serverReload.addHandler(topWinnerSubscribeLog);
// topWinnerSubscribeLog.start();

const message = {"logInfo":{"payload":{"tableId":"799322003"},"result":{"startTime":1610081629783,"playerLogs":[{"playerMoney":{"thecoMoney":25000,"winloss":25000,"reserveMoney":50000,"winMoney":5000,"eatPiecesMoney":20000,"betMoney":5000,"commitMoney":50000,"taxMoney":25000},"color":1,"displayName":"Gemi User1077","totalBet":5000,"playerType":"USER","resultStatus":"win","eatChess":"","playerId":"gemi_user1077","totalWin":30000},{"playerMoney":{"thecoMoney":-25000,"winloss":-50000,"reserveMoney":50000,"winMoney":-5000,"eatPiecesMoney":-20000,"betMoney":5000,"commitMoney":0,"taxMoney":0},"color":2,"displayName":"Arthur Morgan","totalBet":50000,"playerType":"USER","resultStatus":"lose","eatChess":"","playerId":"ktek_user1284","totalWin":0}],"gameNum":"#0007062","endTime":1610081632006,"tableType":"5' - 30s","players":"gemi_user1077:1,ktek_user1284:2","tienBan":5000,"currentResultObj":{"userWin":"gemi_user1077","mauThang":1,"lyDo":"XT","theCoChieu":""},"details":{"chessDownHistory":""}}},"timeUTC":1610081632185,"playSessionId":"f026eeea016046b49b6bf0d7390b57d7","internal":"7993","category":"chess","logType":"GameResult","service":"ktc_7993","requestId":"","requestType":"Command","userId":"","kafkaInfo":{"key":null,"offset":1732532112,"partition":0,"timestamp":1610081638114,"topic":"staging"}};
new TopWinnerMessageHandler().processData(message, { message })