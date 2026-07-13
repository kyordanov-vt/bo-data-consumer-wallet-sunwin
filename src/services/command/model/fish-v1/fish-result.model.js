const logger = require('../../../../lib/logger');
const telegram = require('../../../../lib/telegram');
const userService = require('../../../user-service');
const _ = require('lodash');
const { sumBy, isEmpty, add } = require('lodash');
const config = require('../../../../config');
const { addNumberWithDecimal, transformsLanguageString } = require('../../../../lib/utils');

const UNKNOWN = 'unknown';

/**
 * fish op game:
 * --- skill ---
 * subType1 is skId
 * subType2 is skNa
 * subType3 is lvlUse
 */
class BetInfo {
    betId = UNKNOWN; //
    subTypes = {
        subType1: UNKNOWN,
        subType2: UNKNOWN,
        subType3: UNKNOWN,
        subType4: UNKNOWN,
    };
    type = BetInfo.TYPE.BULLET;
    unitAmount = 0; //  ref bet - unitAmount:1000 (Type of bet) but amount can be 0 
    amount = 0;
    fishId = UNKNOWN;
    fishCount = 0;
    roundTime = 0; // the bullet fired x time after the main round start 

    constructor(data) {
        Object.assign(this, data)
    }

    static TYPE = {
        BULLET: 'bullet',
        CHARACTER_SKILL: 'character-skill',
        SKILL: 'Skill',
        LAZER: 'lazer',
        BOOM: 'boom',
        BOUNTY_BOOM: 'BountyBomb',
        DRILL: 'drill',
        BORIS: 'boris',
        FIRE_STORM: 'fire-storm',
        POISON: 'Poison',
        DRAGON: 'dragon',
        MOONCAKE_WIN_TOP_USER: 'WinTopUser',
        EVENT_XMAS_21_EXCHANGE: 'EventXmas21Exchange',
        PIRATE_PARTY_1992_23_REF_FISH_ID: 'pirate-party-22',
        // 1992 đại tiệc hải tặc
        PIRATE_PARTY: {
            OSECHI_REWARD: 'piratePartyOsechiReward',
            BIG_MOM_REWARD: 'piratePartyBigMomReward',
        }
    }
}

// use for every session
class ItemReward {
    id = UNKNOWN; // dragon ball
    name = UNKNOWN;
    refItem = UNKNOWN;
    bulletMultiple = 0;
    type = UNKNOWN; // 1 2 3 4 5 6 7
    unitAmount = 0;
    amount = 0;
    count = 0;
    pwrAmount = 0;
    unitPoint = 0;
    totalPoint = 0;

    static TYPE = {
        GOLD: 'gold',
        BALL: 'ball',
        FISH: 'fish',
        MULTIPLE: 'multiple',
        TIME: 'time',
        MOON_CAKE: 'moon-cake',
        MOON_CAKE_ITEM: 'moon-cake-item',
        MOON_CAKE_ITEM_POINT: 'moon-cake-item-point',
    }

    constructor(data) {
        Object.assign(this, data);
    }
}

// use for end-session
class ItemRewardSummary {
    id = UNKNOWN; 
    refItem = UNKNOWN;
    type = UNKNOWN;
    unitAmount = 0;
    amount = 0;
    value = 0;
    count = 0;
}

class SkillReward {
    id = UNKNOWN;
    type = SkillReward.TYPE;
    count = 0;

    static TYPE = {
        NORMAL: 'normal',
    }
}

class JackpotReward {
    id = UNKNOWN;
    bulletMultiple = 0;
    amount = 0;
    winAmount = 0;
    winTime = 0;

    static TYPE = {
        NORMAL: 'normal',
    }
}

class EventReward {
    id;
    type = EventReward.TYPE.EMPTY;
    level = 0;
    status;
    fishKind;
    minBet;
    reward;
    wAmt = 0;
    startTime;
    endTime;
    totalTime;

    constructor(data) {
        Object.assign(this, data);
    }

    static TYPE = {
        EMPTY: undefined,
        BOUNTY: 'bounty',
        CORONA: 'corona',
        SANTA: 'santa-event',
        XMAS_21: 'xmas-21-event',
        NEW_YEAR_1999_22: '1999-new-year-22',
    }
}


// betId - fishId - fishStatus
class WinInfo {
    betId = 0; // string
    subTypes = {
        subType1: UNKNOWN,
        subType2: UNKNOWN,
        subType3: UNKNOWN,
        subType4: UNKNOWN,
    };
    type = BetInfo.TYPE.BULLET;
    count = 0;
    fishId = UNKNOWN;
    fishStatus = FishModel.FISH_STATUS.LOSE;
    // win amount per fish
    unitAmount = 0;
    // win by bet
    amount = 0;
    // total win amount: win by bet, itemRewards, jackpotRewards
    totalAmount = 0;
    // win by itemRewards, jackpotRewards, eventRewards
    totalRewardAmount = 0;
    itemRewards = []; // [ItemReward]
    skillRewards = []; // [SkillReward]
    jackpotRewards = []; // [JackpotReward]
    eventRewards = []; // [EventReward]
    payout = 0;
    // fish count
    fishCount = 0;

    constructor(data) {
        Object.assign(this, data);
        // const betInfo = [];
        const itemWinAmount = _.sumBy(this.itemRewards, 'amount') || 0;
        const jpWinAmount = _.sumBy(this.jackpotRewards, 'winAmount') || 0;
        const totalEventAmount = _.sumBy(this.eventRewards, 'wAmt') || 0;
        this.totalRewardAmount = itemWinAmount + jpWinAmount + totalEventAmount;
        this.totalAmount = addNumberWithDecimal(this.amount, this.totalRewardAmount);
    }

    static BOUNTY_ITEM_TYPE = {
        MEAT: 'bounty-meat',
        BOMB: 'bounty-bomb',
        DARK_FRUIT: 'bounty-dark-fruit'
    }
}

class FishModel {
    // general fields - v0 v1
    serviceId;
    sessionId;
    sessionStatus;
    fishStatus;
    sessionType;
    timestamp;
    totalBullet;
    userId;
    refFishId;
    winAmount;
    betAmount;
    winloss;
    tableType;
    tableId;
    fireType;
    metaData;
    roundIndex;     // round Index
    roundType;      // round Type
    roundStartTime; // round Start Time
    cWalletAmount;
    pWalletAmount;
    walletType;
    cJPAmount;

    // v0 fields
    userType;
    displayName;
    userBrand;
    betIdsAggs;
    fishIds;
    winFishDetails;
    jpWinAmount;

    // v1 fields
    formatVersion;
    userInfo;
    betInfo = []; // BetInfo
    winInfo = []; // WinInfo
    meta;

    isSkipped;

    constructor(initData) {
        Object.assign(this, initData);
    }

    static FORMAT_VERSION = 0

    static FISH_TABLE_TYPE_MAPPING = {
        1: 'normal',
        2: 'vip',
        3: 'vip',
        4: 'vip',
        5: 'vip',
        6: 'lobby'
    };

    static FISH_STATUS = {
        // ALIVE: 'alive',
        // DEAD: 'dead',
        WIN: 'win',
        LOSE: 'lose',
    }

    static SESSION_STATUS = {
        WIN: 'win',
        DRAW: 'draw',
        LOSE: 'lose'
    }

    static FISH_SESSION_TYPE = {
        NORMAL: 'normal',
        LAZER: 'lazer',
        BOOM: 'boom',
        FIRE_STORM: 'fire-storm',
        FIRE_STORM_BULLET: 'fire-storm-bullet',
        DRAGON: 'dragon',
        BULLET: 'bullet',
        GHOST_SHIP: 'ghost-ship',
        SKILL: 'skill',
        MINI_BOSS_FIRE_STORM_BULLET_1996: 'mermaid-singer-bullet',
        MINI_BOSS_FIRE_STORM_1996: 'mermaid-singer',
    };

    static SPECIAL_FISH_ID = {
        LAZER: 27,
        BOOM: 43,
        DRAGON: 32,
        GODZILLA: 45,
        GHOST_SHIP: 44,
        DRILL: 46,
        FIRE_STORM: 49,
        BORIS: 63,
        POISON: 47,
        JP_GOD_OF_MONEY: 79,
        JP_GOD_OF_WEALTH: 39,
        MOON_CAKE: 199901,
    }

    static WALLET_TYPE = {
        MAIN: 'main',
        PROMOTION: 'promotion'
    }
}


