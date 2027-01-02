const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
global.window={};for(const f of ['nourish-data','gita-collection','scripture-wisdom','additional-wisdom'])require('../'+f+'.js');
const D=require('../samyama-wisdom-decks.js'),M=require('../samyama-journey-store.js'),T=require('../samyama-today-model.js');
const records=[...window.JOY_SCRIPTURE.records,...window.SAMYAMA_ADDITIONAL_WISDOM],C=D.build(records),types=Object.keys(D.TYPES),home=fs.readFileSync(path.join(__dirname,'../wisdom.html'),'utf8');
assert.equal(C.topics.length,25);assert.equal(C.groups.length,4);
const deckPage=fs.readFileSync(path.join(__dirname,'../wisdom-decks.html'),'utf8');
for(const id of ['selectedCard','cardLabel','cardTitle','cardCue','cardText','cardIntention','cardSource','sourceLink','playCard','playDeck','addCard','savePanel','savedCardStatus'])assert(deckPage.includes('id="'+id+'"'),id);
assert(deckPage.includes('samyama-contemplative-card.css'));assert(deckPage.includes('sy-invite-frame'));assert(deckPage.includes('ॐ'));
for(const page of ['today.html','my-journey.html'])assert(fs.readFileSync(path.join(__dirname,'../'+page),'utf8').includes('samyama-contemplative-card.css'));
const reader=fs.readFileSync(path.join(__dirname,'../wisdom-decks.js'),'utf8');
assert(reader.includes('playCards([card],types[type].label)'));assert(reader.includes('playCards(visible,'));

for(const topic of C.topics){
 assert(C.groups.some(g=>g.id===topic.groupId&&g.topics.some(t=>t.id===topic.id)),topic.id);
 for(const type of types){const cards=C.cards(topic.id,type);assert(cards.length>0,topic.id+' '+type);assert.equal(new Set(cards.map(c=>c.id)).size,cards.length);assert(cards.every(c=>c.text&&c.source&&C.byId(c.id)===c&&C.cards('all',type).includes(c)));}
}
for(const group of C.groups){
 assert(home.includes('wisdom-decks.html#'+group.id+'/learning'),group.id);
 for(const type of types){
  const cards=C.cards(group.id,type),union=new Set(group.topics.flatMap(t=>C.cards(t.id,type).map(c=>c.id)));
  assert.equal(cards.length,union.size);assert(cards.every(c=>union.has(c.id)));
 }
}
for(const type of types){
 const all=C.cards('all',type),union=new Set(C.groups.flatMap(g=>C.cards(g.id,type).map(c=>c.id)));
 assert(all.every(c=>union.has(c.id)),type);
 const grouped=C.groupCards(all);assert.equal(grouped.flatMap(g=>g.cards).length,all.length);
 assert(grouped.every(g=>g.cards.every(c=>c.title===g.title)));
 assert.equal(new Set(grouped.map(g=>g.title)).size,grouped.length);
}
for(const type of ['affirmations','reflections']){
 const all=C.practiceCards(type);
 const bySource=D.SOURCES.flatMap(([id])=>C.practiceCards(type,id));
 assert.equal(bySource.length,all.length);assert.equal(new Set(bySource.map(c=>c.id)).size,all.length);
 for(const [source] of D.SOURCES){
  const scoped=C.practiceCards(type,source);
  const byTheme=D.THEMES.flatMap(([theme])=>C.practiceCards(type,source,theme));
  assert.equal(byTheme.length,scoped.length);
  assert(byTheme.every(c=>c.sourceGroup===source));
 }
}
assert.equal(C.practiceCards('gratitude').length,7);
assert.equal(C.practiceCards('gratitude','all','gratitude').length,4);
assert.equal(C.practiceCards('gratitude','all','prayer').length,3);
for(const type of ['affirmations','reflections','gratitude'])assert(home.includes('wisdom-decks.html#practice/'+type));
for(const hash of ['#ayurveda/learning','#ahara/affirmations','#practice/affirmations/ayurveda/body','#practice/gratitude/all/prayer','#all/affirmations/wisdom-affirmations-test','#all/reflections/wisdom-reflections-test','#all/learning/wisdom-learning-test']){
 const route=C.parseRoute(hash);assert.deepEqual(C.parseRoute(C.routePath(route)),route,hash);
}
for(const r of records){
 for(const [type,body] of [['learning',r.meaning],['affirmations',r.affirmation],['reflections',r.question],...r.deep.map(q=>['reflections',q])])
 assert(C.cards('all',type).some(c=>c.text===body.trim()&&c.source===r.source&&c.title===r.title),r.id+' '+type);
}
const a=C.cards('ahara','affirmations')[0],l=C.cards('ayurveda-foundations','learning')[0],r=C.cards('nidra','reflections')[0];
let s=M.initial();
s=D.saveCard(M,s,a,{id:'a'});assert.equal(s.items[0].kind,'affirmation');assert.equal(s.focus,null);assert.equal(s.items[0].origin.id,a.id);assert.equal(s.items[0].origin.label,a.source);
s=D.saveCard(M,s,a,{id:'duplicate'});assert.equal(s.items.length,1);
s=D.saveCard(M,s,a,{id:'duplicate',practice:true,days:7,today:'2026-12-31'});assert.equal(s.focus.itemId,'a');assert.equal(M.focusInfo(s,'2027-01-02').day,3);
s=D.saveCard(M,s,a,{practice:true,days:3,today:'2027-01-02'});assert.equal(s.focus.startedOn,'2026-12-31');assert.equal(s.focus.days,7);
s=D.saveCard(M,s,l,{id:'l'});assert.equal(s.items[0].kind,'lesson');assert.equal(s.focus.itemId,'a');
assert.throws(()=>D.saveCard(M,s,r,{id:'r',practice:true,days:14,today:'2027-01-02'}),/replace/);assert.equal(s.items.length,2);
s=D.saveCard(M,s,r,{id:'r',practice:true,days:14,today:'2027-01-02',replace:true});assert.equal(s.items[0].kind,'reflection');assert.equal(s.focus.itemId,'r');assert.equal(s.items.length,3);
s=M.archive(s,'a');assert.throws(()=>D.saveCard(M,s,a),/Restore/);s=D.saveCard(M,s,a,{restore:true});assert.equal(s.items.find(i=>i.id==='a').archived,false);assert.equal(s.focus.itemId,'r');
const g=C.practiceCards('gratitude','all','prayer')[0];
s=D.saveCard(M,s,g,{id:'g',practice:true,days:3,today:'2027-01-02',replace:true});assert.equal(s.items[0].kind,'gratitude');assert.equal(s.focus.itemId,'g');assert.equal(s.items[0].origin.id,g.id);
assert.equal(M.validate(s),s);
console.log('PASS: 4 subject collections, 25 topics, 75 subject decks, grouped practice filters, 7 gratitude/prayer cards, all original learning/affirmation/reflection texts accessible; stable IDs; correct Journey categories, idempotent save, focus lifecycle, archive/restore.');
