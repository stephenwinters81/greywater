// How a town finds its guards. Nobody appears out of nowhere: the quartermaster, or whoever leads the watch, walks up to people who live in the town and asks.
// Whoever says yes puts down their old work, walks to the defence chest, and is a guard from then on, with the same name and the same face.
// In your own town you say how many guards there should be, and Godric keeps that many, also after some of them have died. Newcomers with nowhere to
// sleep are asked as well, because the watch has beds. What a recruit costs, and how many guards a town may have, is in walls.js.
// Towns: 0 Greywater, 1 Thornmere, 2 the player's own, 3 Saffra.
const Recruits=(W,h)=>{ // h: life, hero, hour, walls, towns, estate, econ, family, nights, newcomers, war, hold, talking, raided, say, say2, log, save
const R=Math.random,DAY=W.DAY,T4=[0,1,2,3],AGAIN=2,REST=200,NEXT=60;// AGAIN: days before the same person is asked twice. REST, NEXT: seconds until the next try, after a yes and after a no
const gap=(a,b)=>Math.hypot(a.x-b.x,a.z-b.z),near=(q,d)=>gap(q,h.hero())<d,any=l=>l[R()*l.length|0],first=f=>f.name.replace(/^Old /,'').split(/[ ,]/)[0],folk=()=>h.life().folk,of=f=>f.own?2:f.town||0,P=n=>`${n} coin${n===1?'':'s'}`;
const NAME=t=>t===2?(h.estate().E.name||'your town'):['Greywater','Thornmere','','Saffra'][t],mine=t=>typeof Realm==='undefined'?t===2:Realm.yours(t),today=()=>h.econ().n.day;
// want: how many guards you have asked for, null until you say. asked: who has said no, and on which day
let want=null,asked=new Map(),wait=[30,40,50,60];const run=[null,null,null,null];

// ---- who could be asked: a grown person of the town with no husband, wife or child, and no post that the town cannot do without
const born=f=>/^new\d+$/.test(f.id)||f.adult;
const trade=f=>{const w=h.estate().E.who.find(w=>w[0]===f.id);return w?w[1]:''};
const only=f=>{const k=trade(f);return(k==='farmer'||k==='baker')&&h.estate().E.who.filter(w=>w[1]===k).length<2};
const lives=(f,t)=>f&&f.kind==='folk'&&(f.town||0)===t&&!f.own&&born(f)&&!f.child&&!f.watch&&!f.gone&&!f.asks&&!f.off_&&!f.passing&&!f.serve&&!f.keep&&!f.staff&&!f.ruler&&!f.enemy&&!f.hire&&!f.law&&!f.desk&&!f.peddle&&!f.clerk&&h.family().with(f).length<2&&!(t===2&&only(f));
const fresh=f=>!asked.has(f.id)||today()-asked.get(f.id)>=AGAIN;
const idle=f=>h.econ().trips.free(f)&&!f.ask&&!f.fest&&!f.date&&!f.make&&f.x<900&&!h.hold(f);
const people=t=>folk().filter(f=>lives(f,t)&&fresh(f));
// people without work first, then whoever stands nearest
const pick=(t,from,l=people(t))=>l.map(f=>[f,(t===2&&trade(f)?500:0)+gap(f,from||f)]).sort((a,b)=>a[1]-b[1]).map(q=>q[0])[0];
// the same question on the same day gets the same answer
const luck=(f,d=today())=>{let a=d*31+7;for(const c of f.id)a=(a*33+c.charCodeAt(0))%9973;return a*17%100};
const willing=(f,t)=>luck(f)<(f.asks!==undefined?80:t===2&&trade(f)?35:55);

// ---- how many are missing, and whether there is money for one more
const missing=t=>h.walls().missing(t,want),short=t=>h.walls().scarce(t),calm=t=>!h.war().now&&!h.raided(t)&&!h.walls().danger(t),there=t=>!h.towns().TOWN[t].off&&(t!==2||h.estate().open());
const open=t=>there(t)&&calm(t)&&missing(t)>0&&!short(t)&&!run[t];
// kept back in the chest while there is somebody to ask, so that steel is not bought with a recruit's coins
const reserve=t=>there(t)&&missing(t)>0&&(run[t]||people(t).length)?h.walls().HIRE[0]:0;

// ---- who goes and asks
const can=f=>f&&!(f.errand||f.slain||f.busy||f.lead||f.escort||f.rs||f.hidden||f.bed||f.guest||f.toil||f.law||f.gone||f.down>0||f.flee>0||f.fall>0||f.rout||f.x>900)&&!h.hold(f)&&!(f.max&&f.hp<f.max*.6);
function asker(t){const q=h.war().qm;if(q&&!q.gone&&of(q)===t)return can(q)?q:null;const l=folk().filter(f=>f.watch&&!f.hire&&of(f)===t&&can(f)),c=typeof Captains==='undefined'?null:l.find(f=>Captains[f.id]===t);return c||l[0]||null}

// ---- what is said
const ASK=['The watch is short of people. Two coins a day, a bed and hot soup.','Have you ever held a spear? The watch needs you.','There is an empty bunk in the watch. Will you take it?'],
YES=['Somebody has to. Yes.','A bed, and soup? Where do I sign?','I was getting tired of my own work. Yes.','For this town? Yes.'],NO=['Not me. I like my fingers where they are.','Ask me another day.','I have work of my own to do.','I would be no use to you. Sorry.'],
GOOD=['Good. Go to the defence chest and get a helmet.','Good. They will find you a helmet at the chest.'],BAD=['Fair enough.','Think it over.','No harm in asking.'];
const talk=(f,l)=>{if(near(f,24)&&!h.talking())h.say2(f,any(l))};

// ---- one round of asking: over to them, the question, the answer, and then the walk to the chest
const held=[0,0,0,0];// how often there was somebody to do the asking, but they were busy
function start(t){const a=asker(t);if(!a&&h.walls().guards(t)&&held[t]++<5)return false;held[t]=0;const b=pick(t,a,people(t).filter(idle));if(!b)return false;const r=run[t]={t,a,b,st:'go',t0:0};
 // nobody left in the watch to ask: they have heard, and come by themselves
 if(!a){if(!willing(b,t)){asked.set(b.id,today());run[t]=null;wait[t]=NEXT;return false}off(r);return true}
 const at=()=>run[t]===r&&!b.gone&&!b.hidden&&!b.bed&&b.x<900?{x:b.x,z:b.z,r:1.5}:null;
 a.path=[];a.wait=999;a.errand={kind:'recruit',t,v:1.6,steps:[{to:at,secs:.1},{to:at,secs:.1},{to:at,act:'chat',secs:12,start(){meet(r)}}]};return true}
function meet(r){const{a,b,t}=r;if(run[t]!==r)return;if(!idle(b)||gap(a,b)>4){stop(t);wait[t]=12;return}r.st='talk';r.t0=0;r.i=0;r.yes=willing(b,t);b.path=[];b.wait=999;b.errand={kind:'recruit',t,steps:[{to:()=>({x:b.x,z:b.z,r:.6,face:Math.atan2(a.x-b.x,a.z-b.z)}),act:'chat',secs:12}]}}
function speak(r,dt){const{a,b,t}=r;r.t0+=dt;const i=r.t0<.4?0:r.t0<4?1:r.t0<7.6?2:3;if(i===r.i)return;r.i=i;if(i===1)talk(a,ASK);if(i===2)talk(b,r.yes?YES:NO);if(i===3){talk(a,r.yes?GOOD:BAD);free(a);if(r.yes)off(r);else{asked.set(b.id,today());if(near(b,40))h.log(`${first(a)} asked ${first(b)} to join the watch. ${first(b)} said no.`);free(b);run[t]=null;wait[t]=NEXT}}}
// to the chest, for a helmet and a blade
function off(r){const{b,t}=r;r.st='walk';r.a=null;r.t0=0;b.path=[];b.wait=999;b.errand={kind:'recruit',t,v:1.6,steps:[{to:()=>h.walls().chestAt(t),act:'pick',secs:3,then(){if(run[t]===r)sign(b,t)}}]}}
// back to whatever they were doing
function free(f){if(!f||!f.errand||f.errand.kind!=='recruit')return;f.errand=null;f.wait=4;W.held(f.m.hand,f.held||undefined);if(f.asks!==undefined)return;const j=f.jobs&&(f.jobs[f.ji||0]||f.jobs[0]);if(j&&!f.gone)f.path=h.find(j[0],j[1],.05,f.x,f.z)}
function stop(t){const r=run[t];if(!r)return;run[t]=null;free(r.a);if(r.guest)turned(r.b,t);else free(r.b)}
const turned=(f,t)=>{free(f);if(!f.gone)h.newcomers().away(f,t)};

// ---- they join. The villager is struck off every list of the town, and the guard who takes their place is the same person
const LOOK=['skin','hair','long','beard','beardL','stubble','nose','jaw','iris','style'];
function card(f){const l={};for(const k of LOOK)if(f.look&&f.look[k]!==undefined)l[k]=f.look[k];return{n:f.name.split(',')[0],g:h.family().sex(f),k:(f.name.split(', ')[1]||'').slice(0,30),id:f.id,s:+(f.s||1).toFixed(3),l}}
function sign(b,t){const r=run[t],guest=r&&r.guest;run[t]=null;if(missing(t)<1||short(t)||!there(t)){if(guest)turned(b,t);else free(b);wait[t]=NEXT;return null}
 const who=card(b),at={x:b.x,z:b.z,face:b.face},was=trade(b);b.errand=null;
 if(!guest&&t===2)h.estate().farewell(b);h.towns().forget(b.id);h.family().forget(b.id);h.nights().drop(b.id);h.life().leave(b);b.m.root.traverse(o=>{if(o.isMesh)o.geometry.dispose()});asked.delete(b.id);
 const f=h.walls().hire(t,who,at);wait[t]=REST;if(!f)return null;
 if(mine(t)||near(at,110))h.log(`${who.n}, ${who.k||'neighbour'}, has joined the watch in ${NAME(t)}.${was?` The town has lost a ${was}.`:''}`,'g');
 if(t===2&&missing(2)<1){h.log('That is as many guards as you asked for.','g')}h.save();return f}
// somebody on the road with nowhere to stay. The watch has a bed for them. True: they are on their way to the chest
function enrol(f,t,sure){if(!open(t)||h.hour()<6||h.hour()>20||!sure&&!willing(f,t))return false;const b=h.newcomers().toWatch(f,t),r=run[t]={t,a:null,b,guest:1,t0:0};off(r);if(!sure)talk(b,['The watch, then. A bed is a bed.','Then I will take the helmet, and the soup.']);return true}
// the helmet handed back, because nobody paid: a villager again if there is room, and otherwise down the road
function back(t,who,at){const n=/^new(\d+)$/.exec(who&&who.id||'');if(!n||!there(t))return;h.newcomers().again(+n[1],t,at)}

// ---- every moment
let tick=0;
function update(dt){for(const r of run)if(r&&r.st==='talk')speak(r,dt);if((tick+=dt)<1)return;const s=tick;tick=0;const q=h.hour();
 for(const t of T4){wait[t]-=s;const r=run[t];if(r){r.t0+=r.st==='talk'?0:s;const lost=f=>!f||f.gone||f.slain||f.down>0||f.flee>0||!f.errand||f.errand.kind!=='recruit';
   if(!calm(t)||r.t0>150||(r.st==='walk'?lost(r.b):lost(r.a)||r.st==='talk'&&lost(r.b))){stop(t);wait[t]=Math.max(wait[t],20)}continue}
  if(wait[t]>0||q<7.5||q>17.5||!open(t))continue;if(!start(t))wait[t]=Math.max(wait[t],15)}}
// hours slept through: about three people a day are talked into it, and the rest have said no
function pass(sec){for(const t of T4){const r=run[t];if(r){stop(t)}wait[t]-=sec;for(let i=0;i<Math.round(sec/DAY*6)&&open(t);i++){const b=pick(t);if(!b)break;if(!willing(b,t)||!idle(b)){asked.set(b.id,today());continue}sign(b,t)}wait[t]=Math.max(20,wait[t])}
 for(const[id,d]of asked)if(today()-d>AGAIN*2)asked.delete(id)}

// ---- what the player hears and sets
const have=()=>h.walls().guards(2),most=()=>h.walls().most(2);
function set(n){want=n===null?null:W.clamp(n|0,0,most());h.save()}
// why nobody is being taken on, or what is happening about it
function word(t){const m=missing(t),r=run[t],s=there(t)&&h.walls().scarce(t),q=h.war().qm,who=q&&!q.gone&&of(q)===t?first(q):'The watch';
 if(t===2&&want===null)return'Say how many guards you want, and they will be looked for among the people who live here.';if(m<1)return t===2&&have()<want?'There is no room for more.':'Every post is filled.';
 const e=`${m} post${m>1?'s':''} empty. `;if(s)return e+s;if(r)return e+(r.st==='walk'?`${first(r.b)} is on the way to join.`:`${first(r.a)} is on the way to ask ${first(r.b)}.`);if(!calm(t))return e+'Nobody is asked while there is fighting.';
 if(!people(t).length)return e+(folk().some(f=>lives(f,t))?'Everybody has been asked, and said no. They may think again in a day or two.':'There is nobody left to ask, until more people come to live here.');return e+(h.hour()<7.5||h.hour()>17.5?`${who} will ask around in the morning.`:`${who} is asking around.`)}
function ask(){const n=have(),m=most(),l=[...new Set([n+1,n+2,n+4,m])].filter(k=>k<=m&&k>n);
 h.say(`${want===null?'You have not told me how many you want.':`You asked for ${want}.`} We have ${n}, and there is room for ${m}. ${word(2)}`,[...l.map(k=>[`Keep ${k} guards.`,()=>{set(k);h.say(`${k} it is. I will ask in the town. Each one costs ${P(h.walls().HIRE[0])} and ${h.walls().HIRE[1]} iron bars from the chest, and two coins a day. Whoever joins leaves their old work, so choose with care. If somebody falls, I will find another.`,[['Good.',0]])}]),
  ...(want!==null&&want>n?[['No more for now. We have enough.',()=>{set(n);h.say('As you say. I will only fill the posts of those we lose.',[['Good.',0]])}]]:[]),['Leave it as it is.',0]])}
const offers=()=>h.walls().ready2()?[['I want to talk about how many guards we have.',ask]]:[];
// in the list of the defence chest
const rows=again=>{const n=have(),m=most(),w=want===null?n:want;return[{icon:'helm',name:'Guards to keep',info:`${word(2)} Each costs ${P(h.walls().HIRE[0])} and ${h.walls().HIRE[1]} iron bars, then two coins a day.`,cost:`<em class="${n>=w?'ok':'no'}">${n} of ${w}</em>`,off:w>=m,label:w>=m?'No room':'One more',go(){set(w+1);again()}},
 ...(want!==null&&want>0?[{icon:'helm',name:'Fewer guards',info:'Nobody is sent away. Empty posts above this number are not filled again.',cost:'',label:'One fewer',go(){set(want-1);again()}}]:[])]};

const save=()=>({want,asked:[...asked],wait:wait.map(v=>Math.round(Math.max(0,v)))});
function load(d){for(const t of T4)run[t]=null;for(const f of folk())if(f.errand&&f.errand.kind==='recruit'){f.errand=null;f.path=[]}const o=d&&typeof d==='object'?d:{};want=Number.isFinite(o.want)?W.clamp(o.want|0,0,30):null;
 asked=new Map((Array.isArray(o.asked)?o.asked:[]).filter(q=>Array.isArray(q)&&typeof q[0]==='string'&&Number.isFinite(q[1])).slice(0,80));wait=[30,40,50,60].map((v,t)=>Array.isArray(o.wait)&&Number.isFinite(o.wait[t])?W.clamp(o.wait[t],10,REST):v)}
// the arms part asks walls.js what the chest lacks for a suit of steel. A recruit comes before that
const link=w=>{const f=w.lacks;if(f)w.lacks=t=>{const k=reserve(t),d=w.D[t];d.c-=k;try{return f(t)}finally{d.c+=k}}};
return{update,pass,save,load,enrol,back,word,offers,rows,ask,set,start,stop,sign,people,lives,willing,missing,reserve,link,open,asked:()=>asked,run,get wait(){return wait},get want(){return want}}};
