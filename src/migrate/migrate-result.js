require('dotenv').config();
const esClient = require('../lib/elastic').getGamResultESClient();
const telegram = require('../lib/telegram');
const rngHandler = require('../services/rng-handler');
const slotHandler = require('../services/slot-handler');
const cardHandler = require('../services/card-handler');
const fishHandler = require('../services/fish-handler');
const battleHandler = require('../services/battle-handler');
const config = require('../config');

const NUMBER_MAX_MSG = 20000;
const moment = require('moment-timezone');

let orginFromDate = fromDate = 1603846800000; // 28/10/2020, 08:00:00
let originToDate = toDate = 1603897200000; // 28/10/2020, 22:00:00


const MAPPING_HANDLER = {
    rng : rngHandler,
    slot : slotHandler,
    card : cardHandler,
    fish : fishHandler,
    battle : battleHandler
}

let type = ''; step = 100000;
let size = 5000;

rngHandler.setCommitMessage(()=>{});
rngHandler.setEmitErrorMessage(()=>{});
slotHandler.setCommitMessage(()=>{});
slotHandler.setEmitErrorMessage(()=>{});
cardHandler.setCommitMessage(()=>{});
cardHandler.setEmitErrorMessage(()=>{});
fishHandler.setCommitMessage(()=>{});
fishHandler.setEmitErrorMessage(()=>{});
battleHandler.setCommitMessage(()=>{});
battleHandler.setEmitErrorMessage(()=>{});

async function execute(newType,newStep, newFromDate, newToDate, newSize) {
    try {
        type = newType || type;
        step = newStep || step;
        fromDate = newFromDate || fromDate;
        toDate = newToDate || toDate;
        size = newSize || size;

        // MAPPING_HANDLER.start();
        let handler = MAPPING_HANDLER[type]
        while (fromDate < toDate) {
            console.log("------Migrate %s-------", type);
            console.log(
                "fromDate : %s -> toDate : %s",
                moment(fromDate).tz("Asia/Ho_Chi_Minh").format("YYYY-MM-DD HH:mm:ss"),
                moment(toDate).tz("Asia/Ho_Chi_Minh").format("YYYY-MM-DD HH:mm:ss")
            );
            await migrate(fromDate, fromDate + step, type,handler);
            fromDate += step;
        } 

        handler.stop();
    } catch (err) {
        console.error('%s', err);
        console.error('%j', err);
        telegram.sendMessage('Migrate Top winner from BO has error. Stop process.');
        setTimeout( () => {
            process.exit(0);
        }, 3000);
    }
    
}

const migrate = async (fromDate, toDate, type, handler) => {
    let from = 0;
    let total = from + size
    while (from < total) {
        if (handler.getNbOfMessages() >= NUMBER_MAX_MSG){
            console.log('delay');
            await delay(500);
            continue;
        }
        const queryBody = getQueryEs(type, from, size, fromDate, toDate);
        // console.log('%j', queryBody);
        let response = await esClient.search(queryBody);
        if (response.statusCode == 200) {
            if (response.body._shards && response.body._shards.failed > 0) {
                throw response.body;
            }
            total = response.body.hits.total;
            response.body.hits.hits
                .map(source => {
                    return source._source;
                })
                .forEach(async (message) => {
                    let rawMsg = { message };
                    message.category = type;
                    handler.processData(message, rawMsg);
                });
            console.log("------Process Query-------", type);
            console.log(
                "fromDate : %s -> toDate : %s",
                moment(fromDate).tz("Asia/Ho_Chi_Minh").format("YYYY-MM-DD HH:mm:ss"),
                moment(toDate).tz("Asia/Ho_Chi_Minh").format("YYYY-MM-DD HH:mm:ss")
            );
            console.log(
                "from : %s - total: %s",
                from,
                total
            );
            from += size;
        }
    }
}

function getQueryEs(type,from, size, fromDate, toDate) {
    switch (type) {
        case 'slot' :
            return { ignore_unavailable : true, index : 'staging-gameresult', body : {"query":{"bool":{"must":[{"range":{"timeUTC":{"gte":fromDate,"lt":toDate}}}],"must_not":[],"should":[]}},"from":from,"size":size,"sort":[],"aggs":{}}};
        case 'rng' :
            return { ignore_unavailable : true, index : 'staging-gameresult', body : {"query":{"bool":{"must":[{"range":{"timeUTC":{"gte":fromDate,"lt":toDate}}}],"must_not":[],"should":[]}},"from":from,"size":size,"sort":[],"aggs":{}}};
        case 'card' :
            return { ignore_unavailable : true, index : 'staging-gameresult', body : {"query":{"bool":{"must":[{"range":{"timeUTC":{"gte":fromDate,"lt":toDate}}}],"must_not":[],"should":[]}},"from":from,"size":size,"sort":[],"aggs":{}}};
        case 'fish' :
            return { ignore_unavailable : true, index : 'staging-gameresult', body : {"query":{"bool":{"must":[{"range":{"timeUTC":{"gte":fromDate,"lt":toDate}}}],"must_not":[],"should":[]}},"from":from,"size":size,"sort":[],"aggs":{}}};
        case 'battle' :
            return { ignore_unavailable : true, index : 'staging-gameresult', body : {"query":{"bool":{"must":[{"range":{"timeUTC":{"gte":fromDate,"lt":toDate}}}],"must_not":[],"should":[]}},"from":from,"size":size,"sort":[],"aggs":{}}};
        default : 
            return null;
    }
}

function delay(timeout) {
    return new Promise( resolve => {
        setTimeout( () => {
            resolve();
        }, timeout);
    })
}

async function run () {
    fromDate = orginFromDate;
    toDate = originToDate;
    type = 'slot'; step = 1800000;
    await execute(type, step, orginFromDate, originToDate, 5000);

    fromDate = orginFromDate;
    toDate = originToDate;
    type = 'rng'; step = 100000;
    await execute(type, step, orginFromDate, originToDate, 50);

    fromDate = orginFromDate;
    toDate = originToDate;
    type = 'card'; step = 100000;
    await execute(type, step, orginFromDate, originToDate, 100);

    // fromDate = orginFromDate;
    // toDate = originToDate;
    // type = 'fish'; step = 100000;
    // await execute(type,step,fromDate,toDate);

    console.log('Done');
}

run();


// async function run(){

// }

// module.exports = {
//     execute
// }