class FishResultModel {
    rawMsg;
    msg;
    transformVersion;

    constructor(data) {
        Object.assign(this, data);
        this._isValid = true;
    }

    static FishModel = FishModel;

    static LOG_TYPE = {
        NORMAL: 'Normal',
        SKILL: 'Skill',
        BOMB: 'Bomb',
        BOUNTY_BOOM: 'BountyBomb',
        DRILL: 'Drill',
        LASER: 'Laser',
        LAZER: 'Lazer',
        NOAH_END_SESSION: 'NoahEndSession',
        BORIS_END_SESSION: 'BorisEndSession',
        FIRE_STORM: 'FireStorm',
        FIRE_STORM_END_SESSION: 'FireStormEndSession',
        DRAGON_BALL_END_SESSION: 'DragonBallInfo',
        POISON: 'Poison',
        MOONCAKE_WIN_TOP_USER: 'WinTopUserMoonCake',
        EVENT_XMAS_21_EXCHANGE: 'EventXmas21Exchange',
        OPEN_LIXI: 'OpenLixi',
        POSEIDON_REWARD: 'poseidonReward',
        POSEIDON_SKILL: 'poseidonSkill',
        // 1992 Đại tiệc hải tặc
        PIRATE_PARTY_22: 'pirateParty22',
        PIRATE_PARTY_BUY_ROCK_22: 'buyRockSaltPirateParty22',
        PIRATE_PARTY_COLLECT_OSECHI_22: 'rewardOsechiPirateParty22', // osechi and big mon reward
        PIRATE_PARTY_SKILL_22: {
            BOOM: {
                ZEUS: 'zeusBombPirateParty22',
                PROMETHEUS: 'prometheusBombPirateParty22'
            },
            CHARACTER: 'prometheusCharacterPirateParty22',
        },

        MINI_BOSS_FIRE_STORM_1996: 'SingerMermaid',
        MINI_BOSS_FIRE_STORM_END_SESSION_1996: 'MermaidEndSession',
        MINI_BOSS_FIRE_STORM_OTHER_PLAYER_1996: 'MermaidItemByNormal',
    }

    static NEW_YEAR_1999_22_REWARD = {
        DIRECT_COIN: 'direct-coin',
        LUCKY_MONEY: 'lucky-money',
        WISHES: 'wishes',
    }

    isSkipped() {
        return this.msg.isSkipped;
    }

    isEventXmas21Exchange() {
        const winInfo = _.get(this, 'msg.winInfo', []);
        const result = winInfo.some(winData => {
            winData.type == FishResultModel.LOG_TYPE.EVENT_XMAS_21_EXCHANGE;
        });

        return result;
    }

    isMoonCakeEvent() {
        const winInfo = _.get(this, 'msg.winInfo', []);

        const result = winInfo.some(winData => {
            return (winData.itemRewards || []).find((data) => (data.id === ItemReward.TYPE.MOON_CAKE && data.amount > 0))
        });

        return result;
    }

    isHasPromotion() {
        const promotion = _.get(this, 'msg.promotion', {});
        return !_.isEmpty(promotion);
    }


    isSantaEvent() {
        const winInfo = _.get(this, 'msg.winInfo', []);

        const result = winInfo.some(winData => {
            return (winData.eventRewards || []).find((data) => (data.id === EventReward.TYPE.SANTA && data.wAmt > 0))
        });

        return result;
    }

    static async buildV1(gameresult, rawMsg) {
        const logType = gameresult.lTp;
        switch (true) {
            
            case logType === this.LOG_TYPE.NORMAL:
                // array of FishResultModel
                return FishResultModel.buildNormalBet(gameresult, rawMsg);
            case logType === this.LOG_TYPE.FIRE_STORM: {
                // array of FishResultModel
                const fishResultModels = await FishResultModel.buildNormalBet(gameresult, rawMsg);
                let lastTimestamp = Math.max(...gameresult.conts.map((cont) => cont.tiUtc));
                if (!_.isEmpty(fishResultModels)) {
                    for (const model of fishResultModels) {
                        model.msg.sessionType = FishModel.FISH_SESSION_TYPE.FIRE_STORM_BULLET;
                        model.msg.timestamp = lastTimestamp;
                        lastTimestamp -= 1;
                        if(!_.isEmpty(model.msg.winInfo)) {
                            for (const win of model.msg.winInfo) {
                                win.type = BetInfo.TYPE.FIRE_STORM;
                            }
                        }
                    }
                }
                return fishResultModels;
            }
            case logType === this.LOG_TYPE.SKILL:
                // array of FishResultModel
                return FishResultModel.buildSkillBet(BetInfo.TYPE.CHARACTER_SKILL, gameresult, rawMsg);
            case logType === this.LOG_TYPE.BOMB:
                // array of FishResultModel
                return FishResultModel.buildSpecialBet(BetInfo.TYPE.BOOM, gameresult, rawMsg);
            case logType === this.LOG_TYPE.BOUNTY_BOOM:
                // array of FishResultModel
                return FishResultModel.buildSpecialBet(BetInfo.TYPE.BOUNTY_BOOM, gameresult, rawMsg);
            case logType === this.LOG_TYPE.LASER:
            case logType === this.LOG_TYPE.LAZER:
                // array of FishResultModel
                return FishResultModel.buildSpecialBet(BetInfo.TYPE.LAZER, gameresult, rawMsg);
            case logType === this.LOG_TYPE.DRILL:
                // array of FishResultModel
                return FishResultModel.buildSpecialBet(BetInfo.TYPE.DRILL, gameresult, rawMsg);
            case logType === this.LOG_TYPE.POISON:
                // array of FishResultModel
                return FishResultModel.buildSpecialBet(BetInfo.TYPE.POISON, gameresult, rawMsg);
            // case logType === this.LOG_TYPE.FIRE_STORM: just use end session
            //     // array of FishResultModel
            //     return FishResultModel.buildSpecialBet(BetInfo.TYPE.FIRE_STORM, gameresult, rawMsg);
            case logType === this.LOG_TYPE.FIRE_STORM_END_SESSION:
                return FishResultModel.buildEndSessionSpecialBet(BetInfo.TYPE.FIRE_STORM, gameresult, rawMsg);
            case logType === this.LOG_TYPE.BORIS_END_SESSION:
                return FishResultModel.buildEndSessionSpecialBet(BetInfo.TYPE.BORIS, gameresult, rawMsg);
            case logType === this.LOG_TYPE.DRAGON_BALL_END_SESSION:
                return FishResultModel.buildEndSessionSpecialBet(BetInfo.TYPE.DRAGON, gameresult, rawMsg);
            case logType === this.LOG_TYPE.MOONCAKE_WIN_TOP_USER:
                return FishResultModel.buildMoonCakeWinTopUserBet(BetInfo.TYPE.MOONCAKE_WIN_TOP_USER, gameresult, rawMsg);
            case logType === this.LOG_TYPE.EVENT_XMAS_21_EXCHANGE:
                return FishResultModel.buildXmas21Exchange(BetInfo.TYPE.EVENT_XMAS_21_EXCHANGE, gameresult, rawMsg);
            // 1992 Đại tiệc hải tặc
            case logType === this.LOG_TYPE.PIRATE_PARTY_COLLECT_OSECHI_22:
                //build1992PirateOsechi
                const osechiReward = await FishResultModel.build1992PirateOsechi(gameresult, rawMsg);
                const bigMomReward = await FishResultModel.build1992PirateBigMomReward(gameresult, rawMsg);
                return osechiReward.concat(bigMomReward);
            case logType === this.LOG_TYPE.PIRATE_PARTY_SKILL_22.BOOM.ZEUS:
                // array of FishResultModel
                return FishResultModel.buildSpecialBet(this.LOG_TYPE.PIRATE_PARTY_SKILL_22.BOOM.ZEUS, gameresult, rawMsg);
            case logType === this.LOG_TYPE.PIRATE_PARTY_SKILL_22.BOOM.PROMETHEUS:
                // array of FishResultModel
                return FishResultModel.buildSpecialBet(this.LOG_TYPE.PIRATE_PARTY_SKILL_22.BOOM.PROMETHEUS, gameresult, rawMsg);
            case logType === this.LOG_TYPE.PIRATE_PARTY_SKILL_22.CHARACTER:
                // array of FishResultModel
                return FishResultModel.buildSkillBet(this.LOG_TYPE.PIRATE_PARTY_SKILL_22.CHARACTER, gameresult, rawMsg);
            case logType === this.LOG_TYPE.MINI_BOSS_FIRE_STORM_OTHER_PLAYER_1996:
                const fishResult = await FishResultModel.buildNormalBet(gameresult, rawMsg);
                return fishResult;
            case logType === this.LOG_TYPE.MINI_BOSS_FIRE_STORM_END_SESSION_1996: {
                return FishResultModel.buildEndSessionSpecialBet(FishModel.FISH_SESSION_TYPE.MINI_BOSS_FIRE_STORM_1996, gameresult, rawMsg);
            }
            case logType === this.LOG_TYPE.MINI_BOSS_FIRE_STORM_1996: {
                // array of FishResultModel
                const fishResultModels = await FishResultModel.buildNormalBet(gameresult, rawMsg);
                let lastTimestamp = Math.max(...gameresult.conts.map((cont) => cont.tiUtc));
                if (!_.isEmpty(fishResultModels)) {
                    for (const model of fishResultModels) {
                        model.msg.sessionType = FishModel.FISH_SESSION_TYPE.MINI_BOSS_FIRE_STORM_BULLET_1996;
                        model.msg.timestamp = lastTimestamp;
                        lastTimestamp -= 1;
                        if(!_.isEmpty(model.msg.winInfo)) {
                            for (const win of model.msg.winInfo) {
                                win.type = BetInfo.TYPE.FIRE_STORM;
                            }
                        }
                    }
                }
                return fishResultModels;
            }
                
            default:
                return [];
        }
    }

