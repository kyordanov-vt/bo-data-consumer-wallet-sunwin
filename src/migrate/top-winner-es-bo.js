require('dotenv').config();
const esClient = require('../lib/elastic').getESClient();
const telegram = require('../lib/telegram');
const topWinnerHandler = require('../services/top-winner-handler-es-migrate');
const NUMBER_MAX_MSG = 20000;
const moment = require('moment-timezone');

let orginFromDate = fromDate = 1596214800000; // 08/01/2020, 00:00:00
let originToDate = toDate = 1598893199999; // 08/31/2020, 23:59:59

const size = 5000;

let type = ''; step = 100000;

topWinnerHandler.setCommitMessage(() => { });
topWinnerHandler.setEmitErrorMessage(() => { });

async function execute(newType, newStep, newFromDate, newToDate) {
    try {
        type = newType || type;
        step = newStep || step;
        fromDate = newFromDate || fromDate;
        toDate = newToDate || toDate;
        
        while (fromDate < toDate) {
            console.log("------Migrate %s-------", type);
            console.log(
                "fromDate : %s -> toDate : %s",
                moment(fromDate).tz("Asia/Ho_Chi_Minh").format("YYYY-MM-DD HH:mm:ss"),
                moment(toDate).tz("Asia/Ho_Chi_Minh").format("YYYY-MM-DD HH:mm:ss")
            );
            await migrate(fromDate, fromDate + step, type);
            fromDate += step;
        } 
    } catch (err) {
        console.error('%s', err);
        console.error('%j', err);
        telegram.sendMessage('Migrate Top winner from BO has error. Stop process.');
        setTimeout( () => {
            process.exit(0);
        }, 3000);
    }
    
}

const migrate = async (fromDate, toDate, type) => {
    let from = 0;
    let total = from + size
    while (from < total) {
        if (topWinnerHandler.getNbOfMessages() >= NUMBER_MAX_MSG){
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
                    if (source._id == 'ktek_user1030-86bd94548d8b4202b7e4c084f41693ed') {
                        console.log('%j', source._source);
                    }
                    return source._source;
                })
                .forEach(async (message) => {
                    let rawMsg = { message };
                    message.category = type;
                    topWinnerHandler.processData(message, rawMsg);
                });
            console.log("------Process Query-------");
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

function getQueryEs(type, from, size, fromDate, toDate) {
    switch (type) {
        case 'slot' :
            return { ignore_unavailable : true, index : 'slot-result-202031,slot-result-202032,slot-result-202033,slot-result-202034,slot-result-202035,slot-result-202036', body : {"query":{"bool":{"must":[{"range":{"timestamp":{"gte":fromDate,"lt":toDate}}}],"must_not":[],"should":[]}},"from":from,"size":size,"sort":[],"aggs":{}}};
        case 'rng' :
            return { ignore_unavailable : true, index : 'rng-result-202031,rng-result-202032,rng-result-202033,rng-result-202034,rng-result-202035,rng-result-202036', body : {"query":{"bool":{"must":[{"range":{"sessionEndTime":{"gte":fromDate,"lt":toDate}}}],"must_not":[],"should":[]}},"from":from,"size":size,"sort":[],"aggs":{}}};
        case 'card' :
            return { ignore_unavailable : true, index : 'card-result-202031,card-result-202032,card-result-202033,card-result-202034,card-result-202035,card-result-202036', body : {"query":{"bool":{"must":[{"range":{"endTime":{"gte":fromDate,"lt":toDate}}}],"must_not":[],"should":[]}},"from":from,"size":size,"sort":[],"aggs":{}}};
        case 'fish' :
            return { ignore_unavailable : true, index : 'fish-result-202031,fish-result-202032,fish-result-202033,fish-result-202034,fish-result-202035,fish-result-202036', body : {"query":{"bool":{"must":[{"range":{"timestamp":{"gte":fromDate,"lt":toDate}}}],"must_not":[],"should":[]}},"from":from,"size":size,"sort":[],"aggs":{}}};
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

/*
async function run () {
    fromDate = orginFromDate;
    toDate = originToDate;
    type = 'slot'; step = 1800000;
    await execute(type);

    fromDate = orginFromDate;
    toDate = originToDate;
    type = 'rng'; step = 1800000;
    await execute(type);

    fromDate = orginFromDate;
    toDate = originToDate;
    type = 'card'; step = 1800000;
    await execute(type);

    fromDate = orginFromDate;
    toDate = originToDate;
    type = 'fish'; step = 100000;
    await execute(type);

    topWinnerHandler.stop( () => {
        console.log("Migrate done.");
    })
}

run();

*/

module.exports = {
    execute
}