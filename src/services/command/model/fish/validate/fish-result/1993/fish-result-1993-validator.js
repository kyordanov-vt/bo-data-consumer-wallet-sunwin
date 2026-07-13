const _ = require('lodash');
const { minusNumberWithDecimal, addNumberWithDecimal, multiplyNumberWithDecimal } = require('../../../../../../../lib/utils');


const TITLE_ERROR = '[ERROR-LOG] 1993';

const GOLDEN_TOAD_SESSION_TYPE = {
  GOLDEN_TOAD: 'golden-toad',
  GOLDEN_TOAD_BULLET: 'golden-toad-bullet',
  GOLDEN_TOAD_BOOM: 'golden-toad-boom',
  GOLDEN_TOAD_LAZER: 'golden-toad-lazer',
};
const FISH_SESSION_TYPE_SKILL = {
  BULLET: 'bullet',
  LAZER: 'lazer',
  BOOM: 'boom',
};

const BOSS_ID = {
  GOLDEN_TOAD: 64,
  DRAGON: 32,
};

const BOSS_SESSION_TYPE = ['golden-toad', 'dragon'];
const GRAND_FESTIVE_SHOP_EVENT_ID = '1993-fish-grand-festive-shops';
const GRAND_FESTIVE_RANKINGS_EVENT_ID = '1993-fish-grand-festive-rankings';
const GRAND_FESTIVE_WORLD_CUP_22_EVENT_ID = '1993-grand-festive-world-cup-22';
const GRAND_FESTIVE_WORLD_CUP_22_SKILL_EXPIRE = ['skilllazergrandfestive22expire','skillboomgrandfestive22'];

//
const XMAS_2023_ITEM_REWARD_ID = ['xmas-23-event','xmas-23-event-dice-point'];
const SESSION_SKIP_CHECK_BET_INFO = [
  'shooting-ball-1993-euro-24', 'eventNY1993HoaDoLong', 
  'eventNY1993HoaDoLongOnePicture', 
  'fish1993MidAutumn24',
  'fish-1993-xmas-24-reward', 'event1993NyFiveFruits'
];

class FishResult1993Validator {
  static validate(fishResult) {
    try {
      this.checkExistField(fishResult);
      this.checkLogicBetWin(fishResult.betAmount, fishResult.winAmount, fishResult.winloss, fishResult);
      this.checkLogicWinInfo(fishResult);
      this.checkLogicGoldenToadBoss(fishResult, fishResult.betAmount, fishResult.winAmount);
      this.checkLogicShoping(fishResult);
      this.checkLogicWorldCupGame(fishResult);
      this.checkLogicRanking(fishResult);
      return true;
    } catch (error) {
      console.log(error);
      return false;
    }
  }

  static checkExistField(fishResult) {
    /**
     * Kiểm tra refishId
     * Chỉ chấp nhận những id cá và event đã, đang có
     */
    //if (fishResult.refFishId && !fishIdCurrent.includes(fishResult.refFishId.toString())) {
    //    throw new Error(`${TITLE_ERROR} new refFishId in log: \n ${JSON.stringify(fishResult)}`);
    //}

    /**
     * Kiểm tra BetInfo
     * Mõi log đều phải có betInfo và betInfo không rỗng, trừ log jackpot
     */
    const isNotSkillExpireByEvetnGrandFest22 = !GRAND_FESTIVE_WORLD_CUP_22_SKILL_EXPIRE.includes(fishResult.sessionType);
    if (
      !SESSION_SKIP_CHECK_BET_INFO.includes(fishResult.sessionType) &&
      isNotSkillExpireByEvetnGrandFest22 && !BOSS_SESSION_TYPE.includes(fishResult.sessionType) && fishResult.sessionId &&
      (!fishResult.betInfo || (fishResult.betInfo && fishResult.betInfo.length === 0))
    ) {
      throw new Error(`${TITLE_ERROR} Missing betInfo in log: \n ${JSON.stringify(fishResult)}`);
    }
  }

