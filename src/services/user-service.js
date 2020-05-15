const axios = require('axios');
const config = require('../config');

module.exports = {
  getUserById,
};

async function getUserById(userId) {
  try {
    const users = await axios.post(`${config.PG_USER_URL}/getUserInfo`, { userIds: [userId] }).then(res => res.data.data);

    if (users && users.length === 1) {
      return users[0];
    } else {
      throw {
        code: 404,
        message: 'Not found user.',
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
