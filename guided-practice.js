(() => {
'use strict';
const notesKey='innerDivineNotesV1';
const panels=[...document.querySelectorAll('[data-guide]')];
const links=[...document.querySelectorAll('.sy-topic-nav a')];
function locate(){
  const id=location.hash.slice(1);
  return panels.find(p=>p.id===id)||panels[0];
}
function show(focus=false){
  const panel=locate();
  for(const p of panels)p.hidden=p!==panel;
  for(const a of links){
    if(a.hash==='#'+panel.id)a.setAttribute('aria-current','true');
    else a.removeAttribute('aria-current');
  }
  if(focus){panel.querySelector('h2').focus({preventScroll:true});panel.scrollIntoView({block:'start'});}
}
function readNotes(){
  const raw=localStorage.getItem(notesKey);
  const records=raw===null?[]:JSON.parse(raw);
  if(!Array.isArray(records))throw new Error('Invalid existing notes');
  return records;
}
for(const panel of panels){
  const field=panel.querySelector('textarea');
  const status=panel.querySelector('[role=status]');
  field.addEventListener('input',()=>{status.textContent='';});
  panel.querySelector('[data-save]').addEventListener('click',()=>{
    const writing=field.value.trim();
    if(!writing){status.textContent='Write a reflection first.';field.focus();return;}
    try{
      const notes=readNotes(),now=new Date().toISOString();
      const id=typeof crypto!=='undefined'&&crypto.randomUUID?crypto.randomUUID():Date.now().toString(36)+'-'+Math.random().toString(36).slice(2);
      notes.push({id,affirmationId:'samyama-guided-'+panel.id,title:panel.dataset.title,question:panel.dataset.question,source:'Guided practice',text:writing,createdAt:now,updatedAt:now});
      localStorage.setItem(notesKey,JSON.stringify(notes));
      field.value='';status.textContent='Saved in My Journal on this device.';
    }catch(e){status.textContent='Could not save. Your writing is still here; check your browser storage.';}
  });
  panel.querySelector('[data-release]').addEventListener('click',()=>{
    if(!field.value){status.textContent='There is no writing to release.';return;}
    if(!window.confirm('Clear this writing without saving it?'))return;
    field.value='';status.textContent='Your writing has been released, without saving.';field.focus();
  });
}
window.addEventListener('hashchange',()=>show(true));
show(false);
})();
