/* Versioned personal workspace. Separate preview key; never overwrites legacy stores. */
(function(root,factory){
 const api=factory();if(typeof module==='object'&&module.exports)module.exports=api;else root.SamyamaJourney=api;
})(typeof globalThis==='object'?globalThis:this,function(){
 'use strict';
 const KEY='samyama.myJourney.preview.v1';
 const KINDS=['affirmation','reflection','lesson','emotion','parts','body','routine','food','journal','gratitude','enquiry','insight','goal','vision','intention','value'];
 const FOCUSABLE=['affirmation','reflection','lesson','gratitude','enquiry','insight','goal','vision','intention','value'];
 const DURATIONS=[0,3,7,14,21];
 const ROUTINE_ROUTES={dinacarya:'dinacarya',yoga:'yoga',seasonal:'seasonal'};
 function kindFor(route){return Object.hasOwn(ROUTINE_ROUTES,route)?'routine':route;}
 function routeFor(item){return item.kind==='routine'&&Object.hasOwn(ROUTINE_ROUTES,item.routineType)?ROUTINE_ROUTES[item.routineType]:item.kind;}
 function matchesRoute(item,route){return route==='routine'?item.kind==='routine':routeFor(item)===route;}
 function initial(){return{version:1,items:[],focus:null};}
 function dateKey(date=new Date()){return [date.getFullYear(),String(date.getMonth()+1).padStart(2,'0'),String(date.getDate()).padStart(2,'0')].join('-');}
 function dayNumber(key){
  if(!/^\d{4}-\d{2}-\d{2}$/.test(key||''))throw Error('Invalid calendar date');
  return Date.parse(key+'T00:00:00Z')/86400000;
 }
 function shiftDate(key,days){return new Date((dayNumber(key)+days)*86400000).toISOString().slice(0,10);}
 function elapsed(from,to){return Math.max(0,dayNumber(to)-dayNumber(from));}
 function validate(data){
  if(!data||data.version!==1||!Array.isArray(data.items))throw Error('Unknown Journey data. Existing records have not been changed.');
  if(data.items.some(i=>!i||typeof i.id!=='string'||!KINDS.includes(i.kind)||typeof i.text!=='string'||typeof i.title!=='string'))throw Error('Invalid Journey data. Existing records have not been changed.');
  if(new Set(data.items.map(x=>x.id)).size!==data.items.length)throw Error('Duplicate Journey records.');
  if(data.focus&&(!data.items.some(x=>x.id===data.focus.itemId&&!x.archived)||!['active','paused'].includes(data.focus.status)||!Number.isInteger(data.focus.days)||data.focus.days<0))throw Error('Invalid focus data.');
  return data;
 }
 function read(storage){const raw=storage.getItem(KEY);return raw===null?initial():validate(JSON.parse(raw));}
 function transact(storage,change){const next=change(read(storage));validate(next);storage.setItem(KEY,JSON.stringify(next));return next;}
 function text(value,max=20000){return String(value??'').trim().slice(0,max);}
 function saveItem(state,input,{id,now=new Date().toISOString()}={}){
  if(!KINDS.includes(input.kind))throw Error('Choose a valid section.');
  const words=text(input.text);
  if(!words)throw Error('Please write something first.');
  const previous=input.id?state.items.find(x=>x.id===input.id):null;
  if(input.id&&!previous)throw Error('This entry no longer exists.');
  if(previous&&previous.kind!==input.kind)throw Error('An existing entry stays in its original section.');
  const item={...previous,id:previous?.id||id,kind:input.kind,title:text(input.title,120),text:words,createdAt:previous?.createdAt||now,updatedAt:now,archived:previous?.archived||false,integrated:previous?.integrated||false};
  if(!item.id)throw Error('Missing entry ID.');
  if(input.kind==='routine')item.routineType=['dinacarya','yoga','seasonal','centering','other'].includes(input.routineType)?input.routineType:(previous?.routineType||'other');
  if(input.kind==='journal'||input.kind==='enquiry'){
   if(input.prompt!==undefined)item.prompt=text(input.prompt,300);
   if(input.focusId!==undefined)item.focusId=text(input.focusId,100);
   if(input.focusTitle!==undefined)item.focusTitle=text(input.focusTitle,120);
   if(input.date!==undefined){dayNumber(input.date);item.date=input.date;}
  }
  if(input.origin?.type==='starter'||input.origin?.type==='library'||input.origin?.type==='suggestion')item.origin={type:input.origin.type,id:text(input.origin.id,160),label:text(input.origin.label,160),version:text(input.origin.version,40)};
  if(item.origin?.id&&!previous&&state.items.some(x=>x.kind===item.kind&&x.origin?.type===item.origin.type&&x.origin?.id===item.origin.id))throw Error('This item already belongs to your journey.');
  return{...state,items:previous?state.items.map(x=>x.id===item.id?item:x):[item,...state.items]};
 }
 function archive(state,id,archived=true){
  if(!state.items.some(x=>x.id===id))throw Error('Entry not found.');
  return{...state,items:state.items.map(x=>x.id===id?{...x,archived}:x),focus:archived&&state.focus?.itemId===id?null:state.focus};
 }
 function remove(state,id){return{...state,items:state.items.filter(x=>x.id!==id),focus:state.focus?.itemId===id?null:state.focus};}
 function startFocus(state,id,days,today=dateKey(),replace=false){
  if(!DURATIONS.includes(days))throw Error('Choose a suggested duration.');
  dayNumber(today);
  const item=state.items.find(x=>x.id===id&&!x.archived&&FOCUSABLE.includes(x.kind));if(!item)throw Error('Choose an available personal focus.');
  if(state.focus&&state.focus.itemId!==id&&!replace)throw Error('Choose whether to replace your current focus.');
  return{...state,items:state.items.map(x=>x.id===id?{...x,integrated:false}:x),focus:{itemId:id,status:'active',startedOn:today,days,pausedOn:null}};
 }
 function focusInfo(state,today=dateKey()){
  if(!state.focus)return null;const focus=state.focus;
  const item=state.items.find(x=>x.id===focus.itemId);
  if(!item)return null;
  const day=elapsed(focus.startedOn,focus.pausedOn||today)+1;
  return{item,focus,day,complete:focus.days>0&&day>focus.days};
 }
 function manageFocus(state,action,today=dateKey(),days=7){
  if(!state.focus)throw Error('No focus selected.');
  const focus=state.focus;
  if(action==='pause'&&focus.status==='active')return{...state,focus:{...focus,status:'paused',pausedOn:today}};
  if(action==='resume'&&focus.status==='paused')return{...state,focus:{...focus,status:'active',startedOn:shiftDate(focus.startedOn,elapsed(focus.pausedOn,today)),pausedOn:null}};
  if(action==='extend'){
   if(!DURATIONS.includes(days))throw Error('Choose a duration.');
   const current=focusInfo(state,today);
   return{...state,focus:{...focus,days:days?Math.max(focus.days,current.day-1)+days:0}};
  }
  if(action==='integrate')return{...state,items:state.items.map(x=>x.id===focus.itemId?{...x,integrated:true}:x),focus:null};
  if(action==='stop')return{...state,focus:null};
  return state;
 }
 function routineSteps(item){return item.kind==='routine'?item.text.split(/\r?\n/).map(s=>s.trim()).filter(Boolean):[];}
 function displayTitle(item){return item.title||item.text.split(/\r?\n/)[0].slice(0,72)||(item.kind==='journal'?'Journal entry':'Untitled');}
 return{KEY,KINDS,FOCUSABLE,DURATIONS,kindFor,routeFor,matchesRoute,initial,dateKey,elapsed,shiftDate,validate,read,transact,saveItem,archive,remove,startFocus,focusInfo,manageFocus,routineSteps,displayTitle};
});
