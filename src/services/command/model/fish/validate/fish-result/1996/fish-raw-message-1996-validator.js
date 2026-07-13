const TITLE_ERROR = 'message1996Validator: ';
const SINGER_MERMAID_MINI_BOSS_ID = '55';
const FISH_1_SINGER_MERMAID_MINI_BOSS_ID = '35';
const FISH_2_SINGER_MERMAID_MINI_BOSS_ID = '36';
const FISH_3_SINGER_MERMAID_MINI_BOSS_ID = '37';
const FISH_4_SINGER_MERMAID_MINI_BOSS_ID = '38';

let FISH_IDS_VERSION_1 = ['34', '35', '36', '43', '46', '49', '50', '51', 'lazer', 'boom', 'body', 'drill', 'left-leg', 'right-leg'];
// fish version 1
for (let i =1; i<= 30; i++) {
    FISH_IDS_VERSION_1.push(i.toString());
};
const ITEM_STATUS = ['WIN', 'LOSE'];

// new fish version 2 and big event
const NEW_FISH_ID_VERSION_2 = [
    FISH_1_SINGER_MERMAID_MINI_BOSS_ID, FISH_2_SINGER_MERMAID_MINI_BOSS_ID,
    FISH_3_SINGER_MERMAID_MINI_BOSS_ID, FISH_4_SINGER_MERMAID_MINI_BOSS_ID,
    SINGER_MERMAID_MINI_BOSS_ID, '65'
];
const FISH_IDS_CURRENT = [...FISH_IDS_VERSION_1, ...NEW_FISH_ID_VERSION_2];

const FISH_SESSION_TYPE = {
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
    MINI_BOSS_FIRE_STORM_1996: 'SingerMermaid',
    MINI_BOSS_FIRE_STORM_END_SESSION_1996: 'SingerMermaidEndSession',
    MINI_BOSS_FIRE_STORM_OTHER_PLAYER_1996: 'SingerMermaidByNormal',
};
class message1996RawMessageValidator {
    static validate(message) {
        this.checkExitField(message);
        if ([FISH_SESSION_TYPE.FIRE_STORM, FISH_SESSION_TYPE.FIRE_STORM_END_SESSION].includes(message.lTp)) {
            this.checkLogicFireStorm(message);
        };
        if ([FISH_SESSION_TYPE.MINI_BOSS_FIRE_STORM_1996, FISH_SESSION_TYPE.MINI_BOSS_FIRE_STORM_END_SESSION_1996].includes(message.lTp)) {
            this.checkLogicSingerMermaidMiniBoss(message);
        };

        return true;
    }
    static checkExitField(message) {
        (message.conts || []).forEach((cont)=> {
            /**
             * Kiểm tra refishId
             * Chỉ chấp nhận những id cá và event đã, đang có
            */
            if (cont.fKd && !FISH_IDS_CURRENT.includes(cont.fKd.toString())) {
                throw new Error(`${TITLE_ERROR} new refFishId in log: \n ${JSON.stringify(message)}`);
            }
        })
        if (message.cont) {
            if (message.cont.fKd && !FISH_IDS_CURRENT.includes(message.cont.fKd.toString())) {
                throw new Error(`${TITLE_ERROR} new refFishId in log: \n ${JSON.stringify(message)}`);
            }
        }
    }
    static checkIsNumberArray(array) {
        return array.every(item => typeof item === 'number');
    }
    static checkWinBetByFireStormItem(isNumberValue, message) {
        if(!isNumberValue) {
            throw new Error(`${TITLE_ERROR} FireStormItem [value not number] in log: \n ${JSON.stringify(message)}`);
        }
    }
    static checkStatusByFireStormItem(ITEM_STATUS, item, message) {
        if (!ITEM_STATUS.includes(item.status)) {
            throw new Error(`${TITLE_ERROR} FireStormItem [item.status not in ${ITEM_STATUS}] in log: \n ${JSON.stringify(message)}`);
        }
        if (item.wAmt == 0 && item.status === 'WIN') {
            throw new Error(`${TITLE_ERROR} FireStormItem [item.winAmt = 0 cant mapping status WIN] in log: \n ${JSON.stringify(message)}`);
        }
    }
    static checkLogicFireStormBullet(message) {
        (message.conts|| []).forEach(item=>{
            const isNumberValue = this.checkIsNumberArray([item.wAmt, item.bAmt]);
            this.checkWinBetByFireStormItem(isNumberValue, message);
            this.checkStatusByFireStormItem(ITEM_STATUS, item, message);
        });
    }
    static checkLogicFireStorm(message) {
        if (message.lTp === FISH_SESSION_TYPE.FIRE_STORM) {
            this.checkLogicFireStormBullet(message);
        } 
    }

    static checkLogicSingerMermaidMiniBossByBullet(message) {
        (message.conts|| []).forEach(item=> {
            const isNumberValue = this.checkIsNumberArray([item.wAmt, item.bAmt]);
            if(!isNumberValue) {
                throw new Error(`${TITLE_ERROR} SingerMermaidItem [item.wAmt or bAmt not number] in log: \n ${JSON.stringify(message)}`);
            }
            if (!ITEM_STATUS.includes(item.status)) {
                throw new Error(`${TITLE_ERROR} SingerMermaidItem [item.status not in ${ITEM_STATUS}] in log: \n ${JSON.stringify(message)}`);
            }
        });
    }
    static checkLogicSingerMermaidMiniBossEndSession(message) { 
        const  redundantBullet = message.cont && message.cont.redundantBullet
        if (!redundantBullet){
            throw new Error(`${TITLE_ERROR} SingerMermaidItem [item.status not in ${ITEM_STATUS}] in log: \n ${JSON.stringify(message)}`);
        }
        const isNumberValue = this.checkIsNumberArray([item.wAmt, item.unitAmt, item.count]);
        if (!isNumberValue) {
            throw new Error(`${TITLE_ERROR} SingerMermaidItem [item.wAmt or unitAmt or count not number] in log: \n ${JSON.stringify(message)}`);
        }
    }

    static checkLogicSingerMermaidMiniBoss(message) {
        switch (message.lTp) {
            case FISH_SESSION_TYPE.MINI_BOSS_FIRE_STORM_1996:
                this.checkLogicSingerMermaidMiniBossByBullet(message);
                break;
            case FISH_SESSION_TYPE.MINI_BOSS_FIRE_STORM_END_SESSION_1996:
                this.checkLogicSingerMermaidMiniBossEndSession(message);
                break;
        }
       
    }
}
module.exports = message1996RawMessageValidator;