  /**
   * Kiểm tra tính logic trong winInfo
   * - Tổng các totalAmount trong winInfo phải bằng totalAmount ở gameresult(tổng)
   * - Kiểm tra giá trị totalAmount trong winInfo và (totalRewardAmount + amount) tring win Info
   *   theo công thức winInfo[n].totalAmount = winInfo[n].totalRewardAmount + winInfo[n].amount) )
   * - Kiểm tra tính hợp lý trong itemRewards
   *      itemRewards.count > 0
   *      itemRewards.unitAmount >= 0
   *      itemRewards.amount >= 0
   */
  static checkLogicWinInfo(fishResult) {
    const winInfo = fishResult.winInfo;
    if (winInfo) {
      if (fishResult.sessionType === 'bullet') {
        const totalAmount = winInfo.reduce((totalBullet, winInfo) => {
            totalBullet = addNumberWithDecimal(totalBullet,  winInfo.totalAmount)
          return totalBullet;
        }, 0);

        // Check logic totalAmount winInfo with totalAmount in log
        if (totalAmount != fishResult.winAmount) {
          throw new Error(
            `${TITLE_ERROR} Missing logic winInfo, diff  winAmount and  winInfo.totalAmount  in log: \n ${JSON.stringify(
              fishResult
            )}`
          );
        }
        winInfo.forEach((itemWin) => {
          const totalRewardAmount = itemWin.totalRewardAmount || 0;
          const amount = itemWin.amount || 0;
          const itemRewards = itemWin.itemRewards || [];
          // Check logic totalAmount itemWin with totalRewardAmount+amount
          if (itemWin.totalAmount != totalRewardAmount + amount) {
            throw new Error(
              `${TITLE_ERROR} Missing logic winInfo, diff winInfo(totalRewardAmount+amount) and  winInfo.totalAmount  in log: \n ${JSON.stringify(
                fishResult
              )}`
            );
          }
          let totalRewardAmountCurrent = 0;
          if (itemRewards) {
            for (let index = 0; index < itemRewards.length; index++) {
              const item = itemRewards[index];
              if (item.count <= 0) {
                throw new Error(
                  `${TITLE_ERROR} Missing logic winInfo.itemRewards, diff  itemRewards.count <= 0  in log: \n ${JSON.stringify(
                    fishResult
                  )}`
                );
              }
              if (item.unitAmount < 0) {
                throw new Error(
                  `${TITLE_ERROR} Missing logic winInfo.itemRewards, diff  itemRewards.unitAmount < 0  in log: \n ${JSON.stringify(
                    fishResult
                  )}`
                );
              }
              if (item.amount < 0) {
                throw new Error(
                  `${TITLE_ERROR} Missing logic winInfo.itemRewards, diff  itemRewards.amount < 0  in log: \n ${JSON.stringify(
                    fishResult
                  )}`
                );
              }
            
              totalRewardAmountCurrent = addNumberWithDecimal(item.amount || 0, totalRewardAmountCurrent);
            }
          }

          if (itemWin.fishStatus === 'lose' && itemWin.amount > 0) {
            throw new Error(
              `${TITLE_ERROR} Missing logic, Session lose but winloss(${
                fishResult.winloss
              }) > 0 in log: \n ${JSON.stringify(fishResult)}`
            );
          }

          if (itemWin.fishStatus === 'win' && itemWin.amount < 0) {
            throw new Error(
              `${TITLE_ERROR} Missing logic, Session won but winloss(${
                fishResult.winloss
              }) < 0 in log: \n ${JSON.stringify(fishResult)}`
            );
          }

          if (itemWin.fishStatus === 'draw' && itemWin.amount != 0) {
            throw new Error(
              `${TITLE_ERROR} Missing logic, Session won but winloss(${
                fishResult.winloss
              }) != 0 in log: \n ${JSON.stringify(fishResult)}`
            );
          }

          if (totalRewardAmountCurrent != totalRewardAmount) {
            throw new Error(
              `${TITLE_ERROR} Missing logic totalRewardAmount, diff  itemRewards.amount   in log: \n ${JSON.stringify(
                fishResult
              )}`
            );
          }
        });
      }

      if (FISH_SESSION_TYPE_SKILL[fishResult.sessionType]) {
        const totalAmount = winInfo.reduce((totalBullet, winInfo) => {
          if (FISH_SESSION_TYPE_SKILL[winInfo.type]) {
            return addNumberWithDecimal(totalBullet,  winInfo.totalAmount);
          }
          return totalBullet;
        }, 0);
        // Check logic totalAmount winInfo with totalAmount in log
        if (totalAmount != fishResult.winAmount) {
          throw new Error(
            `${TITLE_ERROR} Missing logic winInfo, diff  winAmount and  winInfo.totalAmount  in log: \n ${JSON.stringify(
              fishResult
            )}`
          );
        }
        winInfo.forEach((itemWin) => {
          const totalRewardAmount = itemWin.totalRewardAmount || 0;
          const amount = itemWin.amount || 0;
          const itemRewards = itemWin.itemRewards || [];
          // Check logic totalAmount itemWin with totalRewardAmount+amount
          if (itemWin.totalAmount != addNumberWithDecimal(totalRewardAmount, amount)) {
            throw new Error(
              `${TITLE_ERROR} Missing logic winInfo, diff winInfo(totalRewardAmount+amount) and  winInfo.totalAmount  in log: \n ${JSON.stringify(
                fishResult
              )}`
            );
          }
          let totalRewardAmountCurrent = 0;

          if (itemRewards) {
            for (let index = 0; index < itemRewards.length; index++) {
              const item = itemRewards[index];
              if (item.count <= 0) {
                throw new Error(
                  `${TITLE_ERROR} Missing logic winInfo.itemRewards, diff  itemRewards.count <= 0  in log: \n ${JSON.stringify(
                    fishResult
                  )}`
                );
              }
              if (item.unitAmount < 0) {
                throw new Error(
                  `${TITLE_ERROR} Missing logic winInfo.itemRewards, diff  itemRewards.unitAmount < 0  in log: \n ${JSON.stringify(
                    fishResult
                  )}`
                );
              }
              if (item.amount < 0) {
                throw new Error(
                  `${TITLE_ERROR} Missing logic winInfo.itemRewards, diff  itemRewards.amount < 0  in log: \n ${JSON.stringify(
                    fishResult
                  )}`
                );
              }
              if (item.type != 'bullet') {
                totalRewardAmountCurrent = addNumberWithDecimal(totalRewardAmountCurrent, item.amount || 0);
              }
            }
          }

          if (itemWin.fishStatus === 'lose' && itemWin.amount > 0) {
            throw new Error(
              `${TITLE_ERROR} Missing logic, Session lose but winloss(${
                fishResult.winloss
              }) > 0 in log: \n ${JSON.stringify(fishResult)}`
            );
          }

          if (itemWin.fishStatus === 'win' && itemWin.amount < 0) {
            throw new Error(
              `${TITLE_ERROR} Missing logic, Session won but winloss(${
                fishResult.winloss
              }) < 0 in log: \n ${JSON.stringify(fishResult)}`
            );
          }

          if (itemWin.fishStatus === 'draw' && itemWin.amount != 0) {
            throw new Error(
              `${TITLE_ERROR} Missing logic, Session won but winloss(${
                fishResult.winloss
              }) != 0 in log: \n ${JSON.stringify(fishResult)}`
            );
          }

          if (totalRewardAmountCurrent != totalRewardAmount) {
            throw new Error(
              `${TITLE_ERROR} Missing logic totalRewardAmount, diff  itemRewards.amount   in log: \n ${JSON.stringify(
                fishResult
              )}`
            );
          }
        });
      }
    }
  }

