require('dotenv').config({path: `${__dirname}/../.env`});
const axios = require('axios').default;
const config = require('./config');
const indicesNameService = require('./services/indices-name-service');
const redisClient = require('./lib/redis-client');
const {TIME_FRAME_FORMAT} = require('./source/subscribe-constants');

async function initEs(templateName, indexTemplatePattern, searchAlias, mappings = {}, refreshInterval = "1s", updateMappingCurrentIndex = false, timeFormat) {
    templateName = config.ES_PREFIX + templateName;
    indexTemplatePattern = config.ES_PREFIX + indexTemplatePattern;
    searchAlias = config.ES_PREFIX + searchAlias;
    try {
        console.log('=========================');
        console.log('Update template:', templateName);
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

        console.log('Update template:', templateName, '=>', createTemplateResponse.data.acknowledged);
        if (!createTemplateResponse.data.acknowledged) {
            console.log(`Create template ${templateName} >>>>>>> FAIL <<<<<<<<<<`);
        }

        if (updateMappingCurrentIndex) {
            let currentIndexName = indexTemplatePattern.replace('*','');
            try {
                if (currentIndexName.endsWith('-')) {
                    currentIndexName = indicesNameService.buildIndexName(currentIndexName, Date.now(), timeFormat);
                }

                console.log('Update current index:', currentIndexName);
                let updateCurrentIndexResponse = await axios({
                    url : `${config.ES_HOST}/${currentIndexName}/log/_mapping`,
                    method : 'put',
                    data : mappings.log
                })
        
                console.log('Update current index:', currentIndexName, '=>', updateCurrentIndexResponse.data.acknowledged);
            } catch (err) {
                if (err.response && err.response.data && err.response.data.error && err.response.data.error.type === 'index_not_found_exception'){
                    // error acceptable.
                    console.log('Update current index:', currentIndexName, ' not found.');
                } else {
                    throw err;
                }
            }
        }

        // await axios({
        //     url : `${config.ES_HOST}/${searchAlias}/_settings`,
        //     method : 'put',
        //     data : {
        //         "index": {
        //             "refresh_interval": "1s"
        //         }
        //     }
        // })
    } catch (err) {
        // console.error(err);
        console.error(JSON.stringify(err.response.data));
    }
}

/**
 * Init wallet
 */

