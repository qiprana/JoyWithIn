(function(){
'use strict';
const gitaRows=Array.isArray(window.INNERDIVINE_GITA)?window.INNERDIVINE_GITA:[];
const questions=[
['Beyond My Roles','Who am I when I set aside all my titles, roles, and responsibilities?'],
['Self-Compassion','Am I extending to myself the same compassion that I offer others?'],
['Listening to My Soul','What does my soul need that my busy mind has been overlooking?'],
['Letting Go','What am I carrying that I no longer need to carry?'],
['Fulfillment Beyond Achievement','Can I experience fulfillment without constantly accomplishing something?'],
['Living My Inner Truth','Am I living from my inner truth or from the expectations of others?'],
['Peace Within','What would it mean to be completely at peace with myself?']];
const key='innerDivineNotesV1';
const $=id=>document.getElementById(id);
function node(tag,cls,text){const el=document.createElement(tag);if(cls)el.className=cls;if(text!==undefined)el.textContent=text;return el;}
function hash(text){let h=2166136261;for(let i=0;i<text.length;i++){h^=text.charCodeAt(i);h=Math.imul(h,16777619);}return (h>>>0).toString(36);}
const items=questions.map(([title,question])=>({title,question,id:'contemplation-'+hash(question)}));
let selected=0,view='panel',mode='start',journeyDay=0,journeyView='panel',collection='deep';const drafts=new Map();
function read(){const raw=localStorage.getItem(key);const data=raw?JSON.parse(raw):[];if(!Array.isArray(data))throw Error('Invalid notes');return data;}
function write(fn){const next=fn(read());localStorage.setItem(key,JSON.stringify(next));}
function button(text,fn,primary=false){const b=node('button','dr-action'+(primary?' dr-primary':''),text);b.type='button';b.addEventListener('click',fn);return b;}
function entry(n,item,refresh,onEdit){const el=node('article','dr-entry');el.append(node('time','',new Date(n.updatedAt||n.createdAt).toLocaleString()),node('p','',n.text));el.append(button('Edit',()=>onEdit(n)),button('Delete',()=>{if(!confirm('Delete this reflection?'))return;try{write(all=>all.filter(x=>x.id!==n.id));refresh();if(mode==='journey')updateJourneyProgress();}catch(e){alert('Could not save changes. Your existing data has not been cleared.');}}));return el;}
function playReflections(items,startId='',autoplay=false,title='Reflection prompts'){
 if(!window.SamyamaPlayer)return;
 window.SamyamaPlayer.open({items:items.map(item=>({id:item.id,title:item.title,text:['prayer','gratitude'].includes(item.kind)?(item.meaning||item.question):item.question,source:item.source||item.category||''})),startId,autoplay,title});
}
function reflectionPlayerButton(item,deck=[item],title='Reflect & contemplate'){
 const b=button('▶ Practice in player',()=>playReflections(deck,item.id,false,title));b.classList.add('sy-player-launch');return b;
}
function card(item,open=false,deck=[item]){const el=node('article','dr-card'),om=node('div','dr-om','ॐ');om.setAttribute('aria-hidden','true');el.append(om,node('h2','',item.title),node('p','dr-cue','Center · Breathe · Observe · Acknowledge · Contemplate · Journal'),node('p','dr-question',item.question),node('p','dr-intention','Pause. Explore. Discover.'));
if(items.some(q=>q.id===item.id)&&mode==='explore')el.querySelector('h2').before(node('p','dr-card-tag','Deeper Reflections'));
const actions=node('div','dr-actions'),editor=node('div','dr-editor'),field=node('textarea'),status=node('p','dr-status'),entries=node('div');let editing=null;editor.hidden=!open;field.placeholder='Allow your thoughts to unfold without judgment...';field.maxLength=10000;field.setAttribute('aria-label','My reflection on '+item.title);field.value=drafts.get(item.id)||'';field.addEventListener('input',()=>drafts.set(item.id,field.value));status.setAttribute('role','status');const reflect=button(open?'Close reflection':'My Reflection',()=>{editor.hidden=!editor.hidden;reflect.textContent=editor.hidden?'My Reflection':'Close reflection';reflect.setAttribute('aria-expanded',String(!editor.hidden));});reflect.setAttribute('aria-expanded',String(open));reflect.classList.add('dr-primary');actions.append(reflect,reflectionPlayerButton(item,deck));el.append(actions,editor);
const save=button('Save reflection',()=>{const value=field.value.trim();if(!value){status.textContent='Write a reflection first.';return;}try{const now=new Date().toISOString();write(all=>editing?all.map(x=>x.id===editing?{...x,text:value,updatedAt:now}:x):[...all,{id:crypto.randomUUID?crypto.randomUUID():Date.now().toString(36)+Math.random().toString(36),affirmationId:item.id,title:item.title,question:item.question,source:item.dimension?'Wisdom reflection':item.category||'Guided reflection',text:value,createdAt:now,updatedAt:now}]);editing=null;field.value='';drafts.delete(item.id);save.textContent='Save reflection';cancel.hidden=true;status.textContent='Saved privately on this device.';refresh();if(mode==='journey')updateJourneyProgress();setTimeout(()=>{if(status.textContent==='Saved privately on this device.')status.textContent='';},4500);}catch(e){status.textContent='Could not save. Check browser storage.';}},true);
const cancel=button('Cancel edit',()=>{editing=null;field.value='';drafts.delete(item.id);save.textContent='Save reflection';cancel.hidden=true;});cancel.hidden=true;
function refresh(){entries.replaceChildren();try{read().filter(x=>x.affirmationId===item.id&&x.kind!=='reflection-prompt').sort((a,b)=>String(b.createdAt).localeCompare(String(a.createdAt))).forEach(n=>entries.append(entry(n,item,refresh,note=>{editing=note.id;field.value=note.text;save.textContent='Save changes';cancel.hidden=false;field.focus();})));}catch(e){entries.append(node('p','','Could not read saved reflections.'));}}
const release=button('Release without saving',()=>{if(!field.value){status.textContent='There is no writing to release.';return;}if(!confirm(editing?'Clear these unsaved edits? The original saved reflection will be kept.':'Release this writing without saving it?'))return;editing=null;field.value='';drafts.delete(item.id);save.textContent='Save reflection';cancel.hidden=true;status.textContent='Writing released without saving.';field.focus();});
const row=node('div','dr-actions');const journalLink=node('a','dr-action jw-journal-link','View my journal');journalLink.href='#journal';row.append(save,release,cancel,journalLink);editor.append(field,row,status,entries);refresh();return el;}
const journalQuestions=[
['Noticing Today','What am I noticing within myself today?'],
['A Moment of Connection','When did I feel connected to myself, another person, or nature today?'],
['Listening Within','What feeling or thought needs my attention today?'],
['A Helpful Choice','What choice today brought me closer to the way I wish to live?'],
['Making Space','What can I gently make space for in my life today?'],
['Learning Through Experience','What did today teach me about myself?'],
['Living with Awareness','What awareness would I like to carry into tomorrow?']];
const dailyItems=journalQuestions.map(([title,question])=>({title,question,id:'journal-'+hash(question)}));
function todayIndex(){const d=new Date();return Math.floor(Date.UTC(d.getFullYear(),d.getMonth(),d.getDate())/86400000)%dailyItems.length;}
function customItems(){const all=read();const map=new Map();all.filter(n=>n.kind==='reflection-prompt'&&typeof n.question==='string').forEach(n=>map.set(n.affirmationId,{id:n.affirmationId,title:n.title||'My journal prompt',question:n.question}));return [...map.values()];}
function updateJourneyProgress(){
 let all=[];try{all=read();}catch(e){}
 const done=items.filter(item=>all.some(n=>n.affirmationId===item.id&&n.kind!=='reflection-prompt')).length;
 const label=done+' of '+items.length+' days complete';
 $('drJourneyProgress').textContent=label;$('drJourneyCount').textContent=label;
 $('drProgressTrack').setAttribute('aria-valuenow',String(done));$('drProgressFill').style.width=(done/items.length*100)+'%';
 [...$('drJourneyTitles').children].forEach((b,i)=>{b.textContent=items[i].title+(all.some(n=>n.affirmationId===items[i].id&&n.kind!=='reflection-prompt')?' ✓':'');});
}
function journeyCard(item,i,withNavigation=false){
 const panel=card(item);const heading=panel.querySelector('h2');const label=node('p','dr-card-tag','Deeper Reflections · Day '+(i+1)+' of '+items.length);heading.before(label);
 if(withNavigation){
  const next=button('Next Day →',()=>{journeyDay++;renderJourney();});next.disabled=i===items.length-1;next.classList.add('dr-next');panel.insertBefore(next,heading.nextSibling);
  const foot=node('div','dr-journey-nav');const prev=button('← Previous Day',()=>{journeyDay--;renderJourney();});prev.disabled=i===0;foot.append(prev);panel.append(foot);
 }
 return panel;
}
function renderJourney(){
 const host=$('drJourneyTitles'),reader=$('drJourneyReader'),cards=$('drJourneyCards');host.replaceChildren();
 document.querySelectorAll('[data-journey-view]').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.journeyView===journeyView)));
 $('drJourneyWorkspace').hidden=journeyView!=='panel';cards.hidden=journeyView==='panel';
 items.forEach((item,i)=>{const b=button(item.title,()=>{journeyDay=i;renderJourney();$('drJourneyRail').classList.remove('dr-open');$('drJourneyToggle').setAttribute('aria-expanded','false');});b.className='dr-title';b.setAttribute('aria-current',String(i===journeyDay));host.append(b);});
 if(journeyView==='panel'){reader.replaceChildren(journeyCard(items[journeyDay],journeyDay,true));cards.replaceChildren();}else{cards.dataset.view=journeyView;cards.replaceChildren(...items.map((item,i)=>journeyCard(item,i)));}
 updateJourneyProgress();
}
$('drJourneyToggle').addEventListener('click',()=>{const open=$('drJourneyRail').classList.toggle('dr-open');$('drJourneyToggle').setAttribute('aria-expanded',String(open));});
document.querySelectorAll('[data-journey-view]').forEach(b=>b.addEventListener('click',()=>{journeyView=b.dataset.journeyView;renderJourney();}));
const promptCollections=[
 ['Self-awareness',[
 ['Knowing Myself','What do I notice about myself when I have a moment of quiet?'],
 ['Inner Truth','Where do my choices reflect what truly matters to me?'],
 ['My Inner Voice','What am I telling myself today, and how does it affect the way I live?']]],
 ['Emotions',[
 ['Acknowledging Feelings','What feelings are present today, and can I acknowledge them without judging them?'],
 ['Listening to My Emotions','What experience, thought or need might be connected with what I am feeling?'],
 ['A Thoughtful Response','How would I like to respond to a feeling I experienced today?']]],
 ['Gratitude & Joy',[
 ['A Moment of Appreciation','What small moment brought me joy or appreciation today?'],
 ['Receiving with Gratitude','What have I received today that I may have overlooked?'],
 ['Sharing Joy','How can I share a little of the joy I experienced with someone else?']]],
 ['Relationships',[
 ['Feeling Connected','When did I feel truly heard or connected with someone today?'],
 ['Listening with Care','How can I listen more openly to someone whose perspective differs from mine?'],
 ['Honoring Boundaries','What boundary would help me care for myself and others with respect?']]],
 ['Purpose & Growth',[
 ['A Meaningful Step','What small action would bring me closer to the way I wish to live?'],
 ['Learning Today','What did a challenge teach me about myself?'],
 ['Living My Values','Which quality would I like to bring into my choices tomorrow?']]],
 ['Inner Peace',[
 ['Making Space','What am I carrying that I can gently set aside for now?'],
 ['Returning to the Present','What helps me return to the present when my mind feels busy?'],
 ['Acceptance','What can I acknowledge as it is, even if I wish it were different?']]],
 ['Divine Connection',[
 ['Divine Within','When did I recognize something sacred or meaningful within myself today?'],
 ['Divine Around Us','Where did I notice beauty, kindness or interconnectedness in the world around me?'],
 ['Living with Awareness','How can my thoughts, words and actions express the connection I feel with life?']]],
 ['Health & Well-being',[
 ['Listening to My Body','What is my body asking me to notice today?'],
 ['Nourishing Myself','What would help me care for my body, mind and inner life today?'],
 ['Rest and Renewal','What gives me a sense of renewal, and how can I make space for it?']]]
];
// InnerDivine-specific affirmation prompts are retired from the active collection.
if(gitaRows.length)promptCollections.push(['Bhagavad Gītā',gitaRows.map(row=>[row.title+' · '+row.source.split(' · ')[1],row.question])]);
const generatedItems=promptCollections.flatMap(([category,rows])=>rows.map(([title,question])=>({title,question,category,id:'journal-theme-'+hash(category+'|'+question)})));
const gitaById=new Map(gitaRows.map(row=>['journal-theme-'+hash('Bhagavad Gītā|'+row.question),row]));
let promptCategory=promptCollections[0][0],promptIndex=0;
function personalAffirmationPrompts(){
 try{
  const raw=JSON.parse(localStorage.getItem('innerdivine.personalizedAffirmations.v1')||'[]');
  const entries=Array.isArray(raw)?raw:Array.isArray(raw.entries)?raw.entries:[];
  return entries.flatMap(entry=>{
   const affirmation=typeof entry.text==='string'?entry.text:typeof entry.affirmation==='string'?entry.affirmation:'';
   if(!affirmation.trim()||!entry.id)return [];
   const title=entry.title||'My affirmation';
   const question='What does this affirmation mean to me, and how can I embody it in my daily life?';
   return [{id:'journal-personal-'+entry.id,title,question,category:'My Affirmations',sourceAffirmation:affirmation}];
  });
 }catch(e){return [];}
}


