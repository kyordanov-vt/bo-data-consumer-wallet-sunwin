const TITLE_ERROR = "[ERROR-LOG] 1990";
const EVENT_NEW_YEAR_24_REF_FISH = "1990-new-year-24";
const LANNGU_REF_FISH = "lan-ngu-event";
const LANNGU_SKILL_BULLET_FEE = ["radialbullet-fee", "fragmentationbullet-fee"];
const LANNGU_SKILL_BULLET = ["radialbullet", "fragmentationbullet"];
const LANNGU_FISH = [46, 47, 48];
const EVENT_WORLDCUP_1990_REF_FISHID = "1990-worldcup";
const EVENT_EURO_24_1990_REF_FISH_ID = "1990-event-euro-24";
const EVENT_NEW_YEAR_1990_REF_FISHID = "1990-new-year";
const EVENT_NEW_YEAR_1990_ID = "1990-event-new-year-23";
const EVENT_XMAS_2023_1990_ID = "1990-event-xmas-2023";
const EVENT_XMAS_2024_1990_ID = "1990-event-xmas-2024";
const EVENT_SEA_GAME_32= '1990-event-seagame-32';
const EVENT_TT_25 = '1990-TT-25';
const LIST_REF_FISH_BY_EVENT = 
[
  EVENT_NEW_YEAR_1990_ID, 
  EVENT_XMAS_2023_1990_ID, 
  EVENT_XMAS_2024_1990_ID, 
  EVENT_SEA_GAME_32,
  EVENT_TT_25
];
const fishIdCurrent = [
  "27",
  "30",
  "33",
  "34",
  "35",
  "36",
  "37",
  "43",
  "44",
  "45",
  "46",
  "47",
  "48",
  EVENT_WORLDCUP_1990_REF_FISHID,
  EVENT_NEW_YEAR_1990_REF_FISHID,
  EVENT_EURO_24_1990_REF_FISH_ID,
  EVENT_XMAS_2023_1990_ID,
  EVENT_XMAS_2024_1990_ID,
  EVENT_TT_25,
  LANNGU_REF_FISH,
  EVENT_NEW_YEAR_24_REF_FISH,
  EVENT_SEA_GAME_32,
  ...LANNGU_SKILL_BULLET,
];
for (let i = 1; i <= 25; i++) {
  fishIdCurrent.push(i.toString());
}
const LANNGU_BULLET = [...LANNGU_SKILL_BULLET, "crystal-unicorn"];
const WORLDCUP_SKILL = [
  "chuyenbong",
  "phatbong",
  "ghiban",
  "batbong",
  "rebong",
];
class FishResult1990Validator {
  static validate(fishResult) {
    try {
      this.checkExitField(fishResult);
      this.checkLogicWinInfo(fishResult);
      this.checkLogicBetWin(
        fishResult.betAmount,
        fishResult.winAmount,
        fishResult.winloss,
        fishResult
      );
      this.checkLogicSessionSatusAndWinloss(fishResult);
      this.checkBetWinInfoLanNgu(fishResult);
      this.checkBetFreeLanNgu(fishResult);
      this.checkBetPriceLanNgu(fishResult);
      this.checkLogicEventWorldCup(fishResult);
      this.checkLogXmas2023(fishResult);
      return true;
    } catch (error) {
      console.log(error);
      return false;
    }
  }

  static checkExitField(fishResult) {
    /**
     * Kiểm tra refishId
     * Chỉ chấp nhận những id cá và event đã, đang có
     */
    if (
      fishResult.refFishId &&
      !fishIdCurrent.includes(fishResult.refFishId.toString())
    ) {
      throw new Error(
        `${TITLE_ERROR} new refFishId in log: \n ${JSON.stringify(fishResult)}`
      );
    }

    /**
     * Kiểm tra BetInfo
     * Mõi log đều phải có betInfo và betInfo không rỗng
     */
    const { meta = { subType1: "" } } = fishResult;
    if (
      (!fishResult.betInfo ||
        (fishResult.betInfo && fishResult.betInfo.length === 0)) &&
        !LIST_REF_FISH_BY_EVENT.includes(meta.subType1)
    ) {
      throw new Error(
        `${TITLE_ERROR} Missing betInfo in log: \n ${JSON.stringify(
          fishResult
        )}`
      );
    }
  }

  /**
   * Kiểm tra tính logic trong winInfo
   * - Tổng các totalAmount trong winInfo phải bằng totalAmount ở gameresult(tổng)
   */
  static checkLogicWinInfo(fishResult) {
    const { winInfo = [], winAmount = 0, sessionType = "" } = fishResult;
    if (winInfo.length) {
      if (LANNGU_BULLET.includes(sessionType)) {
        const totalAmount = winInfo.reduce((amount, winInfo) => {
          amount += winInfo.totalAmount;
          return amount;
        }, 0);
        // Check logic totalAmount winInfo with totalAmount in log
        if (totalAmount != winAmount) {
          throw new Error(
            `${TITLE_ERROR} Missing logic winInfo, diff  winAmount and  winInfo.totalAmount  in log: \n ${JSON.stringify(
              fishResult
            )}`
          );
        }
      }
    }
  }

