require('dotenv').config({path: `${__dirname}/../.env`});
const axios = require('axios').default;
const config = require('./config');

async function initEs(templateName, indexTemplatePattern, searchAlias, mappings = {}, refreshInterval = "1s") {
    templateName = config.ES_PREFIX + templateName;
    indexTemplatePattern = config.ES_PREFIX + indexTemplatePattern;
    searchAlias = config.ES_PREFIX + searchAlias;
    try {
        let createTemplateResponse = await axios({
            url : `${config.ES_HOST}/_template/${templateName}?include_type_name=true`,
            method : 'put',
            data : {
                "index_patterns": indexTemplatePattern,
                "settings": {
                  "number_of_shards":   5,
                  "number_of_replicas": 0,
                  "refresh_interval" : refreshInterval
                },
                "aliases": {
                    [searchAlias]: {}
                },
                "mappings" : mappings
            }
        })

        console.log(createTemplateResponse.data);
        if (!createTemplateResponse.data.acknowledged) {
            console.log(`Create template ${templateName} fail. Stop.`);
            return;
        }

    } catch (err) {
        console.error(err);
        console.error(JSON.stringify(err.response.data));
    }
}

/**
 * Init wallet
 */

const walletMappings = {"log":{"properties":{"isSkipped":{"type":"boolean"},"winloss":{"type":"double"},"action":{"type":"keyword"},"action_option":{"type":"keyword"},"amount":{"type":"double"},"current_result":{"enabled":false},"game_gain":{"type":"double"},"game_reserve":{"type":"double"},"game_round_id":{"type":"keyword"},"game_stake":{"type":"double"},"game_ticket_status":{"type":"keyword"},"game_your_bet":{"enabled":false},"game_detail":{"enabled":false},"is_add_on_game":{"type":"boolean"},"net_turnover":{"type":"double"},"ref_id":{"type":"keyword"},"response":{"enabled":false},"responseStatus":{"type":"keyword"},"service_category":{"type":"keyword"},"service_id":{"type":"keyword"},"session_timestamp":{"type":"long"},"timestamp":{"type":"date"},"tax":{"type":"double"},"ticket_id":{"type":"keyword"},"transaction_id":{"type":"keyword"},"user_brand":{"type":"keyword"},"user_id":{"type":"keyword"},"user_type":{"type":"keyword"}}}};
initEs('wallet-ticket-template', 'wallet-ticket-*', 'wallet-ticket', walletMappings, '60s');
initEs('wallet-fail-ticket-template', 'wallet-fail*', 'wallet-fail-alias', walletMappings, '60s');

const fishMappings = {"log":{"properties":{"jpWinIds":{"type":"keyword"},"displayName":{"type":"object","enabled":false},"winloss":{"type":"double"},"metaData":{"type":"object","enabled":false},"tableType":{"type":"keyword"},"jpWinAmount":{"type":"double"},"miniBossInfo":{"properties":{"isKillMiniBoss":{"type":"boolean"},"itemId":{"type":"long"},"itemName":{"type":"keyword"},"bonusFishes":{"type":"object","enabled":false},"bonusItems":{"type":"nested","properties":{"goldReward":{"type":"long"},"multiple":{"type":"long"},"name":{"type":"keyword"},"id":{"type":"long"}}},"itemMultiple":{"type":"long"}}},"isSkipped":{"type":"boolean"},"isFinishedDragon":{"type":"boolean"},"totalBullet":{"type":"long"},"winFishIds":{"type":"long"},"isAuto":{"type":"boolean"},"sessionType":{"type":"keyword"},"serviceId":{"type":"keyword"},"timestamp":{"type":"date"},"userBrand":{"type":"keyword"},"winAmount":{"type":"double"},"betIdsCount":{"properties":{"10":{"type":"long"},"20":{"type":"long"},"30":{"type":"long"},"50":{"type":"long"},"60":{"type":"long"},"70":{"type":"long"},"90":{"type":"long"},"110":{"type":"long"},"120":{"type":"long"},"130":{"type":"long"}}},"betIdsAggs":{"type":"nested","properties":{"betId":{"type":"keyword"},"count":{"type":"long"}}},"betIds":{"type":"keyword"},"sessionStatus":{"type":"keyword"},"fishStatus":{"type":"keyword"},"dragonRound":{"type":"keyword"},"sessionId":{"type":"keyword"},"fishIds":{"type":"long"},"refFishId":{"type":"long"},"userId":{"type":"keyword"},"betAmount":{"type":"double"},"tableId":{"type":"keyword"},"userType":{"type":"keyword"},"ticketId":{"type":"keyword"},"eventSanta":{"properties":{"goldReward":{"type":"double"},"itemId":{"type":"keyword"},"itemIds":{"type":"nested","properties":{"itemId":{"type":"keyword"},"count":{"type":"long"}}},"listCurrentItem":{"type":"keyword"}}},"totalDragonBall":{"type":"double"}}}};
initEs('fish-result-template', 'fish-result-*', 'fish-result', fishMappings, '90s');

