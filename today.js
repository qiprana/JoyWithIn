(function(){
'use strict';
const M=window.SamyamaJourney,T=window.SamyamaToday,$=id=>document.getElementById(id);
let state=M.initial(),ready=true,linked=null,operation='choose',lastFocusId=null;
const el=(tag,cls,words)=>{const n=document.createElement(tag);if(cls)n.className=cls;if(words!==undefined)n.textContent=words;return n;};
const button=(words,cls,fn)=>{const b=el('button',cls,words);b.type='button';b.addEventListener('click',fn);return b;};
const anchor=(words,href,cls)=>{const a=el('a',cls,words);a.href=href;return a;};
const newId=()=>globalThis.crypto?.randomUUID?.()||Date.now().toString(36)+'-'+Math.random().toString(36).slice(2);
const types={affirmation:'Affirmation',reflection:'Reflection',lesson:'Life lesson',gratitude:'Gratitude',enquiry:'Guided enquiry',insight:'Personal insight',goal:'Goal',vision:'Vision',intention:'Intention',value:'Value'};
const routineTypes={dinacarya:'Dinacaryā',yoga:'Yoga',seasonal:'Seasonal practice',centering:'Centering',other:'Personal routine'};
const view=()=>T.view(state);
function read(){try{state=M.read(localStorage);ready=true;}catch(e){ready=false;$('todayNotice').textContent='Your Journey data could not be read. Existing data has not been changed.';}}
function write(fn,notice=$('todayNotice')){
 try{if(!ready)throw Error('Your existing Journey data is unavailable. Nothing has been changed.');state=M.transact(localStorage,fn);return true;}catch(e){notice.textContent=e?.message||'Could not save. Please try again.';return false;}
}
function play(item){
 const items=item.kind==='routine'?M.routineSteps(item).map((step,index)=>({id:item.id+'-'+index,title:M.displayTitle(item),text:step})):
 [{id:item.id,title:item.title||types[item.kind]||'My focus',text:item.text,source:item.origin?.label||''}];
 window.SamyamaPlayer?.open({items,title:item.kind==='routine'?'My routine':'My contemplative practice',autoplay:true});
}
function manage(action){
 if(action==='integrate'&&!confirm('Keep this entry as integrated and end the current focus?'))return;
 if(action==='stop'&&!confirm('Stop practising this focus? The entry and your journal stay saved.'))return;
 if(write(s=>M.manageFocus(s,action))){
  $('todayNotice').textContent={pause:'Focus paused.',resume:'Focus resumed.',integrate:'Focus integrated. Your entry remains in My Journey.',stop:'Your focus is saved in My Journey for later.'}[action];
  render();
 }
}
function linkJournal(item){
 linked=item;$('todayPrompt').value=T.focusPrompt;renderLinked();$('todayText').focus();$('todayJournal').scrollIntoView({behavior:'smooth',block:'nearest'});
}
function renderLinked(){
 const label=$('todayLinked');label.replaceChildren();label.hidden=!linked;
 if(linked)label.append(document.createTextNode('Reflecting on: '+M.displayTitle(linked)+' '),button('Unlink','mj-text-btn',()=>{linked=null;$('todayPrompt').value='';renderLinked();}));
}
function focusCard(){
 const root=$('todayFocus'),v=view(),f=v.focus;root.replaceChildren();
 const h=el('h2','','My current focus');h.id='todayFocusTitle';
 const head=el('div','mj-card-head');head.append(h);
 if(f){const status=f.focus.status==='paused'?'Paused':f.complete?'Time to check in':f.focus.days?'Day '+f.day+' of '+f.focus.days:'At my own pace';head.append(el('span','mj-chip',status));}
 else head.append(el('span','mj-chip','A place to begin'));
 root.append(head);
 const body=el('div','mj-focus-body'),actions=el('div','mj-actions');
 if(!f){
  const candidate=v.choices.find(i=>!i.integrated)||(v.suggestionItem&&!v.suggestionItem.archived?v.suggestionItem:null);
  const item=candidate||T.suggestion;
  body.append(el('p','mj-label',candidate?'From My Journey · '+(types[item.kind]||'Personal focus'):'An affirmation to explore'));
  body.append(el('p','mj-focus-quote'+(item.text.length>180?' mj-long':''),item.text),el('p','mj-focus-description','Choose one thought to return to for a few days, as long as it feels meaningful.'));
  if(!candidate&&v.suggestionItem?.archived){
   actions.append(anchor('Restore in My Journey','my-journey.html#affirmation','mj-btn mj-light'));
  }else{
   const select=button(candidate?'Choose this focus':'Choose this affirmation','mj-btn mj-light',()=>openFocus(candidate?candidate.id:'suggested'));select.disabled=!ready;actions.append(select);
  }
  if(v.choices.length){const choose=button(candidate?'Choose another':'Choose from My Journey','mj-focus-link',()=>openFocus(''));choose.disabled=!ready;actions.append(choose);}
  else actions.append(anchor('Explore wisdom','wisdom.html','td-focus-link'));
 }else{
  const item=f.item;body.append(el('p','mj-label',(types[item.kind]||'Personal focus')+' · '+M.displayTitle(item)),el('p','mj-focus-quote'+(item.text.length>180?' mj-long':''),item.text));
  body.append(el('p','mj-focus-description',f.focus.status==='paused'?'Take your time. Resume whenever you are ready.':f.complete?'Return to this focus, extend it, or integrate it into your journey.':'Return to this thought and notice what it means to you today.'));
  actions.append(button(f.focus.status==='paused'?'Resume focus':'▶ Practise','mj-btn mj-light',()=>f.focus.status==='paused'?manage('resume'):play(item)),button('Reflect in my journal','mj-focus-link',()=>linkJournal(item)));
 }
 root.append(body,actions);
 if(f){const details=el('details','mj-focus-actions td-focus-actions');details.append(el('summary','','Manage focus'));const tools=el('div','mj-actions');if(f.focus.status==='active')tools.append(button('Pause','',()=>manage('pause')));
  tools.append(button('Extend','',()=>openFocus(f.item.id,'extend')),button('Integrate','',()=>manage('integrate')),button('Stop practising','',()=>manage('stop')),button('Change focus','',()=>openFocus('')));details.append(tools);root.append(details);
 }
}
function openFocus(selection='',mode='choose'){
 operation=mode;const v=view(),select=$('todayChoice');select.replaceChildren();$('todayChoiceField').hidden=mode==='extend';
 // Saved headings are individual choices, not copies of the personal records.
 const suggestedExisting=v.choices.find(x=>x.origin?.type===T.suggestion.origin.type&&x.origin?.id===T.suggestion.origin.id);
 if(!suggestedExisting&&!state.items.some(x=>x.origin?.type===T.suggestion.origin.type&&x.origin?.id===T.suggestion.origin.id))select.append(new Option('Growing at my own pace · Suggested affirmation','suggested'));
 for(const item of v.choices)select.append(new Option(M.displayTitle(item)+' · '+(types[item.kind]||'Personal focus'),item.id));
 select.value=selection&&Array.from(select.options).some(o=>o.value===selection)?selection:(v.focus?.item.id||v.choices[0]?.id||'suggested');
 if(!select.value&&select.options.length)select.selectedIndex=0;
 $('todayFocusDialogTitle').textContent=mode==='extend'?'Extend my focus':'Choose a focus';
 $('todayFocusExplanation').textContent=mode==='extend'?'Add time to your existing focus, or keep it open-ended.':v.focus?'Choosing a different focus replaces the current one; your previous practice and journal stay saved.':'This is your own practice, not a requirement or a streak.';
 $('todayDuration').value='7';$('todayFocusStatus').textContent='';$('todayStartFocus').textContent=mode==='extend'?'Extend practice':'Start practising';
 previewChoice();$('todayFocusDialog').showModal();
}
function previewChoice(){
 const value=$('todayChoice').value,item=operation==='extend'?view().focus?.item:value==='suggested'?T.suggestion:state.items.find(x=>x.id===value);
 $('todayFocusPreview').textContent=item?.text||'Choose an available focus.';
}
function routines(){
 const items=view().routines,root=$('todayRoutineList');root.replaceChildren();$('todayRoutines').hidden=!items.length;
 for(const item of items.slice(0,3)){
  const card=el('article','td-routine');card.append(el('p','td-routine-kind',routineTypes[item.routineType]||'Personal routine'),el('h3','',M.displayTitle(item)),el('p','',M.routineSteps(item).length+' '+(M.routineSteps(item).length===1?'practice':'practices')));
  const row=el('div','mj-actions');row.append(button('▶ Begin routine','mj-btn mj-secondary',()=>play(item)));card.append(row);root.append(card);
 }
}
function render(){
 const v=view(),focusId=v.focus?.item.id||null;
 if(lastFocusId!==focusId&&!$('todayText').value.trim()){
  linked=v.focus?.item||null;$('todayPrompt').value=v.defaultPrompt;
 }
 lastFocusId=focusId;focusCard();routines();renderLinked();
 $('todayJournalCount').textContent=v.dailyJournal.length?v.dailyJournal.length+' '+(v.dailyJournal.length===1?'entry':'entries')+' saved today.':'A moment to notice what is within.';
 $('todaySave').disabled=!ready;
 const focusOption=Array.from($('todayPrompt').options).find(o=>o.value===T.focusPrompt);focusOption.disabled=!v.focus;
}
$('todayDate').textContent=new Date().toLocaleDateString(undefined,{weekday:'long',month:'long',day:'numeric'});
$('todayPrompt').append(new Option('No prompt — free-flow writing',''),new Option(T.focusPrompt,T.focusPrompt),...T.prompts.map(p=>new Option(p,p)));
$('todayPrompt').value=T.prompts[0];
$('todayPrompt').addEventListener('change',()=>{linked=$('todayPrompt').value===T.focusPrompt?(view().focus?.item||null):null;renderLinked();});
$('todayChoice').addEventListener('change',previewChoice);
$('todayFocusClose').addEventListener('click',()=>$('todayFocusDialog').close());$('todayCancelFocus').addEventListener('click',()=>$('todayFocusDialog').close());
$('todayFocusForm').addEventListener('submit',e=>{e.preventDefault();const days=Number($('todayDuration').value),selection=$('todayChoice').value;
 if(!write(s=>operation==='extend'?M.manageFocus(s,'extend',M.dateKey(),days):T.choose(s,{selection,days,id:newId(),replace:true}),$('todayFocusStatus')))return;
 $('todayFocusDialog').close();$('todayNotice').textContent=operation==='extend'?'Focus extended.':'Your focus is ready. It will stay with you until you choose to change it.';render();
});
$('todayJournalForm').addEventListener('submit',e=>{
 e.preventDefault();const text=$('todayText').value.trim();if(!text){$('todayJournalStatus').textContent='Write a few words before saving.';$('todayText').focus();return;}
 if(write(s=>M.saveItem(s,T.journalInput({text,prompt:$('todayPrompt').value,focus:linked}),{id:newId()}),$('todayJournalStatus'))){
  $('todayText').value='';$('todayJournalStatus').textContent='Saved to My Journey.';render();
 }
});
$('todayRelease').addEventListener('click',()=>{
 if(!$('todayText').value.trim())return;
 if(!confirm('Release this unsaved writing? Previously saved entries will stay in your journal.'))return;
 $('todayText').value='';$('todayJournalStatus').textContent='Released without saving.';
});
window.addEventListener('storage',e=>{if(e.key===M.KEY){read();render();}});
window.addEventListener('pageshow',()=>{read();render();});
read();if(view().focus){linked=view().focus.item;$('todayPrompt').value=T.focusPrompt;}render();
})();
