require('dotenv').config();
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
initEs('fail-wallet-ticket-template', 'fail-wallet-ticket*', 'fail-wallet-ticket-alias', walletMappings, '60s');

const fishMappings = {"log":{"properties":{"jpWinIds":{"type":"keyword"},"displayName":{"type":"object","enabled":false},"winloss":{"type":"double"},"metaData":{"type":"object","enabled":false},"tableType":{"type":"keyword"},"jpWinAmount":{"type":"double"},"miniBossInfo":{"properties":{"isKillMiniBoss":{"type":"boolean"},"itemId":{"type":"long"},"itemName":{"type":"keyword"},"bonusFishes":{"type":"object","enabled":false},"bonusItems":{"type":"nested","properties":{"goldReward":{"type":"long"},"multiple":{"type":"long"},"name":{"type":"keyword"},"id":{"type":"long"}}},"itemMultiple":{"type":"long"}}},"isSkipped":{"type":"boolean"},"isFinishedDragon":{"type":"boolean"},"totalBullet":{"type":"long"},"winFishIds":{"type":"long"},"isAuto":{"type":"boolean"},"sessionType":{"type":"keyword"},"bulletIds":{"type":"keyword"},"serviceId":{"type":"keyword"},"timestamp":{"type":"date"},"userBrand":{"type":"keyword"},"winAmount":{"type":"double"},"betIdsCount":{"properties":{"10":{"type":"long"},"20":{"type":"long"},"30":{"type":"long"},"50":{"type":"long"},"60":{"type":"long"},"70":{"type":"long"},"90":{"type":"long"},"110":{"type":"long"},"120":{"type":"long"},"130":{"type":"long"}}},"betIds":{"type":"keyword"},"sessionStatus":{"type":"keyword"},"dragonRound":{"type":"keyword"},"sessionId":{"type":"keyword"},"fishIds":{"type":"long"},"userId":{"type":"keyword"},"betAmount":{"type":"double"},"tableId":{"type":"keyword"},"userType":{"type":"keyword"},"ticketId":{"type":"keyword"}}}};
initEs('fish-result-template', 'fish-result-*', 'fish-result', fishMappings, '90s');

const rngMappings = {"log":{"properties":{"serviceId":{"type":"keyword"},"sessionId":{"type":"keyword"},"totalWinAmount":{"type":"double"},"betInfo":{"properties":{"betStartTime":{"type":"date"},"betEndTime":{"type":"date"},"betGates":{"type":"nested"}}},"sessionResult":{"enabled":false},"metadata":{"enabled":false},"meta":{"properties":{"3993":{"properties":{"status":{"type":"keyword"},"ticketId":{"type":"keyword"},"betLevelAmount":{"type":"double"}}}}},"gameNum":{"type":"keyword"},"serviceCategory":{"type":"keyword"},"sessionEndTime":{"type":"date"},"sessionStartTime":{"type":"date"},"sessionStatus":{"type":"keyword"},"totalBetAmount":{"type":"double"},"totalJpWinAmount":{"type":"double"},"totalNormalWinAmount":{"type":"double"},"totalWinloss":{"type":"double"},"userBrand":{"type":"keyword"},"userId":{"type":"keyword"},"userType":{"type":"keyword"}}}};
initEs('rng-result-template', 'rng-result-*', 'rng-result', rngMappings, '15s');

const slotMappings = {"log":{"properties":{"timestamp":{"type":"date"},"serviceId":{"type":"keyword"},"sessionId":{"type":"keyword"},"sessionStatus":{"type":"keyword"},"totalBetAmount":{"type":"double"},"totalJpWinAmount":{"type":"double"},"totalNormalWinAmount":{"type":"double"},"totalWinAmount":{"type":"double"},"totalWinloss":{"type":"double"},"userBrand":{"type":"keyword"},"userId":{"type":"keyword"},"userType":{"type":"keyword"},"betId":{"type":"keyword"},"totalBonusWinAmount":{"type":"double"},"totalFreeWinAmount":{"type":"double"},"totalJpWinIds":{"type":"keyword"},"bettingLines":{"enabled":false},"betDenom":{"type":"integer"},"freeGameTotal":{"type":"integer"},"bonusGameTotal":{"type":"integer"},"promotion":{"properties":{"total":{"type":"long"},"code":{"type":"keyword"},"remain":{"type":"long"},"betId":{"type":"keyword"}}}}}};
initEs('slot-result-template', 'slot-result-*', 'slot-result', slotMappings, '90s');

const slotDetailMappings = {"log":{"properties":{"commandId":{"type":"keyword"},"matrixFormat":{"enabled":false},"matrixName":{"enabled":false},"matrixResult":{"enabled":false},"mode":{"type":"keyword"},"remainingBonusSpins":{"type":"integer"},"remainingBonusPlays":{"type":"integer"},"remainingFreeSpins":{"type":"integer"},"serviceId":{"type":"keyword"},"sessionId":{"type":"keyword"},"timestamp":{"type":"date"},"totalWinAmount":{"enabled":false},"winAmount":{"enabled":false},"totalNormalWinAmount":{"enabled":false},"totalFreeWinAmount":{"enabled":false},"totalBonusWinAmount":{"enabled":false},"bettingLines":{"enabled":false},"betDenom":{"enabled":false}, "multiplier" : {"enabled":false}, "latestWinJackpotInfo" : {"enabled":false}, "paylines" : {"enabled":false}}}};
initEs('slot-detail-result-template', 'slot-detail-result-*', 'slot-detail-result', slotDetailMappings, '90s');

