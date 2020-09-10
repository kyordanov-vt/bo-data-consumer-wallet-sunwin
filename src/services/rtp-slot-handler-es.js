const config = require('../config');
const logger = require('../lib/logger');
const moment = require('moment-timezone');
const esClient = require('../lib/elastic').getESClient();
const telegram = require('../lib/telegram');
const _ = require('lodash');

const listPlayerLog = [];
let funcCommitMessage;
let isThreadProcessDataRunning;
let totalRunning = 0;
let forceProcess = false;



const MYSQL_MAX_RUNNING_CONNECTION = config.SLOT_RTP_MAX_CONNECTION || 1;
const NB_PROCESS_MSG = config.SLOT_RTP_NB_PROCESS_MSG || 50;

const processData = (message, rawMsg) => {
    _collectRTPSlot(message, rawMsg);
    _startThreadProcessData();
}

function stop(cb) {
    forceProcess = true;
    _startThreadProcessData();
    setTimeout(() => { _checkStatusHandler(cb); }, 0);
}
function _checkStatusHandler(cb) {
    if (_.isEmpty(listPlayerLog) && totalRunning === 0) {
        logger.logInfo('Slot rtp handler stopped');
        if (_.isFunction(cb)) {
            cb();
        }
    } else {
        logger.logInfo(`Remaining data [length=%s]`, listPlayerLog.length);
        setTimeout(() => { _checkStatusHandler(cb); }, 2000);
    }
}
function getNbOfMessages() {
    return listPlayerLog.length;
}

function setCommitMessage(func) {
    funcCommitMessage = func;
}

function setEmitErrorMessage(func) {
    funcEmitErrorMessage = func;
}

module.exports = {
    processData,
    stop,
    getNbOfMessages,
    setCommitMessage,
    setEmitErrorMessage,
};

/**
 * Start a thread to process data
 */
async function _startThreadProcessData() {
    if (!isThreadProcessDataRunning) {
        //   logger.logDebug('Start thread process data');
        isThreadProcessDataRunning = true;
        while (!_.isEmpty(listPlayerLog) && (listPlayerLog.length >= NB_PROCESS_MSG || forceProcess) && totalRunning < MYSQL_MAX_RUNNING_CONNECTION) {
            let listInsertPlayerlog = listPlayerLog.splice(0, NB_PROCESS_MSG)
            let helper = {};
            let listInsert = listInsertPlayerlog.reduce(function (r, o) {
                var key = o.msg.betId + '-' + o.msg.serviceId + '-' + o.msg.userType + '-' + o.msg.timeStampData;
                if (!helper[key]) {
                    helper[key] = Object.assign({}, o.msg); // create a copy of o
                    r.push(helper[key]);
                } else {
                    helper[key].totalBet += o.msg.totalBet;
                    helper[key].totalWin += o.msg.totalWin;

                    helper[key].totalNormalCount += o.msg.totalNormalCount;

                    helper[key].totalNormalWinAmount += o.msg.totalNormalWinAmount;
                    helper[key].totalNormalWinCount += o.msg.totalNormalWinCount;

                    helper[key].totalFreeGameCount += o.msg.totalFreeGameCount;
                    helper[key].totalFreeGameWinAmount += o.msg.totalFreeGameWinAmount;
                    helper[key].totalFreeGameWinTotal += o.msg.totalFreeGameWinTotal;

                    helper[key].totalBonusWinAmount += o.msg.totalBonusWinAmount;
                    helper[key].totalBonusWinCount += o.msg.totalBonusWinCount;
                    helper[key].totalBonusWinTotal += o.msg.totalBonusWinTotal;

                    helper[key].totalJackpotGrandAmount += o.msg.totalJackpotGrandAmount;
                    helper[key].totalJackpotGrandCount += o.msg.totalJackpotGrandCount;

                    helper[key].totalJackpotMajorAmount += o.msg.totalJackpotMajorAmount;
                    helper[key].totalJackpotMajorCount += o.msg.totalJackpotMajorCount;

                    helper[key].totalJackpotMiniAmount += o.msg.totalJackpotMiniAmount;
                    helper[key].totalJackpotMiniCount += o.msg.totalJackpotMiniCount;

                    helper[key].totalJackpotMinorAmount += o.msg.totalJackpotMinorAmount;
                    helper[key].totalJackpotMinorCount += o.msg.totalJackpotMinorCount;

                    helper[key].totalJackpotWinAmount += o.msg.totalJackpotWinAmount;
                    helper[key].totalJackpotWinCount += o.msg.totalJackpotWinCount;
                }
                return r;
            }, []);

            try {
                const failSlotRTPList = await functionInsertSlotRTP(listInsert);

                if (failSlotRTPList && failSlotRTPList.length > 0) {
                    listInsertPlayerlog.unshift(...failSlotRTPList);
                }

                funcCommitMessage(listInsertPlayerlog[listInsertPlayerlog.length - 1].rawMsg);

            } catch (err) {
                listPlayerLog.unshift(...listInsertPlayerlog);
                logger.logError(err);
            }
            totalRunning--;
            _startThreadProcessData();

            totalRunning++;

            //   logger.logDebug('Stop thread process data');
        }
        isThreadProcessDataRunning = false;
    }
    return true;
}

