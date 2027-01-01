/* Today is a read/write projection of the shared Journey model, never a second store. */
(function(root,factory){
 const api=factory(typeof module==='object'&&module.exports?require('./samyama-journey-store.js'):root.SamyamaJourney);
 if(typeof module==='object'&&module.exports)module.exports=api;else root.SamyamaToday=api;
})(typeof globalThis==='object'?globalThis:this,function(M){
 'use strict';
 const suggestion={kind:'affirmation',title:'Growing at my own pace',text:'I can grow at my own pace.',origin:{type:'suggestion',id:'grow-at-own-pace',label:'Samyama starting affirmation',version:'1'}};
 const prompts=['What is present within me today?','What helped me feel more like myself today?','Where could I offer myself a little more kindness?','What is one thing I appreciate today?','What am I learning about myself?','What matters most to me right now?'];
 const focusPrompt='What am I noticing as I return to my focus today?';
 function view(state,today=M.dateKey()){
  const focus=M.focusInfo(state,today);
  const choices=state.items.filter(i=>!i.archived&&M.FOCUSABLE.includes(i.kind));
  const routines=state.items.filter(i=>!i.archived&&i.kind==='routine'&&M.routineSteps(i).length);
  const dailyJournal=state.items.filter(i=>!i.archived&&i.kind==='journal'&&i.date===today);
  // Never rotate a focus merely because the suggested duration has elapsed.
  const suggestionItem=state.items.find(x=>x.kind===suggestion.kind&&x.origin?.type===suggestion.origin.type&&x.origin?.id===suggestion.origin.id)||null;
  return {focus,choices,routines,dailyJournal,suggestion,suggestionItem,defaultPrompt:focus?focusPrompt:prompts[0]};
 }
 function choose(state,{selection,days,today=M.dateKey(),id,replace=false}){
  let next=state,selected=selection;
  if(selection==='suggested'){
   const old=state.items.find(x=>x.kind===suggestion.kind&&x.origin?.type===suggestion.origin.type&&x.origin?.id===suggestion.origin.id);
   if(old){
    if(old.archived)throw Error('Restore this affirmation in My Journey before using it again.');
    selected=old.id;
   }else{
    next=M.saveItem(state,suggestion,{id});
    selected=id;
   }
  }
  // Re-selecting the same focus must not restart the calendar or silently lose its progress.
  if(next.focus?.itemId===selected)return next;
  return M.startFocus(next,selected,days,today,replace);
 }
 function journalInput({text,prompt,focus,today=M.dateKey()}){
  return {kind:'journal',title:'',text,prompt,date:today,focusId:focus?.id||'',focusTitle:focus?M.displayTitle(focus):''};
 }
 return {suggestion,prompts,focusPrompt,view,choose,journalInput};
});