  /**
   * Kiểm tra tính logic của winloss và bet, win
   * win - bet và kiểm tra xem chúng có cùng giá trị với winloss không
   */
  static checkLogicBetWin(totalBet, totalWin, totalWinLoss, fishResult) {
    const calculateWinloss = minusNumberWithDecimal(totalWin, totalBet);
    if (totalWinLoss != calculateWinloss) {
      throw new Error(
        `${TITLE_ERROR} Missing logic, diff (win - bet) and  winloss  are ${
          calculateWinloss
        }  in log: \n ${JSON.stringify(fishResult)}`
      );
    }
    return true;
  }

  /**
   * Kiểm tra tính logic liên quan đến thiềm thừ và các log liên quan thiềm thừ
   * 1. đạn thường bắn vào thiềm thừ -> ăn item,jackpot
   * 2. dùng đạn thiềm thừ bắn vào:
   *  + 2.1: cá thường
   *  + 2.2: cá skill (boom/lazer)
   *  + 2.3: cá leader
   * 3. logic expire đạn thiềm thừ
   */
  static checkLogicGoldenToadBoss(fishResult, betAmount, winAmount) {
    const ITEM_ID_GOLDEN_TOAD = [1, 2, 3, 4]; // 100 is extra bullet
    const LIST_SESSION_TYPES = Object.values(GOLDEN_TOAD_SESSION_TYPE);
    // Nếu là log thiềm thừ thì refFishId tất cả phải bằng Id thiềm thừ (64)
    if (
      LIST_SESSION_TYPES.includes(fishResult.sessionType) &&
      fishResult.refFishId != BOSS_ID.GOLDEN_TOAD
    ) {
      throw new Error(
        `${TITLE_ERROR} Missing logic, refFishId goldenToad(${
          BOSS_ID.GOLDEN_TOAD
        }) wrong in log: \n ${JSON.stringify(fishResult)}`
      );
    }

    // 1.đạn thường bắn vào thiềm thừ -> ăn item,jackpot
    const winInfo = _.get(fishResult, 'winInfo', []);
    const winInfoGoldenToad = winInfo.find((win) => win.fishId === BOSS_ID.GOLDEN_TOAD);
    const isTagetGoldenToad =
      fishResult.sessionType === FISH_SESSION_TYPE_SKILL.BULLET &&
      fishResult.fishIds.includes(BOSS_ID.GOLDEN_TOAD);
    // win item
    if (isTagetGoldenToad && winAmount > 0) {
      if (!_.isEmpty(winInfoGoldenToad) && !_.isEmpty(winInfoGoldenToad.itemRewards)) {
        winInfoGoldenToad.itemRewards.forEach((item) => {
          if (item.id != 'golden-toad-extra-bullet' && item.type != 5 && !XMAS_2023_ITEM_REWARD_ID.includes(item.id)) {
            if (!ITEM_ID_GOLDEN_TOAD.includes(item.type)) {
              throw new Error(
                `${TITLE_ERROR} Wrong ItemId in itemRewards - goldenToad(${
                  BOSS_ID.GOLDEN_TOAD
                }) wrong in log: \n ${JSON.stringify(fishResult)}`
              );
            }
            if (!item.bulletMultiple || item.amount <= 0) {
              throw new Error(
                `${TITLE_ERROR} Wrong amount and multiple in itemRewards - goldenToad(${
                  BOSS_ID.GOLDEN_TOAD
                }) wrong in log: \n ${JSON.stringify(fishResult)}`
              );
            }
          }
        });
      } else {
        throw new Error(
          `${TITLE_ERROR} Missing data winInfo item - goldenToad(${
            BOSS_ID.GOLDEN_TOAD
          }) wrong in log: \n ${JSON.stringify(fishResult)}`
        );
      }
    }

    // 2. Log đạn thiềm thừ
    // Phải có bet = 0
    if (LIST_SESSION_TYPES.includes(fishResult.sessionType)) {
      if (fishResult.betAmount != 0) {
        throw new Error(
          `${TITLE_ERROR} Wrong logic,betAmount must = 0 in refFishId goldenToad(${
            BOSS_ID.GOLDEN_TOAD
          }), sessionType: ${fishResult.sessionType} wrong in log: \n ${JSON.stringify(fishResult)}`
        );
      }

      if (!_.isEmpty(fishResult.winInfo)) {
        // các log session GoldenToad
        switch (fishResult.sessionType) {
          //jack pot
          case GOLDEN_TOAD_SESSION_TYPE.GOLDEN_TOAD:
            break;
          case GOLDEN_TOAD_SESSION_TYPE.GOLDEN_TOAD_BULLET:
            checkWinInfo_GoldenToad(fishResult, fishResult.winInfo);
            break;
          case GOLDEN_TOAD_SESSION_TYPE.GOLDEN_TOAD_BOOM:
          case GOLDEN_TOAD_SESSION_TYPE.GOLDEN_TOAD_LAZER:
            checkWinInfo_GoldenToad_Skill(fishResult, fishResult.winInfo);
            break;
          default:
            break;
        }
      }
    }
  }

