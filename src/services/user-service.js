const _ = require('lodash');
const axios = require('axios');
const config = require('../config');
const MemoryCache = require('../utils/memory-cache');
const memoryCacheInstance = new MemoryCache(3000);

module.exports = {
  getUserById,
  populateBasicUser,
  getUserInfo
};

async function getUserById(userId) {
  const cachedUser = memoryCacheInstance.get(userId);

  if (_.isObject(cachedUser) && !_.isEmpty(cachedUser)) {
    return cachedUser;
  }

  try {
    const users = await axios.post(`${config.PG_USER_URL}/getUserInfo`, { userIds: [userId] }).then(res => res.data.data);

    if (users && users.length === 1) {
      const user = users[0];
      user.brandId = user.brandId ? user.brandId.toLowerCase() : config.DEFAULT_USER_BRAND;
      user.type = (user.type || 'unknown').toLowerCase();
      memoryCacheInstance.insert(userId, user);
      return user;
    } else {
      throw {
        code: 404,
        message: `Not found user [id=${userId}].`,
      };
    }
  } catch (err) {
    console.error(err);
    throw {
      code: 500,
      message: 'Error when getting the user info.',
    };
  }
}

async function populateBasicUser(gameresult) {
  const userId = gameresult.userId;

  if (userId) {
    try {
      const user = await getUserById(userId);
      gameresult.displayName = user.displayName;
      gameresult.userBrand = user.brandId;
      gameresult.userType = user.type;
    } catch (err) {
      /* do nothing */
    }
  }

  gameresult.displayName = (gameresult.displayName || 'unknown');
  gameresult.userBrand = gameresult.userBrand || config.DEFAULT_USER_BRAND;
  gameresult.userType = (gameresult.userType || 'USER').toLowerCase();

  return gameresult;
}

async function getUserInfo(user) {
  const userData = await getUserById(user.userId);
  return { 
      userId: user.userId,
      userType: user.userType || userData.type, 
      userBranch: userData.brandId,
      displayName: user.displayName || userData.displayName,
  }
}
