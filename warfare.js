// One town against another. You call a raid and march on a town, or another town sends its soldiers against yours. Whoever holds the ground in front of the ruler's
// seat, with nobody left to dispute it, holds the town. Who holds what is kept in realm.js; how people fight is in raids.js; the houses and rulers are in rulers.js.
// Guards and soldiers who go down stay dead (fallen.js). Everybody else grown who is caught in the street is attacked, and gets up again later. Children run home and are never touched.
Object.assign(BIO,{godric:'Sixties, the quartermaster of the player, who rules here. Dry, exact, counts everything twice. Has the fighters form up when a raid is called.',corm:'Forties, a hired sword. Patient, practical, wants paying first.',ysolt:'Thirties, a hired sword. Quick, sardonic, never surprised.',anselm:'Fifties, a hired sword. Enormous and very polite.'});
Object.assign(CASTING,{godric:['bm_daniel',.9],corm:['bm_george',.96],ysolt:['bf_isabella',1],anselm:['bm_lewis',.9]});
Object.assign(VOICES,{godric:['buttery',.84,.7,3],corm:['buttery',.86,.7,2],ysolt:['glassy',1,.9,4],anselm:['rounded',.8,.7,1]});
{const any=(...l)=>()=>l[Math.random()*l.length|0];Object.assign(HELLO,{godric:any('Everything is counted, and most of it is here.','Say the word, and they will be in line before you have finished it.'),corm:any('Point me at it.','Forty coins buys you today. Not tomorrow.'),ysolt:any('Lead on. I will try to look impressed.','I have had worse employers. Not many.'),anselm:any('Good day. Whom are we hitting?','After you, please.')})}

