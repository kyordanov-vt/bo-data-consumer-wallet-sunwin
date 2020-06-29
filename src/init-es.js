require('dotenv').config();
const axios = require('axios').default;
const config = require('./config');

async function initEs(templateName, indexTemplatePattern, searchAlias, mappings = {}) {
    try {
        let createTemplateResponse = await axios({
            url : `${config.ES_HOST}/_template/${templateName}?include_type_name=true`,
            method : 'put',
            data : {
                "template": indexTemplatePattern,
                "settings": {
                  "number_of_shards":   5,
                  "number_of_replicas": 0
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

const walletMappings = {"log":{"properties":{"action":{"type":"keyword"},"action_option":{"type":"keyword"},"amount":{"type":"long"},"current_result":{"type":"text","fields":{"keyword":{"type":"keyword","ignore_above":256}}},"game_gain":{"type":"long"},"game_reserve":{"type":"long"},"game_round_id":{"type":"keyword"},"game_stake":{"type":"long"},"game_ticket_status":{"type":"keyword"},"game_your_bet":{"type":"text","fields":{"keyword":{"type":"keyword","ignore_above":256}}},"isSkipped":{"type":"boolean"},"is_add_on_game":{"type":"boolean"},"net_turnover":{"type":"long"},"ref_id":{"type":"keyword"},"response":{"properties":{"agencyTransactionId":{"type":"long"},"amount":{"type":"long"},"dues_amount":{"type":"long"},"errorCodes":{"type":"long"},"message":{"type":"keyword"},"status":{"type":"keyword"},"time":{"type":"long"},"transactionId":{"type":"keyword"}}},"responseStatus":{"type":"keyword"},"service_category":{"type":"keyword"},"service_id":{"type":"keyword"},"session_timestamp":{"type":"long"},"tax":{"type":"long"},"ticket_id":{"type":"keyword"},"transaction_id":{"type":"keyword"},"user_brand":{"type":"keyword"},"user_id":{"type":"keyword"},"user_type":{"type":"keyword"},"winloss":{"type":"long"}}}};
initEs('wallet-ticket-template', 'wallet-ticket-*', 'wallet-ticket', walletMappings);

const fishMappings = {"log":{"properties":{"betAmount":{"type":"long"},"betIds":{"type":"long"},"bulletIds":{"type":"keyword"},"dragonRound":{"type":"keyword"},"fishIds":{"type":"long"},"isFinishedDragon":{"type":"boolean"},"isSkipped":{"type":"boolean"},"jpWinAmount":{"type":"long"},"jpWinIds":{"type":"keyword"},"serviceId":{"type":"keyword"},"sessionId":{"type":"keyword"},"sessionStatus":{"type":"keyword"},"sessionType":{"type":"keyword"},"tableId":{"type":"keyword"},"tableType":{"type":"keyword"},"ticketId":{"type":"keyword"},"timestamp":{"type":"long"},"userBrand":{"type":"keyword"},"userId":{"type":"keyword"},"userType":{"type":"keyword"},"winAmount":{"type":"long"},"winFishIds":{"type":"long"},"winloss":{"type":"long"}}}};
initEs('fish-result-template', 'fish-result-*', 'fish-result', fishMappings);

const rngMappings = {"log":{"properties":{"betInfo":{"enabled":false},"sessionResult":{"enabled":false},"metadata":{"enabled":false},"gameNum":{"type":"keyword"},"serviceCategory":{"type":"keyword"},"serviceId":{"type":"keyword"},"sessionEndTime":{"type":"long"},"sessionId":{"type":"keyword"},"sessionStartTime":{"type":"long"},"sessionStatus":{"type":"keyword"},"totalBetAmount":{"type":"long"},"totalJpWinAmount":{"type":"long"},"totalNormalWinAmount":{"type":"long"},"totalWinAmount":{"type":"long"},"totalWinloss":{"type":"long"},"userBrand":{"type":"keyword"},"userId":{"type":"keyword"},"userType":{"type":"keyword"}}}};
initEs('rng-result-template', 'rng-result-*', 'rng-result', rngMappings);

const slotMappings = {"log":{"properties":{"betId":{"type":"keyword"},"serviceId":{"type":"keyword"},"sessionId":{"type":"keyword"},"sessionStatus":{"type":"keyword"},"timestamp":{"type":"long"},"timestampInDate":{"type":"long"},"totalBetAmount":{"enabled":false},"totalBonusWinAmount":{"enabled":false},"totalFreeWinAmount":{"enabled":false},"totalJpWinAmount":{"type":"long"},"totalJpWinIds":{"enabled":false},"totalNormalWinAmount":{"enabled":false},"totalWinAmount":{"enabled":false},"totalWinloss":{"type":"long"},"userBrand":{"type":"keyword"},"userId":{"type":"keyword"},"userType":{"type":"keyword"}}}};
initEs('slot-result-template', 'slot-result-*', 'slot-result', slotMappings);

const slotDetailMappings = {"log":{"properties":{"commandId":{"type":"keyword"},"extraData":{"enabled":false},"matrixFormat":{"enabled":false},"matrixName":{"enabled":false},"matrixResult":{"enabled":false},"mode":{"enabled":false},"remainingBonusSpins":{"enabled":false},"remainingFreeSpins":{"enabled":false},"serviceId":{"enabled":false},"sessionId":{"type":"keyword"},"timestamp":{"type":"long"},"totalWinAmount":{"enabled":false},"winAmount":{"enabled":false}}}};
initEs('slot-detail-result-template', 'slot-detail-result-*', 'slot-detail-result', slotDetailMappings);