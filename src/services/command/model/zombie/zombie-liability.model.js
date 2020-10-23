const _ = require('lodash');

class ZombieLiabilityModel {
    constructor(data) {
        Object.assign(this, data);
        this.id = this.getId();
        this.sessionId = data.sessionId;
    }

    getId() {
        const zombieLiabilityData = _.get(this, 'msg', {});
        return `${zombieLiabilityData.serviceId}-${zombieLiabilityData.userId}-${zombieLiabilityData.itemId}-${zombieLiabilityData.date}`;
    }

    //
    isSkipped() {
        return this.msg.isSkipped;
    }
}

module.exports = ZombieLiabilityModel;