function _collectRTPSlot(message, rawMsg) {
    if (message.logInfo && message.logInfo.result && message.logInfo.result.isFinish) { //{"logType":"GameResult","category":"slot","requestId":"13df152f5fbf4788a0ef3d404ce77d3d","requestType":"Command","service":"kts_5996","internal":"5996","action":"NormalGame","logInfo":{"payLoad":{"userId":"user173","userType":"USER"},"result":{"playSessionId":"95a0a31a-04ef-425b-89f1-e40ea8b6a07f","commandId":"13df152f5fbf4788a0ef3d404ce77d3d","state":"NormalGame","betId":"10","betAmt":1000,"betDenom":1000,"freeGameRemain":0,"freeGameTotal":0,"bonusGameRemain":1,"bonusGameTotal":1,"bonusGamePlayRemain":3,"totalWinAmount":0,"normalWinAmount":0,"freeGameWinAmount":0,"bonusGameWinAmount":0,"lastWinAmount":0,"selectedOption":0,"isFinish":true,"multiplier":0,"wonWildCount":0,"messageWallet":"","promotionRemain":0,"promotionTotal":0}},"timeUTC":1591333201021,"userId":"user173","userType":"USER","playSessionId":"95a0a31a-04ef-425b-89f1-e40ea8b6a07f"}
        // let timeStampData = moment(message.timeUTC).tz("Asia/Ho_Chi_Minh").format("YYYY-MM-DD");
        let gameResult = message.logInfo.result
        let timeStampData = moment(message.timeUTC).tz("Asia/Ho_Chi_Minh").format("YYYY-MM-DD");
        let totalBonusWinCount = 0;
        let totalFreeGameCount = 0;
        let totalNormalWinCount = 0;
        let totalNormalCount = 1;

        let totalJacpotWinCount = 0;
        let totalJackpotMiniCount = 0;
        let totalJackpotMinorCount = 0;
        let totalJackpotMajorCount = 0;
        let totalJackpotGrandCount = 0;

        let totalJackpotMiniAmount = 0;
        let totalJackpotMinorAmount = 0;
        let totalJackpotMajorAmount = 0;
        let totalJackpotGrandAmount = 0;
        if (gameResult.bonusGameTotal > 0) {
            totalBonusWinCount++;
        }
        if (gameResult.freeGameTotal > 0) {
            totalFreeGameCount++;
        }
        if (gameResult.normalWinAmount > 0) {
            totalNormalWinCount++
        }
        if (gameResult.jackpotWinAmount > 0) {
            totalJacpotWinCount++;
            gameResult.jackpotInfo.forEach(jackpot => {
                if (jackpot.jackpotId.endsWith('MINI')) {
                    totalJackpotMiniCount++;
                    totalJackpotMiniAmount += jackpot.jackpotAmount;
                } else if (jackpot.jackpotId.endsWith('MINOR')) {
                    totalJackpotMinorCount++;
                    totalJackpotMinorAmount += jackpot.jackpotAmount;
                } else if (jackpot.jackpotId.endsWith('MAJOR')) {
                    totalJackpotMajorCount++;
                    totalJackpotMajorAmount += totalJackpotMajorAmount;
                } else if (jackpot.jackpotId.endsWith('GRAND')) {
                    totalJackpotGrandCount++;
                    totalJackpotGrandAmount += totalJackpotGrandAmount;
                }
            })
        }
        let userType = ''
        if (!message.userType) {
            userType = 'user';
        } else {
            userType = message.userType.toLowerCase()
        }
        listPlayerLog.push({
            rawMsg,
            msg: {
                betId: gameResult.betId,
                exServiceId: message.service,
                serviceId: message.internal,
                timeStampData,
                userType,
                totalWin: gameResult.totalWinAmount,
                totalBet: gameResult.betAmt,
                totalNormalCount,

                totalNormalWinAmount: gameResult.normalWinAmount,
                totalNormalWinCount,
                totalBonusWinAmount: gameResult.bonusGameWinAmount,
                totalBonusWinTotal: gameResult.bonusGameTotal,
                totalBonusWinCount,
                totalFreeGameWinAmount: gameResult.freeGameWinAmount,
                totalFreeGameWinTotal: gameResult.freeGameTotal,
                totalFreeGameCount,

                totalJacpotWinAmount: gameResult.jackpotWinAmount,
                totalJacpotWinCount,
                totalJackpotMiniAmount,
                totalJackpotMiniCount,
                totalJackpotMinorAmount,
                totalJackpotMinorCount,
                totalJackpotMajorAmount,
                totalJackpotMajorCount,
                totalJackpotGrandAmount,
                totalJackpotGrandCount
            }
        })
    }
}

