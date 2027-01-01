const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
global.window={};for(const f of ['nourish-data','gita-collection','scripture-wisdom','additional-wisdom'])require('../'+f+'.js');
const D=require('../samyama-wisdom-decks.js'),M=require('../samyama-journey-store.js'),T=require('../samyama-today-model.js');
const records=[...window.JOY_SCRIPTURE.records,...window.SAMYAMA_ADDITIONAL_WISDOM],C=D.build(records),types=Object.keys(D.TYPES),home=fs.readFileSync(path.join(__dirname,'../wisdom.html'),'utf8');
assert.equal(C.topics.length,25);assert.equal(C.groups.length,4);
for(const topic of C.topics){
 assert(home.includes('wisdom-decks.html#'+topic.id+'/learning'),topic.id);
 for(const type of types){const cards=C.cards(topic.id,type);assert(cards.length>0,topic.id+' '+type);assert.equal(new Set(cards.map(c=>c.id)).size,cards.length);assert(cards.every(c=>c.text&&c.source&&C.byId(c.id)===c&&C.cards('all',type).includes(c)));}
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
assert.equal(M.validate(s),s);
console.log('PASS: 25 topics, 75 decks, all original learning/affirmation/reflection texts accessible; stable IDs; correct Journey categories, idempotent save, focus lifecycle, archive/restore.');