    static async build1992PirateBigMomReward(gameresult, rawMsg) {
        try {
            gameresult = gameresult || {};
            gameresult.cont = gameresult.cont || [];

            if (gameresult.cat !== 'fish' || _.isEmpty(gameresult.erwBM)) {
                return [];
            }
            const serviceId = gameresult.iId || '';
            const userId = gameresult.uId;
            const userInfo = await userService.getUserInfo({ userId, userType: gameresult.uTp.toLowerCase(), displayName: gameresult.dn });
            const gameKind = gameresult.gKd || UNKNOWN;
            const tableType = FishModel.FISH_TABLE_TYPE_MAPPING[gameresult.gKd] || UNKNOWN;
            const tableId = gameresult.dId;
            const sessionId = gameresult.psId;
            const formatVersion = [gameresult.ver || 0, FishModel.FORMAT_VERSION].join('-');
            const walletType = gameresult.wTp || FishModel.WALLET_TYPE.MAIN;
            const sessionStatus = 'win';
            const sessionType = BetInfo.TYPE.PIRATE_PARTY.BIG_MOM_REWARD;
            const timestamp = gameresult.tiUtc;
            const refFishId = 'pirate-party-22' // pirate-party-22;
            const fireType = '';
            const roundIndex = null;
            const roundType = null;
            const roundStartTime = null;
            const winInfo = [];
            const itemRewards = !_.isEmpty(gameresult.erwBM) ? gameresult.erwBM.map((data) => {
                return {
                    id: 'big-mom-reward',
                    refItem : data.refItem || UNKNOWN,
                    type :data.type || UNKNOWN, // 1 2 3 4 5 6 7
                    unitAmount: data.unitAmount || 0,
                    multiple: data.multiple || 0,
                    amount: data.payout || 0,
                    count: data.count || 0,
                };
            }) : [];
            const eventRewards = [];
            // const totalItemRewardAmount = _.sumBy(itemRewards, 'amount') || 0;
            const _winAmount = 0;
            const totalItemRewardAmount = (gameresult.erwBM || []).reduce((prev, curr) => {
              if (curr.type === 'gold') { 
                return prev + (curr.payout * curr.count);
              }
              return prev + 0;
            }, _winAmount);
            const totalEventRewardAmount = _.sumBy(eventRewards, 'wAmt') || 0;
            const fishId = 'osechiFocus';
            const totalRewardAmount = totalItemRewardAmount + totalEventRewardAmount;
            const winAmount = totalItemRewardAmount;
            const betAmount = 0;
            const winloss = winAmount - betAmount;
            winInfo.push({
                betId: '',
                type: `big-mom-reward-${gameresult.score}`,
                fishId,
                fishStatus: 'win',
                unitAmount: totalRewardAmount,
                amount: totalRewardAmount,
                payout: totalRewardAmount,
                itemRewards,
                eventRewards,
                totalAmount: totalRewardAmount,
                totalRewardAmount,
                totalItemRewardAmount,
                totalEventRewardAmount,
                fishCount: 1,
                count: 1,
            });


            const fishResult = new FishModel({
                // general fields
                serviceId,
                sessionId,
                currency: (gameresult.curIf && gameresult.curIf.cur) || config.DEFAULT_CURRENCY_VND,
                lang: (gameresult.curIf && gameresult.curIf.lang) || config.DEFAULT_LANGUAGE_VI,
                sessionStatus,
                fishStatus:'win',
                sessionType,
                timestamp,
                totalBullet: 1,
                userId,
                refFishId,
                winAmount,
                betAmount,
                winloss,
                gameKind,
                tableType,
                tableId,
                fireType,
                roundIndex,
                roundType,
                roundStartTime,
                metaData: undefined,
                cWalletAmount: null,
                pWalletAmount: null,
                walletType: null,
                cJPAmount: null,
                // v0 fields
                userType: userInfo.userType,
                displayName: userInfo.displayName,
                userBrand: userInfo.userBrand,
                // betIdsAggs: [{
                //     betId: item.bId,
                //     count: 1
                // }],
                fishIds: [fishId],
                winFishDetails: [],
                jpWinAmount: 0,

                // v1 fields
                formatVersion,
                userInfo,
                betInfo: [],
                winInfo,
                isSkipped: FishResultModel._ignoreFishResult(gameresult)
            })
            return [new FishResultModel({
                rawMsg,
                msg: fishResult,
                transformVersion: '2.0',
            })]
        } catch (err) {
            return [];
        }
    }

    static async build1992PirateOsechi(gameresult, rawMsg) {
        try {
            gameresult = gameresult || {};
            gameresult.cont = gameresult.cont || [];

            if (gameresult.cat !== 'fish') {
                return []
            }
            const serviceId = gameresult.iId || '';
            const userId = gameresult.uId;
            const userInfo = await userService.getUserInfo({ userId, userType: gameresult.uTp.toLowerCase(), displayName: gameresult.dn });
            const gameKind = gameresult.gKd || UNKNOWN;
            const tableType = FishModel.FISH_TABLE_TYPE_MAPPING[gameresult.gKd] || UNKNOWN;
            const tableId = gameresult.dId;
            const sessionId = gameresult.psId;
            const formatVersion = [gameresult.ver || 0, FishModel.FORMAT_VERSION].join('-');
            const walletType = gameresult.wTp || FishModel.WALLET_TYPE.MAIN;
            const sessionStatus = 'win';
            const sessionType = BetInfo.TYPE.PIRATE_PARTY.OSECHI_REWARD;
            const timestamp = gameresult.tiUtc;
            const refFishId = 'pirate-party-22' // pirate-party-22;
            const fireType = '';
            const roundIndex = null;
            const roundType = null;
            const roundStartTime = null;
            const winInfo = [];
            const itemRewards = !_.isEmpty(gameresult.erwOsechi) ? gameresult.erwOsechi.map(transformItemReward) : [];
            const eventRewards = [];
            const totalItemRewardAmount = _.sumBy(itemRewards, 'amount') || 0;
            const totalEventRewardAmount = _.sumBy(eventRewards, 'wAmt') || 0;
            const fishId = 'osechiFocus';
            const winAmount = totalItemRewardAmount;
            const betAmount = 0;
            const winloss = winAmount - betAmount;

            const totalRewardAmount = totalItemRewardAmount + totalEventRewardAmount;
            winInfo.push({
                betId: '',
                type: 'bullet',
                fishId,
                fishStatus: 'win',
                unitAmount: totalRewardAmount,
                amount: totalRewardAmount,
                payout: totalRewardAmount,
                itemRewards,
                eventRewards,
                totalAmount: totalRewardAmount,
                totalRewardAmount,
                totalItemRewardAmount,
                totalEventRewardAmount,
                fishCount: 1,
                count: 1,
            });


            const fishResult = new FishModel({
                // general fields
                serviceId,
                sessionId,
                currency: (gameresult.curIf && gameresult.curIf.cur) || config.DEFAULT_CURRENCY_VND,
                lang: (gameresult.curIf && gameresult.curIf.lang) || config.DEFAULT_LANGUAGE_VI,
                sessionStatus,
                fishStatus:'win',
                sessionType,
                timestamp,
                totalBullet: 1,
                userId,
                refFishId,
                winAmount,
                betAmount,
                winloss,
                gameKind,
                tableType,
                tableId,
                fireType,
                roundIndex,
                roundType,
                roundStartTime,
                metaData: undefined,
                cWalletAmount: null,
                pWalletAmount: null,
                walletType: null,
                cJPAmount: null,
                // v0 fields
                userType: userInfo.userType,
                displayName: userInfo.displayName,
                userBrand: userInfo.userBrand,
                // betIdsAggs: [{
                //     betId: item.bId,
                //     count: 1
                // }],
                fishIds: [fishId],
                winFishDetails: [],
                jpWinAmount: 0,

                // v1 fields
                formatVersion,
                userInfo,
                betInfo: [],
                winInfo,
                isSkipped: FishResultModel._ignoreFishResult(gameresult)
            })
            return [new FishResultModel({
                rawMsg,
                msg: fishResult,
                transformVersion: '2.0',
            })]
        } catch (err) {
            return [];
        }
    }

