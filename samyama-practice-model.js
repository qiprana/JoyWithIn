/* My Practice is a view of the same Journey store. Suggested cards keep their Wisdom IDs. */
(function(root,factory){
 const api=factory(typeof module==='object'&&module.exports?require('./samyama-journey-store.js'):root.SamyamaJourney,typeof module==='object'&&module.exports?require('./samyama-wisdom-decks.js'):root.SamyamaWisdomDecks);
 if(typeof module==='object'&&module.exports)module.exports=api;else root.SamyamaPractice=api;
})(typeof globalThis==='object'?globalThis:this,function(M,D){
 'use strict';
 const areas=[
  {id:'emotions',title:'Emotional wellbeing',description:'Understand and welcome my feelings',tone:'rose',symbol:'♡',picks:[['affirmations','samyama-rain'],['reflections','awareness-emotions-foundation-1'],['learning','samyama-rain']]},
  {id:'self-worth',title:'Self-worth & confidence',description:'Meet myself with kindness',tone:'lilac',symbol:'✧',picks:[['affirmations','awareness-self-worth-1'],['reflections','samyama-compassion'],['learning','samyama-compassion']]},
  {id:'peace',title:'Inner peace & stress',description:'Find space and steadiness',tone:'mint',symbol:'◌',picks:[['affirmations','intro-8'],['reflections','awareness-mind-stillness-1'],['routine','centering']]},
  {id:'relationships',title:'Relationships & boundaries',description:'Connect with respect and care',tone:'rose',symbol:'∞',picks:[['affirmations','archetype-caregiver'],['reflections','journal-theme-1svft5'],['learning','archetype-caregiver']]},
  {id:'body',title:'Health & body awareness',description:'Listen to and nourish my body',tone:'mint',symbol:'☼',picks:[['affirmations','awareness-body-signals-1'],['reflections','awareness-body-signals-1'],['gratitude','gratitude-body']]},
  {id:'rhythm',title:'Daily rhythm & balance',description:'Build supportive routines',tone:'sand',symbol:'◷',picks:[['affirmations','intro-4'],['reflections','intro-4'],['routine','morning']]},
  {id:'purpose',title:'Purpose & direction',description:'Live with clarity and intention',tone:'lilac',symbol:'◇',picks:[['affirmations','journal-theme-b4gllo'],['reflections','awareness-intellect-values-1'],['learning','journal-theme-b4gllo']]},
  {id:'gratitude',title:'Gratitude & connection',description:'Notice what sustains me',tone:'sand',symbol:'✿',picks:[['affirmations','gratitude-arrival'],['reflections','gratitude-world'],['gratitude','gratitude-arrival']]}
 ];
 const routines={
  centering:{kind:'routine',routineType:'centering',title:'A moment of centering',text:'Find a comfortable position.\nNotice the support beneath you.\nLet your breath be natural; notice what is here.\nWhen you are ready, return your attention to your surroundings.',origin:{type:'suggestion',id:'practice-centering',label:'Samyama · Centering practice',version:'1'}},
  morning:{kind:'routine',routineType:'dinacarya',title:'A gentle morning rhythm',text:'Take a moment to notice how you feel on waking.\nMake space for your usual personal care.\nChoose one small intention for your day.\nNotice what feels supportive as the morning unfolds.',origin:{type:'suggestion',id:'practice-morning-rhythm',label:'Samyama · Daily rhythm',version:'1'}}
 };
 const defaults=[['affirmations','intro-8'],['routine','centering'],['gratitude','gratitude-arrival']];
 const coreDefaults={
  affirmation:{kind:'affirmation',title:'Growing at my own pace',text:'I am enough as I am, and I allow myself to grow at my own pace.',origin:{type:'suggestion',id:'practice-affirmation-enough',label:'Samyama · Starting affirmation',version:'1'}},
  reflection:{kind:'reflection',title:'Expectations of myself',text:'What expectations am I placing on myself?',origin:{type:'suggestion',id:'practice-reflection-expectations',label:'Samyama · Starting reflection',version:'1'}}
 };
 function personalSuggestion(item,type){return {id:item.origin.id,type,title:item.title,text:item.text,source:item.origin.label,item,area:null};}
 function selection(ids){return [...new Set(Array.isArray(ids)?ids:[])].filter(id=>areas.some(a=>a.id===id)).slice(0,2);}
 function preferences(state){
  const p=state.practice||{},valid=new Set(state.items.filter(i=>!i.archived).map(i=>i.id));
  return {areas:selection(p.areas),pinned:[...new Set(Array.isArray(p.pinned)?p.pinned:[])].filter(id=>valid.has(id))};
 }
 function selectAreas(state,ids){return {...state,practice:{...preferences(state),areas:selection(ids)}};}
 function pin(state,id){if(!state.items.some(i=>i.id===id&&!i.archived))throw Error('Choose an available Journey entry.');const p=preferences(state);return {...state,practice:{...p,pinned:[...new Set([...p.pinned,id])]}};}
 function unpin(state,id){const p=preferences(state);return {...state,practice:{...p,pinned:p.pinned.filter(x=>x!==id)}};}
 function getSuggestions(catalog,ids){
  const selected=selection(ids),pairs=selected.length?selected.flatMap(id=>areas.find(a=>a.id===id).picks.map(p=>({p,area:id}))):defaults.map(p=>({p,area:null}));
  const seen=new Set(),out=[];
  for(const {p:[type,key],area} of pairs){
   let suggestion;
   if(type==='routine'&&routines[key]){const item=routines[key];suggestion={id:item.origin.id,type,title:item.title,text:item.text,source:item.origin.label,item,area};}
   else if(type!=='routine'){const card=catalog.cards('all',type).find(c=>c.recordId===key);if(card)suggestion={...card,card,area};}
   if(suggestion&&!seen.has(suggestion.id)){seen.add(suggestion.id);out.push(suggestion);}
  }
  return out;
 }
 function findSaved(state,suggestion){return suggestion.card?D.findSaved(state,suggestion.card):state.items.find(i=>i.kind===suggestion.item.kind&&i.origin?.type==='suggestion'&&i.origin?.id===suggestion.id);}
 function addSuggestion(state,suggestion,{id,restore=false}={}){
  let next=state,existing=findSaved(state,suggestion);
  if(existing?.archived&&!restore)throw Error('Restore this archived entry before adding it.');
  if(suggestion.card)next=D.saveCard(M,next,suggestion.card,{id,restore,practice:false});
  else if(existing?.archived)next=M.archive(next,existing.id,false);
  else if(!existing)next=M.saveItem(next,suggestion.item,{id});
  return pin(next,findSaved(next,suggestion).id);
 }
 // Core cards are available independently; only an explicit choice changes the multi-day focus.
 function coreCard(state,catalog,kind){
  const focus=state.items.find(i=>i.id===state.focus?.itemId&&i.kind===kind&&!i.archived);
  if(focus)return {item:focus,saved:true,active:true,suggestion:null};
  const pinned=pinnedItems(state).find(i=>i.kind===kind&&!i.integrated);
  if(pinned)return {item:pinned,saved:true,active:false,suggestion:null};
  const type=kind==='affirmation'?'affirmations':'reflections',prefs=preferences(state);
  const suggested=prefs.areas.length?getSuggestions(catalog,prefs.areas).find(c=>c.type===type&&!findSaved(state,c)?.archived):null;
  const previous=state.items.find(i=>i.kind===kind&&!i.archived&&!i.integrated);
  if(!suggested&&previous)return {item:previous,saved:true,active:false,suggestion:null};
  const suggestion=suggested||personalSuggestion(coreDefaults[kind],type);
  const existing=findSaved(state,suggestion);
  if(existing&&!existing.archived)return {item:existing,saved:true,active:false,suggestion:null};
  return {item:suggestion.item?{...suggestion.item,id:suggestion.id}:{id:suggestion.id,kind,title:suggestion.title,text:suggestion.text,origin:{type:'library',id:suggestion.id,label:suggestion.source,version:'1'}},saved:false,active:false,suggestion};
 }
 function pinnedItems(state){return preferences(state).pinned.map(id=>state.items.find(i=>i.id===id)).filter(Boolean);}
 return {areas,routines,coreDefaults,personalSuggestion,coreCard,selection,preferences,selectAreas,pin,unpin,getSuggestions,findSaved,addSuggestion,pinnedItems};
});