promptCategory='All Reflections';
function allExploreItems(){return [...items.map(x=>({...x,category:'Deeper Reflections'})),...dailyItems.map(x=>({...x,category:'Daily Prompts'})),...generatedItems,...personalAffirmationPrompts()];}
const scripture=window.JOY_SCRIPTURE;
const additionalWisdom=Array.isArray(window.SAMYAMA_ADDITIONAL_WISDOM)?window.SAMYAMA_ADDITIONAL_WISDOM:[];
const wisdomRecords=[...scripture.records,...additionalWisdom];
const wisdomById=new Map(wisdomRecords.map(record=>[record.id,record]));
function relatedTeaching(item){
 const ids={
  'Deeper Reflections':'awareness-self-foundation-1','Daily Prompts':'awareness-mind-foundation-1','Daily reflection':'awareness-mind-foundation-1',
  'Self-awareness':'awareness-self-foundation-1','Emotions':'awareness-emotions-foundation-1','Gratitude & Joy':'awareness-body-svastha-whole',
  'Relationships':'gita:compassion','Purpose & Growth':'gita:purposeful-action','Inner Peace':'gita:inner-balance','Divine Connection':'gita:sacred-action',
  'Health & Well-being':'awareness-body-svastha-whole'
 };
 const id=ids[item.category];if(!id)return null;
 return id.startsWith('gita:')?scripture.records.find(c=>c.gitaId===id.slice(5)):scripture.byId.get(id);
}
function promptReader(item,next,deck=[item]){
 const related=gitaById.get(item.id);
 if(related){
  const record=scripture.byId.get(item.id);
  if(record){const panel=nourishWisdomCard(record,true,deck);if(next){const controls=node('div','dr-prompt-nav');controls.append(button('Another prompt →',next));panel.querySelector('h2').after(controls);}return panel;}
 }
 const panel=card(item,true,deck);
 const tag=panel.querySelector('.dr-card-tag');
 if(tag)tag.textContent=item.category||'Journal';else panel.querySelector('h2').before(node('p','dr-card-tag',item.category||'Journal'));
 const teaching=relatedTeaching(item);
 if(teaching){
  const companion=node('section','jw-source-companion');
  companion.append(node('p','','Related teaching · '+teaching.source));
  const link=node('a','','Read the related wisdom');link.href=scripture.href(teaching);companion.append(link);
  panel.querySelector('.dr-question').after(companion);
 }
 if(item.sourceAffirmation)panel.querySelector('.dr-question').before(node('p','dr-question',item.sourceAffirmation));
 if(next){const controls=node('div','dr-prompt-nav');controls.append(button('Another prompt →',next));panel.querySelector('.dr-question').before(controls);}
 return panel;
}
function revealPrompt(id){if(window.innerWidth<761)document.getElementById(id).scrollIntoView({behavior:'smooth',block:'start'});}
function renderExplore(){
 const host=$('drPromptCategories'),all=allExploreItems(),choices=['All Reflections',...new Set(all.map(x=>x.category))];host.replaceChildren();
 if(!choices.includes(promptCategory))promptCategory=choices[0];
 choices.forEach(category=>{const b=button(category,()=>{promptCategory=category;promptIndex=0;renderExplore();revealPrompt('drExploreCount');});b.setAttribute('aria-pressed',String(category===promptCategory));host.append(b);});
 const candidates=all.filter(item=>promptCategory==='All Reflections'||item.category===promptCategory);
 promptIndex=Math.min(promptIndex,Math.max(0,candidates.length-1));
 $('drExploreCount').textContent=candidates.length+' reflection prompts';
 if($('drPlayAll')){$('drPlayAll').disabled=!candidates.length;$('drPlayAll').textContent='▶ Play all ('+candidates.length+')';$('drPlayAll').onclick=()=>playReflections(candidates,'',true,promptCategory);}
 document.querySelectorAll('[data-view]').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.view===view)));
 $('drWorkspace').hidden=view!=='panel';$('drCards').hidden=view==='panel';
 if(view==='panel'){
  const titles=$('drTitles');titles.replaceChildren();candidates.forEach((item,i)=>{const b=button(item.title,()=>{promptIndex=i;renderExplore();revealPrompt('drReader');});b.className='dr-title';b.setAttribute('aria-current',String(i===promptIndex));titles.append(b);});
  $('drReader').replaceChildren(promptReader(candidates[promptIndex],()=>{promptIndex=(promptIndex+1)%candidates.length;renderExplore();$('drReader').scrollIntoView({behavior:'smooth',block:'start'});},candidates));
 }else{$('drCards').dataset.view=view;$('drCards').replaceChildren(...candidates.map(item=>promptReader(item,undefined,candidates)));}
}


