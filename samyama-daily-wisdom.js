/* A deliberately small, curated rotation using the existing source-linked catalog.
   Headlines, brief applications and actions are original invitations, not quotations. */
(function(root){
'use strict';
const entries=[
 ['journal-theme-b4gllo','Begin with what is yours to do','We can choose our actions, even when their outcomes are beyond our control.','Choose one meaningful action and give it your full attention, without measuring its success in advance.'],
 ['awareness-breath-foundation-1','Return to the breath','The Yoga Sūtras invite attention to the breath as part of practice. Here, simply noticing the natural breath is enough.','Take a quiet moment to notice three natural breaths, without changing or holding them.'],
 ['samyama-compassion','Speak to yourself kindly','Self-compassion invites kindness, awareness and recognition that difficulty is part of being human.','When you notice self-criticism, try speaking to yourself the way you would speak to someone you care about.'],
 ['awareness-body-svastha-whole','Care for the whole of yourself','Ayurveda understands life through the connection of body, senses, mind and self.','Set aside a few minutes for one aspect of yourself that needs attention today.'],
 ['journal-theme-8a4wjp','Meet life with steadiness','The Bhagavad Gītā describes equanimity in success and difficulty as part of yoga.','When something does not go to plan, pause before deciding how to respond.'],
 ['samyama-nature','Remember your connection with nature','Ayurveda invites us to notice how the individual and the natural world relate.','Notice one quality of the natural world around you: light, air, warmth or stillness.'],
 ['journal-theme-ge7zr4','Become a friend to yourself','The Gītā invites us to uplift ourselves, rather than becoming our own obstacle.','Choose one supportive response to a mistake or difficulty today.'],
 ['awareness-body-food-3','Be present with nourishment','The Ayurvedic teaching on food invites thoughtful attention to nourishment and quantity.','At one meal, notice the taste, aroma and texture of the food without another task competing for your attention.'],
 ['awareness-emotions-foundation-1','Make room for what you feel','The Gītā reminds us that pleasant and unpleasant experiences arise and pass.','Name one present feeling gently, without requiring it to change.'],
 ['journal-theme-1svft5','Let your words support connection','The Gītā describes speech that is truthful, beneficial and considerate.','Before one conversation, pause and choose words that are both honest and kind.'],
 ['samyama-parts','Listen with curiosity','An IFS-inspired perspective allows different sides of our experience to be met with curiosity.','Notice a mild, ordinary inner conflict and acknowledge each side instead of judging either.'],
 ['awareness-body-signals-2','Listen to the needs of your body','Ayurveda encourages respect for the natural needs of the body.','Notice and respond gently to one ordinary bodily need today.'],
 ['journal-theme-14i7x26','Notice what is enough','Contentment is among the qualities described in the Bhagavad Gītā.','Choose one thing in your life that is already enough, and acknowledge it.'],
 ['samyama-rain','Meet this moment with care','RAIN invites us to recognize our experience, allow it, investigate gently when appropriate, and nurture ourselves.','Recognize one manageable feeling and respond with a small act of care; skip anything overwhelming.'],
 ['samyama-sankhya','Notice what changes','Sāṃkhya distinguishes changing experiences in nature from conscious witnessing.','Notice a passing thought without making it the whole of who you are.'],
 ['awareness-intellect-foundation-1','Make one thoughtful choice','The Gītā describes discernment as distinguishing helpful action from unhelpful action.','Before one decision, ask which choice is aligned with what matters to you.']
].map(([id,title,meaning,action])=>({id,title,meaning,action}));
const dayNumber=d=>Math.floor(Date.UTC(d.getFullYear(),d.getMonth(),d.getDate())/86400000);
const anchor=Date.UTC(2026,11,30)/86400000;
function daily(records,date=new Date()){
 const available=entries.filter(e=>records.some(r=>r.id===e.id));
 if(!available.length)return null;
 const day=dayNumber(date),pick=available[((day-anchor)%available.length+available.length)%available.length];
 return {...pick,record:records.find(r=>r.id===pick.id),day};
}
const libraryLink=r=>'reflections.html#wisdom-'+r.foundation+'/'+encodeURIComponent(r.id);
const journalLink=r=>'reflections.html#journal/'+encodeURIComponent(r.id);
function mount(){
 const host=document.getElementById('syDailyWisdom');if(!host)return;
 const records=[...(root.JOY_SCRIPTURE?.records||[]),...(root.SAMYAMA_ADDITIONAL_WISDOM||[])];
 const today=daily(records);if(!today){host.hidden=true;return;}
 const r=today.record;
 const set=(id,v)=>document.getElementById(id).textContent=v;
 set('syDailyDate',new Intl.DateTimeFormat(undefined,{weekday:'long',month:'long',day:'numeric'}).format(new Date()));
 set('syDailyTitle',today.title);set('syDailyMeaning',today.meaning);
 set('syDailySource',r.source);set('syDailyQuestion',r.question);set('syDailyAction',today.action);
 document.getElementById('syDailyRead').href=libraryLink(r);
 document.getElementById('syDailyJournal').href=journalLink(r);
 host.hidden=false;
}
const api={entries,daily,libraryLink,journalLink,dayNumber};
if(typeof module!=='undefined'&&module.exports)module.exports=api;
else {root.SamyamaDailyWisdom=api;if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',mount);else mount();}
})(typeof window!=='undefined'?window:globalThis);
