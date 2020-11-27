class FishEventSantaResultModel {
    constructor(data) {
        Object.assign(this, data);
    }

    static fromFishResult(fishResult) {
      const fishResultData = fishResult.msg;
      return new FishEventSantaResultModel({
        msg : {
          userId : fishResultData.userId,
          userBrand : fishResultData.userBrand,
          serviceId : fishResultData.serviceId,
          timestamp : fishResultData.timestamp,
          betAmount : fishResultData.betAmount,
          goldReward : fishResultData.eventSanta.goldReward
        },
        rawMsg : fishResultData.rawMsg
      });
    }
}

module.exports = FishEventSantaResultModel