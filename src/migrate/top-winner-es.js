const esClient = require('../lib/elastic').getGamResultESClient();;
const topWinnerHandler = require('../../src/services/top-winner-handler-es')
const NUMBER_MAX_MSG = 10000;
const moment = require('moment-timezone');

let fromDate = 1596214800000;// 08/01/2020, 00:00:00
let toDate = 1598288399999; // 08/24/2020, 23:59:59
const size = 5000;

const index = 'staging-gameresult';

const step = 10000000;

topWinnerHandler.setCommitMessage(() => { });
topWinnerHandler.setEmitErrorMessage(() => { });

async function execute() {
    while (fromDate < toDate) {
        console.log('Start fromDate: ', fromDate, ' toDate: ', fromDate + step);
        await migrate(fromDate, fromDate + step);
        fromDate += step;
    }
}

const migrate = async (fromDate, toDate) => {
    let from = 0;
    let total = from + size
    while (from < total) {
        if (topWinnerHandler.getNbOfMessages() >= NUMBER_MAX_MSG){
            console.log('delay');
            await delay(1000);
            continue;
        }
        const queryBody = {
            index,
            body: {
                "query": {
                    "bool": {
                        "must": [
                            {
                                "range": {
                                    "timeUTC": {
                                        "gte": fromDate,
                                        "lte": toDate
                                    }
                                }
                            }
                        ],
                        "must_not": [
                        ],
                        "should": []
                    }
                },
                "from": from,
                "size": size,
                "sort": [{ "timeUTC": "asc" }],
                "aggs": {}
            }
        };
        try {
            let response = await esClient.search(queryBody);
            if (response.statusCode == 200) {
                total = response.body.hits.total;
                response.body.hits.hits
                    .map(source => {
                        return source._source;
                    })
                    .forEach(async (message) => {
                        let rawMsg = { message };
                        topWinnerHandler.processData(message, rawMsg)
                    });
                from += size;
                console.log("------Process Query-------");
                console.log(
                "fromDate : %s -> toDate : %s",
                moment(fromDate).format("YYYY-MM-DD HH:mm:ss"),
                moment(toDate).format("YYYY-MM-DD HH:mm:ss")
                );
                console.log(
                "from : %s - total: %s",
                from,
                total
            );
            }
        } catch (err) {
            console.log(err);
        }
    }
}

function delay(timeout) {
    return new Promise( resolve => {
        setTimeout( () => {
            resolve();
        }, timeout);
    })
}

execute();