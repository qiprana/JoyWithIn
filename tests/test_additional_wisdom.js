const assert=require('node:assert/strict');
global.window={};
require('../nourish-data.js');
require('../gita-collection.js');
require('../scripture-wisdom.js');
require('../additional-wisdom.js');
const previous=window.JOY_SCRIPTURE.records, added=window.SAMYAMA_ADDITIONAL_WISDOM;
assert.equal(previous.length,147);
assert.equal(added.length,18);
const all=[...previous,...added];
assert.equal(new Set(all.map(r=>r.id)).size,165);
for(const r of added){
  for(const key of ['id','title','foundation','dimension','source','meaning','question','affirmation','wisdom','live','kind']) assert.ok(r[key],r.id+' missing '+key);
  assert.ok(Array.isArray(r.verse)&&Array.isArray(r.iast));
}
assert.equal(added.filter(r=>r.foundation==='archetypes').length,7);
assert.equal(added.filter(r=>r.kind==='gratitude').length,3);
assert.equal(added.filter(r=>r.kind==='prayer').length,3);
const harmony=added.find(r=>r.id==='prayer-harmony');
assert.ok(harmony.source.includes('10.191.4')&&harmony.verse.length===2&&harmony.iast.length===2&&harmony.sourceUrl.startsWith('https://'));
console.log('PASS: 165 unique teachings, including 7 archetype entries, 3 gratitude practices and 3 prayers');
