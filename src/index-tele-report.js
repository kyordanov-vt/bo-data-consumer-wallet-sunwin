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
const  esClient = require('./lib/elastic').getESClient();;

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

    const totalMessageProduceRng = await countMessageReport.getCountMessageProduceLast1HourFromNow(rngKey);
    const totalMessageProduceFish = await countMessageReport.getCountMessageProduceLast1HourFromNow(fishKey);
    const totalMessageProduceSlot = await countMessageReport.getCountMessageProduceLast1HourFromNow(slotKey);
    const totalMessageProduceSlotDetail = await countMessageReport.getCountMessageProduceLast1HourFromNow(slotDetailKey);
    const totalMessageProduceCard = await countMessageReport.getCountMessageProduceLast1HourFromNow(cardKey);
    const totalMessageProduceRngSession = await countMessageReport.getCountMessageProduceLast1HourFromNow(rngSessionKey);
    let indexRNG = getIndices(timeRangeReport[0],timeRangeReport[1],'week','rng-result');
    let indexFish = getIndices(timeRangeReport[0],timeRangeReport[1],'week','fish-result');
    let indexSlot = getIndices(timeRangeReport[0],timeRangeReport[1],'week','slot-result');
    let indexSlotDetail = getIndices(timeRangeReport[0],timeRangeReport[1],'week','slot-detail-result');
    let indexCard = getIndices(timeRangeReport[0],timeRangeReport[1],'week','card-result');
    let indexRngSession = getIndices(timeRangeReport[0],timeRangeReport[1],'week','rng-session-result');

    let rngQuery = buildCommonQuery(timeRangeReport[0],timeRangeReport[1],"sessionEndTime");
    let fishQuery = buildCommonQuery(timeRangeReport[0],timeRangeReport[1],"timestamp");
    let slotQuery = buildCommonQuery(timeRangeReport[0],timeRangeReport[1],"timestamp");
    let slotDetailQuery = buildCommonQuery(timeRangeReport[0],timeRangeReport[1],"timestamp");
    let cardQuery = buildCommonQuery(timeRangeReport[0],timeRangeReport[1],"timestamp");
    let rngSessionQuery = buildCommonQuery(timeRangeReport[0],timeRangeReport[1],"endTime");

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
      index:indexSlotDetail,
      body: slotDetailQuery
    })

    logger.logDebug('cardQuery: %j', cardQuery);
    let responseCard = await esClient.search({
      index:indexCard,
      body: cardQuery
    })

    logger.logDebug('rngSessionQuery: %j', rngSessionQuery);
    let responseRngSession = await esClient.search({
      index:indexRngSession,
      body: rngSessionQuery
    })
    let messageInsertRNG = responseRNG.body.hits.total
    let messageInsertRNGSession = responseRngSession.body.hits.total
    let messageInsertSlot = responseSlot.body.hits.total
    let messageInsertSlotDetail = responseSlotDetail.body.hits.total
    let messageInsertCard = responseCard.body.hits.total
    let messageInsertFish = responseFish.body.hits.total

    
    const message = 
        "============================" +
        "Report Count Message: " + timeRangeReport +
        "\n" +
        "Total message produce Rng: " + totalMessageProduceRng +
        "\n" +
        "Total message insert Rng: " + messageInsertRNG +
        "\n" +
        "\n" +
        "Total message produce Rng Session: " + totalMessageProduceRngSession +
        "\n" +
        "Total message insert Rng Session: " + messageInsertRNGSession +
        "\n" +
        "\n" +
        "Total message produce Fish: " + totalMessageProduceFish +
        "\n" +
        "Total message insert Fish: " + messageInsertFish +
        "\n" +
        "\n" +
        "Total message produce Card: " + totalMessageProduceCard +
        "\n" +
        "Total message insert Card: " + messageInsertCard +
        "\n" +
        "\n" +
        "Total message produce Slot: " + totalMessageProduceSlot +
        "\n" +
        "Total message insert Slot: " + messageInsertSlot +
        "\n" +
        "\n" +
        "Total message produce Slot Detail: " + totalMessageProduceSlotDetail +
        "\n" +
        "Total message insert Slot Detai;: " + messageInsertSlotDetail +
        "\n"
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
    let indices = [];
    const momentAddFormat = UNIT_TIME_MOMENT_FORMAT_MAP[unitOfTime].ADD;
    const momentOutputFormat = UNIT_TIME_MOMENT_FORMAT_MAP[unitOfTime].OUTPUT;
    const pushIndex = (date) => {
      const index = `${indexPrimary}-${date.format(momentOutputFormat)}`;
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