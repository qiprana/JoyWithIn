/* One source catalog, reusable card IDs across topic decks, shared Journey save flow. */
(function(root,factory){
 const api=factory();if(typeof module==='object'&&module.exports)module.exports=api;else root.SamyamaWisdomDecks=api;
})(typeof globalThis==='object'?globalThis:this,function(){
 'use strict';
 const TYPES={learning:{label:'Learning',kind:'lesson',section:'My life lessons',purpose:'Understand the concepts and teachings.'},affirmations:{label:'Affirmations',kind:'affirmation',section:'My affirmations',purpose:'Internalize supportive thoughts.'},reflections:{label:'Reflections',kind:'reflection',section:'My reflections',purpose:'Explore how teachings relate to your life.'}};
 const area=(dimension,...topics)=>r=>r.dimension===dimension&&(!topics.length||topics.includes(r.topic));
 const foundation=f=>r=>r.foundation===f;
 const ids=(...values)=>r=>values.includes(r.id);
 const either=(...tests)=>r=>tests.some(test=>test(r));
 const groups=[
  {id:'ayurveda',title:'Ayurveda',topics:[
   ['ayurveda-foundations','Foundations',either(area('Body','svastha','ayurvedic-awareness','balance'),ids('samyama-nature')),'ayurveda-foundations'],
   ['dinacarya','Dinacaryā · Daily routines',area('Body','rhythm','balance'),'dinacarya'],
   ['ritucarya','Ṛtucaryā · Seasonal living',either(ids('samyama-nature'),area('Body','balance')),'ritucarya'],
   ['ahara','Āhāra · Food and nourishment',area('Body','food')],
   ['nidra','Nidrā · Sleep and rest',area('Body','sleep')],
   ['body-signals','Understanding the body and its signals',area('Body','signals','ayurvedic-awareness','hydration','senses')]
  ]},
  {id:'yoga',title:'Yoga',topics:[
   ['yoga-foundations','Understanding yoga',either(r=>r.foundation==='yoga'&&['foundation','attention','stillness','presence'].includes(r.topic),ids('awareness-body-movement-6')),'yoga-foundations'],
   ['yoga-sutra','Patañjali Yoga Sūtra',foundation('yoga')],
   ['asana','Āsana library',area('Body','movement'),'asana'],
   ['pranayama','Prāṇāyāma',area('Breath')],
   ['meditation','Meditation and centering',either(area('Breath','presence'),area('Mind','attention','stillness'),area('Sense of self','witness')),'meditation'],
   ['relaxation','Relaxation practices',either(area('Body','sleep'),area('Breath','presence'),area('Mind','stillness'))],
   ['yama-niyama','Yama and niyama',either(area('Intellect','values','judgment'),area('Sense of self','kindness'),area('Body','gratitude')),'yama-niyama']
  ]},
  {id:'philosophy',title:'Philosophy & Wisdom',topics:[
   ['gita','Bhagavad Gītā',foundation('gita')],
   ['sankhya','Sāṃkhya',foundation('sankhya')],
   ['everyday-wisdom','Wisdom for everyday living',either(area('Wisdom'),area('Intellect'))],
   ['layers-of-self','Understanding the layers of self',either(area('Body','svastha'),area('Breath','foundation'),area('Mind','foundation'),area('Intellect','foundation'),area('Sense of self','foundation')),'layers-of-self'],
   ['gratitude','Gratitude & prayer',either(foundation('gratitude'),area('Body','gratitude'))]
  ]},
  {id:'inner-world',title:'Understanding My Inner World',topics:[
   ['emotional-awareness','Emotional awareness',area('Emotions')],
   ['inner-parts','Inner parts work (IFS)',ids('samyama-parts')],
   ['self-compassion','Self-compassion',either(ids('samyama-compassion'),area('Sense of self','kindness'))],
   ['mindfulness','Mindfulness',either(ids('samyama-rain'),area('Breath','presence'),area('Mind','attention','stillness'))],
   ['beliefs-patterns','Beliefs and habitual patterns',either(area('Mind','patterns','impressions','inner-talk'),area('Sense of self','worth'))],
   ['contemporary','Contemporary perspectives',foundation('contemporary')],
   ['archetypes','Archetypes',foundation('archetypes')]
  ]}
 ];
 // Brief introductory cards, clearly distinct from quoted scripture. Existing guides stay available.
 const intros=[
 ['ayurveda-foundations','Pañca-mahābhūta · Five elements','Ayurveda describes the natural world through five elements: space, air, fire, water and earth. This is a traditional framework for exploring qualities and relationships.','I notice the qualities of nature in and around me.','Which qualities of nature am I noticing today?'],
 ['ayurveda-foundations','Doṣa · Vāta, Pitta and Kapha','The three doṣas are traditional Ayurvedic categories for understanding patterns of movement, transformation and stability.','I meet my individual nature with curiosity.','What patterns do I observe in how I move, think and respond?'],
 ['ayurveda-foundations','Prakṛti and vikṛti','Prakṛti refers to an individual’s constitution; vikṛti refers to the current state in the Ayurvedic framework. Learning to distinguish them begins with observation.','I honor my individuality and make room for change.','What feels familiar in my nature, and what feels different lately?'],
 ['ayurveda-foundations','Agni · Transformation','Agni is an Ayurvedic concept associated with digestion and transformation. Explore it as part of learning about nourishment and bodily signals.','I can listen to my body with patience.','What do I notice about how I feel before and after a meal?'],
 ['dinacarya','A rhythm that supports me','Dinacaryā is the Ayurvedic concept of daily routine. Consider a rhythm that supports everyday nourishment, movement, rest and personal care rather than a rigid checklist.','I can begin with one supportive daily practice.','What small part of my day would I like to make more intentional?'],
 ['ritucarya','Living with the seasons','Ṛtucaryā explores seasonal living. Begin by observing the changes around you and how your everyday experience shifts with them.','I allow my routines to evolve with life.','What changes in nature and in myself am I noticing this season?'],
 ['yoga-foundations','Yoga as a way of living','Yoga invites exploration of the relationship between body, breath, attention and daily choices. It goes beyond the physical postures.','I make space for presence in everyday life.','How could I bring awareness into an ordinary moment?'],
 ['asana','Steadiness and ease','Begin exploring āsana through steadiness, ease and respect for the body. This is an introduction; a detailed posture collection can be added as the library grows.','I respect my body’s needs and boundaries.','What does steadiness and ease feel like to me?'],
 ['meditation','Returning to the present','Centering invites us to pause and notice what is present, without needing to make every thought disappear.','I can return to this moment with kindness.','What helps me feel present in the midst of an ordinary day?'],
 ['yama-niyama','Yama and niyama','In the eight-limbed path of yoga, yama concerns ethical conduct and relationships; niyama concerns personal observances. Explore how these principles appear in daily life.','I can live my values through small choices.','Which value would I like to bring into my next interaction?'],
 ['layers-of-self','The five layers of self','The traditional five-kośa framework invites exploration of physical embodiment (annamaya), vital energy (prāṇamaya), mind (manomaya), discernment (vijñānamaya) and bliss (ānandamaya).','I honor the many dimensions of my experience.','Which dimension of my experience calls for attention today?']
 ];
 const hash=s=>{let h=2166136261;for(let i=0;i<s.length;i++){h^=s.charCodeAt(i);h=Math.imul(h,16777619);}return(h>>>0).toString(36);};
 const clean=s=>typeof s==='string'?s.trim():'';
 function build(records){
  const topics=groups.flatMap(g=>g.topics.map(([id,title,match,guide])=>({id,title,group:g.title,match,guide:guide?'wisdom-learning.html#'+guide:null})));
  const all=[...intros.map(([topic,title,meaning,affirmation,question],i)=>({id:'intro-'+i,deckTopic:topic,title,meaning,affirmation,question,source:'Samyama · Introductory overview',guide:'wisdom-learning.html#'+topic})),...records];
  const cardsById=new Map(),entries=all.map(r=>{
   const decks={learning:[],affirmations:[],reflections:[]};
   const add=(type,body,label)=>{
    const text=clean(body);if(!text)return;
    const title=clean(r.title)||'Wisdom', source=clean(r.source)||'Samyama';
    const identity=[type,title,source,text].join('\u001f'),id='wisdom-'+type+'-'+hash(identity);
    if(cardsById.has(id)&&cardsById.get(id).identity!==identity)throw Error('Wisdom card ID collision.');
    if(!cardsById.has(id))cardsById.set(id,{id,identity,type,title,text,source,label,recordId:r.id,sourceHref:r.guide||'reflections.html#wisdom-'+encodeURIComponent(r.foundation)+'/'+encodeURIComponent(r.id)});
    decks[type].push(cardsById.get(id));
   };
   add('learning',r.meaning,'Teaching');add('learning',r.wisdom,'Everyday wisdom');
   add('affirmations',r.affirmation,'Affirmation');
   add('reflections',r.question,'Reflection');
   for(const q of Array.isArray(r.deep)?r.deep:[])add('reflections',q,'Further enquiry');
   return{r,decks};
  });
  function cards(topic='all',type='learning'){
   const selected=topics.find(t=>t.id===topic);
   return [...new Map(entries.filter(({r})=>topic==='all'||(r.deckTopic?r.deckTopic===topic:selected?.match(r))).flatMap(({decks})=>decks[type]||[]).map(c=>[c.id,c])).values()];
  }
  return{groups:groups.map(g=>({...g,topics:topics.filter(t=>t.group===g.title)})),topics,types:TYPES,cards,byId:id=>cardsById.get(id)};
 }
 function findSaved(state,card){return state.items.find(i=>i.kind===TYPES[card.type].kind&&i.origin?.type==='library'&&i.origin?.id===card.id);}
 function saveCard(M,state,card,{id,practice=false,days=7,today=M.dateKey(),replace=false,restore=false}={}){
  let item=findSaved(state,card),next=state;
  if(item?.archived){if(!restore)throw Error('Restore this archived card before using it.');next=M.archive(next,item.id,false);}
  if(!item){next=M.saveItem(next,{kind:TYPES[card.type].kind,title:card.title,text:card.text,origin:{type:'library',id:card.id,label:card.source,version:'1'}},{id});item=findSaved(next,card);}
  // A return to the same focus must never silently reset days or resume a paused focus.
  if(practice&&next.focus?.itemId!==item.id)next=M.startFocus(next,item.id,days,today,replace);
  return next;
 }
 return{TYPES,build,findSaved,saveCard};
});