const rngMappings = {"log":{"properties":{"serviceId":{"type":"keyword"},"sessionId":{"type":"keyword"},"sessionRefId":{"type":"keyword"},"totalWinAmount":{"type":"double"},"betInfo":{"properties":{"betStartTime":{"type":"date"},"betEndTime":{"type":"date"},"betGates":{"type":"nested"}}},"sessionResult":{"enabled":false},"metadata":{"enabled":false},"meta":{"properties":{"3993":{"properties":{"status":{"type":"keyword"},"ticketId":{"type":"keyword"},"betLevelAmount":{"type":"double"},"jackpotSessionId":{"type":"keyword"}}}}},"gameNum":{"type":"keyword"},"tableId":{"type":"keyword"},"serviceCategory":{"type":"keyword"},"sessionEndTime":{"type":"date"},"sessionStartTime":{"type":"date"},"sessionStatus":{"type":"keyword"},"totalBetAmount":{"type":"double"},"totalJpWinAmount":{"type":"double"},"totalNormalWinAmount":{"type":"double"},"totalWinloss":{"type":"double"},"userBrand":{"type":"keyword"},"userId":{"type":"keyword"},"userType":{"type":"keyword"}}}};
initEs('rng-result-template', 'rng-result-*', 'rng-result', rngMappings, '15s');

const slotMappings = {"log":{"properties":{"timestamp":{"type":"date"},"serviceId":{"type":"keyword"},"sessionId":{"type":"keyword"},"sessionStatus":{"type":"keyword"},"totalBetAmount":{"type":"double"},"totalJpWinAmount":{"type":"double"},"totalNormalWinAmount":{"type":"double"},"totalWinAmount":{"type":"double"},"totalWinloss":{"type":"double"},"userBrand":{"type":"keyword"},"userId":{"type":"keyword"},"userType":{"type":"keyword"},"betId":{"type":"keyword"},"totalBonusWinAmount":{"type":"double"},"totalFreeWinAmount":{"type":"double"},"totalJpWinIds":{"type":"keyword"},"bettingLines":{"enabled":false},"betDenom":{"type":"integer"},"freeGameTotal":{"type":"integer"},"bonusGameTotal":{"type":"integer"},"promotion":{"properties":{"total":{"type":"long"},"code":{"type":"keyword"},"remain":{"type":"long"},"betId":{"type":"keyword"}}},"psRefId":{"type":"keyword"},"level":{"type":"long"},"gambleInfo":{"properties":{"level":{"type":"long"},"totalBetAmount":{"type":"double"},"totalWinAmount":{"type":"double"},"status":{"type":"keyword"}}}}}};
initEs('slot-result-template', 'slot-result-*', 'slot-result', slotMappings, '90s');

