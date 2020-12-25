const cron = require('node-cron');
const MessageHandler = require('./message-handler');
const NoBufferCommandManager = require('../command/manager/nobuffer-commands-manager');
const JackpotDataCommand = require('../command/model/jackpot/jackpot.command');

const logger = require('../../lib/logger');
const config = require('../../config');
const jackpotGrpc = require('../../lib/grpc/jackpot-service/jackpot-grpc');
const jackpotMapping = require('./jackpot-mapping');

const NB_PROCESS_MSG = config.NB_PROCESS_MSG || 50;
const INTERVAL_PROCESS_TIME = config.INTERVAL_PROCESS_TIME || 2000;
const MAX_NUMBER_PROCESS_BATCH = config.MAX_NUMBER_PROCESS_JACKPOT_BATCH || 5;

class JackpotMessageHandler extends MessageHandler{
    constructor() {
        super(new NoBufferCommandManager({
            numberProcessMessages: NB_PROCESS_MSG,
            intervalProcessTime: INTERVAL_PROCESS_TIME,
            maxNumberProcessBatch: MAX_NUMBER_PROCESS_BATCH,
            name: 'Jackpot Command Manager'
        }));
    }

    async start() {
        cron.schedule(`*/${config.JACKPOT_INTERVAL_UPDATE} * * * *`, async () => {
            const now = Date.now();
            logger.logInfo('JACKPOT_INTERVAL_UPDATE in %s at %s', config.JACKPOT_INTERVAL_UPDATE, now);
            const jackpotDataRaw = await jackpotGrpc.getLogs();
            const jackpotDataMap = {};
            Object.keys(jackpotDataRaw).forEach(jackpotId => {
                if (jackpotMapping[jackpotId]) {
                    const {serviceId, betIds, betIdAlias} = jackpotMapping[jackpotId];
                    betIds.forEach(betId => {
                        const jackpotKey = `${serviceId}-${betId}`;

                        if (jackpotDataMap[jackpotKey]) {
                            jackpotDataMap[jackpotKey].jackpotData.push({
                                id : jackpotId,
                                amtStart : jackpotDataRaw[jackpotId],
                                amtEnd : 0,
                                time : now
                            });
                        } else {
                            jackpotDataMap[jackpotKey] = {
                                serviceId,
                                betId,
                                betIdAlias : betIdAlias ? betIdAlias : betId,
                                totalBet: 0,
                                totalWin: 0,
                                psNew: 0,
                                psFinish: 0,
                                ccu: 0,
                                time : now,
                                jackpotData : [{
                                    id : jackpotId,
                                    amtStart : jackpotDataRaw[jackpotId],
                                    amtEnd : 0,
                                    time : now
                                }]
                            }
                        }
                    });
                } else {
                    logger.logError('Missing config for jackpotId: %s', jackpotId);
                }
            })

            const commandList = Object.values(jackpotDataMap).map(jackpotData => {
                return new JackpotDataCommand({data : jackpotData});
            })

            this.commandManager.push(commandList);
        });
    }

    async processData(gameresult, rawMsg) {
        logger.logDebug(`Jackpot handler received new message %j`, gameresult);
    };
}

module.exports = JackpotMessageHandler;