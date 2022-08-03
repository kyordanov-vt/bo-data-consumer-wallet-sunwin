const logger = require('../../../../lib/logger');
const telegram = require('../../../../lib/telegram');
const config = require('../../../../config');
const ITEM_CHEST_ID = {
    'COIN_ITEM_ID': 0
} 
function buildListItem (listItem) {
    try {
        const listItemAfterCollect =  [];
        listItem && listItem.length && listItem.forEach( item =>{
            const itemInfo = {
                itemKind: item.itemKind,
                count: item.count,
                payout: item.payout,
            }
            if (item.betAmt) {
                itemInfo.betAmount = item.betAmt;
            }
            listItemAfterCollect.push(itemInfo);
        });
        return listItemAfterCollect;
    } catch (error) {
        logger.logErrorObj('Fish1996EventHistoryModel.buildWinAmount Validation Error %s %j: ', error, error);
        logger.logDebug('Fish1996EventHistoryModel.buildWinAmount error: %s - rawMsg: %j', error);
    }
} 

function buildWinAmount (listItem) {
    try {
        let winAmount = 0;
        listItem && listItem.length && listItem.forEach( item =>{
            if (item.itemKind == ITEM_CHEST_ID.COIN_ITEM_ID) {
                winAmount += item.payout * item.count;
            }
        });
        return winAmount;
    } catch (error) {
        logger.logErrorObj('Fish1996EventHistoryModel.buildWinAmount Validation Error %s %j: ', err, err);
        logger.logDebug('Fish1996EventHistoryModel.buildWinAmount error: %s - rawMsg: %j', err, rawMsg);
    }
} 
class Fish1996EventHistoryModel {
    constructor(data) {
        Object.assign(this, data);
        this._isValid = true;
    }
 
    static async build(gameresult, rawMsg, type) {
        switch (type) {
            case 'normal':
                return this.buildNormal(gameresult, rawMsg);
            case 'skill':
                return this.buildSkill(gameresult, rawMsg);
            case 'skillExpire':
                return this.buildSkillExpire(gameresult, rawMsg)
            default:
                return this.buildNormal(gameresult, rawMsg);
        }
    }
    static async buildNormal(gameresult, rawMsg) {
        try {
            gameresult = gameresult || {};
            gameresult.cont = gameresult.cont || {};
            const data = [];
            gameresult.cont.listItem.forEach( chestInfo => {
                const listItem = buildListItem([chestInfo]);
                const totalWin = buildWinAmount(listItem);
                const chestInfoModel = new Fish1996EventHistoryModel({
                    msg: {
                        eventId: gameresult.cont.eventId || '1996-poseidon-chest-2022', 
                        sessionId: gameresult.cont.sessionId,
                        timestamp: gameresult.cont.tiUtc,
                        serviceId: gameresult.iId,
                        userId: gameresult.uId,
                        tableType: gameresult.tableType,
                        type: {
                            subType1: chestInfo.chestId, //
                            subType2: gameresult.cont.type, // type: gỗ, bạc vàng
                            subType3: gameresult.cont.fKd, // "event" is mean chest is dropped from mission || fishId is mean  box is dropped from fish
                        }, 
                        level: gameresult.cont.lv, // day 1: x1gameresult, 2: x2,... 7: x7gameresult,
                        winAmt: totalWin,
                        metaData :  listItem 
                    },
                    rawMsg,
                });
                data.push(chestInfoModel);
            })
            return data;
        } catch (err) {
            logger.logErrorObj('Fish1996EventHistoryModel.build Validation Error %s %j: ', err, err);
            logger.logDebug('Fish1996EventHistoryModel.build error: %s - rawMsg: %j', err, rawMsg);
            telegram.sendMessage(
                config.TELEGRAM_USER_ID,
                `Fish1996EventHistoryModel.build has error: ${err.message} - rawMsg: ${JSON.stringify(
                rawMsg
                )}`
            );
            return [];
        }
    }

    static async buildSkill(gameresult, rawMsg) {
        try {
            const msgSkill = gameresult.msg;
            msgSkill.metaData = msgSkill.metaData || {};
            msgSkill.metaData.poseidonEvent = msgSkill.metaData.poseidonEvent || {};
            const chestInfoModel = new Fish1996EventHistoryModel({
                msg: {
                    eventId: msgSkill.metaData.eventId || '1996-poseidon-chest-2022',
                    sessionId: msgSkill.metaData.poseidonEvent.sessionId,
                    timestamp: msgSkill.timestamp,
                    serviceId: msgSkill.serviceId,
                    userId: msgSkill.userId,
                    winAmt: msgSkill.winAmount,
                    type: {
                        subType1: msgSkill.metaData.poseidonEvent.chestId
                    }, 
                },
                rawMsg,
            });
            return chestInfoModel;
        } catch (err) {
            logger.logErrorObj('Fish1996EventHistoryModel.buildSkill Validation Error %s %j: ', err, err);
            logger.logDebug('Fish1996EventHistoryModel.buildSkill error: %s - rawMsg: %j', err, rawMsg);
            telegram.sendMessage(
                config.TELEGRAM_USER_ID,
                `Fish1996EventHistoryModel.buildSkill has error: ${err.message} - rawMsg: ${JSON.stringify(
                rawMsg
                )}`
            );
            return [];
        }
    }

    static async buildSkillExpire(gameresult, rawMsg) {
        try {
            gameresult = gameresult || {};
            gameresult.cont = gameresult.cont || {};
            const chestInfoModel = new Fish1996EventHistoryModel({
                msg: {
                    eventId: gameresult.cont.eventId || '1996-poseidon-chest-2022',
                    sessionId: gameresult.cont.pseId,
                    timestamp: gameresult.cont.tiUtc,
                    serviceId: gameresult.cont.iId || '1996',
                    userId: gameresult.uId,
                    winAmt: gameresult.cont.wAmt,
                    type: {
                        subType1: gameresult.cont.chestId
                    }, 
                },
                rawMsg,
            });
            return chestInfoModel;
        } catch (err) {
            logger.logErrorObj('Fish1996EventHistoryModel.buildSkill Validation Error %s %j: ', err, err);
            logger.logDebug('Fish1996EventHistoryModel.buildSkill error: %s - rawMsg: %j', err, rawMsg);
            telegram.sendMessage(
                config.TELEGRAM_USER_ID,
                `Fish1996EventHistoryModel.buildSkill has error: ${err.message} - rawMsg: ${JSON.stringify(
                rawMsg
                )}`
            );
            return [];
        }
    }

    isSkipped() {
        return this._isSkipped;
    }

    isValid() {
        return this._isValid;
    }
}

module.exports = Fish1996EventHistoryModel;
