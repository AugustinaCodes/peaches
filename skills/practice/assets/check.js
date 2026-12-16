// Run: node check.js        (all steps)
//      node check.js 2      (only step 2)
const assert = require('assert');
const { inspect } = require('util');

const only = process.argv[2];
let passed = 0;
let failed = 0;

// Says what was expected and what came back, unless the check has its own message.
function explain(error) {
    if (error.code !== 'ERR_ASSERTION' || !error.generatedMessage) return error.message.split('\n')[0];
    return `expected ${inspect(error.expected)}, got ${inspect(error.actual)}`;
}

function test(step, name, fn) {
    if (only && String(step) !== only) return;
    try {
        fn();
        passed += 1;
        console.log(`  pass  ${step}. ${name}`);
    } catch (error) {
        failed += 1;
        console.log(`  FAIL  ${step}. ${name}\n        ${explain(error)}`);
    }
}

// Load files inside a test, so that one broken file does not stop the other steps.
const load = (file) => require(`./${file}`);

// CHECKS: replace this line with the checks, for example:
// test(1, 'adds milk', () => {
//     assert.deepStrictEqual(load('01-spread').addMilk(['espresso']), ['espresso', 'milk']);
// });

console.log(`\n${passed} passed, ${failed} failed`);
process.exitCode = failed ? 1 : 0;
