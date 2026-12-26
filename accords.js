// What rulers ask of each other when it matters: allies who come when a town is attacked, and leave for a trader to come in and sell.
// Who is allied, and who trades, is kept by pacts.js. The letters are envoys.js. The fights are warfare.js, and the traders merchants.js.
const Accords=(W,h)=>{ // h: envoys, war, life, towns, seats, rules(), hero() {x, z, playing}, hour(), say, log, chime, save, ui, close
const YOU=2,DAY=W.DAY,HOUR=DAY/24,R=Math.random,END=['Goodbye.',0],E=()=>h.envoys(),dist=(a,b)=>Math.hypot(a.x-b.x,a.z-b.z),LORD=o=>E().LORD[o],town=t=>E().town(t),cap=s=>s[0].toUpperCase()+s.slice(1),first=f=>f.name.split(/[ ,]/)[0],any=l=>l[R()*l.length|0];

// ---- allies. MANY: how many guards come, LEFT: how many always stay at home, COME: seconds into the fight before they are there, NEAR: how close you have to be to count as having come
const MANY=3,LEFT=1,COME=14,NEAR=80;
let call=null,seen='',fight=null,fresh=1;// call: an ally of yours who has asked for help {o, t, by, word: '', 'come', 'send' or 'no'}. fight: the attack going on now
const guards=o=>Realm.held(o).flatMap(t=>h.war().soldiers(t).map(f=>({f,t}))).filter(q=>!q.f.lead&&!q.f.escort&&!q.f.busy&&!q.f.rs&&!q.f.aid_&&!(q.f.down>0)&&!q.f.enemy&&!q.f.errand&&!q.f.guest);
const can=o=>Math.max(0,Math.min(MANY,guards(o).length-LEFT)),spare=()=>can(YOU);
// they come in by the road from their own side, and from then on they fight as if the town were theirs
function send(o,t){const l=guards(o).slice(0,can(o)),c=h.towns().TOWN[t],p=h.hero();if(!l.length)return[];const from=h.towns().TOWN[l[0].t],a0=Math.atan2(from.x-c.x,from.z-c.z);let at=null;
 for(const r of[46,40,34,28])for(let i=0;i<9&&!at;i++){const a=a0+(i%2?1:-1)*Math.ceil(i/2)*.3,q=E().riders.open(c.x+Math.sin(a)*r,c.z+Math.cos(a)*r);if(dist(q,p)>16&&dist(q,c)<60)at=q}at||=E().riders.open(c.x+Math.sin(a0)*34,c.z+Math.cos(a0)*34);
 l.forEach(({f},i)=>{const q=E().riders.open(at.x+i*1.4-1.4,at.z+(i%2)*1.2);f.aid_=1;f.aid=t;f.x=q.x;f.z=q.z;f.path=[];f.way=null;f.bed=null;f.hidden=false;f.rout=null;f.m.mo=null});return l.map(q=>q.f)}
function home(l){for(const f of l){if(f.gone||f.slain)continue;delete f.aid;delete f.aid_;f.path=[];f.way=null;f.leave=14}}
const list=l=>{const a=l.map(first);return a.length>1?a.slice(0,-1).join(', ')+' and '+a.at(-1):a[0]||''};
// an attack has been heard of, half a day before it comes
function heard(){const q=h.war().n.told,k=q&&!q.rebel?q.t+' '+q.by:'';if(k===seen){fresh=0;return}seen=k;/* what had been heard before the game was put away is not news */if(fresh){fresh=0;if(k)return}if(!k){if(call&&!fight&&!(Realm.war&&Realm.war.t===call.t))call=null;return}
 const o=Realm.owner(q.t),x=Pacts.allyOf(o);if(x===undefined||x===q.by||!Pacts.alive(x))return;
 if(o===YOU)h.log(can(x)?`${LORD(x)} has heard of it as well, and is sending guards to stand with yours.`:`${LORD(x)} has heard of it as well, but has too few guards to spare any.`,can(x)?'g':'r');
 else if(x===YOU){const l={from:o,to:YOU,kind:'help',about:q.by,t:q.t};call={o,t:q.t,by:q.by,word:null};E().send(l)}}
// the letter was read, or left unread too long
function called(l,word){if(!call||call.o!==l.from||call.t!==l.t)call={o:l.from,t:l.t,by:l.about,word:null};call.word=word;if(word!=='no')return;
 Pacts.feel(l.from,YOU,-12,'failed');Pacts.end('ally',YOU,l.from);h.log(`${LORD(l.from)} will not count on you again. At least you said so.`,'r');call=null}
Realm.onWar(q=>{if(!q){if(fight)fight.over=1;return}if(q.stage!=='fight'||fight&&!fight.over)return;const o=Realm.owner(q.t);if(q.by===o)return;fight={t:q.t,by:q.by,o,x:Pacts.allyOf(o),s:0,l:null,near:0}});
function battle(dt){const q=fight;if(!q)return;if(q.over){fight=null;if(q.l)home(q.l);const won=Realm.owner(q.t)===q.o;
  if(q.l&&q.l.length&&q.x!==YOU){Pacts.note('helped',q.x,q.o,{p:q.t});if(q.o!==YOU)Pacts.feel(q.o,q.x,14,'helped');else h.log(`${list(q.l.filter(f=>!f.slain&&!f.gone))||'Nobody'} of ${town(Realm.held(q.x)[0]??q.x)} ${q.l.filter(f=>!f.slain&&!f.gone).length===1?'is':'are'} on the way home. ${LORD(q.x)} kept a promise today.`,'g')}
  if(call&&call.o===q.o&&call.t===q.t){const c=call,came=q.near>3||q.l&&q.l.length;call=null;if(came){Pacts.note('helped',YOU,q.o,{p:q.t});Pacts.feel(q.o,YOU,won?26:16,'helped');Pacts.trust(q.o,YOU,12);h.log(`${LORD(q.o)} will not forget who stood with them at ${town(q.t)}.`,'g')}
   /* over before anybody could have got there: nobody is blamed */else if(c.word!==null&&q.s>25&&Pacts.allied(YOU,q.o)){Pacts.end('ally',YOU,q.o);Pacts.note('failed',YOU,q.o,{p:q.t});Pacts.feel(q.o,YOU,-28,'failed');Pacts.trust(q.o,YOU,-25);for(const x of Pacts.rulers())if(x!==YOU&&x!==q.o){Pacts.trust(x,YOU,-12);E().send({from:q.o,to:x,kind:'news',about:YOU},20)}h.log(`${town(q.t)[0].toUpperCase()+town(q.t).slice(1)} was attacked, and nobody came from you. You are no longer allies, and ${LORD(q.o)} will see that everybody hears of it.`,'r')}}
  h.save();h.ui();return}
 q.s+=dt;const p=h.hero(),c=h.towns().TOWN[q.t];if(p.playing&&dist(p,c)<NEAR)q.near+=dt;
 if(!q.l&&q.s>COME&&q.x!==undefined&&q.x!==q.by&&(q.x!==YOU||call&&call.o===q.o&&call.word==='send')){q.l=send(q.x,q.t);if(q.l.length&&(q.o===YOU||q.x===YOU||dist(p,c)<110)){h.chime();h.log(q.x===YOU?`${list(q.l)} ${q.l.length>1?'have':'has'} reached ${town(q.t)}, and ${q.l.length>1?'fight':'fights'} in your name.`:`${list(q.l)}, from ${town(Realm.held(q.x)[0]??q.x)}, ${q.l.length>1?'come':'comes'} up the road to fight beside ${q.o===YOU?'you':town(q.t)}.`,'g')}}}

// ---- leave to trade. Where there is no agreement, a trader stops at the edge of the town every time, and their ruler's request goes before the other
// WAIT: seconds of daylight that a trader waits for your answer
const WAIT=HOUR*5,lordOf=t=>Realm.owner(t),needs=(a,b)=>{const x=lordOf(a),y=lordOf(b);return x!==y&&!Pacts.trade(x,y)&&Pacts.alive(y)};
function spot(t){const o=lordOf(t);if(o===YOU||E().seat(o)!==t){const g=h.towns().TOWN[t].gate;return{x:g[0],z:g[1],r:1.6}}const q=E().door(o);return{x:q.x,z:q.z,r:1.6}}
const asks={};// trader's id: {m, f, to, a: the answer}
// how a ruler answers. They like some rulers better than others, and everybody likes to be asked
function yes(y,x){if(Pacts.war(x,y)||Pacts.sore(x,y))return false;return R()<W.clamp(.84+Pacts.view(y,x)*.008+(y===3?.08:0),.05,.98)}
function ask(m,f,to){const y=lordOf(to),x=lordOf(m.t),q=asks[m.id]={m,f,to,x,y,t:0};if(y!==YOU)return;h.log(`${first(f)}, a trader from ${town(m.t)}, is waiting at the edge of ${town(to)}. ${cap(x===YOU?'you':LORD(x))} asks if they may come in and sell.`,'b');h.chime()}
function answer(m,dt){const q=asks[m.id];if(!q)return false;if(!needs(m.t,q.to)){delete asks[m.id];return true}q.t+=q.y!==YOU||h.hour()>7&&h.hour()<20?dt:0;
 if(q.y!==YOU){if(q.t<7)return undefined;q.a=yes(q.y,q.x);if(!q.a&&q.x===YOU)h.log(`${LORD(q.y)} would not let ${first(q.f)} sell in ${town(q.to)}. With a trade agreement nobody would have to ask.`,'r')}
 else if(q.a===undefined){if(q.t<WAIT)return undefined;h.log(`${first(q.f)}, from ${town(m.t)}, had no answer from you, and is going home.`,'r');Pacts.feel(q.x,YOU,-2,'unheard');delete asks[m.id];return false}
 delete asks[m.id];Pacts.feel(q.x,q.y,q.a?.5:-4,q.a?'letin':'turned');return q.a}
function offers(m){const q=asks[m.id];if(!q||q.y!==YOU)return[];const l=m.T.cargo.filter(c=>c.q>=1).map(c=>c.n||({food:'food',cloth:'cloth',iron:'iron',timber:'timber',stone:'cut stone'})[c.k]),goods=l.length>1?l.slice(0,-1).join(', ')+' and '+l.at(-1):l[0]||'a few things',say=(a,t)=>()=>{q.a=a;h.save();h.say(t,[END])};
 return[['What do you want here?',()=>h.say(`${LORD(q.x)} asks your leave for me to sell in ${town(q.to)}. I have ${goods}. ${any(['I would be gone again tomorrow.','I keep a tidy tent.','You will hardly know that I am here.'])}`,[['You may come in and sell.',say(true,'Thank you. I will say at home that we were made welcome.')],['Not this time.',say(false,'Then it is a long walk for nothing. I will tell them.')],['Let me think.',0]])]]}
const waiting=()=>Object.values(asks).filter(q=>q.y===YOU&&q.a===undefined),marks=()=>waiting().map(q=>({x:q.f.x,z:q.f.z,name:`${first(q.f)}, waiting for your leave`,c:'#ffd36a'}));

let slow=0;function update(dt){battle(dt);if((slow-=dt)<0){slow=1;heard()}}
const save=()=>({...(call?{call}:{})});
function load(d){for(const k in asks)delete asks[k];for(const f of h.life().folk)if(f.aid_){delete f.aid;delete f.aid_}call=null;fight=null;seen='';const c=d&&d.call;if(c&&[0,1,3].includes(c.o)&&[0,1,2,3].includes(c.t)&&[0,1,3].includes(c.by))call={o:c.o,t:c.t,by:c.by,word:['','come','send','no'].includes(c.word)?c.word:null};
 fresh=1}
return{needs,spot,ask,answer,offers,waiting,marks,spare,called,can,send,home,update,save,load,yes,get call(){return call},get fight(){return fight}}};
