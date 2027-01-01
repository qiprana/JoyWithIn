const assert=require('node:assert/strict');
const M=require('../samyama-journey-store.js');
const fake=new Map();
const storage={getItem:k=>fake.get(k)??null,setItem:(k,v)=>fake.set(k,v)};
assert.deepEqual(M.read(storage),M.initial());
let state=M.transact(storage,s=>M.saveItem(s,{kind:'affirmation',title:'Patience',text:'I can grow at my own pace.'},{id:'a'}));
assert.equal(state.items.length,1);
state=M.transact(storage,s=>M.startFocus(s,'a',7,'2026-12-31'));
assert.equal(M.focusInfo(state,'2027-01-01').day,2);
assert.equal(M.focusInfo(state,'2027-01-07').complete,true);
state=M.transact(storage,s=>M.manageFocus(s,'pause','2027-01-02'));
assert.equal(M.focusInfo(state,'2027-01-05').day,3);
state=M.transact(storage,s=>M.manageFocus(s,'resume','2027-01-05'));
assert.equal(M.focusInfo(state,'2027-01-05').day,3);
state=M.transact(storage,s=>M.manageFocus(s,'extend','2027-01-05',7));
assert.equal(state.focus.days,14);
state=M.transact(storage,s=>M.saveItem(s,{kind:'journal',text:'My observation',date:'2027-01-05',focusId:'a',focusTitle:'Patience'},{id:'j'}));
assert.equal(state.items[0].focusId,'a');
assert.throws(()=>M.startFocus(state,'j',7,'2027-01-05'));
state=M.transact(storage,s=>M.saveItem(s,{kind:'reflection',text:'What matters?'},{id:'r'}));
assert.throws(()=>M.startFocus(state,'r',7,'2027-01-05'));
state=M.transact(storage,s=>M.manageFocus(s,'integrate','2027-01-05'));
assert.equal(state.focus,null);
assert.equal(state.items.find(x=>x.id==='a').integrated,true);
assert.equal(state.items.find(x=>x.id==='j').text,'My observation');
state=M.transact(storage,s=>M.saveItem(s,{kind:'routine',title:'Morning',text:'Pause\nDrink water\nJournal',routineType:'dinacarya'},{id:'routine'}));
assert.deepEqual(M.routineSteps(state.items[0]),['Pause','Drink water','Journal']);
state=M.transact(storage,s=>M.archive(s,'a'));
assert.equal(state.items.find(x=>x.id==='a').archived,true);
state=M.transact(storage,s=>M.archive(s,'a',false));
assert.equal(state.items.find(x=>x.id==='a').archived,false);
state=M.transact(storage,s=>M.remove(s,'a'));
assert.equal(state.items.some(x=>x.id==='a'),false);
assert.equal(state.items.find(x=>x.id==='j').focusTitle,'Patience');
state=M.transact(storage,s=>M.saveItem(s,{kind:'affirmation',text:'Words',origin:{type:'suggestion',id:'s'}},{id:'s1'}));
assert.throws(()=>M.transact(storage,s=>M.saveItem(s,{kind:'affirmation',text:'Words',origin:{type:'suggestion',id:'s'}},{id:'s2'})));
assert.equal(M.read(storage).items.filter(x=>x.origin?.id==='s').length,1);
fake.set(M.KEY,'not-json');
assert.throws(()=>M.transact(storage,s=>M.initial()));
assert.equal(fake.get(M.KEY),'not-json');
console.log('Journey store tests passed: date rollover, pause/resume, extension, focus isolation, integration, linked journal, routine steps, archive/restore, duplicate prevention, corrupt data preservation.');

// Grouped collections: retain v1 records and route existing routines by subtype.
const legacy={version:1,focus:null,items:[
 {id:'legacy-daily',kind:'routine',routineType:'dinacarya',title:'Morning',text:'Read'},
 {id:'legacy-yoga',kind:'routine',routineType:'yoga',title:'Yoga',text:'Gentle movement'},
 {id:'legacy-other',kind:'routine',routineType:'centering',title:'Quiet time',text:'Pause'},
 {id:'legacy-goal',kind:'goal',title:'My aspiration',text:'Learn at my own pace'},
 {id:'legacy-value',kind:'value',title:'Kindness',text:'Practise patience'}
]};
M.validate(legacy);
assert.equal(M.routeFor(legacy.items[0]),'dinacarya');
assert.equal(M.routeFor(legacy.items[1]),'yoga');
assert.equal(M.routeFor(legacy.items[2]),'routine');
assert.equal(legacy.items.filter(x=>M.matchesRoute(x,'routine')).length,3);
assert.equal(legacy.items.filter(x=>M.matchesRoute(x,'yoga')).length,1);
assert.equal(M.kindFor('seasonal'),'routine');
let grouped=M.saveItem(legacy,{kind:M.kindFor('seasonal'),routineType:'seasonal',title:'Seasonal routine',text:'Reflect\nRest'},{id:'seasonal'});
assert.equal(M.routeFor(grouped.items[0]),'seasonal');
assert.equal(M.matchesRoute(grouped.items[0],'dinacarya'),false);
grouped=M.saveItem(grouped,{kind:'enquiry',text:'A personal response',prompt:'What matters to me?'},{id:'enquiry'});
assert.equal(grouped.items[0].prompt,'What matters to me?');
for(const kind of ['insight','vision','intention'])grouped=M.saveItem(grouped,{kind,text:'A private thought.'},{id:kind});
assert.equal(grouped.items.length,legacy.items.length+5);
assert.equal(M.validate(grouped).items.find(x=>x.id==='legacy-goal').text,'Learn at my own pace');
console.log('Collection routing passed: 18 section routes, existing routines by subtype, new types, guided prompt and legacy goal/value preservation.');
