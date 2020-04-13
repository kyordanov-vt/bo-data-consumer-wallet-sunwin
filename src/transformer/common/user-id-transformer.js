const jsonUtil = require('../../util/json-util');
const Deduplicate = require('../../util/deduplicate');
const esClient = require('../../lib/elastic').getESClient();
const uuidv4 = require('uuid/v4');

const KUSER_ID_MAP = 'kuser-id';
const KBRAND_ID_MAP = 'kbrand-id';

const deduplicateUserId = new Deduplicate(5000);
const deduplicateBrandId = new Deduplicate(1000);

/**
 * @param {*} objLog = {}
 * @param {*} userIdPath = []. ex: ['data','payload', 'userId']
 */
const transform = async (objLog, userIdPath) => {
    let userId = jsonUtil.getValueField(objLog, userIdPath);

    if (userId) { // xxxxx_user1
        let brandId = userId.substr(0, userId.lastIndexOf('_'));
        userId = userId.substr(userId.lastIndexOf('_') + 1, userId.length);

        let kBrandId = '';
        let kUserId = '';

        if (deduplicateUserId.exists(userId)) {
            kUserId = deduplicateUserId.get(userId);
        } else {
            kUserId = await getKUserIdFromES(userId);
            if (!kUserId) {
                kUserId = uuidv4();
                deduplicateUserId.insert(userId, kUserId);
                await insertKUserIdToES(userId, kUserId);
            }
        }

        if (deduplicateBrandId.exists(brandId)){
            kBrandId = deduplicateBrandId.get(brandId);
        } else {
            kBrandId = await getKBrandIdFromES(brandId);
            if (!kBrandId) {
                kBrandId = uuidv4();
                deduplicateBrandId.insert(brandId, kBrandId);
                await insertKBrandIdToES(brandId, kBrandId);
            }
        }

        jsonUtil.updateField(objLog, userIdPath, kUserId);

        userIdPath[userIdPath.length-1] = 'brandId'; // push brandId next to userId
        jsonUtil.updateField(objLog, userIdPath, kBrandId);

    }
    return objLog;
}

const getKUserIdFromES = async (userId) => {
    let kUserId = null;
    try {
        let response = await esClient.search({
            index: KUSER_ID_MAP,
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
                kUserId = response.body.hits.hits[0]['_source'].kUserId;
            }
        }
        return kUserId;
    } catch (err) {
        if (err.statusCode == 404) {
            return null;
        } else {
            throw err;
        }
    }
}

const insertKUserIdToES = async (userId, kUserId) => {
    try {
        return await esClient.index({
            index : KUSER_ID_MAP,
            body : {
                    userId,
                    kUserId
                }
        })
    } catch (err) {
        throw err;
    }
}

const getKBrandIdFromES = async (brandId) => {
    let kBrandId = null;
    try {
        let response = await esClient.search({
            index: KBRAND_ID_MAP,
            body: {
                "query": {
                  "bool": {
                    "must": [
                      {
                        "match": {
                            brandId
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
                kBrandId = response.body.hits.hits[0]['_source'].kBrandId;
            }
        }
        return kBrandId;
    } catch (err) {
        if (err.statusCode == 404) {
            return null;
        } else {
            throw err;
        }
    }

}

const insertKBrandIdToES = async (brandId, kBrandId) => {
    try {
        return await esClient.index({
            index : KBRAND_ID_MAP,
            body : {
                    brandId,
                    kBrandId
                }
        })
    } catch (err) {
        throw err;
    }
}

module.exports = {
    transform
}