/* Nourishing every part of myself — shared source data, native reflection cards. */
const nourishData=window.INNERDIVINE_NOURISH||{dimensions:[],practices:[]};
const nourishCards=nourishData.dimensions.flatMap(d=>d.cards);
const nourishPaths=[
 {id:'awareness',name:'Awareness',sanskrit:'Sākṣī Bhāva',title:'Return to myself',description:'Witness, connect and be.',count:nourishData.practices.length+' guided practices'},
 ...nourishData.dimensions.map(d=>({...d,count:d.cards.length+' wisdom reflections'})),
 {id:'wisdom',name:'Wisdom',sanskrit:'Prajñā',title:'Discover and live wisdom',description:'Explore the teachings of the Bhagavad Gītā.',count:gitaRows.length+' Gītā reflections'}
];
let nourishPath='',nourishTopic='',nourishCardId='',nourishPractice='',nourishStep=0;
function nourishHash(){
 const value=nourishPath?'nourish-'+nourishPath+(nourishPath==='awareness'?(nourishPractice?'/'+nourishPractice:''):(nourishTopic?'/'+nourishTopic+(nourishCardId?'/'+nourishCardId:''):'')):'nourish';
 history.replaceState(null,'',location.pathname+location.search+'#'+value);
}
function setNourishPath(id,topic='',cardId=''){
 if(id==='wisdom'){location.hash='gita';return;}
 nourishPath=nourishPaths.some(p=>p.id===id)?id:'';nourishTopic=topic;nourishCardId=cardId;nourishPractice=nourishPath==='awareness'&&nourishData.practices.some(p=>p[0]===topic)?topic:'';nourishStep=0;
 renderNourish();nourishHash();syncAreaNavigation();
}
function renderNourish(){
 const home=$('nourishHome'),detail=$('nourishDetail'),grid=$('nourishPaths');
 home.hidden=!!nourishPath;detail.hidden=!nourishPath;
 if(!nourishData.dimensions.length){grid.replaceChildren(node('p','','The wisdom collection is currently unavailable. Please refresh the page.'));return;}
 if(!nourishPath){
  grid.replaceChildren();
  for(const p of nourishPaths){
   const b=node('button','nourish-path');b.type='button';b.dataset.path=p.id;
   const title=node('span','nourish-name',p.name),sanskrit=node('span','nourish-sanskrit',p.sanskrit),label=node('strong','nourish-path-title',p.title),description=node('span','nourish-path-description',p.description),count=node('span','nourish-count',p.count);
   b.append(title,sanskrit,label,description,count);b.addEventListener('click',()=>{setNourishPath(p.id);if(p.id!=='wisdom')revealNourish('nourishDetail');});grid.append(b);
  }
  return;
 }
 const p=nourishPaths.find(d=>d.id===nourishPath);if(!p){nourishPath='';renderNourish();return;}
 $('nourishDimension').value=nourishPath;$('nourishTitle').textContent=p.name+' · '+p.sanskrit;$('nourishDescription').textContent=p.description;
 $('nourishTopics').hidden=p.id==='awareness';$('nourishWorkspace').hidden=p.id==='awareness';$('nourishPractices').hidden=p.id!=='awareness';
 if(p.id==='awareness'){renderNourishPractices();return;}
 if(!p.topics.some(t=>t.id===nourishTopic))nourishTopic=p.topics[0].id;
 const topic=p.topics.find(t=>t.id===nourishTopic),cards=p.cards.filter(c=>c.topic===nourishTopic);let i=cards.findIndex(c=>c.id===nourishCardId);if(i<0)i=0;
 const item=cards[i];nourishCardId=item.id;
 const tabs=$('nourishTopics');tabs.replaceChildren();
 p.topics.forEach(t=>{const b=button(t.title,()=>{nourishTopic=t.id;nourishCardId='';renderNourish();nourishHash();if(innerWidth<761)revealNourish('nourishWorkspace');});b.setAttribute('aria-pressed',String(t.id===nourishTopic));tabs.append(b);});
 const rail=$('nourishQuestions'),select=$('nourishQuestionSelect');rail.replaceChildren(node('p','nourish-rail-topic',topic.title));select.replaceChildren();
 function selectCard(id){nourishCardId=id;renderNourish();nourishHash();if(innerWidth<761)revealNourish('nourishReader');}
 cards.forEach(c=>{const b=button(c.question,()=>selectCard(c.id));b.className='dr-title';b.setAttribute('aria-current',String(c.id===item.id));rail.append(b);const option=node('option','',c.question);option.value=c.id;select.append(option);});
 select.value=item.id;select.onchange=()=>selectCard(select.value);
 const panel=nourishWisdomCard(item,true,cards);
 const toolbar=node('div','nourish-reader-nav'),previous=button('← Previous',()=>selectCard(cards[i-1].id)),next=button('Next →',()=>selectCard(cards[i+1].id));
 previous.disabled=i===0;next.disabled=i===cards.length-1;toolbar.append(previous,node('span','','Reflection '+(i+1)+' of '+cards.length),next);panel.append(toolbar);
 $('nourishReader').replaceChildren(panel);
}
function revealNourish(id){const target=$(id);if(target)target.scrollIntoView({block:'start',behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'auto':'smooth'});}
function nourishWisdomCard(item,open=true,deck=[item]){
 item=wisdomById.get(item.id)||item;
 const panel=card(item,open,deck);panel.classList.add('nourish-wisdom-card');
 const heading=panel.querySelector('h2');
 heading.before(node('p','dr-card-tag',[item.dimension,item.sanskrit].filter(Boolean).join(' · ')));
 const editor=panel.querySelector('.dr-editor'),originalActions=panel.querySelector(':scope > .dr-actions');
 const shortcut=button('Reflect on this',()=>{editor.hidden=false;editor.scrollIntoView({block:'start',behavior:'auto'});editor.querySelector('textarea').focus({preventScroll:true});},true);
 shortcut.classList.add('sy-lesson-reflect');const practiceRow=node('div','sy-card-play-row');practiceRow.append(shortcut,originalActions.querySelector('.sy-player-launch'));heading.after(practiceRow);originalActions.remove();
 const wisdom=node('div','nourish-body'),source=node('section','nourish-source');
 const src=node('p','nourish-source-ref');
 if(item.sourceUrl&&/^https?:\/\//i.test(item.sourceUrl)){const a=node('a','',item.source);a.href=item.sourceUrl;a.target='_blank';a.rel='noopener noreferrer';src.append(a);}else src.textContent=item.source;
 source.append(node('h3','',item.kind==='prayer'?'Prayer':item.kind==='gratitude'?'Gratitude practice':item.verse?.length?'Teaching from the text':'The teaching'),src);
 if(item.verse?.length){const verse=node('p','nourish-verse'+(item.gitaId?' gita-verse':''),Array.isArray(item.verse)?item.verse.join('\n'):item.verse);verse.lang='sa';source.append(verse);}
 if(item.iast?.length){const roman=node('p','nourish-iast',item.iast.join('\n'));source.append(roman);}
 if(item.meaning){if(item.verse?.length||!['prayer','gratitude'].includes(item.kind))source.append(node('h4','','Meaning'));source.append(node('p',['prayer','gratitude'].includes(item.kind)?'sy-devotional-words':'',item.meaning));}
 wisdom.append(source);
 if(item.wisdom){const understand=node('section','nourish-block');understand.append(node('h3','','In my life'),node('p','',item.wisdom));wisdom.append(understand);}
 const question=panel.querySelector('.dr-question');const reflect=node('section','nourish-block');
 reflect.append(node('h3','','Reflect'),question);
 if(item.deep?.length){const list=node('ul','nourish-list');item.deep.forEach(q=>list.append(node('li','',q)));reflect.append(list);}
 reflect.append(editor);wisdom.append(reflect);
 if(item.affirmation){
  const affirm=node('section','nourish-insight');affirm.append(node('h3','','Affirm'),node('p','',item.affirmation),node('p','jw-scripture-label','Original practical affirmation · not a quotation'));
  if(item.gitaId){const link=node('a','gita-reflection-link','Practice this affirmation');link.href='affirmations.html#gita-'+item.gitaId;affirm.append(link);}
  wisdom.append(affirm);
 }
 if(item.live||item.practiceUrl){const live=node('section','nourish-insight');live.append(node('h3','','Bring it into practice'));if(item.live)live.append(node('p','',item.live));if(item.practiceUrl){const link=node('a','gita-reflection-link','Open the guided practice');link.href=item.practiceUrl;live.append(link);}wisdom.append(live);}
 panel.querySelector('.dr-intention').replaceWith(wisdom);
 return panel;
}
/* Topic-based wisdom: a shared teaching, a list of questions and a single
   ready-to-use writing area. Keep every existing record and deep link. */
const topicModel=window.SamyamaWisdomTopics;
const allWisdomTopics=topicModel.groupTopics(wisdomRecords);
const wisdomTopicById=new Map(allWisdomTopics.map(t=>[t.id,t]));
const topicDrafts=new Map();
let wisdomFoundation='all',wisdomSelected='',wisdomPromptFromLink='';
const wisdomTraditions=[{id:'all',name:'All traditions'},...scripture.traditions,{id:'sankhya',name:'Sāṃkhya'},{id:'contemporary',name:'Contemporary perspectives'},{id:'archetypes',name:'Archetypes'},{id:'gratitude',name:'Gratitude & prayer'}];
const wisdomFoundationSelect=$('wisdomFoundationSelect'),wisdomRecordSelect=$('wisdomRecordSelect');
for(const t of wisdomTraditions){const o=node('option','',t.name);o.value=t.id;wisdomFoundationSelect.append(o);}
function wisdomCanonical(){
 const area=$('wisdomDimension').value;const fragment='wisdom'+(wisdomFoundation==='all'?'':'-'+wisdomFoundation)+(wisdomSelected?'/'+encodeURIComponent(wisdomSelected):'')+(area?'?area='+encodeURIComponent(area):'');
 history.replaceState(null,'',location.pathname+location.search+'#'+fragment);
}
function wisdomResults(){
 return topicModel.filterTopics(wisdomRecords,{foundation:wisdomFoundation,area:$('wisdomDimension').value,search:$('wisdomSearch').value});
}
function addParagraphs(parent,heading,values,cls=''){
 if(!values.length)return;
 if(heading)parent.append(node('h4','',heading));
 values.forEach(v=>parent.append(node('p',cls,v)));
}
function topicSource(source){
 const panel=node('section','sy-topic-source');
 const ref=node('p','sy-topic-reference');
 if(source.sourceUrl&&/^https?:\/\//i.test(source.sourceUrl)){
  const link=node('a','',source.source);link.href=source.sourceUrl;link.target='_blank';link.rel='noopener noreferrer';ref.append(link);
 }else ref.textContent=source.source;
 panel.append(ref);
 addParagraphs(panel,'',source.meanings,'sy-topic-meaning');
 const hasContext=source.verses.length||source.transliterations.length||source.interpretations.length||source.affirmations.length||source.practices.length||source.deeperQuestions.length||source.practiceLinks.length||source.affirmationLinks.length;
 if(hasContext){
  const details=node('details','sy-topic-context');details.append(node('summary','',source.verses.length?'Original text & deeper context':'More context & practice'));
  for(const v of source.verses){const verse=node('p','sy-topic-verse',v);verse.lang='sa';details.append(verse);}
  addParagraphs(details,'',source.transliterations,'sy-topic-iast');
  addParagraphs(details,'In my life',source.interpretations);
  if(source.deeperQuestions.length){details.append(node('h4','','Further reflection'));const list=node('ul','');source.deeperQuestions.forEach(q=>list.append(node('li','',q)));details.append(list);}
  addParagraphs(details,'Affirm',source.affirmations);
  if(source.affirmations.length)details.append(node('p','sy-topic-note','Original practical affirmation · not a quotation'));
  addParagraphs(details,'Bring it into practice',source.practices);
  for(const p of source.practiceLinks){const link=node('a','sy-topic-link','Open guided practice: '+p.label);link.href=p.url;details.append(link);}
  for(const id of source.affirmationLinks){const link=node('a','sy-topic-link','Practice this affirmation');link.href='affirmations.html#gita-'+id;details.append(link);}
  panel.append(details);
 }
 return panel;
}
function topicReader(topic){
 const article=node('article','sy-topic-panel');
 const head=node('header','sy-topic-head');
 const title=node('h2','',topic.title);
 const groupLabel=node('p','sy-topic-dimension',topic.dimension);
 const heading=node('div','');heading.append(groupLabel,title);
 const initial=topicDrafts.get(topic.id)||{text:'',promptId:''};
 const validPrompt=topic.records.some(r=>r.id===initial.promptId);
 const state={text:initial.text,promptId:validPrompt?initial.promptId:''};
 topicDrafts.set(topic.id,state);
 const play=button('▶ Play '+topic.records.length+' '+(topic.records.length===1?'prompt':'prompts'),()=>playReflections(topic.records,'',true,topic.title));
 play.classList.add('sy-topic-play');play.setAttribute('aria-label','Play reflection prompts for '+topic.title);head.append(heading,play);article.append(head);
 const teaching=node('div','sy-topic-teaching');topic.sources.forEach(s=>teaching.append(topicSource(s)));article.append(teaching);
 const workspace=node('div','sy-topic-reflection');
 const prompts=node('section','sy-topic-questions');prompts.append(node('h3','','Reflection prompts'),node('p','sy-topic-note','Choose a question or simply write.'));
 const list=node('div','sy-topic-question-list');
 const writing=node('section','sy-topic-writing');const label=node('h3','','My reflection');
 const focus=node('p','sy-topic-selected-prompt');focus.hidden=true;
 const field=node('textarea','sy-topic-text');field.rows=7;field.maxLength=10000;field.placeholder='Write whatever comes to mind…';field.setAttribute('aria-label','My reflection on '+topic.title);field.value=state.text;
 field.addEventListener('input',()=>{state.text=field.value;});
 const status=node('p','dr-status sy-topic-status');status.setAttribute('role','status');
 const actions=node('div','sy-topic-actions');
 const journalLink=node('a','sy-topic-link','My Journal');journalLink.href='#journal';
 function updateSelection(){
  const selected=topic.records.find(r=>r.id===state.promptId);
  focus.hidden=!selected;focus.textContent=selected?.question||'';
  list.querySelectorAll('button[data-prompt-id]').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.promptId===state.promptId)));
 }
 for(const source of topic.sources){
  if(topic.sources.length>1)list.append(node('p','sy-topic-prompt-source',source.source));
  for(const r of source.records){
   const q=button(r.question,()=>{state.promptId=state.promptId===r.id?'':r.id;updateSelection();field.focus({preventScroll:true});if(innerWidth<761)field.scrollIntoView({block:'nearest',behavior:'auto'});});
   q.className='sy-topic-question';q.dataset.promptId=r.id;q.setAttribute('aria-pressed','false');list.append(q);
  }
 }
 const save=button('Save to Journal',()=>{
  if(!field.value.trim()){status.textContent='Write a reflection first.';field.focus();return;}
  try{
   const now=new Date().toISOString(),id=typeof crypto!=='undefined'&&crypto.randomUUID?crypto.randomUUID():Date.now().toString(36)+'-'+Math.random().toString(36).slice(2);
   const note=topicModel.createTopicNote(topic,state.promptId,field.value,id,now);
   write(all=>[...all,note]);field.value='';state.text='';status.textContent='Saved in My Journal on this device.';renderSavedCount();
  }catch(e){status.textContent='Could not save. Your writing is still here.';}
 },true);
 const release=button('Release without saving',()=>{
  if(!field.value){status.textContent='There is no writing to release.';return;}
  if(!confirm('Release this writing without saving it?'))return;
  field.value='';state.text='';status.textContent='Writing released without saving.';field.focus();
 });
 function renderSavedCount(){
  try{const ids=new Set((wisdomTopicById.get(topic.id)?.records||topic.records).map(r=>r.id));const count=read().filter(n=>n.kind!=='reflection-prompt'&&(n.wisdomTopicId===topic.id||n.affirmationId===topic.id||ids.has(n.affirmationId))).length;journalLink.textContent=count?'My Journal ('+count+' saved)':'My Journal';}catch(e){}
 }
 prompts.append(list);
 actions.append(save,release);writing.append(label,focus,field,actions,status,journalLink);renderSavedCount();updateSelection();
 workspace.append(prompts,writing);article.append(workspace);
 return article;
}
function renderWisdom(){
 const topics=wisdomResults(),rail=$('wisdomRail'),reader=$('wisdomReader');
 const promptTotal=topics.reduce((n,t)=>n+t.records.length,0);
 wisdomFoundationSelect.value=wisdomFoundation;wisdomRecordSelect.replaceChildren();
 $('wisdomCount').textContent=topics.length+' '+(topics.length===1?'topic':'topics')+' · '+promptTotal+' '+(promptTotal===1?'prompt':'prompts');
 $('wisdomReset').disabled=wisdomFoundation==='all'&&!$('wisdomDimension').value&&!$('wisdomSearch').value;
 rail.replaceChildren();reader.replaceChildren();
 if(!topics.length){wisdomRecordSelect.disabled=true;reader.append(node('div','sy-topic-empty','No matching topics. Try another area, tradition, or search.'));return;}
 let current=topicModel.findTopic(topics,wisdomSelected)||topics[0];wisdomSelected=current.id;
 if(wisdomPromptFromLink){
  const d=topicDrafts.get(current.id)||{text:'',promptId:''};
  if(current.records.some(r=>r.id===wisdomPromptFromLink)){d.promptId=wisdomPromptFromLink;topicDrafts.set(current.id,d);}
  wisdomPromptFromLink='';
 }
 wisdomRecordSelect.disabled=false;
 const choose=(t,mobile=false)=>{
  wisdomSelected=t.id;renderWisdom();wisdomCanonical();if(mobile)revealNourish('wisdomReader');
 };
 // Group the navigation under readable life-area headings. No repeated prompt cards.
 const dimensions=new Map();
 for(const t of topics){if(!dimensions.has(t.dimension))dimensions.set(t.dimension,[]);dimensions.get(t.dimension).push(t);}
 for(const [dimension,group] of dimensions){
  const section=node('section','sy-topic-rail-group'),h=node('h3','',dimension),selectGroup=node('optgroup','');selectGroup.label=dimension;section.append(h);
  for(const t of group){
   const b=button('',()=>choose(t));b.className='sy-topic-nav-button';b.dataset.topicId=t.id;b.setAttribute('aria-current',t.id===current.id?'true':'false');
   b.append(node('span','',t.title),node('small','',t.records.length+' '+(t.records.length===1?'prompt':'prompts')));section.append(b);
   const option=node('option','',t.title+' ('+t.records.length+')');option.value=t.id;selectGroup.append(option);
  }
  rail.append(section);wisdomRecordSelect.append(selectGroup);
 }
 wisdomRecordSelect.value=current.id;wisdomRecordSelect.onchange=()=>{const t=topics.find(x=>x.id===wisdomRecordSelect.value);if(t)choose(t,true);};
 reader.replaceChildren(topicReader(current));
 const active=rail.querySelector('[aria-current=true]');
 if(active&&rail.scrollHeight>rail.clientHeight){const offset=active.getBoundingClientRect().top-rail.getBoundingClientRect().top+rail.scrollTop;if(offset<rail.scrollTop||offset+active.offsetHeight>rail.scrollTop+rail.clientHeight)rail.scrollTop=Math.max(0,offset-40);}
}
function resetWisdomSelection(){wisdomSelected='';wisdomPromptFromLink='';renderWisdom();wisdomCanonical();}
for(const name of [...new Set(wisdomRecords.map(c=>c.dimension))]){const opt=node('option','',name);opt.value=name;$('wisdomDimension').append(opt);}
wisdomFoundationSelect.addEventListener('change',()=>{wisdomFoundation=wisdomFoundationSelect.value;resetWisdomSelection();});
$('wisdomDimension').addEventListener('change',resetWisdomSelection);
$('wisdomSearch').addEventListener('input',resetWisdomSelection);
$('wisdomReset').addEventListener('click',()=>{wisdomFoundation='all';$('wisdomDimension').value='';$('wisdomSearch').value='';resetWisdomSelection();});
function renderNourishPractices(){
 const host=$('nourishPractices');host.replaceChildren();
 const practice=nourishData.practices.find(p=>p[0]===nourishPractice);
 if(!practice){
  const grid=node('div','nourish-practice-grid');
  for(const p of nourishData.practices){const b=node('button','nourish-path');b.type='button';b.append(node('strong','nourish-path-title',p[1]),node('span','nourish-path-description',p[2]));b.addEventListener('click',()=>{nourishPractice=p[0];nourishStep=0;renderNourishPractices();nourishHash();revealNourish('nourishPractices');});grid.append(b);}host.append(grid);return;
 }
 const steps=practice[3],step=steps[nourishStep],panel=node('article','dr-card nourish-guided');
 panel.append(button('← All practices',()=>{nourishPractice='';nourishStep=0;renderNourishPractices();nourishHash();}),node('p','dr-card-tag',practice[1]),node('h2','',step[0]),node('p','dr-question',step[1]));
 const nav=node('div','nourish-reader-nav'),prev=button('← Previous',()=>{nourishStep--;renderNourishPractices();}),next=button(nourishStep===steps.length-1?'Finish':'Continue →',()=>{if(nourishStep===steps.length-1){nourishPractice='';nourishStep=0;nourishHash();}else nourishStep++;renderNourishPractices();},true);
 prev.disabled=nourishStep===0;nav.append(prev,node('span','','Step '+(nourishStep+1)+' of '+steps.length),next);panel.append(nav,node('p','nourish-note','Move at your own pace. Stop whenever you wish.'));host.append(panel);
}
$('nourishBack').addEventListener('click',()=>{setNourishPath('');revealNourish('nourishHome');});
for(const path of nourishPaths){const option=node('option','',path.name);option.value=path.id;$('nourishDimension').append(option);}
$('nourishDimension').addEventListener('change',()=>setNourishPath($('nourishDimension').value));