    static async buildSpecialBet(specialType, gameresult, rawMsg) {
        try {
            gameresult = gameresult || {};
            gameresult.cont = gameresult.cont || {};

            if (gameresult.cat !== 'fish') {
                return [];
            }
            const serviceId = gameresult.iId || '';
            const userId = gameresult.uId;
            const userInfo = await userService.getUserInfo({ userId, userType: gameresult.uTp.toLowerCase(), displayName: gameresult.dn });
            const tableId = gameresult.dId;
            const gameKind = gameresult.gKd || UNKNOWN;
            const tableType = FishModel.FISH_TABLE_TYPE_MAPPING[gameresult.gKd] || UNKNOWN;
            const sessionId = gameresult.psId;
            const sessionType = specialType;
            const formatVersion = [gameresult.ver || 0, FishModel.FORMAT_VERSION].join('-');
            const cWalletAmount = gameresult.cont.cWallet || 0;
            const pWalletAmount = gameresult.cont.pWallet || 0;
            const walletType = gameresult.wTp || FishModel.WALLET_TYPE.MAIN;
            const cJPAmount = gameresult.cont.cJPAmt || 0;

            const cont = gameresult.cont;
            const timestamp = cont.tiUtc || gameresult.tiUtc;
            let refFishId = gameresult.cont.fKd || FishModel.SPECIAL_FISH_ID[specialType.toUpperCase()];
            const fireType = 0;
            const totalBullet = 1;
            const betAmount = 0; // special bet allways = 0
            const winAmount = cont.wAmt;
            const betInfo = [];
            const winInfo = [];
            const winFishDetails = [];

            const metaData = {};

            if(cont.eIn) {
                metaData['bountyEvent'] = cont.eIn
            }
            // 1992 pirate party
            if (
                serviceId == '1992' && ( gameresult.lTp === this.LOG_TYPE.PIRATE_PARTY_SKILL_22.BOOM.ZEUS ||
                gameresult.lTp === this.LOG_TYPE.PIRATE_PARTY_SKILL_22.BOOM.PROMETHEUS ||
                gameresult.lTp === this.LOG_TYPE.PIRATE_PARTY_SKILL_22.CHARACTER )) {
                refFishId = BetInfo.TYPE.PIRATE_PARTY_1992_23_REF_FISH_ID;
            }
            
            // Game 1985
            if (cont.victory) {
                metaData.victory = cont.victory;
            }
            if (cont.aircraftSkill) {
                metaData.aircraftSkill = cont.aircraftSkill;
            }

            if(cont && cont.dt) {
                const groupedByFish = _.groupBy(cont.dt, 'fKd');
                const fishIds = Object.keys(groupedByFish)
                fishIds.forEach(fishId => {
                    const data = groupedByFish[fishId]
                    betInfo.push({
                        betId: cont.bId,
                        subTypes: FishResultModel.getSubTypes(gameresult, specialType),
                        type: specialType,
                        unitAmount: cont.bAmt,
                        amount: 0,
                        fishId: fishId,
                        fishCount: data.length
                    })
                    const winDeadFishData = data.filter((item) => (item.status === 'WIN' && item.wAmt > 0))
                    const winAliveFishData = data.filter((item) => (item.status === 'LOSE' && item.wAmt > 0))
                    if (winDeadFishData.length > 0) {
                        const amount = sumBy(winDeadFishData, 'wAmt')
                        winInfo.push(new WinInfo({
                            betId: cont.bId,
                            subTypes: FishResultModel.getSubTypes(gameresult, specialType),
                            type: specialType,
                            fishId: fishId,
                            fishStatus: FishModel.FISH_STATUS.WIN,
                            // win per fish
                            unitAmount: winDeadFishData[0].wAmt,
                            // win by bet
                            amount: amount,
                            totalAmount: amount,
                            totalRewardAmount: 0,
                            // item-rewards
                            // itemRewards: [],
                            // skillRewards: [],
                            count: 1,
                            fishCount: winDeadFishData.length
                        }))
                        winFishDetails.push({
                            fishId,
                            winAmount: amount,
                            betId: cont.bId,
                            betAmount: cont.bAmt,
                        })
                    }
                    if (winAliveFishData.length > 0) {
                        const amount = sumBy(winAliveFishData, 'wAmt')
                        winInfo.push({
                            betId: cont.bId,
                            subTypes: FishResultModel.getSubTypes(gameresult, specialType),
                            type: specialType,
                            fishId: fishId,
                            fishStatus: FishModel.FISH_STATUS.LOSE,
                            // win per fish
                            unitAmount: winAliveFishData[0].wAmt,
                            // win by bet
                            amount: amount,
                            totalAmount: amount,
                            totalRewardAmount: 0,
                            // item-rewards
                            // itemRewards: [],
                            // skillRewards: [],
                            fishCount: winAliveFishData.length
                        })
                        winFishDetails.push({
                            fishId,
                            winAmount: amount,
                            betId: cont.bId,
                            betAmount: cont.bAmt,
                        })
                    }
                })

                /** 
                 * FINNALWIN_INFO_RECORD_SPECIAL_FISH
                 * Add final log for special fish
                 * apply for service 1992
                 * TODO: analyze and implement more in here
                 * */
                if (
                    ['1992', '1988', '1996'].includes(gameresult.iId) && 
                    [BetInfo.TYPE.BOOM, BetInfo.TYPE.LAZER, BetInfo.TYPE.POISON, BetInfo.TYPE.DRILL].includes(specialType)
                ) {
                    winInfo.push(new WinInfo({
                        betId: cont.bId,
                        subTypes: FishResultModel.getSubTypes(gameresult, specialType),
                        type: BetInfo.TYPE.BULLET,
                        fishId: cont.fKd,
                        fishStatus: FishModel.FISH_STATUS.WIN,
                        // win per fish
                        unitAmount: cont.wAmt,
                        // win by bet
                        amount: cont.wAmt,
                        totalAmount: cont.wAmt,
                        totalRewardAmount: 0,
                        // item-rewards
                        // itemRewards: [],
                        // skillRewards: [],
                        count: 1,
                        fishCount: 1
                    }))
                }
    
                const winloss = winAmount; // Skill not use money => betAmount = 0;
                let sessionStatus = FishModel.SESSION_STATUS.LOSE;
                if (winloss > 0) sessionStatus = FishModel.SESSION_STATUS.WIN;
                if (winloss == 0) sessionStatus = FishModel.SESSION_STATUS.DRAW;
                if (winloss < 0) sessionStatus = FishModel.SESSION_STATUS.LOSE;
                
                const meta = FishResultModel.getSubTypes(gameresult, specialType);
                // 1996 event poseidon
                if (gameresult.reqTp === this.LOG_TYPE.POSEIDON_SKILL ) {
                    metaData.poseidonEvent = {}
                    metaData.poseidonEvent.sessionId = cont.pseId
                    metaData.poseidonEvent.chestId = gameresult.cont.chestId;
                    metaData.poseidonEvent.eventId = gameresult.cont.eventId;
                }
                const fishResult = new FishModel({
                    // general fields
                    serviceId,
                    sessionId,
                    currency: (gameresult.curIf && gameresult.curIf.cur) || config.DEFAULT_CURRENCY_VND,
                    lang: (gameresult.curIf && gameresult.curIf.lang) || config.DEFAULT_LANGUAGE_VI,
                    sessionStatus,
                    fishStatus: null,
                    sessionType,
                    timestamp,
                    totalBullet: 1,
                    userId,
                    refFishId,
                    winAmount,
                    betAmount,
                    winloss,
                    tableType,
                    tableId,
                    gameKind,
                    fireType,
                    meta,
                    metaData,
                    cWalletAmount,
                    pWalletAmount,
                    walletType,
                    cJPAmount,

                    // v0 fields
                    userType: userInfo.userType,
                    displayName: userInfo.displayName,
                    userBrand: userInfo.userBrand,
                    betIdsAggs: [{
                        betId: specialType,
                        count: 1
                    }],
                    fishIds: fishIds,
                    winFishDetails,
                    jpWinAmount: 0,
    
                    // v1 fields
                    totalBullet,
                    formatVersion,
                    userInfo,
                    betInfo,
                    winInfo,
    
                    isSkipped: FishResultModel._ignoreFishResult(gameresult)
                });
    
                return [new FishResultModel({
                    rawMsg,
                    msg: fishResult,
                    transformVersion: '2.0',
                })]
            }  
        } catch (error) {
            logger.logErrorObj('Model Validation Error: %s %j', error, error);
            logger.logDebug('FishResultModel.build error: %s - rawMsg: %j', error, rawMsg);
            telegram.sendMessage(config.TELEGRAM_USER_ID, `FishResultModel.build has error: ${error.message} - ${JSON.stringify(error)} - rawMsg: ${JSON.stringify(rawMsg)}`);
            return [];
        }
    }

