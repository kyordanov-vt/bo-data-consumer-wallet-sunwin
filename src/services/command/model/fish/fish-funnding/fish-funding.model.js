class Updater {
    userId;
    userType;
    userBranch;
    displayName;

    constructor(data) {
        Object.assign(this, data)
    }
}

class Contributor {
    id;
    type;
    contributedMethod;
    description;

    static TYPE = {}

    static CONTRIBUTED_METHOD = {
        MANUAL_UPDATE: 'manual-update',
    }
}

class Receiver {
    id;
    type;
    receivedMethod;
    description;

    static TYPE = {}

    static RECEIVED_METHOD = {
        MANUAL_UPDATE: 'manual-update',
    }
}

class FishFundingSessionModel {
    serviceId;
    tableType;
    id;
    // name;
    type; // FishFundingModel.TYPE
    sessionStatus; // FishFundingModel.SESSION_STATUS
    initTime;
    startTime;
    endTime;
    durationTime;
    beforeAmount;
    afterAmount;
    amount;
    
    updater; // Updater
    conntributors; // Contributor[]
    receivers; // Receiver[]

    formatVersion;
    
    static SESSION_STATUS = {
        MANUAL_UPDATE: 'manual-update',
        WITHDRAW: 'withdraw',
        DEPOSIT: 'deposit'
    }

    static TYPE = {}
}

module.exports = {
    Updater,
    Contributor,
    Receiver,
    FishFundingSessionModel
}