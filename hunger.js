// Hunger. People who go without food work slower and walk with their heads down, then say so, and in the end leave. Who eats is settled by what
// is really there: in Greywater, Thornmere and Saffra by whether the shoppers find food on the shelf, and in your own town by whether there is
// any on the stalls or at the butcher's. Your tavern's kitchen feeds eight: its own people and the builders first, then whoever has been there longest.
// To take it all out again, set ON to false. Saves are not harmed, and newcomers.js goes back to its own older rule about food.
// Hunger(W, h). h: life, estate, towns, econ, family, hour, hero, near (in the open air), talking, say, say2, log, count, take, name (of a thing), save

// how badly somebody is doing, 0 to 1, whatever the reason, and what that leaves of their pace. The rest of the game asks only these
const Weak=f=>f?Math.max(f.famished||0,f.chilled||0):0,Slow=f=>1-.4*Weak(f);
Slow.of=l=>l.length?l.reduce((a,f)=>a+Slow(f),0)/l.length:1;

const Hunger=(()=>{
const ON=true;
// all in days without food. FEEL: work begins to suffer. SAY: they talk about it. THINK: somebody thinks of leaving. GO: they do. MOST: it gets no worse
const FEEL=.4,SAY=1.2,THINK=2.2,GO=3,MOST=3;
// somebody without a coin, in a town that has food: the neighbours share. They are slower and they mind, but they do not leave for that. BACK: days of hunger mended by a day of eating
const POOR=1.35,BACK=1.6,KITCHEN=8,WEEK=7,LEAVERS=2,APART=2;
const FOOD=/gardener|farmer|fisher|goatherd|beekeeper|baker|butcher|cook/,MEALS=['bread','flatbread','veg','dates','fig','melon','stew','cooked','chop','roast','roastmutton','roastgoat','roastchicken'];
const LINES=[['I could eat the table.','Is there anything on the stalls yet?','I had an onion yesterday. Half an onion.'],['I cannot work on an empty stomach. Nobody can.','There was nothing to buy again today.','I am counting the days, and I do not like the number.']],BROKE=['I ate at the neighbours’ again. It is embarrassing.','There is bread. There are no coins to buy it with.'];
const THANKS=['For me? I will not say no. Thank you.','That is the first proper food in days. I will remember this.','Bless you. Mind if I eat it here?'];
return(W,h)=>{
const DAY=W.DAY,R=Math.random,{clamp}=W,T4=[0,1,2,3],any=l=>l[R()*l.length|0],first=f=>f.name.replace(/^Old /,'').split(/[ ,]/)[0],town=f=>f.town||0;
const fresh=()=>({h:{},r:[1,1,1,1],gone:[[],[],[],[]]});let n=fresh(),slow=0,said=20,told=-9;
const econ=()=>h.econ(),today=()=>econ().n.day,own=()=>h.estate(),open=t=>t!==2||own().open();
const name=t=>t===2?own().E.name:h.towns.TOWN[t].name,gap=(a,b)=>Math.hypot(a.x-b.x,a.z-b.z);
// everybody grown who lives there, except those who are fed by somebody else: soldiers, rulers, and traders with a shop
const counts=f=>f.kind==='folk'&&!f.child&&!f.kid&&!f.gone&&!f.watch&&!f.ruler&&!f.hire&&!f.enemy&&!f.passing&&!f.ask&&!f.off_&&!f.levy&&!(f.id in econ().PURSE),people=t=>h.life().folk.filter(f=>town(f)===t&&counts(f));
const grows=f=>FOOD.test(f.name.split(',')[1]||'');

// ---- what there was to eat. r: how much of what a town wanted it has been getting lately, 0 to 1
const note=(t,k,days)=>{n.r[t]+=(k-n.r[t])*Math.min(1,days/.35)};
// the shoppers of the old towns: how much they wanted, and how much there was. 30 is about what such a town eats in a day
const fed=(t,want,got)=>{if(ON&&want>0)note(t,clamp(got/want,0,1),want/30)};
// your own town, once an hour while the stalls are open: is there anything on them?
const meal=there=>{if(ON)note(2,there?1:0,.1)};
function table(){const l=people(2),old=own().E.who.map(w=>w[0]),rank=f=>{const i=old.indexOf(f.id);return i<0?-1:i};return new Set(l.sort((a,b)=>rank(a)-rank(b)).slice(0,KITCHEN).map(f=>f.id))}
function live(dt){const d=dt/DAY,seen=new Set();for(const t of T4){if(!open(t))continue;const l=people(t),at=t===2?table():null;
  for(const f of l){seen.add(f.id);let v=n.h[f.id]||0;const r=grows(f)||at&&at.has(f.id)?1:n.r[t];
   if(r<.9)v=Math.min(MOST,v+(1-r)*d);else if(econ().hungry(f)&&!grows(f)&&!(at&&at.has(f.id)))v=v>POOR?Math.max(POOR,v-BACK*d):Math.min(POOR,v+.5*d);else v=Math.max(0,v-BACK*d);
   if(v>0)n.h[f.id]=v;else delete n.h[f.id]}}
 for(const id in n.h)if(!seen.has(id))delete n.h[id];show()}
function show(){for(const f of h.life().folk){const v=n.h[f.id]||0;f.famished=clamp((v-FEEL)/(MOST-FEEL),0,1);f.m.weak=Weak(f)}}
const level=f=>n.h[f.id]||0,empty=t=>n.r[t]<.9;

// ---- leaving, which newcomers.js sees to. 0 no, 1 somebody is thinking of it, 2 they go. Never more than LEAVERS households in a week, and at least APART days between them, so that one bad week cannot empty a town
const can=t=>{const l=n.gone[t]=n.gone[t].filter(d=>today()-d<WEEK);return l.length<LEAVERS&&!l.some(d=>today()-d<APART)};
const leave=(t,l)=>{if(!empty(t)||!can(t))return 0;const m=l.reduce((a,f)=>Math.max(a,level(f)),0);return m>=GO?2:m>=THINK?1:0};
const worst=l=>l.slice().sort((a,b)=>level(b)-level(a))[0]||null,left=t=>{n.gone[t].push(today())};

// ---- what they say, and what you can do about it
function talk(dt){if((said-=dt)>0)return;said=24+R()*28;if(h.talking()||!h.near())return;const p=h.hero(),l=h.life().folk.filter(f=>level(f)>=SAY&&gap(f,p)<13&&!f.hidden&&!f.bed&&!f.guest);if(l.length){const f=any(l);h.say2(f,any(empty(town(f))?LINES[level(f)>=THINK?1:0]:BROKE))}}
function warn(){if(!own().open()||today()-told<1||!empty(2))return;const l=people(2).filter(f=>level(f)>=SAY);if(!l.length)return;told=today();h.log(`${l.length===1?`${first(l[0])} is`:`${l.length} people are`} going hungry in ${name(2)}. There is not enough to buy at the stalls.`,'r')}
function offers(id){const f=h.life().folk.find(f=>f.id===id);if(!ON||!f||level(f)<FEEL)return[];const k=MEALS.find(k=>h.count(k)>0);return k?[[`You look hungry. Have this: ${h.name(k).toLowerCase()}.`,()=>{h.take(k,1);delete n.h[f.id];show();h.save();h.say(any(THANKS),[['Goodbye.',0]])}]]:[]}
const state=t=>{const l=people(t),k=l.filter(f=>level(f)>=FEEL).length;return!k?'Everybody is eating':`${k===l.length?'Everybody':k===1?'One person':`${k} of ${l.length} people`} ${k===1||k===l.length?'is':'are'} hungry${empty(t)?', because there is not enough food to buy':', because they have no coins for food'}`};
const page=()=>!ON?'':`<div class="town"><h3>Who goes hungry</h3>${T4.filter(open).map(t=>`<p><b>${name(t).replace(/[<>&"]/g,'')}</b>: ${state(t)}.</p>`).join('')}<p>Hungry people work slower. After about three days without food they start to leave.</p></div>`;
const seen=t=>!ON||!open(t)||!people(t).some(f=>level(f)>=SAY)?'':` ${state(t)}. People mind, and work slower for it.`;

function update(dt){if(!ON)return;if((slow+=dt)<1)return;const d=slow;slow=0;live(d);talk(d);warn()}
const pass=t=>{if(ON)live(t)};
return{ON,fed,meal,update,pass,level,people,leave,worst,left,offers,page,seen,state,empty,table,get n(){return n},
 save:()=>ON?{h:Object.fromEntries(Object.entries(n.h).map(([k,v])=>[k,+v.toFixed(2)])),r:n.r.map(v=>+v.toFixed(2)),gone:n.gone}:undefined,
 load(d){n=fresh();slow=0;told=-9;if(ON&&d&&typeof d==='object'){for(const k in d.h||{})if(+d.h[k]>0)n.h[k]=Math.min(MOST,+d.h[k]);if(Array.isArray(d.r))n.r=T4.map(t=>Number.isFinite(d.r[t])?clamp(d.r[t],0,1):1);if(Array.isArray(d.gone))n.gone=T4.map(t=>Array.isArray(d.gone[t])?d.gone[t].filter(Number.isFinite).slice(-9):[])}show()}}}})();
