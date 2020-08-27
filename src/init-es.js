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

const fishMappings = {"log":{"properties":{"serviceId":{"type":"keyword"},"sessionId":{"type":"keyword"},"sessionStatus":{"type":"keyword"},"userBrand":{"type":"keyword"},"userId":{"type":"keyword"},"userType":{"type":"keyword"},"displayName":{"enabled":false},"betAmount":{"type":"double"},"betIds":{"type":"keyword"},"bulletIds":{"type":"keyword"},"dragonRound":{"type":"keyword"},"fishIds":{"type":"long"},"isFinishedDragon":{"type":"boolean"},"isSkipped":{"type":"boolean"},"jpWinAmount":{"type":"double"},"jpWinIds":{"type":"keyword"},"sessionType":{"type":"keyword"},"tableId":{"type":"keyword"},"tableType":{"type":"keyword"},"ticketId":{"type":"keyword"},"timestamp":{"type":"date"},"winAmount":{"type":"double"},"winFishIds":{"type":"long"},"winloss":{"type":"double"},"metaData":{"enabled":false},"miniBossInfo":{"enabled":false},"isAuto":{"type":"boolean"}}}};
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