const Warfare=(W,h)=>{ // h: what game.js hands over. raids, life, npcs, rank, econ, estate, barracks, nights, towns, seats() are other files
const YOU=Realm.YOU,DAY=W.DAY,R=Math.random,PI=Math.PI,{clamp}=W,END=['Goodbye.',0],dist=h.dist,F=h.raids,$=q=>document.querySelector(q);
// ---- the numbers. HIRE: coins for one hired sword, one raid. MOST: how many can march with you, and ALL when you summon everybody (the game's speed sets that one). HOLD: seconds on the spot, for you and for them.
// DUES: coins a day from a town you hold, KEEP: the most that waits for you there. QUIET: days between one town marching on another, anywhere. SAFE: the least there is between two raids on what is yours. ROB: seconds they need to empty the till of a town that has no meeting house yet. WARN: how long before they arrive you hear of it
const HIRE=40,MOST=6,ALL=40,HOLD=30,THEIRS=40,DUES=40,KEEP=200,QUIET=()=>(2+R()*2)*DAY,SAFE=()=>(4+R()*2)*DAY,ROB=20,WARN=DAY*.5,ANGER=35;
const fresh=()=>({next:QUIET(),safe:SAFE(),fate:'',day:DAY,dues:[0,0,0,0],told:null,paid:0});let n=fresh(),w=null,refund=0,tick=0;
const name=t=>t===2?(h.estate.open()?h.estate.E.name:'your town'):Realm.NAMES[t],side=o=>o===YOU?'you':Realm.NAMES[o],coins=c=>`${c.toLocaleString('en-AU')} coin${c===1?'':'s'}`;
const folk=()=>h.life.folk,of=e=>e.aid??(e.own?2:e.town||0);// which town somebody belongs to
const centre=t=>h.towns.TOWN[t];const home={get x(){return centre(2).x},get z(){return centre(2).z},name:'your town'};
let ways_=null;home.names=['north','south','east','west'];Object.defineProperties(home,{name:{get:()=>name(2)},ways:{get:()=>ways()},mark:{get:()=>{const q=till();return q?q.spot:null}}});
const open_=(x,z)=>{for(let r=0;r<9;r+=.6)for(let a=0;a<6.3;a+=.5){const X=x+Math.cos(a)*r,Z=z+Math.sin(a)*r;if(W.free(X,Z))return{x:X,z:Z}}return{x,z}};
// the ground that has to be taken. Until there are rulers and houses it is the middle of the town, except in your own, which has nothing to take before the meeting house stands
function place(t){const s=h.seats(),q=s&&s.at(t);if(q&&q.spot)return{spot:q.spot,gate:q.gate||q.spot,ruler:q.ruler||null,name:q.name||'the middle of the town',where:q.name?`in front of ${q.name}`:'in the middle of the town'};if(t===2)return null;const c=centre(t),p=open_(c.x,c.z);return{spot:{...p,r:3.5},gate:p,ruler:null,name:'the middle of the town',where:'in the middle of the town'}}
const fort=t=>Realm.defenceOf(t),level=t=>{const d=fort(t);return clamp(d&&d.level||0,0,3)};
const Name=t=>(s=>s[0].toUpperCase()+s.slice(1))(name(t)),purse=t=>(h.econ.n.t[t]||{}).p||0;
const gates=t=>{const d=fort(t);return d&&d.gates?d.gates().filter(g=>g.hp>0):[]};
const fit=f=>!(f.down>0)&&(!f.hidden||f.rs==='in'),soldiers=t=>F.watch.filter(f=>!f.hire&&!f.gone&&!(f.errand&&f.errand.envoy)&&of(f)===t);

// ---- hired swords. They turn up when they are paid, and go their own way afterwards
const SWORDS=[{id:'corm',name:'Corm Hessel, hired sword',s:1.04,look:{mail:0x6a6660,top:0x4a3a30,guard:0x54402e,leg:0x2f2c2a,stern:1,jaw:1.2,hair:0x4a4038,beard:0x4a4038,beardL:.1,skin:0xb08468}},{id:'ysolt',name:'Ysolt Dray, hired sword',s:1,look:{mail:0x6a6660,top:0x3a3a42,cloak:0x4a3a34,leg:0x2f2c2a,long:1,hair:0x1f1a17,iris:0x5a7a6a,skin:0x9a7054}},{id:'anselm',name:'Anselm Broad, hired sword',s:1.12,look:{mail:0x6a6660,top:0x5a4a34,helm:0x6a6864,leg:0x33302c,jaw:1.35,beard:0xa8a098,beardL:.16,skin:0xc89a7c}}];
const plain=(look,o)=>typeof Colours!=='undefined'&&Colours.dress?Colours.dress(look,o):{...look,cloak:[0x2f4a86,0x1f6a70,0xb8862c,0x8a2a30][o]},shield=o=>typeof Colours!=='undefined'&&Colours.shield?Colours.shield(o,o===3):'shield';
// the three above, and after them whoever else turns up. One who has died does not come back
[['Hedda Crane','f'],['Oswin Tarn','m'],['Brice Hollin','m'],['Tamar Vey','f'],['Ulric Stane','m'],['Kesta Brand','f'],['Dorrin Pike','m'],['Maelle Orr','f'],['Joram Flint','m'],['Sanne Weir','f'],['Hakon Reed','m'],['Isaura Dell','f']].forEach(([n,g],i)=>{const id='sword'+i,b=SWORDS[g==='f'?1:i%4?0:2];SWORDS.push({id,name:n+', hired sword',s:.98+i%4*.02,look:{...b.look,hair:[0x2a1c14,0x8a5a2a,0xb8a888,0x4a3020][i%4],skin:[0xc89a7c,0x8a5e44,0xd8b098,0xa87858][(i*3+1)%4]}});BIO[id]='A hired sword, new to these parts. Took the place of somebody who did not come back.';HELLO[id]=()=>'Half the coins now would be usual.';CASTING[id]=[g==='f'?['bf_emma','bf_isabella'][i&1]:['bm_lewis','bm_fable'][i&1],.96+i%4*.02];VOICES[id]=[g==='f'?'glassy':'rounded',g==='f'?1:.88,.8,i%6]});
const sword=()=>{const out=q=>h.life.folk.some(f=>f.id===q.id&&!f.gone);let q=SWORDS.find(q=>!out(q)&&!h.fallen().has(q.id));if(!q){q=SWORDS.find(q=>!out(q))||SWORDS[0];h.fallen().forget(q.id)}return q};
function hire(k){const p=h.hero(),q=sword(),at=open_(p.x-Math.sin(p.face)*3+k,p.z-Math.cos(p.face)*3);const f=h.life.join({...q,look:plain(q.look,YOU),hire:1,watch:1,livery:YOU,held:'blade',idle:['We could be there by now.','Paid is paid.'],jobs:[[at.x,at.z,p.face,'stand']]},at);W.held(f.m.off,shield(YOU));F.enlist(f);return f}

// ---- calling a raid
const ready=()=>[2,0,1,3].filter(t=>Realm.yours(t)).flatMap(t=>soldiers(t).filter(f=>fit(f)&&!f.busy&&(!f.lead||f.escort)));
const theirs=()=>w&&w.by!==YOU&&w.old!==YOU;// somebody else's war
// ... and nothing to do with you: you have not promised an ally to help, and have not struck any of the attackers. Whoever is with you keeps out of it, and is left alone
const bystander=()=>{if(!theirs()||w.joined)return false;const c=h.pledge();return!(c&&c.t===w.t&&(c.word==='come'||c.word==='send'))},join=()=>{if(theirs())w.joined=1};
const busy=()=>theirs()?`Not while they are fighting in ${name(w.t)}. Wait until it is settled.`:w?w.stage==='muster'?'The fighters are already called out.':'You are already at war.':F.raid&&!F.raid.lair?'Not while there are bandits about.':n.told&&Realm.yours(n.told.t)&&n.next<WARN?'Word is that somebody is on their way here. Deal with them first.':'';
const crowd=l=>l.length>8?`${l.length} fighters`:firsts(l),firsts=l=>{const a=l.map(f=>f.name.split(/[ ,]/)[0]);return a.length>1?a.slice(0,-1).join(', ')+' and '+a.at(-1):a[0]||''};
// who goes: your guards, wherever they are posted, and swords paid on the spot
function call(k,all){const most=all?ALL:MOST;const c=k*HIRE;if(busy()||h.count('coins')<c)return null;if(c)h.take('coins',c);n.paid=c;h.rank.dismiss();const l=ready().slice(0,most-k);for(let i=0;i<k;i++)l.push(hire(i));l.forEach((f,i)=>{f.lead=i+1;f.leave=0;f.path.length=0;f.way=null});return l}

// ---- first they form up: two ranks on open ground near the quartermaster, facing whoever called them
function ground(s,m){let best=null;for(const r of m>6?[10,14,18,22,27,32]:[7,10,13,17,21])for(let a=0;a<6.28;a+=.4){const c={x:s.x+Math.sin(a)*r,z:s.z+Math.cos(a)*r},face=a+PI,l=slots(c,face,m);if(!l.every(q=>W.free(q.x,q.z)&&h.clear(q.x,q.z,c.x,c.z)))continue;const p=h.find(c.x,c.z,.5,s.x,s.z),e=p.at(-1);if(e&&dist(e,c)<2)return{...c,face,slots:l};best??={...c,face,slots:l}}return best||{...s,face:0,slots:slots(s,0,m)}}
const slots=(c,a,m)=>Array.from({length:m},(_,i)=>{const k=m>12?6:m>6?4:3,s=(i%k-(k-1)/2)*1.35,b=((i/k|0)-(m>6?1:0))*1.5;return{x:c.x+Math.cos(a)*s-Math.sin(a)*b,z:c.z-Math.sin(a)*s-Math.cos(a)*b}});
function muster(k,all){const s=seat();if(!s)return false;const party=call(k,all);if(!party)return false;const g=ground(s,Math.max(MOST,party.length));for(const q of g.slots)if(!W.free(q.x,q.z))Object.assign(q,open_(q.x,q.z));if(all){n.safe=Math.min(n.safe,DAY*.5);n.next=Math.min(n.next,DAY*.7)}w={all:!!all,t:null,by:YOU,home:true,stage:'muster',party,spot:{...g,r:3.5},line:g,hold:0,t0:0,away:0};
 // whoever serves in another town comes in by the road. They were sent for earlier, we may suppose
 party.forEach((f,i)=>{if(all&&f.x<900&&!f.hire)f.trek=i*.12+.1;else if(dist(f,g)>70||f.x>900){const a=g.face+PI+(i%6)*.25-.6,q=24+(i/6|0)*2,p=open_(g.x+Math.sin(a)*q,g.z+Math.cos(a)*q);f.x=p.x;f.z=p.z;f.m.mo=null}});
 h.log(party.length?`${crowd(party)} ${party.length>1?'are':'is'} ${all?'on the road. Those from other towns have a good way to walk, so go about your business: Godric will come and find you when everybody is here':'coming to form up. Godric will come and ask you where to go'}.`:'There is nobody to call out. You would march alone.','b');h.save();return true}
const formed=()=>w&&w.stage==='muster'&&(w.t0>(w.all?DAY*.5:45)||w.party.every(f=>f.down>0||f.inline));
function standDown(){if(!w||w.stage!=='muster')return;const c=n.paid;finish(w);if(c){h.give('coins',c);h.log(`They stand down, and your hired swords give back ${coins(c)}.`,'b')}else h.log('They stand down, and go back to their posts.','b');h.save()}

// ---- then they march, by themselves, to the settlement you picked. They stop within sight of it and wait for you, and go in at a run when you are there
function march_(t){if(!w||w.stage!=='muster')return false;const p=w.line,l=w.party;go(t,l,p,w.all);return true}
function start(t,k){const l=call(k);if(!l)return false;go(t,l,h.hero());return true}
function go(t,party,from,all){for(const f of party)f.inline=0;w={all:!!all,t,by:YOU,home:true,stage:'march',party,...place(t),old:Realm.owner(t),hold:0,t0:0,away:0};if(!w.spot)w.spot=open_(centre(t).x,centre(t).z);w.spot.r||=3.5;const e=W.free(from.x,from.z)?from:open_(from.x,from.z);w.col={x:e.x,z:e.z,face:0,way:null,trail:[{x:e.x,z:e.z}]};Realm.setWar({t,by:YOU,stage:'march'});
 h.banner(`To ${name(t)}`,party.length?'Your fighters are on the march':'You march alone',3);h.log(`${party.length?`${crowd(party)} ${party.length>1?'are':'is'} marching on ${name(t)}. Walk with them or go ahead: they will wait for you within sight of it, and charge when you are there`:'Nobody else is free to come'}. ${Name(t)} is marked on your map in gold. Beat its soldiers${w.ruler?', make its ruler yield':''}, then hold the ground ${w.where}.`,'b');h.save()}
const PACE=3,SIGHT=46;
// the head of the column. The others walk where it walked, two by two, and it waits for them
function column(dt){const c=w.col,s=w.spot;if(!w.party.length)return;const l=w.party.filter(f=>!(f.down>0)&&!f.busy);w.party.length&&(c.halt=dist(c,s)<SIGHT||gates(w.t).some(g=>dist(g,c)<26));
 if(c.halt||l.length<w.party.filter(f=>!(f.down>0)).length||l.some(f=>dist(f,c)>(f.lead+1>>1)*1.7+7))return;
 if(!c.way||!c.way.length){c.way=h.find(s.x,s.z,2,c.x,c.z);if(!c.way.length){c.halt=1;return}}
 let go=PACE*dt;while(go>0&&c.way.length){const q=c.way[0],d=dist(c,q);if(d<=go){c.x=q.x;c.z=q.z;go-=d;c.way.shift()}else{c.face=Math.atan2(q.x-c.x,q.z-c.z);c.x+=(q.x-c.x)/d*go;c.z+=(q.z-c.z)/d*go;go=0}}
 const e=c.trail[0];if(dist(e,c)>.5){c.trail.unshift({x:c.x,z:c.z});if(c.trail.length>80)c.trail.pop()}}
// what somebody of yours does when there is nobody in reach. False: nothing in particular, they stay by you
function order(f,dt){if(!w||!w.home||!w.party.includes(f))return false;
 if(w.stage==='muster'&&f.trek){ // from another town, by the road, in one long walk
  const g=w.line;if((f.trek-=dt)>0)return F.show(f,dt),true;f.trek=1e-9;if(dist(f,g)<26){f.trek=0;f.path=[];return true}if(!f.path.length)f.path=h.find(g.x,g.z,2,f.x,f.z);f.m.root.visible=dist(f,h.hero())<95;f.t+=dt;h.life.walk(f,dt,2.9);if(!f.path.length)f.trek=2;space_(f);h.pose(f.m,f.x,f.z,f.face,dt,{t:f.t});return true}
 if(w.stage==='muster'){const q=w.line.slots[f.lead-1];if(dist(f,q)>.35&&!f.inline)F.travel(f,q,dist(f,q)>9?3.4:2,dt,.3);else{f.inline=1;f.face=w.line.face}F.show(f,dt);return true}
 if(w.stage==='march'){const c=w.col,i=f.lead-1,back=(i>>1)*1.7,side=(i%2?.6:-.6);let k=0,a=c.trail[0],m=back;while(k<c.trail.length-1){const b=c.trail[k+1],d=dist(a,b);if(d>=m)break;m-=d;a=b;k++}const b=c.trail[Math.max(0,k-1)]||a,face=k?Math.atan2(b.x-a.x,b.z-a.z):c.face,q={x:a.x+Math.cos(face)*side,z:a.z-Math.sin(face)*side},to=W.free(q.x,q.z)?q:a,d=dist(f,to);
  if(d>.3)F.travel(f,to,d>4?4.6:d>1.2?3.6:PACE*.98,dt,.25);else f.face=c.face;F.show(f,dt);return true}
 const l=w.gang.filter(standing).sort((a,b)=>dist(a,f)-dist(b,f))[0],q=l||w.spot;if(dist(f,q)>(l?1.6:w.spot.r*.6))F.travel(f,q,w.t0<14?5:4.2,dt,l?1.4:w.spot.r*.5);F.show(f,dt);return true}
const space_=f=>{for(const o of w.party)if(o!==f&&o.trek&&o.lead<f.lead){const d=dist(o,f);if(d<1.1)h.life.walk(f,0);if(d<.9&&d>.01)f.trek=.35}};
const WAR=['Charge!','At them!','Now! Run!'];
// the whole line runs in, yelling. The recordings are in fight.js
function charge(l){const s=h.shouts();if(!l.length)return;F.say(l[0],WAR);if(!s||!s.play)return;const c={x:l.reduce((a,f)=>a+f.x,0)/l.length,z:l.reduce((a,f)=>a+f.z,0)/l.length};if(l.length>1)s.play('war.town',c.x,c.z,{vol:.9,reach:100,swell:.3});l.slice(0,4).forEach((f,i)=>{const v=s.who(f);s.play(v.v==='m1'?'m1.big':v.f?'woman.yell':'man.yell',f.x,f.z,{vol:.9,reach:70,rate:v.rate,at:.15+i*.22})})}

// ---- the quartermaster. Somebody who rules has one: beside your meeting house, or in a town you took when you have none. In exile they wait for you in a town that is not the enemy's
function seat(){let t=[2,0,1,3].find(t=>Realm.yours(t)&&(t!==2||place(2)));if(t===undefined&&lost())t=n.fate==='out'?[0,1,3].find(t=>Realm.owner(t)!==Realm.owner(2)&&Realm.owner(t)===t)??0:place(2)?2:undefined;if(t===undefined)return null;return{t,...place(t).spot}}
let qm=null,qt=0;const QM={id:'godric',name:'Godric Vale, quartermaster',s:1.03,look:{top:0x4a4638,sleeve:0x9a8c74,guard:0x54402e,leg:0x2f2c2a,trim:0xc9a45c,stern:1,hair:0xb8b0a4,beard:0xb8b0a4,beardL:.14,skin:0xb08468},idle:['Twelve blades, nine sharp.','Sign for it. Everybody signs for it.','Who took the good whetstone?']};
function staff(dt){if((qt-=dt)>0)return;qt=2;const s=seat(),k=s&&`${s.t} ${s.x|0} ${s.z|0}`;if(qm&&qm.gone)qm=null;if(qm&&qm.at_===k||w&&w.stage==='muster')return;const p=h.hero();if(qm){if(dist(qm,p)<30&&s)return;h.life.leave(qm);qm=null}if(!s)return;
 let at=null;for(const r of[5,6.5,8,10])for(let a=0;a<6.3&&!at;a+=.35){const x=s.x+Math.sin(a)*r,z=s.z+Math.cos(a)*r,l=W.free(x,z)&&h.find(x,z,.4,s.x,s.z),e=l&&l.at(-1);if(e&&Math.hypot(e.x-x,e.z-z)<1)at={x,z}}at??=open_(s.x+5,s.z);
 const face=Math.atan2(s.x-at.x,s.z-at.z);qm=h.life.join({...QM,look:plain(QM.look,YOU),...(s.t===2?{own:1}:{town:s.t}),jobs:[[at.x,at.z,face,'stand']]},at);qm.at_=k}
const where=()=>{h.panel('Where to?','They march there by themselves, and wait for you within sight of it.',[...rows(),{icon:'key',name:'Stand down',info:'Everybody back to their posts.',cost:'',label:'Dismiss',go:()=>{h.close();standDown()}}])};
function quarter(){if(w&&w.stage==='muster')return formed()||!w.party.length?[['They are ready. Let me choose where we go.',where],['Stand them down.',()=>{h.close();standDown()}]]:[['Stand them down.',()=>{h.close();standDown()}]];if(w)return w.by===YOU?[[w.stage==='fight'?'Sound the retreat. Get them out of there.':'Call them back. The raid is off.',()=>{h.close();recall()}]]:[];
 return[['Have the men form up outside.',()=>busy()?h.say(busy(),[END]):swords()],...(Realm.held(YOU).some(t=>t!==2)?[['Summon every guard from all my settlements.',summon]]:[])]}
// everybody, from everywhere. They walk home afterwards, and until they are back nobody is watching those towns
function summon(){if(busy())return h.say(busy(),[END]);const l=ready(),from=[2,0,1,3].filter(t=>l.some(f=>of(f)===t)).map(name),c=Math.min(ALL,l.length),and=from.length>1?from.slice(0,-1).join(', ')+' and '+from.at(-1):from[0];if(!c)return h.say('There is nobody fit to come.',[END]);
 h.say(`That is ${c} ${c>1?'guards':'guard'}, from ${and}.${l.length>ALL?` ${ALL} is as many as one road will carry.`:''} You should know what it means: until they have walked home again there is nobody at those gates, and word of that gets about. Do I send for them?`,[['Send for them all.',()=>swords(k=>{if(muster(k,true))h.close()},'Summon every guard','Send for them',true)],['Not today.',0]])}
const cheap=c=>`<em class="${h.count('coins')>=c?'ok':'no'}">${coins(c)}</em>`;
// how many hired swords come too. done(k) goes on from there
function swords(done=k=>{if(muster(k))h.close()},title='Have the men form up',label='Call them',all){const most=all?ALL:MOST;const g=ready().length;h.panel(title,'Who is to come? You pick the settlement when they stand in line.',[...[0,1,2,3].map(k=>{const c=Math.min(most,g+k);return{icon:k?'coins':'key',name:k?`${k} hired sword${k>1?'s':''} as well`:all?'Every guard you have':'Only your own guards',info:c?`${c} fighter${c>1?'s':''} beside you.`:'You have no guards of your own.',cost:k?cheap(k*HIRE):'',off:h.count('coins')<k*HIRE||!c,label,go:()=>done(k)}}),{icon:'key',name:'Not today',info:'',cost:'',label:'Close',go:()=>h.close()}])}
// what the meeting house and the quartermaster offer, as rows for h.panel: first the men are called out, and once they stand in line, where they can go
function rows(){if(!(w&&w.stage==='muster')){const why=busy()||(seat()?'':'You need a meeting house, or a town of your own.');return[{icon:'steel',name:'Have the men form up outside',info:why||`${Math.min(MOST,ready().length)} of your own guards can come, and swords can be hired.`,cost:'',off:!!why,label:'Call them',go:()=>swords()}]}
 const set=formed()||!w.party.length;return[2,0,1,3].filter(t=>!Realm.yours(t)&&(t!==2||place(2))).map(t=>{const q=soldiers(t).filter(fit).length||3+level(t);return{icon:'steel',name:Name(t),info:set?`${t===YOU?'':(o=>Pacts.war(YOU,o)?'You are at war with them. ':Pacts.allied(YOU,o)?'They are your allies, and this would break your word. ':Pacts.due(YOU,o)||Pacts.due(o,YOU)?'There is a tribute between you, and this would break your word. ':Pacts.peace(YOU,o)?'You have promised not to attack them, and this would break your word. ':'You are not at war with them, and the others will not like it. ')(Realm.owner(t))}Held by ${side(Realm.owner(t))===Realm.NAMES[t]?'its own ruler':side(Realm.owner(t))}. About ${q} soldiers${fort(t)&&gates(t).length?', behind walls':''}.`:'They are still forming up.',cost:'',off:!set,label:'March',go:()=>{h.close();march_(t)}}})}
// your own town has been lost, and there is no quartermaster to ask: they gather where you stand
const plan=t=>swords(k=>{h.close();start(t,k)},`Raid ${name(t)}`,'March');
const council=()=>h.panel('Call a raid','Take the ground in front of a ruler’s seat, and the town is yours.',[...rows(),{icon:'key',name:'Not today',info:'',cost:'',label:'Close',go:()=>h.close()}]);

// ---- a guard becomes somebody to fight, and is put back afterwards just as they were
const SAVED=['type','kind','lv','acc','boss','hit','skill','sp','max','xp','busy','mode','foe','block','st'];
function turn(f,boss){f.was=Object.fromEntries(SAVED.map(k=>[k,f[k]]));const v=level(w.t);if(f.bed){f.bed=null;f.hidden=false;W.scene.add(f.m.root);const p=open_(w.spot.x,w.spot.z);f.x=p.x;f.z=p.z}
 Object.assign(f,{enemy:1,type:'bandit',kind:'foe',lv:3+v+(boss?2:0),acc:.55+v*.03,boss:!!boss,hit:Math.max(f.hit||0,4+(v>1?1:0)+(boss?1:0)),skill:Math.max(f.skill||0,boss?.55:.42),sp:4.4,xp:boss?60:26,busy:true,mode:'hold',foe:null,grudge:null,known:true,heavy:false,block:0,st:'',stun:0,cd:R(),way:null,re:0,jolt:0,wait:0,dead:0,fall:0,loot:0,path:[]});f.max=boss?56:Math.max(30,(f.was.max||30)*.8)+v*3;f.hp=f.max;f.lead=0;W.held(f.m.hand,'blade',0x9aa4ab,0x8a7340);return f}
function back(f){if(!f.enemy)return;const fell=f.dead>0;Object.assign(f,f.was);if(f.slain){f.was=null;f.dead=0;f.fall=1;return h.fallen().lay(f)}f.was=null;f.enemy=0;f.dead=0;f.busy=false;f.foe=null;f.st='';f.block=0;f.way=null;f.boss=f.boss||false;f.m.mo=null;if(f.max)f.hp=f.max;if(fell){f.down=12;f.fall=1}f.gone=false;W.held(f.m.hand,f.held||undefined);const j=f.jobs&&f.jobs[f.ji||0];if(j&&!f.hidden)f.path=h.find(j[0],j[1],.05,f.x,f.z)}

// ---- soldiers of another town, made when they are first needed. A few for each side, kept for the next time
const pools=[[],[],[],[]],BUILD=[{boss:1,s:1.06,look:{stern:1,jaw:1.3,beardL:.12,skin:0xa87a5c,beard:0x3a2418}},{s:1.02,look:{skin:0x8a6248,stern:1}},{flank:1,s:1,look:{skin:0xc89a80,long:1,hair:0x3a2418}},{s:1.04,look:{skin:0xb98a6c,beard:0x8a4a22,beardL:.1}},{flank:1,s:.99,look:{skin:0x7a5640}},{s:1.03,look:{skin:0xc09070,jaw:1.2}}];
function model(o){const l=pools[o],i=l.length,b=BUILD[i],helm=i%2?{helm:0x86929c}:{},m=W.person({...plain({top:0x4a4a52,mail:0x76828e,leg:0x33303a,cloak:0x3a3a42,boot:0x2a1f18,...helm,...b.look},o),s:b.s});W.held(m.hand,o===3?'sword':'blade',...(o===3?['scimitar',0xb0b4b4,0x9a7a3a]:[0x9aa4ab,0x8a7340]));W.held(m.off,shield(o));m.root.visible=false;W.scene.add(m.root);const nm=Realm.NAMES[o];
 l.push({id:`raider${o}${i}`,...b,m,look:b.look,kind:'foe',type:'bandit',name:b.boss?`Captain of ${nm}`:`Soldier of ${nm}`,lv:b.boss?5:3,h:1.2,r:.9,acc:b.boss?.64:.56,hit:b.boss?6:5,xp:b.boss?60:30,skill:b.boss?.58:.45,sp:4.3,shield:true,boss:!!b.boss,dead:1});return true}
const stock=(o,k)=>{while(pools[o].length<k)model(o);return pools[o].slice(0,k)};
function levy(o,k,v,at){return stock(o,k).map((b,i)=>{const p=open_(at.x+Math.sin(i*2.4)*(i?1.6:0),at.z+Math.cos(i*2.4)*(i?1.6:0));F.fresh(b,p.x,p.z,0);b.max=b.hp=(b.boss?34:24)+v*4;Drill.send(b,i,o);b.mode='hold';b.wait=i*.3;b.m.root.visible=true;b.known=true;const steel=i<Math.round(v/3*k);Arms.equip(b,{body:steel?'steel':null,head:steel?'steel':null});return b})}

// ---- your raid reaches the town
function assault(){const t=w.t,l=t===2?levy(w.old,3+level(w.old)>5?6:4,level(w.old),w.spot):soldiers(t).filter(f=>fit(f)&&!f.lead);w.stage='fight';w.t0=0;w.front=w.col?{x:w.col.x,z:w.col.z}:null;let boss=t!==2&&Realm.free(t)?w.ruler:null;if(boss&&(boss.gone||boss.down>0||boss.errand&&boss.errand.envoy))boss=null;
 if(t!==2){if(!boss&&l.length)boss=l[0];const asleep=l.filter(f=>f!==boss&&f.hidden);for(const f of l)if(f!==boss)turn(f);if(boss)turn(boss,true);w.late=asleep;w.gang=[...(boss?[boss]:[]),...l.filter(f=>f!==boss&&!asleep.includes(f))];h.work().deed(t,-ANGER,`You have attacked ${name(t)}. It will be a long time before that is forgotten.`)}else{w.gang=l;w.late=[]}
 w.boss=t===2?l[0]:boss;F.wage({gang:w.gang,spot:w.spot,from:w.gate});Realm.setWar({t,by:YOU,stage:'fight'});F.bell(w.spot);h.banner(Name(t),'They have seen you coming',3);h.log(`The bell is ringing in ${name(t)}. Its soldiers are turning out, and everybody else is running for home.`,'r')}

// ---- one town marches on another. Any town may be the target, whoever holds it, and yours are among them. An old ruler who was turned out may come back as well
// what there is to take in your own town before it has a meeting house: the coins in the till. They come to rob it then, not to rule it
function till(){const e=h.estate.E;if(!h.estate.open()||!e.hall)return null;const q=h.estate.purseAt?h.estate.purseAt():null,c=q||centre(2),p=open_(c.x,c.z);return{spot:{x:p.x,z:p.z,r:3.5},gate:p,ruler:null,name:'the tavern',where:'in front of the tavern',rob:1}}
const aim=t=>place(t)||(t===2?till():null);
const likely=l=>{const k=l.map(q=>q.rebel?1:Pacts.grudge(q.by,Realm.owner(q.t))*(h.covet?h.covet(q.by,q.t):1));let a=R()*k.reduce((x,y)=>x+y,0);return l[k.findIndex(v=>(a-=v)<0)]||l[0]};
function choose(){const l=[],m=[],bare=!!(w&&w.all);for(const t of[0,1,2,3]){if(w&&w.t===t)continue;const now=Realm.owner(t),mine=now===YOU;if(!aim(t)||mine&&n.safe>0&&!bare)continue;const to=mine?m:l;if(t!==2&&now!==t)to.push({t,by:t,rebel:1});for(const o of[0,1,3])if(o!==now&&o!==t&&h.fallen().force(o)>2&&Realm.held(o).length&&!Pacts.bars(o,now))to.push({t,by:o})}
 const s=m.length&&(!l.length||R()<.5)?m:l,q=likely(s);return q?{...q,vim:Math.round(R()*100)/100}:null}
// more of them when there are more to meet them. vim: how good they are this time, 0 to 1
const strong=q=>Math.min(q.rebel?6:h.fallen().force(q.by),clamp(3+(q.rebel?0:level(q.by))+(soldiers(q.t).filter(fit).length>5?2:0)+(q.vim>.6?1:0),3,6)),many=q=>q.t===2&&!place(2)?3:strong(q);
function warn(){const q=n.vow!=null&&revenge()||choose();if(!q){n.next=DAY;return}n.told=q;h.queue(Array.from({length:many(q)},(_,i)=>()=>pools[q.by].length>i||model(q.by)));const s=many(q),how=s>3&&q.vim>.6?' They are said to be hard fighters.':'';
 if(!Realm.yours(q.t))h.log(q.rebel?`A traveller says that the old ruler of ${name(q.t)} means to take the town back from ${side(Realm.owner(q.t))}, in about half a day.`:`A traveller says that ${side(q.by)} is sending ${s} soldiers against ${name(q.t)}. They will be there in about half a day.`,'b');
 else{h.banner(q.rebel?`Trouble in ${name(q.t)}`:`${side(q.by)} is marching`,`on ${name(q.t)}`,4);h.log(q.rebel?`Word reaches you that the old ruler of ${name(q.t)} is gathering ${s} fighters to take the town back. They will be ready in about half a day.`:`A traveller brings word: ${side(q.by)} is sending ${s} soldiers to ${aim(q.t)&&aim(q.t).rob?'rob':'take'} ${name(q.t)}. They will be there in about half a day.${how}`,'r')}h.save()}
// the ways into your own town, for bandits: open ground a good way out, on four sides
function ways(){const c=centre(2),r=(c.out||30)+8,k=`${c.x} ${c.z} ${r|0}`;if(ways_&&ways_.k===k)return ways_;ways_=[PI,0,PI/2,-PI/2].map(a=>open_(c.x+Math.sin(a)*r,c.z+Math.cos(a)*r));ways_.k=k;return ways_}
// where they come in: well outside, on the side they come from, and somewhere that leads to the spot
function edge(q,p){const c=centre(q.by),v=h.walls(),l0=v&&v.ways(q.t);if(l0&&l0.length)return l0.reduce((a,b)=>dist(b,c)<dist(a,c)?b:a);const a0=q.rebel?R()*6.3:Math.atan2(c.x-p.x,c.z-p.z);for(const r of[52,44,36,28])for(let i=0;i<14;i++){const a=a0+(i%2?1:-1)*Math.ceil(i/2)*.22,x=p.x+Math.sin(a)*r,z=p.z+Math.cos(a)*r;if(!W.free(x,z))continue;const l=h.find(p.x,p.z,3,x,z),e=l.at(-1);if(e&&(dist(e,p)<5||gates(q.t).some(g=>dist(g,e)<9)))return{x,z}}return open_(p.x+20,p.z+20)}
function incoming(){const q=n.told,pl=aim(q.t),old=Realm.owner(q.t),mine=old===YOU;n.told=null;n.next=QUIET();if(!pl||old===q.by||!q.rebel&&!Realm.held(q.by).length)return;if(!q.rebel&&Pacts.bars(q.by,old)){h.log(`The soldiers of ${side(q.by)} have turned round. There is peace between ${side(q.by)} and ${side(old)} now.`,mine?'g':'b');return}if(mine)n.safe=SAFE();const from=edge(q,pl.spot),gang=levy(q.by,many(q),level(q.by),from);for(const b of gang){const k=1+(q.vim||0)*(mine?.35:.9);b.max=b.hp=Math.round(b.max*k);b.skill=Math.min(.75,b.skill+(q.vim||0)*.15)}
 w={...q,...pl,home:false,stage:'fight',old,gang,late:[],party:[],boss:gang[0],hold:0,t0:0,away:0,front:from};w.spot.r||=3.5;F.wage({gang,spot:w.spot,from});Realm.setWar({t:q.t,by:q.by,stage:'fight'});charge(gang);F.bell(w.spot);if(mine||dist(h.hero(),w.spot)<110)h.banner(Name(q.t),'is under attack',4);
 h.log(mine?`${gang.length} fighters are at ${name(q.t)}. ${w.rob?`If they hold the ground ${w.where} for ${ROB} seconds, they will be off with what is in the till.`:`If they hold the ground ${w.where} for ${THEIRS} seconds, the town is theirs.`}`:`${q.rebel?`The old ruler of ${name(q.t)}`:Realm.NAMES[q.by]} is attacking ${q.rebel?'it':name(q.t)}, with ${gang.length} fighters. ${bystander()?`It is not your war, unless you make it yours.${F.watch.some(f=>f.lead)?' Your men stay out of it unless you strike first.':''}`:'You gave your word to stand with them.'}`,mine?'r':'b')}

// ---- who may be hurt, who runs, and who comes when called. raids.js asks
const caught=e=>of(e)===w.t&&!e.child&&!e.kid&&!e.watch&&!e.enemy&&!e.hidden&&!e.lead&&!e.ride&&!e.hire&&e!==qm&&!(e.down>0)&&!W.away(e.x);
const near=(b,r)=>{const l=[];for(const e of[...folk(),...h.npcs])if(caught(e)&&dist(e,b)<r){if(!e.max){e.max=22;e.hp=22}l.push(e)}return l};
const prey=b=>w&&!w.home?near(b,7):[],spoil=f=>w&&w.home&&f.lead&&w.stage==='fight'?near(f,6):[],called=f=>!!w&&w.stage==='fight'&&!w.home&&of(f)===w.t&&!f.hire;
// nobody is chased far out of the town
const within=g=>!!w&&(dist(g,w.spot)<(w.home?38:70)||!!w.front&&dist(g,w.front)<45);// front: where they came up to the wall
// children go at once. The rest take a moment to understand what the bell means
const slow=f=>{let k=5;for(const c of f.id||'')k=(k*31+c.charCodeAt(0))%997;return f.child?0:2+k/997*14};
const scared=f=>!!w&&w.stage==='fight'&&of(f)===w.t&&!f.enemy&&!f.watch&&!f.rout&&w.t0>slow(f);
// your own blows on somebody of the town: true when it is part of the raid, and not a crime to be paid for one by one
const at=e=>{if(!w||!w.home||w.stage!=='fight'||of(e)!==w.t)return false;screams(e,e.down>0?1:0);return true};

// ---- some lock themselves in, and some do not wait to see: they run right out of the town, keep their heads down, and walk back when it is over
const BOLT=.4,raiders=()=>w.home?[h.hero(),...w.party]:w.gang.filter(standing),nearest=f=>raiders().reduce((a,b)=>!a||dist(b,f)<dist(a,f)?b:a,null);
// always the same people, so that you come to know who is brave. Whoever has no home to hide in has to run
const bolts=f=>!f.child&&!f.ride&&!f.serve&&!f.lead&&!f.hire&&!f.guest&&!(f.bed&&f.bed.st!=='to')&&(!h.nights.homeOf(f.id)||slow(f)*71%1<BOLT);
// well outside, away from the raiders, with a way there that is open. Behind shut gates there is none, and they hide at home after all
function refuge(f){const c=w.spot,l=raiders();if(!l.length)return null;const m={x:l.reduce((s,b)=>s+b.x,0)/l.length,z:l.reduce((s,b)=>s+b.z,0)/l.length},a0=Math.atan2(f.x-m.x,f.z-m.z);
 for(const r of[58,48,38])for(let i=0;i<7;i++){const a=a0+(i%2?1:-1)*Math.ceil(i/2)*.35+(slow(f)%1-.5)*.6,x=c.x+Math.sin(a)*r,z=c.z+Math.cos(a)*r;if(!W.free(x,z))continue;const p=h.find(x,z,1.5,f.x,f.z),e=p.at(-1);if(e&&Math.hypot(e.x-x,e.z-z)<5)return{x:e.x,z:e.z,path:p}}return null}
function rout(f,dt,talk){let q=f.rout;const on=w&&w.stage==='fight'&&of(f)===w.t;
 if(!q){if(f===qm||!on||f.watch||f.enemy||f.hidden||w.t0<=slow(f)||f.nerve===w||talk)return false;f.nerve=w;if(!bolts(f))return false;const to=refuge(f);if(!to)return false;q=f.rout={to,n:0,back:[f.x,f.z]};f.bed=null;f.path=to.path}
 if(!on&&!q.home){q.home=1;q.n=0;q.wait=1+slow(f)/3;f.path=[]}
 f.hidden=false;f.m.root.visible=dist(f,h.hero())<80;f.t+=dt;let mv=false;const goal=q.home?{x:q.back[0],z:q.back[1]}:q.to,far=Math.hypot(f.x-goal.x,f.z-goal.z);
 if(q.wait>0)q.wait-=dt;else if(!talk&&far>1.6){mv=h.life.walk(f,dt,q.home?q.v||1.5:3.5);if(!f.path.length){if(q.n++>4){if(q.home){f.rout=null;return false}q.to={x:f.x,z:f.z}}else f.path=h.find(goal.x,goal.z,.5,f.x,f.z)}}else if(q.home&&!talk){f.rout=null;f.path=[];return false}
 if(!mv&&!q.home&&w){const b=nearest(f);if(b)f.face=F.ang(f,b)}h.pose(f.m,f.x,f.z,f.face,dt,{t:f.t});return true}

// ---- who cries out, and when. How it sounds, and how many are heard at once, is for shouts.js. k: 1 when they go down
function screams(f,k){if(!w||w.stage!=='fight'||of(f)!==w.t||f.watch||f.enemy||f.hire||f.lead)return false;h.scream(f,k>=1?'down':'hit');return true}
let ear=0;function cries(dt){if((ear-=dt)>0)return;ear=.3;for(const f of folk()){if(f.watch||f.enemy||f.hire||f.hidden||f.down>0||of(f)!==w.t||w.t0<slow(f)-1)continue;
  const b=nearest(f),d=b?dist(b,f):99;if(f.saw!==w){if(d<40){f.saw=w;f.cry_=w.t0+2+R()*4;h.scream(f,'sees')}}else if(w.t0>f.cry_&&d<25&&(f.rout||f.bed&&f.bed.st==='to')&&f.path&&f.path.length){f.cry_=w.t0+4+R()*4;h.scream(f,'runs')}}}
const standing=b=>!b.dead&&!b.gone&&b.mode!=='yield'&&b.mode!=='flee',allies=()=>F.watch.filter(f=>!f.enemy&&!(f.down>0)&&!f.hidden&&(f.lead?!bystander():!w.home&&of(f)===w.t));
// a shut gate that somebody has to get through before they can reach the spot
function barred(b){const g=gates(w.t);if(!g.length)return null;if(!(b.look_>w.t0)){b.look_=w.t0+2;const l=h.find(w.spot.x,w.spot.z,2.5,b.x,b.z),e=l.at(-1)||b;b.bar_=dist(e,w.spot)>4?g.reduce((a,c)=>dist(a,b)<dist(c,b)?a:c):null}return b.bar_&&b.bar_.hp>0?b.bar_:null}
function batter(b,g,dt){if(!F.travel(b,g,4,dt,1.5))return F.show(b,dt);b.face=F.ang(b,g);const was=b.beat_||0;b.beat_=(was+dt/.9)%1;if(was<.62&&b.beat_>=.62)dent(g,5);F.show(b,dt,'slash',{t:b.beat_})}
function dent(g,k){const v=h.walls();if(v)return v.strike(g,k);g.hp-=k;h.thud(g.x,g.z);h.puff(g.x,W.ground(g.x,g.z)+1.2,g.z,.2);if(g.hp<=0){g.hp=0;const d=fort(w.t);d.breach&&d.breach(g);h.log('The gate is down.',w.home?'g':'r')}}
function hold(b,dt){if(!w)return F.show(b,dt);if((b.wait-=dt)>0)return F.show(b,dt);const i=w.gang.indexOf(b),k=w.gang.length,s=w.spot;
 if(w.home){const p=h.hero(),l=allies();if(p.playing)l.push(p);const e=l.filter(e=>dist(e,s)<30).sort((a,c)=>dist(a,b)-dist(c,b))[0];if(e&&!barred(b)){F.travel(b,e,4,dt,2);return F.show(b,dt)}}
 else{const g=barred(b);if(g)return batter(b,g,dt)}
 const a=i/k*2*PI,r=w.home?s.r:Math.min(1.7,s.r*.55),q=i||w.home?{x:s.x+Math.sin(a)*r,z:s.z+Math.cos(a)*r}:s,to=W.free(q.x,q.z)?q:s;if(F.travel(b,to,3.9,dt,.8)){b.face=i||w.home?a:b.face;return F.show(b,dt,'ready')}F.show(b,dt)}
const yielded=(b,dt)=>{const p=h.hero();b.face=F.ang(b,p);F.show(b,dt,'stand',{free:false})};
// your own fighters at a shut gate. True while they are busy with it
function ram(f,dt){if(!w||!w.home||w.stage!=='fight')return false;const g=barred(f);if(!g||dist(g,f)>28)return false;batter(f,g,dt);return true}
function fell(b,from){if(!w)return;if(b!==w.boss||!w.home)h.fallen().fell(b,w.home?w.old===YOU?null:w.old:w.rebel?null:w.by);if(from&&from.hero){h.xp('Combat',b.xp);h.xp('Vitality',Math.round(b.xp*.4))}
 if(b===w.boss&&w.home){b.dead=0;b.hp=1;b.mode='yield';b.foe=null;W.held(b.m.hand);F.say(b,['Enough! I yield.']);h.log(`${b.name.split(',')[0]} yields. Hold the ground ${w.where}.`,'g');return}
 if(!w.home){const l=w.gang.filter(standing);if(l.length&&(l.length<=w.gang.length*.34||b.boss&&l.length<=w.gang.length*.5)){l.forEach(b=>{b.mode='flee';b.foe=null});F.say(l[0],F.CRY.flee)}}}
// life.js asks this first for everybody. True: they are being looked after here
function visit(f,dt,talk){if(f.enemy){if(f.rs&&w&&w.gang.includes(f))h.barracks.visit(f,dt,talk);return true}if(!f.hire){if(f===qm)return bring(f,dt,talk);if(f.watch&&f.rout){f.hidden=false;if(f.lead||(f.duty&&f.duty(f,dt,talk))){if(f.lead)f.rout=null;f.path=[];return!f.lead}}return rout(f,dt,talk)}f.hidden=false;if(f.lead||f.busy)return f.duty(f,dt,talk)||(F.show(f,dt),true);
 f.off_ft=(f.off_ft||0)+dt;const p=h.hero(),a=F.ang(p,f);if(f.off_ft>16||dist(f,p)>34){f.quit=1;f.m.root.visible=false;return true}F.travel(f,{x:p.x+Math.sin(a)*45,z:p.z+Math.cos(a)*45},2.6,dt,2);F.show(f,dt);return true}

// ---- the strip that shows how it stands
document.head.append(Object.assign(document.createElement('style'),{textContent:`#siege{position:absolute;left:50%;top:14px;transform:translateX(-50%);width:min(320px,calc(100vw - 300px));min-width:200px;padding:8px 14px 10px;text-align:center;pointer-events:none}#siege[hidden]{display:none}#siege p{margin:0 0 6px;font-size:16px;line-height:1.2}#siege div{height:10px;background:#0c1012;border:1px solid var(--rim)}#siege i{display:block;height:100%;width:0;background:var(--ember)}#siege.bad i{background:#c8402c}#siege button{pointer-events:auto;margin-top:8px;min-height:32px;padding:4px 12px;font-size:14px}#siege button[hidden]{display:none}@media(max-width:1240px),(max-height:640px){#siege{top:104px}}@media(max-width:760px){#siege{top:auto;bottom:210px;width:210px}}`}));
const strip=Object.assign(document.createElement('div'),{id:'siege',className:'p',hidden:true});strip.setAttribute('role','status');strip.innerHTML='<p></p><div><i></i></div><button hidden><kbd>L</kbd> Sound the retreat</button>';strip.querySelector('button').onclick=()=>{retreat();const c=$('canvas');c&&c.focus({preventScroll:true})};$('#hud').append(strip);let shown='';
function tell(text,k){const v=text+(k*100|0)+w?.home+!!w?.back;if(v===shown)return;shown=v;strip.hidden=!text;if(!text)return;strip.querySelector('button').hidden=!(w.by===YOU&&!w.back);strip.firstChild.textContent=text;strip.querySelector('i').style.width=clamp(k,0,1)*100+'%';strip.classList.toggle('bad',!w.home)}

// ---- how it goes
const theirs_=theirs;
function fight(dt){const p=h.hero(),s=w.spot,r=s.r+.4;w.t0+=dt;cries(dt);if(w.back)return pulling(dt);
 // you fell, and they go on without you: until it is won, or nobody is left, or it has dragged on too long
 if(w.solo){if(p.playing&&dist(p,s)<60)w.solo=0;else{w.solo+=dt;if(!up().length)return over(false,`Nobody you left in ${name(w.t)} is coming back.`);if(w.solo>200)return retreat()}}
 // those who were asleep come out a few at a time
 if(w.late.length&&w.t0>12+(w.woke||0)*7){const f=w.late.shift();w.woke=(w.woke||0)+1;w.gang.push(f);F.gang.push(f)}
 // your own sword on the gate
 if(p.cut&&!w.cut&&w.home){const g=gates(w.t).find(g=>dist(g,p)<3.2);if(g)dent(g,4+h.power())}w.cut=p.cut;
 const foes=w.gang.filter(standing),mates=allies(),inside=(l,q)=>l.some(e=>dist(e,s)<q);let mine,theirs;
 if(w.home){const all=[...mates,...(p.playing?[p]:[])];mine=inside(all,r);theirs=inside(foes,9)||!!(w.boss&&standing(w.boss));w.away=!w.solo&&p.playing&&dist(p,s)>85&&!w.party.some(f=>!(f.down>0)&&dist(f,p)<70)?w.away+dt:0;if(w.away>12)return over(false,`You left ${name(w.t)} behind, and the raid came to nothing.`)}
 else{mine=inside(foes,r);theirs=inside([...mates,...(p.playing&&!bystander()?[p]:[])],9);if(!foes.length&&!w.gang.some(b=>b.mode==='flee'&&!b.gone&&!b.dead))return over(false);if(w.t0>300)foes.forEach(b=>{b.mode='flee';b.foe=null})}
 const need=w.home?HOLD:w.rob?ROB:THEIRS,far=theirs_()&&dist(p,s)>90;w.hold=clamp(w.hold+(mine&&!theirs?dt:mine?0:-dt*.5),0,need);
 tell(far?'':w.home?foes.length||w.late.length?`${Name(w.t)}: ${foes.length+w.late.length} still fighting`:mine?`Hold your ground: ${Math.ceil(need-w.hold)}`:`Stand ${w.where}`:mine&&!theirs?`They are ${w.rob?'robbing':'taking'} ${name(w.t)}: ${Math.ceil(need-w.hold)}`:bystander()?`${Name(w.t)} is under attack: ${foes.length} attackers left`:`Defend ${name(w.t)}: ${foes.length} left`,w.hold/need);
 if(w.hold>=need)over(true)}
function march(dt){const p=h.hero();w.t0+=dt;if(w.t0>DAY*1.2)return over(false,'Your fighters are tired of waiting, and have gone home.');if(!p.playing||W.away(p.x))return;const c=w.spot,g=gates(w.t);column(dt);const at=w.party.some(f=>!(f.down>0))?w.col.halt&&Math.min(dist(p,w.col),dist(p,c))<30:dist(p,c)<40||g.some(q=>dist(q,p)<24);if(w.col.halt&&!at&&!w.told){w.told=1;h.log(`Your fighters are within sight of ${name(w.t)}, waiting for you.`,'b')}if(at){assault();charge(w.party.filter(f=>!(f.down>0)))}}
function gather(dt){w.t0+=dt;const p=h.hero();if(formed()){if(!w.told){w.told=1;w.t0=Math.max(w.t0,1);w.since=0;h.log(`Your fighters are all in line. Godric is ${W.away(p.x)?'waiting for you outside':'looking for you'}.`,'b')}if((w.since+=dt)>DAY*.6)standDown()}}
// when they stand in line the quartermaster comes and finds you, wherever you are, and goes back to the post afterwards
function bring(f,dt,talk){const p=h.hero(),j=f.jobs[0];if(w&&w.stage==='muster'&&w.told&&!w.asked){if(W.away(p.x)||talk)return false;f.rout=null;let d=dist(f,p);
  if(d>70){const a=p.face+PI+(R()-.5)*1.4,q=open_(p.x+Math.sin(a)*30,p.z+Math.cos(a)*30),l=h.find(p.x,p.z,1,q.x,q.z);if(l.length){f.x=q.x;f.z=q.z;f.m.mo=null;f.way=null;d=30}}
  f.m.root.visible=true;f.path=[];f.t+=dt;if(d>2.3)F.travel(f,p,d>12?4.6:3,dt,2.1);else{f.face=F.ang(f,p);if(h.idle()&&!F.hunt.on){w.asked=1;h.talkTo(f);h.say(w.all?`Everybody is here, all ${w.party.length} of them, and they are ready to move. Which settlement is it to be?`:'They are in line, and they are ready to move. Which settlement is it to be?',[...quarter(),['Not yet. Let them stand easy.',0]])}}
  h.pose(f.m,f.x,f.z,f.face,dt,{t:f.t});return true}
 if(!f.rout&&!talk&&Math.hypot(f.x-j[0],f.z-j[1])>4&&!f.path.length)f.rout={home:1,n:0,wait:2,v:1.7,back:[j[0],j[1]]};return f.rout?rout(f,dt,talk):false}
// won: by whoever was attacking
function over(won,why){const q=w,{t,by}=q;tell('',0);
 // what the town has in its purse is shared out on the spot
 let c=0;const kept=F.raid&&F.raid.yours||0;if(won&&by===YOU&&t!==2){c=Math.floor(Math.min(150,(purse(t))*.5));h.econ.wage(t,c)}
 if(by===YOU&&q.stage==='fight'&&typeof Drill!=='undefined'&&Drill.survived)Drill.survived(q.party.filter(f=>!f.slain));
 const alone=q.solo;finish(q);if(won&&!q.rob)Realm.take(t,by);if(by===YOU&&!won)sour(q);
 if(by===YOU){if(won){n.dues[t]=0;if(!q.all)n.next=Math.max(n.next,DAY);if(t!==2){const r=h.work().n.rep;r[t]=Math.max(r[t],-30)}if(c)h.give('coins',c);h.chime();h.banner(Name(t),t===2?'is yours again':'is yours',4.5);h.xp('Combat',60);h.log(t===2?`${Name(t)} is yours again.`:`${Name(t)} is yours${c?`, and ${coins(c)} from its strongbox with it`:''}. ${h.taxed&&h.taxed(t)?'Its people pay you a tax from now on. To hear about it, ask any of its guards':`It owes you up to ${DUES} coins a day from now on: ask any of its guards`}${soldiers(t).length?'. They will march with you, too':', once it has some again'}.${alone?' They did it without you.':''}`,'g')}else h.log(why||`The raid on ${name(t)} has failed.`,'r')}
 else if(won&&q.rob)robbed(q);
 else if(won&&q.old!==YOU){h.log(`${Name(t)} has fallen. ${q.rebel?'Its old ruler holds it again':`${side(by)} holds it now`}.`,'b');if(dist(h.hero(),q.spot)<110)h.banner(Name(t),q.rebel?'has its old ruler back':`belongs to ${side(by)}`,4)}
 else if(won){if(t===2)n.fate='ask';h.banner(Name(t),'has fallen',4.5);h.log(`${Name(t)} belongs to ${q.rebel?'its old ruler':side(by)} now. ${t===2?'Your land, your goods and your tavern are still yours, but the meeting house is not.':'Whatever it still owed you is gone.'}`,'r');if(t!==2)n.dues[t]=0}
 else if(q.old!==YOU){h.log(`${Name(t)} has driven off ${q.rebel?'its old ruler':`the soldiers of ${side(by)}`}.${kept?' They saw who helped them.':''}`,kept?'g':'b');if(kept){h.xp('Combat',30);if(t!==2)h.work().deed(t,8)}}
 else{h.chime();h.xp('Combat',40);h.banner(Name(t),'has held',3.4);h.log(`They have been driven off. ${Name(t)} is still yours.`,'g');if(t!==2)h.work().deed(t,6)}
 h.ui();h.save()}
// everybody goes back to what they were doing. quiet: another game is being opened
function finish(q,quiet){w=null;for(const f of folk())if(f.enemy)back(f);for(const o of pools)for(const b of o){if(!quiet&&!b.gone&&b.m.root.visible&&(q.gang||[]).includes(b))off_.push({b,t:b.dead?12:30,lie:!!b.dead,to:q.t!=null?F.raid&&F.raid.from:null});else if(!off_.some(e=>e.b===b)||quiet)b.m.root.visible=false;b.dead=1}if(quiet)off_.length=0;n.next=Math.max(n.next,q.all?25:DAY*.3);for(const e of[...folk(),...h.npcs])if(e.max&&!e.watch&&!(e.down>0))e.hp=e.max;
 for(const f of q.party||[]){if(f.slain)continue;f.lead=0;f.inline=0;f.trek=0;f.way=null;if(!f.hire){f.leave=quiet?0:14;if(q.all&&!quiet&&dist(f,f.post)>60){const j=f.jobs&&f.jobs[f.ji||0]||[f.post.x,f.post.z];f.leave=0;f.path=[];f.rout={home:1,n:0,wait:2+R()*3,v:2.6,back:[j[0],j[1]]}}}}n.paid=0;F.peace(quiet?0:DAY);Realm.setWar(null)}
// when it is over the others do not vanish: whoever is standing walks off, and whoever is not lies there a little longer
const off_=[];function leave(dt){const p=h.hero();for(let i=off_.length;i--;){const e=off_[i],b=e.b;e.t-=dt;if(w&&w.gang&&w.gang.includes(b)){off_.splice(i,1);continue}const d=dist(b,p);if(e.t<=0&&(d>22||e.t<-20)||d>95){b.m.root.visible=false;off_.splice(i,1);continue}if(!e.lie){b.block=0;b.st='';if(e.to)F.travel(b,e.to,2.4,dt,2);F.show(b,dt)}}}
// the till of a town without a meeting house
function robbed(q){const E=h.estate.E,c=Math.floor(Math.min(200,E.purse*.5)),f=Math.floor(E.stock.veg*.3),b=Math.floor(E.stock.bread*.3);if(c)h.estate.pay?h.estate.pay(c,'stolen'):E.purse-=c;E.stock.veg-=f;E.stock.bread-=b;const l=[c?coins(c):'',f?`${f} vegetable${f>1?'s':''}`:'',b?b>1?`${b} loaves`:'a loaf':''].filter(Boolean);h.banner(Name(q.t),'has been robbed',4);h.log(`The soldiers of ${side(q.by)} are off with ${l.length?l.length>2?`${l[0]}, ${l[1]} and ${l[2]}`:l.join(' and '):'nothing at all, because there was nothing to find'}. The town is still yours: it has no meeting house for anybody to sit in.`,'r')}

// bandits: a few coins for each of them who got away with something
function lifted(k){const E=h.estate.E,c=Math.floor(Math.min(k*20,E.purse*.5));if(!c)return'';h.estate.pay?h.estate.pay(c,'stolen'):E.purse-=c;return`${coins(c)} from the till`}

// ---- your own town has fallen, and whoever took it gives you a choice. fate: 'ask', 'stay' or 'out'. It is over when you win the town back
let wait_=0,calm=0;const lord=()=>side(Realm.owner(2)),lost=()=>!Realm.yours(2)&&h.estate.open(),out=()=>lost()&&n.fate==='out';
function ask(){h.panel(`${Name(2)} belongs to ${lord()}`,'The captain has the keys of the meeting house, and wants to know what to do about you.',[{icon:'key',name:'Remain',info:`You keep your house, your tavern and all that is stored in them. ${Realm.NAMES[Realm.owner(2)]} holds the town, and takes up to ${DUES} coins a day from its earnings.`,cost:'',label:'Stay',go:()=>{h.close();n.fate='stay';h.log(`You bow your head, for now. Talk to Tamsin or to Godric when you are ready to win ${name(2)} back.`,'b');h.save()}},{icon:'steel',name:'Go into exile',info:'You leave with what you carry, and the guards turn you away from now on. What you have stored there is locked up, not lost.',cost:'',label:'Go',go:()=>{h.close();n.fate='out';const s=seat();h.log(`You are put out on the road. Godric went ahead, and waits for you in ${s?name(s.t):'the nearest town'}: ask there for swords to win ${name(2)} back. If you would sooner live there quietly, any guard of ${lord()} can take word that you will.`,'r');turnOut();h.save()}}])}
// back over the edge of the land, on the side of the road
function turnOut(){calm=3;const L=h.estate.LAND,c=centre(2),g=L.gate||[c.x-20,c.z],r=(c.out||L.r)+7,a=Math.atan2(g[0]-c.x,g[1]-c.z);let p=open_(c.x+Math.sin(a)*r,c.z+Math.cos(a)*r);h.move(p.x,p.z,a)}
function exile(dt){if(!lost()){if(n.fate)n.fate='';return}const p=h.hero();if(!n.fate)n.fate='stay';if(W.away(p.x)||w||(calm=Math.max(0,calm-dt))>0)return;
 if(n.fate==='ask'){if((wait_-=dt)<=0&&h.idle()){wait_=20;ask()}return}
 if(n.fate!=='out')return;const c=centre(2),d=dist(p,c),r=c.out||h.estate.LAND.r;if(d>r){wait_=0;return}if(!wait_){wait_=.01;h.banner(Name(2),'You are not welcome here',3);h.log(`The soldiers of ${lord()} have seen you. Turn round, or they will turn you round.`,'r')}else if((wait_+=dt)>7&&h.idle()){wait_=0;turnOut();h.log('They walk you back to the road, one at each elbow.','r')}}
function callOff(){if(w&&w.stage==='muster')return standDown();if(w&&w.by===YOU)over(false,'You call it off, and everybody goes home.')}
// you went down. Whoever came with you fights on, or waits for you if they had not begun
function lose(){if(!w||w.by!==YOU||w.stage==='muster')return;const l=up();if(!l.length)return over(false,`Without you the attack on ${name(w.t)} falls apart.`);
 if(w.stage==='march')return h.log(`Your fighters will wait for you within sight of ${name(w.t)}.`,'b');if(w.back)return;w.solo=1;w.away=0;h.log(`${crowd(l)} ${l.length>1?'fight':'fights'} on in ${name(w.t)} without you. You can still sound the retreat.`,'b')}
// ---- the retreat: everybody turns and runs for open ground, back the way they came. They run faster than whoever is after them, who will not follow far
const up=()=>w?w.party.filter(f=>!f.slain&&!(f.down>0)):[],CLEAR=44,RUN=45;
function haven(){const s=w.spot,e=w.front||w.gate,a0=e&&dist(e,s)>4?Math.atan2(e.x-s.x,e.z-s.z):0;for(const r of[64,56,50])for(let i=0;i<14;i++){const a=a0+(i%2?1:-1)*Math.ceil(i/2)*.22,x=s.x+Math.sin(a)*r,z=s.z+Math.cos(a)*r;if(!W.free(x,z))continue;const l=h.find(x,z,2,s.x,s.z),q=l.at(-1);if(q&&Math.hypot(q.x-x,q.z-z)<4)return{x,z}}return open_(s.x+Math.sin(a0)*50,s.z+Math.cos(a0)*50)}
function retreat(){if(!w||w.by!==YOU||w.stage!=='fight'||w.back)return false;const l=up();if(!l.length){over(false,`You give up the attack on ${name(w.t)}.`);return true}w.back={...haven(),t:0};for(const f of l){f.foe=null;f.st='';f.block=0;f.busy=false;f.way=null;f.path=[]}F.say(l[0],['Back! Everybody back!','Fall back! Run!']);h.banner('Retreat','Get clear of the town',2.6);h.log(`You sound the retreat. ${crowd(l)} ${l.length>1?'break':'breaks'} off and ${l.length>1?'run':'runs'} for it.`,'r');return true}
function flee(f,dt){if(!w||!w.back||!w.party.includes(f))return false;f.foe=null;f.st='';f.block=0;f.busy=false;const i=f.lead-1,q={x:w.back.x+i%3*1.3-1.3,z:w.back.z+(i/3|0)*1.3};F.travel(f,W.free(q.x,q.z)?q:w.back,5.3,dt,1);F.show(f,dt);return true}
function pulling(dt){const p=h.hero(),s=w.spot,l=up(),b=w.back;b.t+=dt;tell(`Retreat: ${l.filter(f=>dist(f,s)<=CLEAR).length} still to get clear`,Math.min(1,b.t/RUN));if(b.t<RUN&&(l.some(f=>dist(f,s)>CLEAR?false:true)||!w.solo&&p.playing&&dist(p,s)<CLEAR&&l.length))return;
 over(false,l.length?`The raid on ${name(w.t)} has failed, but ${crowd(l)} got away.`:`The raid on ${name(w.t)} has failed. Nobody else got away.`)}
const recall=()=>w&&w.stage==='fight'?retreat():callOff();
addEventListener('keydown',e=>{if(e.code!=='KeyL'||e.repeat||e.metaKey||e.ctrlKey||e.altKey||/INPUT|TEXTAREA/.test((e.target||{}).tagName||'')||!h.hero().playing)return;if(retreat())e.preventDefault()});
// ---- a raid that failed is not forgotten. The ruler thinks less of your word, and while you are short of guards they may march on you. A peace puts an end to it
function sour(q){if(q.stage!=='fight'||q.old===YOU)return;const o=q.old,gone=q.party.filter(f=>f.slain&&!f.hire).length;Pacts.trust(o,YOU,-15);Pacts.feel(o,YOU,-10,'raid');const mine=Realm.held(YOU).filter(t=>aim(t));if(!mine.length||!Realm.held(o).length||h.fallen().force(o)<3||Pacts.bars(o,YOU)||R()>Math.min(.85,.45+gone*.1))return;
 n.vow=o;const d=(1+R())*DAY;n.safe=Math.min(n.safe,d-WARN-20);n.next=Math.min(Math.max(n.next,d),d);h.log(`${side(o)} will not let this rest. They may march on you while you are short of guards. Fill your posts, or make peace with them.`,'r')}
// where they would strike: whichever place of yours has the fewest to defend it
function revenge(){const o=n.vow;n.vow=null;if(o==null||!Realm.held(o).length||h.fallen().force(o)<3||Pacts.bars(o,YOU))return null;const l=Realm.held(YOU).filter(t=>aim(t)&&!(w&&w.t===t)).sort((a,b)=>soldiers(a).length-soldiers(b).length);return l.length?{t:l[0],by:o,vim:Math.round(R()*100)/100}:null}

// ---- what a town you hold owes you, day by day. It comes out of the town's own purse, and it waits there until you ask for it
function day(){for(const t of[0,1,3])if(Realm.yours(t)&&!(h.taxed&&h.taxed(t))){const c=Math.floor(Math.min(DUES,KEEP-n.dues[t],purse(t)));if(c>0){h.econ.wage(t,c);n.dues[t]+=c}}
 if(!Realm.yours(2)&&h.estate.open()){const E=h.estate.E;h.estate.dues?h.estate.dues(DUES):h.estate.pay?h.estate.pay(DUES,'towns'):E.purse=Math.max(0,E.purse-DUES)}}
function clockwork(dt){n.day-=dt;while(n.day<=0){n.day+=DAY;day()}}
const collect=t=>{const c=n.dues[t];if(!c)return h.say('Nothing yet. Come back in a day or so.',[END]);if(!h.give('coins',c))return h.say('You have nowhere to put it. Make some room in that pack.',[END]);n.dues[t]=0;h.save();h.say(`${coins(c)}. That is what has come in since the last time.`,[END])};
function offers(id){const f=folk().find(f=>f.id===id);if(!f)return[];const t=of(f),o=[];if(id==='godric'){const v=h.walls();return[...quarter(),...(v&&v.quarter?v.quarter():[])]}if(w&&w.by===YOU&&w.party.includes(f))return[[w.stage==='fight'?'Fall back! Everybody!':'Everybody go home. The raid is off.',()=>{h.close();recall()}]];
 if(f.watch&&t!==2&&Realm.yours(t))o.push(['What does the town owe me?',()=>collect(t)]);if(out()&&f.watch&&!f.hire&&Realm.owner(t)===Realm.owner(2)&&!w)o.push([`Tell your ruler I will live quietly in ${name(2)}.`,()=>{n.fate='stay';h.save();h.say('I will send word. Keep your head down and pay what you owe, and nobody will stop you at the edge of the fields.',[END])}]);if(!Realm.yours(2)&&(id==='tamsin'||f.own&&f.watch)&&!w)o.push(['Let us take our town back.',()=>busy()?h.say(busy(),[END]):plan(2)]);return o}
function page(){const any=Realm.TOWNS.some(t=>Realm.owner(t)!==t)||n.told||w||place(2)||h.estate.open();if(!any)return'';const mine=[0,1,3].filter(t=>Realm.yours(t));return`<div class="town"><h3>Banners</h3>${Realm.TOWNS.filter(t=>t!==2||h.estate.open()).map(t=>`<p><b>${Name(t)}</b>: ${Realm.yours(t)?'yours':t===Realm.owner(t)?'its own ruler':`held by ${side(Realm.owner(t))}`}.${mine.includes(t)&&n.dues[t]?` ${coins(n.dues[t])} waiting for you.`:''}</p>`).join('')}${n.told?`<p><b>${n.told.rebel?'The old ruler':side(n.told.by)}</b> is coming for ${name(n.told.t)}.</p>`:''}${out()?`<p>You are in exile from <b>${name(2)}</b>.</p>`:''}</div>`}

function update(dt){const p=h.hero();if(refund){const c=refund;refund=0;h.give('coins',c);h.log(`The raid had not begun, so your hired swords gave back ${coins(c)}.`,'b')}
 for(const f of folk().filter(f=>f.quit))h.life.leave(f);
 if(!p.playing)return;staff(dt);leave(dt);exile(dt);n.safe=Math.max(0,n.safe-dt);clockwork(dt);if(w&&w.all){n.next=Math.max(10,n.next-dt*3);if(!n.told&&n.next<=WARN*.5)warn()}if(w)return w.stage==='muster'?gather(dt):w.stage==='march'?march(dt):fight(dt);
 if((tick+=dt)<1)return;const s=tick;tick=0;
 // bandits first: never two troubles at once
 if(F.raid){n.next=Math.max(n.next,n.told?20:WARN+DAY*.5);return}n.next-=s;if(!n.told&&n.next<=WARN)warn();if(n.told&&n.next<=0&&(!W.away(p.x)||!Realm.yours(n.told.t)))incoming()}
// hours slept away. An attack waits until you are up
function pass(t){clockwork(t);n.safe=Math.max(0,n.safe-t);n.next=n.told?Math.max(30,n.next-t):Math.max(WARN,n.next-t)}
const save=()=>({own:Realm.save(),next:Math.round(n.next),safe:Math.round(n.safe),fate:n.fate,vow:n.vow??null,day:Math.round(n.day),dues:n.dues.slice(),told:n.told,paid:w&&w.by===YOU&&w.stage!=='fight'?n.paid:0});
function load(d){if(w)finish(w,true);tell('',0);for(const f of[...folk()]){f.rout=f.nerve=f.saw=null;if(f.hire||f===qm)h.life.leave(f)}qm=null;qt=0;n=fresh();refund=0;const o=d&&typeof d==='object'?d:{};if(o.next>0)n.next=Math.min(+o.next,DAY*8);if(o.safe>=0)n.safe=Math.min(+o.safe,DAY*8);if(['ask','stay','out'].includes(o.fate))n.fate=o.fate;if([0,1,3].includes(o.vow))n.vow=o.vow;if(o.day>0)n.day=Math.min(+o.day,DAY);if(Array.isArray(o.dues))n.dues=[0,1,2,3].map(t=>clamp(o.dues[t]|0,0,KEEP));
 const q=o.told;if(q&&[0,1,2,3].includes(q.t)&&[0,1,3].includes(q.by))n.told={t:q.t,by:q.by,vim:clamp(+q.vim||0,0,1),...(q.rebel?{rebel:1}:{})};if(o.paid>0)refund=Math.min(o.paid|0,HIRE*3);Realm.load(o.own)}
Object.assign(Realm,{exiled:t=>t===2&&out(),scared,rows,council});
return{bystander,join,within,home,place,rows,council,plan,start,callOff,lose,retreat,flee,recall,prey,spoil,called,scared,screams,at,hold,yielded,fell,ram,visit,offers,page,knocked:()=>!w||w.home?40:w.old===YOU?60:100,scare:f=>h.scream(f,'runs'),summon,exile,lifted,choose,home_:()=>h.estate.open()?home:null,order,muster,where,formed,get qm(){return qm},update,pass,save,load,warn,incoming,soldiers,ready,goals:()=>w&&w.by===YOU&&w.stage!=='muster'?[w.gate&&w.stage==='march'?w.gate:w.spot]:[],get now(){return w},get n(){return n}}};
