const axios = require('axios').default; 

const esHost = 'http://192.168.87.104:9200'

async function execute(indexSource, delayInMS = 60 * 1000) {
    const indexDestination = 'bk-' + indexSource;
    console.log('Start reindex: ', indexSource);
    
    console.log('Create new index backup: ', indexDestination);
    console.log((await axios.put(`${esHost}/${indexDestination}`)).data);

    console.log( (await axios.put(`${esHost}/${indexDestination}/_mapping/log`, {
        "dynamic": "false"
    })).data);

    console.log('Clone data to new index backup: ', indexDestination);
    console.log((await axios({
        url : `${esHost}/_reindex?wait_for_completion=true`,
        method: 'post',
        headers : {
            'Content-Type': 'application/json'
        },
        data : {
            "source": {
                "index": indexSource
            },
            "dest": {
                "index": indexDestination
            }
        }
    })).data);

    await new Promise( (resolve) => {
        setTimeout(resolve, delayInMS);
    })

    console.log('Delete index: ', indexSource);
    console.log((await axios.delete(`${esHost}/${indexSource}`)).data);

    console.log('Reindex: ', indexSource);
    console.log((await axios({
        url : `${esHost}/_reindex?wait_for_completion=true`,
        method: 'post',
        headers : {
            'Content-Type': 'application/json'
        },
        data : {
            "source": {
                "index": indexDestination
            },
            "dest": {
                "index": indexSource
            }
        }
    })).data);

    console.log('Delete index: ', indexDestination);
    console.log((await axios.delete(`${esHost}/${indexDestination}`)).data);

    console.log('Done: ', indexSource);
}

module.exports = {
    execute
}
