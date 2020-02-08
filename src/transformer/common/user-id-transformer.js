const jsonUtil = require('../../util/json-util');
const Deduplicate = require('../../util/deduplicate');
const esClient = require('../../lib/elastic').getESClient();
const uuidv4 = require('uuid/v4');

const TRACKING_USER_ID_MAP = 'tracking-user-id-map';

const deduplicateUserId = new Deduplicate(5000);
/**
 * @param {*} objLog = {}
 * @param {*} userIdPath = []. ex: ['data','payload', 'userId']
 */
const transform = async (objLog, userIdPath) => {
    let userId = jsonUtil.getValueField(objLog, userIdPath);

    if (deduplicateUserId.exists(userId)){
        jsonUtil.updateField(objLog, userIdPath, deduplicateUserId.get(userId));
    } else {
       let extUserId = await getExtUserIdFromES(userId);
       if (!extUserId) {
            extUserId = uuidv4();
            deduplicateUserId.insert(userId, extUserId);
            await insertExtUserIdToES(userId, extUserId);
       }
       jsonUtil.updateField(objLog, userIdPath, extUserId);
    }
    return objLog;
}

const getExtUserIdFromES = async (userId) => {
    let extUserId = null;
    try {
        let response = await esClient.search({
            index: TRACKING_USER_ID_MAP,
            body: {
                "query": {
                  "bool": {
                    "must": [
                      {
                        "match": {
                            userId
                        }
                      }
                    ],
                    "must_not": [],
                    "should": []
                  }
                }
              },
              "from": 0,
              "size": 1,
              "sort": [ ]
        })
    
        if (response.statusCode == 200) {
            if (response.body.hits.total > 0) {
                extUserId = response.body.hits.hits[0]['_source'].extUserId;
            }
        }
        return extUserId;
    } catch (err) {
        if (err.statusCode == 404) {
            return null;
        } else {
            throw err;
        }
    }
}

const insertExtUserIdToES = async (userId, extUserId) => {
    try {
        return await esClient.index({
            index : TRACKING_USER_ID_MAP,
            body : {
                    userId,
                    extUserId
                }
        })
    } catch (err) {
        throw err;
    }
}

module.exports = {
    transform
}