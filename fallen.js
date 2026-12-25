// Those who die. The rule: a guard who falls in battle stays dead, and the post is empty until somebody new is taken on. It holds for every town,
// for whoever attacks as well as for whoever defends. Wolves, and blows outside a battle, only knock a guard down, and nobody but guards and hired swords ever dies.
// This file keeps the list of the dead, lets the bodies lie for a while, and finds a town a new captain. Filling the posts again is done in walls.js.
// f.slain: 1 from the last blow on. After that f.watch is 0, and they are in nobody's count and on nobody's payroll.
// who leads the watch, and in which town. rank.js, work.js, barracks.js and retinue.js all read this one list
const Captains={hild:0,ivo:1,rashid:3},captainOf=t=>Object.keys(Captains).find(id=>Captains[id]===t);
const Fallen=(W,h)=>{ // h: life, raids, war, walls, work, towns, hero, log
const FIRST={hild:0,ivo:1,rashid:3},DAY=W.DAY,TOWNS=[0,1,3],LIE=DAY*.2,dist=(a,b)=>Math.hypot(a.x-b.x,a.z-b.z),of=f=>f.own?2:f.town||0,short=f=>f.name.split(/[ ,]/)[0];
const TITLE=['captain of the watch','captain of the watch','','captain of the gate'],PACK=6;
// dead: everybody who has died, by id. kept: the people the game began with, in case an older save is opened. lost: soldiers sent out by each town who never came home
const dead=new Set(),kept=new Map(),was=new Map();let bodies=[],toll=[],lost=[0,0,0,0],day=0,tick=0;
const folk=()=>h.life.folk,native=f=>!f.levy&&!f.hire;
const list=l=>l.length>1?l.slice(0,-1).join(', ')+' and '+l.at(-1):l[0];
// off every list there is, in the same step as the last blow
function strike(f){f.slain=1;dead.add(f.id);if(native(f))kept.set(f.id,f);f.watch=0;f.foe=null;f.st='';f.block=0;f.busy=false;const l=h.raids().watch,i=l.indexOf(f);if(i>=0)l.splice(i,1);if(f.bar){f.bar.remove();f.bar=null}
 if(f.levy)h.walls().lose(f);if(typeof Drill!=='undefined'&&Drill.gone)Drill.gone(f.id)}
function lay(f){f.enemy=0;f.busy=false;f.lead=0;f.escort=0;f.leave=0;f.errand=null;f.rout=null;f.hidden=false;f.path=[];f.way=null;f.down=1e9;f.hp=0;f.tip||=Math.random()<.5?-1:1;bodies.push({f,t:0})}
// somebody of the watch, or a hired sword, goes down in battle
function die(f){if(f.slain)return;const own=Realm.yours(of(f))||f.hire;strike(f);f.fall=0;lay(f);toll.push({n:short(f),t:of(f),own,hire:f.hire});if(own||dist(f,h.hero())<60)h.log(`${f.name.split(',')[0]} is dead.`,'r')}
// a soldier on the other side of a raid. A guard who stood up to you is one of the watch all the same; the rest were sent out by a town, which has fewer to send next time
function fell(b,from){if(b.slain)return;if(b.watch){toll.push({n:short(b),t:of(b)});strike(b)}else if(from!=null)lost[from]=Math.min(PACK,lost[from]+1)}
// how many a town can send out
const force=o=>PACK-lost[o];

// ---- a new captain: whoever has served longest. If there is nobody at all, the next one to be taken on
function name(f,t){was.set(f.id,[f.name,BIO[f.id]]);f.name=`${f.name.split(',')[0]}, ${TITLE[t]}`;BIO[f.id]=`${BIO[f.id]||''} Leads the watch since the last captain fell.`.trim()}
function appoint(t,id){const old=captainOf(t);if(old===id)return;if(old!==undefined)delete Captains[old];const f=id&&folk().find(f=>f.id===id);if(f){Captains[id]=t;if(FIRST[id]!==t)name(f,t)}h.work().post(old,f?id:null,t)}
function captains(){for(const t of TOWNS){const c=captainOf(t);if(c&&!dead.has(c)&&folk().some(f=>f.id===c))continue;const f=h.raids().watch.find(f=>of(f)===t&&!f.hire&&!f.slain&&!f.gone);if(!f){if(c)appoint(t,null);continue}appoint(t,f.id);
 if(Realm.yours(t)||dist(f,h.hero())<110)h.log(`${f.name.split(',')[0]} leads the watch in ${Realm.NAMES[t]} now.`,'b')}}
// once the fighting is over: who is missing
function reckon(){const l=toll.filter(e=>e.own&&!e.hire),o=toll.filter(e=>!e.own),k=toll.filter(e=>e.hire);toll=[];
 if(l.length){const at=[...new Set(l.map(e=>e.t))],home=at.includes(2),away=at.some(t=>t!==2);h.log(`You lost ${list(l.map(e=>e.n))}. ${l.length>1?'Their posts stay':'The post stays'} empty until ${home?'somebody in the town is found for it'+(h.war().qm?'. Godric does the asking':''):''}${home&&away?'. The others wait until ':''}${away?`${list(at.filter(t=>t!==2).map(t=>Realm.NAMES[t]))} can pay for somebody new`:''}.`,'r')}
 if(k.length)h.log(`${list(k.map(e=>e.n))} will not be hiring out again.`,'r');
 for(const t of[0,1,3]){const n=o.filter(e=>e.t===t).length;if(n&&dist(h.towns().TOWN[t],h.hero())<110)h.log(`${Realm.NAMES[t]} has lost ${n} guard${n>1?'s':''}.`,'b')}}
function carry(b){const i=bodies.indexOf(b);if(i>=0)bodies.splice(i,1);h.life.leave(b.f)}
function update(dt){day+=dt;while(day>=DAY){day-=DAY;for(const o of TOWNS)if(lost[o]>0)lost[o]--}
 for(const b of bodies)b.t+=dt;if((tick+=dt)<1)return;tick=0;const p=h.hero(),r=h.raids().raid,quiet=!h.war().now&&!r;for(const b of[...bodies]){b.f.m.root.visible=dist(b.f,p)<90;if(quiet&&(b.t>LIE*3||b.t>LIE&&dist(b.f,p)>14||b.t>30&&dist(b.f,p)>70))carry(b)}
 if(!quiet)return;if(toll.length)reckon();captains()}
const pass=t=>{day+=t;for(const b of bodies)b.t+=t};

// ---- saving. An older save brings back whoever was alive in it
function rise(f){Object.assign(f,{slain:0,watch:1,gone:0,down:0,fall:0,dead:0,enemy:0,busy:false,lead:0,escort:0,leave:0,errand:null,rout:null,hidden:false,gear:0,path:[],way:null,rs:'',ji:0});const j=f.jobs[0];f.x=j[0];f.z=j[1];f.face=j[2]||0;f.m.mo=null;f.m.root.rotation.set(0,f.face,0);if(!folk().includes(f))folk().push(f);W.scene.add(f.m.root);const w=h.raids().watch,i=w.indexOf(f);if(i>=0)w.splice(i,1);h.raids().enlist(f)}
function load(d){for(const b of[...bodies])if(!native(b.f))h.life.leave(b.f);bodies=[];toll=[];const o=d&&typeof d==='object'?d:{},ids=(Array.isArray(o.dead)?o.dead:[]).filter(s=>typeof s==='string');dead.clear();for(const id of ids)dead.add(id);
 for(const[id,f]of kept)if(!dead.has(id)){rise(f);kept.delete(id)}
 for(const id of ids){const f=folk().find(f=>f.id===id&&f.watch&&native(f))||kept.get(id);if(!f)continue;kept.set(id,f);f.slain=1;f.watch=0;f.down=1e9;const w=h.raids().watch,i=w.indexOf(f);if(i>=0)w.splice(i,1);if(folk().includes(f))h.life.leave(f)}
 lost=[0,1,2,3].map(t=>W.clamp((Array.isArray(o.lost)?o.lost[t]:0)|0,0,PACK));day=o.day>0?Math.min(+o.day,DAY):0;
 for(const[id,[n,b]]of was){const f=folk().find(f=>f.id===id)||kept.get(id);if(f)f.name=n;BIO[id]=b}was.clear();h.work().post();for(const id in Captains)delete Captains[id];
 for(const t of TOWNS){const id=Array.isArray(o.lead)?o.lead[t]:Object.keys(FIRST).find(k=>FIRST[k]===t);if(!id||dead.has(id))continue;Captains[id]=t;if(FIRST[id]!==t){h.work().post(captainFirst(t),id,t);late.push([id,t])}}}
const captainFirst=t=>Object.keys(FIRST).find(k=>FIRST[k]===t);let late=[];
// recruits come back after the walls do, so whoever of them is a captain gets the title then
function muster(){for(const[id,t]of late){const f=folk().find(f=>f.id===id);if(f)name(f,t);else delete Captains[id]}late=[]}
const save=()=>({dead:[...dead],lost,day:Math.round(day),lead:[0,1,2,3].map(t=>captainOf(t)||'')});
return{die,fell,lay,force,update,pass,save,load,muster,captains,has:id=>dead.has(id),forget:id=>dead.delete(id),alive:(id,n,o='Somebody from the watch')=>dead.has(id)?o:n,get bodies(){return bodies},get lost(){return lost},get dead(){return[...dead]}}};
