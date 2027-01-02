(function(){
'use strict';
const D=window.SamyamaWisdomDecks,M=window.SamyamaJourney,$=id=>document.getElementById(id);
const catalog=D.build([...(window.JOY_SCRIPTURE?.records||[]),...(window.SAMYAMA_ADDITIONAL_WISDOM||[])]);
const types=D.ALL_TYPES;
const cardRituals={
 learning:{cue:'Pause · Read · Understand',intention:'Carry the wisdom into everyday life.'},
 affirmations:{cue:'Center · Breathe · Read · Internalize · Reflect',intention:'Feel it. Embody it. Live it.'},
 reflections:{cue:'Center · Breathe · Observe · Contemplate · Journal',intention:'Pause. Explore. Discover.'},
 gratitude:{cue:'Pause · Notice · Appreciate',intention:'Let appreciation guide your day.'}
};
let route=catalog.parseRoute(location.hash),type=route.type,selected='',query='',visible=[],state=M.initial(),storageIssue='',pending=null,focusAtOpen=null;
function el(tag,cls,text){const node=document.createElement(tag);if(cls)node.className=cls;if(text!==undefined)node.textContent=text;return node;}
function readState(){try{state=M.read(localStorage);storageIssue='';}catch(e){storageIssue='Your personal Journey could not be read in this browser. No saved records have been changed.';}}
function path(changes={}){return catalog.routePath({...route,id:'',...changes});}
function onRoute(){
 const next=catalog.parseRoute(location.hash);
 if(['scope','type','source','theme'].some(k=>route[k]!==next[k])){query='';$('cardSearch').value='';$('cardList').scrollTop=0;$('saveNotice').textContent='';}
 route=next;type=route.type;selected=route.id||'';
 readState();render();
}
function deckCards(){return route.scope==='practice'?catalog.practiceCards(type,route.source,route.theme):catalog.cards(route.scope,type);}
function panel(nav,label,href,active){const a=el('a','wd-panel',label);a.href=href;if(active)a.setAttribute('aria-current','true');nav.append(a);}
function render(){
 const t=catalog.topics.find(x=>x.id===route.scope);
 const group=catalog.groups.find(g=>g.id===(t?.groupId||route.scope));
 const practice=route.scope==='practice',def=types[type];
 const title=practice?'Affirmations, Reflections & Gratitude':group?.title||'All learning';
 $('topicTitle').textContent=title;document.title=title+' · Samyama';
 const tabs=$('deckTabs');tabs.replaceChildren();
 const available=practice?['affirmations','reflections','gratitude']:['learning','affirmations','reflections'];
 for(const key of available){
  const value=types[key],a=el('a','wd-tab');
  const newScope=practice?'practice':route.scope==='all'&&key!=='learning'?'practice':route.scope;
  a.href=path({scope:newScope,type:key,source:'all',theme:'all'});a.dataset.type=key;if(key===type)a.setAttribute('aria-current','page');
  const count=newScope==='practice'?catalog.practiceCards(key).length:catalog.cards(newScope,key).length;
  const name=el('span','wd-tab-name',value.label);name.append(el('span','wd-tab-count',String(count)));a.append(name);tabs.append(a);
 }
 const subjects=$('subjectPanels'),sources=$('sourcePanels'),topics=$('topicPanels');
 for(const nav of [subjects,sources,topics]){nav.replaceChildren();nav.hidden=true;}
 if(practice){
  if(type!=='gratitude'){
   sources.hidden=false;panel(sources,'All sources',path({source:'all',theme:'all'}),route.source==='all');
   for(const [id,label] of D.SOURCES){if(catalog.practiceCards(type,id).length)panel(sources,label,path({source:id,theme:'all'}),route.source===id);}
  }
  const themeOptions=type==='gratitude'?[['gratitude','Gratitude practices'],['prayer','Prayers']]:D.THEMES;
  const shown=themeOptions.filter(([id])=>catalog.practiceCards(type,route.source,id).length);
  if(shown.length>1){topics.hidden=false;panel(topics,type==='gratitude'?'All practices':'All themes',path({theme:'all'}),route.theme==='all');for(const [id,label] of shown)panel(topics,label,path({theme:id}),route.theme===id);}
 }else if(group){
  topics.hidden=false;panel(topics,'All topics',path({scope:group.id}),!t);
  for(const sub of group.topics)panel(topics,sub.title,path({scope:sub.id}),route.scope===sub.id);
 }else{
  subjects.hidden=false;panel(subjects,'All subjects',path({scope:'all'}),true);
  for(const g of catalog.groups)panel(subjects,g.title,path({scope:g.id}),false);
 }
 $('deckTitle').textContent=t?.title?t.title:def.label;
 $('journeyLink').href='my-journey.html#'+def.kind;$('journeyLink').textContent='Open '+def.section+' ↗';
 $('topicGuide').hidden=!t?.guide;if(t?.guide)$('topicGuide').href=t.guide;
 $('legacyAffirmations').hidden=type!=='affirmations';
 drawCards();
}
function drawCards(){
 const cards=deckCards(),q=query.trim().toLocaleLowerCase();
 const grouped=catalog.groupCards(cards.filter(c=>!q||[c.title,c.text,c.source,c.label].some(s=>s.toLocaleLowerCase().includes(q))));
 visible=grouped.flatMap(g=>g.cards);
 if(!visible.some(c=>c.id===selected))selected=visible[0]?.id||'';
 $('cardTotal').textContent=visible.length+' '+(visible.length===1?'card':'cards');
 const list=$('cardList'),scroll=list.scrollTop;list.replaceChildren();
 for(const group of grouped){
  const wrap=el('section','wd-card-group');wrap.dataset.heading=group.title;
  const toggle=el('button','wd-group-toggle');toggle.type='button';
  const label=el('span','',group.title),tail=el('span','wd-group-tail');tail.append(el('span','',String(group.cards.length)),el('span','wd-row-mark','›'));toggle.append(label,tail);wrap.append(toggle);
  toggle.addEventListener('click',()=>{const card=group.cards.find(c=>c.id===selected)||group.cards[0];selectCard(card.id);});
  if(group.cards.length>1){
   const items=el('div','wd-group-items');items.id='cards-'+group.cards[0].id;toggle.setAttribute('aria-controls',items.id);
   for(const card of group.cards){
    const b=el('button','wd-list-row');b.type='button';b.dataset.id=card.id;
    b.append(el('strong','',card.text),el('small','',card.source));
    const saved=D.findSaved(state,card);const marker=el('span','wd-row-mark',saved?(saved.archived?'Archived':'✓'):'›');if(saved&&!saved.archived)marker.setAttribute('aria-label','Saved in My Journey');else if(!saved)marker.setAttribute('aria-hidden','true');b.append(marker);
    b.addEventListener('click',()=>{selectCard(card.id);if(matchMedia('(max-width:640px)').matches)$('selectedCard').scrollIntoView({block:'nearest',behavior:'smooth'});});items.append(b);
   }
   wrap.append(items);
  }else{
   toggle.dataset.id=group.cards[0].id;
   const saved=D.findSaved(state,group.cards[0]);if(saved)tail.firstChild.textContent=saved.archived?'Archived':'✓';
  }
  list.append(wrap);
 }
 list.scrollTop=scroll;
 syncList(!!route.id);renderCard();
}
function syncList(scrollActive){
 const active=visible.find(c=>c.id===selected),list=$('cardList');let activeRow=null;
 for(const wrap of list.children){
  const open=wrap.dataset.heading===active?.title;wrap.dataset.open=String(open);
  const toggle=wrap.querySelector('.wd-group-toggle'),items=wrap.querySelector('.wd-group-items'),arrow=toggle.querySelector('.wd-row-mark');
  if(items){toggle.setAttribute('aria-expanded',String(open));items.hidden=!open;arrow.textContent=open?'⌄':'›';}
  else{if(open)toggle.setAttribute('aria-current','true');else toggle.removeAttribute('aria-current');arrow.textContent=open?'•':'›';}
  if(open)activeRow=toggle;
  for(const b of items?.children||[]){if(b.dataset.id===selected){b.setAttribute('aria-current','true');activeRow=b;}else b.removeAttribute('aria-current');}
 }
 if(scrollActive&&activeRow){
  const box=activeRow.getBoundingClientRect(),area=list.getBoundingClientRect();
  if(box.top<area.top)list.scrollTop+=box.top-area.top-4;else if(box.bottom>area.bottom)list.scrollTop+=box.bottom-area.bottom+4;
 }
}
function selectCard(id){
 selected=id;route.id=id;history.replaceState(null,'',path({id}));$('saveNotice').textContent='';syncList(true);renderCard();
}
function renderCard(){
 const card=visible.find(c=>c.id===selected),index=visible.indexOf(card),def=types[type];
 for(const id of ['selectedCard','cardNavigation','savePanel'])$(id).hidden=!card;
 $('emptyDeck').hidden=!!card;$('playDeck').disabled=!card;$('cardPosition').textContent=card?'Card '+(index+1)+' of '+visible.length:'No cards';
 if(!card)return;
 $('selectedCard').dataset.type=type;$('selectedCard').classList.toggle('sy-invite-long',card.text.length>360);
 $('cardLabel').textContent=card.label;$('cardTitle').textContent=card.title;$('cardText').textContent=card.text;$('cardSource').textContent=card.source;$('sourceLink').href=card.sourceHref;$('sourceLink').setAttribute('aria-label','Read source and context: '+card.source);
 const ritual=cardRituals[type];$('cardCue').textContent=card.label==='Prayer'?'Center · Breathe · Recite · Contemplate':ritual.cue;$('cardIntention').textContent=card.label==='Prayer'?'Carry the intention with you.':ritual.intention;
 $('prevCard').disabled=index===0;$('nextCard').disabled=index===visible.length-1;
 const saved=D.findSaved(state,card),isFocus=saved&&state.focus?.itemId===saved.id;
 $('savedCardStatus').hidden=!saved;
 $('saveTitle').textContent=isFocus?'Your current focus':saved?(saved.archived?'Archived in '+def.section:'Saved in '+def.section):'Make it part of your journey';
 $('saveDescription').textContent=isFocus?'Continue with this card in My Practice.':saved?(saved.archived?'Restore this card when you want to revisit it.':'Choose when to begin practising, or revisit it from My Journey.'):'Add this card to '+def.section+' and choose how long to practise.';
 $('addCard').textContent=isFocus?'Open My Practice →':saved?(saved.archived?'Restore card':'Practise this card'):'+ Add to My Journey';
 $('addCard').disabled=!!storageIssue;if(storageIssue)$('saveNotice').textContent=storageIssue;
}
function openSave(card){
 if(!card)return;
 readState();if(storageIssue){$('saveNotice').textContent=storageIssue;return;}
 pending=card;const saved=D.findSaved(state,card),def=types[card.type];focusAtOpen=state.focus?.itemId||null;
 $('saveDialogTitle').textContent=saved?(saved.archived?'Restore to My Journey':'Practise this card'):'Add to My Journey';
 $('saveDestination').textContent='Destination: '+def.section;
 $('savePreview').textContent=card.text;$('practiceDuration').value='7';$('dialogStatus').textContent='';
 $('durationField').hidden=false;$('savePractice').hidden=false;$('saveOnly').hidden=false;$('openToday').hidden=true;
 $('saveOnly').textContent=saved?(saved.archived?'Restore for later':'Keep saved'):'Save for later';
 const other=state.focus&&state.focus.itemId!==saved?.id;
 $('focusWarning').hidden=!other;
 if(other){const current=state.items.find(i=>i.id===state.focus.itemId);$('focusWarning').textContent='You have a current focus: '+M.displayTitle(current)+'. Starting this card replaces that focus, but keeps it in My Journey. Saving for later leaves it unchanged.';}
 $('savePractice').textContent=other?'Replace focus & practise':saved?.archived?'Restore & practise in My Practice':'Save & practise in My Practice';
 if(saved&&state.focus?.itemId===saved.id){
  $('durationField').hidden=true;$('savePractice').hidden=true;$('saveOnly').hidden=true;$('openToday').hidden=false;$('dialogStatus').textContent='This card is already your focus. Your practice dates will not change.';
 }
 $('saveDialog').showModal();
}
function save(event){
 event.preventDefault();if(!pending)return;
 const practice=event.submitter?.value==='practice',card=pending;
 try{
  const before=state;
  state=M.transact(localStorage,s=>{
   const saved=D.findSaved(s,card);
   const current=s.focus?.itemId||null;
   if(practice&&current!==focusAtOpen&&current!==saved?.id)throw Error('Your focus changed in another tab. Close and reopen this dialog to review it.');
   return D.saveCard(M,s,card,{id:crypto.randomUUID?crypto.randomUUID():Date.now()+'-'+Math.random().toString(36).slice(2),practice,days:Number($('practiceDuration').value),replace:practice&&current===focusAtOpen,restore:true});
  });
  $('saveDialog').close();pending=null;drawCards();
  if(practice){location.href='today.html';return;}
  $('saveNotice').replaceChildren(document.createTextNode(D.findSaved(before,card)?.archived?'Card restored in ': 'Card saved in '));const a=el('a','mj-text-link',types[card.type].section+' ↗');a.href='my-journey.html#'+types[card.type].kind;$('saveNotice').append(a,document.createTextNode('. Your current focus is unchanged.'));
 }catch(e){$('dialogStatus').textContent=e.message||'Unable to save in this browser.';}
}
$('cardSearch').addEventListener('input',e=>{query=e.target.value;drawCards();});
$('prevCard').addEventListener('click',()=>{const i=visible.findIndex(c=>c.id===selected);if(i>0)selectCard(visible[i-1].id);});
$('nextCard').addEventListener('click',()=>{const i=visible.findIndex(c=>c.id===selected);if(i<visible.length-1)selectCard(visible[i+1].id);});
function playCards(items,title){
 window.SamyamaPlayer.open({items,startId:selected,title,autoplay:false,onAddCard:id=>{const card=catalog.byId(id);if(card){selectCard(id);openSave(card);}}});
}
$('playDeck').addEventListener('click',()=>playCards(visible,$('deckTitle').textContent===types[type].label?$('topicTitle').textContent+' · '+types[type].label:$('deckTitle').textContent+' · '+types[type].label));
$('playCard').addEventListener('click',()=>{const card=visible.find(c=>c.id===selected);if(card)playCards([card],types[type].label);});
$('addCard').addEventListener('click',()=>{const card=catalog.byId(selected),saved=card&&D.findSaved(state,card);if(saved&&state.focus?.itemId===saved.id){location.href='today.html';return;}openSave(card);});
$('closeSave').addEventListener('click',()=>$('saveDialog').close());$('saveForm').addEventListener('submit',save);
window.addEventListener('hashchange',onRoute);window.addEventListener('popstate',onRoute);window.addEventListener('storage',event=>{if(event.key===M.KEY||event.key===null){readState();drawCards();}});window.addEventListener('pageshow',()=>{readState();drawCards();});
onRoute();
})();