const slotDetailMappings = {"log":{"properties":{"commandId":{"type":"keyword"},"matrixFormat":{"enabled":false},"matrixName":{"enabled":false},"matrixResult":{"enabled":false},"mode":{"type":"keyword"},"remainingBonusSpins":{"type":"integer"},"remainingBonusPlays":{"type":"integer"},"remainingFreeSpins":{"type":"integer"},"serviceId":{"type":"keyword"},"sessionId":{"type":"keyword"},"timestamp":{"type":"date"},"totalWinAmount":{"enabled":false},"winAmount":{"enabled":false},"totalNormalWinAmount":{"enabled":false},"totalFreeWinAmount":{"enabled":false},"totalBonusWinAmount":{"enabled":false},"bettingLines":{"enabled":false},"betDenom":{"enabled":false},"multiplier":{"enabled":false},"latestWinJackpotInfo":{"enabled":false},"paylines":{"enabled":false},"selectedOption":{"enabled":false}}}};
initEs('slot-detail-result-template', 'slot-detail-result-*', 'slot-detail-result', slotDetailMappings, '90s');

const cardDetailMappings = {"log":{"properties":{"timestamp":{"type":"date"},"serviceId":{"type":"keyword"},"sessionId":{"type":"keyword"},"sessionStatus":{"type":"keyword"},"userBrand":{"type":"keyword"},"userId":{"type":"keyword"},"userType":{"type":"keyword"},"tableId":{"type":"keyword"},"gameNum":{"type":"keyword"},"serviceCategory":{"type":"keyword"},"totalBet":{"type":"double"},"totalWin":{"type":"double"},"winloss":{"type":"double"},"startTime":{"type":"date"},"endTime":{"type":"date"},"result":{"enabled":false},"betInfo":{"enabled":false},"tax":{"type":"double"},"isSkipped":{"enabled":false},"isHost":{"type":"boolean"}}}};
initEs('card-result-template', 'card-result-*', 'card-result', cardDetailMappings, '60s');

const rngSessionMappings = {"log":{"properties":{"aggregations":{"enabled":false},"gateStatusResult":{"type":"nested","properties":{"gateId":{"type":"long"},"status":{"type":"keyword"}}},"endTime":{"type":"date"},"exServiceId":{"type":"keyword"},"gameNum":{"type":"keyword"},"gameResult":{"enabled":false},"serviceId":{"type":"keyword"},"sessionId":{"type":"keyword"},"startTime":{"type":"date"},"users":{"enabled":false}}}};
initEs('rng-session-result-template', 'rng-session-result-*', 'rng-session-result', rngSessionMappings, '60s');

const battleMappings = {"log":{"properties":{"serviceId":{"type":"keyword"},"sessionId":{"type":"keyword"},"totalWinAmount":{"type":"double"},"betInfo":{"properties":{"betStartTime":{"type":"date"},"betEndTime":{"type":"date"},"betGates":{"type":"nested"}}},"actDetails":{"enabled":false},"fighterIds":{"type":"long"},"sessionResult":{"enabled":false},"gameNum":{"type":"keyword"},"tableId":{"type":"keyword"},"serviceCategory":{"type":"keyword"},"sessionEndTime":{"type":"date"},"sessionStartTime":{"type":"date"},"sessionStatus":{"type":"keyword"},"totalBetAmount":{"type":"double"},"totalJpWinAmount":{"type":"double"},"totalNormalWinAmount":{"type":"double"},"totalWinloss":{"type":"double"},"userBrand":{"type":"keyword"},"userId":{"type":"keyword"},"userType":{"type":"keyword"}}}};
initEs('battle-result-template', 'battle-result-*', 'battle-result', battleMappings, '15s');

const battleSessionMappings = {"log":{"properties":{"sessionResult":{"properties":{"fBId":{"type":"long"},"fAId":{"type":"long"},"fIdWin":{"type":"long"}}},"totalMoneyWin":{"type":"long"},"totalMoneyBet":{"type":"long"},"startTime":{"type":"long"},"endTime":{"type":"long"},"exServiceId":{"type":"keyword"},"history":{"properties":{"gameNum":{"type":"keyword"},"matchDuration":{"type":"long"},"fighterIds":{"type":"long"},"matchStartAt":{"type":"long"},"acts":{"enabled":false},"fighterIdWin":{"type":"long"},"findKey":{"type":"keyword"}}},"sessionId":{"type":"keyword"},"serviceId":{"type":"keyword"},"gameResult":{"properties":{"hp1":{"type":"long"},"f1":{"type":"long"},"hp2":{"type":"long"},"f2":{"type":"long"}}}}}};
initEs('battle-session-result-template', 'battle-session-result-*', 'battle-session-result', battleSessionMappings, '15s');

