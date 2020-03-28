const axios = require('axios').default;

const DESTINATION_REST_LOG = process.env.DESTINATION_REST_LOG;
const DESTINATION_REST_LOG_INTERVAL = parseInt(process.env.DESTINATION_REST_LOG_INTERVAL);

let isSending = false;
let listMessage = [];

function send(topicName, message) {

    listMessage.push({
        topic : topicName,
        data : message
    });

    if (!isSending) {
        isSending = true;
        setTimeout ( () => {
            axios({
                url : DESTINATION_REST_LOG,
                method: 'post',
                data : listMessage
            }).then ( () => {
                console.log('Push log success.');
            }).catch( (err) => {
                console.error(err);
            })
            listMessage = [];
            isSending = false;
        }, DESTINATION_REST_LOG_INTERVAL);
    }
}

module.exports = {
    send
};