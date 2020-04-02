// const proceduceLog = require('../destination/kafka-producer-log');
const proceduceLog = require('../destination/rest-log');

const slotTransformer = require('./slot-game-state-transformer');

const bufferMessage = [];
let isSending = false;
const transform = async (messageText) => {
    try {
        if (messageText) {
            let message = JSON.parse(messageText);
            bufferMessage.push(message);

            if (!isSending) {
                transformLoop();
            }
        }
    } catch (err) {
        console.error("Error with message: ", messageText);
        console.error(err);
    }
}

let SLOT_SERVICE_ID = ['9999','9998','9997','9996','9995','9994','9993','9992','9991','9990',
                       '9989','9988','9987','9986','9985','9984','9983','9982','9981','9980'];

const transformLoop = async () => {
    try {
        if (bufferMessage.length == 0) {
            isSending = false;
            return;
        }
        isSending = true;
        let message = bufferMessage[0]; // {"logType":"GameResult","requestId":"f883f891482f407b8a297417f88f5bfc","requestType":"Command","service":"kts_9999","internal":"9999","action":"NormalGame","logInfo":{"payLoad":{"userId":"xxxxx_hlktek"},"result":{"playSessionId":"2676b372-2644-4f48-8cd1-70b865a1e1bc","commandId":"f883f891482f407b8a297417f88f5bfc","state":"NormalGame","betId":"10","freeGameRemain":0,"freeGameTotal":0,"bonusGameRemain":0,"bonusGameTotal":0,"bonusGamePlayRemain":0,"normalMatrixName":["Mị Nương","Vua Hùng","Chim Sẻ","Tê Giác","Scatter","Voi","Cá Mập","Voi","Thuỷ Tinh","Rồng Vàng","Vua Hùng","Cua","Cua","Cá Mập","Bò"],"normalMatrixCode":["K","2","8","6","A","5","7","5","K","4","2","J","J","7","9"],"totalWinAmount":0,"normalWinAmount":0,"freeGameWinAmount":0,"bonusGameWinAmount":0,"isFinish":true,"multiplier":0,"wonWildCount":0,"betAmt":100,"messageWallet":"Added wallet successfully - 0"}},"timeUTC":1585302107079,"userId":"xxxxx_hlktek","playSessionId":"2676b372-2644-4f48-8cd1-70b865a1e1bc"}

        if (message.logType == 'GameResult') {
            if (SLOT_SERVICE_ID.includes(message.internal)) {
                message = await slotTransformer.transform(message);
                messageText = JSON.stringify(message);
                console.log(messageText);
                proceduceLog.send('kts'+ message.internal, message);
            }
        }

        bufferMessage.splice(0,1);
        setTimeout( ()=> {
            transformLoop();
        }, 0);
    } catch (err) {
        console.error(err);
        isSending = false;
    }
}

module.exports = {
    transform
}