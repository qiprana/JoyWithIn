/* Samyama — reusable, silent card practice player.
   This module does not save notes, mark completion or access network/storage. */
(function(root){
 'use strict';
 function createDeck(records,startIndex=0){
  const items=(Array.isArray(records)?records:[]).filter(x=>x&&typeof x.text==='string'&&x.text.trim()).map(x=>({
   id:String(x.id||''),title:String(x.title||'Practice'),text:x.text.trim(),source:String(x.source||'')
  }));
  let index=items.length?Math.max(0,Math.min(items.length-1,Number.isInteger(startIndex)?startIndex:0)):0;
  return {
   get items(){return items.slice()},get index(){return index},get length(){return items.length},
   get current(){return items[index]||null},get atStart(){return index===0},get atEnd(){return index>=items.length-1},
   move(delta){if(!items.length)return false;const n=index+delta;if(n<0||n>=items.length)return false;index=n;return true;},
   reset(){index=0;}
  };
 }
 if(typeof module==='object'&&module.exports)module.exports={createDeck};
 if(!root||!root.document)return;
 const doc=root.document;
 let dialog,els,deck,opener,addCard,pendingAdd,seconds=30,remaining=30000,playing=false,finished=false,deadline=0,raf=0;
 const stopTick=()=>{if(raf)root.cancelAnimationFrame(raf);raf=0;};
 function setProgress(){
  els.progress.max=seconds?seconds*1000:1;els.progress.value=seconds?Math.max(0,Math.min(seconds*1000,remaining)):0;
  els.progress.hidden=!seconds;
  const label=seconds?Math.ceil(remaining/1000)+'s remaining':'Manual advance';if(els.time.textContent!==label)els.time.textContent=label;
 }
 function renderCard(){
  const item=deck.current;if(!item)return;
  els.ornament.hidden=!doc.body.classList.contains('mj-app');
  els.count.textContent='Card '+(deck.index+1)+' of '+deck.length;
  els.title.textContent=item.title;
  els.words.textContent=item.text;
  els.words.classList.toggle('sy-player-long',item.text.length>320);
  els.source.textContent=item.source;els.source.hidden=!item.source;
  els.previous.disabled=deck.atStart;els.next.disabled=deck.atEnd;
  els.stage.scrollTop=0;setProgress();renderControls();
 }
 function renderControls(){
  els.toggle.textContent=playing?'Pause':finished?'Restart':'Begin practice';
  if(!playing&&!finished&&remaining<seconds*1000)els.toggle.textContent='Resume';
  els.toggle.disabled=!seconds;
  els.status.textContent=finished?'Practice complete':playing?'Practicing':seconds?'Ready when you are':'Use Previous or Next';
 }
 function pause(){
  if(!playing)return;
  remaining=Math.max(0,deadline-root.performance.now());playing=false;stopTick();setProgress();renderControls();
 }
 function begin(){
  if(!seconds)return;
  if(finished){deck.reset();remaining=seconds*1000;finished=false;renderCard();}
  if(remaining<=0)remaining=seconds*1000;
  playing=true;deadline=root.performance.now()+remaining;renderControls();stopTick();raf=root.requestAnimationFrame(tick);
 }
 function tick(now){
  if(!playing||!dialog.open)return;
  remaining=Math.max(0,deadline-now);setProgress();
  if(remaining<=0){
   if(deck.move(1)){remaining=seconds*1000;deadline=now+remaining;renderCard();}
   else{playing=false;finished=true;stopTick();renderControls();return;}
  }
  raf=root.requestAnimationFrame(tick);
 }
 function step(delta){
  if(!deck.move(delta))return;
  finished=false;remaining=seconds*1000;if(playing)deadline=root.performance.now()+remaining;renderCard();
 }
 function changeDuration(){
  const wasPlaying=playing;stopTick();playing=false;seconds=Number(els.duration.value);
  remaining=seconds*1000;finished=false;setProgress();renderControls();if(wasPlaying&&seconds)begin();
 }
 function setExpanded(expanded){
  dialog.classList.toggle('sy-player-expanded',expanded);
  els.expand.textContent=expanded?'Exit expanded view':'Expand';
  els.expand.setAttribute('aria-pressed',String(expanded));
 }
 function close(){
  if(dialog?.open)dialog.close();
 }
 function teardown(){
  stopTick();playing=false;finished=false;setExpanded(false);
  if(opener?.isConnected)opener.focus({preventScroll:true});
  opener=null;
  const callback=pendingAdd;pendingAdd=null;addCard=null;if(callback)callback();
 }
 function build(){
  dialog=doc.createElement('dialog');dialog.className='sy-practice-player';
  dialog.setAttribute('aria-labelledby','syPlayerHeading');
  dialog.innerHTML=`
   <div class="sy-player-shell">
    <header class="sy-player-header">
     <div><h2 id="syPlayerHeading">Practice player</h2><p class="sy-player-collection" id="syPlayerCollection"></p></div>
     <div class="sy-player-top-actions"><button type="button" id="syPlayerExpand" aria-pressed="false">Expand</button><button type="button" id="syPlayerClose" aria-label="Close practice player">Close ×</button></div>
    </header>
    <div class="sy-player-stage" id="syPlayerStage">
     <div class="sy-player-stage-top"><p id="syPlayerCount"></p></div>
     <div class="sy-player-reading" aria-live="polite" aria-atomic="true">
      <span class="sy-player-ornament" id="syPlayerOrnament" aria-hidden="true" hidden>ॐ</span><h3 id="syPlayerTitle"></h3><p id="syPlayerWords"></p><p id="syPlayerSource"></p>
     </div>
    </div>
    <div class="sy-player-progress"><progress id="syPlayerProgress" aria-label="Reading time remaining"></progress><span id="syPlayerTime"></span></div>
    <div class="sy-player-controls">
     <div class="sy-player-transport"><button type="button" id="syPlayerPrev">← Previous</button><button type="button" id="syPlayerToggle" class="sy-player-primary">Begin practice</button><button type="button" id="syPlayerNext">Next →</button></div>
     <label class="sy-player-speed" for="syPlayerDuration">Time per card <select id="syPlayerDuration"><option value="0">Manual</option><option value="15">15 seconds</option><option value="30" selected>30 seconds</option><option value="45">45 seconds</option><option value="60">1 minute</option><option value="90">90 seconds</option></select></label>
    </div>
    <button id="syPlayerAdd" class="sy-player-add" type="button" hidden>+ Add this card to My Journey</button><p class="sy-player-status" id="syPlayerStatus" role="status"></p>
   </div>`;
  doc.body.append(dialog);
  const $=id=>doc.getElementById(id);
  els={heading:$('syPlayerHeading'),collection:$('syPlayerCollection'),count:$('syPlayerCount'),title:$('syPlayerTitle'),ornament:$('syPlayerOrnament'),words:$('syPlayerWords'),source:$('syPlayerSource'),stage:$('syPlayerStage'),progress:$('syPlayerProgress'),time:$('syPlayerTime'),previous:$('syPlayerPrev'),next:$('syPlayerNext'),toggle:$('syPlayerToggle'),duration:$('syPlayerDuration'),status:$('syPlayerStatus'),expand:$('syPlayerExpand'),close:$('syPlayerClose'),add:$('syPlayerAdd')};
  els.previous.addEventListener('click',()=>step(-1));els.next.addEventListener('click',()=>step(1));
  els.toggle.addEventListener('click',()=>playing?pause():begin());
  els.duration.addEventListener('change',changeDuration);
  els.expand.addEventListener('click',()=>setExpanded(!dialog.classList.contains('sy-player-expanded')));
  els.add.addEventListener('click',()=>{if(addCard&&deck.current){const callback=addCard,id=deck.current.id;pendingAdd=()=>callback(id);pause();close();}});
  els.close.addEventListener('click',close);dialog.addEventListener('close',teardown);
  dialog.addEventListener('cancel',()=>pause());
  dialog.addEventListener('keydown',event=>{
   if(event.target===els.duration||event.altKey||event.ctrlKey||event.metaKey)return;
   if(event.key==='ArrowLeft'){event.preventDefault();step(-1);}
   if(event.key==='ArrowRight'){event.preventDefault();step(1);}
  });
  doc.addEventListener('visibilitychange',()=>{if(doc.hidden)pause();});
 }
 function open({items=[],startId='',title='Practice',autoplay=false,onAddCard=null}={}){
  const valid=items.filter(x=>x&&typeof x.text==='string'&&x.text.trim());
  if(!valid.length)return false;
  const index=Math.max(0,valid.findIndex(x=>String(x.id)===String(startId)));
  if(!dialog)build();
  if(dialog.open){stopTick();playing=false;}else opener=doc.activeElement;
  addCard=typeof onAddCard==='function'?onAddCard:null;els.add.hidden=!addCard;pendingAdd=null;
  deck=createDeck(valid,index);finished=false;playing=false;
  seconds=Number(els.duration.value);remaining=seconds*1000;
  els.collection.textContent=title;
  if(!dialog.open){dialog.showModal();setExpanded(false);}
  renderCard();const target=!els.toggle.disabled?els.toggle:!els.next.disabled?els.next:els.close;target.focus({preventScroll:true});
  if(autoplay&&seconds)begin();return true;
 }
 root.SamyamaPlayer={open,close,createDeck};
})(typeof window!=='undefined'?window:null);
