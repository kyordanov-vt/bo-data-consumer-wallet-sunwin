const testFish1993 = require('../fish/model/fish-v0/test-fish-result-1993');
const testFish1990 = require('../fish/model/fish-v0/test-fish-result-1990');
const testFish1998 = require('../fish/model/fish-v0/test-fish-result-1998');
const testFish1999 = require('../fish/model/fish-v0/test-fish-result-1999');

const testFish1992 = require('../fish/model/fish-v1/fish-1992/test-fish-result-1992');
const testFish1988 = require('../fish/model/fish-v1/fish-1988/test-fish-result-1988');
const testFish1996 = require('../fish/model/fish-v1/fish-1996/test-fish-result-1996');
const testFish1999new = require('../fish/model/fish-v1/fish-1999/test-fish-result-1999');


async function run(){
    //FishV0
    await testFish1990.runTest();
    await testFish1993.runTest();
    await testFish1998.runTest();
    await testFish1999.runTest();


    // // // Fishv1
    await testFish1988.runTest();
    await testFish1992.runTest();
    await testFish1996.runTest();

    // //1999 new
    await testFish1999new.runTest();

    console.log(`Run all test case: \x1b[32m Passed ✓ \x1b[0m`);
}

run();
