// Raids: bandits who come down the roads in threes, fours and fives, and the town watch who turn out to meet them.
// Both sides think for themselves. Nobody is scripted to win. h gives this file what it needs from the game.
// what they shout. Every line here has a recording in voices.js
const CRY={spot:['Bandits! To arms!','Raiders on the road!','To me! Bandits!'],wolf:['Wolf! Keep behind me!'],back:['I am hurt! Cover me!'],group:['With me! Together!','Hold here for the others!'],done:['That is the last of them.','They are running. Let them go.'],go:['Grab what you can!','In and out, quick!'],fight:['Get them!','You picked the wrong road!','Out of my way!'],there:['There! Get them!','Over there! After them!'],ring:['Get round behind!','Do not let them out!','Close in!'],lost:['Where did they go?','Spread out. Find them.'],idle:['Whose turn is it to cook?','This stew is mostly water.','My boots are wet again.','Keep that fire low.','Quiet tonight. I like quiet.','Somebody snores like a sawmill.'],flee:['Leave it! Run!','Too many! Go!']};
const WATCH_CRIES=['spot','wolf','back','group','done'],BANDIT_CRIES=['go','fight','there','ring','lost','flee','idle'];
const Raids=(W,h)=>{ // h: dist, find, clear, slide, pose, topple, say, log, banner, folk, npcs, wolves, hero, woundHero, hitWolf, hurt, cry, puff, spoils, thanks, day
const R=Math.random,PI=Math.PI,clamp=(v,a,b)=>v<a?a:v>b?b:v,pick=l=>l[R()*l.length|0],ang=(a,b)=>Math.atan2(b.x-a.x,b.z-a.z),off=(a,b)=>Math.abs(Math.atan2(Math.sin(a-b),Math.cos(a-b)));
let TOWN;
// five kinds of bandit. Iron mail, iron helms and iron swords, over whatever else they have picked up along the way
let LOOKS=[
 {id:'bandit1',boss:1,s:1.07,shield:0,look:{mail:0x4a4440,top:0x3a2a26,plate:0x57504a,pads:0x57504a,fur:1,cloak:0x5a1f1c,rag:.07,leg:0x2a2422,stern:1,jaw:1.4,nose:1.2,skin:0x9a6e54,hair:0x17110e,beard:0x17110e,beardL:.24,boot:0x2a1f18}},
 {id:'bandit2',flank:1,s:1,look:{top:0x3d3a30,guard:0x54402e,cloak:0x2f2b24,rag:.09,hood:0x35302a,mask:0x6a2a22,leg:0x2d2a26,skin:0x8a6248,stern:1,boot:0x33261c}},
 {id:'bandit3',s:1.03,shield:1,look:{mail:0x4d4742,top:0x43332a,helm:0x594f48,mask:0x3a3a34,leg:0x33302c,skin:0xa87c60,boot:0x2d221a}},
 {id:'bandit4',s:1.05,shield:1,look:{top:0x5a4632,guard:0x4a3a2c,pads:0x4a3a2c,leg:0x2f2620,stern:1,jaw:1.3,skin:0xb08468,beard:0x6a3a1c,beardL:.16,hair:0x6a3a1c,boot:0x33261c}},
 {id:'bandit5',flank:1,s:.98,look:{mail:0x45403c,top:0x34302c,cloak:0x3c3322,rag:.08,helm:0x4e4640,gaunt:1,leg:0x26221f,skin:0x7e5a44,boot:0x241b15}}];
// and the five who ride the desert. The same trades and the same voices, dressed for the sun, with curved swords
const DUNES=[
 {id:'bandit1',boss:1,s:1.06,shield:0,look:{coat:0x3a1c1a,coat2:0x8a6a3a,baggy:0x2a2420,sash:0x8a6a2a,turban:0x2a2226,jewel:0x8a2a2a,pads:0x5a5048,cloak:0x2a1a1a,rag:.05,stern:1,jaw:1.3,nose:1.2,skin:0x8a6248,hair:0x120d0b,beard:0x120d0b,beardL:.14,boot:0x2a1f18}},
 {id:'bandit2',flank:1,s:1,look:{robe:1,top:0x2e2a2c,trim:0x5a4a34,sash:0x6a2a22,scarf:0x2a2628,cord:0x6a4a2a,mask:0x2a2628,skin:0x7a5640,hair:0x120d0b,boot:0x33261c}},
 {id:'bandit3',s:1.03,shield:1,look:{scales:0x5a5450,baggy:0x3a3028,sash:0x4a3a2a,top:0x3a3230,casque:0x5a5450,gilt:0x6a5030,mask:0x4a2a24,skin:0x966c50,boot:0x2d221a}},
 {id:'bandit4',s:1.05,shield:1,look:{coat:0x4a4436,coat2:0x7a5a3a,baggy:0x332a24,sash:0x5a2a22,top:0x5a4a3a,scarf:0x6a5a44,cord:0x1c1614,mask:0x6a5a44,stern:1,jaw:1.3,skin:0x9a7054,beard:0x1a1210,beardL:.08,hair:0x1a1210,boot:0x33261c}},
 {id:'bandit5',flank:1,s:.98,look:{top:0x4a3a34,sleeve:0x7a5640,baggy:0x4a3a2a,sash:0x34403f,turban:0x5a4a3a,cloak:0x3a3024,rag:.08,mask:0x5a4a3a,skin:0x7a5640,boot:0x241b15}}];
const VALLEY=LOOKS;
const opening=([x,z])=>{for(let r=0;r<8;r+=.5)for(let a=0;a<6.3;a+=.5){const X=x+Math.cos(a)*r,Z=z+Math.sin(a)*r;if(W.free(X,Z))return{x:X,z:Z}}return{x,z}};
// the towns worth robbing: where the roads come in, what those roads are called, and who keeps something worth taking
const TOWNS=[{x:0,z:20,name:'Greywater',ways:[[24,-34],[-28,-33],[-41,12],[-30,30],[37,26]].map(opening),names:['north','north-west','west','south-west','east']},{x:33,z:428,name:'Thornmere',ways:[[2,398],[70,426],[44,466]].map(opening),names:['north','east','south']},,{x:350,z:292,name:'Saffra',ways:[[306,291],[347,240],[352,344]].map(opening),names:['west','north','south']}];TOWN=TOWNS[0];
const WARES={greta:'the inn\'s stores',garrick:'iron from the kiln',tilda:'the morning\'s fish',rowan:'the honey',ysolde:'the pedlar\'s stock',brannoc:'iron from the forge',maren:'the inn\'s stores',petra:'the day\'s bread',zahra:'the tea-house stores',idris:'steel from the kiln',samira:'a sack of saffron',karima:'the best of the brass',yusuf:'a week of dates'};
let pool=[],east=false;const pools=[pool,[]],gang=[];// raids are rare. Every two to three game days there is a CHANCE that one is on its way
const DAY=W.DAY,CHANCE=.2,quietDays=()=>(2+R())*DAY;let next=quietDays(),coming=false,raid=null,alarm=0,want=0;const camps=h.camps;
const watch=[];function enlist(f){if(watch.includes(f))return f;watch.push(f);f.max=f.hp=f.id==='hild'?46:40;f.hit=4;f.skill=.42;f.sp=4.5;f.shield=!!f.off;f.duty=duty;Object.defineProperty(f,'post',{configurable:true,get:()=>f.own?h.war().home:TOWNS[f.town||0]||h.war().home});f.cd=0;f.scan=R();return f}h.folk.filter(f=>f.watch).forEach(enlist);
// guards who came later, and those who have gone
let roll=0;function census(dt){if((roll-=dt)>0)return;roll=1;for(const f of h.folk)if(f.watch&&!watch.includes(f))enlist(f);for(let i=watch.length-1;i>=0;i--)if(watch[i].gone)watch.splice(i,1)}
// where somebody goes when they have nobody to fight: a camp, a road to rob, or the place a war is about
const idle=()=>raid.war?'hold':raid.lair?'camp':'march';

// ---- a camp with you nearby: the same people, at home. One stands watch, one walks the edge, the rest sit by the fire
function settle(C,dt){if(pool.length<LOOKS.length){if((want-=dt)<=0){stock();want=.7}return}
 for(const b of gang)b.m.root.visible=false;gang.length=0;raid={n:C.n,lost:0,yours:0,lair:C,from:C,way:'',mark:C,seen:false,got:0,t:0};hunt.on=false;const rest=pool.filter(b=>!b.boss).sort(()=>R()-.5).slice(0,C.n-1),seats=[...C.seats].sort(()=>R()-.5);
 [pool.find(b=>b.boss),...rest].forEach((b,j)=>{const role=j===1?'watch':j===3?'walk':'sit',a=C.ry+(role==='watch'?.25:R()*6.3),s=role==='sit'?seats.pop():spotNear(C,a,role==='watch'?6.2:7.5);fresh(b,s.x,s.z,role==='sit'?ang(s,C):ang(C,s));b.mode='camp';b.role=role;b.home=s;b.way0=a;b.wait=2+R()*5;gang.push(b)})}
const spotNear=(C,a,d)=>{for(let k=0;k<40;k++){const x=C.x+Math.sin(a+k*.17)*d,z=C.z+Math.cos(a+k*.17)*d;if(W.free(x,z))return{x,z}}return{x:C.x,z:C.z}};
function fresh(b,x,z,face){b.guard=1;b.max=b.hp=b.boss?30:20+(R()*5|0);Object.assign(b,{x,z,face,dead:0,gone:false,known:false,heavy:false,block:0,fall:0,st:'',foe:null,grudge:null,stun:0,cd:R(),way:null,re:0,loot:0,wait:0,jolt:0,angry:0,hush:0});b.m.mo=null;b.m.root.rotation.set(0,face,0);b.m.root.visible=true}
function atHome(b,dt){const C=raid.lair,s=b.home;b.wait-=dt;if(b.role==='walk'&&b.wait<=0&&h.dist(b,s)<1){b.way0+=.7+R()*.6;b.home=spotNear(C,b.way0,7.5);b.wait=3+R()*6}if(h.dist(b,b.home)>.45){travel(b,b.home,b.role==='sit'?1.7:1.4,dt,.35);return show(b,dt)}
 if(b.role==='sit'){b.face=ang(b,C);if(R()<dt*.03)say(b,CRY.idle);return h.pose(b.m,b.x,b.z,b.face,dt,{act:'sit',look:C})}b.face=ang(C,b)+Math.sin(raid.t*.35+b.s*9)*.7;show(b,dt,'stand',{free:false})}

// ---- blows
let clock=0;const quiet={w:0,b:0};const say=(e,l,odds=1)=>{const k=e.watch?'w':'b';if(R()>odds||(e.hush||0)>0||clock<quiet[k])return;quiet[k]=clock+2.2;e.hush=5;h.say(e,pick(l))};
function stagger(t,a,n){t.stun=.38;t.jolt=clamp(n/t.max,.1,.5)*8;t.ja=a;t.flinch=1;if(t.st==='swing')t.cd=.5;t.st=''}
// one fighter's blade reaches another. hero blows come through hit(), below
function land(f,t){const a=ang(f,t);if(t.hero)return h.woundHero(f,f.heavy);if(t.type==='wolf')return h.hitWolf(t,Drill.strike(f,1+Math.floor(R()*f.hit)),f);
 if(t.block>0){t.block=.25;t.jolt=1.6;t.ja=a;h.clang(t.x,t.z);f.cd+=.25;return}if(R()>.82){h.whoosh(t.x,t.z);return}hit(t,Drill.strike(f,1+Math.floor(R()*f.hit)),f)}
function hit(t,n,from){if(t.dead>0||t.down>0||t.mode==='yield')return;n=Drill.guard(t,n);const a=from.hero||from.x!==undefined?ang(from,t):t.face+PI;n=Arms.take(t,n,from);t.hp-=n;h.hurt(t,n);h.puff(t.x,W.ground(t.x,t.z)+1.1,t.z,.14);h.thud(t.x,t.z);if(from&&!from.dead)t.grudge=from;if(t.hp<=0)drop(t,from);else{stagger(t,a,n);h.yelp(t,n/t.max)}}
function drop(t,from){Drill.felled(from,t);h.yelp(t,2);t.st='';t.stun=0;t.block=0;if(raid&&raid.war&&t.type==='bandit'){t.dead=1e6;t.angry=0;t.fall=0;t.tip=R()<.5?-1:1;raid.lost++;if(from&&from.hero)raid.yours++;return h.war().fell(t,from)}if(t.type==='bandit'){t.dead=70;t.angry=0;t.fall=0;t.tip=R()<.5?-1:1;raid.lost++;if(from&&from.hero){raid.yours++;h.spoils(t)}const left=gang.filter(b=>!b.dead);if(left.length&&(left.length<=raid.n*.34||t.boss&&left.length<=raid.n*.5)){left.forEach(b=>b.mode='flee');say(pick(left),CRY.flee)}}
 else if(t.watch&&from&&from.type==='bandit')h.fallen().die(t);
 else{t.down=h.war().knocked();t.fall=0;t.hp=t.max;t.busy=false;if(!t.watch)return;h.log(`${t.name.split(',')[0]} is down. They will be back on their feet in a while.`,'r')}}

// ---- getting about
const step=(f,a,v,dt)=>h.slide(f,Math.sin(a)*v*dt,Math.cos(a)*v*dt);
function travel(f,to,v,dt,near=1){f.re=(f.re||0)-dt;const d=h.dist(f,to);if(d<near)return true;if(d<9&&h.clear(f.x,f.z,to.x,to.z)){f.way=null;f.face=ang(f,to);step(f,f.face,Math.min(v,d/dt),dt);return false}
 if(!f.way||f.re<=0||!f.way.length){f.way=h.find(to.x,to.z,Math.max(.5,near-.4),f.x,f.z);f.re=1.2+R()*.6;if(!f.way.length)return true}const p=f.way[0],q=h.dist(f,p);if(q<Math.max(.25,v*dt)){f.way.shift();return false}f.face=ang(f,p);if(!step(f,f.face,v,dt))f.re=0;return false}
function space(f,l,dt){for(const o of l)if(o!==f&&!o.dead&&!(o.down>0)){const a=f.x-o.x,b=f.z-o.z,d=Math.hypot(a,b);if(d<1.05&&d>.01)h.slide(f,a/d*dt*1.8,b/d*dt*1.8)}}
const show=(f,dt,act='',o={})=>{f.m.root.visible=true;h.pose(f.m,f.x,f.z,f.face,dt,{free:true,act,shield:f.shield,block:f.block>0?1:0,...o})};

// ---- sword against sword. l: everybody fighting on the same side
function duel(f,t,l,dt){const d=h.dist(f,t),to=ang(f,t),big=t.type==='wolf'?.1:0;let act='ready';f.cd-=dt;f.block=Math.max(0,(f.block||0)-dt);
 if(f.st==='swing'){f.t+=dt/f.tempo;if(f.t<.55)f.face=to;if(d>1.45&&f.t<.6)step(f,to,2.4,dt);if(!f.done&&f.t>=.63){f.done=true;h.whoosh(f.x,f.z);if(d<2.25&&off(f.face,to)<.8)land(f,t)}if(f.t>=1){f.st='';f.n=f.n?0:1;f.cd=(R()<.35?.12:.7+R()*1.1)*(f.boss?.8:1);f.away=R()<.5?.4:0}
  return show(f,dt,'slash',{t:Math.min(1,f.t),n:f.n})}
 if(t.hero&&f.type==='bandit'&&d<=6.5){if(prowl(f,t,d,to,dt))return}
 const crowd=l.filter(o=>o!==f&&o.foe===t&&!o.dead&&(o.st==='swing'||h.dist(o,t)<2.1)).length;
 // see the blow coming: put the shield up, or step out of the way. Each blow gets one chance
 const coming=t.st==='swing'&&t.foe===f&&t.t>.12&&t.t<.5||t.hero&&t.cut||t.type==='wolf'&&t.st==='crouch';if(coming&&!f.saw&&d<3){f.saw=true;if(R()<f.skill)f.shield?f.block=.55:f.away=.35}if(!coming)f.saw=false;
 if(f.block>0){f.face=to;return show(f,dt,'ready',{block:1})}
 if(d>4.2){const q=f.type==='bandit'&&t.hero?ahead(f,t,d):t;travel(f,q,t.hero?5.7:f.sp,dt,1.6);return show(f,dt,'')}
 f.face=to;f.side=f.side||(R()<.5?-1:1);if(R()<dt*.25)f.side*=-1;
 if(f.away>0){f.away-=dt;step(f,to+PI+f.side*.5,2.5,dt)}
 else if(crowd>1&&d<3.6){const w=d<2.7?to+PI:to+f.side*PI/2;step(f,w,1.5,dt)||(f.side*=-1)}
 else if(d>1.8+big)step(f,to+(d<2.8?f.side*.35:0),d>2.8?3.6:2.2,dt);
 else if(f.cd<=0){f.st='swing';f.t=0;f.done=false;f.heavy=f.boss&&R()<.45;f.tempo=f.heavy?1.15:f.boss?.76:.8+R()*.12;h.swing(f,f.tempo*.63,f.heavy);if(f.heavy)h.warn(f.x+Math.sin(to)*1.5,f.z+Math.cos(to)*1.5,f.tempo*.63)}
 else if(R()<.7)step(f,to+f.side*PI/2,.9,dt)||(f.side*=-1);
 show(f,dt,act)}
// ---- hunting you as a team. hunt: what the gang knows, which they share by shouting. {on, x, z: where you were last seen, lost: seconds since}
const hunt={on:false,x:0,z:0,lost:0,look:0,deal:0,beat:0};
// rain, snow and fog hide you as well as they hide everybody else
const sees=(b,p)=>{const x=W.wx||{rain:0,snow:0,fog:0},d=h.dist(b,p)*(1+.35*x.rain+.25*x.snow+.7*x.fog);return d<6||d<(hunt.on?22:15)&&(hunt.on||off(b.face,ang(b,p))<1.25)&&h.clear(b.x,b.z,p.x,p.z)};
// the quick ones cut you off: they run for where you will be, not where you are
function ahead(f,t,d){const k=f.flank?Math.min(1.6,d/6):.25,r=d>7?(f.flank?4:1.5):2.4,a=f.slot??0,x=t.x+t.vx*k+Math.sin(a)*r*(f.flank?1:.4),z=t.z+t.vz*k+Math.cos(a)*r*(f.flank?1:.4);return W.free(x,z)?{x,z}:t}
// everybody takes a side of you, shields in front and the quick ones behind. Then they come in two at a time, from different sides
function deal(p,l){const n=l.length,at=l.map((_,i)=>p.face+i*2*PI/n+(n===2?.35:0));let best=null,bs=1e9;const go=(i,used,s,o)=>{if(s>=bs)return;if(i===n){bs=s;best=o;return}for(let j=0;j<n;j++)if(!(used>>j&1)){const back=Math.cos(at[j]-p.face)<-.2,c=off(at[j],ang(p,l[i]))+(l[i].flank?back?0:1.1:back?.8:0);go(i+1,used|1<<j,s+c,[...o,j])}};go(0,0,0,[]);l.forEach((b,i)=>b.slot=at[best[i]])}
function command(p,dt){const l=gang.filter(b=>!b.dead&&!b.gone&&b.mode!=='flee'&&b.mode!=='yield');if(!l.length||!p.playing){hunt.on=false;return}if(aside()){raid.stalk=false;return}
 hunt.look-=dt;if(hunt.look<=0){hunt.look=.25;const who=l.find(b=>sees(b,p));if(who){if(!hunt.on){hunt.on=true;h.say(who,pick(CRY.there));who.hush=5;who.face=ang(who,p);if(!raid.seen){raid.seen=true;h.banner('Bandits','They have seen you',2.6);h.log(`${raid.n} bandits have spotted you, and they are hunting as a pack. Run for the watch, or stand and fight.`,'r')}}hunt.lost=0;hunt.x=p.x;hunt.z=p.z}}
 if(!hunt.on)return;hunt.lost+=dt;if(hunt.lost>11||h.dist(l[0],p)>48){hunt.on=false;l.forEach(b=>{if(b.foe&&b.foe.hero){b.foe=null;b.mode=idle();b.way=null}});if(raid.lair)raid.seen=false;return}if(hunt.lost>2.2&&!hunt.told){hunt.told=true;say(pick(l),CRY.lost)}if(hunt.lost<1)hunt.told=false;
 const on=l.filter(b=>b.foe&&b.foe.hero);hunt.deal-=dt;if(on.length&&hunt.deal<=0){hunt.deal=.8;deal(p,on);if(on.length>2&&on.every(b=>h.dist(b,p)<8))say(on.find(b=>b.boss)||on[0],CRY.ring,.18)}
 hunt.beat-=dt;if(hunt.beat<=0&&on.length){const near=on.filter(b=>h.dist(b,p)<4.2&&!(b.stun>0)&&b.st!=='swing').sort((a,b)=>(a.last||0)-(b.last||0));if(near.length){const a=near[0],b=near.slice(1).sort((x,y)=>off(y.slot,a.slot)-off(x.slot,a.slot))[0];for(const q of[a,on.length>2?b:null])if(q){q.turn=1.5;q.cd=q===a?0:.22;q.last=raid.t}hunt.beat=on.length>3?1.15:on.length>1?1.5:1}else hunt.beat=.2}}
// waiting for a turn: keep to your side of the ring, and keep moving. Gives back true while waiting
function prowl(f,t,d,to,dt){if((f.turn||0)>0){f.turn-=dt;if(gang.filter(b=>b!==f&&!b.dead&&b.st==='swing'&&b.foe&&b.foe.hero).length<2)return false}const a=ang(t,f),e=Math.atan2(Math.sin((f.slot??a)-a),Math.cos((f.slot??a)-a)),r=2.75+.25*Math.sin(raid.t*1.7+f.s*40),b=a+clamp(e,-.75,.75),g={x:t.x+Math.sin(b)*r,z:t.z+Math.cos(b)*r},q=h.dist(f,g);f.face=to;if(q>.18)step(f,ang(f,g),Math.min(q*3,Math.abs(e)>.9||d>4?5:3),dt);show(f,dt,'ready');return true}
// the parts of a turn that both sides share. Gives back true when somebody is too busy being hit to do anything else
function shaken(f,dt){f.hush=Math.max(0,(f.hush||0)-dt);f.flinch=Math.max(0,(f.flinch||0)-dt*2.5);if(f.jolt>.1){step(f,f.ja,f.jolt,dt);f.jolt*=Math.exp(-dt*8)}if(f.stun>0){f.stun-=dt;show(f,dt,'reel',{t:1-f.stun/.38});return true}return false}

// ---- bandits
// the next bandit to be dressed. Usually this has been done a little at a time long before anyone meets them
let dressing=null,packed=false;const dressUp=k=>[0,1,2,3,4].map(i=>ms=>{if(k!==east||pool.length>i)return true;dressing||=W.person({...LOOKS[i].look,s:LOOKS[i].s,later:1});if(!dressing.base(ms))return false;stock();return true}),warm=dressUp(false);
// which of the two lots is about: the valley's, or the riders of the desert. It changes when you go over the pass, never in the middle of a fight
const here=c=>c.x>176===east,tents=()=>camps.live().filter(here);
function cross(k){if(raid||gang.length||k===east)return;for(const b of pool)b.m.root.visible=false;east=k;dressing=null;pool=pools[k?1:0];LOOKS=k?DUNES:VALLEY;if(k&&!packed){packed=true;h.queue(dressUp(true))}}
// the riders have got down off their camels, one to each spot, and they have seen you. C stands for the place, as a camp does
function ambush(C,spots){while(pool.length<LOOKS.length)stock();gang.length=0;raid={n:C.n,lost:0,yours:0,lair:C,from:C,way:'',mark:C,seen:true,got:0,t:0};const p=h.hero();pool.slice(0,C.n).forEach((b,j)=>{const s=spots[j];fresh(b,s.x,s.z,ang(s,p));b.mode='camp';b.role='watch';b.home=s;b.way0=0;b.wait=9;gang.push(b)});Object.assign(hunt,{on:true,lost:0,x:p.x,z:p.z,look:0,deal:0,beat:.6});return raid}
function stock(){const L=LOOKS[pool.length],m=dressing||W.person({...L.look,s:L.s});dressing=null;east?W.held(m.hand,'sword','scimitar',L.boss?0xb0b4b4:0x92918c,L.boss?0x9a7a3a:0x5a4630):W.held(m.hand,'blade',L.boss?0xa4a9ab:0x8d8f90,0x4a3a2c,L.boss?1.12:1);if(L.shield)east?W.held(m.off,'shield',0x5a4632,0x8a6a3a,1):W.held(m.off,'shield',0x3c2c22,0x6b6966);m.root.visible=false;W.scene.add(m.root);pool.push({...L,m,look:L.look,kind:'foe',type:'bandit',name:L.boss?'Bandit leader':'Bandit',lv:L.boss?5:3,h:1.2,r:.9,acc:L.boss?.66:.58,hit:L.boss?6:5,xp:L.boss?60:32,skill:L.boss?.6:.45,sp:4.3,shield:!!L.shield,dead:1})}
// your own town is one of the places they may come to, once there is anything in it
const yours=()=>{const q=h.war().home_();if(q)TOWNS[2]=q;else delete TOWNS[2]};// nobody on watch has seen them, but they are among the houses by now, and somebody who lives there shouts for the guards
function outcry(){const b=gang.find(b=>!b.dead&&!b.gone&&h.dist(b,raid.mark)<17);if(!b)return;raid.seen=true;alarm=60;for(const o of gang)o.known=true;h.bell(TOWN);const near=h.folk.filter(f=>!f.watch&&!f.child&&!f.hidden&&!(f.down>0)&&h.dist(f,b)<30)[0];if(near)h.say(near,'Bandits! Where is the watch?');if(h.dist(TOWN,h.hero())<110)h.banner('Bandits',`in ${TOWN.name}`,3);h.log(`Bandits are among the houses in ${TOWN.name}. Somebody is ringing the bell.`,'r')}
let raids=0;function begin(n,from){yours();const near=c=>TOWNS.reduce((a,b)=>h.dist(a,c)<h.dist(b,c)?a:b),home=near(h.hero()),C=tents().sort((a,b)=>(near(b)===home)-(near(a)===home)||h.dist(a,home)-h.dist(b,home))[0];TOWN=C?near(C):home;const gw=h.walls().ways(TOWNS.indexOf(TOWN)),ENTRIES=gw||TOWN.ways,NAMES=gw?gw.map(g=>g.name):TOWN.names;n=n||clamp(raids?3+(R()*3|0):3,1,C?C.n:5);raids++;coming=false;next=quietDays();while(pool.length<LOOKS.length)stock();const hero=h.hero(),far=ENTRIES.map((e,i)=>i).filter(i=>h.dist(ENTRIES[i],hero)>24),i=from??(far.length?far:[0]).sort((a,b)=>C?h.dist(ENTRIES[a],C)-h.dist(ENTRIES[b],C):0)[0],e=ENTRIES[i%ENTRIES.length],marks=h.npcs.concat(h.folk).filter(p=>WARES[p.id]&&TOWNS[p.town||0]===TOWN&&!W.away(p.x)),mark=marks.length&&!TOWN.mark?pick(marks):TOWN.mark||{x:TOWN.x,z:TOWN.z};
 for(const b of gang)b.m.root.visible=false;gang.length=0;raid={n,lost:0,yours:0,camp:C,from:e,way:NAMES[i%NAMES.length],mark,wares:WARES[mark.id]||'the takings',seen:false,got:0,t:0,stalk:h.dist(hero,TOWN)<75&&(h.dist(hero,TOWN)>24||R()<.35)};hunt.on=false;const rest=pool.filter(b=>!b.boss).sort(()=>R()-.5).slice(0,n-1);
 [pool.find(b=>b.boss),...rest].forEach((b,j)=>{let x=e.x,z=e.z;for(let k=0;k<30;k++){const X=e.x+(R()-.5)*5,Z=e.z+(R()-.5)*5;if(W.free(X,Z)&&gang.every(o=>Math.hypot(o.x-X,o.z-Z)>1)){x=X;z=Z;break}}fresh(b,x,z,ang(e,mark));b.mode='march';b.wait=j*.35;gang.push(b)});return raid}
// a raid that is none of your business: somebody else's war, or bandits in a town that is not yours while you have men with you. They stay out of it, and nobody touches you or them, until you strike one of the raiders. Alone, bandits still come for you
const aside=()=>!!raid&&!raid.lair&&!raid.joined&&!hunt.on&&(raid.war?h.war().bystander():watch.some(g=>g.lead&&!(g.down>0))&&!Realm.yours(TOWNS.indexOf(TOWN)));
const foesOf=b=>{const p=h.hero(),out=aside(),l=watch.filter(g=>!g.enemy&&!(out&&g.lead)&&!(g.down>0)&&!g.hidden&&(!raid.war||h.war().within(g))&&h.dist(g,b)<(raid.war?20:g.busy?14:8));if(raid.war)l.push(...h.war().prey(b));if(p.playing&&hunt.on&&h.dist(p,b)<45)l.push(p);return l};
function choose(f,l,mates){let best=null,bs=1e9;for(const t of l){const n=mates.filter(o=>o!==f&&o.foe===t&&!o.dead).length,v=h.dist(f,t)+n*2.6-(t===f.foe?1.5:0)-(f.grudge===t||f.grudge&&f.grudge.hero&&t.hero?2:0)-(t.type==='bandit'&&t.foe&&t.foe.hero?1.5:0)+(t.watch||t.hero||t.type?0:5);if(v<bs){bs=v;best=t}}return best}
function bandit(b,dt){
 if(b.dead){b.dead-=dt;b.fall=Math.min(1,b.fall+dt*1.9);h.topple(b.m,b.x,b.z,b.face,dt,b.fall,b.tip);if(b.dead<=0){b.dead=1e9;b.m.root.visible=false}return}
 if(b.gone){b.m.root.visible=false;return}if(shaken(b,dt))return;space(b,gang,dt);b.scan=(b.scan||0)-dt;
 const p=h.hero();b.angry=b.foe?2:0;
 if(b.mode!=='flee'&&b.mode!=='yield'&&b.scan<=0){b.scan=.3+R()*.2;b.foe=choose(b,foesOf(b).filter(g=>!h.walls().apart(g,b)),gang);if(b.foe&&b.mode!=='fight'){b.mode='fight';say(b,CRY.fight,.6)}else if(!b.foe&&b.mode==='fight')b.mode=raid.war||raid.lair?idle():b.loot>0?'flee':'march'}
 if(b.mode==='fight'&&b.foe){if(b.foe.hero)b.foe=p;if(b.foe.hero&&hunt.lost>1.6){const q={x:hunt.x+Math.sin(b.slot||0)*(1+hunt.lost),z:hunt.z+Math.cos(b.slot||0)*(1+hunt.lost)};if(travel(b,W.free(q.x,q.z)?q:hunt,5,dt,1.4))b.face+=dt*2.2;return show(b,dt,'')}if(b.foe.down>0||b.foe.hero&&!p.playing){b.foe=null;b.st=''}else return duel(b,b.foe,gang,dt)}
 b.st='';b.block=0;
 // folk who can get out of the way do
 if(!raid.war)for(const f of h.folk)if(!f.watch&&!f.ride&&!(f.down>0)&&!f.hidden&&!(f.flee>0)&&h.dist(f,b)<7){f.flee=2.2+R();f.fear=b;h.war().scare(f)}
 if(b.mode==='camp')return atHome(b,dt);if(b.mode==='hold')return h.war().hold(b,dt);if(b.mode==='yield')return h.war().yielded(b,dt);
 if(b.mode==='march'){if((b.wait-=dt)>0)return show(b,dt);if(h.walls().batter(b,raid.stalk&&raid.t<90?p:raid.mark,dt,travel,show))return;if(travel(b,raid.stalk&&raid.t<90?p:raid.mark,h.dist(b,TOWN)<16?3.6:raid.stalk?3.8:2.7,dt,2.6)&&!(raid.stalk&&raid.t<90)){b.mode='loot';b.loot=.01;b.face=ang(b,raid.mark);say(b,CRY.go,.7)}return show(b,dt)}
 if(b.mode==='loot'){b.loot+=dt;show(b,dt,'pick',{t:b.loot*2.2+4,free:false});if(b.loot>9){raid.got++;b.mode='flee';say(b,CRY.flee,.5)}return}
 if(b.mode==='flee'&&raid.lair){const a=ang(p,b),y=4.8;b.face=a;step(b,a,y,dt)||step(b,a+1.2,y,dt)||step(b,a-1.2,y,dt);show(b,dt);if(h.dist(b,p)>30||(b.wait+=dt)>14)b.gone=true;return}
 if(b.mode==='flee'){const out=aside(),w=watch.concat(p.playing&&!out?[p]:[]).find(g=>!(g.down>0)&&!(out&&g.lead)&&h.dist(g,b)<1.6);if(w&&R()<dt*.8){b.foe=w}const done=travel(b,raid.from,b.loot>8?4.4:5,dt,2.5);show(b,dt);if(done||h.dist(b,TOWN)>33&&h.dist(b,p)>26){b.gone=true;b.m.root.visible=false}}}

// ---- the watch. Gives back true while somebody is on duty and should not get on with their ordinary day
function threats(f){const night=1-h.day(),see=26-11*night,l=f.lead&&aside()?[]:gang.filter(b=>!b.dead&&!b.gone&&b.mode!=='yield'&&(h.dist(b,f)<see||raid.war&&h.war().called(f)||alarm>0&&b.known&&f.post===TOWN&&h.dist(b,TOWN)<30&&60-alarm>h.dist(f,b)/18));if(l.length)for(const b of l)if(h.dist(b,f)<see)b.known=true;
 if(!l.length&&raid&&raid.war)l.push(...h.war().spoil(f));if(!l.length||f.foe&&f.foe.type==='wolf'){const p=h.hero();for(const w of h.wolves)if(!w.dead&&(f.escort||h.dist(w,f.post)<33)&&(h.dist(w,f)<9||w.angry>0&&h.dist(w,f)<15&&h.dist(w,p)<8))l.push(w)}return l}
// marching with you. slot 1 to 4: two and two behind your shoulders. Anybody left far behind catches up out of sight
function follow(f,dt){if(h.war().order(f,dt))return true;const p=h.hero();if(W.away(p.x)||!p.playing)return show(f,dt),true;const a=p.face+PI+(f.lead%2?.55:-.55),r=2.1+1.5*(f.lead-1>>1),q={x:p.x+Math.sin(a)*r,z:p.z+Math.cos(a)*r},d=h.dist(f,p);
 if(d>42){for(let k=0;k<20;k++){const b=p.face+PI+(R()-.5)*1.6,x=p.x+Math.sin(b)*17,z=p.z+Math.cos(b)*17;if(W.free(x,z)&&h.clear(x,z,p.x,p.z)){f.x=x;f.z=z;f.way=null;f.m.mo=null;break}}}
 const v=d>14?8.6:d>6?6.9:Math.max(2.2,Math.min(6.4,Math.hypot(p.vx,p.vz)+1));if(h.dist(f,q)>(f.halt?1.3:.5)&&d>1.5){f.halt=false;travel(f,W.free(q.x,q.z)?q:p,v,dt,.45)}else{f.halt=true;f.face=p.face}space(f,watch,dt);show(f,dt);return true}
// going home: off down the road, and then back at their post
function homeward(f,dt){f.leave-=dt;const d=h.dist(f,f.post);if(d<45){f.leave=0;const j=f.jobs[f.ji];f.path=h.find(j[0],j[1],.05,f.x,f.z);return false}const a=ang(f,f.post);f.face=a;step(f,a,3.4,dt)||step(f,a+1.2,3.4,dt)||step(f,a-1.2,3.4,dt);show(f,dt);if(f.leave<=0&&(h.dist(f,h.hero())>30||f.leave<-14)){const j=f.jobs[f.ji];f.x=j[0];f.z=j[1];f.leave=0;f.path=[];f.m.mo=null}return true}
function duty(f,dt,busy){if(f.enemy)return true;if(busy)return false;if(f.lead&&h.war().flee(f,dt)||f.lead&&!f.busy&&h.war().ram(f,dt))return true;if(f.leave&&!f.busy)return homeward(f,dt);f.scan-=dt;if(!f.busy&&f.scan>0)return f.lead?follow(f,dt):false;
 if(f.scan<=0){f.scan=.35+R()*.2;const l=threats(f);f.near=l;if(l.length&&!f.busy){f.busy=true;f.path.length=0;f.way=null;f.rest=false;W.held(f.m.hand,f.held||'blade',0x9aa4ab,0x8a7340);const b=l.find(t=>t.type==='bandit');if(f.lead){if(b)say(f,raid&&raid.war?CRY.fight:CRY.spot)}else if(b&&!raid.seen){raid.seen=true;alarm=60;h.bell(TOWN);h.say(f,pick(CRY.spot));f.hush=6;if(h.dist(TOWN,h.hero())<110)h.banner('Bandits',`on the ${raid.way} road`,3);h.log(`${f.name.split(',')[0]} of the ${TOWN.name} watch has seen ${raid.n} bandits on the ${raid.way} road. The watch is turning out.`,'r')}else if(!b&&l[0].type==='wolf')say(f,CRY.wolf)}f.foe=choose(f,l,watch);if(l.length)f.idle2=0}
 if(!f.busy)return f.lead?follow(f,dt):false;if(shaken(f,dt))return true;space(f,watch,dt);
 // hurt: get clear of it, catch your breath, come back
 if(f.hp<f.max*.3&&!f.rest&&!(raid&&raid.war)&&watch.some(g=>g!==f&&g.busy&&!(g.down>0))){f.rest=true;say(f,CRY.back)}if(f.rest){f.hp=Math.min(f.max,f.hp+dt*2.2);if(f.hp>f.max*.65)f.rest=false;const n=(f.near||[]).filter(t=>!t.dead).sort((a,b)=>h.dist(a,f)-h.dist(b,f))[0];if(n&&h.dist(n,f)<8){f.face=ang(n,f);step(f,f.face,4.2,dt)||step(f,f.face+1.3,4,dt);show(f,dt)}else show(f,dt,'ready');return true}
 const t=f.foe;if(!t||t.dead||t.gone){f.st='';f.block=0;f.foe=null;f.idle2=(f.idle2||0)+dt;show(f,dt,'ready');if(f.idle2>2.5){f.busy=false;f.hp=Math.min(f.max,f.hp+4);if(!f.lead&&!f.leave){const j=f.jobs[f.ji];f.path=h.find(j[0],j[1],.05,f.x,f.z)}}return true}
 // one against several is a bad bargain: wait for company, unless somebody needs help this moment
 const mates=watch.filter(g=>g!==f&&!(g.down>0)&&h.dist(g,f)<9).length,odds=t.type==='bandit'?gang.filter(b=>!b.dead&&!b.gone&&h.dist(b,f)<14).length:0,p=h.hero(),pressing=gang.some(b=>b.mode==='loot')||h.dist(t,f)<4.5||p.playing&&t.foe&&t.foe.hero;
 if(!mates&&odds>2&&!pressing){const g=watch.filter(g=>g!==f&&!(g.down>0)&&g.busy).sort((a,b)=>h.dist(a,f)-h.dist(b,f))[0];if(g&&h.dist(g,f)<40){say(f,CRY.group,.4);if(travel(f,g,f.sp,dt,2.4)){f.face=ang(f,t);show(f,dt,'ready')}else show(f,dt);return true}}
 duel(f,t,watch,dt);return true}
function update(dt){const p=h.hero();if(!p.playing)return;census(dt);if(!W.away(p.x))cross(p.x>176);clock+=dt;alarm=Math.max(0,alarm-dt);for(const f of watch)if(!f.busy&&f.hp<f.max)f.hp=Math.min(f.max,f.hp+dt*.8);
 if(!raid){next-=dt;if(h.riders())return;const C=!(coming&&next<6)&&tents().find(c=>h.dist(c,p)<62);if(C){settle(C,dt);return}if(!coming&&next<=24){if(tents().length&&R()<CHANCE)coming=true;else next=quietDays()+24}if(coming){if(pool.length<LOOKS.length&&next<24-pool.length*4)stock();if(next<=0)begin()}return}
 raid.t+=dt;command(p,dt);if(!raid.seen&&!raid.lair&&!raid.war)outcry();if(raid.lair&&!raid.over&&!hunt.on&&h.dist(raid.lair,p)>78){raid.lair.n=gang.filter(b=>!b.dead&&!b.gone).length;gang.forEach(b=>{b.m.root.visible=false;if(b.bar){b.bar.remove();b.bar=null}});gang.length=0;raid=null;return}if(raid.t>200&&!raid.over&&!raid.lair&&!raid.war)for(const b of gang)if(!b.dead&&!b.gone){if(b.mode!=='flee'){b.mode='flee';b.foe=null}else if(raid.t>280&&h.dist(b,p)>18)b.gone=true} // nobody robs a town all day
 for(const b of gang)bandit(b,dt);if(!raid)return;if(raid.war)return;
 if(!raid.over&&gang.every(b=>b.dead||b.gone)){raid.over=true;raid.end=raid.t+20;if(raid.lair){raid.lair.n=0;h.cleared(raid.lair,tents().length);return}if(raid.camp&&(raid.camp.n-=raid.lost)<=0){raid.camp.n=0;h.log('Nobody is left at the camp they came from.','g')}const g=watch.find(f=>f.busy);if(g)say(g,CRY.done);h.log(raid.got?`The bandits got away with ${h.robbed(TOWNS.indexOf(TOWN),raid.got)||`some of ${raid.wares}`}.`:raid.lost===raid.n?`Every one of the bandits is down. ${TOWN.name} is quiet again.`:'The bandits have been driven off empty-handed.',raid.got?'r':'g');if(raid.yours&&TOWN!==TOWNS[2])h.thanks(raid.yours);raid.end=raid.t+20;alarm=0}
 if(raid.over&&raid.t>raid.end&&!gang.some(b=>b.dead>0&&b.dead<1e8&&h.dist(b,p)<14)){gang.forEach(b=>{b.m.root.visible=false;if(b.bar){b.bar.remove();b.bar=null}});gang.length=0;raid=null}}
// your sword on a bandit, after the game has worked out how hard it lands
function blow(b,n){if(b.mode==='yield')return;const p=h.hero();b.grudge=p;if(raid){raid.joined=1;if(raid.war)h.war().join()}hunt.on=true;hunt.lost=0;hunt.x=p.x;hunt.z=p.z;if(b.mode==='march'||b.mode==='loot'||b.mode==='camp'||b.mode==='hold'){b.mode='fight';b.foe=p}if(b.block>0&&off(b.face,ang(b,p))<1.1){b.block=.2;b.jolt=2.5;b.ja=ang(p,b);h.clang(b.x,b.z);h.hurt(b,0);return}if(b.heavy&&b.st==='swing'&&b.t>.35&&(n<b.hp?n=Math.min(b.hp-1,Drill.guard(b,n)):0,true)&&n<b.hp){n=Arms.take(b,n,p);b.hp-=n;h.hurt(b,n);h.thud(b.x,b.z);return}hit(b,n,p)}
// a wolf's bite on one of the watch
function maul(f,w){if(f.block>0){h.clang(f.x,f.z);return}if(R()<.65)hit(f,1+Math.floor(R()*w.hit),w)}
// you went down: they lose interest in you, and get on with the raid
function lose(){hunt.on=false;for(const b of gang)if(b.foe&&b.foe.hero){b.foe=null;b.mode=idle();b.way=null}if(raid)raid.stalk=false}
function clear(){gang.forEach(b=>{b.m.root.visible=false});gang.length=0;raid=null;next=quietDays();coming=false;alarm=0;for(const f of watch){f.busy=false;f.hp=f.max;f.guard=1;f.foe=null}}
// a war: o.gang fights as one side, and the watch, whoever marches with you and you yourself as the other. warfare.js decides who and why
function wage(o){for(const b of gang)b.m.root.visible=false;gang.length=0;alarm=0;raid={n:o.gang.length,lost:0,yours:0,war:o,from:o.from,way:'',mark:o.spot,seen:true,got:0,t:0};gang.push(...o.gang);Object.assign(hunt,{on:false,lost:0,look:0,deal:0,beat:.6});return raid}
// n: seconds until the bandits may think of coming again
function peace(n){for(const b of gang)if(b.bar){b.bar.remove();b.bar=null}gang.length=0;raid=null;alarm=0;hunt.on=false;next=Math.max(next,n||0);coming=false;for(const f of watch)if(f.foe){f.foe=null;f.st=''}}
return{aside,bell:t=>h.bell(t),wage,peace,enlist,fresh,travel,show,space,ang,CRY,say,warm,update,blow,maul,lose,hunt,gang,watch,begin,hit,clear,ambush,cross,get LOOKS(){return LOOKS},stock,get pool(){return pool},get raid(){return raid},get next(){return next},set next(v){next=v},call(){if(!tents().length)return null;if(raid)return false;if(!coming){coming=true;next=22}return true}}};