async function functionInsertSlotRTP(slotData) {
    try {
        let buldDataSlot = await buildBulkDataESSlotRTP(slotData)
        let body = buldDataSlot.flatMap((data) => {
            return buildBulkCommandSlotRTP(data);
        });
        let response = await esClient.bulk({
            index: 'slot-rtp',
            type: 'log',
            body
        })

        const failDataList = handleBulkESReponse(response, slotData);
        return failDataList;

    } catch (err) {
        logger.logError('functionInsertSlotRTP has error: %s', err.message);
        logger.logDebug('functionInsertSlotRTP has error: %s', err);
        return slotData;
    }
}

async function buildBulkDataESSlotRTP(collectDataList) {
    let buildListBulkData = [];
    collectDataList.forEach(collectData => {
        buildListBulkData.push({
            "script": {
                "source": `ctx._source.totalBet = (double) ctx._source.totalBet + (double) params.totalBet;
                           ctx._source.totalWin = (double)  ctx._source.totalWin + (double) params.totalWin; 
                           ctx._source.totalNormalCount = (double) ctx._source.totalNormalCount + (double) params.totalNormalCount; 
                           ctx._source.totalNormalWinCount = (double) ctx._source.totalNormalWinCount + (double) params.totalNormalWinCount; 
                           ctx._source.totalNormalWinAmount = (double) ctx._source.totalNormalWinAmount + (double) params.totalNormalWinAmount;
                           ctx._source.totalBonusWinCount = (double) ctx._source.totalBonusWinCount + (double) params.totalBonusWinCount;
                           ctx._source.totalBonusWinTotal = (double) ctx._source.totalBonusWinTotal + (double) params.totalBonusWinTotal;
                           ctx._source.totalBonusWinAmount = (double) ctx._source.totalBonusWinAmount + (double) params.totalBonusWinAmount;
                           ctx._source.totalFreeGameCount = (double) ctx._source.totalFreeGameCount + (double) params.totalFreeGameCount;
                           ctx._source.totalFreeGameWinTotal = (double) ctx._source.totalFreeGameWinTotal + (double) params.totalFreeGameWinTotal;
                           ctx._source.totalFreeGameWinAmount = (double) ctx._source.totalFreeGameWinAmount + (double) params.totalFreeGameWinAmount;
                           ctx._source.totalJacpotWinAmount = (double) ctx._source.totalJacpotWinAmount + (double) params.totalJacpotWinAmount;
                           ctx._source.totalJacpotWinCount = (double) ctx._source.totalJacpotWinCount + (double) params.totalJacpotWinCount;
                           ctx._source.totalJackpotMiniAmount = (double) ctx._source.totalJackpotMiniAmount + (double) params.totalJackpotMiniAmount;
                           ctx._source.totalJackpotMiniCount = (double) ctx._source.totalJackpotMiniCount + (double) params.totalJackpotMiniCount;
                           ctx._source.totalJackpotMinorAmount = (double) ctx._source.totalJackpotMinorAmount + (double) params.totalJackpotMinorAmount;
                           ctx._source.totalJackpotMinorCount = (double) ctx._source.totalJackpotMinorCount + (double) params.totalJackpotMinorCount;
                           ctx._source.totalJackpotMajorAmount = (double) ctx._source.totalJackpotMajorAmount + (double) params.totalJackpotMajorAmount;
                           ctx._source.totalJackpotMajorCount = (double) ctx._source.totalJackpotMajorCount + (double) params.totalJackpotMajorCount;
                           ctx._source.totalJackpotGrandAmount = (double) ctx._source.totalJackpotGrandAmount + (double) params.totalJackpotGrandAmount;
                           ctx._source.totalJackpotGrandCount = (double) ctx._source.totalJackpotGrandCount + (double) params.totalJackpotGrandCount`,
                           "lang": "painless",
                "params": {
                    "totalBet": collectData.totalBet,
                    "totalWin": collectData.totalWin,
                    "totalNormalCount": collectData.totalNormalCount,
                    "totalNormalWinCount": collectData.totalNormalWinCount,
                    "totalNormalWinAmount": collectData.totalNormalWinAmount,
                    "totalBonusWinCount": collectData.totalBonusWinCount,
                    "totalBonusWinTotal": collectData.totalBonusWinTotal,
                    "totalBonusWinAmount": collectData.totalBonusWinAmount,
                    "totalFreeGameCount": collectData.totalFreeGameCount,
                    "totalFreeGameWinTotal": collectData.totalFreeGameWinTotal,
                    "totalFreeGameWinAmount": collectData.totalFreeGameWinAmount,
                    "totalJacpotWinAmount": collectData.totalJacpotWinAmount,
                    "totalJacpotWinCount": collectData.totalJacpotWinCount,
                    "totalJackpotMiniAmount": collectData.totalJackpotMiniAmount,
                    "totalJackpotMiniCount": collectData.totalJackpotMiniCount,
                    "totalJackpotMinorAmount": collectData.totalJackpotMinorAmount,
                    "totalJackpotMinorCount": collectData.totalJackpotMinorCount,
                    "totalJackpotMajorAmount": collectData.totalJackpotMajorAmount,
                    "totalJackpotMajorCount": collectData.totalJackpotMajorCount,
                    "totalJackpotGrandAmount": collectData.totalJackpotGrandAmount,
                    "totalJackpotGrandCount": collectData.totalJackpotGrandCount
                }
            },
            "upsert": {
                "betId": collectData.betId,
                "serviceId": collectData.serviceId,
                "exServiceId": collectData.exServiceId,
                "dt": collectData.timeStampData,
                "userType": collectData.userType,
                "totalBet": collectData.totalBet,
                "totalWin": collectData.totalWin,
                "totalNormalCount": collectData.totalNormalCount,
                "totalNormalWinCount": collectData.totalNormalWinCount,
                "totalNormalWinAmount": collectData.totalNormalWinAmount,
                "totalBonusWinCount": collectData.totalBonusWinCount,
                "totalBonusWinTotal": collectData.totalBonusWinTotal,
                "totalBonusWinAmount": collectData.totalBonusWinAmount,
                "totalFreeGameCount": collectData.totalFreeGameCount,
                "totalFreeGameWinTotal": collectData.totalFreeGameWinTotal,
                "totalFreeGameWinAmount": collectData.totalFreeGameWinAmount,
                "totalJacpotWinAmount": collectData.totalJacpotWinAmount,
                "totalJacpotWinCount": collectData.totalJacpotWinCount,
                "totalJackpotMiniAmount": collectData.totalJackpotMiniAmount,
                "totalJackpotMiniCount": collectData.totalJackpotMiniCount,
                "totalJackpotMinorAmount": collectData.totalJackpotMinorAmount,
                "totalJackpotMinorCount": collectData.totalJackpotMinorCount,
                "totalJackpotMajorAmount": collectData.totalJackpotMajorAmount,
                "totalJackpotMajorCount": collectData.totalJackpotMajorCount,
                "totalJackpotGrandAmount": collectData.totalJackpotGrandAmount,
                "totalJackpotGrandCount": collectData.totalJackpotGrandAmount
            }
        })
    })
    return buildListBulkData;
}

function buildBulkCommandSlotRTP(data) {
    return [
        { "update": { "_index": "slot-rtp", "_id": data.upsert.serviceId + "-" + data.upsert.betId + "-" + data.upsert.userType + "-" + data.upsert.dt } },
        data
    ]
}

function handleBulkESReponse(response, collectDataList) {
    const failDataList = [];
    if (response.body.errors) {
        let errorList = [];
        response.body.items.forEach((item, idx) => { // item = { index : {status, error : {type, reason}}}
            let command = item.index || item.update;
            if (command && command.error) {
                if (command.error.type == 'es_rejected_execution_exception') { // over queue capacity, retry message
                    failDataList.push(collectDataList[idx]);
                } else {
                    errorList.push(command.error);
                }
            }
        })
        if (errorList.length > 0) {
            telegram.sendMessage(config.TELEGRAM_USER_ID, `RTP Slot consumer: Error bulk request ${JSON.stringify(errorList)}`);
        }
    }
    return failDataList;
}