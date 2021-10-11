require('dotenv').config({path: `${__dirname}/../.env`});
const axios = require('axios').default;
const config = require('./config');
const indicesNameService = require('./services/indices-name-service');
const redisClient = require('./lib/redis-client');
const {TIME_FRAME_FORMAT} = require('./source/subscribe-constants');

async function initEs(templateName, indexTemplatePattern, searchAlias, mappings = {}, refreshInterval = "1s", updateMappingCurrentIndex = false, timeFormat) {
    templateName = config.ES_PREFIX + templateName;
    indexTemplatePattern = config.ES_PREFIX + indexTemplatePattern;
    searchAlias = config.ES_PREFIX + searchAlias;
    try {
        console.log('=========================');
        console.log('Update template:', templateName);
        let createTemplateResponse = await axios({
            url : `${config.ES_HOST}/_template/${templateName}?include_type_name=true`,
            method : 'put',
            data : {
                "index_patterns": indexTemplatePattern,
                "settings": {
                  "number_of_shards":   5,
                  "number_of_replicas": 0,
                  "refresh_interval" : refreshInterval
                },
                "aliases": {
                    [searchAlias]: {}
                },
                "mappings" : mappings
            }
        })

        console.log('Update template:', templateName, '=>', createTemplateResponse.data.acknowledged);
        if (!createTemplateResponse.data.acknowledged) {
            console.log(`Create template ${templateName} >>>>>>> FAIL <<<<<<<<<<`);
        }

        if (updateMappingCurrentIndex) {
            let currentIndexName = indexTemplatePattern.replace('*','');
            try {
                if (currentIndexName.endsWith('-')) {
                    currentIndexName = indicesNameService.buildIndexName(currentIndexName, Date.now(), timeFormat);
                }

                console.log('Update current index:', currentIndexName);
                let updateCurrentIndexResponse = await axios({
                    url : `${config.ES_HOST}/${currentIndexName}/log/_mapping`,
                    method : 'put',
                    data : mappings.log
                })
        
                console.log('Update current index:', currentIndexName, '=>', updateCurrentIndexResponse.data.acknowledged);
            } catch (err) {
                if (err.response && err.response.data && err.response.data.error && err.response.data.error.type === 'index_not_found_exception'){
                    // error acceptable.
                    console.log('Update current index:', currentIndexName, ' not found.');
                } else {
                    throw err;
                }
            }
        }

        // await axios({
        //     url : `${config.ES_HOST}/${searchAlias}/_settings`,
        //     method : 'put',
        //     data : {
        //         "index": {
        //             "refresh_interval": "1s"
        //         }
        //     }
        // })
    } catch (err) {
        // console.error(err);
        console.error(JSON.stringify(err.response.data));
    }
}

/**
 * Init wallet
 */

async function runInitES() {
    const gameResultFishNormal1996Mappings = {"log":{"properties":{"conts":{"type":"nested","properties":{"bAmt":{"type":"double"},"bId":{"type":"double"},"fId":{"type":"keyword"},"fKd":{"type":"keyword"},"wAmt":{"type":"double"}}}}}};
    await initEs('gameresult-fish-normal-1996-template', 'gameresult-fish-normal-1996', 'gameresult-fish-normal-1996-alias', gameResultFishNormal1996Mappings, '60s');

    redisClient.quit();

    console.log('Done......');
}

runInitES();