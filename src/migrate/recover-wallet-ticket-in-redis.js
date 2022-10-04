require('dotenv').config();
const esClient = require('../lib/elastic').getESClient();
const telegram = require('../lib/telegram');
const redisClient = require('../lib/redis-client');
const indicesNameService = require('../services/indices-name-service');
const config = require('../config');
const logger = require('../lib/logger');

const WalletHander = require('../services/handler/wallet-handler');
const wallethander = new WalletHander();
wallethander.setCommitMessage(() => { });
wallethander.setEmitErrorMessage(() => { });
const WALLET_RESULT_INDEX_PREFIX = config.ES_PREFIX + 'wallet-ticket-';
const WALLET_DETAIL_INDEX_PREFIX = config.ES_PREFIX + 'wallet-detail-';

async function execute() {
    let cacheInfo;
    let currentCursorNext = -1;
    let cursorNext = 0;
    while (cursorNext > currentCursorNext) {
        cacheInfo = await getWalletRedisKey(10, cursorNext);
        currentCursorNext = cursorNext;
        cursorNext = cacheInfo.cursorNext;
        const walletTicketKeys = cacheInfo.data;
        if (walletTicketKeys && walletTicketKeys.length > 0) {
            const listWalletMigrate = await mappingListTicketMigrateRedis(walletTicketKeys);
            await migrateWalletTicket(listWalletMigrate);
        }
    };
    wallethander.stop(() => {
        console.log("------Migrate WALLET TICKET Done%s-------");
    });
}

async function mappingListTicketMigrateRedis(walletTicketKeys) {
    const listWalletMigrate = []
    if (walletTicketKeys && Array.isArray(walletTicketKeys) && walletTicketKeys.length > 0) {
        for (const key of walletTicketKeys) {
            const indexName = await redisClient.getAsync(key);
            listWalletMigrate.push({
                key,
                indexName: indexName.startsWith('"') ? JSON.parse(indexName) : indexName,
            });
        }
    }
    return listWalletMigrate;
}

async function migrateWalletTicket(walletTicketsDuplicate = []) {
    try {
        // 1.get data Redis : id - index
        // ex: walletTicketsDuplicate : ['wallet-ticket-9eda2994-6442-4c7b-b14c-5d1838047c40 wallet-detail-202240']//await getDataWalletInRedis();
        walletTicketsDuplicate = convertInfoTicketRedis(walletTicketsDuplicate);
        if (walletTicketsDuplicate && walletTicketsDuplicate.length > 0) {
            // 2.update find and update wallet Ticket version 
            // 2.1  find and update
            for (const walletInfo of walletTicketsDuplicate) {
                const walletDetailsInfo = await getInfoWalletDetailsES(walletInfo.id, walletInfo.indexName);
                if (walletDetailsInfo && walletDetailsInfo.hits && walletDetailsInfo.hits[0]) {
                    const logTicket = walletDetailsInfo.hits[0]._source.detail;
                    console.log(`Found ticketId ${walletInfo.id} in ${walletDetailsInfo.hits[0]._index}`);
                    await wallethander.processData(logTicket, logTicket);
                } else {
                    console.log(`Cannot find ticketId ${walletInfo.id} in ${walletInfo.indexName}`);
                }
            }
        }
    } catch (err) {
        console.error('Migrate wallet-ticket [execute]', err);
        // telegram.sendMessage('Migrate Top winner from BO has error. Stop process.');
    }
}

async function getWalletRedisKey(limit = 10, lastCursor = 0){
    let [ cursorNext, data ] = await redisClient.scanAsync(lastCursor, 'MATCH', '*' + WALLET_RESULT_INDEX_PREFIX + '*', 'COUNT', limit);
    return {cursorNext, data};
};

function convertInfoTicketRedis(data) { // [{key, indexName}]
    const listTicketKeys = [];
    data.forEach(item => {
        const  {key, indexName} = item;
        listTicketKeys.push({
            id: key.slice(WALLET_RESULT_INDEX_PREFIX.length, key.length), 
            indexName: indexName.replace(WALLET_RESULT_INDEX_PREFIX, WALLET_DETAIL_INDEX_PREFIX),
        });
    })

    return listTicketKeys;
}

async function getInfoWalletDetailsES(ticketId, indexName) {
    let ticketInfo;
    try {
        const tailIndex = indexName.slice(WALLET_DETAIL_INDEX_PREFIX.length, indexName.length);
        let listIndexName = [indexName];
        if (Number(tailIndex)) {
            listIndexName = [ `${WALLET_DETAIL_INDEX_PREFIX}${Number(tailIndex)-1}`,indexName,`${WALLET_DETAIL_INDEX_PREFIX}${Number(tailIndex)+1}`];
        } 

        const queryES = getQueryWalletEs(ticketId, listIndexName);
        ticketInfo = await esClient.search(queryES);
        if (ticketInfo && ticketInfo.statusCode === 200) {
            ticketInfo = ticketInfo.body.hits;
        }
    } catch (error) {
        console.error('Migrate wallet-ticket [updateInfoWalletTicket]', error);
    }
    return ticketInfo;
}

function getQueryWalletEs(ticketId, indexNames) {
    return {
        ignore_unavailable: true,
        index: indexNames,
        body: {
            query: {
                bool: {
                must: [
                    {
                        "match": {
                            "ticketId": ticketId
                        }
                    },
                ],
                must_not: [],
                should: []
                },
            },
            sort: [{ "timestamp" : "desc" }],
        },
    };
}
module.exports = {
  execute
};