// The ranks of the guards: recruit, soldier, experienced soldier. Every guard of every town has one, and earns the next by training and by fighting.
// A rank changes what a blow does at the moment it lands. It never touches f.max, f.hit, f.skill or f.gear, so it adds to whatever armour and weapons they have.
const Drill=(()=>{
const R=Math.random,PI=Math.PI,dist=(a,b)=>Math.hypot(a.x-b.x,a.z-b.z);
// attack: what their blows are worth. defence: how much of a blow gets through to them. need: points for the rank. fights: how many they must have come through
const RANKS=[{n:'recruit',attack:.8,defence:1.2,need:0,fights:0},{n:'soldier',attack:1,defence:1,need:12,fights:0},{n:'experienced soldier',attack:1.3,defence:.75,need:40,fights:1}],TOP=RANKS.length-1;
// points: one for an hour of practice, and more for a fight they come through on their feet, and for everybody they put down
const HOUR=1,FIGHT=4,FELL=2,CAPTAINS=['hild','ivo','rashid'],NEW=['wat','brynn'];
let h=null,book=new Map(),tick=0;
const of=f=>f.own?2:f.town||0,is=f=>!!f&&!!f.watch&&!f.hire;
// how the ones who were here before you begin. The captains have seen it all, and the rest are trained, some for longer than others
const sum=id=>[...id].reduce((a,c)=>(a*31+c.charCodeAt(0))%997,7);
const start=f=>f.levy||NEW.includes(f.id)?{p:0,w:0}:CAPTAINS.includes(f.id)?{p:RANKS[TOP].need,w:3}:{p:RANKS[1].need+sum(f.id)%14,w:sum(f.id)%2};
const entry=f=>{let e=book.get(f.id);if(!e)book.set(f.id,e=start(f));return e};
const at=e=>{let r=0;while(r<TOP&&e.p>=RANKS[r+1].need&&e.w>=RANKS[r+1].fights)r++;return r};
// 0, 1 or 2. Soldiers another town sends have theirs written on them (f.grade). Anybody who is no guard counts as a soldier: neither better nor worse than before
const rank=f=>f&&f.grade!==undefined?f.grade:is(f)?at(entry(f)):1;
const whole=(n,k)=>n<=0||k===1?n:Math.max(1,Math.floor(n*k+R()));
const power=f=>f&&!f.hero?RANKS[rank(f)].attack:1,strike=(f,n)=>whole(n,power(f)),guard=(t,n)=>whole(n,t&&!t.hero?RANKS[rank(t)].defence:1);
const word=f=>RANKS[rank(f)].n,first=f=>f.name.split(/[ ,]/)[0];
function gain(f,p,w=0){const e=entry(f),was=at(e);e.p=Math.min(RANKS[TOP].need,e.p+p);e.w+=w;const now=at(e);if(now>was)rise(f,now)}
function rise(f,r){if(!h)return;const mine=typeof Realm!=='undefined'?Realm.yours(of(f)):of(f)===2;if(!mine&&dist(f,h.hero())>60)return;
 h.log(r===1?`${first(f)} has finished training, and is a soldier now.`:`${first(f)} has trained and fought long enough to be an experienced soldier.`,'g')}
// who put somebody down
const felled=(f,t)=>{if(is(f)&&!f.hero&&t&&t.type==='bandit')gain(f,FELL)};
// a raid is over, won or lost: l is everybody who came home from it. Nobody is counted twice for one fight
const survived=l=>{for(const f of l||[])if(is(f)&&!f.slain){f.fray=0;gain(f,FIGHT,1)}};
// somebody has died. Whoever takes the post next is a new person, and a recruit
const gone=id=>book.delete(id);
// the soldiers a town sends out are as good as the guards it has at home, the best of them first
const send=(b,i,t)=>{const l=h?h.folk().filter(f=>is(f)&&of(f)===t).map(rank).sort((a,b)=>b-a):[];b.grade=l.length?l[Math.min(i,l.length-1)]:1};

// ---- training. Guards practise in the yard of their barracks at set hours, recruits for longer. The hours count only while they are really there
const extra=f=>is(f)&&rank(f)===0?2:0;
const training=f=>f.rs==='yard'&&!f.path.length&&!(f.down>0);
function update(dt){if((tick+=dt)<1)return;const s=tick;tick=0;const raid=h.raids().raid,all=h.folk(),here=new Set;
 for(const f of all){if(!is(f))continue;here.add(f.id);if(training(f))gain(f,s*24/h.day*HOUR);
  if(f.down>0||f.dead>0||f.slain)f.fray=0;else if(raid&&!raid.over&&(f.enemy||f.busy&&f.foe&&f.foe.type==='bandit'))f.fray=1;else if(f.fray&&(!raid||raid.over)){f.fray=0;gain(f,FIGHT,1)}}
 for(const id of book.keys())if(id.startsWith('levy')&&!here.has(id))book.delete(id)}
// hours slept away: they went to practice as on any other day. hours(f): how long that is
function pass(t){for(const f of h.folk())if(is(f))gain(f,t/h.day*h.hours(f)*.85*HOUR)}

// ---- a town that has no barracks yet trains its guards in the open, two by two, with wooden swords
const fields={},LEN=.85;
function field(t,c,o){const q=fields[t];if(q)return q;const spots=(x,z,a)=>Array.from({length:8},(_,i)=>{const s=i%2?.8:-.8,b=((i>>1)-1.5)*2.4;return{x:x+Math.sin(a)*s+Math.cos(a)*b,z:z+Math.cos(a)*s-Math.sin(a)*b,face:i%2?a+PI:a}});let best=null;
 // open ground, with a little room round every pair, and not where other people have their work or their seat
 const taken=h.folk().filter(f=>!f.watch&&of(f)===t&&f.jobs).flatMap(f=>f.jobs),roomy=s=>o.free(s.x,s.z)&&[0,1.57,3.14,4.71].every(a=>o.free(s.x+Math.sin(a)*1.1,s.z+Math.cos(a)*1.1));
 for(let r=5;r<27;r+=1.5)for(let k=0;k<16;k++)for(const a of[0,PI/4,PI/2]){const x=c.x+Math.sin(k*PI/8)*r,z=c.z+Math.cos(k*PI/8)*r,l=spots(x,z,a),g=[0,2,4,6].filter(i=>roomy(l[i])&&roomy(l[i+1])).length;if(!g)continue;
  const n=g*2-taken.filter(j=>Math.hypot(j[0]-x,j[1]-z)<4.5).length*1.5-r*.06;if(best&&n<=best.n)continue;const p=o.find(x,z,1,c.x,c.z),e=p[p.length-1];if(!e||Math.hypot(e.x-x,e.z-z)>1.6)continue;best={n,l:[0,2,4,6].filter(i=>roomy(l[i])&&roomy(l[i+1])).flatMap(i=>[l[i],l[i+1]])}}
 return fields[t]=(best||{l:spots(c.x,c.z,0)}).l.filter(s=>o.free(s.x,s.z))}
// o: what barracks.js lends for it. Gives back true: this guard is being looked after here
function open(f,dt,talk,p,jump,c,o){const t=of(f),l=field(t,c,o),on=h.folk().filter(q=>q!==f&&q.rs==='yard'&&!q.site&&of(q)===t);
 if(f.rs!=='yard'){f.rs='yard';f.site=null;f.pair=l.findIndex((s,i)=>!on.some(q=>q.pair===i));if(f.pair<0)f.pair=0;f.path=[];f.k=-R();f.near=0;f.tries=0}
 f.hidden=false;const s=l[f.pair]||{x:f.x,z:f.z,face:f.face},d=dist(f,s),far=dist(f,p)>80;f.t+=dt;f.m.root.visible=!far;if(jump&&d>.3){f.x=s.x;f.z=s.z;f.path=[]}
 else if(d>.35&&!f.path.length&&!talk&&f.tries<4){f.tries++;f.path=o.find(s.x,s.z,.1,f.x,f.z)}
 if(f.path.length||talk){const mv=!talk&&o.walk(f,dt,1.6);if(!far)o.pose(f.m,f.x,f.z,f.face,dt,{t:f.t,act:talk?'chat':mv?'':'stand',look:dist(f,p)<4.5?p:null});return true}
 o.hold(f,'blade',0xa07a4e,0x5a3c28);o.guard(f,1);f.face=s.face;if(far)return true;const mate=on.find(q=>q.pair===(f.pair^1)&&!q.path.length);f.k+=dt;
 // one strikes and the other takes it on the shield, turn about
 if(f.k>LEN){f.k=-1.1-R()*1.4;f.n=f.n?0:1;f.did=0}if(f.k>0&&f.k<dt*1.5&&mate&&mate.k>0)f.k=-.6;
 if(f.k>0){if(!f.did&&f.k>LEN*.62){f.did=1;if(mate&&dist(f,p)<24)o.shot('thunk',mate.x,mate.z)}o.pose(f.m,f.x,f.z,f.face,dt,{act:'slash',t:f.k/LEN,n:f.n,shield:!!f.off});return true}
 o.pose(f.m,f.x,f.z,f.face,dt,{act:'ready',t:f.t,shield:!!f.off,block:mate&&mate.k>.1?1:0});return true}

// ---- what the player sees
// 'Merrin Holt, soldier'. The captains keep their own title
const title=f=>!is(f)||CAPTAINS.includes(f.id)||/captain/i.test(f.name)?f.name:`${f.name.split(',')[0]}, ${word(f)}`;
// how far they have come, for the roster
function progress(f){const e=entry(f),r=at(e),n=RANKS[r+1],W=RANKS[r].n[0].toUpperCase()+RANKS[r].n.slice(1);if(!n)return W;const p=Math.min(99,Math.floor((e.p-RANKS[r].need)/(n.need-RANKS[r].need)*100));return e.p>=n.need?`${W}. Fully trained, but has never been in a fight`:`${W}, ${p}% of the way to ${n.n}`}
const tally=l=>{const c=[0,0,0];for(const f of l)c[rank(f)]++;return c.map((n,r)=>n?`${n} ${RANKS[r].n}${n>1?'s':''}`:'').filter(Boolean).join(', ')};
// chevrons beside the bar over a guard's head: none, one or two
const badge=f=>{const r=f.grade!==undefined||is(f)?rank(f):0;f.bar.classList.toggle('g1',r===1);f.bar.classList.toggle('g2',r===2)};
if(typeof document!=='undefined'){const s=document.createElement('style');s.textContent=['.bar.g1::before,.bar.g2::before{content:"";position:absolute;right:calc(100% + 4px);top:50%;transform:translateY(-50%);width:11px;height:8px;background:#ffd98a;filter:drop-shadow(0 0 1px #000) drop-shadow(0 0 1px #000);clip-path:polygon(0 60%,50% 0,100% 60%,100% 100%,50% 40%,0 100%)}','.bar.g2::before{height:14px;clip-path:polygon(0 34%,50% 0,100% 34%,100% 57%,50% 23%,0 57%,0 77%,50% 43%,100% 77%,100% 100%,50% 66%,0 100%)}'].join('');document.head.append(s)}
const save=()=>{const o={};for(const[id,e]of book)o[id]=[Math.round(e.p*10)/10,e.w];return o};
function load(d){book=new Map();tick=0;for(const k in fields)delete fields[k];for(const f of h.folk())f.fray=0;if(d&&typeof d==='object')for(const id in d){const v=d[id];if(Array.isArray(v)&&v[0]>=0)book.set(id,{p:Math.min(RANKS[TOP].need,+v[0]),w:Math.max(0,v[1]|0)})}}
return{RANKS,init(o){h=o},rank,word,title,tally,progress,power,strike,guard,felled,survived,gain,gone,send,extra,update,pass,open,badge,save,load,of:entry}})();
