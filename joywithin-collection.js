/* Enhance the static Gītā collection. No tracking or external service. */
(() => {
  'use strict';
  const cards = [...document.querySelectorAll('#jw-collection .jw-card')];
  const search = document.getElementById('jw-search');
  const theme = document.getElementById('jw-theme');
  const count = document.getElementById('jw-count');
  const empty = document.getElementById('jw-empty');
  const normal = x => x.normalize('NFD').replace(/\p{Diacritic}/gu,'').toLowerCase();
  function filter() {
    const terms = normal(search.value.trim()).split(/\s+/).filter(Boolean);
    let visible = 0;
    cards.forEach(card => {
      card.hidden = (!!theme.value && theme.value !== card.dataset.theme) ||
        !terms.every(term => normal(card.dataset.search + ' ' + card.dataset.theme).includes(term));
      if (!card.hidden) visible++;
    });
    count.textContent = visible + (visible === 1 ? ' theme' : ' themes');
    empty.hidden = visible !== 0;
  }
  search.addEventListener('input', filter); theme.addEventListener('change', filter);
  function jump() {
    const id = location.hash.slice(1);
    const card = cards.find(card => card.id === id);
    if (!card) return;
    if (card.hidden) { search.value = ''; theme.value = ''; filter(); }
    if (card.querySelector('.jw-writing')) card.querySelector('.jw-writing').open = true;
    card.scrollIntoView({block:'start'});
  }
  const key = 'innerDivineNotesV1';
  function read() {
    const data = JSON.parse(localStorage.getItem(key) || '[]');
    if (!Array.isArray(data)) throw Error('Invalid notes');
    return data;
  }
  function save(data) { localStorage.setItem(key, JSON.stringify(data)); }
  function element(tag,text) { const e=document.createElement(tag); if(text!==undefined)e.textContent=text;return e; }
  document.querySelectorAll('.jw-writing').forEach(section => {
    const field=section.querySelector('textarea'), status=section.querySelector('.jw-status');
    const host=section.querySelector('.jw-saved'), saveButton=section.querySelector('[data-save]');
    const noteId=section.dataset.noteId, card=section.closest('.jw-card'); let editing=null;
    const clear = () => { editing=null; field.value=''; saveButton.textContent='Save reflection'; };
    function render() {
      host.replaceChildren();
      try {
        const entries=read().filter(n=>n.affirmationId===noteId && n.kind!=='reflection-prompt');
        entries.slice().reverse().forEach(n=>{
          const a=element('article'), time=element('time',new Date(n.updatedAt||n.createdAt).toLocaleString());
          const row=element('div'); row.className='jw-actions';
          const edit=element('button','Edit'), remove=element('button','Delete');edit.type=remove.type='button';
          edit.onclick=()=>{if(field.value.trim()&&!confirm('Replace your unsaved writing with this entry?'))return; editing=n.id; field.value=n.text; saveButton.textContent='Save changes';field.focus();};
          remove.onclick=()=>{if(!confirm('Delete this saved reflection?'))return;try{save(read().filter(x=>x.id!==n.id));if(editing===n.id)clear();render();status.textContent='Reflection deleted.';}catch(e){status.textContent='Unable to delete. Your saved data was not changed.';}};
          row.append(edit,remove);a.append(time,element('p',n.text),row);host.append(a);
        });
      } catch(e) {status.textContent='Unable to read saved reflections in this browser.';}
    }
    saveButton.onclick=()=>{
      const value=field.value.trim();if(!value){status.textContent='Write something first.';return;}
      try {
        const all=read(),now=new Date().toISOString();
        if(editing){const item=all.find(n=>n.id===editing);if(!item)throw Error('Entry missing');item.text=value;item.updatedAt=now;}
        else all.push({id:globalThis.crypto?.randomUUID?.()||Date.now()+'-'+Math.random(),affirmationId:noteId,title:card.querySelector('h2').textContent,question:card.querySelector('.jw-question').textContent,text:value,createdAt:now,updatedAt:now});
        save(all);clear();render();status.textContent='Saved on this device.';
      }catch(e){status.textContent='Could not save. Your writing is still here.';}
    };
    section.querySelector('[data-clear]').onclick=()=>{if(field.value&&!confirm('Clear your unsaved writing?'))return;clear();status.textContent='Writing cleared.';};
    section.addEventListener('toggle',()=>{if(section.open)render();});
    window.addEventListener('storage',e=>{if(e.key===key&&section.open)render();});
    render();
  });
  window.addEventListener('hashchange',jump);
  if(location.hash) requestAnimationFrame(jump);
})();
