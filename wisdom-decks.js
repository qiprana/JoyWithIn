(function(){
'use strict';
const D=window.SamyamaWisdomDecks,M=window.SamyamaJourney,$=id=>document.getElementById(id);
const catalog=D.build([...(window.JOY_SCRIPTURE?.records||[]),...(window.SAMYAMA_ADDITIONAL_WISDOM||[])]);
const types=D.TYPES;
let topic='all',type='learning',selected='',query='',visible=[],state=M.initial(),storageIssue='',pending=null,focusAtOpen=null;
function el(tag,cls,text){const node=document.createElement(tag);if(cls)node.className=cls;if(text!==undefined)node.textContent=text;return node;}
function readState(){try{state=M.read(localStorage);storageIssue='';}catch(e){storageIssue='Your personal Journey could not be read in this browser. No saved records have been changed.';}}
function path(t=topic,d=type,id=''){return '#'+t+'/'+d+(id?'/'+id:'');}
function go(t,d,id='',replace=false){
 const next=path(t,d,id);if(location.hash===next)return;
 history[replace?'replaceState':'pushState'](null,'',next);onRoute();
}
function onRoute(){
 const [t,d,id]=location.hash.slice(1).split('/');const oldTopic=topic,oldType=type;
 topic=catalog.topics.some(x=>x.id===t)?t:'all';type=Object.hasOwn(types,d)?d:'learning';selected=id||'';
 if(oldTopic!==topic||oldType!==type){query='';$('cardSearch').value='';$('cardList').scrollTop=0;$('saveNotice').textContent='';}
 readState();render();
}
function initTopics(){
 const select=$('topicSelect'),all=el('option','','All topics');all.value='all';select.append(all);
 for(const group of catalog.groups){const optgroup=el('optgroup');optgroup.label=group.title;for(const t of group.topics){const o=el('option','',t.title);o.value=t.id;optgroup.append(o);}select.append(optgroup);}
}
function render(){
 const t=catalog.topics.find(x=>x.id===topic),def=types[type];$('topicSelect').value=topic;$('topicGroup').textContent=t?.group||'Wisdom & Learning';$('topicTitle').textContent=t?.title||'All wisdom cards';document.title=(t?.title||'All wisdom cards')+' · Samyama';
 const tabs=$('deckTabs');tabs.replaceChildren();for(const [key,value] of Object.entries(types)){
  const a=el('a','wd-tab');a.href=path(topic,key);a.dataset.type=key;if(key===type)a.setAttribute('aria-current','page');
  const name=el('span','wd-tab-name',value.label);name.append(el('span','wd-tab-count',catalog.cards(topic,key).length+' cards'));a.append(name,el('span','wd-tab-purpose',value.purpose));tabs.append(a);
 }
 $('deckTitle').textContent=def.label;$('journeyLink').href='my-journey.html#'+def.kind;$('journeyLink').textContent='Open '+def.section+' ↗';$('topicGuide').hidden=!t?.guide;if(t?.guide)$('topicGuide').href=t.guide;$('legacyAffirmations').hidden=type!=='affirmations';
 drawCards();
}
function drawCards(){
 const cards=catalog.cards(topic,type),q=query.trim().toLocaleLowerCase();
 visible=cards.filter(c=>!q||[c.title,c.text,c.source,c.label].some(s=>s.toLocaleLowerCase().includes(q)));
 if(!visible.some(c=>c.id===selected))selected=visible[0]?.id||'';
 $('cardTotal').textContent=visible.length+' of '+cards.length;
 const list=$('cardList'),scroll=list.scrollTop;list.replaceChildren();
 for(const card of visible){
  const b=el('button','wd-list-row');b.type='button';b.dataset.id=card.id;
  if(card.id===selected)b.setAttribute('aria-current','true');
  b.append(el('strong','',card.title),el('small','',card.text));
  const saved=D.findSaved(state,card);const marker=el('span','wd-row-mark',saved?(saved.archived?'Archived':'✓'):'›');if(saved&&!saved.archived)marker.setAttribute('aria-label','Saved in My Journey');else if(!saved)marker.setAttribute('aria-hidden','true');b.append(marker);
  b.addEventListener('click',()=>{selectCard(card.id);if(matchMedia('(max-width:640px)').matches)$('selectedCard').scrollIntoView({block:'nearest',behavior:'smooth'});});list.append(b);
 }
 list.scrollTop=scroll;
 renderCard();
}
function selectCard(id){
 selected=id;history.replaceState(null,'',path(topic,type,id));$('saveNotice').textContent='';
 for(const b of $('cardList').children){if(b.dataset.id===id){b.setAttribute('aria-current','true');const box=b.getBoundingClientRect(),area=$('cardList').getBoundingClientRect();if(box.top<area.top||box.bottom>area.bottom)b.scrollIntoView({block:'nearest'});}else b.removeAttribute('aria-current');}
 renderCard();
}
function renderCard(){
 const card=visible.find(c=>c.id===selected),index=visible.indexOf(card),def=types[type];
 for(const id of ['selectedCard','cardNavigation','savePanel'])$(id).hidden=!card;
 $('emptyDeck').hidden=!!card;$('playDeck').disabled=!card;$('cardPosition').textContent=card?'Card '+(index+1)+' of '+visible.length:'No cards';
 if(!card)return;
 $('selectedCard').dataset.type=type;$('cardLabel').textContent=card.label;$('cardTitle').textContent=card.title;$('cardText').textContent=card.text;$('cardSource').textContent=card.source;$('sourceLink').href=card.sourceHref;
 $('prevCard').disabled=index===0;$('nextCard').disabled=index===visible.length-1;
 const saved=D.findSaved(state,card),isFocus=saved&&state.focus?.itemId===saved.id;
 $('saveTitle').textContent=isFocus?'Your current focus':saved?(saved.archived?'Archived in '+def.section:'Saved in '+def.section):'Make it part of your journey';
 $('saveDescription').textContent=isFocus?'Continue with this card in Today.':saved?(saved.archived?'Restore this card when you want to revisit it.':'Choose when to begin practising, or revisit it from My Journey.'):'Add this card to '+def.section+' and choose how long to practise.';
 $('addCard').textContent=isFocus?'Open Today →':saved?(saved.archived?'Restore card':'Practise this card'):'+ Add to My Journey';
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
 $('savePractice').textContent=other?'Replace focus & practise':saved?.archived?'Restore & practise in Today':'Save & practise in Today';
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
initTopics();$('topicSelect').addEventListener('change',e=>go(e.target.value,type));
$('cardSearch').addEventListener('input',e=>{query=e.target.value;drawCards();});
$('prevCard').addEventListener('click',()=>{const i=visible.findIndex(c=>c.id===selected);if(i>0)selectCard(visible[i-1].id);});
$('nextCard').addEventListener('click',()=>{const i=visible.findIndex(c=>c.id===selected);if(i<visible.length-1)selectCard(visible[i+1].id);});
$('playDeck').addEventListener('click',()=>window.SamyamaPlayer.open({items:visible,startId:selected,title:$('topicTitle').textContent+' · '+types[type].label,autoplay:false,onAddCard:id=>{const card=catalog.byId(id);if(card){selectCard(id);openSave(card);}}}));
$('addCard').addEventListener('click',()=>{const card=catalog.byId(selected),saved=card&&D.findSaved(state,card);if(saved&&state.focus?.itemId===saved.id){location.href='today.html';return;}openSave(card);});
$('closeSave').addEventListener('click',()=>$('saveDialog').close());$('saveForm').addEventListener('submit',save);
window.addEventListener('hashchange',onRoute);window.addEventListener('popstate',onRoute);window.addEventListener('storage',event=>{if(event.key===M.KEY||event.key===null){readState();drawCards();}});window.addEventListener('pageshow',()=>{readState();drawCards();});
onRoute();
})();