async function runInitES() {
    const walletMappings = {"log":{"properties":{"isSkipped":{"type":"boolean"},"winloss":{"type":"double"},"action":{"type":"keyword"},"action_option":{"type":"keyword"},"wallet_type":{"type":"keyword"},"amount":{"type":"double"},"current_result":{"enabled":false},"game_gain":{"type":"double"},"game_reserve":{"type":"double"},"game_round_id":{"type":"keyword"},"game_stake":{"type":"double"},"game_ticket_status":{"type":"keyword"},"game_your_bet":{"enabled":false},"game_detail":{"enabled":false},"is_add_on_game":{"type":"boolean"},"net_turnover":{"type":"double"},"ref_id":{"type":"keyword"},"response":{"enabled":false},"responseStatus":{"type":"keyword"},"service_category":{"type":"keyword"},"service_id":{"type":"keyword"},"session_timestamp":{"type":"long"},"timestamp":{"type":"date"},"tax":{"type":"double"},"ticket_id":{"type":"keyword"},"transaction_id":{"type":"keyword"},"user_brand":{"type":"keyword"},"user_id":{"type":"keyword"},"user_type":{"type":"keyword"},"bet_type_id":{"type":"long"},"player_round_id":{"type":"keyword"}}}};
    await initEs('wallet-ticket-template', 'wallet-ticket-*', 'wallet-ticket', walletMappings, '60s', true, TIME_FRAME_FORMAT.WEEK);

    const walletDetailMappings = {"log":{"properties":{"action":{"type":"keyword"},"gameRoundId":{"type":"keyword"},"detail":{"enabled":false},"refId":{"type":"keyword"},"category":{"type":"keyword"},"userId":{"type":"keyword"},"ticketId":{"type":"keyword"},"transactionId":{"type":"keyword"},"timestamp":{"type":"date"}}}};
    await initEs('wallet-detail-template', 'wallet-detail-*', 'wallet-detail', walletDetailMappings, '60s', true, TIME_FRAME_FORMAT.WEEK);
    
    const walletFailMapping = {"log":{"properties":{"logType":{"enabled":false},"requestType":{"enabled":false},"displayName":{"enabled":false},"requestId":{"enabled":false},"service":{"enabled":false},"timeUTC":{"type":"date"},"logInfo":{"properties":{"request":{"properties":{"transaction_id":{"type":"keyword"},"uid":{"enabled":false},"amount":{"type":"double"},"data":{"properties":{"current_result":{"enabled":false},"game_ticket_id":{"type":"keyword"},"is_add_on_game":{"enabled":false},"game_gain":{"type":"double"},"is_finished":{"enabled":false},"game_tax":{"type":"double"},"game_your_bet":{"enabled":false},"game_name":{"enabled":false},"start_time":{"enabled":false},"game_bet_value":{"type":"double"},"game_detail":{"enabled":false},"game_reserve":{"type":"double"},"game_ticket_status":{"type":"keyword"},"game_round_id":{"type":"keyword"},"game_stake":{"type":"double"},"game_winlost":{"type":"double"},"net_turnover":{"type":"double"},"game_id":{"type":"keyword"},"status":{"enabled":false}}},"action":{"type":"keyword"},"option":{"type":"keyword"}}},"response":{"properties":{"errorCodes":{"type":"keyword"},"transactionId":{"type":"keyword"},"status":{"type":"keyword"}}},"rawResponse":{"enabled":false},"timeExe":{"type":"long"},"userId":{"enabled":false},"status":{"type":"keyword"}}},"userType":{"type":"keyword"},"userId":{"type":"keyword"},"userBrand":{"type":"keyword"}}}};
    await initEs('wallet-fail-ticket-template', 'wallet-fail*', 'wallet-fail-alias', walletFailMapping, '5s');

    const fishMappings = {"log":{"properties":{"jpWinIds":{"type":"keyword"},"displayName":{"type":"object","enabled":false},"winloss":{"type":"double"},"metaData":{"type":"object","enabled":false},"meta":{"properties":{"subType1":{"type":"keyword"},"subType2":{"type":"keyword"},"subType3":{"type":"keyword"},"subType4":{"type":"keyword"}}},"tableType":{"type":"keyword"},"gameKind":{"type":"keyword"},"jpWinAmount":{"type":"double"},"miniBossInfo":{"properties":{"isKillMiniBoss":{"type":"boolean"},"itemId":{"type":"long"},"itemName":{"type":"keyword"},"bonusFishes":{"type":"object","enabled":false},"bonusItems":{"type":"nested","properties":{"goldReward":{"type":"long"},"multiple":{"type":"long"},"name":{"type":"keyword"},"id":{"type":"long"}}},"itemMultiple":{"type":"long"}}},"isSkipped":{"type":"boolean"},"isFinishedDragon":{"type":"boolean"},"totalBullet":{"type":"long"},"winFishDetails":{"type":"nested","properties":{"fishId":{"type":"keyword"},"winAmount":{"type":"double"},"betId":{"type":"keyword"},"betAmount":{"type":"double"}}},"isAuto":{"type":"boolean"},"sessionType":{"type":"keyword"},"serviceId":{"type":"keyword"},"timestamp":{"type":"date"},"userBrand":{"type":"keyword"},"winAmount":{"type":"double"},"betIdsAggs":{"type":"nested","properties":{"betId":{"type":"keyword"},"count":{"type":"long"}}},"sessionStatus":{"type":"keyword"},"fishStatus":{"type":"keyword"},"dragonRound":{"type":"keyword"},"sessionId":{"type":"keyword"},"fishIds":{"type":"long"},"refFishId":{"type":"long"},"userId":{"type":"keyword"},"betAmount":{"type":"double"},"tableId":{"type":"keyword"},"userType":{"type":"keyword"},"fireType":{"type":"keyword"},"eventSanta":{"properties":{"goldReward":{"type":"double"},"itemId":{"type":"keyword"},"itemIds":{"type":"nested","properties":{"itemId":{"type":"keyword"},"count":{"type":"long"}}},"listCurrentItem":{"type":"keyword"}}},"totalDragonBall":{"type":"double"},"eventNewYearInfo":{"properties":{"gold":{"type":"nested","properties":{"amount":{"type":"double"},"id":{"type":"long"}}},"lixiCount":{"type":"long"},"lixi":{"type":"nested","properties":{"amount":{"type":"double"},"id":{"type":"long"},"mesCode":{"type":"long"}}}}},"godzillaInfo":{"properties":{"typeWin":{"type":"keyword"},"factor":{"type":"long"}}},"ghostShipInfo":{"properties":{"id":{"type":"keyword"},"level":{"type":"keyword"}}},"formatVersion":{"type":"keyword"},"userInfo":{"properties":{"userId":{"type":"keyword"},"userBrand":{"type":"keyword"},"displayId":{"type":"keyword"},"displayName":{"type":"object","enabled":false},"userType":{"type":"keyword"}}},"betInfo":{"type":"nested","properties":{"betId":{"type":"keyword"},"subTypes":{"properties":{"subType1":{"type":"keyword"},"subType2":{"type":"keyword"},"subType3":{"type":"keyword"},"subType4":{"type":"keyword"}}},"type":{"type":"keyword"},"unitAmount":{"type":"double"},"amount":{"type":"double"},"fishId":{"type":"keyword"},"fishCount":{"type":"long"},"roundTime":{"type":"date"}}},"winInfo":{"type":"nested","properties":{"betId":{"type":"keyword"},"subTypes":{"properties":{"subType1":{"type":"keyword"},"subType2":{"type":"keyword"},"subType3":{"type":"keyword"},"subType4":{"type":"keyword"}}},"type":{"type":"keyword"},"fishId":{"type":"keyword"},"fishStatus":{"type":"keyword"},"unitAmount":{"type":"double"},"amount":{"type":"double"},"totalAmount":{"type":"double"},"totalRewardAmount":{"type":"double"},"itemRewards":{"type":"nested","properties":{"id":{"type":"keyword"},"refItem":{"type":"keyword"},"name":{"type":"keyword"},"type":{"type":"keyword"},"unitAmount":{"type":"double"},"amount":{"type":"double"},"bulletMultiple":{"type":"long"},"count":{"type":"long"}}},"itemRewardSummaries":{"type":"nested","properties":{"id":{"type":"keyword"},"refItem":{"type":"keyword"},"type":{"type":"keyword"},"unitAmount":{"type":"double"},"amount":{"type":"double"},"count":{"type":"long"},"value":{"type":"double"}}},"skillRewards":{"type":"nested","properties":{"id":{"type":"keyword"},"type":{"type":"keyword"},"count":{"type":"long"}}},"jackpotRewards":{"type":"nested","properties":{"id":{"type":"keyword"},"type":{"type":"keyword"},"bulletMultiple":{"type":"long"},"winAmount":{"type":"double"},"amount":{"type":"double"},"winTime":{"type":"date"}}},"eventRewards":{"type":"nested","properties":{"id":{"type":"keyword"},"type":{"type":"keyword"},"level":{"type":"integer"},"status":{"type":"keyword"},"fishKind":{"type":"keyword"},"minBet":{"type":"long"},"reward":{"type":"long"},"wAmt":{"type":"long"},"startTime":{"type":"date"},"endTime":{"type":"date"},"totalTime":{"type":"long"}}},"fishCount":{"type":"long"}}},"roundStartTime":{"type":"date"},"roundIndex":{"type":"keyword"},"roundType":{"type":"keyword"}}}};
    await initEs('fish-result-template', 'fish-result-*', 'fish-result', fishMappings, '90s', true, TIME_FRAME_FORMAT.WEEK);

    const fishOpenLixiMapping = {"log":{"properties":{"externalServiceId":{"type":"keyword"},"serviceId":{"type":"keyword"},"timestamp":{"type":"date"},"userId":{"type":"keyword"},"userType":{"type":"keyword"},"displayName":{"type":"keyword"},"userBrand":{"type":"keyword"},"itemId":{"type":"keyword"},"msgCode":{"type":"keyword"},"betAmt":{"type":"double"},"winAmt":{"type":"double"}}}};
    await initEs('fish-open-lixi-template', 'fish-open-lixi*', 'fish-open-lixi-alias', fishOpenLixiMapping, '60s');

    const fishMidAutumnMapping = {"log":{"properties":{"serviceId":{"type":"keyword"},"timestamp":{"type":"date"},"userId":{"type":"keyword"},"userType":{"type":"keyword"},"displayName":{"type":"object","enabled":false},"userBrand":{"type":"keyword"},"combination":{"type":"keyword"},"gameRoundId":{"type":"keyword"},"tableType":{"type":"keyword"},"eventAmt":{"type":"double"},"betAmt":{"type":"double"},"winAmt":{"type":"double"}}}};
    await initEs('fish-mid-autumn-template', 'fish-mid-autumn*', 'fish-mid-autumn-alias', fishMidAutumnMapping, '60s');

    const fishEuro21Mapping = {"log":{"properties":{"sessionId":{"type":"keyword"},"betAmount":{"type":"double"},"betId":{"type":"keyword"},"rewardAmount":{"type":"double"},"serviceId":{"type":"keyword"},"timestamp":{"type":"date"},"userBrand":{"type":"keyword"},"userId":{"type":"keyword"},"displayName":{"type":"object","enabled":false}}}};
    await initEs('fish-euro21-template', 'fish-euro21*', 'fish-euro21-alias', fishEuro21Mapping, '60s');

    const fishCoronaMapping = {"log":{"properties":{"sessionId":{"type":"keyword"},"betAmount":{"type":"double"},"betId":{"type":"keyword"},"rewardAmount":{"type":"double"},"serviceId":{"type":"keyword"},"timestamp":{"type":"date"},"userBrand":{"type":"keyword"},"userId":{"type":"keyword"},"displayName":{"type":"object","enabled":false}}}};
    await initEs('fish-corona-template', 'fish-corona*', 'fish-corona-alias', fishCoronaMapping, '60s');

    const fishGhostShipSessionMapping = {"log":{"properties":{"distributors":{"type":"nested","properties":{"amount":{"type":"double"},"deskId":{"type":"keyword"},"ghostShipId":{"type":"keyword"},"type":{"type":"keyword"}}},"endedAt":{"type":"date"},"durationTime":{"type":"long"},"factor":{"type":"keyword"},"fishId":{"type":"keyword"},"level":{"type":"keyword"},"fishStatus":{"type":"keyword"},"ghostShipId":{"type":"keyword"},"jpInfo":{"properties":{"initTime":{"type":"date"},"endAmount":{"type":"double"},"reveivedAmount":{"type":"double"},"maxAmount":{"type":"double"},"originAmount":{"type":"double"},"originRTP":{"type":"float"},"startAmount":{"type":"double"}}},"receivers":{"type":"nested","properties":{"amount":{"type":"double"},"ghostShipId":{"type":"keyword"},"deskId":{"type":"keyword"},"fundId":{"type":"keyword"},"type":{"type":"keyword"}}},"rtp":{"type":"float"},"serviceId":{"type":"keyword"},"deskId":{"type":"keyword"},"tableType":{"type":"keyword"},"sessionType":{"type":"keyword"},"startedAt":{"type":"date"},"timestamp":{"type":"date"},"totalDistributedAmount":{"type":"double"},"totalHistoryBet":{"type":"double"},"totalInheritReceivedAmount":{"type":"double"},"totalUserBet":{"type":"double"},"totalWin":{"type":"double"},"userBets":{"type":"nested","properties":{"betAmount":{"type":"double"},"displayName":{"enabled":false},"historyBetAmount":{"type":"double"},"isWinner":{"type":"boolean"},"userBrand":{"type":"keyword"},"userId":{"type":"keyword"},"userType":{"type":"keyword"},"winAmount":{"type":"double"},"directWinAmt":{"type":"double"},"partnerWinAmt":{"type":"double"},"directWinPercent":{"type":"float"},"partnerWinPercent":{"type":"float"}}},"updater":{"type":"nested","properties":{"userId":{"type":"keyword"},"userType":{"type":"keyword"},"userBranch":{"type":"keyword"},"displayName":{"enabled":false}}},"isActive":{"type":"boolean"},"version":{"type":"integer"},"formatVersion":{"type":"keyword"}}}};
    await initEs('fish-ghost-ship-session-template', 'fish-ghost-ship-session-*', 'fish-ghost-ship-session', fishGhostShipSessionMapping, '60s', true, TIME_FRAME_FORMAT.WEEK);

    const fishNoahSessionMapping = {"log":{"properties":{"serviceId":{"type":"keyword"},"tableType":{"type":"keyword"},"tableId":{"type":"keyword"},"noahId":{"type":"keyword"},"fishId":{"type":"keyword"},"refFishId":{"type":"keyword"},"startTime":{"type":"date"},"endTime":{"type":"date"},"totalHit":{"type":"long"},"totalBet":{"type":"double"},"multiple":{"type":"integer"},"level":{"type":"keyword"},"status":{"type":"keyword"},"formatVersion":{"type":"keyword"},"levelInfo":{"type":"nested","properties":{"level":{"type":"keyword"},"beginMutiple":{"type":"integer"},"currentMutiple":{"type":"integer"},"totalHit":{"type":"long"},"totalBet":{"type":"double"},"startTime":{"type":"date"},"endTime":{"type":"date"}}},"userInfo":{"type":"nested","properties":{"userId":{"type":"keyword"},"levelInfo":{"type":"nested","properties":{"level":{"type":"keyword"},"totalHit":{"type":"integer"},"betInfo":{"type":"nested","properties":{"betId":{"type":"keyword"},"count":{"type":"integer"}}}}}}},"winInfo":{"type":"nested","properties":{"userId":{"type":"keyword"},"betId":{"type":"keyword"},"betAmount":{"type":"double"},"currentMultiple":{"type":"integer"},"currentLevel":{"type":"keyword"},"totalUserHit":{"type":"integer"},"winAmount":{"type":"double"}}},"isSkipped":{"type":"boolean"}}}};
    await initEs('fish-noah-session-template', 'fish-noah-session-*', 'fish-noah-session', fishNoahSessionMapping, '60s', true, TIME_FRAME_FORMAT.WEEK);
    
    const fishFundingSessionMapping = {"log":{"properties":{"serviceId":{"type":"keyword"},"deskId":{"type":"keyword"},"tableType":{"type":"keyword"},"id":{"type":"keyword"},"type":{"type":"keyword"},"status":{"type":"keyword"},"initTime":{"type":"date"},"startTime":{"type":"date"},"endTime":{"type":"date"},"durationTime":{"type":"long"},"amount":{"type":"double"},"beforeAmount":{"type":"double"},"startAmount":{"type":"double"},"updater":{"properties":{"userId":{"type":"keyword"},"userType":{"type":"keyword"},"userBranch":{"type":"keyword"},"displayName":{"enabled":false}}},"contributors":{"type":"nested","properties":{"id":{"type":"keyword"},"deskId":{"type":"keyword"},"type":{"type":"keyword"},"contributedMethod":{"type":"keyword"},"description":{"enabled":false}}},"receivers":{"type":"nested","properties":{"id":{"type":"keyword"},"deskId":{"type":"keyword"},"type":{"type":"keyword"},"receivedMethod":{"type":"keyword"},"description":{"enabled":false}}},"formatVersion":{"type":"keyword"},"version":{"type":"keyword"}}}};
    await initEs('fish-funding-session-template', 'fish-funding-session-*', 'fish-funding-session', fishFundingSessionMapping, '60s', true, TIME_FRAME_FORMAT.WEEK);

    const rngMappings = {"log":{"properties":{"serviceId":{"type":"keyword"},"sessionId":{"type":"keyword"},"sessionRefId":{"type":"keyword"},"totalWinAmount":{"type":"double"},"betInfo":{"properties":{"betStartTime":{"type":"date"},"betEndTime":{"type":"date"},"betGates":{"type":"nested","properties":{"betAmount":{"type":"double"},"winAmount":{"type":"double"},"gateId":{"type":"long"},"groupId":{"type":"keyword"},"level":{"type":"keyword"},"rate":{"type":"double"},"multiple":{"type":"double"},"bonusRate":{"type":"double"},"refundAmount":{"type":"double"},"rateCollect":{"type":"double"},"winCollect":{"type":"double"},"bonus":{"properties":{"amount":{"type":"double"},"type":{"type":"keyword"}}},"winDetails":{"type":"nested","properties":{"moneyWin":{"type":"double"},"rate":{"type":"double"},"type":{"type":"keyword"}}}}},"betNumbers":{"type":"nested","properties":{"betAmount":{"type":"double"},"winAmount":{"type":"double"},"winJPAmount":{"type":"double"},"rate":{"type":"double"},"betNumbers":{"type":"keyword"},"matchedNumbers":{"type":"keyword"},"save":{"type":"boolean"},"time":{"type":"date"}}}}},"sessionResult":{"enabled":false},"metadata":{"enabled":false},"meta":{"properties":{"3993":{"properties":{"status":{"type":"keyword"},"ticketId":{"type":"keyword"},"betLevelAmount":{"type":"double"},"jackpotSessionId":{"type":"keyword"}}}}},"gameNum":{"type":"keyword"},"tableId":{"type":"keyword"},"serviceCategory":{"type":"keyword"},"sessionEndTime":{"type":"date"},"sessionStartTime":{"type":"date"},"sessionStatus":{"type":"keyword"},"totalBetAmount":{"type":"double"},"totalJpWinAmount":{"type":"double"},"totalNormalWinAmount":{"type":"double"},"totalWinloss":{"type":"double"},"totalRefundAmount":{"type":"double"},"userBrand":{"type":"keyword"},"userId":{"type":"keyword"},"userType":{"type":"keyword"},"jackpotWinDetails":{"enabled":false},"beginJackpotAmount":{"type":"double"},"stepBets":{"enabled":false}}}};
    await initEs('rng-result-template', 'rng-result-*', 'rng-result', rngMappings, '1s', true, TIME_FRAME_FORMAT.WEEK);

    const slotMappings = {"log":{"properties":{"timestamp":{"type":"date"},"serviceId":{"type":"keyword"},"sessionId":{"type":"keyword"},"sessionStatus":{"type":"keyword"},"totalBetAmount":{"type":"double"},"totalJpWinAmount":{"type":"double"},"totalNormalWinAmount":{"type":"double"},"totalWinAmount":{"type":"double"},"totalWinloss":{"type":"double"},"userBrand":{"type":"keyword"},"userId":{"type":"keyword"},"userType":{"type":"keyword"},"displayName":{"enabled":false},"avatar":{"enabled":false},"betId":{"type":"keyword"},"totalBonusWinAmount":{"type":"double"},"totalFreeWinAmount":{"type":"double"},"totalJpWinIds":{"type":"keyword"},"bettingLines":{"enabled":false},"betDenom":{"type":"integer"},"freeGameTotal":{"type":"integer"},"bonusGameTotal":{"type":"integer"},"selectedOption":{"type":"keyword"},"promotion":{"properties":{"total":{"type":"long"},"code":{"type":"keyword"},"remain":{"type":"long"},"betId":{"type":"keyword"}}},"scatterAmount":{"properties":{"amtA":{"type":"long"},"amtA1":{"type":"long"},"amtA2":{"type":"long"}}},"jackpotInfo":{"enabled":false},"psRefId":{"type":"keyword"},"level":{"type":"long"},"gambleInfo":{"properties":{"level":{"type":"long"},"totalBetAmount":{"type":"double"},"totalWinAmount":{"type":"double"},"status":{"type":"keyword"}}},"metaData":{"enabled":false},"winType":{"type":"keyword"},"walletOption":{"type":"keyword"}}}};
    await initEs('slot-result-template', 'slot-result-*', 'slot-result', slotMappings, '1s', true, TIME_FRAME_FORMAT.WEEK);

    const slotDetailMappings = {"log":{"properties":{"result":{"enabled":false},"commandId":{"type":"keyword"},"matrixFormat":{"enabled":false},"matrixName":{"enabled":false},"matrixResult":{"enabled":false},"mode":{"type":"keyword"},"remainingBonusSpins":{"type":"integer"},"remainingBonusPlays":{"type":"integer"},"remainingFreeSpins":{"type":"integer"},"serviceId":{"type":"keyword"},"sessionId":{"type":"keyword"},"timestamp":{"type":"date"},"totalWinAmount":{"enabled":false},"winAmount":{"enabled":false},"totalNormalWinAmount":{"enabled":false},"totalFreeWinAmount":{"enabled":false},"totalBonusWinAmount":{"enabled":false},"bettingLines":{"enabled":false},"betDenom":{"enabled":false},"multiplier":{"enabled":false},"latestWinJackpotInfo":{"enabled":false},"paylines":{"enabled":false},"selectedOption":{"enabled":false}}}};
    await initEs('slot-detail-result-template', 'slot-detail-result-*', 'slot-detail-result', slotDetailMappings, '1s', true, TIME_FRAME_FORMAT.WEEK);

    const cardDetailMappings = {"log":{"properties":{"timestamp":{"type":"date"},"serviceId":{"type":"keyword"},"sessionId":{"type":"keyword"},"sessionStatus":{"type":"keyword"},"userBrand":{"type":"keyword"},"userId":{"type":"keyword"},"userType":{"type":"keyword"},"tableId":{"type":"keyword"},"gameNum":{"type":"keyword"},"serviceCategory":{"type":"keyword"},"totalBet":{"type":"double"},"totalWin":{"type":"double"},"winloss":{"type":"double"},"startTime":{"type":"date"},"endTime":{"type":"date"},"result":{"enabled":false},"betInfo":{"enabled":false},"crossBetInfo":{"enabled":false},"tax":{"type":"double"},"isSkipped":{"enabled":false},"isHost":{"type":"boolean"}}}};
    await initEs('card-result-template', 'card-result-*', 'card-result', cardDetailMappings, '1s', true, TIME_FRAME_FORMAT.WEEK);

    const rngSessionMappings = {"log":{"properties":{"aggregations":{"enabled":false},"gateStatusResult":{"type":"nested","properties":{"gateId":{"type":"long"},"status":{"type":"keyword"}}},"groupGateLogs":{"type":"nested","properties":{"groupId":{"type":"keyword"},"level":{"type":"keyword"},"totalBet":{"type":"double"}}},"endTime":{"type":"date"},"exServiceId":{"type":"keyword"},"gameNum":{"type":"keyword"},"gameResult":{"enabled":false},"serviceId":{"type":"keyword"},"sessionId":{"type":"keyword"},"startTime":{"type":"date"},"users":{"enabled":false}}}};
    await initEs('rng-session-result-template', 'rng-session-result-*', 'rng-session-result', rngSessionMappings, '60s', true, TIME_FRAME_FORMAT.WEEK);

    const membershipMappings = {"log":{"properties":{"serviceId":{"type":"keyword"},"sessionId":{"type":"keyword"},"exServiceId":{"type":"keyword"},"action":{"type":"keyword"},"gameNum":{"type":"keyword"},"tableId":{"type":"keyword"},"bonus":{"type":"double"},"score":{"type":"double"},"userBrand":{"type":"keyword"},"userId":{"type":"keyword"},"userType":{"type":"keyword"},"displayName":{"enabled":false},"category":{"type":"keyword"},"levelInfo":{"properties":{"from":{"properties":{"level":{"type":"integer"},"collectedScore":{"type":"double"},"bonus":{"type":"double"}}},"to":{"properties":{"level":{"type":"integer"},"collectedScore":{"type":"double"},"bonus":{"type":"double"}}}}},"details":{"type":"nested","properties":{"level":{"type":"integer"},"time":{"type":"date"},"score":{"type":"double"},"scoreFrom":{"type":"double"},"scoreTo":{"type":"double"},"bonus":{"type":"double"},"bonusFrom":{"type":"double"},"bonusTo":{"type":"double"}}},"timestamp":{"type":"date"}}}};
    await initEs('membership-template', 'membership-*', 'membership', membershipMappings, '60s', true, TIME_FRAME_FORMAT.WEEK);

    const userMembershipMappings = {"log":{"properties":{"level":{"type":"keyword"},"bonus":{"type":"double"},"displayName":{"enabled":false},"lastUpdate":{"type":"date"},"exServiceId":{"type":"keyword"},"gameNum":{"type":"keyword"},"userType":{"type":"keyword"},"serviceId":{"type":"keyword"},"collect":{"type":"double"},"userId":{"type":"keyword"},"userBrand":{"type":"keyword"}}}};
    await initEs('user-membership-template', 'user-membership*', 'user-membership-alias', userMembershipMappings, '60s', true);

    const battleMappings = {"log":{"properties":{"serviceId":{"type":"keyword"},"sessionId":{"type":"keyword"},"totalWinAmount":{"type":"double"},"betInfo":{"properties":{"betStartTime":{"type":"date"},"betEndTime":{"type":"date"},"betGates":{"type":"nested","properties":{"betAmount":{"type":"double"},"gateId":{"type":"keyword"},"itemId":{"type":"keyword"},"rate":{"type":"float"},"winAmount":{"type":"double"}}}}},"actDetails":{"enabled":false},"fighterIds":{"type":"long"},"sessionResult":{"enabled":false},"gameNum":{"type":"keyword"},"tableId":{"type":"keyword"},"serviceCategory":{"type":"keyword"},"matchStartTime":{"type":"date"},"sessionEndTime":{"type":"date"},"sessionStartTime":{"type":"date"},"sessionStatus":{"type":"keyword"},"totalBetAmount":{"type":"double"},"totalJpWinAmount":{"type":"double"},"totalNormalWinAmount":{"type":"double"},"totalWinloss":{"type":"double"},"userBrand":{"type":"keyword"},"userId":{"type":"keyword"},"userType":{"type":"keyword"}}}};
    await initEs('battle-result-template', 'battle-result-*', 'battle-result', battleMappings, '1s', true, TIME_FRAME_FORMAT.WEEK);

    const battleSessionMappings = {"log":{"properties":{"sessionResult":{"properties":{"fBId":{"type":"long"},"fAId":{"type":"long"},"fIdWin":{"type":"long"}}},"totalMoneyWin":{"type":"long"},"totalMoneyBet":{"type":"long"},"startTime":{"type":"long"},"endTime":{"type":"long"},"exServiceId":{"type":"keyword"},"history":{"properties":{"gameNum":{"type":"keyword"},"matchDuration":{"type":"long"},"fighterIds":{"type":"long"},"matchStartAt":{"type":"long"},"acts":{"enabled":false},"fighterIdWin":{"type":"long"},"findKey":{"type":"keyword"}}},"sessionId":{"type":"keyword"},"serviceId":{"type":"keyword"},"gameResult":{"properties":{"hp1":{"type":"long"},"f1":{"type":"long"},"hp2":{"type":"long"},"f2":{"type":"long"}}}}}};
    await initEs('battle-session-result-template', 'battle-session-result-*', 'battle-session-result', battleSessionMappings, '15s', true, TIME_FRAME_FORMAT.WEEK);

    const battleRankingsMappings = {"log":{"properties":{"fighterId":{"type":"long"},"countWinChain":{"type":"long"},"countMaxWinChain":{"type":"long"},"count":{"type":"long"},"countWin":{"type":"long"},"fGroup":{"type":"keyword"},"serviceId":{"type":"keyword"},"wt":{"type":"keyword"},"lastStatus":{"type":"keyword"},"lastUpdate":{"type":"date"}}}};
    await initEs('battle-rankings-template', 'battle-rankings*', 'battle-rankings-alias', battleRankingsMappings, '15s', true, TIME_FRAME_FORMAT.WEEK);

    const slotRTPMappings = {"log":{"properties":{"totalJackpotMinorCount":{"type":"long"},"totalFreeGameCount":{"type":"long"},"totalJacpotWinAmount":{"type":"double"},"totalNormalWinAmount":{"type":"double"},"totalBonusWinTotal":{"type":"long"},"totalJacpotWinCount":{"type":"long"},"dt":{"type":"date"},"totalBonusWinCount":{"type":"long"},"totalFreeGameWinTotal":{"type":"long"},"totalJackpotGrandCount":{"type":"long"},"totalJackpotMinorAmount":{"type":"double"},"betId":{"type":"keyword"},"totalJackpotMiniAmount":{"type":"double"},"totalNormalCount":{"type":"long"},"serviceId":{"type":"keyword"},"totalBonusWinAmount":{"type":"double"},"totalNormalWinCount":{"type":"long"},"totalJackpotGrandAmount":{"type":"double"},"totalJackpotMiniCount":{"type":"long"},"totalJackpotMajorCount":{"type":"long"},"totalJackpotMajorAmount":{"type":"double"},"totalFreeGameWinAmount":{"type":"double"},"totalWin":{"type":"double"},"totalBet":{"type":"double"},"exServiceId":{"type":"keyword"},"userType":{"type":"keyword"}}}};
    await initEs('slot-rtp-template', 'slot-rtp*', 'slot-rtp-alias', slotRTPMappings, '60s', true, '');
    
    const chatMappings = {"log":{"properties":{"senderName":{"type":"keyword"},"sender":{"type":"keyword"},"groupId":{"type":"keyword"},"time":{"type":"date"},"serviceId":{"type":"keyword"},"content":{"type":"text","fields":{"keyword":{"ignore_above":256,"type":"keyword"}}}}}};
    await initEs('chat-message-template', 'chat-message-*', 'chat-message', chatMappings, '60s', true, TIME_FRAME_FORMAT.MONTH);

    const jackpotDataMappings = {"log":{"properties":{"jackpotData":{"type":"nested","properties":{"amtEnd":{"type":"double"},"amtStart":{"type":"double"},"id":{"type":"keyword"},"countWin":{"type":"long"}}},"psNew":{"type":"long"},"betIdAlias":{"type":"keyword"},"ccu":{"type":"long"},"betId":{"type":"keyword"},"psFinish":{"type":"long"},"totalBet":{"type":"double"},"time":{"type":"date"},"serviceId":{"type":"keyword"},"totalWin":{"type":"double"}}}};
    await initEs('jackpot-data-template', 'jackpot-data-*', 'jackpot-data', jackpotDataMappings, '60s', true, TIME_FRAME_FORMAT.WEEK);

    const turnOverMappings = {"log":{"properties":{"totalWinLoss":{"type":"double"},"count":{"type":"long"},"timeUTC":{"type":"date"},"totalBet":{"type":"double"},"userType":{"type":"keyword"},"category":{"type":"keyword"},"serviceId":{"type":"keyword"},"countWin":{"type":"long"},"totalWin":{"type":"double"}}}};
    await initEs('turn-over-template', 'turn-over-*', 'turn-over', turnOverMappings, '60s', true, TIME_FRAME_FORMAT.MONTH);

    const promotionMappings = {"log":{"properties":{"promotionName":{"type":"text"},"promotionType":{"type":"keyword"},"promotionCode":{"type":"keyword"},"action":{"type":"keyword"},"timeUTC":{"type":"date"},"detail":{"enabled":false},"serviceId":{"type":"keyword"},"commandId":{"type":"keyword"},"userId":{"type":"keyword"},"status":{"type":"keyword"},"betId":{"type":"keyword"}}}};
    await initEs('promotion-template', 'promotion-*', 'promotion', promotionMappings, '60s', true, TIME_FRAME_FORMAT.WEEK);

    const chessMapping = {"log":{"properties":{"colorPosition":{"type":"keyword"},"competitor":{"properties":{"colorPosition":{"type":"keyword"},"sessionStatus":{"type":"keyword"},"totalBetAmount":{"type":"double"},"totalWinAmount":{"type":"double"},"totalWinloss":{"type":"double"},"userBrand":{"type":"keyword"},"userId":{"type":"keyword"},"userType":{"type":"keyword"},"displayName":{"enabled":false}}},"gameNum":{"type":"keyword"},"metaData":{"type":"object","enabled":false},"playerIds":{"type":"keyword"},"exServiceId":{"type":"keyword"},"serviceId":{"type":"keyword"},"sessionEndTime":{"type":"date"},"sessionId":{"type":"keyword"},"sessionResult":{"properties":{"checkmateType":{"type":"keyword"},"checkmateType2":{"type":"keyword"},"winColorPosition":{"type":"keyword"},"winUserId":{"type":"keyword"},"reason":{"type":"keyword"}}},"sessionStartTime":{"type":"date"},"sessionStatus":{"type":"keyword"},"tableId":{"type":"keyword"},"tableType":{"type":"keyword"},"totalBetAmount":{"type":"double"},"totalWinAmount":{"type":"double"},"totalWinloss":{"type":"double"},"taxMoney":{"type":"double"},"userBrand":{"type":"keyword"},"userId":{"type":"keyword"},"userType":{"type":"keyword"},"displayName":{"enabled":false},"avatar":{"enabled":false},"totalTime":{"type":"long"},"betAmount":{"type":"double"},"taxDetail":{"properties":{"win":{"type":"double"},"pieces":{"type":"double"},"theco":{"type":"double"},"total":{"type":"double"}}}}}};
    await initEs('chess-result-template', 'chess-result-*', 'chess-result', chessMapping, '1s', true, TIME_FRAME_FORMAT.WEEK);

    const chessTopWinnerMapping = {"log":{"properties":{"count":{"type":"long"},"countWin":{"type":"long"},"countLose":{"type":"long"},"countDraw":{"type":"long"},"displayName":{"enabled":false},"dt":{"type":"date"},"tableType":{"type":"keyword"},"lastUpdatedAt":{"type":"date"},"serviceId":{"type":"keyword"},"sessionCount":{"type":"long"},"timeLength":{"type":"long"},"totalBet":{"type":"double"},"totalWin":{"type":"double"},"totalWinLoss":{"type":"double"},"userId":{"type":"keyword"},"userType":{"type":"keyword"},"userBrand":{"type":"keyword"},"taxDetail":{"properties":{"pieces":{"type":"double"},"win":{"type":"double"},"theco":{"type":"double"},"total":{"type":"double"}}}}}};
    await initEs('chess-top-winner-template', 'chess-top-winner-*', 'chess-top-winner', chessTopWinnerMapping, '60s', true, TIME_FRAME_FORMAT.MONTH);

    const chessSessionMapping = {"log":{"properties":{"sessionId":{"type":"keyword"},"serviceId":{"type":"keyword"},"exServiceId":{"type":"keyword"},"betAmount":{"type":"double"},"tableType":{"type":"keyword"},"startType":{"type":"keyword"},"sessionStartTime":{"type":"date"},"sessionEndTime":{"type":"date"},"sessionDurationTime":{"type":"long"},"totalContributeTime":{"type":"long"},"sessionStatus":{"type":"keyword"},"stepCount":{"type":"integer"},"taxDetail":{"properties":{"pieces":{"type":"double"},"win":{"type":"double"},"theco":{"type":"double"},"total":{"type":"double"}}},"betInfos":{"type":"nested","properties":{"userId":{"type":"keyword"},"userType":{"type":"keyword"},"userBrand":{"type":"keyword"},"betAmount":{"type":"double"},"totalBetAmount":{"type":"double"},"totalWinAmount":{"type":"double"},"winloss":{"type":"double"}}}}}};
    await initEs('chess-session-template', 'chess-session-*', 'chess-session', chessSessionMapping, '1s', true, TIME_FRAME_FORMAT.WEEK);

    const activityLogMapping = {"log":{"properties":{"actorId":{"type":"keyword"},"action":{"type":"keyword"},"time":{"type":"date"},"system":{"type":"keyword"},"objectId":{"type":"keyword"},"feature":{"type":"keyword"},"oldObject":{"enabled":false},"newObject":{"enabled":false},"metaData":{"enabled":false},"description":{"enabled":false}}}};
    await initEs('activity-log-template', 'activity-log-*', 'activity-log', activityLogMapping, '1s', true, TIME_FRAME_FORMAT.WEEK);

    redisClient.quit();

    console.log('Done......');
}

runInitES();