  /*
        Check các object betInfo, winInfo, winFishDetails nếu sesstionType là đạn Lân Ngư thì fishId phải là 46 || 47 || 48.
    */
  static checkBetWinInfoLanNgu(fishResult) {
    const {
      betInfo = [],
      winInfo = [],
      winFishDetails = [],
      sessionType = "",
      winAmount = 0,
    } = fishResult;
    if (!sessionType) {
      throw new Error(
        `${TITLE_ERROR} Missing sessionType in log: \n ${JSON.stringify(
          fishResult
        )}`
      );
    }
    if (!LANNGU_BULLET.includes(sessionType)) {
      return true;
    }
    if (
      betInfo.length > 0 &&
      this._validateBetWinInfo(betInfo, "fishId", LANNGU_FISH)
    ) {
      throw new Error(
        `${TITLE_ERROR} Some fishId in betInfo not includes list LanNgu fish ${JSON.stringify(
          LANNGU_FISH
        )} in log: \n ${JSON.stringify(fishResult)}`
      );
    }
    if (
      winInfo.length > 0 &&
      this._validateBetWinInfo(winInfo, "fishId", LANNGU_FISH)
    ) {
      throw new Error(
        `${TITLE_ERROR} Some fishId in winInfo not includes list LanNgu fish ${JSON.stringify(
          LANNGU_FISH
        )} in log: \n ${JSON.stringify(fishResult)}`
      );
    }
    if (
      winFishDetails.length > 0 &&
      this._validateBetWinInfo(winFishDetails, "fishId", LANNGU_FISH)
    ) {
      throw new Error(
        `${TITLE_ERROR} Some fishId in winFishDetails not includes list LanNgu fish ${JSON.stringify(
          LANNGU_FISH
        )} in log: \n ${JSON.stringify(fishResult)}`
      );
    }

    // Check object winInfo, winFishDetails phải khác rỗng nếu như winAmount > 0.
    if (winAmount > 0 && !winFishDetails.length) {
      throw new Error(
        `${TITLE_ERROR} winAmount greater than 0 but winFishDetails is empty in log: \n ${JSON.stringify(
          fishResult
        )}`
      );
    }
    if (winAmount > 0 && !winInfo.length) {
      throw new Error(
        `${TITLE_ERROR} winAmount greater than 0 but winInfo is empty in log: \n ${JSON.stringify(
          fishResult
        )}`
      );
    }
  }

  /*
        Check log đạn free
    */
  static checkBetFreeLanNgu(fishResult) {
    const { betInfo = [], refFishId = "", betAmount = 0 } = fishResult;
    // Tìm 1 mức bet bất kỳ > 0
    const validate = betInfo.some(({ amount }) => amount > 0);

    //  Check refFishId là lan-ngu-event thì toàn bộ amount trong betInfo phải bằng 0 hết.
    if (validate && refFishId === LANNGU_REF_FISH) {
      throw new Error(
        `${TITLE_ERROR} Some amount in betInfo greater than 0 when refFishId is ${LANNGU_REF_FISH} in log: \n ${JSON.stringify(
          fishResult
        )}`
      );
    }

    //  Check refFishId là lan-ngu-event thì betAmount phải bằng 0.†
    if (refFishId === LANNGU_REF_FISH && betAmount !== 0) {
      throw new Error(
        `${TITLE_ERROR} betAmount greater than 0 while refFishId is ${LANNGU_REF_FISH} in log: \n ${JSON.stringify(
          fishResult
        )}`
      );
    }

    //  Check betAmount === 0 thì toàn bộ amount trong betInfo phải bằng 0 hết.
    if (validate && betAmount === 0) {
      throw new Error(
        `${TITLE_ERROR} Some amount in betInfo greater than 0 when betAmount === 0 in log: \n ${JSON.stringify(
          fishResult
        )}`
      );
    }
  }

  /*
        - Check log đạn có bet 
            + Check sesstionType là đạn lanngu và có betAmount > 0 thì toàn bộ amount trong betInfo phải > 0 hết.
    */
  static checkBetPriceLanNgu(fishResult) {
    const {
      betInfo = [],
      refFishId = "",
      betAmount = 0,
      sessionType = "",
    } = fishResult;

    if (betAmount === 0 || !LANNGU_BULLET.includes(sessionType)) {
      return true;
    }

    // Tìm 1 mức bet bất kỳ === 0
    const validate = betInfo.some(({ amount }) => amount === 0);

    if (validate && refFishId === LANNGU_REF_FISH) {
      throw new Error(
        `${TITLE_ERROR} Some amount in betInfo equals 0 when betAmount is ${betAmount} in log: \n ${JSON.stringify(
          fishResult
        )}`
      );
    }
  }

  /**
   * Kiểm tra tính logic của winloss và bet, win
   * win - bet và kiểm tra xem chúng có cùng giá trị với winloss không
   */
  static checkLogicBetWin(totalBet, totalWin, totalWinLoss, fishResult) {
    const caculateWinloss = totalWin - totalBet;
    if (totalWinLoss != caculateWinloss) {
      throw new Error(
        `${TITLE_ERROR} Missing logic, diff (win - bet) and  winloss  are ${caculateWinloss}  in log: \n ${JSON.stringify(
          fishResult
        )}`
      );
    }
    return true;
  }

