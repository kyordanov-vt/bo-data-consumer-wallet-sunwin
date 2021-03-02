require('dotenv').config({path: `${__dirname}/../.env`});
const SubscribeLog = require('./source/subscribe-log-kafka-class');
const ZombieMessageHandler = require('./services/handler/zombie-handler');

const config = require('./config');
const serverReload = require('./lib/server')(config.ZOMBIE_SERVER_PORT);

// zombie
const zombieSubscribeLog = new SubscribeLog(
    'zombie',
    new ZombieMessageHandler(), 
    config.SOURCE_KAFKA_ZOMBIE_TOPICS, 
    config.ZOMBIE_CONSUMER_GROUP_ID || 'subscribe-tracking-zombie-result-es-1',
    config.MAX_NB_MSG,
    ['zombie'],
    [ 'ktf_1995'],
    [],
    'bo-forward-retry'
);
serverReload.addHandler(zombieSubscribeLog);
zombieSubscribeLog.start();


// const zombieTopWinnerMappings = {"log":{"properties":{"dt":{"type":"date"},"totalWinLoss":{"type":"double"},"betId":{"type":"keyword"},"count":{"type":"long"},"zombieKind":{"type":"keyword"},"totalBet":{"type":"double"},"userType":{"type":"keyword"},"serviceId":{"type":"keyword"},"userId":{"type":"keyword"},"countWin":{"type":"long"},"roomKind":{"type":"keyword"},"totalWin":{"type":"double"}}}};
// await initEs('zombie-top-winner-template', 'zombie-top-winner-*', 'zombie-top-winner', zombieTopWinnerMappings, '60s', true, TIME_FRAME_FORMAT.WEEK);

// const zombieMappings = {"log":{"properties":{"totalDamHit":{"type":"long"},"betAmount":{"type":"double"},"betDetails":{"type":"nested","properties":{"betAmt":{"type":"double"},"betId":{"type":"keyword"},"betKind":{"type":"keyword"},"dam":{"type":"long"},"damEffect":{"type":"float"},"damTarget":{"type":"long"},"factorDam":{"type":"long"},"isKillZoombie":{"type":"boolean"},"isSkill":{"type":"boolean"},"isMiniGun":{"type":"boolean"},"isBomb":{"type":"boolean"},"bombId":{"type":"keyword"}}},"betIds":{"type":"keyword"},"bonusSkillDetails":{"type":"nested","properties":{"bullet":{"type":"long"},"expireAt":{"type":"date"},"timeExpired":{"type":"date"},"id":{"type":"keyword"}}},"bonusItemDetails":{"type":"nested","properties":{"bullet":{"type":"long"},"id":{"type":"keyword"},"money":{"type":"double"}}},"exServiceId":{"type":"keyword"},"expiredBonusDetails":{"type":"nested","properties":{"id":{"type":"keyword"},"totalBullet":{"type":"long"},"createDate":{"type":"date"},"endDate":{"type":"date"},"timeExpired":{"type":"date"}}},"gameServerKind":{"type":"keyword"},"gameVersion":{"type":"keyword"},"itemInfos":{"type":"nested","properties":{"bullet":{"type":"long"},"createDate":{"type":"date"},"endDate":{"type":"date"},"id":{"type":"keyword"},"timeExpired":{"type":"date"}}},"payout":{"type":"double"},"serviceId":{"type":"keyword"},"sessionId":{"type":"keyword"},"sessionStatus":{"type":"keyword"},"tableId":{"type":"keyword"},"timestamp":{"type":"date"},"totalBullet":{"type":"long"},"userBrand":{"type":"keyword"},"userId":{"type":"keyword"},"userType":{"type":"keyword"},"roomKind":{"type":"keyword"},"winAmount":{"type":"double"},"winloss":{"type":"double"},"zombieId":{"type":"keyword"},"zombieKind":{"type":"keyword"},"displayZombieId":{"type":"keyword"},"logTimeFrame":{"type":"keyword"}}}};
// await initEs('zombie-result-template', 'zombie-result-*', 'zombie-result', zombieMappings, '60s', true, TIME_FRAME_FORMAT.WEEK);

// const zombieLiabilityMappings = {"log":{"properties":{"serviceId":{"type":"keyword"},"exServiceId":{"type":"keyword" },"roomKind":{"type":"keyword"},"userId":{"type":"keyword"},"userType":{"type":"keyword"},"userBrand":{"type":"keyword"},"date":{"type":"date"},"itemId":{"type":"keyword"},"totalBonus":{"type":"long"},"totalUsed":{"type":"long"},"totalExpired":{"type":"long"},"expiredAt":{"type":"date"},"totalRemained":{"type":"long"},"totalYesterdayRemained":{"type":"long"}}}};
// await initEs('zombie-liability-template', 'zombie-liability-*', 'zombie-liability', zombieLiabilityMappings, '60s', true, TIME_FRAME_FORMAT.WEEK);
