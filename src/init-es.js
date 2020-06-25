require('dotenv').config();
const axios = require('axios').default;
const config = require('./config');

async function initEs(templateName, indexTemplatePattern, indexName, searchAlias, writeAlias) {
    try {
        let createTemplateResponse = await axios({
            url : `${config.ES_HOST}/_template/${templateName}`,
            method : 'put',
            data : {
                "template": indexTemplatePattern,
                "settings": {
                  "number_of_shards":   5,
                  "number_of_replicas": 0
                },
                "aliases": {
                    [searchAlias]: {}
                }
            }
        })

        console.log(createTemplateResponse.data);
        if (!createTemplateResponse.data.acknowledged) {
            console.log(`Create template ${templateName} fail. Stop.`);
            return;
        }

        let createIndexResponse = await axios({
            url : `${config.ES_HOST}/${indexName}`,
            method : 'put',
            data : {
                "aliases": {
                    [writeAlias]: {}
                }
            }
        })
        console.log(createIndexResponse.data);

    } catch (err) {
        console.error(err);
    }
}

/**
 * Init wallet
 */
// initEs('wallet-ticket-template', 'wallet-ticket-*', 'wallet-ticket-000001', 'wallet-ticket-read', 'wallet-ticket-write');



// initEs('test-template', 'test-*', 'test-000001', 'test-read', 'test-write');

