const assert = require('assert');
const { decide, COMMON_CASE: c } = require('./logic.js');
const key = o => decide({ ...c, ...o }).key;
assert.equal(key({}), 'wait');
assert.equal(key({ pcBase: 0.5 }), 'monitor');
assert.equal(key({ pcExp: -3 }), 'burn');
assert.equal(key({ fresh: true }), 'burn');
assert.equal(key({ radar: 13 }), 'burn');
console.log('All tests passed');
