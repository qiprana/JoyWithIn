const assert = require('node:assert/strict');
global.window = {};
require('../nourish-data.js');
require('../gita-collection.js');
require('../scripture-wisdom.js');
const c = window.JOY_SCRIPTURE;
assert.equal(c.records.length, 147);
assert.equal(c.affirmations.length, 64);
assert.equal(new Set(c.records.map(r=>r.id)).size, c.records.length);
assert.equal(new Set(c.affirmations.map(r=>r.affirmation)).size, c.affirmations.length);
for(const r of c.records){
  assert.ok(r.source && r.meaning && r.verse.length && r.question && r.affirmation);
  assert.ok(c.href(r).startsWith('reflections.html#wisdom-'));
}
for(const t of c.traditions)assert.ok(c.affirmations.filter(r=>r.foundation===t.id).length>=7);
assert.ok(!c.affirmations.some(r=>/Divine Alignment|An Instrument of Love|A Channel of Grace/.test(r.title)));
console.log('PASS: all 147 wisdom records and 64 unique source-based affirmations');