const cardDetailMappings = {"log":{"properties":{"timestamp":{"type":"date"},"serviceId":{"type":"keyword"},"sessionId":{"type":"keyword"},"sessionStatus":{"type":"keyword"},"userBrand":{"type":"keyword"},"userId":{"type":"keyword"},"userType":{"type":"keyword"},"tableId":{"type":"keyword"},"gameNum":{"type":"keyword"},"serviceCategory":{"type":"keyword"},"totalBet":{"type":"double"},"totalWin":{"type":"double"},"winloss":{"type":"double"},"startTime":{"type":"date"},"endTime":{"type":"date"},"result":{"enabled":false},"betInfo":{"enabled":false},"tax":{"type":"double"},"isSkipped":{"enabled":false},"isHost":{"type":"boolean"}}}};
initEs('card-result-template', 'card-result-*', 'card-result', cardDetailMappings, '60s');

const rngSessionMappings = {"log":{"properties":{"aggregations":{"enabled":false},"endTime":{"type":"date"},"exServiceId":{"type":"keyword"},"gameNum":{"type":"keyword"},"gameResult":{"enabled":false},"serviceId":{"type":"keyword"},"sessionId":{"type":"keyword"},"startTime":{"type":"date"},"users":{"enabled":false}}}};
initEs('rng-session-result-template', 'rng-session-result-*', 'rng-session-result', rngSessionMappings, '60s');

const slotTopWinnetMappings = {"log":{"properties":{"count":{"type":"long"},"countLose":{"type":"long"},"totalBetLose":{"type":"double"},"totalWinLose":{"type":"double"},"userId":{"type":"keyword"},"totalWin":{"type":"double"},"dt":{"type":"date"},"countDeficit":{"type":"long"},"totalBetDeficit":{"type":"double"},"totalWinDeficit":{"type":"double"},"totalWinLoss":{"type":"double"},"betId":{"type":"keyword"},"countDraw":{"type":"long"},"totalBetDraw":{"type":"double"},"totalWinDraw":{"type":"double"},"totalBet":{"type":"double"},"userType":{"type":"keyword"},"serviceId":{"type":"keyword"},"countWin":{"type":"long"},"totalBetWin":{"type":"double"},"totalWinWin":{"type":"double"}}}};
initEs('slot-top-winner-template', 'slot-top-winner-*', 'slot-top-winner', slotTopWinnetMappings, '60s');

const rngTopWinnetMappings = {"log":{"properties":{"dt":{"type":"date"},"gateId":{"type":"keyword"},"totalWinLoss":{"type":"double"},"count":{"type":"long"},"totalBet":{"type":"double"},"userType":{"type":"keyword"},"serviceId":{"type":"keyword"},"userId":{"type":"keyword"},"countWin":{"type":"long"},"totalWin":{"type":"double"}}}};
initEs('rng-top-winner-template', 'rng-top-winner-*', 'rng-top-winner', rngTopWinnetMappings, '60s');

const fishTopWinnetMappings = {"log":{"properties":{"dt":{"type":"date"},"totalWinLoss":{"type":"double"},"betId":{"type":"keyword"},"count":{"type":"long"},"fishId":{"type":"keyword"},"totalBet":{"type":"double"},"userType":{"type":"keyword"},"serviceId":{"type":"keyword"},"userId":{"type":"keyword"},"countWin":{"type":"long"},"roomType":{"type":"keyword"},"totalWin":{"type":"double"}}}};
initEs('fish-top-winner-template', 'fish-top-winner-*', 'fish-top-winner', fishTopWinnetMappings, '60s');

const cardTopWinnetMappings = {"log":{"properties":{"dt":{"type":"date"},"gateId":{"type":"keyword"},"totalWinLoss":{"type":"double"},"count":{"type":"long"},"totalBet":{"type":"double"},"userType":{"type":"keyword"},"serviceId":{"type":"keyword"},"userId":{"type":"keyword"},"countWin":{"type":"long"},"totalWin":{"type":"double"}}}};
initEs('card-top-winner-template', 'card-top-winner-*', 'card-top-winner', cardTopWinnetMappings, '60s');

const slotRTPMappings = {"log":{"properties":{"total_jackpot_win_amount":{"type":"double"},"total_jackpot_minor_amount":{"type":"double"},"total_normal_win_count":{"type":"long"},"total_free_game_win_amount":{"type":"double"},"total_bet":{"type":"double"},"total_bonus_win_amount":{"type":"double"},"dt":{"type":"date"},"total_bonus_win_count":{"type":"long"},"total_jackpot_win_count":{"type":"long"},"total_jackpot_major_count":{"type":"long"},"betId":{"type":"keyword"},"total_jackpot_grand_amount":{"type":"double"},"serviceId":{"type":"keyword"},"total_free_game_win_total":{"type":"long"},"total_normal_count":{"type":"long"},"total_free_game_win_count":{"type":"long"},"total_normal_win_amount":{"type":"double"},"total_jackpot_grand_count":{"type":"long"},"total_jackpot_mini_count":{"type":"long"},"total_jackpot_minor_count":{"type":"long"},"total_bonus_win_total":{"type":"long"},"total_jackpot_major_amount":{"type":"double"},"exServiceId":{"type":"keyword"},"total_jackpot_mini_amount":{"type":"double"},"userType":{"type":"keyword"},"total_win":{"type":"double"}}}};
initEs('slot-rtp-template', 'slot-rtp*', 'slot-rtp-alias', slotRTPMappings, '60s');