  /**
   * Event grand festive 2022
  */  
  static checkLogicShoping(fishResult) {
    if (fishResult.eventId === GRAND_FESTIVE_SHOP_EVENT_ID) {
      if (!fishResult.type) {
        throw new Error(`${TITLE_ERROR} Missing type in log: \n ${JSON.stringify(fishResult)}`);
      }

      if (!fishResult.type.subType1) {
        throw new Error(`${TITLE_ERROR} Missing type.subType1 in log: \n ${JSON.stringify(fishResult)}`);
      }

      if (!fishResult.type.subType2) {
        throw new Error(`${TITLE_ERROR} Missing type.subType2 in log: \n ${JSON.stringify(fishResult)}`);
      }

      if (!fishResult.type.subType3) {
        throw new Error(`${TITLE_ERROR} Missing type.subType3 in log: \n ${JSON.stringify(fishResult)}`);
      }

      if (fishResult.betAmt <= 0) {
        throw new Error(`${TITLE_ERROR} Missing logic betAmt < 0 in log: \n ${JSON.stringify(fishResult)}`);
      }

      if (!fishResult.userId) {
        throw new Error(`${TITLE_ERROR} Missing userId in log: \n ${JSON.stringify(fishResult)}`);
      }

      if (!fishResult.sessionId) {
        throw new Error(`${TITLE_ERROR} Missing sessionId in log: \n ${JSON.stringify(fishResult)}`);
      }

      if (!fishResult.serviceId) {
        throw new Error(`${TITLE_ERROR} Missing serviceId in log: \n ${JSON.stringify(fishResult)}`);
      }

      if (!fishResult.metaData) {
        throw new Error(`${TITLE_ERROR} Missing metaData in log: \n ${JSON.stringify(fishResult)}`);
      }

      if (!fishResult.metaData.clientType) {
        throw new Error(`${TITLE_ERROR} Missing metaData.clientType in log: \n ${JSON.stringify(fishResult)}`);
      }
    }
  }

