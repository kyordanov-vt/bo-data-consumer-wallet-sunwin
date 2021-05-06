require('dotenv').config({path: `${__dirname}/../../../.env`});
const SubscribeLog = require('../../source/subscribe-log-kafka-class');
const FishMessageHandler = require('../../services/handler/fish-handler');

const config = require('../../config');
const serverReload = require('../../lib/server')(config.FISH_SERVER_PORT);

// fish
// const fishSubscribeLog = new SubscribeLog(
//     'fish',
//     new FishMessageHandler(), 
//     config.SOURCE_KAFKA_FISH_TOPICS, 
//     config.FISH_CONSUMER_GROUP_ID || 'subscribe-tracking-fish-result-es-1',
//     config.MAX_NB_MSG,
//     ['fish'],
//     ['ktf_1'],
//     [],
//     'bo-forward-retry'
// );
// serverReload.addHandler(fishSubscribeLog);
// fishSubscribeLog.start();

// Command 
// Command: boom
// const msg = 
// Command: lazer
// const msg = 

// SkillResult
// const msg = { "logType": "GameResult","requestType": "SkillResult","category": "fish","service": "ktf_1999","internal": "1999","action": "Bet","logInfo": { "result": { "betAmount": 0,"skillBetId": 10,"skillBetAmount": 100,"skillEffect": "Lazer","fishKind": 27,"fishes": [ { "winAmount": 200,"payout": 2,"fishId": 722,"fishKind": 0,"status": "win","randNumber": 28082824,"ratioWin": 100000000},{ "winAmount": 300,"payout": 3,"fishId": 723,"fishKind": 1,"status": "win","randNumber": 81671563,"ratioWin": 100000000},{ "winAmount": 500,"payout": 5,"fishId": 735,"fishKind": 3,"status": "win","randNumber": 87294713,"ratioWin": 100000000},{ "winAmount": 600,"payout": 6,"fishId": 687,"fishKind": 4,"status": "win","randNumber": 33275167,"ratioWin": 100000000},{ "winAmount": 600,"payout": 6,"fishId": 726,"fishKind": 4,"status": "win","randNumber": 50887117,"ratioWin": 100000000},{ "winAmount": 600,"payout": 6,"fishId": 691,"fishKind": 4,"status": "win","randNumber": 19598965,"ratioWin": 100000000},{ "winAmount": 800,"payout": 8,"fishId": 694,"fishKind": 6,"status": "win","randNumber": 54340249,"ratioWin": 100000000},{ "winAmount": 800,"payout": 8,"fishId": 695,"fishKind": 6,"status": "win","randNumber": 90650040,"ratioWin": 100000000},{ "winAmount": 800,"payout": 8,"fishId": 697,"fishKind": 6,"status": "win","randNumber": 58818972,"ratioWin": 100000000},{ "winAmount": 800,"payout": 8,"fishId": 693,"fishKind": 6,"status": "win","randNumber": 24443889,"ratioWin": 100000000},{ "winAmount": 1000,"payout": 10,"fishId": 699,"fishKind": 8,"status": "win","randNumber": 15446004,"ratioWin": 100000000},{ "winAmount": 1000,"payout": 10,"fishId": 701,"fishKind": 8,"status": "win","randNumber": 25967647,"ratioWin": 100000000},{ "winAmount": 1000,"payout": 10,"fishId": 720,"fishKind": 8,"status": "win","randNumber": 45724389,"ratioWin": 100000000},{ "winAmount": 1800,"payout": 18,"fishId": 707,"fishKind": 11,"status": "win","randNumber": 28865413,"ratioWin": 100000000},{ "winAmount": 3000,"payout": 30,"fishId": 711,"fishKind": 14,"status": "win","randNumber": 89162359,"ratioWin": 10945946},{ "winAmount": 3000,"payout": 30,"fishId": 712,"fishKind": 14,"status": "win","randNumber": 23795977,"ratioWin": 10945946},{ "winAmount": 3000,"payout": 30,"fishId": 710,"fishKind": 14,"status": "win","randNumber": 74365857,"ratioWin": 10945946},{ "winAmount": 3000,"payout": 30,"fishId": 709,"fishKind": 14,"status": "win","randNumber": 25437781,"ratioWin": 10945946},{ "winAmount": 6000,"payout": 60,"fishId": 717,"fishKind": 20,"status": "win","randNumber": 50163480,"ratioWin": 10945946},{ "winAmount": 18000,"payout": 180,"fishId": 714,"fishKind": 22,"status": "win","randNumber": 44895386,"ratioWin": 10945946},{ "winAmount": 18000,"payout": 180,"fishId": 713,"fishKind": 22,"status": "win","randNumber": 69236723,"ratioWin": 10945946},{ "winAmount": 20000,"payout": 200,"fishId": 718,"fishKind": 20,"status": "win","randNumber": 93108635,"ratioWin": 10945946},{ "winAmount": 900,"payout": 9,"fishId": 747,"fishKind": 7,"status": "win","randNumber": 81671540,"ratioWin": 100000000},{ "winAmount": 200,"payout": 2,"fishId": 748,"fishKind": 0,"status": "win","randNumber": 49529192,"ratioWin": 100000000}],"gameServerKind": "1","desk": "c0cfc4bf-2491-4884-8f99-a5dbdd37cf70","winAmount": 85900,"bulletID2": "020b0374-34d0-4130-80a9-46a1334098dd","ticketId2": "020b0374-34d0-4130-80a9-46a1334098dd","status": "win","isAuto": false}},"playSessionId": "33786899-faaa-4912-a54e-269e32b7b302","userId": "ktek_user1112","userType": "USER","timeUTC": 1610617374057,"kafkaInfo": { "key": "default","offset": 2530163621,"partition": 0,"timestamp": 1610617374057,"topic": "staging-fish"}}
// new FishMessageHandler().processData(msg, {msg});