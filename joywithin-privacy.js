/* Compatible with the former practice backup; no retired schedule is activated. */
(() => {
'use strict';
const $=id=>document.getElementById(id);
const keys={favorites:'innerDivineFavoritesV1',notes:'innerDivineNotesV1',practiceLog:'innerDivinePracticeLogV1',journey:'innerDivine21DayJourneyV3',personalizedAffirmations:'innerdivine.personalizedAffirmations.v1',legacyJourney:'innerDivine30DayJourneyV2',journeyHistory:'innerDivineJourneyHistoryV1'};
const get=(name,fallback)=>JSON.parse(localStorage.getItem(keys[name])||'null')??fallback;
function download(data) {
 const url=URL.createObjectURL(new Blob([JSON.stringify(data,null,2)],{type:'application/json'})); const a=document.createElement('a');
 a.href=url;a.download='joywithin-backup-'+new Date().toISOString().slice(0,10)+'.json';document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),1000);
}
$('practiceExport').onclick=()=>{try{const data={format:'innerdivine-practice-backup',version:1,exportedAt:new Date().toISOString()};for(const name of Object.keys(keys))data[name]=get(name,null);download(data);$('practiceBackupStatus').textContent='Backup prepared.';}catch(e){$('practiceBackupStatus').textContent='Could not read your browser data. Existing entries have not been changed.';}};
$('reflectionPdfExport').onclick=async()=>{try{const rows=get('notes',[]).filter(n=>n&&typeof n.text==='string'&&n.text.trim()&&n.kind!=='reflection-prompt').map(n=>({title:n.title||'Reflection',text:n.text}));if(!rows.length){$('practiceBackupStatus').textContent='No saved writing to export.';return;}await window.InnerDivinePdfBackup.download(rows,{title:'My saved writing',filename:'joywithin-reflections.pdf'});$('practiceBackupStatus').textContent='PDF prepared.';}catch(e){$('practiceBackupStatus').textContent='Could not prepare your PDF.';}};
$('practiceRestore').onchange=async e=>{
 const file=e.target.files?.[0];e.target.value='';if(!file)return;
 const status=$('restoreStatus');
 try {
  if(file.size>8*1024*1024)throw Error('That backup exceeds 8 MB.');
  const data=JSON.parse(await file.text());
  if(data.format!=='innerdivine-practice-backup'||data.version!==1)throw Error('Choose a valid practice backup.');
  const updates={};
  for(const name of ['notes','personalizedAffirmations','practiceLog']){
   if(data[name]==null)continue;
   if(!Array.isArray(data[name]))throw Error('Invalid backup entries.');
   const current=get(name,[]);if(!Array.isArray(current))throw Error('Existing browser data could not be read.');
   const map=new Map(current.map(n=>[n.id,n]));
   data[name].forEach(n=>{if(n&&typeof n.id==='string'&&(name==='practiceLog'||typeof n.text==='string')&&!map.has(n.id))map.set(n.id,n);});
   updates[name]=[...map.values()];
  }
  if(data.favorites&&Array.isArray(data.favorites.lists)&&data.favorites.items&&typeof data.favorites.items==='object'){
   const current=get('favorites',{lists:[],items:{}});const lists=new Map(current.lists.map(l=>[l.id,l]));
   data.favorites.lists.forEach(l=>{if(l&&typeof l.id==='string'&&typeof l.name==='string'&&!lists.has(l.id))lists.set(l.id,l);});
   const items=Object.assign(Object.create(null),current.items);
   for(const [id,vals] of Object.entries(data.favorites.items))if(Array.isArray(vals))items[id]=[...new Set([...(Array.isArray(items[id])?items[id]:[]),...vals.filter(v=>lists.has(v))])];
   updates.favorites={...current,lists:[...lists.values()],items};
  }
  for(const name of ['journey','legacyJourney','journeyHistory'])if(data[name]!=null&&get(name,null)==null)updates[name]=data[name];
  if(!confirm('Merge this backup with your saved writing on this device? Existing entries will be kept.'))return;
  for(const [name,value] of Object.entries(updates))localStorage.setItem(keys[name],JSON.stringify(value));
  status.textContent='Backup merged. Open your journal or personal affirmations to see saved entries.';
 }catch(err){status.textContent='Could not finish restoring: '+err.message+' Keep your backup.';}
};
})();
