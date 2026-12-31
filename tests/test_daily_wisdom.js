const assert=require('node:assert/strict');
global.window={};
require('../nourish-data.js');require('../gita-collection.js');require('../scripture-wisdom.js');require('../additional-wisdom.js');
const daily=require('../samyama-daily-wisdom.js');
const records=[...window.JOY_SCRIPTURE.records,...window.SAMYAMA_ADDITIONAL_WISDOM];
assert.equal(daily.entries.length,16);
const ids=new Set(records.map(r=>r.id));for(const item of daily.entries){assert(ids.has(item.id));assert(item.meaning&&item.action);}
const days=Array.from({length:16},(_,i)=>daily.daily(records,new Date(2026,11,30+i,12)));
assert.equal(new Set(days.map(x=>x.id)).size,16);
assert.equal(days[0].id,daily.daily(records,new Date(2026,11,30,23,59)).id);
assert.equal(days[0].id,daily.daily(records,new Date(2027,0,15,12)).id);
assert.equal(daily.daily([],new Date()),null);
for(const item of days){assert(item.record.question&&item.record.source);assert(daily.libraryLink(item.record).startsWith('reflections.html#wisdom-'));assert(daily.journalLink(item.record).startsWith('reflections.html#journal/'));}
console.log('PASS: 16 sourced daily teachings, date-stable rotation and valid links');