    static async buildSkillBet(specialType, gameresult, rawMsg) {
        /** 
         * 1 skill effect n factors (1 - n)
         * count bullet = 1
         * */
        try {
            gameresult = gameresult || {};
            gameresult.cont = gameresult.cont || {};

            if (gameresult.cat !== 'fish') {
                return []
            }

            const serviceId = gameresult.iId || '';
            const userId = gameresult.uId;
            const userInfo = await userService.getUserInfo({ userId, userType: gameresult.uTp.toLowerCase(), displayName: gameresult.dn });
            const gameKind = gameresult.gKd || UNKNOWN;
            const tableType = FishModel.FISH_TABLE_TYPE_MAPPING[gameresult.gKd] || UNKNOWN;
            const tableId = gameresult.dId;
            const sessionId = gameresult.psId;
            let sessionType = FishModel.FISH_SESSION_TYPE.SKILL;
            const formatVersion = [gameresult.ver || 0, FishModel.FORMAT_VERSION].join('-');
            const cWalletAmount = gameresult.cont.cWallet || 0;
            const pWalletAmount = gameresult.cont.pWallet || 0;
            const walletType = gameresult.wTp || FishModel.WALLET_TYPE.MAIN;
            const cJPAmount = gameresult.cont.cJPAmt || 0;
            const cont = gameresult.cont;
            const timestamp = cont.tiUtc;
            const refFishId = cont.fKd;
            const fireType = 0;
            const totalBullet = 1;
            const betAmount = cont.bAmt;
            const winAmount = cont.wAmt;

            const betInfo = [];
            const winInfo = [];
            const winFishDetails = [];
            if (serviceId  == '1992' && gameresult.lTp === this.LOG_TYPE.PIRATE_PARTY_SKILL_22.CHARACTER) {
                sessionType = this.LOG_TYPE.PIRATE_PARTY_SKILL_22.CHARACTER;
            }
            const groupedByFish = _.groupBy(cont.dt, 'fKd');
            const fishIds = Object.keys(groupedByFish)
            fishIds.forEach(fishId => {
                const data = groupedByFish[fishId]
                betInfo.push({
                    betId: cont.bId,
                    subTypes: FishResultModel.getSubTypes(gameresult, specialType),
                    type: specialType,
                    unitAmount: cont.bAmt,
                    amount: 0,
                    fishId: fishId,
                    count: 1,
                    fishCount: data.length
                })
                const winDeadFishData = data.filter((item) => (item.status === 'WIN' && item.wAmt > 0))
                const winAliveFishData = data.filter((item) => (item.status === 'LOSE' && item.wAmt > 0))
                if (winDeadFishData.length > 0) {
                    const amount = sumBy(winDeadFishData, 'wAmt')
                    winInfo.push({
                        betId: cont.bId,
                        subTypes: FishResultModel.getSubTypes(gameresult, specialType),
                        type: specialType,
                        fishId: fishId,
                        fishStatus: FishModel.FISH_STATUS.WIN,
                        // win per fish
                        unitAmount: winDeadFishData[0].wAmt,
                        // win by bet
                        amount: amount,
                        totalAmount: amount,
                        totalRewardAmount: 0,
                        // item-rewards
                        // itemRewards: [],
                        // skillRewards: [],
                        count: 1,
                        fishCount: winDeadFishData.length
                    })
                    winFishDetails.push({
                        fishId,
                        winAmount: amount,
                        betId: cont.bId,
                        betAmount: cont.bAmt,
                    })
                }
                if (winAliveFishData.length > 0) {
                    const amount = sumBy(winAliveFishData, 'wAmt')
                    winInfo.push({
                        betId: cont.bId,
                        subTypes: FishResultModel.getSubTypes(gameresult, specialType),
                        type: specialType,
                        fishId: fishId,
                        fishStatus: FishModel.FISH_STATUS.LOSE,
                        // win per fish
                        unitAmount: winAliveFishData[0].wAmt,
                        // win by bet
                        amount: amount,
                        totalAmount: amount,
                        totalRewardAmount: 0,
                        // item-rewards
                        // itemRewards: [],
                        // skillRewards: [],
                        fishCount: winAliveFishData.length
                    })
                    winFishDetails.push({
                        fishId,
                        winAmount: amount,
                        betId: cont.bId,
                        betAmount: cont.bAmt,
                    })
                }
            })

            const winloss = winAmount; // Skill not use money => betAmount = 0;
            let sessionStatus = FishModel.SESSION_STATUS.LOSE;
            if (winloss > 0) sessionStatus = FishModel.SESSION_STATUS.WIN;
            if (winloss == 0) sessionStatus = FishModel.SESSION_STATUS.DRAW;
            if (winloss < 0) sessionStatus = FishModel.SESSION_STATUS.LOSE;

            const metaData = {}
            if (cont && cont.skInf) {
                metaData.skillId = cont.skInf.skId;
                metaData.score = cont.skInf.score;
                metaData.level = cont.skInf.lvl;
            }

            // Game 1985
            if (cont.victory) {
                metaData.victory = cont.victory;
            }
            if (cont.aircraftSkill) {
                metaData.aircraftSkill = cont.aircraftSkill;
            }
            if (gameresult.reqTp === this.LOG_TYPE.POSEIDON_SKILL ) {
                metaData.poseidonEvent = {}
                metaData.poseidonEvent.sessionId = cont.pseId;
            }
            const meta = FishResultModel.getSubTypes(gameresult, specialType)
            const fishResult = new FishModel({
                // general fields
                serviceId,
                sessionId,
                currency             : (gameresult.curIf && gameresult.curIf.cur) || config.DEFAULT_CURRENCY_VND,
                sessionStatus,
                fishStatus: null, // lazer has multi fishes
                sessionType,
                timestamp,
                totalBullet,
                userId,
                refFishId,
                winAmount,
                betAmount,
                winloss,
                gameKind,
                tableType,
                tableId,
                fireType,
                metaData,
                meta,
                cWalletAmount,
                pWalletAmount,
                walletType,
                cJPAmount,

                // v0 fields
                userType: userInfo.userType,
                displayName: userInfo.displayName,
                userBrand: userInfo.userBrand,
                betIdsAggs: [{
                    betId: BetInfo.TYPE.CHARACTER_SKILL,
                    count: 1
                }],
                fishIds: fishIds,
                winFishDetails,
                jpWinAmount: 0,

                // v1 fields
                formatVersion,
                userInfo,
                betInfo,
                winInfo,

                isSkipped: FishResultModel._ignoreFishResult(gameresult)
            })

            return [new FishResultModel({
                rawMsg,
                msg: fishResult,
                transformVersion: '2.0',
            })]
        } catch (error) {
            logger.logErrorObj('Model Validation Error: %s %j', error, error);
            logger.logDebug('FishResultModel.build error: %s - rawMsg: %j', error, rawMsg);
            telegram.sendMessage(config.TELEGRAM_USER_ID, `FishResultModel.build has error: ${error.message} - rawMsg: ${JSON.stringify(rawMsg)}`);
            return []
        }
    }

