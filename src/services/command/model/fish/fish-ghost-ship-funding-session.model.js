const { Updater, Contributor, Receiver, FishFundingSessionModel} = require('./fish-funnding/fish-funding.model');
const FishResultModel = require('./fish-result.model');

class GSContributor extends Contributor {
    deskId;
    type; // GSContributor.TYPE
    contributedMethod; // GSContributor.CONTRIBUTED_METHOD

    constructor(data) {
        super();
        Object.assign(this, data);
    }

    static TYPE = {
        GHOST_SHIP: 'ghost-ship'
    }

    static CONTRIBUTED_METHOD = {
        MANUAL_UPDATE: 'manual-update',
        GHOST_SHIP_DEPOSIT: 'ghost-ship-deposit'
    }
}

class GSReceiver extends Receiver {
    type; // GSReceiver.TYPE
    receivedMethod; // GSReceiver.RECEIVED_METHOD

    constructor(data) {
        super();
        Object.assign(this, data);
    }

    static TYPE = {
        GHOST_SHIP: 'ghost-ship'
    }

    static RECEIVED_METHOD = {
        MANUAL_UPDATE: 'manual-update',
        GHOST_SHIP_WITHDRAW: 'ghost-ship-withdraw'
    }
}

class FFishFundingSessionModel extends FishFundingSessionModel {
    contributors; // GSContributor
    distributors; // GSReceiver

    constructor(data) {
        super();
        Object.assign(this, data);
    }

    static TYPE = {
        GHOST_SHIP: 'ghost-ship'
    }

    static SESSION_STATUS = {
        MANUAL_UPDATE: 'manual-update',
        WITHDRAW: 'withdraw',
        DEPOSIT: 'deposit'
    }

    static TYPE = {
        GHOST_SHIP: 'ghost-ship'
    }
}

// '*CommandModel' is format data for Command 
class FishGhostShipFundingSessionCommandModel {

    rawMsg;
    msg;
    _isSkipped;
    transformVersion;

    constructor(data) {
        Object.assign(this, data);
        this._isValid = true;
    }

    static FORMAT_VERSION = 1

    static async build(gameresult, rawMsg) {
        if (gameresult.category !== 'fish') { //ignore category is not fish
            return new FishGhostShipFundingSessionCommandModel({ _isSkipped: true });
        
        }

        gameresult = gameresult || {};
        gameresult.logInfo = gameresult.logInfo || {};

        const formatVersion = [ gameresult.logInfo.schemaVersion || 0, FishGhostShipFundingSessionCommandModel.FORMAT_VERSION ].join('-');
        const version = gameresult.logInfo.logVersion;
        const serviceId = gameresult.internal || '';
        const tableType = FishResultModel.FISH_TABLE_TYPE_MAPPING[gameresult.logInfo.gameKindId] || 'unknown';
        const id = gameresult.logInfo.fundId || '';
        const type = FFishFundingSessionModel.TYPE.GHOST_SHIP;
        let sessionStatus = FFishFundingSessionModel.SESSION_STATUS.MANUAL_UPDATE;
        if(gameresult.requestType === 'GhostShipFundAmountUpdated') {
            sessionStatus = FFishFundingSessionModel.SESSION_STATUS.MANUAL_UPDATE;
        }
        if(gameresult.requestType === 'GhostShipFundAmountDeposit') {
            sessionStatus = FFishFundingSessionModel.SESSION_STATUS.DEPOSIT;
        }
        if(gameresult.requestType === 'GhostShipFundAmountWithdrawal') {
            sessionStatus = FFishFundingSessionModel.SESSION_STATUS.WITHDRAW;
        }
        // const initTime = gameresult.timeUTC;
        const startTime = gameresult.timeUTC;
        const endTime = gameresult.timeUTC;
        const durationTime = (startTime || 0) - (endTime || 0);
        const beforeAmount = gameresult.logInfo.fundBefore;
        const afterAmount = gameresult.logInfo.fundAfter;
        const amount = gameresult.logInfo.amount;
        let updater
        if(sessionStatus === FFishFundingSessionModel.SESSION_STATUS.MANUAL_UPDATE) {
            updater = new Updater({ 
                userId: gameresult.logInfo.user.userId,
                userType: gameresult.logInfo.user.userType,
                userBranch: gameresult.logInfo.user.userBrand,
                // displayName: gameresult.logInfo.user.userId,
            })
        }
        
        const contributors = (gameresult.logInfo.from || []).map(fromData => {
            return new GSContributor({
                id: fromData.fishId,
                deskId: fromData.deskId,
                type: GSContributor.TYPE.GHOST_SHIP,
                contributedMethod: GSContributor.CONTRIBUTED_METHOD.GHOST_SHIP_DEPOSIT,
            })
        });
        const receivers = (gameresult.logInfo.to || []).map(toData => {
            return new GSReceiver({
                id: toData.fishId,
                deskId: toData.deskId,
                type: GSContributor.TYPE.GHOST_SHIP,
                receivedMethod: GSReceiver.RECEIVED_METHOD.GHOST_SHIP_WITHDRAW,
            })
        })

        return new FishGhostShipFundingSessionCommandModel({
            rawMsg,
            msg: new FFishFundingSessionModel({
                serviceId,
                tableType,
                id,
                type,
                sessionStatus,
                startTime,
                endTime,
                durationTime,
                beforeAmount,
                afterAmount,
                amount,
                updater,
                contributors,
                receivers,
                formatVersion,
                version
            }),
            _isSkipped: false,
            transformVersion: '1.0'
        })
    }

    isSkipped() {
        return false;
    }

    isValid() {
        const data = this.rawMsg.message;
        return ['GhostShipFundAmountUpdated', 'GhostShipFundAmountDeposit', 'GhostShipFundAmountWithdrawal'].includes(data.requestType);
    }
}

module.exports = FishGhostShipFundingSessionCommandModel