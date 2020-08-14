const config = require('../config');
const logger = require('../lib/logger');

const TABLE_NAME = 'rtp_slot_report';
const { postgres } = require('../lib/postgres-slot-rtp')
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

        while ((listPlayerLog.length >= NB_PROCESS_MSG || forceProcess) && totalRunning < MYSQL_MAX_RUNNING_CONNECTION) {
            let listInsertPlayerlog = listPlayerLog.splice(0, NB_PROCESS_MSG)
            let helper = {};
            let listInsert = listInsertPlayerlog.reduce(function (r, o) {
                var key = o.msg.betId + '-' + o.msg.serviceId + '-' + o.msg.userType;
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

                    helper[key].totalJacpotWinAmount += o.msg.totalJacpotWinAmount;
                    helper[key].totalJacpotWinCount += o.msg.totalJacpotWinCount;
                }
                return r;
            }, []);
            let playerListQuery = listInsert.map(item => {
                const playerLog = item;
                return `('${playerLog.betId}','${playerLog.serviceId}','${playerLog.exServiceId}','${playerLog.userType}',${playerLog.totalBet},${playerLog.totalWin},${playerLog.totalNormalCount},${playerLog.totalNormalWinCount},'${playerLog.totalNormalWinAmount}','${playerLog.totalBonusWinCount}','${playerLog.totalBonusWinTotal}','${playerLog.totalBonusWinAmount}','${playerLog.totalFreeGameCount}','${playerLog.totalFreeGameWinTotal}','${playerLog.totalFreeGameWinAmount}','${playerLog.totalJacpotWinAmount}','${playerLog.totalJacpotWinCount}','${playerLog.totalJackpotMiniAmount}','${playerLog.totalJackpotMiniCount}','${playerLog.totalJackpotMinorAmount}','${playerLog.totalJackpotMinorCount}','${playerLog.totalJackpotMajorAmount}','${playerLog.totalJackpotMajorCount}','${playerLog.totalJackpotGrandAmount}','${playerLog.totalJackpotGrandCount}')`;
            });

            totalRunning++;
            postgres.connect(async (err, client, done) => {
                try {
                    if (err) {
                        totalRunning--;
                        listPlayerLog.push(...listInsertPlayerlog);
                        logger.logError('error when connect postgresql %s',err);
                        _startThreadProcessData()
                        done();
                        return;
                    } else {
                        const query = { text: `insert into ${TABLE_NAME} 
                            ("betId","serviceId","exServiceId","userType","total_bet","total_win","total_normal_count","total_normal_win_count","total_normal_win_amount","total_bonus_win_count","total_bonus_win_total","total_bonus_win_amount","total_free_game_win_count","total_free_game_win_total","total_free_game_win_amount","total_jackpot_win_amount","total_jackpot_win_count","total_jackpot_mini_amount","total_jackpot_mini_count","total_jackpot_minor_amount","total_jackpot_minor_count","total_jackpot_major_amount","total_jackpot_major_count","total_jackpot_grand_amount","total_jackpot_grand_count") 
                            VALUES${playerListQuery.join(',')} 
                            ON CONFLICT ("betId","serviceId","userType") 
                            DO UPDATE SET 
                                total_bet = rtp_slot_report.total_bet + excluded.total_bet,
                                total_win = rtp_slot_report.total_win + excluded.total_win,
                                total_normal_count = rtp_slot_report.total_normal_count + excluded.total_normal_count,
                                total_normal_win_count = rtp_slot_report.total_normal_win_count + excluded.total_normal_win_count,
                                total_normal_win_amount = rtp_slot_report.total_normal_win_amount + excluded.total_normal_win_amount,
                                total_bonus_win_count = rtp_slot_report.total_bonus_win_count + excluded.total_bonus_win_count,
                                total_bonus_win_total = rtp_slot_report.total_bonus_win_total + excluded.total_bonus_win_total,
                                total_bonus_win_amount = rtp_slot_report.total_bonus_win_amount + excluded.total_bonus_win_amount,
                                total_free_game_win_count = rtp_slot_report.total_free_game_win_count + excluded.total_free_game_win_count,
                                total_free_game_win_total = rtp_slot_report.total_free_game_win_total + excluded.total_free_game_win_total,
                                total_free_game_win_amount = rtp_slot_report.total_free_game_win_amount + excluded.total_free_game_win_amount,
                                total_jackpot_win_amount = rtp_slot_report.total_jackpot_win_amount + excluded.total_jackpot_win_amount,
                                total_jackpot_win_count = rtp_slot_report.total_jackpot_win_count + excluded.total_jackpot_win_count,
                                total_jackpot_mini_amount = rtp_slot_report.total_jackpot_mini_amount + excluded.total_jackpot_mini_amount,
                                total_jackpot_mini_count = rtp_slot_report.total_jackpot_mini_count + excluded.total_jackpot_mini_count,
                                total_jackpot_minor_amount = rtp_slot_report.total_jackpot_minor_amount + excluded.total_jackpot_minor_amount,
                                total_jackpot_minor_count = rtp_slot_report.total_jackpot_minor_count + excluded.total_jackpot_minor_count,
                                total_jackpot_major_amount = rtp_slot_report.total_jackpot_major_amount + excluded.total_jackpot_major_amount,
                                total_jackpot_major_count = rtp_slot_report.total_jackpot_major_count + excluded.total_jackpot_major_count,
                                total_jackpot_grand_amount = rtp_slot_report.total_jackpot_grand_amount + excluded.total_jackpot_grand_amount,
                                total_jackpot_grand_count = rtp_slot_report.total_jackpot_grand_count + excluded.total_jackpot_grand_count
                                `, values: [] }
                        logger.logInfo(query)
                        let result = await client.query(query)
                        logger.logInfo('Insert or update successfully.');
                        funcCommitMessage(listInsertPlayerlog[listInsertPlayerlog.length - 1].rawMsg);
                    }
                } catch (error) {
                    listPlayerLog.push(...listInsertPlayerlog);
                    logger.logError('error when insert postgresql %s',error);
                } finally {
                    done();
                    totalRunning--;
                    _startThreadProcessData();
                }
            })
        }


        isThreadProcessDataRunning = false;
        //   logger.logDebug('Stop thread process data');
    }

    return true;
}

