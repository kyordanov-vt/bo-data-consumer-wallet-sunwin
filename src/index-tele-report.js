require('dotenv').config();
const cron = require('node-cron');
const moment = require('moment');
const countMessageReport = require('./services/count-message-report');
const telegramClient = require('./utils/telegram-client');
const rngKey = 'rng-result-count-';
const rngSessionKey = 'rng-session-result-count-';
const fishKey = 'fish-result-count-';
const slotKey = 'slot-result-count-';
const cardKey = 'card-result-count-';
const slotDetailKey = 'slot-detail-result-count-';



async function execute() {

    const timeRangeReport = getTimeRangeLast1HourFromNow();

    const totalMessageProduceRng = await countMessageReport.getCountMessageProduceLast1HourFromNow(rngKey);
    const totalMessageProduceFish = await countMessageReport.getCountMessageProduceLast1HourFromNow(fishKey);
    const totalMessageProduceSlot = await countMessageReport.getCountMessageProduceLast1HourFromNow(slotKey);
    const totalMessageProduceSlotDetail = await countMessageReport.getCountMessageProduceLast1HourFromNow(slotDetailKey);
    const totalMessageProduceCard = await countMessageReport.getCountMessageProduceLast1HourFromNow(cardKey);
    const totalMessageProduceRngSession = await countMessageReport.getCountMessageProduceLast1HourFromNow(rngSessionKey);


    
    const message = "Report Count Message: " + timeRangeReport +
        "\n" +
        "Total message produce Rng: " + totalMessageProduceRng +
        "\n" +
        "Total message produce Rng Session: " + totalMessageProduceRngSession +
        "\n" +
        "Total message produce Fish: " + totalMessageProduceFish +
        "\n" +
        "Total message produce Card: " + totalMessageProduceCard +
        "\n" +
        "Total message produce Slot: " + totalMessageProduceSlot +
        "\n" +
        "Total message produce Slot Detail: " + totalMessageProduceSlotDetail
        telegramClient.send(message);
}


function getTimeRangeLast1HourFromNow() {
    let last1Hour = moment().subtract(1, 'hours');
    let timestampFrom = last1Hour.startOf('hour').valueOf();
    let timestampTo = last1Hour.endOf('hour').valueOf();
    return [timestampFrom, timestampTo];
}

cron.schedule('10 * * * *', () => {
    execute();
});
console.log('Start');