const slotTopWinnerMappings = {"log":{"properties":{"count":{"type":"long"},"countLose":{"type":"long"},"totalBetLose":{"type":"double"},"totalWinLose":{"type":"double"},"userId":{"type":"keyword"},"totalWin":{"type":"double"},"dt":{"type":"date"},"countDeficit":{"type":"long"},"totalBetDeficit":{"type":"double"},"totalWinDeficit":{"type":"double"},"totalWinLoss":{"type":"double"},"betId":{"type":"keyword"},"countDraw":{"type":"long"},"totalBetDraw":{"type":"double"},"totalWinDraw":{"type":"double"},"totalBet":{"type":"double"},"userType":{"type":"keyword"},"serviceId":{"type":"keyword"},"countWin":{"type":"long"},"totalBetWin":{"type":"double"},"totalWinWin":{"type":"double"}}}};
initEs('slot-top-winner-template', 'slot-top-winner-*', 'slot-top-winner', slotTopWinnerMappings, '60s');

const rngTopWinnerMappings = {"log":{"properties":{"dt":{"type":"date"},"gateId":{"type":"keyword"},"totalWinLoss":{"type":"double"},"count":{"type":"long"},"totalBet":{"type":"double"},"userType":{"type":"keyword"},"serviceId":{"type":"keyword"},"userId":{"type":"keyword"},"countWin":{"type":"long"},"totalWin":{"type":"double"}}}};
initEs('rng-top-winner-template', 'rng-top-winner-*', 'rng-top-winner', rngTopWinnerMappings, '60s');

const fishTopWinnerMappings = {"log":{"properties":{"dt":{"type":"date"},"totalWinLoss":{"type":"double"},"betId":{"type":"keyword"},"count":{"type":"long"},"fishId":{"type":"keyword"},"totalBet":{"type":"double"},"userType":{"type":"keyword"},"serviceId":{"type":"keyword"},"userId":{"type":"keyword"},"countWin":{"type":"long"},"roomType":{"type":"keyword"},"totalWin":{"type":"double"}}}};
initEs('fish-top-winner-template', 'fish-top-winner-*', 'fish-top-winner', fishTopWinnerMappings, '60s');

const cardTopWinnerMappings = {"log":{"properties":{"dt":{"type":"date"},"gateId":{"type":"keyword"},"totalWinLoss":{"type":"double"},"count":{"type":"long"},"totalBet":{"type":"double"},"userType":{"type":"keyword"},"serviceId":{"type":"keyword"},"userId":{"type":"keyword"},"countWin":{"type":"long"},"totalWin":{"type":"double"}}}};
initEs('card-top-winner-template', 'card-top-winner-*', 'card-top-winner', cardTopWinnerMappings, '60s');

const zombieTopWinnerMappings = {"log":{"properties":{"dt":{"type":"date"},"totalWinLoss":{"type":"double"},"betId":{"type":"keyword"},"count":{"type":"long"},"zombieKind":{"type":"keyword"},"totalBet":{"type":"double"},"userType":{"type":"keyword"},"serviceId":{"type":"keyword"},"userId":{"type":"keyword"},"countWin":{"type":"long"},"roomKind":{"type":"keyword"},"totalWin":{"type":"double"}}}};
initEs('zombie-top-winner-template', 'zombie-top-winner-*', 'zombie-top-winner', zombieTopWinnerMappings, '60s');

