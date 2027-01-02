(function(){
'use strict';
const M=window.SamyamaJourney,T=window.SamyamaToday,P=window.SamyamaPractice,D=window.SamyamaWisdomDecks,$=id=>document.getElementById(id);
const catalog=D.build([...(window.JOY_SCRIPTURE?.records||[]),...(window.SAMYAMA_ADDITIONAL_WISDOM||[])]);
let state=M.initial(),ready=true,linked=null,operation='choose',lastFocusId=null,areaEditing=false,areaDraft=[],checkinKind='emotion',feeling='',reflectionCard=null,focusSuggestions=new Map();
const el=(tag,cls,words)=>{const n=document.createElement(tag);if(cls)n.className=cls;if(words!==undefined)n.textContent=words;return n;};
const button=(words,cls,fn)=>{const b=el('button',cls,words);b.type='button';b.addEventListener('click',fn);return b;};
const anchor=(words,href,cls)=>{const a=el('a',cls,words);a.href=href;return a;};
const newId=()=>globalThis.crypto?.randomUUID?.()||Date.now().toString(36)+'-'+Math.random().toString(36).slice(2);
const types={affirmation:'Affirmation',reflection:'Reflection',lesson:'Life lesson',gratitude:'Gratitude',routine:'Routine',enquiry:'Guided enquiry',insight:'Personal insight',goal:'Goal',vision:'Vision',intention:'Intention',value:'Value'};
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
let ritualKey='morning';
function playRitual(cards,title){window.SamyamaPlayer?.open({items:cards,title,autoplay:true});}
function renderRitual(){
 const root=$('ritualCards');root.replaceChildren();
 for(const card of catalog.ritualCards(ritualKey)){
  const row=el('article','td-ritual-entry');row.append(el('h3','',card.title),el('p','td-ritual-words',card.text),el('p','td-practice-source',card.source));
  const actions=el('div','mj-actions'),saved=D.findSaved(state,card);
  actions.append(button('▶ Play','mj-btn mj-secondary',()=>playRitual([card],D.RITUALS[ritualKey].title)));
  const add=button(saved&&!saved.archived?'✓ Saved':saved?.archived?'Restore affirmation':'+ Save to My affirmations','mj-btn mj-plain',()=>{
   if(saved?.archived&&!confirm('Restore this affirmation to My Journey?'))return;
   if(write(s=>D.saveCard(M,s,card,{id:newId(),restore:!!saved?.archived}),$('ritualStatus'))){render();$('ritualStatus').textContent='Saved “'+card.title+'” to My affirmations.';}
  });add.disabled=!ready||!!(saved&&!saved.archived);actions.append(add);row.append(actions);root.append(row);
 }
}
function openRitual(key){
 ritualKey=key;const ritual=D.RITUALS[key];$('ritualTitle').textContent=ritual.title;$('ritualDescription').textContent=ritual.description;$('ritualStatus').textContent='';renderRitual();$('ritualDialog').showModal();
}
function manage(action){
 if(action==='integrate'&&!confirm('Keep this entry as integrated and end the current focus?'))return;
 if(action==='stop'&&!confirm('Stop practising this focus? The entry and your journal stay saved.'))return;
 if(write(s=>M.manageFocus(s,action))){
  $('todayNotice').textContent={pause:'Focus paused.',resume:'Focus resumed.',integrate:'Focus integrated. Your entry remains in My Journey.',stop:'Your focus is saved in My Journey for later.'}[action];
  render();refreshReflectionActions();
 }
}
function linkJournal(item){
 linked=item;$('todayPrompt').value=T.focusPrompt;renderLinked();openJournal();
}
function renderLinked(){
 const label=$('todayLinked');label.replaceChildren();label.hidden=!linked;
 if(linked)label.append(document.createTextNode('Reflecting on: '+M.displayTitle(linked)+' '),button('Unlink','mj-text-btn',()=>{linked=null;$('todayPrompt').value='';renderLinked();}));
}
function focusStatus(f){return f.focus.status==='paused'?'Paused':f.complete?'Time to check in':f.focus.days?'Day '+f.day+' of '+f.focus.days:'At my own pace';}
function manageTools(f){
 const details=el('details','mj-focus-actions td-focus-actions');details.append(el('summary','','Manage focus'));
 const tools=el('div','mj-actions');
 tools.append(button(f.focus.status==='paused'?'Resume focus':'Pause','',()=>manage(f.focus.status==='paused'?'resume':'pause')));
 tools.append(button('Extend','',()=>openFocus(f.item.id,'extend')),button('Integrate','',()=>manage('integrate')),button('Stop practising','',()=>manage('stop')),button('Change focus','',()=>openFocus('')));
 details.append(tools);return details;
}
function core(kind){return P.coreCard(state,catalog,kind);}
function focusSelection(card){return card.saved?card.item.id:'core:'+card.suggestion.id;}
function focusCard(){
 const root=$('todayFocus'),v=view(),card=core('affirmation'),item=card.item,f=card.active?v.focus:null;root.replaceChildren();
 const head=el('div','mj-card-head'),h=el('h2','','My affirmation');h.id='todayFocusTitle';head.append(h);
 if(f)head.append(el('span','mj-chip',focusStatus(f)));root.append(head);
 const body=el('div','td-affirmation-body'),ornament=el('div','sy-invite-ornament','ॐ');ornament.setAttribute('aria-hidden','true');
 body.append(ornament,el('p','td-affirmation-title',M.displayTitle(item)),el('p','mj-focus-quote'+(item.text.length>180?' mj-long':''),item.text),el('p','td-affirmation-cue','Feel it. Embody it. Live it.'));
 root.append(body);
 const actions=el('div','mj-actions td-affirmation-actions');
 actions.append(button(f?.focus.status==='paused'?'Resume focus':'▶ Practise','mj-btn mj-primary',()=>f?.focus.status==='paused'?manage('resume'):play(item)));
 if(f)actions.append(button('Reflect in my journal','mj-focus-link',()=>linkJournal(item)));
 else{const choose=button('Choose this affirmation','mj-btn mj-secondary',()=>openFocus(focusSelection(card)));choose.disabled=!ready;actions.append(choose);}
 if(!f)actions.append(anchor('Explore affirmations','my-journey.html#affirmation','td-focus-link'));
 root.append(actions);
 if(f)root.append(manageTools(f));
 // Keep any other active focus available without hiding the everyday affirmation.
 const other=$('otherFocus');other.replaceChildren();other.hidden=!v.focus||['affirmation','reflection'].includes(v.focus.item.kind);
 if(!other.hidden){
  const active=v.focus,heading=el('div','mj-card-head');heading.append(el('h2','','My current focus'),el('span','mj-chip',focusStatus(active)));other.append(heading,el('p','td-other-focus-text',active.item.text));
  const options=el('div','mj-actions');options.append(button('▶ Practise','mj-btn mj-primary',()=>play(active.item)),button('Reflect in my journal','mj-focus-link',()=>linkJournal(active.item)));other.append(options,manageTools(active));
 }
 const reflection=core('reflection');$('reflectionDescription').textContent=reflection.item.text;
}
function openFocus(selection='',mode='choose'){
 operation=mode;const v=view(),select=$('todayChoice');select.replaceChildren();focusSuggestions=new Map();$('todayChoiceField').hidden=mode==='extend';
 // Core suggestions are available without saving anything until the user starts a focus.
 for(const kind of ['affirmation','reflection']){
  const card=core(kind);if(card.saved)continue;
  const key=focusSelection(card),saved=P.findSaved(state,card.suggestion);focusSuggestions.set(key,card.suggestion);
  select.append(new Option((saved?.archived?'Restore: ':'')+card.item.title+' · Suggested '+kind,key));
 }
 for(const item of v.choices)select.append(new Option(M.displayTitle(item)+' · '+(types[item.kind]||'Personal focus'),item.id));
 select.value=selection&&Array.from(select.options).some(o=>o.value===selection)?selection:(v.focus?.item.id||v.choices[0]?.id||select.options[0]?.value||'');
 if(!select.value&&select.options.length)select.selectedIndex=0;
 $('todayFocusDialogTitle').textContent=mode==='extend'?'Extend my focus':'Choose a focus';
 $('todayFocusExplanation').textContent=mode==='extend'?'Add time to your existing focus, or keep it open-ended.':v.focus?'Choosing a different focus replaces the current one; your previous practice and journal stay saved.':'Return to this thought across days, at your own pace.';
 $('todayDuration').value='7';$('todayFocusStatus').textContent='';$('todayStartFocus').textContent=mode==='extend'?'Extend practice':'Start practising';
 previewChoice();$('todayFocusDialog').showModal();
}
function previewChoice(){
 const value=$('todayChoice').value,item=operation==='extend'?view().focus?.item:focusSuggestions.get(value)||(value==='suggested'?T.suggestion:state.items.find(x=>x.id===value));
 $('todayFocusPreview').textContent=item?.text||'Choose an available focus.';
}
function routineItems(){return view().routines.filter(i=>i.routineType!=='centering');}
function routines(){
 const items=routineItems(),root=$('todayRoutineList');root.replaceChildren();
 $('routineDescription').textContent=items.length?items[0].title||M.displayTitle(items[0]):'Build a rhythm that supports me.';
 for(const item of items){
  const card=el('article','td-routine');card.append(el('p','td-routine-kind',routineTypes[item.routineType]||'Personal routine'),el('h3','',M.displayTitle(item)),el('p','',M.routineSteps(item).length+' '+(M.routineSteps(item).length===1?'practice':'practices')));
  const row=el('div','mj-actions');row.append(button('▶ Begin routine','mj-btn mj-secondary',()=>play(item)));card.append(row);root.append(card);
 }
 if(!items.length){
  const starter=P.routines.morning,suggestion=P.personalSuggestion(starter,'routine'),card=el('article','td-routine');
  card.append(el('p','td-routine-kind','Suggested starting routine'),el('h3','',starter.title),el('p','','Begin with a few mindful moments in the morning.'));
  const row=el('div','mj-actions');row.append(button('▶ Try routine','mj-btn mj-primary',()=>play({...starter,id:suggestion.id})));
  const saved=P.findSaved(state,suggestion),add=button(saved?.archived?'Restore & add':'+ Add to My Practice','mj-btn mj-secondary',()=>addPractice(suggestion));add.disabled=!ready;row.append(add);card.append(row);root.append(card);
 }
}
function openJournal(){if(!$('todayJournal').open)$('todayJournal').showModal();$('todayText').focus({preventScroll:true});}
function renderAreas(){
 const prefs=P.preferences(state),editing=areaEditing;
 $('areaEditor').hidden=!editing;$('areaSummary').hidden=editing;$('editAreas').hidden=editing;
 $('practiceAreasTitle').textContent=editing?'What would you like to work on?':'Personalize my practice';
 $('practiceAreasHint').textContent=editing?'Choose one or two areas. You can change them whenever you like.':prefs.areas.length?'Your suggestions are shaped by these areas.':'Choose areas whenever you are ready.';
 $('editAreas').textContent=prefs.areas.length?'Edit areas':'Choose areas';const summary=$('areaSummary');summary.replaceChildren();
 for(const area of P.areas.filter(a=>prefs.areas.includes(a.id))){const chip=el('span','td-area-chip '+area.tone,area.title);summary.append(chip);}
 if(!prefs.areas.length)summary.append(el('span','td-summary-neutral','Exploring at my own pace'));
 if(editing){
  const choices=$('areaChoices');choices.replaceChildren();
  for(const area of P.areas){
   const selected=areaDraft.includes(area.id),card=button('','td-area '+area.tone,()=>{
    if(!selected&&areaDraft.length===2){$('areaSelectionStatus').textContent='Choose up to two areas. Deselect one to choose another.';return;}
    areaDraft=selected?areaDraft.filter(id=>id!==area.id):[...areaDraft,area.id];renderAreas();
    // Restore focus after rebuilding the group for keyboard users.
    document.getElementById('area-'+area.id)?.focus({preventScroll:true});
   });
   card.id='area-'+area.id;card.setAttribute('aria-pressed',String(selected));card.disabled=!ready;
   const top=el('span','td-area-top');const icon=el('span','td-area-symbol',area.symbol);icon.setAttribute('aria-hidden','true');const mark=el('span','td-area-check',selected?'✓':'');mark.setAttribute('aria-hidden','true');top.append(icon,mark);
   card.append(top,el('strong','',area.title),el('small','',area.description));choices.append(card);
  }
  $('areaSelectionStatus').textContent=areaDraft.length?areaDraft.length+' of 2 areas selected':'Choose up to two areas.';
  $('saveAreas').disabled=!ready||!areaDraft.length&&!prefs.areas.length;
  $('cancelAreas').textContent=prefs.areas.length?'Cancel':'Explore without choosing';
 }
}
function addPractice(suggestion){
 const saved=P.findSaved(state,suggestion);
 if(saved?.archived&&!confirm('Restore this saved entry and add it to My Practice?'))return;
 if(write(s=>P.addSuggestion(s,suggestion,{id:newId(),restore:!!saved?.archived}))){
  $('todayNotice').textContent='Added “'+suggestion.title+'” to My Practice and My Journey.';render();
  // Keep the current position and offer a clear confirmation at the clicked card.
  document.getElementById('suggestion-'+suggestion.id)?.focus({preventScroll:true});
 }
}
function renderSuggestions(){
 const {areas,pinned}=P.preferences(state),suggestions=P.getSuggestions(catalog,areas),root=$('practiceSuggestions');root.replaceChildren();
 $('suggestionIntro').textContent=areas.length?'Choose what resonates. Adding a suggestion does not change your current focus.':'A few invitations to begin with. Choose areas above for personal suggestions.';
 for(const suggestion of suggestions){
  const current=P.findSaved(state,suggestion),isPinned=current&&!current.archived&&pinned.includes(current.id),isFocus=current&&!current.archived&&state.focus?.itemId===current.id;
  const card=el('article','td-practice-card td-suggestion-card');card.id='suggestion-'+suggestion.id;card.tabIndex=-1;
  const type=suggestion.type==='routine'?routineTypes[suggestion.item.routineType]:D.ALL_TYPES[suggestion.type].label;
  const ornament=el('span','td-card-ornament',suggestion.type==='routine'?'◌':suggestion.type==='reflections'?'◇':suggestion.type==='gratitude'?'✿':suggestion.type==='learning'?'✧':'ॐ');ornament.setAttribute('aria-hidden','true');
  const meta=el('div','td-practice-meta'),top=el('div','td-practice-top');meta.append(el('span','td-practice-type',type));if(suggestion.area)meta.append(el('span','td-practice-area',P.areas.find(a=>a.id===suggestion.area).title));
  top.append(ornament,meta);card.append(top,el('h3','',suggestion.title));
  const words=suggestion.type==='routine'?suggestion.text.split('\n')[0]+' '+suggestion.text.split('\n')[1]:suggestion.text;
  const frame=el('div','td-practice-words');frame.append(el('p','',words));card.append(frame,el('p','td-practice-source',suggestion.source));
  const actions=el('div','td-card-actions');
  if(isFocus)actions.append(anchor('Current focus ↑',current.kind==='reflection'?'#myReflection':current.kind==='affirmation'?'#todayFocus':'#otherFocus','td-on-dashboard'));
  else if(isPinned)actions.append(anchor('✓ On my dashboard','#mySelectedPractices','td-on-dashboard'));
  else{const add=button(current?.archived?'Restore & add':'+ Add to My Practice','mj-btn mj-secondary',()=>addPractice(suggestion));add.disabled=!ready;actions.append(add);}
  card.append(actions);root.append(card);
 }
}
function renderSelected(){
 const items=P.pinnedItems(state),root=$('selectedPracticeList');root.replaceChildren();
 $('mySelectedPractices').hidden=!items.length;$('selectedEmpty').hidden=items.length>0;
 for(const item of items){
  const active=state.focus?.itemId===item.id,card=el('article','td-practice-card td-selected-card');
  const top=el('div','td-practice-top');const type=el('span','td-practice-type',item.kind==='routine'?(routineTypes[item.routineType]||'Routine'):(types[item.kind]||'Practice'));top.append(type);
  if(active)top.append(el('span','td-focus-badge','Current focus'));
  card.append(top,el('h3','',M.displayTitle(item)));
  const frame=el('div','td-practice-words');frame.append(el('p','',item.kind==='routine'?M.routineSteps(item).length+' steps · '+M.routineSteps(item)[0]:item.text));card.append(frame);
  if(item.origin?.label)card.append(el('p','td-practice-source',item.origin.label));
  const actions=el('div','td-card-actions');actions.append(button('▶ Practise','mj-btn mj-primary',()=>play(item)));
  if(M.FOCUSABLE.includes(item.kind)&&!active)actions.append(button('Make my focus','mj-btn mj-secondary',()=>openFocus(item.id)));
  card.append(actions);
  const bottom=el('div','td-selected-footer');bottom.append(anchor('View in My Journey','my-journey.html#'+M.routeFor(item),'mj-text-link'),button('Remove','mj-text-btn',()=>{
   if(write(s=>P.unpin(s,item.id))){$('todayNotice').textContent='Removed from My Practice. It is still saved in My Journey.';render();}
  }));card.append(bottom);root.append(card);
 }
}
function openCheckin(kind){
 checkinKind=kind;feeling='';$('checkinStatus').textContent='';$('checkinText').value='';
 const reflection=kind==='reflection';reflectionCard=reflection?core('reflection'):null;
 $('checkinTitle').textContent=reflection?'My reflection':kind==='emotion'?'Emotional check-in':'A moment of gratitude';
 const prompt=$('checkinPrompt');prompt.textContent=reflection?reflectionCard.item.text:kind==='emotion'?'Pause and notice what is present. There is no need to change how you feel.':'What is one thing, however small, that you appreciate in this moment?';
 prompt.classList.toggle('td-reflection-prompt',reflection);
 $('checkinLabel').textContent=reflection?'What am I noticing?':kind==='emotion'?'What would I like to express? (optional)':'What I appreciate';
 $('checkinText').placeholder=reflection?'Take a moment to put your thoughts into words…':kind==='emotion'?'Write what is present for you…':'I appreciate…';
 $('checkinSave').textContent=reflection?'Save to my journal':'Save to My Journey';
 $('emotionChoiceField').hidden=kind!=='emotion';
 const root=$('emotionChoices');root.replaceChildren();
 if(kind==='emotion')for(const word of ['Calm','Joyful','Anxious','Sad','Frustrated','Overwhelmed','Unsure','Something else']){
  const b=button(word,'td-emotion',()=>{feeling=feeling===word?'':word;for(const choice of root.children)choice.setAttribute('aria-pressed',String(choice.textContent===feeling));});
  b.setAttribute('aria-pressed','false');root.append(b);
 }
 refreshReflectionActions();
 $('checkinSave').disabled=!ready;$('checkinDialog').showModal();
}
function refreshReflectionActions(){
 const tools=$('reflectionActions'),reflection=checkinKind==='reflection'&&reflectionCard;
 tools.replaceChildren();tools.hidden=!reflection;if(!reflection)return;
 const f=view().focus,active=reflectionCard.saved&&f?.item.id===reflectionCard.item.id;
 const row=el('div','mj-actions');row.append(button('▶ Practise','mj-btn mj-secondary',()=>play(reflectionCard.item)));
 if(active){row.append(el('span','mj-chip',focusStatus(f)));tools.append(row,manageTools(f));}
 else{const choose=button('Make my focus','mj-btn mj-secondary',()=>{if($('checkinText').value.trim()&&!confirm('Leave this unsaved reflection to choose a focus?'))return;$('checkinDialog').close();openFocus(focusSelection(reflectionCard));});choose.disabled=!ready;row.append(choose);tools.append(row);}
 tools.append(anchor('Explore more reflections','wisdom-decks.html#practice/reflections','mj-text-link'));
}
function closeCheckin(){
 if(($('checkinText').value.trim()||feeling)&&!confirm('Release this unsaved check-in?'))return;
 $('checkinDialog').close();$('checkinText').value='';feeling='';
}
function render(){
 if($('ritualDialog').open)renderRitual();
 const v=view(),focusId=v.focus?.item.id||null;
 if(lastFocusId!==focusId&&!$('todayText').value.trim()){
  linked=null;$('todayPrompt').value=T.prompts[0];
 }
 lastFocusId=focusId;renderAreas();focusCard();renderSelected();renderSuggestions();routines();renderLinked();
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
 const suggestion=focusSuggestions.get(selection);
 if(!write(s=>{
  if(operation==='extend')return M.manageFocus(s,'extend',M.dateKey(),days);
  if(!suggestion)return T.choose(s,{selection,days,id:newId(),replace:true});
  const prepared=P.addSuggestion(s,suggestion,{id:newId(),restore:!!P.findSaved(s,suggestion)?.archived}),item=P.findSaved(prepared,suggestion);
  const next=P.unpin(prepared,item.id); // Core focus is already on the dashboard; do not add a redundant selected tile.
  return next.focus?.itemId===item.id?next:M.startFocus(next,item.id,days,M.dateKey(),true);
 },$('todayFocusStatus')))return;
 $('todayFocusDialog').close();$('todayNotice').textContent=operation==='extend'?'Focus extended.':'Your focus is ready. It will stay with you until you choose to change it.';render();refreshReflectionActions();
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
$('editAreas').addEventListener('click',()=>{areaDraft=P.preferences(state).areas;areaEditing=true;renderAreas();});
$('cancelAreas').addEventListener('click',()=>{areaEditing=false;areaDraft=P.preferences(state).areas;renderAreas();});
$('saveAreas').addEventListener('click',()=>{
 if(write(s=>P.selectAreas(s,areaDraft))){areaEditing=false;render();$('todayNotice').textContent='Your areas are saved. Explore the suggestions below.';$('practiceSuggestionsTitle').scrollIntoView({behavior:'smooth',block:'start'});}
});
$('openMorning').addEventListener('click',()=>openRitual('morning'));
$('openEvening').addEventListener('click',()=>openRitual('evening'));
$('ritualClose').addEventListener('click',()=>$('ritualDialog').close());
$('playRitual').addEventListener('click',()=>playRitual(catalog.ritualCards(ritualKey),D.RITUALS[ritualKey].title));
$('startCenter').addEventListener('click',()=>play(view().routines.find(i=>i.routineType==='centering')||{...P.routines.centering,id:'centering-preview'}));
$('openJournal').addEventListener('click',()=>{if(!$('todayText').value.trim()){linked=null;$('todayPrompt').value=T.prompts[0];renderLinked();}openJournal();});
$('journalClose').addEventListener('click',()=>$('todayJournal').close());
$('personalizePractice').addEventListener('click',()=>{if(!areaEditing)$('editAreas').click();$('practiceAreas').scrollIntoView({behavior:'smooth',block:'start'});});
$('myReflection').addEventListener('click',()=>openCheckin('reflection'));
$('openRoutine').addEventListener('click',()=>{$('routineDialog').showModal();});
$('routineClose').addEventListener('click',()=>$('routineDialog').close());
$('emotionalCheckin').addEventListener('click',()=>openCheckin('emotion'));
$('openGratitude').addEventListener('click',()=>openCheckin('gratitude'));
$('checkinClose').addEventListener('click',closeCheckin);$('checkinRelease').addEventListener('click',closeCheckin);
$('checkinDialog').addEventListener('cancel',e=>{e.preventDefault();closeCheckin();});
$('checkinForm').addEventListener('submit',e=>{
 e.preventDefault();const words=$('checkinText').value.trim(),emotion=checkinKind==='emotion';
 if(!words&&(!emotion||!feeling)){ $('checkinStatus').textContent=emotion?'Choose a feeling or write a few words.':'Write a few words before saving.';return;}
 if(write(s=>M.saveItem(s,checkinKind==='reflection'?T.journalInput({text:words,prompt:reflectionCard.item.text,focus:reflectionCard.saved?reflectionCard.item:null}):{kind:checkinKind,title:emotion?(feeling?'Feeling: '+feeling:'Emotional check-in'):'Gratitude',text:emotion&&feeling?'Feeling: '+feeling+(words?'\n'+words:''):words},{id:newId()}),$('checkinStatus'))){
  $('checkinDialog').close();$('checkinText').value='';feeling='';$('todayNotice').textContent=checkinKind==='reflection'?'Your reflection is saved in your journal.':emotion?'Your emotional check-in is saved in My Journey.':'Your gratitude is saved in My Journey.';render();
 }
});
window.addEventListener('storage',e=>{if(e.key===M.KEY){read();render();}});
window.addEventListener('pageshow',()=>{read();render();});
read();areaDraft=P.preferences(state).areas;render();
})();
