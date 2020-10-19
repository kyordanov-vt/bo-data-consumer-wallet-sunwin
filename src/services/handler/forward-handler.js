const logger = require('../../lib/logger');
const bufferCommandManager = require('../command/manager/buffer-commands-manager');
const nobufferCommandManager = require('../command/manager/nobuffer-commands-manager');

const slotHandlerNew = require('../handler/slot-handler');
const rngHandlerNew = require('../handler/rng-handler');

const fowardHandler = async (gameresult, rawMsg) => {
    if(gameresult.category === 'slot' || gameresult.service.includes('kts') || gameresult.service === 'ktmn_5999'){
        slotHandlerNew.processData(gameresult,rawMsg);
    } else if (gameresult.category === 'rng' || gameresult.service.includes('ktrng') || gameresult.service === 'ktmn_5998'){
        rngHandlerNew.processData(gameresult, rawMsg);
    } else if (gameresult.category === 'card' || gameresult.service.includes('ktc')){
        //TODO
    }
};

const setCommitMessage = (func) => {
    bufferCommandManager.setCommitMessageFunc(func);
    nobufferCommandManager.setCommitMessageFunc(func);
};
const setEmitErrorMessage = (func) => {
    bufferCommandManager.setEmitErrorMessage(func);
    nobufferCommandManager.setEmitErrorMessage(func);
};

module.exports = {
    fowardHandler,
    setCommitMessage,
    setEmitErrorMessage,
};