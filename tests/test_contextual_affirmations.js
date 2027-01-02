const assert=require('node:assert/strict');
global.window={};for(const f of ['nourish-data','gita-collection','scripture-wisdom','additional-wisdom'])require('../'+f+'.js');
const D=require('../samyama-wisdom-decks.js'),M=require('../samyama-journey-store.js'),P=require('../samyama-practice-model.js');
const catalog=D.build([...window.JOY_SCRIPTURE.records,...window.SAMYAMA_ADDITIONAL_WISDOM]);
const all=catalog.contextCards('all');assert.equal(new Set(all.map(c=>c.id)).size,all.length);
for(const theme of D.CONTEXT_THEMES){const cards=catalog.contextCards(theme.id);assert(cards.length,theme.id);assert(cards.every(c=>catalog.byId(c.id)===c&&all.includes(c)));}
for(const key of ['morning','evening']){const cards=catalog.ritualCards(key);assert.equal(cards.length,4);assert.deepEqual(catalog.contextCards(key),cards);assert.deepEqual(cards.map(c=>c.recordId),D.RITUALS[key].records.map(r=>r[0]));}
const morning=catalog.ritualCards('morning')[0],evening=catalog.ritualCards('evening')[2];
let state=D.saveCard(M,M.initial(),morning,{id:'morning',practice:true,today:'2027-01-02',days:7});
state=D.saveCard(M,state,evening,{id:'evening'});assert.equal(state.focus.itemId,'morning');
state=D.saveCard(M,state,catalog.contextCards('evening')[2],{id:'duplicate'});assert.equal(state.items.length,2);
state=P.addSuggestion(state,{...evening,card:evening},{id:'duplicate'});assert.equal(state.items.length,2);assert(P.preferences(state).pinned.includes('evening'));assert.equal(state.focus.itemId,'morning');
state=D.saveCard(M,state,evening,{practice:true,days:14,today:'2027-01-02',replace:true});assert.equal(state.focus.itemId,'evening');assert.equal(state.focus.days,14);assert.equal(M.validate(state),state);
console.log('PASS: shared morning/evening cards, themed explorer, duplicate-free save, dashboard pin and explicit focus change');
