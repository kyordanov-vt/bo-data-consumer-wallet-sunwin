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

// new Rule Boris
// Ticket BO-617
// boris - command

// win boris
const mes = {
  message: {
    ver: 1,
    cat: "fish",
    sId: "ktf_1988",
    iId: "1988",
    svId: "61220",
    act: "Bet",
    uId: "ktek_user1000",
    dn: "DDarkness",
    uTp: "USER",
    gKd: "3",
    dId: "61220_1",
    psId: "47d64ad4-ed9e-4b32-9ea4-22723d322142",
    lTp: "BorisEndSession",
    cont: {
      meta: { boris: { listCurrentItems: [1, 2, 3, 4, 5, 6, 7] } },
      walletAmt: 9902589900,
      wAmt: 0,
      jpAmt: 30302000,
      fKd: 63,
      status: "WIN",
      tiUtc: 1632309882472,
      items: [],
      jpInf: [
        { jpId: "TPDD1988_JP_GRAND", jpAmt: 30302000, wti: 1632309882000 },
      ],
      cWallet: 9902589900,
      cJPAmt: 30302000,
    },
    kafkaInfo: { topic: "staging-fish-v2", partition: 0, offset: "21161608" },
  },
};

// not win boris
const mes2 = {
  message: {
    ver: 1,
    cat: "fish",
    sId: "ktf_1988",
    iId: "1988",
    svId: "61200",
    act: "Bet",
    uId: "ktek_user1111",
    dn: "Ktek U.1111",
    uTp: "USER",
    gKd: "3",
    dId: "61200_1",
    psId: "20a0cfb3-3103-4a46-b5b7-38a80ea1eb38",
    lTp: "BorisEndSession",
    cont: {
      meta: { boris: { listCurrentItems: [1, 2, 3, 4, 5, 7] } },
      walletAmt: 951381200,
      wAmt: 0,
      jpAmt: 0,
      fKd: 63,
      status: "WIN",
      tiUtc: 1632304925075,
      items: [],
      jpInf: [],
      cWallet: 951381200,
      cJPAmt: 45243160,
    },
    kafkaInfo: { topic: "staging-fish-v2", partition: 0, offset: "21161064" },
  },
};
  
new FishMessageHandler().processData(mes.message, mes)


