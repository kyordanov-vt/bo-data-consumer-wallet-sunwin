require('dotenv').config();
const config = require('./config');
const cron = require('node-cron');
const moment = require('moment');
const countMessageReport = require('./services/count-message-report');
const telegramClient = require('./lib/telegram');
const logger = require('./lib/logger');

const rngKey = 'rng-result-count-';
const rngSessionKey = 'rng-session-result-count-';
const fishKey = 'fish-result-count-';
const slotKey = 'slot-result-count-';
const cardKey = 'card-result-count-';
const slotDetailKey = 'slot-detail-result-count-';
const walletKey = 'wallet-result-count-';
const esClient = require('./lib/elastic').getESClient();;

const UNIT_OF_TIME = {
    DATE  : 'date',
    WEEK  : 'week',
    MONTH : 'month',
  };
const UNIT_TIME_MOMENT_FORMAT_MAP = {
    [UNIT_OF_TIME.DATE]  : {
      ADD      : 'days',
      OUTPUT   : 'YYYYMMDD'
    },
    [UNIT_OF_TIME.WEEK]  : {
      ADD      : 'weeks',
      OUTPUT   : 'YYYYWW'
    },
    [UNIT_OF_TIME.MONTH] : {
      ADD      : 'months',
      OUTPUT   : 'YYYYMM'
    },
  };


async function execute() {

    const timeRangeReport = getTimeRangeLast1HourFromNow();

    const totalMessageProduceRng = await countMessageReport.getCountMessageProduceLast1HourFromNow(rngKey) || 0;
    const totalMessageProduceFish = await countMessageReport.getCountMessageProduceLast1HourFromNow(fishKey) || 0;
    const totalMessageProduceSlot = await countMessageReport.getCountMessageProduceLast1HourFromNow(slotKey) || 0;
    const totalMessageProduceSlotDetail = await countMessageReport.getCountMessageProduceLast1HourFromNow(slotDetailKey) || 0;
    const totalMessageProduceCard = await countMessageReport.getCountMessageProduceLast1HourFromNow(cardKey) || 0;
    const totalMessageProduceRngSession = await countMessageReport.getCountMessageProduceLast1HourFromNow(rngSessionKey) || 0;
    const totalMessageProduceWallet = await countMessageReport.getCountMessageProduceLast1HourFromNow(walletKey) || 0;

    let indexRNG = getIndices(timeRangeReport[0],timeRangeReport[1],'week','rng-result');
    let indexFish = getIndices(timeRangeReport[0],timeRangeReport[1],'week','fish-result');
    let indexSlot = getIndices(timeRangeReport[0],timeRangeReport[1],'week','slot-result');
    let indexSlotDetail = getIndices(timeRangeReport[0],timeRangeReport[1],'week','slot-detail-result');
    let indexCard = getIndices(timeRangeReport[0],timeRangeReport[1],'week','card-result');
    let indexRngSession = getIndices(timeRangeReport[0],timeRangeReport[1],'week','rng-session-result');
    let indexWallet = getIndices(timeRangeReport[0],timeRangeReport[1],'week','wallet-ticket');

    let rngQuery = buildCommonQuery(timeRangeReport[0],timeRangeReport[1],"sessionEndTime");
    let fishQuery = buildCommonQuery(timeRangeReport[0],timeRangeReport[1],"timestamp");
    let slotQuery = buildCommonQuery(timeRangeReport[0],timeRangeReport[1],"timestamp");
    let slotDetailQuery = buildCommonQuery(timeRangeReport[0],timeRangeReport[1],"timestamp");
    let cardQuery = buildCommonQuery(timeRangeReport[0],timeRangeReport[1],"timestamp");
    let rngSessionQuery = buildCommonQuery(timeRangeReport[0],timeRangeReport[1],"endTime");
    let walletQuery = buildCommonQuery(timeRangeReport[0],timeRangeReport[1],"session_timestamp");

    logger.logDebug('rngQuery: %j', rngQuery);
    let responseRNG = await esClient.search({
        index: indexRNG,
        body: rngQuery
    })

    logger.logDebug('fishQuery: %j', fishQuery);
    let responseFish = await esClient.search({
      index: indexFish,
      body: fishQuery
    })

    logger.logDebug('slotQuery: %j', slotQuery);
    let responseSlot = await esClient.search({
      index: indexSlot,
      body: slotQuery
    })

    logger.logDebug('slotDetailQuery: %j', slotDetailQuery);
    let responseSlotDetail = await esClient.search({
      index: indexSlotDetail,
      body: slotDetailQuery
    })

    logger.logDebug('cardQuery: %j', cardQuery);
    let responseCard = await esClient.search({
      index: indexCard,
      body: cardQuery
    })

    logger.logDebug('rngSessionQuery: %j', rngSessionQuery);
    let responseRngSession = await esClient.search({
      index: indexRngSession,
      body: rngSessionQuery
    })

    logger.logDebug('walletQuery: %j', walletQuery);
    let responseWallet = await esClient.search({
      index: indexWallet,
      body: walletQuery
    })

    let messageInsertRNG = responseRNG.body.hits.total;
    let messageInsertRNGSession = responseRngSession.body.hits.total;
    let messageInsertSlot = responseSlot.body.hits.total;
    let messageInsertSlotDetail = responseSlotDetail.body.hits.total;
    let messageInsertCard = responseCard.body.hits.total;
    let messageInsertFish = responseFish.body.hits.total;
    let messageInsertWallet= responseWallet.body.hits.total;

    
    const message = 
        "============================" +
        "\nReport Count Message: " + timeRangeReport +
        "\n" +
        "RNG produce: " + totalMessageProduceRng +
        "\n" +
        "RNG inserted: " + messageInsertRNG +
        "\n" +
        "\n" +
        "RNG Session produce: " + totalMessageProduceRngSession +
        "\n" +
        "RNG Session inserted: " + messageInsertRNGSession +
        "\n" +
        "\n" +
        "Fish produce: " + totalMessageProduceFish +
        "\n" +
        "Fish inserted: " + messageInsertFish +
        "\n" +
        "\n" +
        "Card produce: " + totalMessageProduceCard +
        "\n" +
        "Card inserted: " + messageInsertCard +
        "\n" +
        "\n" +
        "Slot produce: " + totalMessageProduceSlot +
        "\n" +
        "Slot inserted: " + messageInsertSlot +
        "\n" +
        "\n" +
        "Slot Detail produce: " + totalMessageProduceSlotDetail +
        "\n" +
        "Slot Detail inserted: " + messageInsertSlotDetail +
        "\n" +
        "\n" +
        "Wallet produce: " + totalMessageProduceWallet +
        "\n" +
        "Wallet inserted: " + messageInsertWallet +
        "\n";

        telegramClient.sendMessage(config.TELEGRAM_USER_ID, message);;
}


