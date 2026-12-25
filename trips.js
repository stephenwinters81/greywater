// The coming and going behind the money. Nothing is made, bought or sold unless somebody does it: goods reach the shelves
// from people at their work, leave them in the baskets of people who walk to a trader, and leave the town on a packhorse
// that is led away down the road and led home again with the coins. The sums are in economy.js. This is the walking.
const Trips=(W,h)=>{ // h: folk, npcs, hero, hour, find, walk, pose, beast, towns, estate, cart, raided, taken, log, made, use, need, depart, arrive, drank, paid, today, busy
const T=THREE,R=Math.random,PI=Math.PI,DAY=W.DAY,dist=(a,b)=>Math.hypot(a.x-b.x,a.z-b.z),TOWNS=[0,1,3],seen=(e,r=70)=>dist(e,h.hero())<r;
// who sells what is on each shelf, and where the packhorse goes: the side road between the valley and the desert
const SHOP={0:{food:'maren',timber:'corin',stone:'brannoc',iron:'brannoc',cloth:'ysolde'},1:{food:'greta',timber:'hamish',stone:'garrick',iron:'garrick',cloth:'sunniva'},3:{food:'zahra',timber:'idris',stone:'hakim',iron:'idris',cloth:'karima'}};
const LEAD={0:['gil','bettany','harl','sorrel'],1:['colm','una','bram'],3:['tariq','nura','layla']},AWAY={0:[[100,274],[134,268],[166,276]],1:[[100,274],[134,268],[166,276]],3:[[205,283]]},INN={0:'maren',1:'greta',3:'zahra'};
// what a person's trade adds to, while their hands are busy with it
const MAKES=[[/gardener|farmer|fisher|goatherd|beekeeper|baker/,'food'],[/woodcutter|forester/,'timber'],[/stonecutter|mason/,'stone'],[/weaver|net-maker|tailor|washerwoman/,'cloth']],IDLE={chat:1,stand:1,sit:1,'':1};
const maker=f=>{if(f.makes===undefined||f.makesOf!==f.name){f.makesOf=f.name;const m=MAKES.find(m=>m[0].test((f.name.split(',')[1]||'')));f.makes=m?m[1]:''}return f.makes};
// somebody indoors is found at their own door: the rooms themselves are far off the edge of the map
const at=id=>{const f=h.npcs.find(f=>f.id===id)||h.folk.find(f=>f.id===id&&!f.hidden&&!f.bed&&!f.guest),q=f&&f.x>900&&h.homeOf(id);return q?q.step:f};
const free=f=>!(f.child||f.watch||f.ride||f.place||f.keep||f.serve||f.errand||f.guest||f.bed||f.toil||f.away||f.pack||f.crew||f.hidden||f.lead||f.down>0||f.flee>0||f.trip||f.visit)&&!h.busy(f);
const home=(f,t)=>(f.town||0)===t;

// ---- one errand: a list of places to go, and what to do at each
function send(f,o){f.errand={...o};f.path=[];f.wait=999}
function finish(f){const e=f.errand;f.errand=null;f.hidden=false;W.held(f.m.hand);const j=f.jobs&&(f.jobs[f.ji||0]||f.jobs[0]);if(j){W.held(f.m.hand,j[5]||f.held||undefined);f.path=h.find(j[0],j[1],.05,f.x,f.z)}f.wait=5;if(e&&e.beast)e.beast.out=0}
// called for each person in turn, by life.js, before anybody else has a say. True: they are on an errand
function visit(f,dt,talk){const e=f.errand;if(!e||!e.steps)return false;const see=seen(f,80);f.t+=dt;f.m.root.visible=see&&!f.hidden;
 const pose=act=>{if(see&&!f.hidden)h.pose(f.m,f.x,f.z,f.face,dt,{t:f.t,act})};if(talk){f.face=Math.atan2(h.hero().x-f.x,h.hero().z-f.z);pose('chat');lead(e.beast,f,dt,1);return true}
 let s=e.steps[0];if(!s){finish(f);return true}
 if(!s.on){const p=typeof s.to==='function'?s.to():s;if(!p){e.steps.shift();return true}s.on=1;s.X=p.x;s.Z=p.z;s.r=p.r||s.r||.3;s.tries=0;s.secs=p.secs||s.secs||0;s.act=p.act||s.act;s.face=p.face??s.face;s.p=p;if(s.tool!==undefined)W.held(f.m.hand,s.tool||undefined);f.path=h.find(s.X,s.Z,s.r,f.x,f.z)}
 if(!s.there){if(f.path.length){h.walk(f,dt,e.v||1.4);pose('');lead(e.beast,f,dt);return true}
  if(Math.hypot(f.x-s.X,f.z-s.Z)>s.r+.9){if(s.tries++<4){f.path=h.find(s.X,s.Z,s.r,f.x,f.z);if(f.path.length)return true}if(!see){f.x=s.X;f.z=s.Z}else if(s.tries<60*20){pose('stand');return true}}
  s.there=1;s.t=0;s.start&&s.start(f)}
 // out of sight down the road: gone from view only when nobody is there to see it
 if(s.gone){if(!f.hidden&&!seen(f)){f.hidden=true;show(e.beast,false)}if(f.hidden){f.m.root.visible=false;if((s.t+=dt)>s.gone&&!seen(f)){f.hidden=false;e.steps.shift();s.then&&s.then(f)}return true}pose('stand');lead(e.beast,f,dt,1);return true}
 f.face=s.face??Math.atan2(s.X-f.x,s.Z-f.z);s.t+=dt;pose(s.act||'stand');lead(e.beast,f,dt,1);if(s.t>s.secs){e.steps.shift();s.then&&s.then(f,s.p)}return true}

// ---- the packhorses, and the camel in Saffra. Each treads where the person leading it trod
const beasts={};const show=(b,on)=>{if(b&&b.m)b.m.root.visible=on};
function bales(){const k=new Models.Kit(true),{shade,bend,box,cyl}=Models,p=(a,n)=>Math.sign(a)*Math.pow(Math.abs(a),n);k.uv=.7;return y=>{
 for(const e of[-1,1]){k.add(bend(new T.SphereGeometry(1,18,14),v=>v.set(p(v.x,.7)*.17,p(v.y,.6)*.27,p(v.z,.6)*.38)),(x,y,z)=>new T.Color(shade(0x9a8058,1)).multiplyScalar(.8+.25*Math.abs(Math.sin(z*22))),e*.42,y,-.1);for(const z of[-.28,.1])k.add(box(.03,.6,.03),0x3a2a1e,e*.59,y,z)}
 k.add(bend(cyl(.12,.12,.8,16,6),v=>{v.x*=1+.04*Math.sin(v.y*20)}),(x,y,z)=>new T.Color(Math.floor((z+2)*9)&1?0x6a4a3a:0xb8a27c),0,y+.4,-.1,PI/2,0,0);return k.mesh()}}
const LOOK={0:{c:0x6b5138,mane:0x2a1f18},1:{c:0x9a948a,mane:0x55504a},3:{c:0xa8824e}};
// where it is tied up: a clear bit of ground just inside the town, by the road out
function post(t){const c=h.towns().TOWN[t],g=c.gate,k=8/(Math.hypot(c.x-g[0],c.z-g[1])||1),x=g[0]+(c.x-g[0])*k,z=g[1]+(c.z-g[1])*k;for(let r=2.4;r<14;r+=.8)for(let a=0;a<6.3;a+=.5){const X=x+Math.sin(a)*r,Z=z+Math.cos(a)*r;if([[0,0],[1.3,0],[-1.3,0],[0,1.3],[0,-1.3]].every(([p,q])=>W.free(X+p,Z+q))&&W.paved(X,Z)<.2&&!h.taken(X,Z,2))return{x:X,z:Z}}return{x,z}}
function beast(t){const b=beasts[t]||(beasts[t]={t,...post(t),face:t*1.7,out:0,trail:[]});if(!b.out&&!b.set&&!seen(b)){Object.assign(b,post(t));b.set=1}return b}
function model(b){if(b.m||!seen(b,95))return;b.m=b.t===3?Models.camel({c:LOOK[3].c,camel:1,saddle:0x34506a}):Models.horse({...LOOK[b.t],harness:0,saddle:0x5a4a3a});b.pack=bales()(b.t===3?1.42:1.12);b.pack.visible=!!b.full;(b.m.b||b.m.root).add(b.pack);W.scene.add(b.m.root)}
const fill=(b,on)=>{b.full=on;if(b.pack)b.pack.visible=on};
function lead(b,f,dt,still){if(!b||!b.out)return;const l=b.trail;if(!l.length||Math.hypot(l[0][0]-f.x,l[0][1]-f.z)>.25){l.unshift([f.x,f.z]);if(l.length>14)l.pop()}
 const to=l[Math.min(l.length-1,10)],d=Math.hypot(to[0]-b.x,to[1]-b.z);if(d>.05&&!still&&l.length>10){const v=Math.min(d,Math.max(1.5,d*2)*dt),a=Math.atan2(to[0]-b.x,to[1]-b.z);b.x+=Math.sin(a)*v;b.z+=Math.cos(a)*v;b.face=a}
 model(b);if(!b.m)return;const on=seen(b,80);show(b,on&&!f.hidden);if(on)h.beast(b.m,b.x,b.z,b.face,dt,0,{turn:3,wag:.1})}
function idle(b,dt){if(b.out)return;model(b);if(!b.m)return;const on=seen(b,80);show(b,on);if(!on)return;b.t0=(b.t0||0)+dt;const q=h.hour(),night=q<5.5||q>20.5;h.beast(b.m,b.x,b.z,b.face,dt,0,{turn:2,lie:night?1:0,down:!night&&Math.sin(b.t0*.3+b.t)>.2?1:0,wag:Math.max(0,Math.sin(b.t0*.8))**8*Math.sin(b.t0*15)*.4})}

// ---- the trip out of town and back
function carrier(t){const f=LEAD[t].map(id=>h.folk.find(f=>f.id===id)).find(f=>f&&home(f,t)&&free(f))||h.folk.find(f=>home(f,t)&&free(f));if(!f)return false;const b=beast(t),g=h.towns().TOWN[t].gate,gate={x:g[0],z:g[1],r:1.2},way=AWAY[t].map(([x,z])=>({x,z,r:2})),inn=()=>{const p=at(INN[t]);return p?{x:p.x,z:p.z,r:1.7}:gate};
 const stop=()=>{if(t===3)return null;const m=h.market(t),p=m&&m.spot();return p&&{...p,m}};// only if the town could do with more food
 send(f,{kind:'carry',t,beast:b,v:1.55,steps:[{to:()=>({x:b.x,z:b.z,r:1.3}),act:'pick',secs:9,tool:'',then(){b.out=1;b.set=0;b.trail=[[f.x,f.z],[b.x,b.z]];fill(b,true);h.depart(t)}},{...gate},...way.slice(0,-1),{...way[way.length-1],gone:40},...way.slice(0,-1).reverse().map(q=>({...q})),
  {to:stop,then(f,p){const n=p&&p.m?p.m.buy(f,h.few(t),1):0;if(n){if(seen(f,60))h.log(`${f.name.replace(/^Old /,'').split(/[ ,]/)[0]} buys ${n} thing${n>1?'s':''} at your market for ${['Greywater','Thornmere','','Saffra'][t]}.`,'g')}}},{...gate},{to:inn,act:'chat',secs:6,then(){h.arrive(t)}},
  {to:()=>{const p=post(t);b.to=p;return{...p,r:.6}},act:'pick',secs:6,then(){b.out=0;fill(b,false)}}]});return true}
// ---- somebody goes to buy what the household needs
function shopper(t,k){const s=()=>{const p=at(SHOP[t][k])||at(INN[t]);return p&&{x:p.x,z:p.z,r:1.5}},p=s();if(!p)return false;const l=h.folk.filter(f=>home(f,t)&&f.id!==SHOP[t][k]&&f.jobs&&free(f)&&!(LEAD[t][0]===f.id));if(!l.length)return false;const f=l[R()*l.length|0];
 send(f,{kind:'shop',t,k,steps:[{to:s,act:'chat',secs:4,tool:'basket',then(){h.use(t,k)}},{to:()=>{const q=h.homeOf(f.id),d=q&&q.step;return d?{x:d.x,z:d.z,r:.5}:null},act:'pick',secs:2}]});return true}

// ---- pay day, every day: somebody goes round with a bag of coins, to everybody who has worked. The player's town pays its own
const round={};
function payer(t){const l=h.owed(t);if(!l.length)return false;const ok=f=>f&&home(f,t)&&free(f)&&!f.watch,f=(t===2?['treasurer','quill','mabel']:LEAD[t].slice(1)).map(id=>h.folk.find(f=>f.id===id)).find(ok)||h.folk.find(ok);if(!f)return false;
 const seenTo=new Set(),out=q=>q.x<900&&!q.hidden&&!q.bed&&!q.trip&&!q.away&&!q.gone,next=()=>{let b=null,d=1e9;for(const q of h.owed(t)){if(seenTo.has(q.id)||q===f||!out(q))continue;const r=dist(q,f);if(r<d&&r<110){d=r;b=q}}if(!b)return null;seenTo.add(b.id);return{x:b.x,z:b.z,r:1.7,q:b}};
 const src=()=>{const q=t===2?h.purse():at(INN[t]);return q&&{x:q.x,z:q.z,r:1.7}},hand=(f,p)=>{const q=p&&p.q;if(!q||!out(q)||dist(q,f)>9)return;const c=h.payone(q);if(c>0&&seen(f,14)&&!f.told){f.told=1;h.log(`${f.name.replace(/^Old /,'').split(/[ ,]/)[0]} is going round with the day’s wages.`,'b')}};f.told=0;
 send(f,{kind:'wages',t,v:1.5,steps:[{to:src,act:'chat',secs:3,tool:'basket',then(){h.payone(f)}},...Array.from({length:Math.min(24,l.length)},()=>({to:next,act:'chat',secs:1.6,then:hand}))]});return true}

let slow=0,was=true;const out={};
function update(dt){for(const t of TOWNS)idle(beast(t),dt);if((slow+=dt)<1)return;const s=slow;slow=0;const q=h.hour(),l=h.folk;
 for(const f of l){const t=f.town||0;if(f.child||t===2)continue;if(!f.path.length&&!f.errand&&!f.bed&&!f.guest&&!f.crew&&!f.hidden&&!(f.down>0)&&!(f.flee>0)&&maker(f)){const j=f.jobs&&f.jobs[f.ji||0];if(j&&!IDLE[j[3]||''])h.made(t,f.makes,s*Slow(f))}}
 // Marrick's cart: stone and ore from the quarry, and flour from the mill, once each time round
 const c=h.cart();if(c.parked&&!was)h.load();was=!!c.parked;
 // the people of the player's town pay for what they have, while they are sitting in the tavern
 for(const f of l)if(!f.child&&!f.trip&&f.guest&&f.guest.st==='in'&&!f.serve&&!f.path.length){const d=h.today();if(f.supDay!==d){f.supDay=d;f.sups=0}f.sup=(f.sup||0)+s;if(f.sup>55&&f.sups<3){f.sup=0;f.sups++;h.drank(f.town||0,f)}}
 for(const t of[0,1,2,3]){if(t===2&&!h.open())continue;const d=h.today();const g=round[t]&&round[t].d===d?round[t]:round[t]={d,n:0,at:8};if(q>g.at&&q<16.5&&g.n<4&&!h.raided(t)&&!l.some(f=>f.errand&&f.errand.kind==='wages'&&f.errand.t===t)&&payer(t)){g.n++;g.at=q+1.6}if(q>18&&q<19)h.payall(t)}
 if(q<7||q>17.6)return;for(const t of TOWNS){if(h.raided(t))continue;if(h.due(t)&&q>7.2&&q<13&&carrier(t))h.sent(t);const n=l.filter(f=>f.errand&&f.errand.kind==='shop'&&f.errand.t===t).length;if(!n){const k=h.need(t);if(k)shopper(t,k)}}}
// while you sleep they get where they were going
function settle(){for(const f of h.folk){const e=f.errand;if(!e||!e.steps)continue;if(e.beast){const b=e.beast;b.out=0;b.set=0;fill(b,false);Object.assign(b,post(b.t));show(b,seen(b,80))}finish(f);const j=f.jobs&&f.jobs[f.ji||0];if(j){f.x=j[0];f.z=j[1];f.path=[]}}was=true}
return{visit,update,settle,carrier,shopper,beasts,post,at,maker,free}};
