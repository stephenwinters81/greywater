// People who walk to another town to buy something. They only go for one of two reasons: their own town has run out of something they need, or
// somebody in the other town makes a thing they are really fond of, and makes it better than it is made at home (renown.js says who is good at what).
// This goes for every town, both ways: they come to the shops, the butcher and the market in your town, and your own people go to theirs.
// They walk the whole way, pay at the counter from their own pocket, and carry it home. What was needed goes on the shelf there.
// In a town you hold, people from elsewhere can be asked for a little more on top of the price: the sales tax. You set it, and a high one keeps them away.
// Shoppers(W, h). h: life, npcs, nights, towns, estate, econ, war, taxes, merchants, renown, find, clear, route, pose, hero, hour, rain, busy, talking, foe, rep, say, log, panel, close, save
const Shoppers=(()=>{
const RATE=[{n:'None',r:0,d:'They keep every coin they save, and more of them come.'},{n:'Small',r:.05,d:'One coin in twenty. Nobody turns round for that.'},{n:'Fair',r:.1,d:'One coin in ten. A few stay at home.'},{n:'High',r:.2,d:'One coin in five. Many will not make the walk for that.'}];
const KINDS=['food','cloth','iron','timber','stone'],WORTH={food:3,timber:3,stone:1,iron:6,cloth:5},CRAFT={smithy:'iron',pottery:'stone',carpentry:'timber',weaver:'cloth',leather:'cloth',candles:'timber'},OWN=2;
// who sells what, in the old towns
const SELLER={0:{food:'maren',timber:'corin',stone:'brannoc',iron:'brannoc',cloth:'ysolde'},1:{food:'greta',timber:'hamish',stone:'garrick',iron:'garrick',cloth:'sunniva'},3:{food:'zahra',timber:'idris',stone:'hakim',iron:'idris',cloth:'karima'}};
// MOST: people out at once. AGAIN: days before somebody comes back for the thing they like. KEEP: coins they always leave themselves for supper. SPARE: what a shelf keeps for its own town
const MOST=5,EACH=2,AGAIN=6,KEEP=6,SPARE=30,PACE=1.5,THEIRS=1;
return(W,h)=>{
const{sin,cos,random:R,min,max,floor,round,hypot}=Math,DAY=W.DAY,HOUR=DAY/24,T4=[0,1,2,3],END=['Goodbye.',0],P=n=>`${n.toLocaleString('en-AU',{maximumFractionDigits:0})} coin${n===1?'':'s'}`,far=(a,b)=>hypot(a.x-b.x,a.z-b.z),near=(q,d)=>far(q,h.hero())<d,first=f=>f.name.replace(/^Old /,'').split(/[ ,]/)[0],town=f=>f.town||0;
const econ=()=>h.econ(),E=()=>h.estate(),craft=()=>E().craft,today=()=>econ().n.day,folk=id=>h.life().folk.find(f=>f.id===id),name=t=>t===OWN?E().E.name:h.towns.TOWN[t].name,on=t=>!h.towns.TOWN[t].off&&(t!==OWN||E().open());
const fresh=()=>({rate:[1,1,1,1],acc:[0,0,0,0],liked:{},now:{},was:{},tax:0});
// rate: which sales tax each town has. acc: tax owed that is less than a whole coin yet, and that nobody has paid. liked: the day somebody last bought what they like
const went=new Map();// one such walk in a day is enough for anybody
let n=fresh(),day=-1,skip=null,think=6;
const hour=()=>skip??h.hour(),pocket=f=>econ().pocket(f);
const yours=t=>h.taxes().on(t),rate=t=>yours(t)?RATE[n.rate[t]].r:RATE[THEIRS].r;
const book=()=>{if(day!==today()){n.was=day===today()-1?n.now:{};n.now={};day=today()}return n.now},note=(k,v)=>{const b=book();b[k]=(b[k]||0)+v};

// ---- what there is to buy. Each: {t: town, k: shelf it belongs on, c: craft or nothing, n: what it is called, price, q: how many there are, at(): where to stand, take(f, q): pays the seller and hands it over, giving back how many}
const who=id=>h.npcs().find(f=>f.id===id)||folk(id),there=id=>{const f=who(id);return!!f&&!f.gone&&!f.hidden&&!f.bed&&!(f.down>0||f.flee>0)&&f.x<900?f:null};
function beside(p,r=1.5){const a0=(p.ry??p.face??0);for(let k=0;k<3;k++)for(const o of[0,.6,-.6,1.2,-1.2,1.9,-1.9,2.6,-2.6,3.1]){const x=p.x+sin(a0+o)*(r+k*.6),z=p.z+cos(a0+o)*(r+k*.6);if(W.free(x,z))return{x,z,face:Math.atan2(p.x-x,p.z-z)}}return null}
// how much of what is on a shelf may go to strangers
const left=(t,k)=>floor(econ().n.t[t].s[k]-SPARE);
function stalls(t){if(!on(t))return[];const o=[],q=hour();if(t!==OWN){const e=econ().n.t[t],c=h.renown().craft(t),C=c&&h.renown().CRAFT[c];
  const add=(k,id,x)=>{if(skip===null&&!there(id))return;const m=min(left(t,k),6);if(m<1)return;o.push({t,k,q:m,at:()=>{const f=there(id);return f&&beside(f)},...x,take(f,q){q=min(q,left(t,k),floor(pocket(f)/this.price));if(q<1)return 0;const got=econ().take(f,q*this.price);econ().give(id,got);econ().lift(t,k,-q);return q}})};
  for(const k of KINDS)if(e.b[k]>0)add(k,SELLER[t][k],{n:k==='food'?'food':k,price:round(WORTH[k]*[1.3,1,.8][e.b[k]]*10)/10});
  if(c)add(C.k,h.renown().MAKER[t][C.k],{c,n:C.one,price:h.renown().price(t)});return o}
 if(q<8||q>=18)return o;const K=craft(),c=h.renown().craft(OWN),known=c&&h.renown().CRAFT[c].shop;
 const counter=(k,z=.85)=>()=>{const b=E().built(k)[0],S=K.SHOP[k]||{counter:[2,1.35]};if(!b)return null;const p=K.x.world(b,S.counter[0]+(R()-.5)*.8,S.counter[1]+z);return{x:p.x,z:p.z,face:b.ry+Math.PI}};
 for(const k in CRAFT){const w=K.of(k);if(!w||!E().built(k).length||!K.keeper(k)||!(w.goods>0))continue;const S=K.SHOP[k],mine=known===k,price=mine?h.renown().price(OWN):S.price;
  o.push({t,k:CRAFT[k],c:mine?c:null,n:mine?h.renown().CRAFT[c].one:`a ${S.good[0]}`,many:S.good[1],price,q:w.goods,shop:S.name,at:counter(k),take(f,q){q=min(q,w.goods,floor(pocket(f)/price));if(q<1)return 0;const got=econ().take(f,q*price);w.goods-=q;E().earn(got,'craft');K.show(k);return q}})}
 // the butcher
 if(E().built('butcher').length&&K.keeper('butcher')&&K.cuts()>0){const B=K.of('butcher'),best=()=>Object.keys(B.c).filter(k=>B.c[k]>0).sort((a,b)=>B.c[b]-B.c[a])[0];o.push({t,k:'food',n:'meat',price:max(...Object.values(K.MEAT).map(m=>m.till)),q:K.cuts(),shop:'the butcher’s',at:()=>{const b=E().built('butcher')[0],p=K.x.world(b,(K.at&&K.at[0]||1.95)+(R()-.5),2.45);return{x:p.x,z:p.z,face:b.ry+Math.PI}},
  take(f,q){let m=0;while(m<q){const k=best();if(!k||pocket(f)<K.MEAT[k].till)break;B.c[k]--;E().earn(econ().take(f,K.MEAT[k].till),'market');m++}K.show();return m}})}
 for(const m of econ().markets()){const price=E().fare();o.push({t,k:'food',n:'bread and vegetables',price,q:max(0,floor(E().E.stock.veg+E().E.stock.bread-E().live().length)),shop:'the market',at:()=>m.spot(),take:(f,q)=>m.sell(q,p=>pocket(f)>=p?econ().take(f,p):0)})}
 return o}

// ---- why anybody would go. First what the town has run out of, and then what somebody is fond of
const sum=s=>{let a=7;for(const c of s)a=(a*31+c.charCodeAt(0))%9973;return a};
const fond=f=>h.renown().KEYS[sum(f.id+f.name)%5];// for life
function short(t){if(t!==OWN){const o=econ().n.t[t];return KINDS.filter(k=>o.b[k]===0)}if(!E().open())return[];const l=econ().lack(OWN).map(e=>e.k),have=stalls(OWN);return KINDS.filter(k=>(k==='food'?econ().people(OWN).length>0&&econ().food(OWN)<1:l.includes(k))&&!have.some(s=>s.k===k))}
const danger=t=>h.merchants().danger(t),hours=(a,b)=>h.merchants().hours(a,b);
const barred=(a,b)=>danger(a)||danger(b)||h.foe(a,b);
const pays=(f,s,q=1)=>q*s.price*(1+rate(s.t))+KEEP<=pocket(f);
// where they would go, or null. The nearer the likelier, and the tax counts against it
function plan(f){const t=town(f),q=hour(),lack=short(t).filter(k=>!out().some(o=>town(o)===t&&o.shopping.need===k)),like=fond(f),home=h.renown().levelOf(t,like),again=today()-(n.liked[f.id]??-99)>=AGAIN;if(!lack.length&&!again)return null;let l=[];
 for(const b of T4){if(b===t||!on(b)||barred(t,b))continue;const d=hours(t,b);if(q+d*2+.7>20)continue;const w=Math.exp(-d/2.6)*(1-rate(b)*3)*(b===OWN?1+max(0,min(100,h.rep(t)))/200:1);
  for(const s of stalls(b)){if(!pays(f,s))continue;
   if(lack.includes(s.k)&&!s.c)l.push({s,need:s.k,w:w*3});
   else if(again&&s.c===like&&h.renown().level(b)>home)l.push({s,like,w:w*(.35+.35*h.renown().level(b))})}}
 if(!l.length)return null;if(l.some(o=>o.need))l=l.filter(o=>o.need);let k=R()*(l.reduce((a,o)=>a+o.w,0)+.4);return l.find(o=>(k-=o.w)<0)||null}

// ---- who might go. Children, guards, and whoever has a post somebody else would have to fill stay where they are
const able=f=>f.kind==='folk'&&!f.child&&!f.kid&&!f.watch&&!f.hire&&!f.staff&&!f.clerk&&!f.ruler&&!f.serve&&!f.keep&&!f.place&&!f.ride&&!f.magic&&!f.passing&&!f.gone&&!f.peddle&&!f.levy&&!!h.nights.homeOf(f.id)&&!sells(f);
const sells=f=>Object.values(SELLER).some(o=>Object.values(o).includes(f.id))||town(f)===OWN&&(w=>!!w&&!!w[1]&&w[1]!=='farmer')(E().E.who.find(w=>w[0]===f.id))||town(f)===OWN&&['oda','cass','dunn','evie','tamsin','tilly'].includes(f.id);
const idle=f=>!f.guest&&!f.bed&&!f.away&&!f.pack&&!f.errand&&!f.busy&&!f.toil&&!f.trip&&!f.taxed&&!f.dodge&&!f.crew&&!f.lead&&!f.fest&&!f.law&&!(f.down>0)&&!(f.fall>0)&&!(f.flee>0)&&h.talking()!==f&&(skip!==null||!f.hidden)&&!h.busy(f);
const out=()=>h.life().folk.filter(f=>f.shopping);
function start(f,o){const s=o.s,S=f.shopping={t:town(f),to:s.t,need:o.need||null,like:o.like||null,st:'out',got:0,paid:0,tax:0,n:s.n,shop:s.shop,hi:0,k:0,m:0,s:0};went.set(f.id,today());f.errand='goods';f.busy=1;f.hidden=false;f.sat=false;f.wait=999;W.held(f.m.hand,'basket');const g=h.towns.TOWN[s.t].gate;set(f,S,h.route({x:f.x,z:f.z},s.t===OWN?(p=>({x:p.x,z:p.z,r:2}))(E().DOOR):{x:g[0],z:g[1],r:2}));return S}
function set(f,S,l){S.way=l.map(q=>({...q}));S.path=f.path=[];S.k=S.m=0;S.at=null}
const home=f=>{const q=h.nights.homeOf(f.id);return q&&q.step?q.step:{x:f.jobs[0][0],z:f.jobs[0][1]}};
function back(f,S){S.st='back';S.stall=null;const p=home(f);set(f,S,h.route({x:f.x,z:f.z},{x:p.x,z:p.z,r:.5}))}
// far from you somebody on the road is only a point that moves along it; close by they walk round what is in the way
function onward(f,S,dt){const v=f.v2||=PACE*(.94+R()*.12);if(!near(f,95)){S.path=f.path=[];let s=v*dt;while(S.way.length&&s>0){const q=S.way[0],d=far(f,q);if(d<=s){f.x=q.x;f.z=q.z;s-=d;S.way.shift()}else{f.face=Math.atan2(q.x-f.x,q.z-f.z);f.x+=(q.x-f.x)/d*s;f.z+=(q.z-f.z)/d*s;s=0}}return S.way.length>0}
 if(!W.free(f.x,f.z)&&S.way.length&&!S.path.length&&!near(f,40)){const q=S.way.shift();f.x=q.x;f.z=q.z}
 if(f.path!==S.path||!S.path.length){while(S.way.length>1&&(!W.free(S.way[0].x,S.way[0].z)||far(f,S.way[0])<1))S.way.shift();if(!S.way.length)return false;const q=S.way.shift();S.path=f.path=h.clear(f.x,f.z,q.x,q.z)?[{x:q.x,z:q.z}]:h.find(q.x,q.z,S.way.length?1.2:q.r||.4,f.x,f.z)}
 h.life().walk(f,dt,v);
 if((S.k+=dt)>3){S.k=0;if(S.at&&far(f,S.at)<.6&&S.path.length){const q=S.path[S.path.length-1];S.m++;if(S.m>4&&!near(f,14)){f.x=q.x;f.z=q.z;S.path=f.path=[]}else S.path=f.path=h.find(q.x,q.z,.6,f.x,f.z)}else S.m=0;S.at={x:f.x,z:f.z}}
 return S.way.length>0||S.path.length>0}
function release(f){f.shopping=null;f.errand=null;f.busy=0;f.path=[];f.at=undefined;f.wait=5;const j=f.jobs[f.ji||0]||f.jobs[0];W.held(f.m.hand,j[5]||j[4]||f.held||undefined);f.path=h.find(j[0],j[1],.05,f.x,f.z)}

// ---- the sale. The price goes to whoever sells it, and the tax to the town, each from the buyer's pocket
function stall(S){const l=stalls(S.to).filter(s=>S.need?s.k===S.need&&!s.c:s.c===S.like);return l.find(s=>s.n===S.n&&s.shop===S.shop)||l.sort((a,b)=>b.q-a.q)[0]||null}
function levy(f,t,sum){const r=rate(t);if(!r||!(sum>0))return 0;const w=yours(t)&&t!==OWN?h.war().n.dues:null,owed=n.acc[t]+sum*r,room=w?max(0,200-w[t]-(h.taxes().n.bag[t]||0)):1e9,c=min(floor(owed+1e-6),room,floor(pocket(f)));n.acc[t]=min(1,max(0,owed-c));if(c<1)return 0;const got=econ().take(f,c);
 if(t===OWN)E().earn(got,'sales');else if(w)w[t]+=got;else econ().credit(t,got);if(yours(t))note('tax'+t,got);return got}
function buy(f,S){const s=stall(S);if(!s)return 0;const can=floor((pocket(f)-KEEP)/(s.price*(1+rate(s.t)))+1e-6),q=min(can,s.q,S.need?3:1);if(q<1)return 0;const b=pocket(f),got=s.take(f,q);if(!got)return 0;S.got=got;S.n=got>1&&s.many?`${got} ${s.many}`:s.n;S.paid=b-pocket(f);S.tax=levy(f,s.t,S.paid);
 if(s.c)h.renown().sold(s.t);if(S.like)n.liked[f.id]=today();note('in'+s.t,1);note('out'+S.t,1);note('made'+s.t,S.paid);return got}
// home again: what the town was short of is on its shelf now
function deliver(f,S){if(!S.got||!S.need)return;unload(S.t,S.need,S.got);S.got=0}
function unload(t,k,q){if(t!==OWN)econ().lift(t,k,q);else if(k==='food')econ().stow(OWN,'food',q,{ref:'bread'});else econ().n.lack2[k]=max(0,(econ().n.lack2[k]||0)-q)}

// ---- called for each person in turn by life.js. True: they are being looked after here
const HOLD={swords:'basket',tools:'axe',bows:'huntbow',cloth:'basket',pots:'basket'};
function visit(f,dt,talk){const S=f.shopping;if(!S)return false;S.s+=dt;f.t+=dt;const p=h.hero(),see=near(f,80);f.m.root.visible=see;
 const show=(act,look)=>{if(see)h.pose(f.m,f.x,f.z,f.face,dt,{t:f.t,act,look:look||(near(f,4.5)?p:null)})};
 if(talk){f.face=Math.atan2(p.x-f.x,p.z-f.z);show('chat');return true}
 if(town(f)!==S.t){release(f);return false}// they have moved house in the meantime
 // fighting ahead: they turn round, or wait well outside until it is over
 if(S.st==='out'&&danger(S.to)){back(f,S)}
 if(S.st==='back'&&danger(S.t)&&far(f,h.towns.TOWN[S.t])<92&&far(f,h.towns.TOWN[S.t])>60||f.x>176&&typeof Desert!=='undefined'&&Desert.storm.now>.5){show('stand');return true}
 if(S.st==='buy'){S.w+=dt;f.face=S.stall.face;show(S.w<2.5?'chat':'pick');if(S.w<6)return true;const c=buy(f,S);if(c){W.held(f.m.hand,HOLD[S.like]||'basket');if(yours(S.to)&&near(f,60))h.log(`${first(f)} has walked over from ${name(S.t)} and bought ${S.n}. ${P(max(1,round(S.paid)))}${S.tax?`, and ${P(S.tax)} in tax`:''}.`,'g')}back(f,S);return true}
 if(onward(f,S,dt)){show('');return true}
 if(S.st==='out'){const s=stall(S),q=s&&s.at();if(!q||hour()>18.5&&S.to===OWN){back(f,S);return true}S.st='go';S.n=s.n;S.shop=s.shop;S.stall=q;set(f,S,[{x:q.x,z:q.z,r:.4}]);return true}
 if(S.st==='go'){S.st='buy';S.w=0;return true}
 deliver(f,S);if(far(f,home(f))>6&&!near(f,40)){const q=home(f);f.x=q.x;f.z=q.z}release(f);return true}

// ---- one person at a time makes up their mind, and only a few are out at once
function consider(){const q=hour();if(q<6.5||q>14.5||h.rain()&&R()<.6)return null;const l=out();if(l.length>=MOST)return null;const c=h.life().folk.filter(f=>!f.shopping&&went.get(f.id)!==today()&&able(f)&&on(town(f))&&l.filter(o=>town(o)===town(f)).length<EACH&&idle(f)&&pocket(f)>KEEP+2);if(!c.length)return null;
 // every town gets the same chance to send somebody, however many live there
 const ts=[...new Set(c.map(town))],t=ts[R()*ts.length|0],m=c.filter(f=>town(f)===t),f=m[R()*m.length|0],o=plan(f);return o?{f,o}:null}
function update(dt){if((think-=dt)>0)return;think=8+R()*8;book();const c=consider();if(c)start(c.f,c.o)}
// the hours you sleep through. Whoever was out finishes, and others come and go as they would have, a quarter of an hour at a time
function finish(f,buying){const S=f.shopping;if(buying&&(S.st==='out'||S.st==='go'||S.st==='buy')&&!danger(S.to))buy(f,S);deliver(f,S);const q=home(f);f.x=q.x;f.z=q.z;release(f);f.path=[]}
function pass(sec){const end=h.hour(),away=[];if(sec<HOUR/2)return;for(let s=0;s<=sec;s+=HOUR/4){skip=((end-(sec-s)/HOUR)%24+24)%24;if(!s)for(const f of out())finish(f,true);while(away.length&&away[0]<=s)away.shift();
  if(away.length>=MOST)continue;const c=consider();if(!c)continue;start(c.f,c.o);finish(c.f,true);away.push(s+HOUR*2*hours(town(c.f),c.o.s.t));away.sort((a,b)=>a-b)}
 skip=null;book()}

// ---- setting the tax
function set_(t,k){if(!RATE[k]||!yours(t))return false;n.rate[t]=k;h.save();return true}
const last=t=>{book();const a=(n.now['in'+t]||0),b=n.now['tax'+t]||0,c=n.was['in'+t]||0,d=n.was['tax'+t]||0;return`Today ${a||'nobody'}${a?` from other towns bought something, and paid ${b?P(b):'less than a coin'} in tax`:' from another town has bought anything yet'}. Yesterday it was ${c||'nobody'}${c?`, and ${P(d)}`:''}.`};
function panel(t=OWN,done){if(!yours(t))return h.close();const k=n.rate[t];h.panel(`Sales tax in ${name(t)}`,`People from other towns pay this on top of the price. Your own people do not. ${last(t)}`,[...RATE.map((r,i)=>({icon:'coins',name:r.r?`${r.n}: ${round(r.r*100)} in a hundred`:r.n,info:r.d,cost:i===k?'<em class="ok">now</em>':'',off:i===k,label:i===k?'Set':'Choose',go:()=>{set_(t,i);panel(t,done)}})),{icon:'key',name:done?'Back to the taxes':'That will do',info:'',cost:'',label:done?'Back':'Close',go:done||(()=>h.close())}])}
const row=(t,done)=>yours(t)?[{icon:'coins',name:'Sales tax for travellers',info:`${RATE[n.rate[t]].n}${rate(t)?`, ${round(rate(t)*100)} in a hundred on top of the price`:''}. ${last(t)}`,cost:'',label:'Change',go:()=>panel(t,done)}]:[];

// ---- what they say about it, and the Town tab
const THING={food:'food',iron:'iron',timber:'timber',stone:'stone',cloth:'cloth'};
function offers(id){const f=folk(id),S=f&&f.shopping;if(!S)return[];const C=S.like&&h.renown().CRAFT[S.like];return[[S.st==='back'?'What have you got there?':'Where are you off to?',()=>h.say(S.st==='back'?S.paid?S.like?`${S.n[0].toUpperCase()+S.n.slice(1)} from ${name(S.to)}. Look at it! You do not get that at home.`:`${THING[S.need][0].toUpperCase()+THING[S.need].slice(1)}. There is none left in ${name(S.t)}, so somebody had to walk.`:`Nothing. I walked all the way to ${name(S.to)}, and came away with sore feet.`:S.like?`To ${name(S.to)}. I am very fond of ${C.n}, and theirs are better than ours. Do not tell anybody at home I said so.`:`To ${name(S.to)}, for ${THING[S.need]}. We have run out in ${name(S.t)}.`,[END])]]}
function page(){const l=out(),li=l.map(f=>{const S=f.shopping,w=S.need?`${THING[S.need]}, which has run out at home`:h.renown().CRAFT[S.like].n;return`<p><b>${first(f)}</b> of ${name(S.t)}: ${S.st==='back'?S.paid?`going home from ${name(S.to)} with ${S.n}`:`going home from ${name(S.to)} with nothing`:`off to ${name(S.to)} for ${w}`}.</p>`}).join('');
 return`<div class="town"><h3>Shopping in other towns</h3>${li||'<p>Nobody is out shopping just now. People go when their own town has run out of something, or when another town makes a thing they really like.</p>'}${T4.filter(yours).map(t=>`<p>Sales tax in ${name(t)}: ${RATE[n.rate[t]].n.toLowerCase()}. ${last(t)}</p>`).join('')}</div>`}

const num=(v,a,b,d)=>Number.isFinite(+v)&&v!==null?min(b,max(a,+v)):d;
// for visits.js: whether somebody is out of food at home, so that people who come for a drink only shop if they need to
const need=f=>town(f)!==OWN&&econ().n.t[town(f)]&&econ().n.t[town(f)].b.food===0?econ().wants(f):0;
return{RATE,visit,update,pass,offers,page,row,panel,set:set_,rate,need,out,plan,stalls,short,fond,consider,start,buy,finish,able,idle,levy,get n(){return n},
 settle(){for(const f of out())if(near(f,95)&&!W.free(f.x,f.z))f.path=[]},
 // people on the road are at home when a saved game is opened. What they had already paid for has come home with them
 save(){book();return{rate:n.rate,acc:n.acc.map(v=>+v.toFixed(3)),liked:Object.fromEntries(Object.entries(n.liked).filter(e=>today()-e[1]<AGAIN)),now:n.now,was:n.was,day,out:out().filter(f=>f.shopping.need&&f.shopping.got).map(f=>[f.shopping.t,f.shopping.need,f.shopping.got])}},
 load(d){went.clear();for(const f of h.life().folk)if(f.shopping){f.shopping=null;f.errand=null;f.busy=0;f.path=[];const j=f.jobs[f.ji||0]||f.jobs[0];f.x=j[0];f.z=j[1];W.held(f.m.hand,j[4]||f.held||undefined)}n=fresh();day=-1;think=6;skip=null;if(!d||typeof d!=='object')return;
  if(Array.isArray(d.rate))n.rate=T4.map(t=>num(d.rate[t],0,3,1)|0);if(Array.isArray(d.acc))n.acc=T4.map(t=>num(d.acc[t],0,1,0));for(const k in d.liked||{})n.liked[k]=num(d.liked[k],-99,1e6,-99);const b=o=>{const q={};for(const k in o||{})if(/^(in|out|tax|made)[0-3]$/.test(k))q[k]=num(o[k],0,1e6,0);return q};n.now=b(d.now);n.was=b(d.was);day=num(d.day,-1,1e6,-1);
  if(Array.isArray(d.out)&&econ())for(const q of d.out.slice(0,MOST))if(Array.isArray(q)&&T4.includes(q[0])&&KINDS.includes(q[1])&&(q[0]!==OWN||E().open()))unload(q[0],q[1],num(q[2],0,3,0))}}}})();
