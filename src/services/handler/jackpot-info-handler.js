const cron = require('node-cron');
const axios = require('axios');
const { getIndices, UNIT_OF_TIME} = require('../indices-name-service');
const MessageHandler = require('./message-handler');
const NoBufferCommandManager = require('../command/manager/nobuffer-commands-manager');
const JackpotDataUpdateInfoCommand = require('../command/model/jackpot/jackpot-update-info.command')

const logger = require('../../lib/logger');
const config = require('../../config');

const NB_PROCESS_MSG = config.NB_PROCESS_MSG || 50;
const INTERVAL_PROCESS_TIME = config.INTERVAL_PROCESS_TIME || 2000;
const MAX_NUMBER_PROCESS_BATCH = config.MAX_NUMBER_PROCESS_JACKPOT_BATCH || 5;
const DELAY_PROCESS_TIME = config.JACKPOT_DELAY_PROCESS_TIME || 5000;

class JackpotInfoMessageHandler extends MessageHandler{
    constructor() {
        super(new NoBufferCommandManager({
            numberProcessMessages: NB_PROCESS_MSG,
            intervalProcessTime: INTERVAL_PROCESS_TIME,
            maxNumberProcessBatch: MAX_NUMBER_PROCESS_BATCH,
            delayProcessTime: DELAY_PROCESS_TIME,
            name: 'Jackpot Info Command Manager'
        }));
    }

    async start() {
        // cron.schedule(`* * ${config.JACKPOT_INTERVAL_UPDATE_INFO} * * *`, async () => {
        //   this.run(60, 60);
        // })

        cron.schedule(`*/${config.JACKPOT_INTERVAL_UPDATE_INFO} * * * *`, async () => {
          this.run(1, 15);
        })
    }

    async run(unitMinutes, delayMinutes) {
      const now = new Date();
      logger.logInfo('JACKPOT_INTERVAL_UPDATE_INFO in %s at %s', config.JACKPOT_INTERVAL_UPDATE_INFO, now);

      const endTime = now.getTime() - delayMinutes * 60 * 1000;
      const startTime = new Date(endTime - ((config.JACKPOT_INTERVAL_UPDATE_INFO * unitMinutes + delayMinutes) * 1000)).getTime();

      logger.logInfo("Jackpot Info query from %s to %s", new Date(startTime), new Date(endTime));

      const histogramField = 'timestamp';
      const timezone = '+00:00';

      const indices = getIndices(startTime, endTime, UNIT_OF_TIME.WEEK, 'slot-result-');
      const indicesString = indices.join(',');

      const response = await axios.post(`${config.ES_HOST}/${indicesString}/log/_search`, {
          "query": {
            "bool": {
              "must": [
                  {
                      "range": {
                        "timestamp": {
                          "gte": startTime,
                          "lte": endTime
                        }
                      }
                  }
              ],
              "must_not": [],
              "should": []
            }
          },
          "from": 0,
          "size": 0,
          "sort": [],
          "aggs": {
            "by5minutes": {
              "date_histogram": {
                "field": histogramField,
                "interval": "5m",
                "min_doc_count": 0,
                "format": "yyyy-MM-dd_HH-mm",
                "time_zone": timezone,
              },
              "aggs": {
                "byServiceIds": {
                  "terms": {
                    "field": "serviceId"
                  },
                  "aggs": {
                    "byBetIds": {
                      "terms": {
                        "field": "betId"
                      },
                      "aggs": {
                        "ccu": {
                          "cardinality": {
                            "field": "userId"
                          }
                        },
                        "psFinish": {
                          "filter": {
                            "bool": {
                              "must_not": {
                                "term": {
                                  "sessionStatus": "running"
                                }
                              }
                            }
                          },
                        },
                        "totalWin": {
                          "sum": {
                            "field": "totalWinAmount"
                          }
                        },
                        "totalBet": {
                          "sum": {
                            "field": "totalBetAmount"
                          }
                        }
                      }
                    }
                  }
                }
              },
            },
          }
      });

      const data = [];
      (response.data.aggregations.by5minutes.buckets || []).forEach(by5minute => {
        const time = by5minute.key;
        const timeFormat = by5minute.key_as_string;
        (by5minute.byServiceIds.buckets || []).forEach(byServiceId => {
          const serviceId = byServiceId.key;
          (byServiceId.byBetIds.buckets || []).forEach(byBetId => {
            data.push({
              time,
              timeFormat,
              serviceId,
              betId: byBetId.key,
              betIdAlias: byBetId.key,
              ccu: byBetId.ccu.value || 0,
              psNew: byBetId.doc_count || 0,
              psFinish: byBetId.psFinish.doc_count || 0,
              totalBet: byBetId.totalBet.value || 0,
              totalWin: byBetId.totalWin.value || 0,
            })
          })
        })
      });

      const commands = data.map((jackpotData) => new JackpotDataUpdateInfoCommand({ data: jackpotData }));
      this.commandManager.push(commands);
    }

    async processData(gameresult, rawMsg) {
        logger.logDebug(`Jackpot Info handler received new message %j`, gameresult);
    };
}

module.exports = JackpotInfoMessageHandler;