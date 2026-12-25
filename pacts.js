// What the rulers have agreed with each other, and what they think of each other. This file only keeps the record; the letters, couriers,
// journeys and talks that change it are in envoys.js. It loads straight after realm.js and needs nothing else.
// Everybody here is a holder, numbered as in Realm: 0 Lord Aldwin, 1 King Torvald, 2 the player, 3 Shah Kaveh. A holder without a town has no say.
const Pacts=(()=>{
const ALL=[0,1,2,3],pair=(a,b)=>a<b?a+'-'+b:b+'-'+a,clamp=(v,a,b)=>v<a?a:v>b?b:v,R=Math.random;
// view: how a ruler feels about another, -100 to 100. word: how far they trust the other to keep an agreement, 0 to 100
const TRUST=60,PEACE=8,TIMES=4,EVERY=2,SORE=3;// days a peace lasts, how many payments a tribute has, days between them, days a fight is remembered as fresh
let DAY=1800,player=()=>false,n;
const grid=v=>ALL.map(()=>ALL.map(()=>v)),fresh=()=>({view:grid(5),word:grid(TRUST),peace:{},trade:{},sore:{},dues:[]});n=fresh();
const ears=[],tell=e=>{for(const f of ears)try{f(e)}catch(x){console.error(x)}};
const alive=o=>o===2?!!player():Realm.held(o).length>0,rulers=()=>ALL.filter(alive);
const peace=(a,b)=>a!==b&&n.peace[pair(a,b)]>0,sore=(a,b)=>n.sore[pair(a,b)]>0,trade=(a,b)=>a!==b&&!!n.trade[pair(a,b)]&&!sore(a,b);
// the better they get on, the less another kindness adds
const feel=(a,b,d)=>{if(a!==b){const v=n.view[a][b];n.view[a][b]=clamp(v+(d>0&&v>0?d*(1-v/100):d),-100,100)}},trust=(a,b,d)=>{if(a!==b)n.word[a][b]=clamp(n.word[a][b]+d,0,100)};
const due=(from,to)=>n.dues.find(q=>q.from===from&&q.to===to);
const bound=(a,b)=>peace(a,b)||!!n.trade[pair(a,b)]||!!due(a,b)||!!due(b,a);
function make(kind,a,b,sum=0){const k=pair(a,b);
 if(kind==='peace')n.peace[k]=PEACE*DAY;
 else if(kind==='trade')n.trade[k]=1;
 // a pays b. Whoever takes the coins keeps the peace for as long as they come
 else if(kind==='tribute'){n.dues=n.dues.filter(q=>!(pair(q.from,q.to)===k));n.dues.push({from:a,to:b,sum,left:TIMES,next:DAY*.1,late:0});n.peace[k]=Math.max(n.peace[k]||0,(TIMES*EVERY+1)*DAY)}
 if(kind!=='trade')delete n.sore[k];tell({kind,a,b,sum})}
// given up openly, with notice. Nobody's word is broken by it
function end(kind,a,b){const k=pair(a,b);if(kind==='peace'){delete n.peace[k];n.dues=n.dues.filter(q=>pair(q.from,q.to)!==k)}else delete n.trade[k];feel(b,a,-8);tell({kind:'end',what:kind,a,b})}
function clear(a,b){const k=pair(a,b);delete n.peace[k];delete n.trade[k];n.dues=n.dues.filter(q=>pair(q.from,q.to)!==k)}
// a has broken an agreement with b. The others only know once somebody has told them: hear()
function broke(a,b){clear(a,b);feel(b,a,-40);trust(b,a,-45);tell({kind:'broke',a,b})}
const hear=(x,a)=>{if(x===a)return;trust(x,a,-25);feel(x,a,-10)};
function fought(a,b){n.sore[pair(a,b)]=SORE*DAY;feel(b,a,-30);if(peace(a,b)||due(a,b)||due(b,a))broke(a,b);else delete n.trade[pair(a,b)]}
// raids are reported by whoever fights them. An old ruler who comes back for their own town is at odds with whoever sits there, and with nobody's agreement
let last='';
Realm.onWar(w=>{if(!w||w.stage==='over'){if(!w)last='';return}if(w.stage!=='fight')return;const v=Realm.owner(w.t),k=w.t+' '+w.by;if(k===last)return;last=k;if(v!==w.by&&alive(v)&&alive(w.by))fought(w.by,v)});
Realm.on(({now,was,how})=>{if(how==='load'||now===was)return;
 if(!Realm.held(was).length)for(const x of ALL)if(x!==was)clear(was,x);
 // somebody who has just won their town back starts afresh with everybody but the one who took it
 if(Realm.held(now).length===1&&now!==2)for(const x of ALL)if(x!==now){clear(now,x);n.word[x][now]=n.word[now][x]=TRUST;n.view[now][x]=x===was?-60:5}});
// people forget, slowly, and an agreement that holds makes friends of them
function drift(d){for(const a of ALL)for(const b of ALL)if(a!==b){const k=1-Math.pow(.9,d);n.view[a][b]+=(0-n.view[a][b])*k+(peace(a,b)?1:0)*d+(trade(a,b)?1.5:0)*d+(R()-.5)*8*Math.sqrt(Math.min(1,d))-(due(a,b)?2.5:0)*d;n.word[a][b]+=clamp(TRUST-n.word[a][b],-3*d,3*d);n.view[a][b]=clamp(n.view[a][b],-100,100)}}
function pass(dt){for(const l of[n.peace,n.sore])for(const k in l)if((l[k]-=dt)<=0){delete l[k];if(l===n.peace){const[a,b]=k.split('-').map(Number);tell({kind:'lapsed',a,b})}}drift(dt/DAY)}
const num=(v,a,b,d)=>Number.isFinite(+v)&&v!==null?clamp(+v,a,b):d;
return{PEACE,TIMES,EVERY,ALL,alive,rulers,peace,trade,sore,due,bound,make,end,broke,hear,feel,trust,pass,fought,
 // for warfare.js: by has given their word not to attack whoever holds the town, and how likely they are to choose them
 bars:(by,o)=>peace(by,o),
 grudge:(by,o)=>clamp(1-n.view[by][o]/45,.3,3),
 // for the traders: on such bad terms that nobody goes there to sell
 hostile:(a,b)=>a!==b&&!peace(a,b)&&(sore(a,b)||n.view[a][b]<-45||n.view[b][a]<-45),
 view:(a,b)=>n.view[a][b],word:(a,b)=>n.word[a][b],left:(a,b)=>(n.peace[pair(a,b)]||0)/DAY,
 on(f){ears.push(f)},link(o){DAY=o.DAY||DAY;player=o.player||player},get n(){return n},
 save:()=>({view:n.view.map(l=>l.map(Math.round)),word:n.word.map(l=>l.map(Math.round)),peace:round(n.peace),trade:{...n.trade},sore:round(n.sore),dues:n.dues.map(q=>({...q,next:Math.round(q.next)}))}),
 load(d){n=fresh();last='';if(!d||typeof d!=='object')return;for(const k of['view','word'])for(const a of ALL)for(const b of ALL)n[k][a][b]=num(d[k]&&d[k][a]&&d[k][a][b],k==='view'?-100:0,100,n[k][a][b]);
  for(const a of ALL)for(const b of ALL)if(a<b){const k=pair(a,b);for(const l of['peace','sore']){const v=num(d[l]&&d[l][k],0,20*DAY,0);if(v)n[l][k]=v}if(d.trade&&d.trade[k])n.trade[k]=1}
  if(Array.isArray(d.dues))n.dues=d.dues.filter(q=>q&&ALL.includes(q.from)&&ALL.includes(q.to)&&q.from!==q.to&&q.sum>0&&q.left>0).slice(0,12).map(q=>({from:q.from,to:q.to,sum:num(q.sum,1,500,30)|0,left:num(q.left,1,TIMES,1)|0,next:num(q.next,0,EVERY*DAY,DAY),late:num(q.late,0,3,0)|0}))}};
function round(o){return Object.fromEntries(Object.entries(o).map(([k,v])=>[k,Math.round(v)]))}})();
