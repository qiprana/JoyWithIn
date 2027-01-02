/* Samyama My Journey UI preview. No network calls or access to legacy private records. */
(function(){
'use strict';
const M=window.SamyamaJourney,D=window.SamyamaWisdomDecks,P=window.SamyamaPractice,$=id=>document.getElementById(id);
const catalog=D.build([...(window.JOY_SCRIPTURE?.records||[]),...(window.SAMYAMA_ADDITIONAL_WISDOM||[])]);
const defs={
 affirmation:{label:'My affirmations',explore:'Self-worth, confidence & self-compassion',one:'affirmation',about:'Words I choose to cultivate and return to.',write:'Affirmation',placeholder:'I…',empty:'Create your own affirmation or take inspiration from the wisdom library.',href:'wisdom-decks.html#practice/affirmations',link:'Browse affirmation cards'},
 reflection:{label:'My reflections',explore:'Beliefs, patterns & self-understanding',one:'reflection',about:'Questions and insights I wish to sit with.',write:'Reflection or question',placeholder:'What am I learning about myself?',empty:'Keep a reflection question or an insight you would like to revisit.',href:'wisdom-decks.html#practice/reflections',link:'Browse reflection cards'},
 lesson:{label:'My life lessons',explore:'Experiences, growth & personal learning',one:'life lesson',about:'What life is teaching me, in my own words.',write:'My life lesson',placeholder:'What have I come to understand?',empty:'Capture a realization or something an experience has taught you.',href:'wisdom-decks.html#all/learning',link:'Browse learning cards'},
 emotion:{label:'My emotional work',explore:'Emotions, stress & healthy relationships',one:'emotional reflection',about:'Make space for feelings without judgment.',write:'What is present for me?',placeholder:'What am I feeling? What might I need?',empty:'Start with any feeling or experience. You choose what to keep or leave unwritten.',href:'emotions.html',link:'Explore emotional awareness'},
 parts:{label:'My inner parts',explore:'Inner voices, needs & protective patterns',one:'parts reflection',about:'Explore the different parts of myself with curiosity.',write:'What I notice',placeholder:'What part of me needs attention today?',empty:'Write about a part of yourself you want to understand.',href:'wisdom-topics.html#parts',link:'Learn about inner parts'},
 dinacarya:{label:'My dinacaryā',explore:'Supportive daily rhythms, sleep & rest',one:'daily routine',about:'Create a daily rhythm that fits your life.',write:'My daily practices',placeholder:'One practice per line…',empty:'Create your own morning or evening routine. Add one step per line, then play it in order.'},
 food:{label:'My food practices',explore:'Mindful eating, nourishment & food habits',one:'food practice',about:'Notice how I nourish myself with care.',write:'My food practice or observation',placeholder:'What helps me feel nourished and present?',empty:'Record a food or mealtime practice that supports presence and nourishment.'},
 yoga:{label:'My yoga routine',explore:'Movement, breath & centering',one:'yoga routine',about:'Build a sequence of practices you can return to.',write:'My yoga sequence',placeholder:'One practice per line…',empty:'Create your own sequence, with one practice per line, and play the steps in order.',href:'practice.html',link:'Explore existing practices'},
 body:{label:'My body awareness',explore:'Energy, sensations & bodily needs',one:'body observation',about:'Listen to my body with curiosity and respect.',write:'Observation',placeholder:'What am I noticing in my body today?',empty:'Note rest, energy, comfort or other sensations in your own words without scoring or judging your body.',href:'body.html',link:'Explore body awareness'},
 seasonal:{label:'My seasonal practices',explore:'Adapting to nature & seasonal changes',one:'seasonal routine',about:'Make room for changes in the seasons and everyday life.',write:'My seasonal practices',placeholder:'One practice per line…',empty:'Create a personal seasonal routine with steps you want to revisit as the seasons change.'},
 journal:{label:'Daily journal',explore:'Everyday experiences & self-expression',one:'journal entry',about:'A personal space for what arises in everyday life.',write:'My writing',placeholder:'Write what is present for you…',empty:'Take a moment to write freely. A prompt is always optional.',href:'reflections.html#journal',link:'Open earlier saved journal'},
 gratitude:{label:'Gratitude',explore:'Appreciation, joy & connection',one:'gratitude',about:'Recognize the people and moments that nourish me.',write:'What I am grateful for',placeholder:'Today I appreciate…',empty:'Save a small moment, person or experience you appreciate.',href:'wisdom-decks.html#practice/gratitude',link:'Browse gratitude and prayer cards'},
 enquiry:{label:'Guided enquiry',explore:'Self-discovery through meaningful questions',one:'enquiry',about:'Explore a question about yourself with curiosity rather than judgment.',write:'My response',placeholder:'What arises as I sit with this question?',empty:'Choose a reflection prompt and make space for what comes up.',href:'reflections.html#wisdom',link:'Explore further wisdom prompts'},
 insight:{label:'Personal insights',explore:'Recognizing patterns, clarity & realizations',one:'personal insight',about:'Keep the understanding that emerges from reflection and lived experience.',write:'My insight',placeholder:'I am beginning to understand…',empty:'Record an insight you would like to remember and revisit.'},
 goal:{label:'My goals',explore:'Meaningful next steps & personal growth',one:'goal',about:'Make space for what I wish to move toward.',write:'My goal',placeholder:'What would I like to cultivate?',empty:'Write an aspiration that feels meaningful to you.'},
 vision:{label:'My vision',explore:'Purpose, direction & the life I envision',one:'vision',about:'Explore how I would like to live and grow.',write:'My vision',placeholder:'What kind of life would I like to cultivate?',empty:'Describe the life, relationships or experiences you want to make space for.'},
 intention:{label:'My intentions',explore:'Conscious choices & everyday commitments',one:'intention',about:'Choose how I want to show up in everyday life.',write:'My intention',placeholder:'What quality would I like to bring into today?',empty:'Name an intention you can return to at your own pace.'},
 value:{label:'My values',explore:'What matters, boundaries & personal identity',one:'value',about:'Remember what is most meaningful to me.',write:'My value',placeholder:'What matters to me?',empty:'Name a value and how you wish to live it.'},
 routine:{label:'All routines',one:'routine',about:'All your daily, yoga, seasonal and other personal routines.',write:'My routine steps',placeholder:'One step per line…',empty:'Create a simple personal routine by writing one step per line.'}
};
const groups=[
 {label:'Inner growth',about:'Understand myself more deeply and cultivate a kinder relationship with who I am.',icon:'flower',color:'#efe5f1',kinds:['affirmation','reflection','lesson','emotion','parts']},
 {label:'Nourishing myself',about:'Care for my body, energy and daily rhythm through supportive, mindful practices.',icon:'leaf',color:'#e3eef1',kinds:['dinacarya','food','yoga','body','seasonal']},
 {label:'My journal',about:'Create space to express, reflect, appreciate and discover what life is teaching me.',icon:'book',color:'#f8e6e8',kinds:['journal','gratitude','enquiry','insight']},
 {label:'Living with intention',about:'Explore what matters to me and bring my values and aspirations into everyday life.',icon:'star',color:'#e5ede2',kinds:['goal','vision','intention','value']}
];
const icons={
 home:'<path d="M3 10.5 12 3l9 7.5V21H3z"/><path d="M9 21v-7h6v7"/>',
 flower:'<circle cx="12" cy="12" r="2.3"/><path d="M12 10c-9-1-6-8-2-6 2 1 2 4 2 6m2 2c1-9 8-6 6-2-1 2-4 2-6 2m-2 2c9 1 6 8 2 6-2-1-2-4-2-6m-2-2c-1 9-8 6-6 2 1-2 4-2 6-2"/>',
 leaf:'<path d="M20 4C8 4 3 10 5 17c7 2 13-3 15-13Z"/><path d="M4 21c4-6 8-10 13-14"/>',
 book:'<path d="M3 4.5h7a2 2 0 0 1 2 2v15a4 4 0 0 0-4-3H3Zm18 0h-7a2 2 0 0 0-2 2v15a4 4 0 0 1 4-3h5Z"/><path d="M6 9h3m-3 4h3m6-4h3m-3 4h3"/>',
 star:'<path d="M12 2v5m0 10v5M2 12h5m10 0h5M5 5l3.5 3.5m7 7L19 19M19 5l-3.5 3.5m-7 7L5 19"/><circle cx="12" cy="12" r="3"/>'
};
const prompts=[
 'What is present within me today?',
 'What helped me feel more like myself today?',
 'Where could I offer myself a little more kindness?',
 'What is one thing I appreciate today?',
 'What am I learning about myself?',
 'What matters most to me right now?'
];

let state=M.initial(),storageReady=true,route='overview',archived=false,query='',editing=null,focusCandidate=null,focusOperation='start',journalFocus=null,focusJournalPending=false,focusSuggestion=null,affirmationTheme='self-worth',affirmationSelected='',affirmationQuery='',visibleAffirmations=[];
const el=(tag,cls,words)=>{const n=document.createElement(tag);if(cls)n.className=cls;if(words!==undefined)n.textContent=words;return n;};
const icon=name=>{const n=el('span','mj-group-icon');n.setAttribute('aria-hidden','true');n.innerHTML='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round">'+icons[name]+'</svg>';return n;};
const button=(words,cls,fn)=>{const b=el('button',cls,words);b.type='button';b.addEventListener('click',fn);return b;};
const link=(words,href,cls)=>{const a=el('a',cls,words);a.href=href;return a;};
const option=(value,words)=>new Option(words,value);
const typeLabel=item=>defs[M.routeFor(item)]?.label||'My entry';
const prettyDate=value=>{const date=new Date(/^\d{4}-\d{2}-\d{2}$/.test(value||'')?value+'T12:00:00':value);return Number.isNaN(date.getTime())?'':date.toLocaleDateString(undefined,{month:'short',day:'numeric',year:'numeric'});};
const id=()=>globalThis.crypto?.randomUUID?.()||Date.now().toString(36)+'-'+Math.random().toString(36).slice(2);
function announce(message){$('notice').textContent=message;}
function read(){try{state=M.read(localStorage);storageReady=true;}catch(e){storageReady=false;announce('Your preview data could not be read. Existing data has not been changed.');}}
function write(fn,status=$('notice')){
 try{
  if(!storageReady)throw Error('Storage is unavailable. Your existing data has not been changed.');
  state=M.transact(localStorage,fn);return true;
 }catch(e){status.textContent=e?.message||'Could not save. Keep your writing and try again.';return false;}
}
function current(){return M.focusInfo(state);}
function openRoute(kind){
 const next=kind==='overview'?'#overview':'#'+kind;
 if(location.hash===next)render();
 else location.hash=next;
}
function renderNav(){
 const nav=$('sectionNav');nav.replaceChildren();
 const top=el('div','mj-nav-group'),overview=link('Overview','#overview','mj-nav-link');
 overview.prepend(icon('home'));overview.classList.add('mj-nav-overview');if(route==='overview')overview.setAttribute('aria-current','page');top.append(overview);nav.append(top);
 for(const g of groups){
  const wrap=el('div','mj-nav-group');wrap.append(el('p','mj-nav-label',g.label));
  for(const kind of g.kinds){
   const a=link(defs[kind].label,'#'+kind,'mj-nav-link');
   if(kind===route)a.setAttribute('aria-current','page');
   const count=state.items.filter(x=>M.matchesRoute(x,kind)&&!x.archived).length;
   if(count)a.append(el('span','mj-count',String(count)));
   wrap.append(a);
  }
  nav.append(wrap);
 }
}
function collectionShortcuts(){
 const root=$('collectionShortcuts');root.replaceChildren();
 for(const g of groups){
  const card=el('div','mj-group-card');card.style.setProperty('--group-color',g.color);
  const header=el('div','mj-group-head');header.append(icon(g.icon),el('h3','',g.label));card.append(header);
  card.append(el('p','mj-group-about',g.about));
  card.append(el('h4','mj-exploration-heading','Areas of exploration'));
  const list=el('ul','mj-group-links');
  for(const kind of g.kinds){
   const def=defs[kind],row=el('li','mj-exploration-row'),a=link('','#'+kind,'mj-exploration-link');
   const words=el('div','mj-exploration-copy');
   words.append(el('span','mj-exploration-title',def.label),el('span','mj-exploration-topics',def.explore));
   const n=state.items.filter(x=>M.matchesRoute(x,kind)&&!x.archived).length;
   const marker=el('span','mj-exploration-marker',n?String(n):'›');
   if(n)marker.setAttribute('aria-label',n+' saved '+(n===1?'entry':'entries'));
   else marker.setAttribute('aria-hidden','true');
   a.append(words,marker);row.append(a);list.append(row);
  }
  card.append(list);root.append(card);
 }
}
function recent(){
 const root=$('recentItems');root.replaceChildren();
 const latest=state.items.filter(x=>!x.archived).sort((a,b)=>b.updatedAt.localeCompare(a.updatedAt)).slice(0,4);
 if(!latest.length){root.append(el('p','mj-empty','Your own affirmations, insights and practices will appear here as your journey unfolds.'));return;}
 for(const item of latest){
  const row=el('div','mj-recent-row'),label=el('div');
  label.append(el('strong','',M.displayTitle(item)),el('p','',typeLabel(item)+' · '+prettyDate(item.updatedAt)));
  const action=link('Open ↗','#'+M.routeFor(item),'mj-text-link');action.addEventListener('click',()=>{query='';archived=false;});
  row.append(label,action);root.append(row);
 }
}
function play(item){
 const items=item.kind==='routine'?M.routineSteps(item).map((step,index)=>({id:item.id+'-'+index,title:M.displayTitle(item),text:step})):
 [{id:item.id,title:item.title||typeLabel(item),text:item.text,source:item.origin?.label||''}];
 window.SamyamaPlayer?.open({items,title:item.kind==='routine'?'My routine':'My contemplative practice',autoplay:true});
}
function linkJournal(item){
 journalFocus={id:item.id,title:M.displayTitle(item)};focusJournalPending=true;openRoute('journal');
}
function drawJournalLink(){
 const label=$('linkedFocus');label.replaceChildren();label.hidden=!journalFocus;
 if(journalFocus){label.append(document.createTextNode('Reflecting on: '+journalFocus.title+' '),button('Unlink','mj-text-btn',()=>{journalFocus=null;drawJournalLink();}));}
}
function itemCard(item){
 const card=el('article','mj-entry'),head=el('div','mj-entry-header'),left=el('div'),title=el('h3','',M.displayTitle(item));
 left.append(title);
 const meta=[prettyDate(item.date||item.updatedAt)];
 if(item.kind==='routine'&&route==='routine')meta.push(typeLabel(item));
 if(item.origin?.label)meta.push(item.origin.label);
 if(item.kind==='journal'&&item.focusTitle)meta.push('Focus: '+item.focusTitle);
 left.append(el('p','mj-entry-meta',meta.filter(Boolean).join(' · ')));
 head.append(left);
 if(state.focus?.itemId===item.id)head.append(el('span','mj-badge',state.focus.status==='paused'?'Paused focus':'Current focus'));
 else if(item.integrated)head.append(el('span','mj-badge mj-integrated','Integrated'));
 card.append(head);
 if((item.kind==='journal'||item.kind==='enquiry')&&item.prompt)card.append(el('p','mj-entry-meta','Prompt: '+item.prompt));
 if(item.kind==='routine'){
  const list=el('ol','');
  for(const step of M.routineSteps(item))list.append(el('li','',step));
  card.append(list);
 }else if(item.title||item.text!==M.displayTitle(item))card.append(el('p','mj-entry-text',item.text));
 const actions=el('div','mj-actions');
 if(route!=='affirmation'&&item.origin?.type==='library'&&/^wisdom-(learning|affirmations|reflections|gratitude)-[a-z0-9]+$/.test(item.origin.id)){const deckType=item.origin.id.split('-')[1];actions.append(link('View card in Wisdom ↗','wisdom-decks.html#'+(deckType==='learning'?'all':'practice')+'/'+deckType+'/'+item.origin.id,'mj-text-link'));}
 if(!item.archived){
  if(M.FOCUSABLE.includes(item.kind)){
   if(state.focus?.itemId===item.id)actions.append(button('Reflect','mj-btn mj-primary',()=>linkJournal(item)));
   else actions.append(button('Choose as focus','mj-btn mj-primary',()=>openFocus(item)));
   actions.append(button('▶ Play','mj-btn mj-secondary',()=>play(item)));
  }else if(item.kind==='routine')actions.append(button('▶ Begin routine','mj-btn mj-primary',()=>play(item)));
  if(route==='affirmation'&&item.kind==='affirmation'&&state.focus?.itemId!==item.id){
   const pinned=P.preferences(state).pinned.includes(item.id),add=button(pinned?'✓ On My Practice':'+ Add to My Practice','mj-btn mj-secondary',()=>{if(write(s=>P.pin(s,item.id))){announce('Added to My Practice.');render();}});add.disabled=pinned||!storageReady;actions.append(add);
  }
  actions.append(button('Edit','mj-btn mj-plain',()=>openEditor(M.routeFor(item),item)));
  actions.append(button('Archive','mj-btn mj-plain',()=>changeArchive(item,true)));
 }else actions.append(button('Restore','mj-btn mj-secondary',()=>changeArchive(item,false)));
 actions.append(button('Delete','mj-btn mj-plain',()=>removeItem(item)));
 card.append(actions);return card;
}
function changeArchive(item,value){
 if(value&&state.focus?.itemId===item.id&&!confirm('Archive this entry and stop using it as your current focus?'))return;
 if(write(s=>M.archive(s,item.id,value))){announce(value?'Entry archived.':'Entry restored.');render();}
}
function removeItem(item){
 if(!confirm('Delete this personal entry? This cannot be undone.'))return;
 if(write(s=>M.remove(s,item.id))){announce('Entry deleted.');render();}
}
function renderCollection(){
 if(route==='overview')return;
 const def=defs[route],root=$('itemList');root.replaceChildren();$('showSaved').setAttribute('aria-pressed',String(!archived));$('showArchived').setAttribute('aria-pressed',String(archived));
 let items=state.items.filter(x=>M.matchesRoute(x,route)&&Boolean(x.archived)===archived);
 if(query)items=items.filter(x=>(x.title+' '+x.text+' '+(x.prompt||'')).toLowerCase().includes(query.toLowerCase()));
 items.sort((a,b)=>b.updatedAt.localeCompare(a.updatedAt));
 if(!items.length){
  const empty=el('div','mj-large-empty mj-empty');
  empty.append(el('h3','',query?'No matching entries':archived?'Nothing archived':'Make this space yours'),el('p','',query?'Try another search.':archived?'Archived entries can be restored whenever you wish.':def.empty));
  if(route==='affirmation'&&!query&&!archived){empty.replaceChildren(el('p','','No affirmations saved yet. Explore a card below or write your own.'));}
  if(route!=='affirmation'&&!query&&!archived){const actions=el('div','mj-actions');actions.append(button('Create '+article(def.one),'mj-btn mj-primary',()=>openEditor(route)));if(def.href)actions.append(link(def.link+' ↗',def.href,'mj-text-link'));empty.append(actions);}
  root.append(empty);
 }else for(const item of items)root.append(itemCard(item));
 $('existingLinks').replaceChildren();
 if(route!=='affirmation'&&def.href&&items.length){$('existingLinks').append(document.createTextNode('Existing resources: '),link(def.link+' ↗',def.href,''));}
 if(M.kindFor(route)==='routine'&&route!=='routine'){if($('existingLinks').childNodes.length)$('existingLinks').append(document.createTextNode(' · '));$('existingLinks').append(link('View all routines ↗','#routine',''));}
}
function playAffirmations(cards,title='Affirmations'){window.SamyamaPlayer?.open({items:cards,title,autoplay:true});}
function invitingAffirmation(title,text,source,actions){
 const card=el('article','sy-inviting-card'+(text.length>180?' sy-invite-long':''));card.dataset.type='affirmations';
 const ornament=el('div','sy-invite-ornament','ॐ');ornament.setAttribute('aria-hidden','true');
 card.append(ornament,el('p','sy-invite-meta',source||'My personal affirmation'),el('h2','',title),el('p','sy-invite-cue','Center · Breathe · Read · Internalize · Reflect'));
 const frame=el('div','sy-invite-frame');frame.append(el('p','wd-words',text));card.append(frame,actions,el('p','sy-invite-intention','Feel it. Embody it. Live it.'));return card;
}
function renderAffirmationFocus(){
 const core=P.coreCard(state,catalog,'affirmation'),item=core.item,root=$('affirmationFocus'),f=core.active?current():null;root.replaceChildren();
 const heading=el('div','ma-section-head ma-focus-head'),label=el('h2','',core.active?'My current affirmation':'An affirmation to begin with');heading.append(label);
 if(f)heading.append(el('span','mj-chip',f.focus.status==='paused'?'Paused':f.focus.days?'Day '+f.day+' of '+f.focus.days:'At my own pace'));
 const row=el('div','sy-invite-actions');row.append(button('▶ Practise','mj-btn mj-primary',()=>play(item)));
 if(core.active)row.append(link('Open My Practice →','today.html','mj-btn mj-secondary'));
 else{const choose=button('Choose as focus','mj-btn mj-secondary',()=>openFocus(item,'start',core.saved?null:core.suggestion));choose.disabled=!storageReady;row.append(choose);}
 root.append(heading,invitingAffirmation(M.displayTitle(item),item.text,item.origin?.label||'My personal affirmation',row));
 const n=state.items.filter(i=>i.kind==='affirmation'&&!i.archived).length;
 $('maCollectionCount').textContent=n?n+' saved '+(n===1?'affirmation':'affirmations'):'Affirmations I want to return to.';
}
function saveExploredCard(card,pin=false){
 const saved=D.findSaved(state,card);
 if(saved?.archived&&!confirm('Restore this affirmation to My Journey?'))return;
 if(!write(s=>{const next=D.saveCard(M,s,card,{id:id(),restore:!!saved?.archived});return pin?P.pin(next,D.findSaved(next,card).id):next;},$('maStatus')))return;
 archived=false;query='';$('searchItems').value='';render();
 $('maStatus').textContent=pin?'Added to My Practice and My Journey.':'Saved to My affirmations.';
}
function chooseExploredCard(card){
 const saved=D.findSaved(state,card);
 if(saved?.archived&&!confirm('Restore this affirmation and choose it as your focus?'))return;
 const item=saved&&!saved.archived?saved:{id:card.id,kind:'affirmation',title:card.title,text:card.text};
 openFocus(item,'start',saved&&!saved.archived?null:{...card,card});
}
function selectAffirmation(cardId){
 affirmationSelected=cardId;$('maStatus').textContent='';renderAffirmationDeck();
}
function renderAffirmationThemes(){
 const root=$('maThemes');
 if(!root.childElementCount){
  for(const theme of [...D.CONTEXT_THEMES,{id:'all',title:'All affirmations',tone:'neutral',symbol:'▤'}]){
   const b=button('','ma-theme ma-tone-'+theme.tone,()=>{affirmationTheme=theme.id;affirmationSelected='';affirmationQuery='';$('maSearch').value='';$('maStatus').textContent='';renderAffirmationThemes();renderAffirmationDeck();});
   b.dataset.theme=theme.id;const ornament=el('span','ma-theme-symbol',theme.symbol);ornament.setAttribute('aria-hidden','true');b.append(ornament,el('span','',theme.title));root.append(b);
  }
 }
 for(const b of root.children)b.setAttribute('aria-pressed',String(b.dataset.theme===affirmationTheme));
}
function renderAffirmationDeck(){
 const cards=catalog.contextCards(affirmationTheme),q=affirmationQuery.trim().toLowerCase();
 visibleAffirmations=cards.filter(c=>!q||(c.title+' '+c.text+' '+c.source).toLowerCase().includes(q));
 const groups=catalog.groupCards(visibleAffirmations),theme=D.CONTEXT_THEMES.find(t=>t.id===affirmationTheme);
 $('maThemeTitle').textContent=theme?.title||'All affirmations';$('maThemeCount').textContent=visibleAffirmations.length+' '+(visibleAffirmations.length===1?'card':'cards');
 $('maPlayDeck').disabled=!visibleAffirmations.length;
 const card=visibleAffirmations.find(c=>c.id===affirmationSelected)||visibleAffirmations[0];affirmationSelected=card?.id||'';
 const list=$('maHeadingList'),reader=$('maReader');const oldScroll=list.scrollTop;list.replaceChildren();reader.replaceChildren();
 for(const g of groups){
  const selected=g.cards.some(c=>c.id===affirmationSelected),b=button('','ma-heading-row',()=>selectAffirmation(selected?affirmationSelected:g.cards[0].id));
  b.setAttribute('aria-pressed',String(selected));b.append(el('strong','',g.title),el('span','ma-heading-meta',g.cards.length>1?g.cards.length+' cards':g.cards[0].source));list.append(b);
 }
 list.scrollTop=oldScroll;
 $('maCardNav').hidden=!card;
 if(!card){list.append(el('p','ma-no-result','No matching cards.'));reader.append(el('p','mj-empty','Try a different search or theme.'));return;}
 const saved=D.findSaved(state,card),isSaved=!!saved&&!saved.archived,active=isSaved&&state.focus?.itemId===saved.id,pinned=isSaved&&P.preferences(state).pinned.includes(saved.id);
 const actions=el('div','sy-invite-actions');actions.append(button('▶ Practise','mj-btn mj-primary',()=>playAffirmations([card],theme?.title||'Affirmations')));
 const add=button(isSaved?'✓ Saved':saved?.archived?'Restore to My Journey':'+ Save to My Journey','mj-btn mj-secondary',()=>saveExploredCard(card));add.disabled=isSaved||!storageReady;actions.append(add);
 const pin=button(active?'Current focus':pinned?'✓ On My Practice':'+ Add to My Practice','mj-btn mj-secondary',()=>saveExploredCard(card,true));pin.disabled=active||pinned||!storageReady;actions.append(pin);
 const focus=button(active?'Current focus':'Choose as focus','mj-btn mj-plain',()=>chooseExploredCard(card));focus.disabled=active||!storageReady;if(!active)actions.append(focus);
 reader.append(invitingAffirmation(card.title,card.text,card.source,actions));
 const at=visibleAffirmations.indexOf(card);$('maCardPosition').textContent=(at+1)+' of '+visibleAffirmations.length;$('maPrev').disabled=at===0;$('maNext').disabled=at===visibleAffirmations.length-1;
}
function article(word){return (/^[aeiou]/i.test(word)?'an ':'a ')+word;}
function render(){
 renderNav();
 document.body.classList.toggle('mj-overview',route==='overview');
 $('continueFocus').hidden=route!=='overview';
 $('overview').hidden=route!=='overview';$('collection').hidden=route==='overview';
 if(route==='journal')$('collection').prepend($('quickJournal'));else if($('quickJournal').parentNode!==$('journeyJournalParking'))$('journeyJournalParking').append($('quickJournal'));
 $('pageTitle').textContent=route==='overview'?'My Journey':defs[route].label;
 $('pageDescription').textContent=route==='overview'?'A space to cultivate, reflect and grow at your own pace.':defs[route].about;
 $('sectionContext').hidden=route==='overview';$('sectionContext').replaceChildren(link('My Journey ↗','#overview','mj-text-link'));
 const browse=$('browseWisdomDecks'),deckTypes={affirmation:'affirmations',reflection:'reflections',lesson:'learning',gratitude:'gratitude'};browse.hidden=route==='affirmation'||!Object.hasOwn(deckTypes,route);if(!browse.hidden){browse.href='wisdom-decks.html#'+(route==='lesson'?'all':'practice')+'/'+deckTypes[route];browse.textContent='Browse '+(route==='lesson'?'learning':route)+' cards';}
 const affirmation=route==='affirmation';
 document.body.classList.toggle('mj-affirmation-page',affirmation);
 for(const key of ['affirmationFocus','affirmationCollectionHead','affirmationExplorer','maExploreShortcut'])$(key).hidden=!affirmation;
 $('showSaved').textContent=affirmation?'My affirmations':'My entries';
 $('addItem').textContent=route==='overview'?'+ Create':route==='journal'?'+ Write':affirmation?'+ Write my own':'+ New '+defs[route].one;
 if(route==='overview'){collectionShortcuts();recent();}else{renderCollection();if(affirmation){renderAffirmationFocus();renderAffirmationThemes();renderAffirmationDeck();}if(route==='journal')drawJournalLink();}
 if(focusJournalPending&&route==='journal'){focusJournalPending=false;requestAnimationFrame(()=>{$('journalText').focus();$('quickJournal').scrollIntoView({behavior:'smooth',block:'nearest'});});}
}
function onRoute(){
 const key=decodeURIComponent(location.hash.slice(1)),previous=route;route=Object.hasOwn(defs,key)?key:'overview';archived=false;query='';$('searchItems').value='';announce('');render();if(previous!==route&&!focusJournalPending)window.scrollTo({top:0,behavior:'instant'});
}
function updateEditorKind(){
 const kind=$('itemKind').value,def=defs[kind];
 if(!editing)$('itemDialogTitle').textContent='Create '+article(def.one);
 $('itemTextLabel').textContent=def.write;$('itemText').placeholder=def.placeholder;
 $('routineTypeField').hidden=kind!=='routine';$('enquiryPromptField').hidden=kind!=='enquiry';$('itemHint').textContent=M.kindFor(kind)==='routine'?'Write each practice on a new line. You can play the steps in order.':kind==='journal'?'Your entry is saved only when you choose Save.':'';
 $('saveAndFocus').hidden=!M.FOCUSABLE.includes(M.kindFor(kind))||Boolean(editing);
}
function openEditor(kind='affirmation',item=null){
 editing=item;
 $('itemForm').reset();$('itemStatus').textContent='';
 $('itemDialogTitle').textContent=item?'Edit '+defs[M.routeFor(item)].one:'Create '+article(defs[kind].one);
 $('itemKind').disabled=Boolean(item);$('itemKind').value=item?M.routeFor(item):kind;
 $('itemTitle').value=item?.title||'';$('itemText').value=item?.text||'';$('routineType').value=item?.routineType||'dinacarya';$('enquiryPrompt').value=item?.prompt||'';
 updateEditorKind();$('itemDialog').showModal();$('itemText').focus();
}
function openFocus(item,operation='start',suggestion=null){
 focusCandidate=item;focusOperation=operation;focusSuggestion=suggestion;
 $('focusDialogTitle').textContent=operation==='extend'?'Extend my focus':'Choose a focus';
 $('focusPreview').textContent=item.text;
 $('focusDuration').value='7';
 $('startFocus').textContent=operation==='extend'?'Extend practice':'Start practising';
 $('focusExplanation').textContent=operation==='extend'?'Add time to your current focus, or keep it open-ended.':current()&&current().item.id!==item.id?'This will replace your current focus. Previous entries and observations remain saved.':'This is your own practice, not a requirement or a streak.';
 $('focusStatus').textContent='';$('focusDialog').showModal();
}
function saveQuickJournal(e){
 e.preventDefault();const text=$('journalText').value.trim();
 if(!text){$('journalStatus').textContent='Write a few words before saving.';$('journalText').focus();return;}
 const prompt=$('journalPrompt').value;
 const input={kind:'journal',title:'',text,prompt,focusId:journalFocus?.id||'',focusTitle:journalFocus?.title||'',date:M.dateKey()};
 if(write(s=>M.saveItem(s,input,{id:id()}),$('journalStatus'))){$('journalText').value='';journalFocus=null;$('journalStatus').textContent='Saved on this device.';render();}
}
function init(){
 for(const [key,def] of Object.entries(defs))$('itemKind').append(option(key,def.label));
 $('journalPrompt').append(option('','No prompt — free-flow writing'));
 for(const p of prompts)$('journalPrompt').append(option(p,p));
 $('enquiryPrompt').append(option('','Write my own question'));
 for(const p of ['What am I learning about myself?','What matters to me beyond others’ expectations?','What might I need right now?','What do I notice when I give myself permission to pause?','Where could I offer myself a little more kindness?'])$('enquiryPrompt').append(option(p,p));
 $('journalPrompt').value=prompts[0];$('journalDate').textContent=new Date().toLocaleDateString(undefined,{weekday:'long',month:'long',day:'numeric'});
 $('addItem').addEventListener('click',()=>{if(route==='journal'){$('journalText').focus();$('quickJournal').scrollIntoView({behavior:'smooth',block:'nearest'});}else openEditor(route==='overview'?'affirmation':route);});
 $('itemKind').addEventListener('change',updateEditorKind);
 $('itemForm').addEventListener('submit',e=>{
  e.preventDefault();const section=$('itemKind').value,kind=M.kindFor(section),input={id:editing?.id,kind,title:$('itemTitle').value,text:$('itemText').value,routineType:section==='routine'?$('routineType').value:section};
  if(kind==='enquiry')input.prompt=$('enquiryPrompt').value;
  if(kind==='journal'&&!editing)input.date=M.dateKey();
  const itemId=editing?.id||id();
  if(!write(s=>M.saveItem(s,input,{id:itemId}),$('itemStatus')))return;
  $('itemDialog').close();announce('Saved to My Journey.');archived=false;query='';$('searchItems').value='';render();
  if(e.submitter?.value==='focus'){openFocus(state.items.find(x=>x.id===itemId));}
  else if(route!=='overview'&&!M.matchesRoute(state.items.find(x=>x.id===itemId),route))openRoute(M.routeFor(state.items.find(x=>x.id===itemId)));
 });
 $('focusForm').addEventListener('submit',e=>{
  e.preventDefault();const days=Number($('focusDuration').value);
  if(!write(s=>{
   if(focusOperation==='extend')return M.manageFocus(s,'extend',M.dateKey(),days);
   if(!focusSuggestion)return M.startFocus(s,focusCandidate.id,days,M.dateKey(),true);
   const saved=P.findSaved(s,focusSuggestion),prepared=P.addSuggestion(s,focusSuggestion,{id:id(),restore:!!saved?.archived}),item=P.findSaved(prepared,focusSuggestion);
   const next=P.preferences(s).pinned.includes(item.id)?prepared:P.unpin(prepared,item.id);
   return next.focus?.itemId===item.id?next:M.startFocus(next,item.id,days,M.dateKey(),true);
  },$('focusStatus')))return;
  $('focusDialog').close();location.href='today.html';
 });
 document.querySelectorAll('[data-close]').forEach(b=>b.addEventListener('click',()=>$(b.dataset.close).close()));
 $('quickJournalForm').addEventListener('submit',saveQuickJournal);
 $('releaseJournal').addEventListener('click',()=>{
  if(!$('journalText').value.trim())return;
  if(!confirm('Release this unsaved writing? Previously saved entries will stay in your journal.'))return;
  $('journalText').value='';journalFocus=null;drawJournalLink();$('journalStatus').textContent='Released without saving.';
 });
 $('maExploreShortcut').addEventListener('click',()=>$('affirmationExplorer').scrollIntoView({behavior:'smooth',block:'start'}));
 $('maSearch').addEventListener('input',e=>{affirmationQuery=e.target.value;affirmationSelected='';$('maStatus').textContent='';renderAffirmationDeck();});
 $('maPlayDeck').addEventListener('click',()=>playAffirmations(visibleAffirmations,$('maThemeTitle').textContent));
 $('maPrev').addEventListener('click',()=>{const i=visibleAffirmations.findIndex(c=>c.id===affirmationSelected);if(i>0)selectAffirmation(visibleAffirmations[i-1].id);});
 $('maNext').addEventListener('click',()=>{const i=visibleAffirmations.findIndex(c=>c.id===affirmationSelected);if(i+1<visibleAffirmations.length)selectAffirmation(visibleAffirmations[i+1].id);});
 $('showSaved').addEventListener('click',()=>{archived=false;renderCollection();});
 $('showArchived').addEventListener('click',()=>{archived=true;renderCollection();});
 $('searchItems').addEventListener('input',e=>{query=e.target.value;renderCollection();});
 $('exportJourney').addEventListener('click',()=>{
  if(!storageReady){announce('Preview data is not readable. Export cancelled.');return;}
  const blob=new Blob([JSON.stringify(state,null,2)],{type:'application/json'});const url=URL.createObjectURL(blob),a=el('a');a.href=url;a.download='samyama-journey-preview.json';document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),1000);
 });
 window.addEventListener('hashchange',onRoute);
 window.addEventListener('storage',e=>{if(e.key===M.KEY){read();render();}});
 read();onRoute();if(!storageReady)announce('Your preview data could not be read. Existing data has not been changed.');
}
init();
})();
