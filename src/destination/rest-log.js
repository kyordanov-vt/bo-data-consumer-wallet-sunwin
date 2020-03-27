const axios = require('axios').default;

const DESTINATION_REST_LOG = process.env.DESTINATION_REST_LOG;
function send(topicName, message) {
    axios({
        url : DESTINATION_REST_LOG,
        method: 'post',
        data : {
            topic : topicName,
            data : message
        }
    })
}

module.exports = {
    send
};