function _collectRTPSlot(message, rawMsg) {
    if (message.logInfo && message.logInfo.result && message.logInfo.result.isFinish) { //{"logType":"GameResult","category":"slot","requestId":"13df152f5fbf4788a0ef3d404ce77d3d","requestType":"Command","service":"kts_5996","internal":"5996","action":"NormalGame","logInfo":{"payLoad":{"userId":"user173","userType":"USER"},"result":{"playSessionId":"95a0a31a-04ef-425b-89f1-e40ea8b6a07f","commandId":"13df152f5fbf4788a0ef3d404ce77d3d","state":"NormalGame","betId":"10","betAmt":1000,"betDenom":1000,"freeGameRemain":0,"freeGameTotal":0,"bonusGameRemain":1,"bonusGameTotal":1,"bonusGamePlayRemain":3,"totalWinAmount":0,"normalWinAmount":0,"freeGameWinAmount":0,"bonusGameWinAmount":0,"lastWinAmount":0,"selectedOption":0,"isFinish":true,"multiplier":0,"wonWildCount":0,"messageWallet":"","promotionRemain":0,"promotionTotal":0}},"timeUTC":1591333201021,"userId":"user173","userType":"USER","playSessionId":"95a0a31a-04ef-425b-89f1-e40ea8b6a07f"}
        // let timeStampData = moment(message.timeUTC).tz("Asia/Ho_Chi_Minh").format("YYYY-MM-DD");
        let gameResult = message.logInfo.result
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
        if(!message.userType){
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
