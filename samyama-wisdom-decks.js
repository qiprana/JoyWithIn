/* One source catalog, reusable card IDs across topic decks, shared Journey save flow. */
(function(root,factory){
 const api=factory();if(typeof module==='object'&&module.exports)module.exports=api;else root.SamyamaWisdomDecks=api;
})(typeof globalThis==='object'?globalThis:this,function(){
 'use strict';
 const TYPES={learning:{label:'Learning',kind:'lesson',section:'My life lessons',purpose:'Understand the concepts and teachings.'},affirmations:{label:'Affirmations',kind:'affirmation',section:'My affirmations',purpose:'Internalize supportive thoughts.'},reflections:{label:'Reflections',kind:'reflection',section:'My reflections',purpose:'Explore how teachings relate to your life.'}};
 const GRATITUDE={label:'Gratitude & prayer',kind:'gratitude',section:'Gratitude',purpose:'Cultivate appreciation and connection.'};
 const ALL_TYPES={...TYPES,gratitude:GRATITUDE};
 const SOURCES=[['ayurveda','Ayurveda'],['yoga','Yoga'],['gita','Bhagavad Gītā'],['sankhya','Sāṃkhya'],['contemporary','Contemporary perspectives'],['archetypes','Archetypes'],['gratitude','Gratitude & prayer'],['intro','Samyama introductions']];
 const THEMES=[['body','Body & nourishment'],['breath','Breath & presence'],['emotions','Emotional awareness'],['mind','Mind & habitual patterns'],['intellect','Discernment & values'],['self','Sense of self'],['wisdom','Everyday wisdom'],['nature','Nature & seasons'],['parts','Inner parts'],['archetypes','Archetypes'],['gratitude','Gratitude'],['prayer','Prayers']];
 function themeOf(r){
  if(r.deckTopic){if(r.deckTopic==='ritucarya')return 'nature';if(r.deckTopic==='meditation')return 'breath';if(r.deckTopic==='yama-niyama')return 'intellect';if(r.deckTopic==='layers-of-self'||r.deckTopic==='yoga-foundations')return 'self';return 'body';}
  return ({Body:'body',Breath:'breath',Emotions:'emotions',Mind:'mind',Intellect:'intellect','Sense of self':'self',Wisdom:'wisdom',Nature:'nature','Inner parts':'parts','Archetypal patterns':'archetypes',Gratitude:'gratitude',Prayer:'prayer'})[r.dimension]||'wisdom';
 }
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
 // A small shared starter deck: the same cards are available in Wisdom, My Journey and My Practice.
 const RITUALS={
  morning:{title:'Morning connection',description:'Begin with presence, intention and an open heart.',records:[
   ['morning-presence','Return to myself','I begin this day with awareness, a steady mind and an open heart.','contemporary','Mind'],
   ['morning-intention','Act with care','I choose to approach my responsibilities with sincerity, care and attention.','gita','Intellect'],
   ['morning-trust','Let go of outcomes','I offer my best to what is mine to do, without needing to control the outcome.','gita','Wisdom'],
   ['morning-gratitude','Welcome the day','I welcome this day with gratitude for the opportunity to learn and grow.','contemporary','Sense of self']
  ]},
  evening:{title:'Evening release',description:'Acknowledge the day, release what you carry and prepare to rest.',records:[
   ['evening-effort','Honor my efforts','I have given the best I could today. I acknowledge my efforts with kindness.','contemporary','Sense of self'],
   ['evening-duty','Honor my responsibilities','I honor the responsibilities I attended to today. What remains can wait until I am ready to return.','gita','Intellect'],
   ['evening-expectations','Release expectations','I release my attachment to the outcomes of my actions. I allow the day to be as it was.','gita','Wisdom'],
   ['evening-rest','Set down the day','I give myself permission to set down the burdens of this day. I make space for peace and rest.','contemporary','Mind']
  ]}
 };
 const CONTEXT_THEMES=[
  {id:'self-worth',title:'Self-worth & confidence',tone:'lilac',symbol:'✧',picks:['awareness-self-worth-1','awareness-self-kindness-1','samyama-compassion','journal-theme-ge7zr4'],themes:['self','parts','archetypes']},
  {id:'peace',title:'Inner peace & acceptance',tone:'blue',symbol:'◌',picks:['intro-8','samyama-rain','journal-theme-8a4wjp','journal-theme-fi88g6','journal-theme-bqfzrc'],themes:['breath','emotions','mind']},
  {id:'relationships',title:'Love & relationships',tone:'rose',symbol:'♡',picks:['journal-theme-1hegcdh','journal-theme-f1g0ep','journal-theme-1svft5','archetype-caregiver','prayer-harmony'],themes:[]},
  {id:'purpose',title:'Purpose & clarity',tone:'mint',symbol:'◇',picks:['journal-theme-b4gllo','awareness-intellect-values-1','journal-theme-yixaai','journal-theme-xzpylt'],themes:['intellect','wisdom']},
  {id:'body',title:'Health & wellbeing',tone:'blue',symbol:'☼',picks:['awareness-body-signals-1','intro-4','gratitude-body'],themes:['body','nature']},
  {id:'gratitude',title:'Gratitude & connection',tone:'mint',symbol:'✿',picks:['gratitude-arrival','gratitude-world','gratitude-body','prayer-peace'],themes:['gratitude','prayer']},
  {id:'morning',title:'Morning connection',tone:'sand',symbol:'☀'},
  {id:'evening',title:'Evening release',tone:'lilac',symbol:'☾'}
 ];
 const ritualRecords=Object.values(RITUALS).flatMap(r=>r.records.map(([id,title,affirmation,foundation,dimension])=>({id,title,affirmation,foundation,dimension,topic:'daily-practice',source:foundation==='gita'?'Samyama · Inspired by the Bhagavad Gītā':'Samyama · Daily contemplation',guide:'today.html#dailyRituals'})));
 const hash=s=>{let h=2166136261;for(let i=0;i<s.length;i++){h^=s.charCodeAt(i);h=Math.imul(h,16777619);}return(h>>>0).toString(36);};
 const clean=s=>typeof s==='string'?s.trim():'';
 function build(records){
  const topics=groups.flatMap(g=>g.topics.map(([id,title,match,guide])=>({id,title,group:g.title,groupId:g.id,match,guide:guide?'wisdom-learning.html#'+guide:null})));
  const all=[...intros.map(([topic,title,meaning,affirmation,question],i)=>({id:'intro-'+i,deckTopic:topic,title,meaning,affirmation,question,source:'Samyama · Introductory overview',guide:'wisdom-learning.html#'+topic})),...records,...ritualRecords];
  const cardsById=new Map(),entries=all.map(r=>{
   const decks={learning:[],affirmations:[],reflections:[],gratitude:[]};
   const add=(type,body,label)=>{
    const text=clean(body);if(!text)return;
    const title=clean(r.title)||'Wisdom', source=clean(r.source)||'Samyama';
    const identity=[type,title,source,text].join('\u001f'),id='wisdom-'+type+'-'+hash(identity);
    if(cardsById.has(id)&&cardsById.get(id).identity!==identity)throw Error('Wisdom card ID collision.');
    if(!cardsById.has(id))cardsById.set(id,{id,identity,type,title,text,source,label,sourceGroup:r.foundation||'intro',theme:themeOf(r),practiceGroup:r.kind==='prayer'?'prayer':'gratitude',recordId:r.id,sourceHref:r.guide||'reflections.html#wisdom-'+encodeURIComponent(r.foundation)+'/'+encodeURIComponent(r.id)});
    decks[type].push(cardsById.get(id));
   };
   add('learning',r.meaning,'Teaching');add('learning',r.wisdom,'Everyday wisdom');
   add('affirmations',r.affirmation,'Affirmation');
   add('reflections',r.question,'Reflection');
   for(const q of Array.isArray(r.deep)?r.deep:[])add('reflections',q,'Further enquiry');
   if(r.foundation==='gratitude')add('gratitude',r.meaning,r.kind==='prayer'?'Prayer':'Gratitude practice');
   else if(r.dimension==='Body'&&r.topic==='gratitude')add('gratitude',r.live,'Gratitude practice');
   return{r,decks};
  });
  function cards(topic='all',type='learning'){
   const selected=topics.find(t=>t.id===topic),scope=topics.filter(t=>t.groupId===topic);
   const matches=(r,t)=>r.deckTopic?r.deckTopic===t.id:t.match(r);
   return [...new Map(entries.filter(({r})=>topic==='all'||topic==='practice'||(selected&&matches(r,selected))||scope.some(t=>matches(r,t))).flatMap(({decks})=>decks[type]||[]).map(c=>[c.id,c])).values()];
  }
  function practiceCards(type,source='all',theme='all'){
   return cards('all',type).filter(c=>(source==='all'||c.sourceGroup===source)&&(theme==='all'||(type==='gratitude'?c.practiceGroup:c.theme)===theme));
  }
  function ritualCards(key){
   const ritual=RITUALS[key];if(!ritual)return [];
   return ritual.records.flatMap(([id])=>cards('all','affirmations').filter(c=>c.recordId===id));
  }
  function contextCards(key='all'){
   if(key==='all')return cards('all','affirmations');
   if(Object.hasOwn(RITUALS,key))return ritualCards(key);
   const theme=CONTEXT_THEMES.find(t=>t.id===key),all=cards('all','affirmations');
   if(!theme)return all;
   const picked=theme.picks.flatMap(id=>all.filter(c=>c.recordId===id));
   return [...new Map([...picked,...all.filter(c=>theme.themes.includes(c.theme)&&!ritualRecords.some(r=>r.id===c.recordId))].map(c=>[c.id,c])).values()];
  }
  function groupCards(cards){
   const grouped=new Map();
   for(const card of cards){if(!grouped.has(card.title))grouped.set(card.title,{title:card.title,cards:[]});grouped.get(card.title).cards.push(card);}
   return [...grouped.values()];
  }
  function parseRoute(hash){
   const [scope='',requested='',part='',themePart='',last='']=String(hash||'').replace(/^#/,'').split('/');
   const practice=scope==='practice'||((scope==='all'||!scope)&&['affirmations','reflections','gratitude'].includes(requested));
   if(practice){
    const type=['affirmations','reflections','gratitude'].includes(requested)?requested:'affirmations';
    const legacy=part.startsWith('wisdom-');
    const source=type==='gratitude'||legacy?'all':SOURCES.some(([id])=>id===part)?part:'all';
    const possible=type==='gratitude'?['gratitude','prayer']:THEMES.map(([id])=>id);
    const theme=possible.includes(themePart)?themePart:'all';
    const id=legacy?part:last;
    return {scope:'practice',type,source,theme,id};
   }
   const selected=topics.find(t=>t.id===scope);
   return{scope:selected||groups.some(g=>g.id===scope)?scope:'all',type:Object.hasOwn(TYPES,requested)?requested:'learning',source:'all',theme:'all',id:part};
  }
  function routePath(route){
   if(route.scope==='practice')return '#practice/'+route.type+'/'+(route.source||'all')+'/'+(route.theme||'all')+(route.id?'/'+route.id:'');
   return '#'+route.scope+'/'+route.type+(route.id?'/'+route.id:'');
  }
  return{groups:groups.map(g=>({...g,topics:topics.filter(t=>t.group===g.title)})),topics,types:ALL_TYPES,cards,practiceCards,ritualCards,contextCards,groupCards,parseRoute,routePath,byId:id=>cardsById.get(id)};

 }
 function findSaved(state,card){return state.items.find(i=>i.kind===ALL_TYPES[card.type].kind&&i.origin?.type==='library'&&i.origin?.id===card.id);}
 function saveCard(M,state,card,{id,practice=false,days=7,today=M.dateKey(),replace=false,restore=false}={}){
  let item=findSaved(state,card),next=state;
  if(item?.archived){if(!restore)throw Error('Restore this archived card before using it.');next=M.archive(next,item.id,false);}
  if(!item){next=M.saveItem(next,{kind:ALL_TYPES[card.type].kind,title:card.title,text:card.text,origin:{type:'library',id:card.id,label:card.source,version:'1'}},{id});item=findSaved(next,card);}
  // A return to the same focus must never silently reset days or resume a paused focus.
  if(practice&&next.focus?.itemId!==item.id)next=M.startFocus(next,item.id,days,today,replace);
  return next;
 }
 return{TYPES,ALL_TYPES,SOURCES,THEMES,RITUALS,CONTEXT_THEMES,build,findSaved,saveCard};
});
