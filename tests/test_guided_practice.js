const assert=require('node:assert/strict'),vm=require('node:vm'),fs=require('node:fs');
function element(){return {value:'',textContent:'',hidden:false,events:{},addEventListener(n,f){this.events[n]=f},focus(){},scrollIntoView(){}}}
function panel(id){const el=element(),field=element(),status=element(),save=element(),release=element(),heading=element();return Object.assign(el,{id,dataset:{title:id,question:'Question'},field,status,save,release,querySelector(s){return ({textarea:field,'[role=status]':status,'[data-save]':save,'[data-release]':release,h2:heading})[s]}})}
const p=panel('rain'),q=panel('nature');
let stored=JSON.stringify([{id:'old',text:'Previous journal entry'}]),allow=true,fail=false;
const context={document:{querySelectorAll:s=>s==='[data-guide]'?[p,q]:[]},location:{hash:'#rain'},window:{addEventListener(){},confirm:()=>allow},localStorage:{getItem:()=>stored,setItem:(k,v)=>{assert.equal(k,'innerDivineNotesV1');if(fail)throw Error('Storage unavailable');stored=v}},crypto:{randomUUID:()=> 'new'},Date,Math,JSON};
vm.runInNewContext(fs.readFileSync(require('node:path').join(__dirname,'../guided-practice.js'),'utf8'),context);
assert.equal(q.hidden,true);assert.equal(p.hidden,false);
p.field.value='A new reflection';p.save.events.click();
let notes=JSON.parse(stored);
assert.equal(notes.length,2);assert.equal(notes[0].text,'Previous journal entry');assert.equal(notes[1].text,'A new reflection');assert.equal(notes[1].source,'Guided practice');
assert.equal(p.field.value,'');
const backup=stored;p.field.value='Release me';allow=false;p.release.events.click();assert.equal(p.field.value,'Release me');allow=true;p.release.events.click();assert.equal(p.field.value,'');assert.equal(stored,backup);
p.field.value='Keep on storage error';fail=true;p.save.events.click();assert.equal(p.field.value,'Keep on storage error');assert.equal(stored,backup);
console.log('PASS: guided reflection save preserves existing notes; release never persists; storage failure preserves draft.');