  static checkLogicRanking(fishResult) {
    if (fishResult.eventId === GRAND_FESTIVE_RANKINGS_EVENT_ID) {
      if (!fishResult.type) {
        throw new Error(`${TITLE_ERROR} Missing type in log: \n ${JSON.stringify(fishResult)}`);
      }

      if (!fishResult.type.subType1) {
        throw new Error(`${TITLE_ERROR} Missing type.subType1 in log: \n ${JSON.stringify(fishResult)}`);
      }

      if (!fishResult.type.subType2) {
        throw new Error(`${TITLE_ERROR} Missing type.subType2 in log: \n ${JSON.stringify(fishResult)}`);
      }

      if (!fishResult.type.subType3) {
        throw new Error(`${TITLE_ERROR} Missing type.subType3 in log: \n ${JSON.stringify(fishResult)}`);
      }

      if (fishResult.betAmt <= 0) {
        throw new Error(`${TITLE_ERROR} Missing logic betAmt < 0 in log: \n ${JSON.stringify(fishResult)}`);
      }

      if (!fishResult.userId) {
        throw new Error(`${TITLE_ERROR} Missing userId in log: \n ${JSON.stringify(fishResult)}`);
      }

      if (!fishResult.sessionId) {
        throw new Error(`${TITLE_ERROR} Missing sessionId in log: \n ${JSON.stringify(fishResult)}`);
      }

      if (!fishResult.serviceId) {
        throw new Error(`${TITLE_ERROR} Missing serviceId in log: \n ${JSON.stringify(fishResult)}`);
      }

      if (!fishResult.metaData) {
        throw new Error(`${TITLE_ERROR} Missing metaData in log: \n ${JSON.stringify(fishResult)}`);
      }

      if (!fishResult.metaData.clientType) {
        throw new Error(`${TITLE_ERROR} Missing metaData.clientType in log: \n ${JSON.stringify(fishResult)}`);
      }

      if (fishResult.winAmt <= 0) {
        throw new Error(`${TITLE_ERROR} Missing logic winAmt <= 0 with rankings in log: \n ${JSON.stringify(fishResult)}`);
      }

      if (fishResult.betAmt <= 0) {
        throw new Error(`${TITLE_ERROR} Missing logic betAmt <= 0 with rankings in log: \n ${JSON.stringify(fishResult)}`);
      }
    }
  }

