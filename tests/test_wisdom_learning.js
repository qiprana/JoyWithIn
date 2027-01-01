const assert=require('node:assert/strict');
const fs=require('node:fs'),path=require('node:path');
const root=path.resolve(__dirname,'..');
global.window={};
require('../nourish-data.js');require('../gita-collection.js');require('../scripture-wisdom.js');require('../additional-wisdom.js');
const records=[...window.JOY_SCRIPTURE.records,...window.SAMYAMA_ADDITIONAL_WISDOM];
const home=fs.readFileSync(path.join(root,'wisdom.html'),'utf8');
const guide=fs.readFileSync(path.join(root,'wisdom-learning.html'),'utf8');
const groups=[...home.matchAll(/<section class="sy-learning-collection" id="([^"]+)"/g)].map(m=>m[1]);
assert.deepEqual(groups,['ayurveda','yoga','philosophy','inner-world']);
assert.equal((home.match(/class="sy-learning-photo"/g)||[]).length,4);
assert.equal([...home.matchAll(/<ul class="sy-learning-topics">([\s\S]*?)<\/ul>/g)].flatMap(m=>[...m[1].matchAll(/<li>/g)]).length,25);
assert(home.indexOf('id="ayurveda"')<home.indexOf('id="syDailyWisdom"'));
const links=[...home.matchAll(/href="([^"]+)"/g),...guide.matchAll(/href="([^"]+)"/g)].map(m=>m[1].replace(/&amp;/g,'&'));
const ids=new Set([...guide.matchAll(/<section class="sy-learning-guide-panel" id="([^"]+)"/g)].map(m=>m[1]));
assert.equal(ids.size,8);
for(const href of links){
 if(href.startsWith('wisdom-learning.html#'))assert(ids.has(href.split('#')[1]),href);
 if(href.startsWith('reflections.html#wisdom')){
  const hash=href.split('#')[1], [route,query]=hash.split('?'), [prefix,id]=route.split('/');
  const f=prefix.slice(7);
  const area=new URLSearchParams(query||'').get('area');
  const relevant=records.filter(r=>(!f||r.foundation===f)&&(!area||r.dimension===area));
  assert(relevant.length>0,href);
  if(id)assert(relevant.some(r=>r.id===decodeURIComponent(id)),href);
 }
 if(href.startsWith('reflections.html#nourish-')){
  const [dimension,topic]=href.split('#nourish-')[1].split('/');
  if(dimension==='awareness')assert(window.INNERDIVINE_NOURISH.practices.some(p=>p[0]===topic),href);
  else assert(window.INNERDIVINE_NOURISH.dimensions.some(d=>d.id===dimension),href);
 }
 if(href.startsWith('my-journey.html#'))assert(fs.existsSync(path.join(root,'my-journey.html')));
}
assert(fs.existsSync(path.join(root,'assets/samyama-wisdom-collections.webp')));
const deckModel=require('../samyama-wisdom-decks.js').build(records);
for(const oldFoundation of ['ayurveda','yoga','gita','sankhya','contemporary','archetypes','gratitude'])assert(deckModel.cards('all','learning').some(c=>c.sourceHref.startsWith('reflections.html#wisdom-'+oldFoundation)),'Preserve '+oldFoundation);
for(const topic of deckModel.topics)assert(links.includes('wisdom-decks.html#'+topic.id+'/learning'));
console.log('PASS: 4 illustrated collections; 25 topic links; 8 learning introductions; existing teaching and practice IDs resolve.');
