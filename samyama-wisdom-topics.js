/* Group the existing wisdom records without changing their stable IDs, source
   passages, meanings or prompts. This presentation model is shared by the
   topic library and journal links. */
(function(root){
'use strict';
function hash(text){let h=2166136261;for(let i=0;i<text.length;i++){h^=text.charCodeAt(i);h=Math.imul(h,16777619);}return (h>>>0).toString(36);}
function topicId(record){return 'wisdom-topic-'+hash(JSON.stringify([record.dimension||'Wisdom',record.title||record.topic||'Wisdom']));}
function unique(values){return [...new Set(values.filter(v=>typeof v==='string'&&v.trim()).map(v=>v.trim()))];}
function sourcesFor(records){
 const map=new Map();
 for(const r of records){
  const source=(r.source||'').trim();
  if(!map.has(source))map.set(source,{source,sourceUrl:r.sourceUrl||'',records:[]});
  const s=map.get(source);s.records.push(r);if(!s.sourceUrl&&r.sourceUrl)s.sourceUrl=r.sourceUrl;
 }
 return [...map.values()].map(s=>({...s,
  meanings:unique(s.records.map(r=>r.meaning)),
  verses:unique(s.records.map(r=>Array.isArray(r.verse)?r.verse.join('\n'):r.verse)),
  transliterations:unique(s.records.map(r=>Array.isArray(r.iast)?r.iast.join('\n'):r.iast)),
  interpretations:unique(s.records.map(r=>r.wisdom)),
  affirmations:unique(s.records.map(r=>r.affirmation)),
  practices:unique(s.records.map(r=>r.live)),
  deeperQuestions:unique(s.records.flatMap(r=>r.deep||[])),
  practiceLinks:[...new Map(s.records.filter(r=>r.practiceUrl).map(r=>[r.practiceUrl,{url:r.practiceUrl,label:r.title}])).values()],
  affirmationLinks:[...new Set(s.records.map(r=>r.gitaId).filter(Boolean))]
 }));
}
function groupTopics(records){
 const map=new Map();
 for(const r of records){
  const id=topicId(r);
  if(!map.has(id))map.set(id,{id,title:r.title||r.topic||'Wisdom',dimension:r.dimension||'Wisdom',records:[]});
  map.get(id).records.push(r);
 }
 return [...map.values()].map(topic=>({...topic,sources:sourcesFor(topic.records)}));
}
function recordMatches(r,q){
 return [r.title,r.question,r.source,r.sanskrit,r.topic,r.dimension,r.meaning,r.wisdom,r.affirmation,r.live,...(r.deep||[])].join(' ').toLocaleLowerCase().includes(q);
}
/* Search returns an entire topic when any question or teaching in it matches.
   Area and tradition filters still constrain the records in the topic. */
function filterTopics(records,{foundation='all',area='',search=''}={}){
 const query=search.trim().toLocaleLowerCase();
 const filtered=records.filter(r=>(foundation==='all'||r.foundation===foundation)&&(!area||r.dimension===area));
 return groupTopics(filtered).filter(t=>!query||t.records.some(r=>recordMatches(r,query)));
}
function findTopic(topics,target){return topics.find(t=>t.id===target||t.records.some(r=>r.id===target));}
function createTopicNote(topic,promptId,text,id,now){
 const value=String(text||'').trim();if(!value)throw new Error('Write a reflection first.');
 const prompt=topic.records.find(r=>r.id===promptId);
 return {id,affirmationId:prompt?.id||topic.id,wisdomTopicId:topic.id,title:topic.title,
  source:prompt?.source||topic.sources.map(s=>s.source).filter(Boolean).join(' · ')||'Wisdom topic',
  ...(prompt?{question:prompt.question}:{}),text:value,createdAt:now,updatedAt:now};
}
const api={topicId,groupTopics,filterTopics,findTopic,createTopicNote};
if(typeof module!=='undefined'&&module.exports)module.exports=api;else root.SamyamaWisdomTopics=api;
})(typeof window!=='undefined'?window:globalThis);
