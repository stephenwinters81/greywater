// Theft, and what is done about it. Now and then somebody who is hungry, unpaid or simply tempted takes something from a stall or a pocket, in plain
// sight, and runs. The sheriff and the guards run after them, and so may you. In a town of yours you decide what happens to whoever is caught; the
// same goes for quarrels between neighbours. In towns that are not yours you can steal as well, and be caught at it.
// Nothing here makes or loses coins or goods: what is taken always comes from somebody, and always ends up with somebody. Children never steal,
// and are never chased or punished. Nobody is hurt.
// Justice(W, h). h: life, npcs, towns, estate, econ, seats, walls, family, newcomers, find, clear, pose, hero, hour, say2, say, talkTo, log, banner, near (in
// the open air), talking, busy, raided, taken (belongs to a raid), crouch, count, take, give, deed, wait (busy with something), save, panel, close
const Justice=(()=>{
const any=(...l)=>()=>l[Math.random()*l.length|0],pick=l=>l[Math.random()*l.length|0];
Object.assign(BIO,{sheriff:'Sheriff in the player’s own town. Calm, careful with words, writes everything down. Has an office in the meeting house, to the left of the door. Runs after thieves, looks into quarrels, and brings both to the player, who decides. Settles what is left waiting for more than a day. Does not enjoy punishing people and thinks a hungry thief needs a loaf first.'});
const LAW=[['gentle','Gentle','Feed the hungry, let the rest off with a word.'],['fair','Fair','What was taken goes back, or is worked off.'],['strict','Strict','A fine for everybody, and work for those who cannot pay.']];
// quarrels. a and b: what each of them says. clue: what the sheriff found, if a is right and if b is right. n: what it is worth in coins
const ROWS=[
 {what:'a borrowed spade',n:4,a:'I lent out a good spade, and it came back with a split handle.',b:'It was split when I got it. I said so at the time.',clue:['The split is fresh. The wood inside is still white.','The split is old and grey, and somebody has tied string round it once already.'],cry:['That spade was whole!','It was firewood with a blade on it!']},
 {what:'a missing hen',n:5,a:'My speckled hen is in that yard over there. I would know her anywhere.',b:'She has been mine since she was an egg.',clue:['The hen walked straight home to the first one’s yard when I put her down.','Two neighbours remember her as a chick, in the second one’s yard.'],cry:['That is my hen!','She does not even know you!']},
 {what:'a wall in the wrong place',n:6,a:'That garden wall has moved a whole step on to my side.',b:'It stands where it always stood. The weeds have moved.',clue:['There is a row of old footing stones, one step back from the wall.','I dug at the foot of it. The moss goes all the way down.'],cry:['One whole step!','Walls do not walk!']},
 {what:'a day’s work',n:6,a:'I worked the whole day, and I was promised coins for it.',b:'Half a day. The other half was a nap.',clue:['Three people saw the first one at work until dusk.','There is a dent in the hay the size of a sleeping person. It is quite deep.'],cry:['A whole day, I worked!','I could hear you snoring!']},
 {what:'a pot of honey',n:4,a:'I paid for a full pot of honey. Half of it was water.',b:'It was good honey when it left my hands.',clue:['I tried the honey. It pours like soup.','There is a ladle by the first one’s bucket, and it is sticky.'],cry:['Water! I paid for water!','I know what honey is!']},
 {what:'a coat left at the tavern',n:7,a:'I hung up my coat, and that one walked out in it.',b:'I have had this coat for years. It has my elbows.',clue:['The first one told me what was in the pocket before I looked. It was there.','It fits the second one like a skin. The first could not do it up.'],cry:['Take off my coat!','It has my elbows!']},
 {what:'a broken window',n:5,a:'A stone came through my shutter, and I saw who threw it.',b:'I was throwing it at a crow. Somebody else must have hit the shutter.',clue:['There is one hole, one stone, and no crow.','I found a second stone, from the other side. The first one never saw who threw that.'],cry:['Look at my shutter!','It was the crow’s fault!']},
 {what:'a loan nobody wrote down',n:8,a:'I lent out eight coins in the spring, and I want them back.',b:'I paid them back in the summer. In front of people.',clue:['I asked those people. None of them saw anything paid.','Two people at the tavern remember the coins on the table.'],cry:['Eight coins! I counted them!','And I counted them back!']}];
const SPOTTED=['Stop! Thief!','Thief! Stop them!','Hey! Put that back!'],HUFF=['Stop there!','You will only get tired!','Come back here!'],GOT=['All right, all right! I give up.','Stop, I cannot run any more.','Fine. You have me.'];
const HARD=['You cannot sneeze in this town without a fine.','Mind what you do. They are strict here now.','I keep my hands in my pockets these days.'],SOFT=['Take what you like here. Nobody minds.','I count my loaves twice now.','Somebody ought to keep better order.'];

return(W,h)=>{
// rulers.js gives the sheriff a few words of their own to begin with; these replace them
Object.assign(HELLO,{sheriff:any('Sit down, if you like. The chair is for whoever is in trouble, but it is a good chair.','I write everything down. It saves arguing later.','The office is on the left as you come in. Mind the rail.')});
ASK.sheriff=[['What does a sheriff do here?',()=>'Runs, mostly. Somebody takes a loaf, somebody shouts, and I run. Then I write it down, and you tell me what is to be done about it.'],['Why do people steal?',()=>'Because they are hungry, or nobody has paid them. Now and then because the loaf was there and nobody was looking. Feed them and pay them, and I would have very little to do.'],['Where do you live?',()=>'I have a cot at the meeting house. Somebody should be there at night.']];
const R=Math.random,D=W.DAY,{sin,cos,PI}=Math,clamp=W.clamp,gap=(a,b)=>Math.hypot(a.x-b.x,a.z-b.z),near=(q,d)=>gap(q,h.hero())<d,P=n=>`${n} coin${n===1?'':'s'}`,END=['Goodbye.',0];
const folk=id=>h.life().folk.find(f=>f.id===id),person=id=>folk(id)||h.npcs().find(n=>n.id===id),town=f=>f.town||0,first=f=>f?f.name.replace(/^Old /,'').split(/[ ,]/)[0]:'Somebody';
const T=t=>h.towns.TOWN[t],exiled=()=>typeof Realm!=='undefined'&&Realm.exiled(2),yours=t=>t===2?h.estate().open()&&(typeof Realm==='undefined'||Realm.yours(2)&&!exiled()):typeof Realm!=='undefined'&&Realm.yours(t);
const live=t=>!T(t).off&&(t!==2||h.estate().open()),war=t=>h.raided(t)||typeof Realm!=='undefined'&&!!Realm.war&&Realm.war.t===t;
const sheriff=()=>folk('sheriff'),hall=()=>{const s=h.seats();return s&&s.up(2)&&s.at(2)||null},office=()=>yours(2)&&!!sheriff()&&!!hall();

// ---- saved
// law: 0 gentle, 1 fair, 2 strict. fear: how much people mind the law, -2 to 3. cases: {who, t, k: 'food' or 'coins', n: how much, v: from whom, back: it has been given back, hungry, st: 'held' or 'sought', age}
// row: a quarrel waiting to be judged {i, a, b, r: who is right, age, out}. work: {id: days still to be worked}. want: what each town would have from you, {n, k, q, cool}
const fresh=()=>({next:D*(1+R()),quarrel:D*(1.5+R()*2),law:1,fear:0,cases:[],row:null,work:{},want:[null,null,null,null],spared:{},told:null,log:[]});
let n=fresh(),raid=null;// raid: a theft going on now
const note=t=>{n.log.unshift(t);n.log.length=Math.min(n.log.length,6)};
const caseOf=id=>n.cases.find(c=>c.who===id&&c.st==='held'),WORTH={food:3,coins:1},worth=c=>Math.max(1,Math.round(c.n*WORTH[c.k])),goods=c=>c.k==='coins'?P(c.n):c.n===1?'a loaf’s worth of food':'an armful of food';

// ---- whose coins and goods. economy.js has pockets for everybody; without them only traders hold anything, and the rest is kept here
const bits=new Map(),E=()=>h.econ()||{};
const purse={of(f){const e=E();return Math.floor(e.pocket?e.pocket(f):f.id in(e.PURSE||{})?e.n.w[f.id]:bits.get(f.id)||0)},
 take(f,q){const e=E();q=Math.min(Math.floor(q),purse.of(f));if(!(q>0))return 0;if(e.take)return e.take(f,q);if(f.id in(e.PURSE||{}))e.n.w[f.id]-=q;else bits.set(f.id,purse.of(f)-q);return q},
 give(f,q){const e=E();if(!(q>0))return;if(e.give)e.give(f,q);else if(f.id in(e.PURSE||{}))e.n.w[f.id]+=q;else bits.set(f.id,purse.of(f)+q)}};
// coins for a town: the purse at the meeting house in yours, what is held for you in one you have taken, and otherwise the town's own
const treasury=(t,q)=>{if(!(q>0))return;if(t===2)return void h.estate().earn(q,'fines');const e=E();if(e.credit)e.credit(t,q);else if(e.n&&e.n.t[t])e.n.t[t].p+=q};
let mix={};// what the last armful from your own market was made of
function shelf(t,q,m){if(t===2){const s=h.estate().E.stock;if(q<0){let left=-q;mix={};for(const k of['bread','veg']){const c=mix[k]=Math.min(left,Math.floor(s[k]));s[k]-=c;left-=c}return-q-left}if(m)for(const k in m)s[k]+=m[k];else s.veg+=q;return q}
 const o=E().n&&E().n.t[t];if(!o)return 0;const was=o.s.food;if(E().lift)E().lift(t,'food',q);else o.s.food=clamp(was+q,5,100);return Math.abs(o.s.food-was)}
const store=t=>t===2?Math.floor(h.estate().E.stock.veg)+Math.floor(h.estate().E.stock.bread):E().n&&E().n.t[t]?E().n.t[t].s.food-5:0;
const hungry=f=>{const e=E(),t=town(f);if(e.hungry)return!!e.hungry(f);return e.food?e.food(t)<.5:false},unpaid=f=>{const e=E(),t=town(f);if(e.unwaged)return e.unwaged(f)>1;const o=e.n&&e.n.t[t];return t===2?!!(e.unpaid&&e.unpaid(2)):!!o&&o.p<e.LAND[t].day*.3};
if(E().pot)E().pot('justice',()=>raid&&raid.has&&raid.k==='coins'?raid.n:0);

// ---- who might
const trader=e=>e.id in(E().PURSE||{}),way=e=>e.kind==='npc'?e.ry:e.face;
const fit=f=>f&&f.kind==='folk'&&!f.child&&!f.watch&&!f.ruler&&!f.serve&&!f.keep&&!f.desk&&!f.passing&&!f.magic&&!f.place&&!f.ride&&!f.asks&&!f.off_&&!f.gone&&!f.enemy&&!f.hire&&!f.staff&&!f.pack&&f.id!=='treasurer'&&f.id!=='godric'&&!trader(f);
const idle=f=>!f.law&&!f.guest&&!f.bed&&!f.away&&!f.errand&&!f.busy&&!f.taxed&&!f.dodge&&!f.trip&&!f.toil&&!f.crew&&!f.hidden&&!f.lead&&!(f.down>0)&&!(f.fall>0)&&!(f.flee>0)&&!h.busy(f)&&h.talking()!==f;
const able=f=>fit(f)&&idle(f)&&f.x<900,seen=f=>f&&!f.hidden&&!f.bed&&!(f.down>0)&&f.x<900;
const people=t=>h.life().folk.filter(f=>town(f)===t),guards=t=>people(t).filter(f=>f.watch&&!f.rs&&!f.enemy&&!f.lead&&!f.foe&&!f.guest&&!f.busy&&!f.errand&&!f.law&&!f.hire&&!f.rout&&seen(f)&&!(f.flee>0));
// how likely a theft is, in a day
function odds(t){const l=people(t).filter(fit);if(!l.length)return 0;const a=l.filter(hungry).length/l.length,b=l.filter(unpaid).length/l.length;return(.08+.42*Math.min(1,a*1.6)+.25*Math.min(1,b*1.6))*Math.exp(-.35*(yours(t)?n.fear:0))*Math.max(.65,1-.05*guards(t).length)}
function culprit(t){const l=people(t).filter(f=>able(f)&&!(n.spared[f.id]>0)&&!n.work[f.id]&&!n.cases.some(c=>c.who===f.id)&&!(n.row&&(n.row.a===f.id||n.row.b===f.id)));return l.map(f=>({f,v:(hungry(f)?3:0)+(unpaid(f)?1.5:0)+R()*2-Math.min(1,purse.of(f)/20)})).sort((a,b)=>b.v-a.v).map(q=>q.f)[0]||null}

// ---- what there is to take: {x, z: where to stand, k, n, v: whose, name}
const opening=(x,z,r=3)=>{for(let q=0;q<r;q+=.3)for(let i=0;i<(q?12:1);i++){const X=x+sin(i*.52)*q,Z=z+cos(i*.52)*q;if(W.free(X,Z))return{x:X,z:Z}}return null};
function targets(t,f){const l=[],need=hungry(f);
 if(t===2)for(const b of h.estate().built('market')){if(store(2)<3)continue;for(const x of[-1.95,1.95]){const c=h.towns.at(b,x,-.5),s=h.towns.at(b,x,.9),p=opening(s.x,s.z,1.5);if(p)l.push({...p,at:c,k:'food',n:2+(R()*2|0),v:'',name:'the market'})}}
 else for(const e of[...h.npcs(),...people(t)]){if((e.town||0)!==t||e===f||!trader(e)||!seen(e)||e.magic||e.path&&e.path.length)continue;const a=way(e)+(R()<.5?1.9:-1.9),p=opening(e.x+sin(a)*1.1,e.z+cos(a)*1.1,1.4);if(!p||gap(p,e)>2)continue;const o=TRADE[e.id],food=o&&Object.keys(o.sell).some(k=>Worth.SHELF[k]==='food');if(food&&store(t)>12)l.push({...p,at:e,k:'food',n:2+(R()*2|0),v:e.id,name:first(e)});if(!need&&purse.of(e)>=6)l.push({...p,at:e,k:'coins',n:Math.min(12,3+(purse.of(e)*(.1+R()*.2)|0)),v:e.id,name:first(e)})}
 // somebody who stands about with coins in their pocket
 if(!need||!l.length)for(const e of people(t)){if(e===f||!fit(e)||!idle(e)||e.path.length||purse.of(e)<5)continue;const p=opening(e.x-sin(e.face)*.9,e.z-cos(e.face)*.9,.8);if(p)l.push({...p,at:e,k:'coins',n:Math.min(8,2+(purse.of(e)*.3|0)),v:e.id,name:first(e)})}
 return need&&l.some(q=>q.k==='food')?l.filter(q=>q.k==='food'):l}

// ---- being looked after from here
function claim(f,law){f.busy=1;f.errand='justice';f.law=law;f.sat_=0;f.path=[];if(f.guest&&f.guest.of&&f.guest.of.send)f.guest.of.send(f);else W.held(f.m.hand)}
function release(f){if(!f||!f.law)return;f.law=null;f.busy=f.errand=undefined;f.path=[];W.held(f.m.hand);if(f.gone||f.down>0||f.guest)return;const j=f.jobs&&(f.jobs[f.ji||0]||f.jobs[0]);if(j){W.held(f.m.hand,j[5]||f.held||undefined);f.path=h.find(j[0],j[1],.05,f.x,f.z);f.wait=5}}
function show(f,dt,act,o){f.t+=dt;const s=near(f,80);f.m.root.visible=s;if(s)h.pose(f.m,f.x,f.z,f.face,dt,{t:f.t,act,...o})}
const turn=(f,p)=>{f.face=Math.atan2(p.x-f.x,p.z-f.z)};
// 1 there, 0 on the way, -1 no way there. every: how often to look for the way again, for somebody who moves
function walk(f,p,r,dt,v,every=0){const a=f.law;a.re=(a.re||0)-dt;if(!a.to||gap(a.to,p)>.6&&(a.re<=0||!f.path.length)){if(gap(f,p)<r)return 1;a.to={x:p.x,z:p.z};a.re=every;a.m=0;f.path=gap(f,p)<9&&h.clear(f.x,f.z,p.x,p.z)?[{x:p.x,z:p.z}]:h.find(p.x,p.z,Math.max(.1,r*.6),f.x,f.z)}
 if(gap(f,p)<Math.max(.15,r))return f.path=[],1;if(f.path.length){h.life().walk(f,dt,v);show(f,dt,'');return 0}if(a.m++<4){f.path=h.find(p.x,p.z,Math.max(.1,r*.6),f.x,f.z);if(f.path.length)return 0}return gap(f,p)<r+1?1:-1}
const hear=(f,d=26)=>near(f,d)&&!h.talking()&&h.near(),speak=(f,t,d)=>{if(hear(f,d))h.say2(f,t)};
const inTown=t=>near(T(t),(T(t).out||58)+30);

// ---- a theft, from the first look round to the end of the chase. raid: {f, t, st: 'go', 'lurk', 'grab', 'run' or 'caught', q: the target, k, n, has, s: seconds, on: whoever runs after them}
function begin(t,f=culprit(t)){if(!f||raid)return false;const l=targets(t,f);if(!l.length)return false;const q=pick(l);const a=Math.atan2(q.x-q.at.x,q.z-q.at.z),p=opening(q.x+sin(a)*2.4,q.z+cos(a)*2.4,2);if(!p)return false;
 raid={f,t,q,k:q.k,n:q.n,v:q.v,p,st:'go',s:0,has:0,on:[],hungry:hungry(f),wait:0};claim(f,{st:'thief'});return true}
const around=(f,d)=>[...people(town(f)),...h.npcs().filter(e=>(e.town||0)===town(f))].filter(e=>e!==f&&seen(e)&&!e.child&&!e.beast&&gap(e,f)<d);
// somebody worth being careful of
const minder=f=>guards(raid.t).some(g=>gap(g,f)<5)||h.near()&&near(f,4)&&!h.crouch();
function thief(f,dt,talk){const r=raid;if(!r||r.f!==f){release(f);return}r.s+=dt;
 if(r.st==='caught'){show(f,dt,'stand',{look:r.on[0]||h.hero()});return}
 if(talk){show(f,dt,'chat',{look:h.hero()});return}
 if(r.st==='go'){const w=walk(f,r.p,.4,dt,1.35);if(w<0||r.s>90)return drop();if(w){r.st='lurk';r.s=0}return}
 // looks one way, then the other. With a guard or you close by, they think better of it
 if(r.st==='lurk'){const b=Math.atan2(r.q.at.x-f.x,r.q.at.z-f.z);f.face=b+(r.s%3.4<1.4?1.15:r.s%3.4<2.8?-1.15:0);show(f,dt,'stand');if(minder(f)){r.wait+=dt;if(r.wait>14){if(hear(f,9))h.say2(f,'Nice day. I was just looking.');n.spared[f.id]=.6;return drop()}return}if(r.s>7){r.st='grab';r.s=0;r.g=0}return}
 if(r.st==='grab'){if(!r.g){const w=walk(f,r.q,.25,dt,1.8);if(w<0||r.s>12||gap(r.q.at,r.q)>2.6)return drop();if(w){r.g=.001;turn(f,r.q.at)}return}
  r.g+=dt;show(f,dt,'pick',{t:r.g*2.2+4});if(r.g>1.3)grabbed();return}
 if(r.st==='run')flee(f,dt)}
function drop(){const r=raid;raid=null;if(!r)return;for(const g of r.on)release(g);release(r.f)}
function grabbed(){const r=raid,f=r.f,v=r.v&&person(r.v);r.n=r.k==='coins'?v?purse.take(v,r.n):0:Math.round(shelf(r.t,-r.n));if(!(r.n>0))return drop();r.mix=mix;r.has=1;r.st='run';r.s=0;r.c=0;W.held(f.m.hand,'basket');
 const l=around(f,15).sort((a,b)=>gap(a,f)-gap(b,f)),w=l.find(e=>e.id===r.v)||l[0];r.saw=!!w||near(f,18);
 if(w){turnTo(w,f);if(near(w,60)&&!h.talking()&&h.near())h.say2(w,pick(SPOTTED))}
 if(h.near()&&near(f,70)){h.banner('Thief!',`${first(f)} is running off with ${r.k==='coins'?'somebody’s coins':'food from '+r.q.name}`,3);h.log(`${first(f)} has taken ${goods(r)} from ${r.q.name}. Run into them to catch them, or leave it to the ${r.t===2&&office()?'sheriff':'watch'}.`,'r')}
 if(r.saw){const l=guards(r.t).sort((a,b)=>gap(a,f)-gap(b,f)).slice(0,2),a=r.t===2&&office()?sheriff():null;for(const g of l)if(gap(g,f)<55){claim(g,{st:'chase'});r.on.push(g)}if(a&&!a.bed&&!a.law&&!a.enemy&&!(a.down>0)&&h.talking()!==a){claim(a,{st:'chase'});r.on.unshift(a)}}}
const turnTo=(e,f)=>{if(e.kind==='npc'){e.face=Math.atan2(f.x-e.x,f.z-e.z)}};
// away from whoever is coming, to somewhere out of the middle of the town
function hideout(f){const c=T(raid.t),l=[...raid.on,...(h.near()?[h.hero()]:[])];let best=null,bs=-1e9;for(let i=0;i<14;i++){const a=R()*2*PI,d=26+R()*22,x=c.x+sin(a)*d,z=c.z+cos(a)*d;if(!W.free(x,z))continue;const v=Math.min(40,...l.map(g=>gap(g,{x,z})))+Math.min(24,gap(f,{x,z}))-l.reduce((s,g)=>{const u=Math.atan2(x-f.x,z-f.z)-Math.atan2(g.x-f.x,g.z-f.z);return s+(gap(g,f)<14&&cos(u)>.5?18:0)},0);if(v>bs){bs=v;best={x,z}}}return best}
function flee(f,dt){const r=raid,p=h.hero();r.c-=dt;if(!r.to||!f.path.length&&r.c<=0){r.to=hideout(f);r.c=1.2;r.legs=(r.legs||0)+1;f.path=r.to?h.find(r.to.x,r.to.z,.6,f.x,f.z):[]}
 // quick at first, and soon out of breath
 const v=r.s<7?4.9:r.s<16?4:3.3;f.path.length?h.life().walk(f,dt,v):0;show(f,dt,f.path.length?'':'stand');
 if(h.near()&&near(f,1.35)&&!h.talking())return caught(null);
 const chased=r.on.some(g=>g.law&&gap(g,f)<16)||h.near()&&near(f,14);if(r.s>(chased?55:26)||!f.path.length&&r.legs>1&&!chased)away()}
function chase(g,dt,talk){const r=raid;if(!r||!r.on.includes(g)){release(g);return}const f=r.f;if(talk){show(g,dt,'chat',{look:h.hero()});return}
 if(r.st==='caught'){if(gap(g,f)>1.8){walk(g,f,1.5,dt,2.4,.8);return}turn(g,f);show(g,dt,'chat',{look:f});return}
 if(gap(g,f)<1.3)return caught(g);g.law.cry=(g.law.cry??1+R()*3)-dt;if(g.law.cry<0){g.law.cry=6+R()*5;speak(g,pick(HUFF),34)}
 if(walk(g,f,1.1,dt,g.id==='sheriff'?4.7:4.8,.7)<0){g.law.lost=(g.law.lost||0)+dt;show(g,dt,'stand');g.law.to=null;if(g.law.lost>4){r.on=r.on.filter(q=>q!==g);release(g)}}}
// by: a guard, the sheriff, or null when it was you
function caught(by){const r=raid,f=r.f,v=r.v&&person(r.v);r.st='caught';r.ran=r.s;r.s=0;r.by=by;f.path=[];W.held(f.m.hand);if(by)turn(f,by);else turn(f,h.hero());speak(f,pick(GOT));
 if(r.k==='coins'){if(v)purse.give(v,r.n);else treasury(r.t,r.n)}else shelf(r.t,r.n,r.mix);r.has=0;
 const mine=yours(r.t),who=by?first(by):'You';if(inTown(r.t)&&(!by||near(f,90)))h.log(`${who} caught ${first(f)}, and ${goods(r)} went back to ${r.q.name}.`,'g');
 if(mine){n.cases.push({who:f.id,t:r.t,k:r.k,n:r.n,v:r.v,name:r.q.name,back:1,hungry:r.hungry?1:0,st:'held',age:0,you:by?0:1});note(`${first(f)} took ${goods(r)} from ${r.q.name}, and was caught.`);if(inTown(r.t))h.log(r.t===2&&office()?`It is for you to say what happens now. ${first(f)} will be in the sheriff’s office by day.`:`It is for you to say what happens now. Talk to ${first(f)}.`,'b')}
 else{if(!by)h.deed(r.t,4,`${T(r.t).name} thanks you for stopping a thief.`)}h.save()}
function away(){const r=raid,f=r.f,mine=yours(r.t);if(r.k==='coins')purse.give(f,r.n);r.has=0;raid=null;for(const g of r.on)release(g);release(f);n.spared[f.id]=3;
 if(inTown(r.t))h.log(r.saw?`${first(f)} got away with ${goods(r)}.`:`Somebody has taken ${goods(r)} from ${r.q.name}.`,'r');
 if(mine){n.cases.push({who:f.id,t:r.t,k:r.k,n:r.n,v:r.v,name:r.q.name,back:0,hungry:r.hungry?1:0,st:'sought',age:0,due:.4+R()*.8,saw:r.saw?1:0});note(`${goods(r)[0].toUpperCase()+goods(r).slice(1)} went missing from ${r.q.name}${r.saw?`. ${first(f)} ran off with it`:', and nobody saw who took it'}.`)}h.save()}

// ---- the sheriff looks into it
function search(days){for(const c of[...n.cases]){c.age+=days;if(!folk(c.who)||!yours(c.t)){n.cases.splice(n.cases.indexOf(c),1);continue}
 if(c.st==='sought'&&c.age>c.due){const found=R()<(c.t===2&&office()?c.saw?.95:.6:c.saw?.6:.15);if(!found){n.cases.splice(n.cases.indexOf(c),1);note(`Nobody could say who took ${goods(c)} from ${c.name}.`);if(inTown(c.t))h.log(`Nobody could find out who took ${goods(c)} from ${c.name}.`);continue}c.st='held';c.age=0;note(`${first(folk(c.who))} took ${goods(c)} from ${c.name}, and has owned up.`);if(inTown(c.t))h.log(`${c.t===2&&office()?'Osbert has':'The watch has'} found out who took ${goods(c)} from ${c.name}: ${first(folk(c.who))}. It is for you to say what happens now.`,'b')}
 else if(c.st==='held'&&c.age>1)byLaw(c)}}
// what is done when you leave it to somebody else
function byLaw(c){const f=folk(c.who);let k=c.hungry&&n.law<2&&store(c.t)>=3?'feed':n.law===0?'off':n.law===1?c.back?'work':purse.of(f)>=worth(c)?'pay':'work':purse.of(f)>=fineOf(c)/2?'fine':'work';const t=settle(c,k);if(inTown(c.t))h.log(`${c.t===2&&office()?'Osbert':'The watch'} has settled it without you: ${t}`,'b')}
const fineOf=c=>worth(c)*2+2;
const mood=v=>{n.fear=clamp(n.fear+v,-2,3)};
// carries out what was decided, and says in a sentence what that was
function settle(c,k){const f=folk(c.who),nm=first(f);let t='';n.cases=n.cases.filter(q=>q!==c);n.spared[c.who]=k==='feed'?6:k==='off'?1.5:4;free(f);
 if(k==='off'){mood(-.8);t=`${nm} was let off.`}
 if(k==='feed'){const q=Math.round(shelf(c.t,-3));mood(-.1);t=`${nm} was hungry, and was given ${q>1?'food':'what little there was'} from the stores.`}
 if(k==='pay'){const q=purse.take(f,worth(c)),v=c.v&&person(c.v);if(v)purse.give(v,q);else treasury(c.t,q);mood(.2);t=`${nm} paid back ${P(q)}.`}
 if(k==='fine'){const q=purse.take(f,fineOf(c));treasury(c.t,q);mood(.9);t=`${nm} paid a fine of ${P(q)}.`}
 if(k==='work'){n.work[c.who]=1;mood(.35);t=`${nm} is sweeping the town for a day.`}
 if(k==='go'){mood(1.5);t=`${nm} was sent away.`;const fam=h.newcomers();fam.part(f,c.t)}
 note(t);h.save();return t}
const canGo=c=>{const f=folk(c.who);if(!f||!h.family().loose(f)||h.family().with(f).length>1)return false;return c.t===2?!!h.estate().E.who.find(w=>w[0]===f.id):h.towns.S[c.t].new.some(i=>'new'+i===f.id)};

// ---- waiting in the office. By day whoever is held sits in the chair across from the sheriff; at night they sleep at home like everybody else
const CHAIR={x:-2.75,z:4.62,f:0,office:'dock'},host=()=>h.seats()&&h.seats().host,sitting=f=>!!f.guest&&f.guest.seat&&f.guest.seat.office==='dock';
function free(f){if(f&&sitting(f)&&f.guest.of.send)f.guest.of.send(f)}
function keep(now){const q=h.hour(),on=office()&&!war(2)&&q>=8.2&&q<17.2,l=n.cases.filter(c=>c.st==='held'&&c.t===2),c=l[0];
 for(const f of people(2))if(sitting(f)&&f.guest.st!=='out'&&(!on||!c||c.who!==f.id)&&h.talking()!==f)free(f);
 if(!on||!c)return;const f=folk(c.who);if(!f||!idle(f)||people(2).some(sitting))return;const w=h.seats().at(2).door;f.guest={of:host(),t:2,st:'to',seat:{...CHAIR},n:0};f.sat=false;W.held(f.m.hand);f.path=[];
 if(now){f.guest.st='in';f.sat=true;const s=h.seats().ROOM;f.x=s.x+CHAIR.x;f.z=s.z+CHAIR.z}else f.path=h.find(w.x,w.z,.3,f.x,f.z)}

// ---- working it off: sweeping, one patch after another, from morning to late afternoon
function sweeping(f,dt,talk){const a=f.law;if(!n.work[f.id]||war(town(f))||h.hour()>17.5||h.hour()<8){release(f);return}if(talk){show(f,dt,'chat',{look:h.hero()});return}
 if(!a.p||a.left<=0){const c=town(f)===2?h.estate().DOOR:T(town(f));for(let i=0;i<30&&!(i&&a.new);i++){const u=R()*2*PI,d=4+R()*12,x=c.x+sin(u)*d,z=c.z+cos(u)*d;if(W.free(x,z)&&W.free(x+.6,z)&&W.free(x,z+.6)&&!h.taken(x,z,1)){a.p={x,z};a.new=1}}a.new=0;a.left=16+R()*12;a.to=null;if(!a.p){release(f);return}W.held(f.m.hand,'broom')}
 const w=walk(f,a.p,.3,dt,1.25);if(w<0){a.left=0;return}if(w){a.left-=dt;a.f=(a.f??R()*6)+dt*.12;f.face=a.f;show(f,dt,'sweep')}}

// ---- two neighbours who cannot agree. They stand in front of the meeting house and argue until somebody decides
function brew(){const t=2,s=hall();if(!s||!office()||n.row||n.cases.length)return false;const l=people(t).filter(f=>able(f)&&!n.work[f.id]).sort(()=>R()-.5);if(l.length<2)return false;const a=l[0],b=l.find(f=>f!==a&&!h.family().with(a).includes(f));if(!b)return false;
 let i=R()*ROWS.length|0;if(i===n.last)i=(i+1)%ROWS.length;n.last=i;n.row={i,a:a.id,b:b.id,r:R()<.5?0:1,age:0};gather();h.log(`${first(a)} and ${first(b)} are at the meeting house, arguing about ${ROWS[i].what}. They want you to settle it.`,'b');h.save();return true}
function gather(){const q=n.row,s=hall();if(!q||!s)return;[q.a,q.b].forEach((id,i)=>{const f=folk(id);if(!f||f.law||!idle(f))return;const o=s.spot,p=opening(o.x+cos(s.ry)*(i?.75:-.75),o.z-sin(s.ry)*(i?.75:-.75),1.5)||o;claim(f,{st:'row',i,p})})}
function arguing(f,dt,talk){const q=n.row;if(!q||war(2)||h.hour()>17||h.hour()<8.5){release(f);return}const o=folk(f.law.i?q.a:q.b);if(talk){show(f,dt,'chat',{look:h.hero()});return}
 if(!walk(f,f.law.p,.25,dt,1.45))return;if(o&&gap(o,f)<5)turn(f,o);show(f,dt,'chat',{look:o||null});
 if(f.law.i===0&&o&&o.law&&gap(o,f)<4){f.law.c=(f.law.c??2)-dt;if(f.law.c<0){f.law.c=11+R()*7;const[a,b]=ROWS[q.i].cry;speak(f,a,18);f.law.k=2.6;f.law.b=b}if(f.law.k>0&&(f.law.k-=dt)<=0)speak(o,f.law.b,18)}}
// k: 0 for the first, 1 for the second, 2 split, 3 send both home
function judge(k){const q=n.row,r=ROWS[q.i],l=[folk(q.a),folk(q.b)];n.row=null;for(const f of l)release(f);n.quarrel=D*(3+R()*3);let paid=0;if(k<2&&l[0]&&l[1]){paid=purse.take(l[1-k],r.n);purse.give(l[k],paid)}
 if(l[0]&&l[1]){const right=first(l[q.r]);n.told={k,ok:k===q.r?1:0,right,what:r.what};note(k<2?`You decided for ${first(l[k])} about ${r.what}${paid?`, and ${first(l[1-k])} paid ${P(paid)}`:''}.`:k===2?`${first(l[0])} and ${first(l[1])} were told to share the loss over ${r.what}.`:`${first(l[0])} and ${first(l[1])} were sent home, still arguing about ${r.what}.`)}
 if(k===3)mood(-.3);h.save();return{l,paid}}
// what came of it, a day later
function aftermath(){const q=n.told;if(!q)return;n.told=null;if(q.k>2)return;const t=q.k===2?`it was ${q.right} who was right about ${q.what}. Sharing the loss kept the peace`:q.ok?`${q.right} was telling the truth about ${q.what}. You judged it well`:`it was ${q.right} who was telling the truth about ${q.what}. People have noticed`;note(`Afterwards it came out: ${t}.`);if(!q.ok&&q.k<2)mood(-.4);if(inTown(2)&&office())h.log(`Osbert has heard more: ${t}.`,q.ok?'g':'')}

// ---- what is said. word() changes the first thing somebody says to you, and offers() adds what you can say back
function word(t,e,root){if(!root||!e)return t;const id=e.id,c=caseOf(id),q=n.row;
 if(e.law&&e.law.st==='stop'){const w=n.want[town(e)];return w?`Stop there. You took ${w.k?'something that is not yours':'coins that are not yours'}, and people saw you. That is ${P(w.n)}, and we say no more about it.`:t}
 if(raid&&raid.f===e)return raid.st==='caught'?'I know. I know. I will put it back.':raid.st==='run'?'Let me go!':'Me? I am only looking.';
 if(q&&yours(2)&&(id===q.a||id===q.b)){const r=ROWS[q.i];return id===q.a?r.a:r.b}
 if(c&&yours(c.t))return c.hungry?`I took it. I had not eaten, and it was there. I am not proud of it.`:pick(['I took it. I do not have a good reason. I wish I had.','It was there, and nobody was looking. Then everybody was.']);
 if(n.work[id])return'I am sweeping. All of it, they said. Do you know how much of it there is?';
 if(id==='sheriff'&&yours(2)){const l=n.cases.filter(c=>c.t===2),a=l.find(c=>c.st==='held');if(q)return`${first(folk(q.a))} and ${first(folk(q.b))} are outside, shouting about ${ROWS[q.i].what}. They want a word from you.`;if(a)return`I have ${first(folk(a.who))} here, over ${goods(a)} from ${a.name}. ${a.hungry?'Hungry, if you ask me. ':''}What do you want done?`;if(l.length)return`Somebody has had ${goods(l[0])} from ${l[0].name}. I am asking around. Give me a day.`}
 return t}
function ruling(c){const f=folk(c.who);if(!f||!n.cases.includes(c))return h.say('That has been settled already.',[END]);const w=worth(c),has=purse.of(f),fine=Math.min(fineOf(c),has),nm=first(f),o=[],me=k=>()=>{if(!n.cases.includes(c))return h.say('That has been settled already.',[END]);const t=settle(c,k);h.log(t,'g');h.say(REPLY[k](),[END])},self=h.who()&&h.who().id===c.who;
 const REPLY=self?{off:()=>'Really? Thank you. I mean it. Thank you.',feed:()=>'You are giving me food? I thought you were going to shout. Thank you.',pay:()=>'That is fair. Here it is.',fine:()=>'That hurts. I suppose it is meant to.',work:()=>'A day with a broom. I have had worse days.',go:()=>'Then I will get my things. I am sorry it went like this.'}
  :{off:()=>'Let off. I will write that down, and hope for the best.',feed:()=>'Good. A full belly keeps better order than I do.',pay:()=>'Fair enough. I will see it is counted out.',fine:()=>'A fine it is. I will take it over to the purse.',work:()=>'I will find the broom.',go:()=>'As you say. I will walk along to the edge of town.'};
 if(c.hungry&&store(c.t)>=3)o.push(['You were hungry. Take some food from the stores.'.replace('You were',self?'You were':'They were').replace('Take',self?'Take':'Give them'),me('feed')]);
 o.push([self?'I will let you off this once.':'Let them off this once.',me('off')]);
 if(!c.back&&has>0)o.push([`Pay back what it was worth (${P(Math.min(w,has))})`,me('pay')]);
 if(fine>0)o.push([`A fine of ${P(fine)}, for the town${has<fineOf(c)?' (all they have)':''}`,me('fine')]);
 o.push(['A day of sweeping the town.',me('work')]);
 if(canGo(c))o.push([self?'You cannot stay here any longer.':'Send them out of the town.',()=>h.say(self?'You mean for good?':'For good? I will do it, but I want to hear it twice.',[['Yes. For good.',me('go')],['No. Let me think again.',()=>ruling(c)]])]);
 h.say(`${self?'I':nm} took ${goods(c)} from ${c.name}. ${c.back?'It has all gone back.':c.k==='food'?'It has been eaten.':'It has not gone back.'} ${self?'What happens to me now?':'What do you want done?'}`,[...o,['I will decide later.',0]])}
function hearing(){const q=n.row;if(!q)return h.say('That has been settled already.',[END]);const r=ROWS[q.i],a=folk(q.a),b=folk(q.b),A=first(a),B=first(b),bye=k=>()=>{if(!n.row)return hearing();const o=judge(k);h.log(k<2?`You decided for ${first(o.l[k])}.${o.paid?` ${first(o.l[1-k])} pays ${P(o.paid)}.`:''}`:k===2?`You told ${A} and ${B} to share the loss.`:`You sent ${A} and ${B} home.`,'g');const me=h.who()&&h.who().id;h.say(k===3?'Well. That was a long walk for nothing.':k===2?'Half each. Nobody is happy, so it must be fair.':me===(k?q.b:q.a)?'Thank you. I knew you would see it.':me===(k?q.a:q.b)?'If that is what you think. I do not have to like it.':'I will tell them. Better coming from you, but I will tell them.',[END])};
 h.say(`${A} says: ${r.a} ${B} says: ${r.b}`,[['What did the sheriff find?',()=>h.say(`Osbert wrote it down: ${r.clue[q.r]}`,[[`${A} is right.`,bye(0)],[`${B} is right.`,bye(1)],['Share the loss between you.',bye(2)],['Go home, both of you.',bye(3)],['I will think about it.',0]])],[`${A} is right.`,bye(0)],[`${B} is right.`,bye(1)],['I will think about it.',0]])}
const LIKE=()=>n.fear>1.4?'People are afraid of the law here. There is less stealing, and more muttering.':n.fear<-1?'People have stopped minding the law. Things go missing.':'People mind the law, and nobody grumbles much about it.';
function offers(id){const o=[],e=person(id);if(!e)return o;const t=town(e),w=n.want[t],c=caseOf(id);
 if(e.watch&&w&&!yours(t)){const kit=w.k&&h.count(w.k)>0,half=Math.max(1,Math.ceil(w.n/2)),clear=()=>{n.want[t]=null;release(e);h.save()};
  o.push([`Here is the fine (${P(w.n)}).`,()=>{const have=h.count('coins');if(have<w.n){if(!have)return h.say('With what? Come back when you have it. We will not forget.',[['I will.',()=>refuse(t,e,1)]]);h.take('coins',have);treasury(t,have);w.n-=have;h.save();return h.say(`That is ${P(have)} of it. Bring the other ${w.n} when you have them.`,[['I will.',()=>refuse(t,e,1)]])}h.take('coins',w.n);treasury(t,w.n);clear();h.say('Then we are straight. Keep your hands to yourself.',[END])}]);
  if(kit)o.push([`Take it back, and half the fine (${P(half)}).`,()=>{if(h.count('coins')<half)return h.say('That is not half. Not even nearly.',[['I will come back.',()=>refuse(t,e,1)]]);h.take(w.k);shelf(t,1);h.take('coins',half);treasury(t,half);clear();h.say('Good. That was the sensible thing to do.',[END])}]);
  if(e.law&&e.law.st==='stop')o.push(['You will have to catch me.',()=>{refuse(t,e);h.close()}])}
 if(c&&yours(c.t))o.push(['About what you took.',()=>ruling(c)]);
 if(n.row&&yours(2)&&(id===n.row.a||id===n.row.b))o.push(['Let me hear both of you.',hearing]);
 if(id==='sheriff'&&yours(2)){if(n.row)o.push([`About ${ROWS[n.row.i].what}.`,hearing]);for(const c of n.cases.filter(c=>c.t===2&&c.st==='held').slice(0,3))o.push([`About ${first(folk(c.who))}.`,()=>ruling(c)]);
  o.push(['What has been going on?',()=>h.say(`${n.log.length?n.log.slice(0,3).join(' '):'Nothing at all. I have been sharpening the quill.'} ${LIKE()}`,[END])]);
  o.push([`When I am away, be ${LAW[n.law][0]}. Change that?`,()=>h.say('What you leave for more than a day, I settle myself. How do you want it done?',[...LAW.map(([,a,b],i)=>[`${a}. ${b}`,()=>{n.law=i;h.save();h.say(['Gentle, then. I hope they deserve it.','Fair. I can do fair.','Strict. They will not thank either of us.'][i],[END])}]),['Leave it as it is.',0]])])}
 return o}
// for free conversation: what this person knows about it
function about(e){const c=caseOf(e.id),q=n.row,l=[];if(raid&&raid.f===e)l.push(raid.st==='caught'?'They have just been caught stealing, and are ashamed.':'They are about to steal something, and will not admit it.');if(c&&yours(c.t))l.push(`They stole ${goods(c)} from ${c.name}${c.hungry?' because they were hungry':''}, were caught, and are waiting for the player to decide what happens to them.`);if(n.work[e.id])l.push('They are sweeping the town for a day, because they stole.');if(q&&yours(2)&&(q.a===e.id||q.b===e.id))l.push(`They are quarrelling with ${first(folk(q.a===e.id?q.b:q.a))} about ${ROWS[q.i].what}, and want the player to settle it. Their side: ${e.id===q.a?ROWS[q.i].a:ROWS[q.i].b}`);if(e.id==='sheriff'&&yours(2))l.push(`Lately: ${n.log.slice(0,3).join(' ')||'nothing at all'} Nothing else has been stolen. Only the player can pass judgement, and only by choosing from the list of things to say.`);if(n.want[town(e)]&&!yours(town(e)))l.push('People here know that the player stole something and has not paid the fine.');return l.length?' '+l.join(' '):''}
function page(){if(!h.estate().open()&&!n.want.some(Boolean)&&!n.cases.length)return'';const l=[];n.want.forEach((w,t)=>w&&l.push(`<span class="no">${T(t).name} wants ${P(w.n)} from you for something you stole. Pay any guard there</span>`));for(const c of n.cases)if(yours(c.t))l.push(c.st==='held'?`${first(folk(c.who))} took ${goods(c)} from ${c.name}, and is waiting for your word`:`Somebody took ${goods(c)} from ${c.name}. It is being looked into`);if(n.row&&yours(2))l.push(`${first(folk(n.row.a))} and ${first(folk(n.row.b))} want you to settle ${ROWS[n.row.i].what}`);
 if(office())l.push(`${LIKE().replace(/\.$/,'')}`);return l.length?`<div class="town"><h3>Law and order</h3>${l.map(q=>`<p>${q}.</p>`).join('')}</div>`:''}

// ---- your own light fingers. Crouch beside a trader in a town that is not yours. Whether anybody sees it is no matter of luck: they do if they are looking
const mark=e=>!!e&&(e.kind==='npc'||e.kind==='folk')&&h.crouch()&&!e.magic&&trader(e)&&!e.hidden&&!yours(e.town||0)&&!(e.down>0);
const looks=(e,p,r)=>{const d=gap(e,p);if(d>r)return false;const a=Math.atan2(p.x-e.x,p.z-e.z)-way(e);return cos(a)>.25&&h.clear(e.x,e.z,p.x,p.z)};
function eyes(v){const p=h.hero(),q=h.hour(),dark=q<5.5||q>20?.55:1,t=v.town||0;return[...h.npcs().filter(e=>(e.town||0)===t),...people(t)].filter(e=>seen(e)&&!e.beast&&(e===v?cos(Math.atan2(p.x-e.x,p.z-e.z)-way(e))>-.1:looks(e,p,13*dark)))}
function steal(v){const t=v.town||0,sees=eyes(v),o=TRADE[v.id],foods=o?Object.keys(o.sell).filter(k=>Worth.SHELF[k]==='food'):[],k=foods[0],c=Math.min(12,Math.floor(purse.of(v)*.25)),line=sees.length?`${sees.length>2?`${sees.length} people`:sees.map(first).join(' and ')} can see you.`:'Nobody is looking.',row=(icon,name,info,go,off)=>({icon,name,info,cost:'',label:'Take',off,go});
 h.panel(`Steal from ${first(v)}?`,`${line} If you are seen, the guards will want a fine, and the town will think less of you.`,[...(k&&store(t)>3?[row(k,ITEMS[k].n,'Off the stall and under your cloak.',()=>lift(v,k,1))]:[]),...(c>0?[row('coins',P(c),`From ${first(v)}’s purse.`,()=>lift(v,'',c))]:[]),{icon:'key',name:'Better not',info:'',cost:'',label:'Leave',go:()=>h.close()}])}
function lift(v,k,q){const t=v.town||0,sees=eyes(v);h.close();
 if(k){if(!h.give(k))return h.log('You have nowhere to put it.');shelf(t,-1)}else{q=purse.take(v,q);if(!q)return;if(!h.give('coins',q)){purse.give(v,q);return h.log('You have nowhere to put it.')}}
 const w=k?4:q;if(!sees.length){h.log(`You take ${k?'the '+ITEMS[k].n.toLowerCase():P(q)}. Nobody noticed.`);return h.save()}
 const s=sees.find(e=>e===v)||sees[0];h.say2(s,pick(SPOTTED));const o=n.want[t];n.want[t]={n:(o?o.n:0)+w*3+5,k:k||'',cool:1.5};h.banner('Seen!',`${T(t).name} wants ${P(n.want[t].n)}`,3);h.deed(t,-8,`${first(s)} saw you take ${k?'the '+ITEMS[k].n.toLowerCase():P(q)}. The guards are coming. Pay the fine, or run.`);h.save()}
function refuse(t,e,soft){const w=n.want[t];if(w){w.cool=D*.4;if(!soft){w.n+=5;h.deed(t,-5,`${T(t).name} will not forget it. You owe ${P(w.n)}.`)}}if(e&&e.law)release(e);h.save()}
// a guard walks up to you about it, now and then, for as long as it is owed
function stopYou(dt){if(!h.near()||h.talking())return;for(const t of[0,1,3]){const w=n.want[t];if(!w)continue;if(yours(t)){n.want[t]=null;continue}if(w.cool>0){w.cool-=dt;continue}if(war(t)||!near(T(t),48)||h.wait()||people(t).some(f=>f.law&&f.law.st==='stop'))continue;const g=guards(t).sort((a,b)=>gap(a,h.hero())-gap(b,h.hero()))[0];if(!g||!near(g,45)){w.cool=8;continue}claim(g,{st:'stop',s:0});speak(g,'You there! Stop!',45)}}
function stopping(g,dt,talk){const t=town(g),w=n.want[t],a=g.law;if(talk){a.met=1;show(g,dt,'chat',{look:h.hero()});return}if(a.met&&w&&!(w.cool>0))w.cool=D*.2;if(!w||w.cool>0||war(t)||!h.near()){release(g);return}a.s+=dt;
 if(a.s>32||!near(g,60)){w.cool=D*.15;release(g);h.log('You have shaken off the guards, for now.');return}if(walk(g,h.hero(),1.7,dt,4.6,.6)&&near(g,2.4)){turn(g,h.hero());show(g,dt,'chat',{look:h.hero()});if(!h.talking()&&!h.wait())h.talkTo(g)}else if(!g.path.length)show(g,dt,'stand')}

// ---- every frame, and for each person in turn before anything else has a say (life.js). True: they are being looked after here
let tick=0,talkT=30;
function visit(f,dt,talk){const a=f.law;if(!a)return false;if(f.enemy||f.lead||f.foe||war(town(f))){if(raid&&(raid.f===f||raid.on.includes(f)))stopAll();release(f);return false}if(f.guest)return false;
 f.hidden=false;if(a.st==='thief')thief(f,dt,talk);else if(a.st==='chase')chase(f,dt,talk);else if(a.st==='work')sweeping(f,dt,talk);else if(a.st==='row')arguing(f,dt,talk);else if(a.st==='stop')stopping(f,dt,talk);else release(f);return true}
// broken off by a raid or a night's sleep: what was in their hands stays theirs, or goes back if they were caught
function stopAll(){const r=raid;if(!r)return;if(r.has)away();else drop()}
// anybody knocked down while running has been caught
function at(e){if(!raid||raid.f!==e||raid.st==='caught')return false;if(raid.st!=='run')return false;e.down=0;e.fall=0;caught(null);return true}
function update(dt){stopYou(dt);const r=raid;if(r){if(r.f.gone||r.f.down>0&&!r.f.law)stopAll();else if(r.st==='caught'){r.s+=0;if((r.end=(r.end||0)+dt)>(r.on.length?9:5)&&h.talking()!==r.f)drop()}}
 if((tick+=dt)<1)return;const s=tick;tick=0;age(s);keep();const q=h.hour();
 for(const id in n.work){const f=folk(id);if(!f){delete n.work[id];continue}if(q>=8&&q<17&&idle(f)&&!war(town(f)))claim(f,{st:'work'})}
 if(n.row){if(q>=8.6&&q<16.8)gather();if(n.row.age>1.1||!folk(n.row.a)||!folk(n.row.b)||!yours(2)){if(yours(2)&&folk(n.row.a)&&folk(n.row.b)){const k=n.law===0?2:R()<.75?n.row.r:1-n.row.r;judge(k);if(inTown(2))h.log(`Osbert has settled the quarrel without you. ${n.log[0]}`,'b')}else n.row=null}}
 // only where you are, so that it can be seen
 const t=[0,1,2,3].find(t=>live(t)&&near(T(t),t===2?70:75));
 if(t!==undefined&&h.near()&&!war(t)){if(!raid&&q>7.5&&q<18.5&&!((W.wx||{}).rain>.35)&&(n.next-=s*4.2*odds(t))<0){n.next=D*(1.1+R()*.9);if(!begin(t))n.next=25}
  if(t===2&&q>8.6&&q<14&&(n.quarrel-=s*2)<0)if(!brew())n.quarrel=60}
 if((talkT-=s)<0){talkT=70+R()*80;if(yours(2)&&near(T(2),60)&&Math.abs(n.fear)>1.2&&!h.talking()){const l=people(2).filter(f=>fit(f)&&seen(f)&&near(f,11));if(l.length)speak(pick(l),pick(n.fear>0?HARD:SOFT))}}}
// time goes by, also while you sleep
function age(s){const d=s/D;n.fear-=Math.sign(n.fear)*Math.min(Math.abs(n.fear),.12*d);for(const id in n.spared)if((n.spared[id]-=d)<=0)delete n.spared[id];for(const id in n.work)if((n.work[id]-=d)<=0){delete n.work[id];const f=folk(id);if(f&&f.law&&f.law.st==='work')release(f)}if(n.row)n.row.age+=d;if(n.told&&(n.told.d=(n.told.d||0)+d)>.7)aftermath();search(d)}
function pass(s){stopAll();for(const f of h.life().folk)if(f.law)release(f);age(s);for(const w of n.want)if(w&&w.cool>0)w.cool=Math.max(0,w.cool-s)}
const num=(v,a,b,d)=>Number.isFinite(+v)&&v!==null?clamp(+v,a,b):d;
return{visit,update,pass,word,offers,about,page,at,mark,steal,eyes,begin,brew,judge,settle,caught,odds,purse,targets,people:fit,settled:()=>keep(true),
 // how people feel about the law in your town, for other parts: -2 nobody minds it, 3 they are afraid
 mood:()=>n.fear,wanted:t=>n.want[t]?n.want[t].n:0,get n(){return n},get now(){return raid},verb:e=>mark(e)?'Steal from':raid&&raid.f===e&&raid.st==='run'?'Catch':'',
 use(e){if(mark(e)){steal(e);return true}if(raid&&raid.f===e&&raid.st==='run'){caught(null);return true}return false},
 save:()=>{const c=n.cases.map(c=>({...c,age:+c.age.toFixed(2)}));
  // a theft that is under way is saved as one that got away
  return{next:Math.round(n.next),quarrel:Math.round(n.quarrel),law:n.law,fear:+n.fear.toFixed(2),cases:c,row:n.row,work:n.work,want:n.want,spared:n.spared,told:n.told,log:n.log,last:n.last,...(raid&&raid.has?{loot:[raid.f.id,raid.k,raid.n]}:{}),...(bits.size?{bits:[...bits]}:{})}},
 load(d){if(raid){raid=null}for(const f of h.life().folk)if(f.law){f.law=null;f.busy=f.errand=undefined;f.path=[];W.held(f.m.hand,f.held)}n=fresh();bits.clear();if(!d||typeof d!=='object')return;
  n.next=num(d.next,0,D*4,n.next);n.quarrel=num(d.quarrel,0,D*8,n.quarrel);n.law=num(d.law,0,2,1)|0;n.fear=num(d.fear,-2,3,0);n.last=num(d.last,0,ROWS.length-1,0)|0;
  if(Array.isArray(d.cases))n.cases=d.cases.filter(c=>c&&folk(c.who)&&!folk(c.who).child&&['food','coins'].includes(c.k)&&c.n>0&&['held','sought'].includes(c.st)&&[0,1,2,3].includes(c.t)).slice(0,8).map(c=>({who:c.who,t:c.t,k:c.k,n:Math.round(c.n),v:person(c.v)?c.v:'',name:c.t===2&&!person(c.v)?'the market':first(person(c.v)),back:c.back?1:0,hungry:c.hungry?1:0,st:c.st,age:num(c.age,0,9,0),due:num(c.due,0,3,.6),saw:c.saw?1:0}));
  const r=d.row;if(r&&ROWS[r.i]&&folk(r.a)&&folk(r.b))n.row={i:r.i|0,a:r.a,b:r.b,r:r.r?1:0,age:num(r.age,0,3,0)};for(const k of['work','spared'])for(const id in d[k]||{})if(folk(id)&&d[k][id]>0)n[k][id]=num(d[k][id],0,9,1);
  if(Array.isArray(d.want))n.want=[0,1,2,3].map(t=>{const w=d.want[t];return w&&w.n>0?{n:Math.round(+w.n),k:ITEMS[w.k]?w.k:'',cool:num(w.cool,0,D,0)}:null});const esc=t=>String(t).replace(/[<>&"]/g,'').slice(0,200);if(Array.isArray(d.log))n.log=d.log.slice(0,6).map(esc);if(d.told&&d.told.right)n.told={k:d.told.k|0,ok:d.told.ok?1:0,right:esc(d.told.right),what:esc(d.told.what),d:num(d.told.d,0,1,0)};
  if(Array.isArray(d.bits))for(const[id,v]of d.bits)if(v>0)bits.set(id,Math.round(v));if(Array.isArray(d.loot)&&d.loot[1]==='coins'&&folk(d.loot[0])&&d.loot[2]>0)purse.give(folk(d.loot[0]),Math.round(d.loot[2]))}}}})();