  static checkLogicWorldCupGame(fishResult) {
    if (fishResult.eventId === GRAND_FESTIVE_WORLD_CUP_22_EVENT_ID) {
      if (!fishResult.type) {
        throw new Error(`${TITLE_ERROR} Missing type in log: \n ${JSON.stringify(fishResult)}`);
      }

      if (!fishResult.type.subType1) {
        throw new Error(`${TITLE_ERROR} Missing type.subType1 in log: \n ${JSON.stringify(fishResult)}`);
      }

      if (!fishResult.type.subType2) {
        throw new Error(`${TITLE_ERROR} Missing type.subType2 in log: \n ${JSON.stringify(fishResult)}`);
      }

      if (!fishResult.type.subType3) {
        throw new Error(`${TITLE_ERROR} Missing type.subType3 in log: \n ${JSON.stringify(fishResult)}`);
      }

      if (fishResult.betAmt <= 0) {
        throw new Error(`${TITLE_ERROR} Missing logic betAmt < 0 in log: \n ${JSON.stringify(fishResult)}`);
      }

      if (!fishResult.userId) {
        throw new Error(`${TITLE_ERROR} Missing userId in log: \n ${JSON.stringify(fishResult)}`);
      }

      if (!fishResult.sessionId) {
        throw new Error(`${TITLE_ERROR} Missing sessionId in log: \n ${JSON.stringify(fishResult)}`);
      }

      if (!fishResult.serviceId) {
        throw new Error(`${TITLE_ERROR} Missing serviceId in log: \n ${JSON.stringify(fishResult)}`);
      }

      if (!fishResult.metaData) {
        throw new Error(`${TITLE_ERROR} Missing metaData in log: \n ${JSON.stringify(fishResult)}`);
      }

      if (!fishResult.metaData.clientType) {
        throw new Error(`${TITLE_ERROR} Missing metaData.clientType in log: \n ${JSON.stringify(fishResult)}`);
      }

      if (fishResult.winAmt <= 0) {
        throw new Error(`${TITLE_ERROR} Missing logic winAmt <= 0 with rankings in log: \n ${JSON.stringify(fishResult)}`);
      }

      if (fishResult.betAmt <= 0) {
        throw new Error(`${TITLE_ERROR} Missing logic betAmt <= 0 with rankings in log: \n ${JSON.stringify(fishResult)}`);
      }
    }
  }
}

function checkWinInfo_GoldenToad(fishResult, winInfo) {
  winInfo.forEach((win) => {
    const  winAmount = win.amount;
    const calculateWinAmount = multiplyNumberWithDecimal(win.unitAmount, win.multiple);
    if (!win.multiple || winAmount != calculateWinAmount) {
      throw new Error(
        `${TITLE_ERROR} Wrong, missing multiple or amount not match logic wrong in log: \n ${JSON.stringify(
          fishResult
        )}`
      );
    }
  });
}

function checkWinInfo_GoldenToad_Skill(fishResult, winInfo) {
  winInfo.forEach((win) => {
    const  winAmount = win.amount;
    let calculateWinAmount = multiplyNumberWithDecimal(win.unitAmount, win.multiple);
    calculateWinAmount = multiplyNumberWithDecimal(calculateWinAmount, win.fishCount);
    if (!win.multiple || winAmount != calculateWinAmount) {
      throw new Error(
        `${TITLE_ERROR} Wrong, missing multiple or amount not match logic wrong in log: \n ${JSON.stringify(
          fishResult
        )}`
      );
    }
  });
}


module.exports = FishResult1993Validator;
