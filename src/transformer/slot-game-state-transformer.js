const userIdTransformer = require('./common/user-id-transformer');

const transform = async (message) => {
    message = await userIdTransformer.transform(message, ['userId']);
    message = await userIdTransformer.transform(message, ['logInfo', 'payLoad', 'userId']);
    return message;
}

module.exports = {
    transform
}