const slotRTPMappings = {"log":{"properties":{"totalJackpotMinorCount":{"type":"long"},"totalFreeGameCount":{"type":"long"},"totalJacpotWinAmount":{"type":"double"},"totalNormalWinAmount":{"type":"double"},"totalBonusWinTotal":{"type":"long"},"totalJacpotWinCount":{"type":"long"},"dt":{"type":"date"},"totalBonusWinCount":{"type":"long"},"totalFreeGameWinTotal":{"type":"long"},"totalJackpotGrandCount":{"type":"long"},"totalJackpotMinorAmount":{"type":"double"},"betId":{"type":"keyword"},"totalJackpotMiniAmount":{"type":"double"},"totalNormalCount":{"type":"long"},"serviceId":{"type":"keyword"},"totalBonusWinAmount":{"type":"double"},"totalNormalWinCount":{"type":"long"},"totalJackpotGrandAmount":{"type":"double"},"totalJackpotMiniCount":{"type":"long"},"totalJackpotMajorCount":{"type":"long"},"totalJackpotMajorAmount":{"type":"double"},"totalFreeGameWinAmount":{"type":"double"},"totalWin":{"type":"double"},"totalBet":{"type":"double"},"exServiceId":{"type":"keyword"},"userType":{"type":"keyword"}}}};
initEs('slot-rtp-template', 'slot-rtp*', 'slot-rtp-alias', slotRTPMappings, '60s');

const zombieMappings = {"log":{"properties":{"totalDamHit":{"type":"long"},"betAmount":{"type":"double"},"betDetails":{"type":"nested","properties":{"betAmt":{"type":"double"},"betId":{"type":"keyword"},"betKind":{"type":"keyword"},"dam":{"type":"long"},"damEffect":{"type":"float"},"damTarget":{"type":"long"},"factorDam":{"type":"long"},"isKillZoombie":{"type":"boolean"},"isSkill":{"type":"boolean"},"isMiniGun":{"type":"boolean"},"isBomb":{"type":"boolean"},"bombId":{"type":"keyword"}}},"betIds":{"type":"keyword"},"betIdsCount":{"type":"nested","properties":{"betId":{"type":"keyword"},"count":{"type":"long"}}},"bonusSkillDetails":{"type":"nested","properties":{"bullet":{"type":"long"},"expireAt":{"type":"date"},"timeExpired":{"type":"date"},"id":{"type":"keyword"}}},"bonusItemDetails":{"type":"nested","properties":{"bullet":{"type":"long"},"id":{"type":"keyword"},"money":{"type":"double"}}},"exServiceId":{"type":"keyword"},"expiredBonusDetails":{"type":"nested","properties":{"id":{"type":"keyword"},"totalBullet":{"type":"long"},"createDate":{"type":"date"},"endDate":{"type":"date"},"timeExpired":{"type":"date"}}},"gameServerKind":{"type":"keyword"},"gameVersion":{"type":"keyword"},"itemInfos":{"type":"nested","properties":{"bullet":{"type":"long"},"createDate":{"type":"date"},"endDate":{"type":"date"},"id":{"type":"keyword"},"timeExpired":{"type":"date"}}},"payout":{"type":"double"},"serviceId":{"type":"keyword"},"sessionId":{"type":"keyword"},"sessionStatus":{"type":"keyword"},"tableId":{"type":"keyword"},"timestamp":{"type":"date"},"totalBullet":{"type":"long"},"userBrand":{"type":"keyword"},"userId":{"type":"keyword"},"userType":{"type":"keyword"},"roomKind":{"type":"keyword"},"winAmount":{"type":"double"},"winloss":{"type":"double"},"zombieId":{"type":"keyword"},"zombieKind":{"type":"keyword"},"displayZombieId":{"type":"keyword"},"logTimeFrame":{"type":"keyword"}}}};
initEs('zombie-result-template', 'zombie-result*', 'zombie-result', zombieMappings, '60s');

const zombieLiabilityMappings = {"log":{"properties":{"serviceId":{"type":"keyword"},"exServiceId":{"type":"keyword" },"roomKind":{"type":"keyword"},"userId":{"type":"keyword"},"userType":{"type":"keyword"},"userBrand":{"type":"keyword"},"date":{"type":"date"},"itemId":{"type":"keyword"},"totalBonus":{"type":"long"},"totalUsed":{"type":"long"},"totalExpired":{"type":"long"},"expiredAt":{"type":"date"},"totalRemained":{"type":"long"},"totalYesterdayRemained":{"type":"long"}}}};
initEs('zombie-liability-template', 'zombie-liability*', 'zombie-liability', zombieLiabilityMappings, '60s');
