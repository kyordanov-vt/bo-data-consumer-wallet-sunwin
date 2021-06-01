function compareRawMessage(model, rawMsg) {
    if (model.rawMsg !== rawMsg) {
        throw new Error('compareRawMessage fail: ' + JSON.stringify(rawMsg));
    }
}

module.exports = {
    compareRawMessage
}