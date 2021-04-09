require('dotenv').config();
const esClient = require('../lib/elastic').getESClient();
const telegram = require('../lib/telegram');
const topWinnerHandler = require('../services/handler/top-winner-handler-es-migrate');
const NUMBER_MAX_MSG = 20000;
const moment = require('moment-timezone');

let type = '';
let step = 100000;
const size = 5000;

topWinnerHandler.setCommitMessage(() => { });
topWinnerHandler.setEmitErrorMessage(() => { });

async function execute(newType, newStep, newFromDate, newToDate, newServiceIds = []) {
  try {
    type = newType || type;
    step = newStep || step;
    fromDate = newFromDate || fromDate;
    toDate = newToDate || toDate;

    topWinnerHandler.start();

    while (fromDate < toDate) {
      console.log("------Migrate %s-------", type);
      console.log(
        "fromDate : %s -> toDate : %s",
        moment(fromDate).tz("Asia/Ho_Chi_Minh").format("YYYY-MM-DD HH:mm:ss"),
        moment(toDate).tz("Asia/Ho_Chi_Minh").format("YYYY-MM-DD HH:mm:ss")
      );

      await migrate(fromDate, fromDate + step, type, newServiceIds);

      fromDate += step;
    }

    topWinnerHandler.stop(() => {
      console.log('Done');
    });
  } catch (err) {
    console.error('%s', err);
    console.error('%j', err);

    telegram.sendMessage('Migrate Top winner from BO has error. Stop process.');

    setTimeout(() => {
      process.exit(0);
    }, 3000);
  }

}

const migrate = async (fromDate, toDate, type, serviceIds) => {
  let from = 0;
  let total = from + size;

  while (from < total) {
    if (topWinnerHandler.getNbOfMessages() >= NUMBER_MAX_MSG) {
      console.log('delay due to pending message:', topWinnerHandler.getNbOfMessages());
      await delay(500);
      continue;
    } else {
      console.log('Pending message:', topWinnerHandler.getNbOfMessages());
    }

    const queryBody = getQueryEs(type, from, size, fromDate, toDate, serviceIds);

    if (serviceIds && serviceIds.length > 0) {
      queryBody.body.query.bool.must.push({
        terms: {
          serviceId: serviceIds
        }
      });
    }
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
    case 'chess':
      return {
        ignore_unavailable: true,
        index: getESIndicesByWeek('chess-result', fromDate, toDate),
        body: {
          query: {
            bool: {
              must: [
                {
                  range: {
                    sessionStartTime: {
                      gte: fromDate,
                      lte: toDate,
                    },
                  },
                },
              ],
              must_not: [],
              should: []
            },
          },
          from: from,
          size: size,
          sort: [],
          aggs: {},
        },
      };
    default:
      return null;
  }
}

function getESIndicesByWeek(prefix, fromDate, toDate) {
  let indices = [];

  while (fromDate < toDate) {
    indices.push(`${prefix}-${moment(fromDate).format('YYYYWW')}`);
    fromDate += 7 * 24 * 60 * 60 * 1000;
  }

  let lastIndex = `${prefix}-${moment(toDate).format('YYYYWW')}`;

  if (!indices.includes(lastIndex)) {
    indices.push(lastIndex);
  }

  return indices.join(',');
}

function delay(timeout) {
  return new Promise(resolve => {
    setTimeout(() => {
      resolve();
    }, timeout);
  })
}

module.exports = {
  execute
};