const partsItem={id:'joywithin-inner-parts-v1',title:'Listening to a part of me',question:'What part of me is showing up today?',category:'Inner parts reflection'};
function renderParts(){
 const panel=card(partsItem,true);panel.classList.add('jw-parts-card');
 const questions=node('section','jw-parts-questions');
 questions.append(node('h3','','Explore what feels relevant'));
 const prompts=node('ul','');
 ['What am I noticing about this part — a feeling, thought, or urge?',
 'What might this part be trying to do for me, if anything?',
 'What seems important to this part right now?',
 'How might I respond with kindness, or simply give myself space?'].forEach(q=>prompts.append(node('li','',q)));
 questions.append(prompts,node('p','','There is no need to answer every question. Write whatever feels useful.'));
 panel.querySelector('.dr-intention').replaceWith(questions);
 $('jwPartsReader').replaceChildren(panel);
}
let journalEditing=null,journalPrompt=null;
const journalTitle=$('jwJournalTitle'),journalText=$('jwJournalText'),journalSave=$('jwJournalSave'),journalCancel=$('jwJournalCancel'),journalStatus=$('jwJournalStatus');
function journalContext(){
 const map=new Map();
 for(const item of [...allExploreItems(),...customItems(),...nourishCards,...wisdomRecords,...allWisdomTopics,partsItem])map.set(item.id,item);
 try{const log=JSON.parse(localStorage.getItem('innerDivinePracticeLogV1')||'[]');if(Array.isArray(log))for(const record of log){if(record.affirmationId&&record.title&&!map.has(record.affirmationId))map.set(record.affirmationId,{title:record.title,category:'Affirmation reflection'});}}catch(e){}
 return map;
}
function renderJournalPromptChoice(){
 const selected=$('syJournalSelected'),chooser=$('syJournalPrompts');
 selected.hidden=!journalPrompt||!!journalEditing;chooser.hidden=!!journalEditing;$('syJournalShowPrompts').hidden=!!journalEditing;
 if(journalPrompt){$('syJournalPromptText').textContent=journalPrompt.question;$('syJournalPromptSource').textContent=journalPrompt.source||journalPrompt.category||'Journal prompt';}
 for(const button of $('syJournalPromptList').querySelectorAll('button'))button.setAttribute('aria-pressed',String(button.dataset.promptId===journalPrompt?.id));
}
function selectJournalPrompt(prompt){
 journalPrompt=prompt;renderJournalPromptChoice();
 if(prompt)$('syJournalPrompts').open=false;
}
function renderJournalPromptList(){
 const list=$('syJournalPromptList');
 if(list.children.length)return;
 for(const prompt of dailyItems){
  const b=button(prompt.question,()=>{selectJournalPrompt({...prompt,category:'Daily journal prompt'});if(location.hash.startsWith('#journal/'))history.replaceState(null,'',location.pathname+location.search+'#journal');journalText.focus();});
  b.className='sy-journal-prompt';b.dataset.promptId=prompt.id;list.append(b);
 }
}
$('syJournalShowPrompts').addEventListener('click',()=>{const chooser=$('syJournalPrompts');chooser.open=true;chooser.scrollIntoView({block:'start',behavior:'auto'});chooser.querySelector('summary').focus({preventScroll:true});});
$('syJournalClearPrompt').addEventListener('click',()=>{selectJournalPrompt(null);$('syJournalPrompts').open=true;if(location.hash.startsWith('#journal/'))history.replaceState(null,'',location.pathname+location.search+'#journal');});
function resetJournalEditor(){
 journalEditing=null;journalTitle.value='';journalText.value='';journalSave.textContent='Save to My Journal';journalCancel.hidden=true;$('jwJournalEditorTitle').textContent='Write what is on your mind';selectJournalPrompt(null);$('syJournalPrompts').open=true;
}
function renderJournal(){
 renderJournalPromptList();renderJournalPromptChoice();const host=$('drSavedEntries');host.replaceChildren();
 try{
  const context=journalContext(),list=read().filter(n=>n&&n.kind!=='reflection-prompt'&&typeof n.text==='string'&&n.text.trim()).sort((a,b)=>String(b.updatedAt||b.createdAt||'').localeCompare(String(a.updatedAt||a.createdAt||'')));
  $('jwJournalCount').textContent=list.length===0?'Your saved reflections will appear here.':list.length+' saved '+(list.length===1?'reflection':'reflections');
  for(const note of list){
   const item=context.get(note.affirmationId),title=note.title||item?.title||(note.affirmationId==='joywithin-journal'?'Personal reflection':'Affirmation reflection'),category=note.source||item?.category||(item?.dimension?'Wisdom reflection':note.affirmationId==='joywithin-journal'?'My Journal':'Reflection');
   const el=entry(note,item,renderJournal,n=>{
    journalEditing=n.id;renderJournalPromptChoice();journalTitle.value=n.title||item?.title||'';journalText.value=n.text;journalSave.textContent='Save changes';journalCancel.hidden=false;$('jwJournalEditorTitle').textContent='Edit reflection';journalStatus.textContent='';journalText.focus();$('jwJournalText').scrollIntoView({block:'center',behavior:'smooth'});
   });
   el.prepend(node('h4','jw-entry-title',title),node('p','jw-entry-source',category));
   const prompt=note.question||item?.question;if(prompt)el.querySelector('time').after(node('p','jw-entry-prompt',prompt));
   if(item&&wisdomTopicById.has(item.id)){const t=wisdomTopicById.get(item.id),link=node('a','gita-reflection-link','Revisit wisdom topic');link.href='#wisdom/'+encodeURIComponent(t.id)+'?area='+encodeURIComponent(t.dimension);el.append(link);}
   else if(item&&nourishCards.includes(item)){const d=nourishData.dimensions.find(d=>d.cards.includes(item));const link=node('a','gita-reflection-link','Revisit wisdom');link.href='#nourish-'+d.id+'/'+item.topic+'/'+item.id;el.append(link);}
   else if(item&&wisdomById.has(item.id)){const source=wisdomById.get(item.id),link=node('a','gita-reflection-link','Revisit teaching');link.href='#wisdom-'+source.foundation+'/'+encodeURIComponent(source.id);el.append(link);}
   host.append(el);
  }
 }catch(e){$('jwJournalCount').textContent='Could not read saved reflections. Your existing data was not changed.';}
}
journalSave.addEventListener('click',()=>{
 const value=journalText.value.trim();if(!value){journalStatus.textContent='Write a reflection first.';journalText.focus();return;}
 const title=journalTitle.value.trim(),now=new Date().toISOString();
 try{
  if(journalEditing&&!read().some(x=>x.id===journalEditing))throw Error('This reflection no longer exists');
  const id=typeof crypto!=='undefined'&&crypto.randomUUID?crypto.randomUUID():Date.now().toString(36)+'-'+Math.random().toString(36).slice(2);
  write(all=>journalEditing?all.map(x=>x.id===journalEditing?{...x,title:title||x.title||'Personal reflection',text:value,updatedAt:now}:x):[...all,{id,affirmationId:journalPrompt?.id||'joywithin-journal',title:title||journalPrompt?.title||'Personal reflection',source:journalPrompt?(journalPrompt.source||journalPrompt.category||'Guided reflection'):'My Journal',...(journalPrompt?{question:journalPrompt.question}:{}),text:value,createdAt:now,updatedAt:now}]);
  resetJournalEditor();if(location.hash.startsWith('#journal/'))history.replaceState(null,'',location.pathname+location.search+'#journal');journalStatus.textContent='Saved in My Journal on this device.';renderJournal();
 }catch(e){journalStatus.textContent='Could not save. Your writing is still here. Please check browser storage.';}
});
journalCancel.addEventListener('click',()=>{resetJournalEditor();journalStatus.textContent='Edit canceled.';});
$('jwJournalRelease').addEventListener('click',()=>{
 if(!journalText.value&&!journalTitle.value){journalStatus.textContent='There is no writing to release.';return;}
 if(!confirm(journalEditing?'Clear these unsaved edits? Your original journal entry will be kept.':'Release this writing without saving it?'))return;
 resetJournalEditor();if(location.hash.startsWith('#journal/'))history.replaceState(null,'',location.pathname+location.search+'#journal');journalStatus.textContent='Writing released without saving.';journalText.focus();
});
function renderStart(){const item={...dailyItems[todayIndex()],category:'Daily reflection'};$('drTodayReader').replaceChildren(promptReader(item));}
$('drRelease').addEventListener('click',()=>{
 const field=$('drFreeWriting');
 if(!field.value || !confirm('Release this writing without saving it?'))return;
 field.value='';
 $('drReleaseStatus').textContent='Your writing has been cleared.';
 field.focus();
});
$('drFreeWriting').addEventListener('input',()=>{$('drReleaseStatus').textContent='';});
const areas={start:'Reconnect',understand:'Understand',nourishing:'Nourish',express:'Express'};
function activeArea(){
 if(mode==='journal'||mode==='wisdom')return '';
 if(mode==='nourish')return nourishPath==='awareness'?'start':'nourishing';
 if(mode==='explore'&&(location.hash==='#gita'||location.hash.startsWith('#gita-')))return 'nourishing';
 if(mode==='write'||mode==='express'||(mode==='emotions'&&location.hash==='#release'))return 'express';
 if(['understand','explore','journey','parts','emotions'].includes(mode))return 'understand';
 return mode==='nourishing'?'nourishing':'start';
}
function syncAreaNavigation(){
 const area=activeArea(),groupView=Object.keys(areas).includes(mode),toolView=!groupView&&mode!=='journal'&&mode!=='wisdom';
 const practiceArea=area==='start'||area==='express';
 $('jwToolBack').hidden=!toolView;$('jwContinue').hidden=!toolView;
 if(toolView){const link=$('jwToolBackLink'),next=$('jwContinueBack');link.href=practiceArea?'practice.html':'explore.html';link.textContent=practiceArea?'← All practices':'← Explore within';next.href=link.href;next.textContent=practiceArea?'← Another practice':'← Explore another topic';}
 const selected=mode==='journal'?'journal':mode==='wisdom'?'wisdom':practiceArea?'reconnect':'explore';
 document.querySelectorAll('[data-jw-explore],[data-jw-journal],[data-jw-reconnect],[data-jw-wisdom]').forEach(link=>{const active=link.hasAttribute('data-jw-'+selected);link.classList.toggle('active',active);if(active)link.setAttribute('aria-current','page');else link.removeAttribute('aria-current');});
}
function render(){
 const sections={start:'drStart',understand:'drUnderstand',nourishing:'drNourishing',express:'drExpress',parts:'drParts',journal:'drJournal',explore:'drExplore',journey:'drJourney',write:'drWrite',emotions:'drEmotions',nourish:'drNourish',wisdom:'drWisdom'};
 for(const [name,id] of Object.entries(sections))$(id).hidden=mode!==name;
 document.body.dataset.reflectionMode=mode;
 document.querySelector('.jw-need-tabs').hidden=true;
 syncAreaNavigation();
 if(mode==='wisdom'){renderWisdom();return;}
 if(mode==='start'){renderStart();return;}if(mode==='journal'){renderJournal();return;}if(mode==='parts'){renderParts();return;}
 if(['understand','nourishing','express','emotions','write'].includes(mode))return;
 if(mode==='nourish'){renderNourish();return;}
 if(mode==='journey'){renderJourney();return;}
 renderExplore();
}
document.querySelectorAll('[data-view]').forEach(b=>b.addEventListener('click',()=>{view=b.dataset.view;render();}));window.addEventListener('storage',e=>{if(e.key===key)render();});
function openReflectionHash(){
 const fragment=location.hash.slice(1);
 if(fragment==='wisdom'||fragment.startsWith('wisdom-')||fragment.startsWith('wisdom/')||fragment.startsWith('wisdom?')){
  const [path,query='']=fragment.split('?');const [prefix,id]=path.split('/');const requested=prefix.slice(7);wisdomFoundation=wisdomTraditions.some(t=>t.id===requested)?requested:'all';
  try{wisdomSelected=id?decodeURIComponent(id):'';}catch(e){wisdomSelected='';}
  wisdomPromptFromLink=wisdomById.has(wisdomSelected)?wisdomSelected:'';
  $('wisdomDimension').value=new URLSearchParams(query).get('area')||'';$('wisdomSearch').value='';mode='wisdom';render();return true;
 }
 if(fragment.startsWith('journal/')){
  let id='';try{id=decodeURIComponent(fragment.slice(8));}catch(e){}
  const prompt=wisdomById.get(id)||allExploreItems().find(x=>x.id===id);
  if(!journalEditing&&prompt)selectJournalPrompt(prompt);
  mode='journal';render();return true;
 }
 if(fragment==='nourish'||fragment.startsWith('nourish-')){
  mode='nourish';const [path,topic,id]=fragment.slice(8).split('/');nourishPath='';render();setNourishPath(path||'',topic||'',id||'');return true;
 }
 if(['start','understand','nourishing','express','parts','journal','journey','explore','emotions','release','write'].includes(fragment)){
  mode=fragment==='release'?'emotions':fragment;
  if(fragment==='explore'&&promptCategory==='Bhagavad Gītā'){promptCategory='All Reflections';promptIndex=0;}
  render();
  return true;
 }
 if(gitaRows.length&&(fragment==='gita'||fragment.startsWith('gita-'))){
  mode='explore';promptCategory='Bhagavad Gītā';
  const target=gitaRows.findIndex(row=>row.id===fragment.slice(5));promptIndex=target<0?0:target;view='panel';
  render();
  return true;
 }
 return false;
}
const siteNav=document.querySelector('.site-nav');
const syncReflectionHeader=()=>{if(siteNav)document.documentElement.style.setProperty('--id-global-nav-height',Math.ceil(siteNav.getBoundingClientRect().height)+'px');};
syncReflectionHeader();window.addEventListener('resize',syncReflectionHeader,{passive:true});if(siteNav&&typeof ResizeObserver!=='undefined')new ResizeObserver(syncReflectionHeader).observe(siteNav);
window.addEventListener('hashchange',()=>{if(openReflectionHash())requestAnimationFrame(()=>$('dailyReflections').scrollIntoView({block:'start',behavior:'auto'}));});
if(!openReflectionHash())render();
})();