    static async buildNormalBet(gameresult, rawMsg) {
        try {
            gameresult = gameresult || {};
            gameresult.cont = gameresult.cont || [];

            if (gameresult.cat !== 'fish') {
                return []
            }
            const serviceId = gameresult.iId || '';
            const userId = gameresult.uId;
            const userInfo = await userService.getUserInfo({ userId, userType: gameresult.uTp.toLowerCase(), displayName: gameresult.dn });
            const sessionType = FishModel.FISH_SESSION_TYPE.BULLET;
            const gameKind = gameresult.gKd || UNKNOWN;
            const tableType = FishModel.FISH_TABLE_TYPE_MAPPING[gameresult.gKd] || UNKNOWN;
            const tableId = gameresult.dId;
            const sessionId = gameresult.psId;
            const formatVersion = [gameresult.ver || 0, FishModel.FORMAT_VERSION].join('-');
            const walletType = gameresult.wTp || FishModel.WALLET_TYPE.MAIN;
            return gameresult.conts.map((item) => {
                const timestamp = item.tiUtc;
                const fishId = item.fKd;
                const refFishId = item.fKd;
                const fireType = item.frTy;
                const cWalletAmount = item.cWallet || 0;
                const pWalletAmount = item.pWallet || 0;
                const cJPAmount = item.cJPAmt || 0;
                const roundIndex = item.rIdx;
                const roundType = item.rTyp;
                const roundStartTime = item.srTi;
                const betAmount = item.bAmt;
                const metaData = item.meta || {};
                const meta = {};

                if(gameresult.curIf){
                    metaData.currencyInfo = gameresult.curIf;
                }

                let winAmount = 0;

                const betInfo = [{
                    betId: item.bId,
                    type: BetInfo.TYPE.BULLET,
                    unitAmount: item.bAmt,
                    amount: item.bAmt,
                    fishId,
                    fishCount: 1,
                    roundTime: item.brTi
                }];
                
                let jpWinAmount = 0;
                const winInfo = [];
                const winFishDetails = [];
                if (item.wAmt > 0 || item.status === 'WIN' || !isEmpty(item.items) || !isEmpty(item.eventItem)) {
                    // TODO hot fix, 1992 Kraken (fKd 60): set wAmt (fish win = 0) due to win amount come from itemRewards.
                    if (gameresult.iId === '1992' && item.fKd == 60){
                        item.wAmt = 0;
                    }

                    const itemRewards = !_.isEmpty(item.items) ? item.items.map(transformItemReward) : [];
                    const jackpotRewards = !isEmpty(item.jpInf) ? item.jpInf.map(transformJackpotReward) : [];
                    const eventRewards = [];
                    let eventItem = [];
                    if(!isEmpty(item.eIn)){
                        eventItem = buildEventReward(item.eIn);
                        eventRewards.push(...eventItem);
                    }
                    if(!isEmpty(item.eventItem)){
                        eventItem = buildEventReward(item.eventItem);
                        eventRewards.push(...eventItem);
                    }

                    jpWinAmount = _.sumBy(jackpotRewards, 'winAmount');

                    winInfo.push(new WinInfo({
                        betId: item.bId,
                        type: BetInfo.TYPE.BULLET,
                        fishId: fishId,
                        fishStatus: item.wAmt > 0 ? FishModel.FISH_STATUS.WIN : FishModel.FISH_STATUS.LOSE,
                        // win per fish
                        unitAmount: item.wAmt,
                        // win by bet
                        amount: item.wAmt,
                        // win by bet and item-rewards
                        // totalAmount: item.wAmt,
                        // totalRewardAmount: 0,
                        // item-rewards
                        payout: item.payout,
                        itemRewards,
                        jackpotRewards,
                        eventRewards,
                        // skillRewards: [],
                        fishCount: 1
                    }));
                }

                if (item.wAmt > 0 || item.status === 'WIN' ) {
                    winFishDetails.push({
                        fishId,
                        winAmount: item.wAmt,
                        betId: item.bId,
                        betAmount,
                    });
                }

                const fishStatus = (item.status.toLowerCase() === 'win') ? FishModel.FISH_STATUS.WIN : FishModel.FISH_STATUS.LOSE;

                winAmount = addNumberWithDecimal(winAmount, _.sumBy(winInfo, 'totalAmount') || 0);

                const winloss = winAmount - betAmount;
                
                let sessionStatus = FishModel.SESSION_STATUS.LOSE;
                if (winloss > 0) sessionStatus = FishModel.SESSION_STATUS.WIN;
                if (winloss == 0) sessionStatus = FishModel.SESSION_STATUS.DRAW;
                if (winloss < 0) sessionStatus = FishModel.SESSION_STATUS.LOSE;

                const eventInfo = _.get(item, 'eventItem', {});

                if(!_.isEmpty(eventInfo)) {
                    switch (eventInfo.id) {
                        case EventReward.TYPE.SANTA: // event-santa
                            metaData['santaEvent'] = {
                                // id: eventMidAutumnInfo.id,
                                status: eventInfo.status,
                                fishKind: eventInfo.fishKind,
                                startTime: eventInfo.startTime,
                                endTime: eventInfo.endTime,
                                totalTime: eventInfo.totalTime,
                                wonItemId: eventInfo.wonItemId,
                                currentItems: eventInfo.itemIds,
                                amount: eventInfo.wAmt,
                                betAmt: betAmount
                            };
                            break;

                        case EventReward.TYPE.NEW_YEAR_1999_22: // event new year - lixi
                            metaData['newYearEvent'] = {
                                eventId: eventInfo.type,
                                status: eventInfo.status,
                                fishKind: eventInfo.fishKind,
                                startTime: eventInfo.startTime,
                                endTime: eventInfo.endTime,
                                totalTime: eventInfo.totalTime,
                                amount: eventInfo.wAmt,
                                reward: eventInfo.reward,
                                betAmt: betAmount
                            };
                            if(eventInfo.itemInfo){
                                metaData['newYearEvent'].wonItemId = eventInfo.itemInfo.itemId;
                                metaData['newYearEvent'].winAmountExpected = eventInfo.itemInfo.winAmount;
                                metaData['newYearEvent'].messageCode = eventInfo.itemInfo.messageCode;
                                metaData['newYearEvent'].messageText = eventInfo.itemInfo.messageText;
                            }
                            break;

                        case EventReward.TYPE.XMAS_21: // event-xmas-21-1992
                            metaData['xmas21Event'] = {
                                status: eventInfo.status,
                                fishKind: eventInfo.fishKind,
                                startTime: eventInfo.startTime,
                                endTime: eventInfo.endTime,
                                totalTime: eventInfo.totalTime,
                                wonItemId: eventInfo.wonItemId,
                                wonItemCode: eventInfo.wonItemCode,
                                amount: eventInfo.wAmt,
                                reward: eventInfo.reward,
                                betAmt: betAmount
                            };
                            break;
                        default:
                            break;
                    }
                }

                // Hotfix: check event for bounty 1992
                const eventItem = _.get(item, 'eIn', {});
                if(!_.isEmpty(eventItem)) {
                    //metaData
                    metaData[eventItem.type || 'eIn'] = {...eventItem};
                    // build subType in betInfo
                    betInfo[0].subTypes = { subType1: 'bounty' };
                }

                // Game 1985
                if (item.victory) {
                    metaData.victory = item.victory;
                }
                if (item.aircraftSkill) {
                    metaData.aircraftSkill = item.aircraftSkill;
                }

                // 1996 poseidon
                if (item.poseidonEvent) {
                    metaData.poseidonEvent = item.poseidonEvent;
                }

                let promotion;
                // promotion info
                if (item.promotion && !_.isEmpty(item.promotion )) {
                    promotion = {};
                    promotion.code = item.promotion.promotionCode;
                    promotion.remain = item.promotion.remain;
                    promotion.total = item.promotion.total;
                    metaData.promotion = item.promotion;
                }

                // 1999 new jp logic like normal fish
                // than tien
                if (serviceId === '1999') {
                    if(refFishId == FishModel.SPECIAL_FISH_ID.JP_GOD_OF_MONEY) {
                        meta.subType2 = item.lv;
                    }
                    if(refFishId == FishModel.SPECIAL_FISH_ID.JP_GOD_OF_WEALTH) {
                        meta.subType2 = item.lv;
                    }
                    meta.subType1 = item.mulg || 1;
                }

                const fishResult = new FishModel({
                    // general fields
                    serviceId,
                    sessionId,
                    currency: (gameresult.curIf && gameresult.curIf.cur) || config.DEFAULT_CURRENCY_VND,
                    lang: (gameresult.curIf && gameresult.curIf.lang) || config.DEFAULT_LANGUAGE_VI,
                    sessionStatus,
                    fishStatus,
                    sessionType,
                    timestamp,
                    totalBullet: 1,
                    userId,
                    refFishId,
                    winAmount,
                    betAmount,
                    winloss,
                    gameKind,
                    tableType,
                    tableId,
                    fireType,
                    roundIndex,
                    roundType,
                    roundStartTime,
                    metaData: !_.isEmpty(metaData) ? metaData : undefined,
                    cWalletAmount,
                    pWalletAmount,
                    walletType,
                    cJPAmount,
                    promotion,
                    // v0 fields
                    userType: userInfo.userType,
                    displayName: userInfo.displayName,
                    userBrand: userInfo.userBrand,
                    betIdsAggs: [{
                        betId: item.bId,
                        count: 1
                    }],
                    fishIds: [fishId],
                    winFishDetails,
                    jpWinAmount,

                    // v1 fields
                    formatVersion,
                    userInfo,
                    betInfo,
                    winInfo,
                    meta,

                    isSkipped: FishResultModel._ignoreFishResult(gameresult)
                })

                return new FishResultModel({
                    rawMsg,
                    msg: fishResult,
                    transformVersion: '2.0',
                });
            })
        } catch (error) {
            logger.logErrorObj('Model Validation Error: %s %j', error, error);
            logger.logDebug('FishResultModel.build error: %s - rawMsg: %j', error, rawMsg);
            telegram.sendMessage(config.TELEGRAM_USER_ID, `FishResultModel.build has error: ${error.message} - rawMsg: ${JSON.stringify(rawMsg)}`);
            return []
        }
    }

