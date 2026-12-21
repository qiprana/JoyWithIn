/* Shared, source-led JoyWithIn catalog. Applications and affirmations are contemporary
   practices inspired by the cited teachings; they are not translations or quotations. */
(function(){
'use strict';
const traditions=[
 {id:'ayurveda',name:'Ayurveda',subtitle:'Living in balance',texts:'Caraka Saṃhitā · Suśruta Saṃhitā · Aṣṭāṅga Hṛdaya'},
 {id:'yoga',name:'Patañjali Yoga Sūtra',subtitle:'Integration of self',texts:'Patañjali Yoga Sūtras'},
 {id:'gita',name:'Bhagavad Gītā',subtitle:'Wisdom for living',texts:'Bhagavad Gītā'}
];
function foundation(source){
 if(source.startsWith('Bhagavad Gītā'))return 'gita';
 if(source.startsWith('Patañjali Yoga Sūtra'))return 'yoga';
 if(/^(Caraka|Suśruta|Aṣṭāṅga)/u.test(source))return 'ayurveda';
 return '';
}
const intentions={
 'Caraka Saṃhitā · Sūtrasthāna 1.42':'I honor the connection between my body, senses, mind and self.',
 'Suśruta Saṃhitā · Sūtrasthāna 15 (commonly 15.41)':'I cultivate balance in my body and a sense of ease within myself.',
 'Aṣṭāṅga Hṛdaya · Sūtrasthāna 8.1':'I nourish myself with mindfulness and respect for my needs.',
 'Aṣṭāṅga Hṛdaya · Sūtrasthāna 4.1':'I listen to the natural needs of my body with care.',
 'Bhagavad Gītā 6.17':'I seek balance in my activity, nourishment and rest.',
 'Patañjali Yoga Sūtra 2.46':'I meet each moment with steadiness and ease.',
 'Patañjali Yoga Sūtra 2.54':'I choose where I place my attention.',
 'Patañjali Yoga Sūtra 2.42':'I make space for contentment with what is present.',
 'Patañjali Yoga Sūtra 2.49':'I attend to my breath with patience and awareness.',
 'Patañjali Yoga Sūtra 2.53':'I cultivate a steady and attentive mind.',
 'Patañjali Yoga Sūtra 1.3':'I can notice my experiences without losing sight of myself.',
 'Bhagavad Gītā 2.14':'I allow changing experiences to come and go with patience.',
 'Bhagavad Gītā 2.48':'I cultivate steadiness in both success and difficulty.',
 'Patañjali Yoga Sūtra 1.33':'I cultivate friendliness, compassion, joy and equanimity.',
 'Patañjali Yoga Sūtra 1.12':'I return to my practice with patience and release unnecessary attachment.',
 'Patañjali Yoga Sūtra 1.2':'I make room for quiet awareness amid the movements of my mind.',
 'Bhagavad Gītā 18.30':'I use discernment to choose actions that align with what matters.',
 'Patañjali Yoga Sūtra 2.1':'I make space for discipline, self-study and sincere dedication.',
 'Patañjali Yoga Sūtra 2.6':'I recognize that my thoughts and roles are not the whole of who I am.'
};
const personalApplications={
 'awareness-body-svastha-1':'I approach my well-being as a whole, with patience and care.',
 'awareness-body-food-3':'I bring my attention to the food that nourishes me.',
 'awareness-body-food-6':'I give myself time to enjoy my meals with presence.',
 'awareness-body-hydration-1':'I notice my need for water and make time to care for it.',
 'awareness-body-signals-2':'I honor my body by noticing its needs without judgment.',
 'awareness-body-signals-3':'I make room to attend to my natural needs.',
 'awareness-body-ayurvedic-energy':'I listen to changes in my energy with curiosity and care.',
 'awareness-body-ayurvedic-digestion':'I observe my digestion with awareness, without blaming myself.',
 'awareness-mind-foundation-2':'I notice my thoughts with kindness and patience.'
};
function hash(s){let h=2166136261;for(let i=0;i<s.length;i++){h^=s.charCodeAt(i);h=Math.imul(h,16777619);}return (h>>>0).toString(36);}
const gita=(window.INNERDIVINE_GITA||[]).map(r=>({
 ...r,id:'journal-theme-'+hash('Bhagavad Gītā|'+r.question),gitaId:r.id,foundation:'gita',
 dimension:'Wisdom',sanskrit:'Prajñā',topic:r.theme,verse:r.verse.split('\n'),deep:[],
 live:'Choose one way to bring this teaching into an action or response today.'
}));
const nourish=(window.INNERDIVINE_NOURISH?.dimensions||[]).flatMap(d=>d.cards.map(c=>({
 ...c,foundation:foundation(c.source),affirmation:c.affirmation||personalApplications[c.id]||intentions[c.source]||''
}))).filter(c=>c.foundation);
const records=[...nourish,...gita];
const byId=new Map(records.map(c=>[c.id,c]));
// Retain stable Gītā IDs and deduplicate repeated affirmation text across related cards.
const seen=new Set();
const affirmations=[...gita,...nourish].filter(c=>c.affirmation&&!seen.has(c.affirmation)&&seen.add(c.affirmation));
const href=c=>'reflections.html#wisdom-'+c.foundation+'/'+encodeURIComponent(c.id);
window.JOY_SCRIPTURE={traditions,records,byId,affirmations,href,foundation};
})();