  /**
   * Kiểm tra tính thống nhất của sessionStatus và winloss
   * sessionStatus chỉ có win, lose, draw không chấp nhận loại khác
   * Kiểm tra sessionStatus và winloss tương ứng:
   *             win            winloss > 0
   *             lose           winloss < 0
   *             draw           winloss == 0
   */
  static checkLogicSessionSatusAndWinloss(fishResult) {
    if (fishResult.sessionStatus === "lose" && fishResult.winloss > 0) {
      throw new Error(
        `${TITLE_ERROR} Missing logic, Session lose but winloss(${
          fishResult.winloss
        }) > 0 in log: \n ${JSON.stringify(fishResult)}`
      );
    }

    if (fishResult.sessionStatus === "win" && fishResult.winloss < 0) {
      throw new Error(
        `${TITLE_ERROR} Missing logic, Session won but winloss(${
          fishResult.winloss
        }) < 0 in log: \n ${JSON.stringify(fishResult)}`
      );
    }

    if (fishResult.sessionStatus === "draw" && fishResult.winloss != 0) {
      throw new Error(
        `${TITLE_ERROR} Missing logic, Session won but winloss(${
          fishResult.winloss
        }) != 0 in log: \n ${JSON.stringify(fishResult)}`
      );
    }

    if (
      fishResult.sessionStatus != "win" &&
      fishResult.sessionStatus != "lose" &&
      fishResult.sessionStatus != "draw"
    ) {
      throw new Error(
        `${TITLE_ERROR} sessionStatus [ ${
          fishResult.sessionStatus
        } ]  not accept in log: \n ${JSON.stringify(fishResult)}`
      );
    }
  }

  static checkLogicEventWorldCup(fishResult) {
    const { betAmount = 0, sessionType = "", refFishId = "" } = fishResult;
    if (
      refFishId === EVENT_WORLDCUP_1990_REF_FISHID &&
      !WORLDCUP_SKILL.includes(sessionType)
    ) {
      throw new Error(
        `${TITLE_ERROR} The refFishId ${refFishId} have sessionType not includes ${WORLDCUP_SKILL.join(
          ","
        )} in log: \n ${JSON.stringify(fishResult)}`
      );
    }
    if (refFishId === EVENT_WORLDCUP_1990_REF_FISHID && betAmount > 0) {
      throw new Error(
        `${TITLE_ERROR} The refFishId is ${refFishId} but betAmount greater than 0 in log: \n ${JSON.stringify(
          fishResult
        )}`
      );
    }
  }

  static _validateBetWinInfo(data = [], field = "", array = []) {
    return data.some((item) => !array.includes(item[field]));
  }

  // Validate log Xmas 2023
  static checkLogXmas2023(fishResult) {
    const {
      winInfo = [],
      meta = {},
      betAmount = 0,
      sessionType = "",
    } = fishResult;

    // Lỗi khi log sử dụng năng lượng nhưng betAmount lại khác 0.
    if (sessionType === EVENT_XMAS_2023_1990_ID && betAmount != 0) {
      throw new Error(
        `${TITLE_ERROR} The betAmount greater than 0 in log: \n ${JSON.stringify(
          fishResult
        )}`
      );
    }

    // Lỗi khi log sử dụng năng lượng nhưng k có level sử dụng năng lượng.
    if (sessionType === EVENT_XMAS_2023_1990_ID && !meta.subType2) {
      throw new Error(
        `${TITLE_ERROR} The meta.subType3 = ${
          meta.amount3
        } while in sessionType = ${sessionType} log: \n ${JSON.stringify(
          fishResult
        )}`
      );
    }

    // Lỗi khi log sử dụng năng lượng nhưng k có số lần quay.
    if (sessionType === EVENT_XMAS_2023_1990_ID && !meta.amount1) {
      throw new Error(
        `${TITLE_ERROR} The meta.amount1 = ${
          meta.amount1
        } while in sessionType = ${sessionType} log: \n ${JSON.stringify(
          fishResult
        )}`
      );
    }

    // Tìm tất cả item trong winInfo đều k có itemRewards
    const isMissingItemReward = winInfo.every(
      ({ itemRewards }) => !itemRewards || !itemRewards.length
    );

    // Lỗi khi bắng cá bằng đạn thường có nhận năng lượng nhưng winInfo = [] hoặc trong winInfo k có itemRewards nào.
    if (
      meta.subType1 === EVENT_XMAS_2023_1990_ID &&
      sessionType !== EVENT_XMAS_2023_1990_ID &&
      (!winInfo.length || isMissingItemReward)
    ) {
      throw new Error(
        `${TITLE_ERROR} The winInfo.itemRewards is empty while meta.subType1 = ${
          meta.subType1
        } and sessionType = ${sessionType} in log: \n ${JSON.stringify(
          fishResult
        )}`
      );
    }
  }
}

module.exports = FishResult1990Validator;