    static async buildEndSessionSpecialBet(specialType, gameresult, rawMsg) {
        try {
            gameresult = gameresult || {};
            gameresult.cont = gameresult.cont || {};

            if (gameresult.cat !== 'fish') {
                return [];
            }
            const serviceId = gameresult.iId || '';
            const userId = gameresult.uId;
            const userInfo = await userService.getUserInfo({ userId, userType: gameresult.uTp.toLowerCase(), displayName: gameresult.dn });
            const tableId = gameresult.dId;
            const gameKind = gameresult.gKd || UNKNOWN;
            const tableType = FishModel.FISH_TABLE_TYPE_MAPPING[gameresult.gKd] || UNKNOWN;
            const sessionId = gameresult.psId;
            const sessionType = specialType;
            const fireType = 0;
            const formatVersion = [gameresult.ver || 0, FishModel.FORMAT_VERSION].join('-');
            const cWalletAmount = gameresult.cont.cWallet || 0;
            const pWalletAmount = gameresult.cont.pWallet || 0;
            const walletType = gameresult.wTp || FishModel.WALLET_TYPE.MAIN;
            const cJPAmount = _.get(gameresult, 'cont.jpInf.0.jpAmt', 0);

            const cont = gameresult.cont;
            const timestamp = cont.tiUtc;
            const refFishId = FishResultModel.getRefFishId(specialType);
            const fishId = _.get(cont,'fKd');
            const fishIds = fishId ? [fishId] : [];
            const betAmount = 0; // cont.bAmt
            let winAmount = 0;

            // tranform item-summaries
            const itemRewardSummaries = [];
            if (cont.mulg) {
                itemRewardSummaries.push({
                    id: ItemReward.TYPE.MULTIPLE,
                    value: cont.mulg
                })
            }
            if (cont.time) {
                itemRewardSummaries.push({
                    id: ItemReward.TYPE.TIME,
                    value: cont.time
                })
            }

            // const betInfo = [];
            const itemRewards = !_.isEmpty(cont.items) ? cont.items.map(transformItemReward) : [];
            const jackpotRewards = !_.isEmpty(cont.jpInf) ? cont.jpInf.map(transformJackpotReward): [];
            const jpWinAmount = _.sumBy(jackpotRewards, 'winAmount');

            let fishCount = 1, count = 1;
            const { DRAGON, BORIS} = BetInfo.TYPE; 
            if ([DRAGON, BORIS].includes(specialType) && jpWinAmount === 0) {
              fishCount = 0;
              count = 0;
            }

            const winInfo = [new WinInfo({
                betId: cont.bId || 0,
                type: specialType,
                fishId: cont.fKd,
                fishStatus: cont.status,
                unitAmount: cont.wAmt,
                amount: cont.wAmt,
                // totalAmount: cont.wAmt,
                // totalRewardAmount: 0,
                // item-rewards
                itemRewards,
                itemRewardSummaries, // [ItemRewardSummary]
                jackpotRewards, 
                fishCount,
                count,
                // walletAmount : cont.walletAmt || 0
            })];
            const metaData = cont.meta || {};
            if (gameresult.reqTp === this.LOG_TYPE.POSEIDON_SKILL ) {
                metaData.poseidonEvent = {}
                metaData.poseidonEvent.sessionId = cont.pseId
                metaData.poseidonEvent.chestId = gameresult.cont.chestId;
                metaData.poseidonEvent.eventId = gameresult.cont.eventId;
            }
            if(gameresult.curIf){
                metaData.currencyInfo = gameresult.curIf;
            }
            
            winAmount = addNumberWithDecimal(winAmount, _.sumBy(winInfo, 'totalAmount') || 0);
            const winloss = winAmount;
            let sessionStatus = FishModel.SESSION_STATUS.LOSE;
            if (winloss > 0) sessionStatus = FishModel.SESSION_STATUS.WIN;
            if (winloss == 0) sessionStatus = FishModel.SESSION_STATUS.DRAW;
            if (winloss < 0) sessionStatus = FishModel.SESSION_STATUS.LOSE;

            const fishResult = new FishModel({
                // general fields
                serviceId,
                sessionId,
                currency: (gameresult.curIf && gameresult.curIf.cur) || config.DEFAULT_CURRENCY_VND,
                lang:transformsLanguageString((gameresult.curIf && gameresult.curIf.lang) || config.DEFAULT_LANGUAGE_VI),
                sessionStatus,
                fishStatus: null,
                sessionType,
                timestamp,
                userId,
                refFishId,
                winAmount,
                betAmount,
                winloss,
                tableType,
                tableId,
                gameKind,
                fireType,
                metaData,
                cWalletAmount,
                pWalletAmount,
                walletType,
                cJPAmount,

                // v0 fields
                userType: userInfo.userType,
                displayName: userInfo.displayName,
                userBrand: userInfo.userBrand,
                betIdsAggs: [],
                fishIds: fishIds,
                // winFishDetails,
                jpWinAmount,

                // v1 fields
                formatVersion,
                userInfo,
                winInfo,

                isSkipped: FishResultModel._ignoreFishResult(gameresult)
            })

            return [new FishResultModel({
                rawMsg,
                msg: fishResult,
                transformVersion: '2.0',
            })]
        } catch (err) {
            logger.logErrorObj('Model Validation Error: %s %j', err, err);
            logger.logDebug('FishResultModel.build error: %s - rawMsg: %j', err, rawMsg);
            telegram.sendMessage(config.TELEGRAM_USER_ID, `FishResultModel.build has error: ${err.message} - rawMsg: ${JSON.stringify(rawMsg)}`);
            return [];
        }
    }

