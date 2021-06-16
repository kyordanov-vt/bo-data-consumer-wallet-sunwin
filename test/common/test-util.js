function compareRawMessage(model, rawMsg) {
    if (model.rawMsg !== rawMsg) {
        throw new Error('compareRawMessage fail: ' + JSON.stringify(rawMsg));
    }
}

function runTestSuccess(service,testcase) {
    console.log(`test-fish-result-${service} -> ${testcase}: \x1b[32m Passed ✓ \x1b[0m`);

}

function runTestFail(service,testcase,differences) {
    console.log(`test-fish-result-${service} -> ${testcase}: \x1b[31m Fail 𐄂 \x1b[0m`);
    console.log(differences);
    process.exit();

}

module.exports = {
    compareRawMessage,
    runTestFail,
    runTestSuccess
}