function getTimeRangeLast1HourFromNow() {
    let last1Hour = moment().subtract(1, 'hours');
    let timestampFrom = last1Hour.startOf('hour').valueOf();
    let timestampTo = last1Hour.endOf('hour').valueOf();
    return [timestampFrom, timestampTo];
}

cron.schedule('30 * * * *', () => {
    execute();
});
console.log('Start');
function getIndices(startDate, endDate, unitOfTime, indexPrimary) {
    const indices = [];
    const momentAddFormat = UNIT_TIME_MOMENT_FORMAT_MAP[UNIT_OF_TIME.DATE].ADD;
    const momentOutputFormat = UNIT_TIME_MOMENT_FORMAT_MAP[unitOfTime].OUTPUT;
    const pushIndex = (date) => {
        let index;
        if (unitOfTime === UNIT_OF_TIME.WEEK && date.format('MM') === '01' && date.format('WW') > '05') {
            const dateOutputFormat = momentOutputFormat.replace('WW', '00');  
            index = `${indexPrimary}-${date.format(dateOutputFormat)}`;
        } else {
            index = `${indexPrimary}-${date.format(momentOutputFormat)}`;
        }

        if (!indices.includes(index)) {
          indices.push(index);
        }
    };
  
    if (startDate && endDate && startDate !== 'all' && endDate !== 'all') {
      let startDateUTC = moment(startDate).utc();
      let endDateUTC = moment(endDate).utc();
  
      pushIndex(startDateUTC);
  
      while (startDateUTC.add(1, momentAddFormat).diff(endDateUTC, 'date') < 0) {
        pushIndex(startDateUTC);
      }
  
      pushIndex(endDateUTC);
    } else {
      indices.push(indexPrimary);
    }
    return indices;
}

function buildCommonQuery(startTime, endTime, timeField){
    let timeObj = {
        [timeField]:{
            "gte": startTime,
            "lte": endTime
        }
    }
    let query = {
        "query": {
            "bool": {
                "must": [
                    {
                        "range": timeObj
                    }
                ],
                "must_not": [],
                "should": []
            }
        },
        "from": 0,
        "size": 0,
        "sort": [],
        "aggs": {}
    }
    return query
}