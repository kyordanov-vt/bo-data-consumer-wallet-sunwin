const {execute} = require('./reindex');

async function run() {
    await execute('slot-detail-result-202027');
    await execute('slot-detail-result-202028');
    await execute('slot-detail-result-202029');
    await execute('slot-detail-result-202030');
    // await execute('slot-detail-result-202031');
}

run();