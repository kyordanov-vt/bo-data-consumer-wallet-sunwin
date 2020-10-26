class MessageHandler {
    constructor (commandManager) {
        this.commandManager = commandManager;
    }

    getQueueLength() {
        return this.commandManager.getQueueLength();
    }

    stop(cb) {
        this.commandManager.stop(cb);
    }

    setCommitMessage(func){
        this.commandManager.setCommitMessageFunc(func);
    };
      
    setEmitErrorMessage(func){
        this.commandManager.setEmitErrorMessage(func);
    };

    processData() {
        throw new Error('MessageHandler.processData must be implemented in subclass!');
    }
}

module.exports = MessageHandler;