    /* 
        TODO: will remove at the end of event
    */
   static async buildMoonCakeWinTopUserBet(specialType, gameresult, rawMsg) {
    try {
        gameresult = gameresult || {};
        gameresult.cont = gameresult.cont || {};

        if (gameresult.cat !== 'fish' || _.isEmpty(gameresult.cont.listUser)) {
            return [];
        }
        const serviceId = gameresult.iId || '';       
        const tableId = gameresult.dId || '';
        const gameKind = gameresult.gKd || UNKNOWN;
        const tableType = FishModel.FISH_TABLE_TYPE_MAPPING[gameresult.gKd] || UNKNOWN;
        const sessionId = gameresult.psId;
        const sessionType = specialType;
        const fireType = 0;
        const formatVersion = [gameresult.ver || 0, FishModel.FORMAT_VERSION].join('-');

        const cont = gameresult.cont;
        const listUser = gameresult.cont.listUser;
        const timestamp = cont.tiUtc;
        const betAmount = 0; // cont.bAmt

        const data = [];
        for (const userDetail of listUser) {
            const userId = userDetail.userID;
            const userInfo = await userService.getUserInfo({ userId, userType: gameresult.uTp.toLowerCase(), displayName: userDetail.nickname });
            const metaData = {};
            let winAmount = userDetail.coin || 0;

            //save top user rank 1-5 to metaData 
            if (_.inRange(userDetail.rank,1,6)) {
              metaData.moonCakeTopUser = {
                rank   : userDetail.rank,
                winAmt : userDetail.coin,
                point  : userDetail.point
              }
            }

            if (winAmount < 0) {
                break;
            }

            const winInfo = [new WinInfo({
                type: specialType,
                // fishId: cont.fKd,
                // fishStatus: cont.status,
                // totalAmount: cont.wAmt,
                // totalRewardAmount: 0,
                // item-rewards
                fishCount: 0,
                amount: winAmount
                // walletAmount : cont.walletAmt || 0
            })];

            const winloss = winAmount;
            const fishResult = new FishModel({
                // general fields
                serviceId,
                sessionId,
                currency: (gameresult.curIf && gameresult.curIf.cur) || config.DEFAULT_CURRENCY_VND,
                lang: (gameresult.curIf && gameresult.curIf.lang) || config.DEFAULT_LANGUAGE_VI,
                sessionType,
                fishStatus: null,
                timestamp,
                userId,
                metaData,
                // refFishId,
                winAmount,
                betAmount,
                winloss,
                tableType,
                tableId,
                gameKind,
                fireType,
    
                // v0 fields
                userType: userInfo.userType,
                displayName: userInfo.displayName,
                userBrand: userInfo.userBrand,
                betIdsAggs: [],
                fishIds: [],
                // winFishDetails,
                // jpWinAmount,
    
                // v1 fields
                formatVersion,
                userInfo,
                winInfo,
    
                isSkipped: FishResultModel._ignoreFishResult(gameresult)
            })
    
            data.push(new FishResultModel({
                rawMsg,
                msg: fishResult,
                transformVersion: '2.0',
            }))
        }


        return data;

        } catch (err) {
            logger.logErrorObj('Model Validation Error: %s %j', err, err);
            logger.logDebug('FishResultModel.build error: %s - rawMsg: %j', err, rawMsg);
            telegram.sendMessage(config.TELEGRAM_USER_ID, `FishResultModel.build has error: ${err.message} - rawMsg: ${JSON.stringify(rawMsg)}`);
            return [];
        }
    }

    /* 
        TODO: will remove at the end of event
    */
   static async buildXmas21Exchange(specialType, gameresult, rawMsg) {
    try {
        gameresult = gameresult || {};
        gameresult.cont = gameresult.cont || {};

        if (gameresult.cat !== 'fish' || _.isEmpty(gameresult.cont.listExchange)) {
            return [];
        }
        const serviceId = gameresult.iId || '';       
        const sessionType = specialType;
        const fireType = 0;
        const formatVersion = [gameresult.ver || 0, FishModel.FORMAT_VERSION].join('-');

        const cont = gameresult.cont;
        const listExchange = cont.listExchange || [];
        const timestamp = gameresult.tiUtc;
        const betAmount = 0; // cont.bAmt
        const userId = gameresult.uId;
        const userInfo = await userService.getUserInfo({ userId, userType: gameresult.uTp.toLowerCase(), displayName: gameresult.dn });


        const data = [];
        for (const exchangeDetail of listExchange) {
            const metaData = {};
            let winAmount = exchangeDetail.wAmt || 0;

            metaData.xmas21Exhchange = {
                combinationId : exchangeDetail.rank,
                ItemIds: exchangeDetail.listItem || [],
                winAmt : exchangeDetail.winAmt,
                point  : exchangeDetail.point
            }
  

            if (winAmount < 0) {
                break;
            }

            const winInfo = [new WinInfo({
                type: specialType,
                fishCount: 0,
                amount: winAmount
            })];

            const winloss = winAmount;
            const fishResult = new FishModel({
                // general fields
                serviceId,
                sessionType,
                currency: (gameresult.curIf && gameresult.curIf.cur) || config.DEFAULT_CURRENCY_VND,
                lang: (gameresult.curIf && gameresult.curIf.lang) || config.DEFAULT_LANGUAGE_VI,
                fishStatus: null,
                timestamp,
                userId,
                metaData,
                // refFishId,
                winAmount,
                betAmount,
                winloss,
                fireType,
    
                // v0 fields
                userType: userInfo.userType,
                displayName: userInfo.displayName,
                userBrand: userInfo.userBrand,
                betIdsAggs: [],
                fishIds: [],
                // winFishDetails,
                // jpWinAmount,
    
                // v1 fields
                formatVersion,
                userInfo,
                winInfo,
    
                isSkipped: FishResultModel._ignoreFishResult(gameresult)
            })
    
            data.push(new FishResultModel({
                rawMsg,
                msg: fishResult,
                transformVersion: '2.0',
            }))
        }


        return data;

        } catch (err) {
            logger.logErrorObj('Model Validation Error: %s %j', err, err);
            logger.logDebug('FishResultModel.build error: %s - rawMsg: %j', err, rawMsg);
            telegram.sendMessage(config.TELEGRAM_USER_ID, `FishResultModel.build has error: ${err.message} - rawMsg: ${JSON.stringify(rawMsg)}`);
            return [];
        }
    }

   
    
    static getRefFishId(specialType) {
        switch (specialType) {
            case BetInfo.TYPE.FIRE_STORM:
                return FishModel.SPECIAL_FISH_ID.FIRE_STORM;
            default:
                return FishModel.SPECIAL_FISH_ID[specialType.toUpperCase()]
        }
    }

    static getSubTypes(gameresult, specialType) {
        const cont = gameresult.cont;
        switch (specialType) {
            case this.LOG_TYPE.PIRATE_PARTY_SKILL_22.CHARACTER:
            case BetInfo.TYPE.SKILL:
                    return {
                    subType1: cont.skId,
                    subType2: cont.skNa,
                    subType3: cont.lvlUse,
                };
            case BetInfo.TYPE.POISON:
                return {
                    subType1: 'poison-level', // poison bet level
                    subType2: cont.fon,
                };
            default:
                return;
        }
    }

    static _ignoreFishResult(gameresult) {
        const userType = gameresult.uTp ? gameresult.uTp.toLowerCase() : '';
        return userType === 'bot';
    }
}

function transformItemReward(data) {
    return {
        id: data.id || UNKNOWN,
        refItem : data.refItem || UNKNOWN,
        type :data.type || UNKNOWN, // 1 2 3 4 5 6 7
        unitAmount: data.unitAmount || 0,
        amount: data.amount || 0,
        count: data.count || 0,
        pwrAmount : data.pwrAmount || 0,
        unitPoint: data.unitPoint,
        totalPoint: data.totalPoint
    };
}

function transformJackpotReward(data) {
    return {
        id: data.jpId,
        bulletMultiple : data.bmul || 0,
        type :data.type || UNKNOWN, // 1 2 3 4 5 6 7
        winAmount: data.wAmt || data.jpAmt || 0, 
        amount: data.jpAmt || 0,
        winTime: data.wti || 0
    }
}

function getLastTimeStamp( conts) {
    const listTime = conts.map((cont) => cont.tiUtc);
    const lastTimestamp = Math.max(...listTime);
    return lastTimestamp || cont.tiUtc;
}

function getTypeNewYearEvent(itemInfo){
    if(isEmpty(itemInfo)){
        return FishResultModel.NEW_YEAR_1999_22_REWARD.DIRECT_COIN;
    }
    if(itemInfo.messageCode > 0 && itemInfo.winAmount === 0){
        return FishResultModel.NEW_YEAR_1999_22_REWARD.WISHES;
    }
    return FishResultModel.NEW_YEAR_1999_22_REWARD.LUCKY_MONEY;
}

function buildEventReward(event) {
    if(isEmpty(event)) return [];
    const eventObj = _.cloneDeep(event);
    if(eventObj.id === EventReward.TYPE.NEW_YEAR_1999_22){
        eventObj.type = getTypeNewYearEvent(eventObj.itemInfo);
    }
    return [new EventReward(eventObj)]
}

module.exports = FishResultModel