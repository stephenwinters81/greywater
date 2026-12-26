// What the rulers have agreed with each other, and what they think of each other. This file only keeps the record; the letters, couriers,
// journeys and talks that change it are in envoys.js. It loads straight after realm.js and needs nothing else.
// Everybody here is a holder, numbered as in Realm: 0 Lord Aldwin, 1 King Torvald, 2 the player, 3 Shah Kaveh. A holder without a town has no say.
const Pacts=(()=>{
const ALL=[0,1,2,3],pair=(a,b)=>a<b?a+'-'+b:b+'-'+a,clamp=(v,a,b)=>v<a?a:v>b?b:v,R=Math.random;
// view: how a ruler feels about another, -100 to 100. word: how far they trust the other to keep an agreement, 0 to 100
const TRUST=60,PEACE=8,TIMES=4,EVERY=2,SORE=3;// days a peace lasts, how many payments a tribute has, days between them, days a fight is remembered as fresh
// what each ruler minds most, by reason. 0 remembers promises, 1 respects strength, 3 cares about coin and trade
const MIND={0:{broke:1.4,heard:1.6,unjust:1.5,failed:1.5,ended:1.5,agreed:1.5,helped:1.2,gift:.8},1:{gift:.4,tribute:.6,helped:1.3,raid:.8,war:.8,visit:1.2,terms:.6},3:{gift:1.6,tribute:1.6,robbed:1.5,turned:1.8,letin:1.3,refused:1.2,terms:1.5}};
const GRIEF=12;// days for which a wrong is a reason for war that others accept
const WINS=3,KEEP=90;// fights that still count when peace is talked about, lines of history kept
let DAY=1800,player=()=>false,rep=()=>0,power=()=>1,n;
const grid=v=>ALL.map(()=>ALL.map(()=>v)),fresh=()=>({view:grid(5),word:grid(TRUST),peace:{},trade:{},sore:{},dues:[],war:{},ally:{},grief:{},blame:[-1e9,-1e9,-1e9,-1e9],age:0,past:[],warn:[0,0,0,0],why:ALL.map(()=>ALL.map(()=>({first:5})))});n=fresh();
const ears=[],tell=e=>{for(const f of ears)try{f(e)}catch(x){console.error(x)}};
const alive=o=>o===2?!!player():Realm.held(o).length>0,rulers=()=>ALL.filter(alive);
const allied=(a,b)=>a!==b&&!!n.ally[pair(a,b)],allyOf=o=>ALL.find(x=>allied(o,x)),peace=(a,b)=>a!==b&&(n.peace[pair(a,b)]>0||allied(a,b)),sore=(a,b)=>n.sore[pair(a,b)]>0,trade=(a,b)=>a!==b&&!!n.trade[pair(a,b)]&&!sore(a,b),war=(a,b)=>a!==b&&n.war[pair(a,b)]||null;
// ---- why. Every change of feeling is kept under its reason, and fades together with it, so that the reasons always add up to the feeling.
// The keys are put into words by relations.js
const why=(a,b,k,d)=>{const l=n.why[a][b];l[k]=(l[k]||0)+d},near=(t,u)=>Math.abs(t-u)<2;
// what happened, for the history. k: what, a: who did it, b: to whom, s: coins, w: who won. v: how it changed what the others thought (a pair of numbers, [b about a, a about b])
function note(k,a,b,o={}){const e={t:n.age,k,a,b,v:[0,0],...o};n.past.push(e);if(n.past.length>KEEP)n.past.shift();return e}
// the better they get on, the less another kindness adds. a feels d more about b, because of k
// a wrong that b has done to a. For some days it is a reason for war
const wrong=(a,b,k)=>{(n.grief[a+'>'+b]||={})[k]=n.age};
// why a may go to war with b without the others blaming a for it: a list of keys, and empty when there is no good reason
function cause(a,b){const l=Object.entries(n.grief[a+'>'+b]||{}).filter(q=>n.age-q[1]<GRIEF*DAY).map(q=>q[0]);if(a!==b&&Realm.owner(a)===b)l.push('claim');const x=allyOf(a);if(x!==undefined&&x!==b&&war(x,b)&&war(x,b).by===b)l.push('ally');if(blamed(b)&&rulers().some(y=>war(b,y)&&war(b,y).by===b))l.push('bully');return l}
const blamed=o=>n.age-n.blame[o]<GRIEF*DAY;
// a went to war with b for nothing: everybody else takes it badly, and remembers it
function unjust(a,b){n.blame[a]=n.age;for(const x of rulers())if(x!==a&&x!==b&&!war(x,b)){feel(x,a,-14,'unjust');trust(x,a,-12)}}
const QUIET={unjust:1,won:1,strong:1,letin:1,terms:1,ally:1,foe:1,heard:1,raid2:1,tribute:1,talk:1};// these follow from something that is in the history already
function feel(a,b,d,k='talk'){if(a===b)return;d*=(MIND[a]||{})[k]||1;if(k==='robbed')wrong(a,b,'robbed');const v=n.view[a][b],to=clamp(v+(d>0&&v>0?d*(1-v/100):d),-100,100),c=to-v;n.view[a][b]=to;why(a,b,k,c);
 let e=n.past.findLast(e=>near(e.t,n.age)&&(e.a===a&&e.b===b||e.a===b&&e.b===a));if(!e&&Math.abs(c)>=4.5&&a!==2&&!QUIET[k])e=note(k,b,a);if(e)e.v[e.b===a?0:1]+=c}
const trust=(a,b,d)=>{if(a!==b)n.word[a][b]=clamp(n.word[a][b]+d,0,100)};
const due=(from,to)=>n.dues.find(q=>q.from===from&&q.to===to);
const trading=(a,b)=>a!==b&&!!n.trade[pair(a,b)];// agreed on, even while a fight is still fresh
const bound=(a,b)=>peace(a,b)||!!n.trade[pair(a,b)]||!!due(a,b)||!!due(b,a);
function make(kind,a,b,sum=0){const k=pair(a,b);
 if(kind==='war')return declare(a,b);if(kind==='truce'){delete n.war[k];note('truce',a,b);return tell({kind,a,b})}
 if(kind==='ally'){n.ally[k]=1;delete n.peace[k];n.dues=n.dues.filter(q=>pair(q.from,q.to)!==k)}else if(kind==='peace'||kind==='pledge')n.peace[k]=PEACE*DAY;// peace ends a war. A pledge is the same promise, not to attack, between two who are not at war
 else if(kind==='trade')n.trade[k]=1;
 // a pays b. Whoever takes the coins keeps the peace for as long as they come
 else if(kind==='tribute'){n.dues=n.dues.filter(q=>!(pair(q.from,q.to)===k));n.dues.push({from:a,to:b,sum,left:TIMES,next:DAY*.1,late:0});n.peace[k]=Math.max(n.peace[k]||0,(TIMES*EVERY+1)*DAY)}
 if(kind!=='trade'){delete n.sore[k];delete n.war[k]}note(kind,a,b,sum?{s:sum}:{});tell({kind,a,b,sum})}
// a declares war on b, openly. It ends whatever they had agreed. Whoever gets on better with b thinks less of a for it, and b's enemies think more of them
function declare(a,b){const k=pair(a,b);if(n.war[k])return;const was=bound(a,b),l=cause(a,b),fair=l.length>0;clear(a,b);n.war[k]={d:0,by:a,w:[0,0,0,0]};note('war',a,b,fair?{j:l[0]}:{});feel(b,a,-30,'war');feel(a,b,-12,'war');if(was)trust(b,a,-15);
 for(const x of rulers())if(x!==a&&x!==b){if(war(x,b))feel(x,a,10,'ally');else if((peace(x,b)||trade(x,b))&&n.view[x][b]>n.view[x][a])feel(x,a,-10,'foe')}if(!fair)unjust(a,b);tell({kind:'war',a,b,why:l})}
// given up openly, with notice. Nobody's word is broken by it
function end(kind,a,b){const k=pair(a,b);
 // tribute: whoever pays may stop, and the promise that came with it ends as well. Whoever is paid may let it go, and the promise stands
 if(kind==='dues'){const pays=!!due(a,b);if(!pays&&!due(b,a))return;n.dues=n.dues.filter(q=>pair(q.from,q.to)!==k);if(pays)delete n.peace[k];note(pays?'stopped':'freed',a,b);feel(b,a,pays?-16:14,pays?'ended':'gift');return tell({kind:'end',what:kind,a,b})}
 if(kind==='ally'){if(!n.ally[k])return;delete n.ally[k];n.peace[k]=Math.max(n.peace[k]||0,PEACE/2*DAY)}else if(kind==='peace'){delete n.peace[k];n.dues=n.dues.filter(q=>pair(q.from,q.to)!==k)}else delete n.trade[k];note({peace:'unpeace',trade:'untrade',ally:'unally'}[kind],a,b);feel(b,a,-8,'ended');tell({kind:'end',what:kind,a,b})}
function clear(a,b){const k=pair(a,b);delete n.peace[k];delete n.trade[k];delete n.war[k];delete n.ally[k];n.dues=n.dues.filter(q=>pair(q.from,q.to)!==k)}
// a has broken an agreement with b. The others only know once somebody has told them: hear()
function broke(a,b){clear(a,b);wrong(b,a,'broke');note('broke',a,b);feel(b,a,-40,'broke');trust(b,a,-45);tell({kind:'broke',a,b})}
const hear=(x,a)=>{if(x===a)return;trust(x,a,-25);feel(x,a,-10,'heard')};
// a marches on b in town t. In a war everybody expects it. Without one the others think less of a, unless a only wants their own town back
function fought(a,b,t){n.sore[pair(a,b)]=SORE*DAY;const at=war(a,b),fair=cause(a,b).length>0;wrong(b,a,'raid');note('fight',a,b,{p:t});feel(b,a,at?-15:-30,'raid');if(!at&&t!==a){for(const x of rulers())if(x!==a&&x!==b&&!war(x,b)){trust(x,a,-8);feel(x,a,-4,'raid2')}if(!fair)unjust(a,b)}if(peace(a,b)||due(a,b)||due(b,a))broke(a,b);else delete n.trade[pair(a,b)]}
// raids are reported by whoever fights them. An old ruler who comes back for their own town is at odds with whoever sits there, and with nobody's agreement
let last='',on_=null;
Realm.onWar(w=>{if(!w||w.stage==='over'){if(!w){last='';if(on_)on_.over=1}return}if(w.stage!=='fight')return;const v=Realm.owner(w.t),k=w.t+' '+w.by;if(k===last)return;last=k;if(v!==w.by&&alive(v)&&alive(w.by)){fought(w.by,v,w.t);on_={by:w.by,v,t:w.t,e:n.past.findLast(e=>e.k==='fight')}}});
Realm.on(({t,now,was,how})=>{if(how==='load'||now===was)return;if(alive(now)||now===2)note(how==='terms'?'gave':'took',how==='terms'?was:now,how==='terms'?now:was,{p:t});
 if(!Realm.held(was).length)for(const x of ALL)if(x!==was)clear(was,x);
 // somebody who has just won their town back starts afresh with everybody but the one who took it
 if(Realm.held(now).length===1&&now!==2)for(const x of ALL)if(x!==now){clear(now,x);n.word[x][now]=n.word[now][x]=TRUST;const bad=x===was&&how!=='terms';n.view[now][x]=bad?-60:5;n.why[now][x]=bad?{claim:-60}:{first:5}}});
// who won, once it is over: whoever holds the ground
function result(){const q=on_;if(!q||!q.over)return;on_=null;const won=Realm.owner(q.t)===q.by?q.by:q.v,c=war(q.by,q.v);if(q.e)q.e.w=won;if(c)c.w[won]=Math.min(WINS,c.w[won]+1);if(won!==1&&alive(1))feel(1,won,won===q.v&&q.by===1?3:6,'won')}
// people forget, slowly, and an agreement that holds makes friends of them. What goes on around them counts as well: whose enemy you are, how much you own, what their own people say
function drift(d){const k=Math.pow(.9,d),live=rulers();for(const a of ALL)for(const b of ALL)if(a!==b){const l=n.why[a][b],add=(r,v)=>{if(v)l[r]=(l[r]||0)+v*d};for(const r in l)l[r]*=k;
  if(live.includes(a)&&live.includes(b)){add('peace',peace(a,b)?1:0);add('trade',trade(a,b)?1.5:0);add('pays',due(a,b)?-2.5:0);add('war',war(a,b)?-3:0);add('mood',(R()-.5)*8*Math.sqrt(Math.min(1,d))/d);add('size',Realm.held(b).length>1?-.8*(Realm.held(b).length-1):0);add('claim',b!==a&&Realm.owner(a)===b?-4:0);
   for(const x of live)if(x!==a&&x!==b&&war(a,x)){add('ally',war(b,x)?1.5:0);add('foe',peace(b,x)||trade(b,x)?-1:0)}if(a===1)add('strong',clamp((power(b)/power(a)-1)*1.2,-1,1.4));add('allied',allied(a,b)?1.5:0);if(b===2)add('people',clamp(rep(a)/40,-1.5,1.2))}
  let v=0;for(const r in l)v+=l[r];if(Math.abs(v)>100){const q=100/Math.abs(v);for(const r in l)l[r]*=q;v*=q}n.view[a][b]=v;n.word[a][b]+=clamp(TRUST-n.word[a][b],-3*d,(a===0?1.5:3)*d)}}
function pass(dt){n.age+=dt;result();for(const k in n.war)n.war[k].d+=dt/DAY;for(const l of[n.peace,n.sore])for(const k in l)if((l[k]-=dt)<=0){delete l[k];if(l===n.peace){const[a,b]=k.split('-').map(Number);note('lapsed',a,b);tell({kind:'lapsed',a,b})}}drift(dt/DAY)}
const num=(v,a,b,d)=>Number.isFinite(+v)&&v!==null?clamp(+v,a,b):d;
return{trading,allied,allyOf,cause,blamed,wrong,war,note,PEACE,TIMES,EVERY,ALL,alive,rulers,peace,trade,sore,due,bound,make,end,broke,hear,feel,trust,pass,fought,
 // for warfare.js: by has given their word not to attack whoever holds the town, and how likely they are to choose them
 bars:(by,o)=>peace(by,o),// allies as well
 grudge:(by,o)=>clamp(1-n.view[by][o]/45,.3,3)*(war(by,o)?2.5:1),
 // for the traders: on such bad terms that nobody goes there to sell
 hostile:(a,b)=>a!==b&&!peace(a,b)&&(!!war(a,b)||sore(a,b)||n.view[a][b]<-45||n.view[b][a]<-45),
 view:(a,b)=>n.view[a][b],word:(a,b)=>n.word[a][b],left:(a,b)=>(n.peace[pair(a,b)]||0)/DAY,
 on(f){ears.push(f)},link(o){DAY=o.DAY||DAY;player=o.player||player;rep=o.rep||rep;power=o.power||power},get n(){return n},
 save:()=>({view:n.view.map(l=>l.map(Math.round)),word:n.word.map(l=>l.map(Math.round)),peace:round(n.peace),trade:{...n.trade},sore:round(n.sore),dues:n.dues.map(q=>({...q,next:Math.round(q.next)})),war:Object.fromEntries(Object.entries(n.war).map(([k,w])=>[k,{...w,d:+w.d.toFixed(2)}])),ally:{...n.ally},grief:Object.fromEntries(Object.entries(n.grief).map(([k,o])=>[k,Object.fromEntries(Object.entries(o).filter(q=>n.age-q[1]<GRIEF*DAY).map(q=>[q[0],Math.round(n.age-q[1])]))]).filter(q=>Object.keys(q[1]).length)),blame:n.blame.map(t=>Math.min(1e6,Math.round(n.age-t))),age:Math.round(n.age),warn:[...n.warn],
  why:n.why.map(l=>l.map(o=>Object.fromEntries(Object.entries(o).filter(q=>Math.abs(q[1])>.2).map(([k,v])=>[k,+v.toFixed(1)])))),past:n.past.map(e=>({...e,t:Math.round(e.t),v:e.v.map(Math.round)}))}),
 load(d){n=fresh();last='';on_=null;if(!d||typeof d!=='object')return;for(const k of['view','word'])for(const a of ALL)for(const b of ALL)n[k][a][b]=num(d[k]&&d[k][a]&&d[k][a][b],k==='view'?-100:0,100,n[k][a][b]);
  for(const a of ALL)for(const b of ALL)if(a<b){const k=pair(a,b);for(const l of['peace','sore']){const v=num(d[l]&&d[l][k],0,20*DAY,0);if(v)n[l][k]=v}if(d.trade&&d.trade[k])n.trade[k]=1}
  if(Array.isArray(d.dues))n.dues=d.dues.filter(q=>q&&ALL.includes(q.from)&&ALL.includes(q.to)&&q.from!==q.to&&q.sum>0&&q.left>0).slice(0,12).map(q=>({from:q.from,to:q.to,sum:num(q.sum,1,500,30)|0,left:num(q.left,1,TIMES,1)|0,next:num(q.next,0,EVERY*DAY,DAY),late:num(q.late,0,3,0)|0}));
  // older games have a feeling and no reasons for it: those are kept as one
  const obj=o=>o&&typeof o==='object'&&!Array.isArray(o)?o:{};for(const a of ALL)for(const b of ALL)if(a!==b){const v=n.view[a][b],l={};let t=0;for(const[k,q]of Object.entries(obj(d.why&&d.why[a]&&d.why[a][b])).slice(0,30))if(Number.isFinite(q)&&/^[a-z0-9]{2,8}$/.test(k)){l[k]=clamp(q,-150,150);t+=l[k]}if(Math.abs(v-t)>.01){const k=Math.abs(v-t)<2&&t?'mood':'past';l[k]=(l[k]||0)+v-t}n.why[a][b]=l}
  for(const a of ALL)for(const b of ALL)if(a<b){const w=obj(d.war)[pair(a,b)];if(w&&typeof w==='object'){n.war[pair(a,b)]={d:num(w.d,0,500,0),by:w.by===b?b:a,w:ALL.map(i=>num(w.w&&w.w[i],0,WINS,0)|0)};delete n.peace[pair(a,b)];delete n.trade[pair(a,b)]}}
  n.age=num(d.age,0,1e9,0);const free=o=>allyOf(o)===undefined;for(const a of ALL)for(const b of ALL)if(a<b&&obj(d.ally)[pair(a,b)]&&!n.war[pair(a,b)]&&free(a)&&free(b))n.ally[pair(a,b)]=1;
  for(const a of ALL)for(const b of ALL)if(a!==b){const o=obj(obj(d.grief)[a+'>'+b]);for(const k of['broke','raid','robbed','unpaid'])if(o[k]>=0&&o[k]<GRIEF*DAY)(n.grief[a+'>'+b]||={})[k]=n.age-o[k]}if(Array.isArray(d.blame))n.blame=ALL.map(i=>n.age-num(d.blame[i],0,1e9,1e9));
  n.warn=ALL.map(i=>num(d.warn&&d.warn[i],0,3,0)|0);
  if(Array.isArray(d.past))n.past=d.past.filter(e=>e&&/^[a-z0-9]{2,8}$/.test(e.k)&&ALL.includes(e.a)&&ALL.includes(e.b)&&e.a!==e.b).slice(-KEEP).map(e=>({t:num(e.t,0,n.age,0),k:e.k,a:e.a,b:e.b,v:[0,1].map(i=>num(e.v&&e.v[i],-100,100,0)),...(typeof e.j==='string'&&/^[a-z]{2,8}$/.test(e.j)?{j:e.j}:{}),...(e.s>0?{s:Math.min(e.s|0,1000)}:{}),...(ALL.includes(e.w)?{w:e.w}:{}),...(ALL.includes(e.p)?{p:e.p}:{})}))}};
function round(o){return Object.fromEntries(Object.entries(o).map(([k,v])=>[k,Math.round(v)]))}})();
