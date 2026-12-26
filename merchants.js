// Traders who live in one town and sell in the others. Each has an animal and a tent. They load what their own town can spare, walk the whole way
// by the road, pitch the tent, and sell to whoever comes up to the table and needs something. They sleep in the tent, walk home the next day, and
// put a quarter of what they took in the purse of the town they come from. Nothing is sold, carried or paid unless somebody walks there and does it.
// A town never sends away food it needs itself. In the player's town these are people who live there and have been asked to do it.
// Shapes: tradetent.js. Prices, shelves and purses: economy.js. Roads: journeys.js.
// Merchants(W, h). h: life, nights, towns, estate, econ, find, clear, route, pose, beast, lying, hero, hour, busy, raids, say2, say, log, panel, close, count, give, take, name, deed, snd, save, talking, near (in the open air), later (work for a spare moment), pact, foe
const Merchants=(W,h)=>{
const{sin,cos,PI,random:R,min,max,floor,round}=Math,DAY=W.DAY,HOUR=DAY/24,PACE=1.5,SHARE=.25,HALF=.5,OWN=2,MOST=3,LOAD=14,LEAST=4,KINDS=['food','cloth','iron','timber','stone'],WORTH={food:3,timber:3,stone:1,iron:6,cloth:5};
// SHARE: of the takings, for the town they come from. HALF: what they pay for the load, as part of its worth. LOAD: the most one animal carries
const NAME=t=>h.towns.TOWN[t].name,far=(a,b)=>Math.hypot(a.x-b.x,a.z-b.z),near=(q,d)=>far(q,h.hero())<d,folk=id=>h.life().folk.find(f=>f.id===id),first=f=>f.name.replace(/^Old /,'').split(/[ ,]/)[0],coins=n=>{n=floor(n+.001);return`${n.toLocaleString('en-AU')} coin${n===1?'':'s'}`},any=l=>l[R()*l.length|0],END=['Goodbye.',0],sum=o=>o.reduce((n,c)=>n+c.q,0),list=l=>l.length>1?l.slice(0,-1).join(', ')+' and '+l[l.length-1]:l[0]||'';

// ---- who they are, three to a town
const P=(id,t,name,s,look,idle,cast,voice)=>({id,town:t,name,s,look,idle,cast,voice});
const PEOPLE=[
 P('alder',0,'Alder Penrose, travelling trader',1.03,{top:0x5a6a4a,sleeve:0xb8a888,leg:0x4a3c30,hat:0x4a3c28,hair:0x6a4a2a,beard:0x6a4a2a,beardL:.07,cloak:0x3a4a5a,skin:0xc89472},['Three towns, one pair of boots.','He only bites people who ask if he bites.','You sell the walk as much as the goods.'],['bm_fable',.97],['rounded',.95,.8,1]),
 P('hetty',0,'Hetty Marlow, travelling trader',.98,{top:0x7a4a3a,sleeve:0xc8b898,skirt:0x4a4a3a,cloak:0x5a3a44,hair:0xa05a2c,long:1,style:'braid',skin:0xe0b89c,iris:0x5a7a4a},['I know every puddle between here and the lake.','A fair price, and a long walk home.','Rain is only weather until it gets in the flour.'],['bf_alice',.98],['buttery',1.02,.9,3]),
 P('jonty',0,'Jonty Fell, travelling trader',1.01,{top:0x44586a,sleeve:0x9a8a70,leg:0x3a3430,apron:1,hair:0x2a1e18,stubble:1,cloak:0x4a4032,skin:0xa87656},['Morning, or near enough to it.','If the donkey stops, we both stop.','I have sold a pan to a man who came to sell me one.'],['bm_lewis',1.02],['rounded',1.02,.8,2]),
 P('solveig',1,'Solveig Dahl, travelling trader',1.02,{top:0x2f5a5a,sleeve:0xc8bca0,skirt:0x3a3f4a,cloak:0x5a5244,fur:1,hair:0xd8b878,long:1,style:'braid',skin:0xe4bea4,iris:0x4a6a8a},['On water this would take an hour.','Smoked fish keeps. That is the whole business.','The road is a slow river with stones in it.'],['bf_isabella',.97],['glassy',.98,.8,3]),
 P('ketil',1,'Ketil Thorsen, travelling trader',1.06,{top:0x5a4438,sleeve:0x8a7a62,leg:0x33303a,cloak:0x44505a,fur:1,hair:0xb86a34,beard:0xb86a34,beardL:.18,jaw:1.2,skin:0xd8a486},['Wool sells when it snows. I like snow.','I sing on the road. Only on the road.','Heavy load, light heart. Then the other way round.'],['bm_george',.95],['rounded',.84,.8,2]),
 P('ragna',1,'Ragna Lunde, travelling trader',.99,{top:0x6a5a7a,sleeve:0xb8ac90,leg:0x4a4232,hat:0x5a4a3a,cloak:0x3f5a4a,hair:0x4a3020,long:1,style:'tail',skin:0xc89880},['Two days out, two days’ gossip home.','My tent leaks in one place. I sleep in the other.','Never haggle uphill.'],['bf_emma',1.03],['airy',1.05,.9,4]),
 P('nadir',3,'Nadir Halabi, travelling trader',1.02,{robe:1,top:0x8a5a34,trim:0xd0a850,sash:0x2f5a5a,turban:0xb8a888,beard:0x1a1210,beardL:.08,hair:0x1a1210,skin:0x8a5a3a},['The camel knows the way. I only carry the blame.','Green hills! They still make me laugh.','Dates travel better than I do.'],['bm_daniel',.96],['rounded',.9,.8,1]),
 P('yusra',3,'Yusra Sabbagh, travelling trader',.99,{robe:1,top:0x3a5a6a,trim:0xc8a060,sash:0x8a3a34,scarf:0xc8b898,scarf2:0x8a3a34,hair:0x1a1210,long:1,skin:0xa8744e},['It rains on that side of the pass. On purpose.','Feel that cloth. Go on. It costs nothing to feel.','My mother sold on this road, and her camel was worse.'],['bf_emma',.98],['buttery',1,.9,0]),
 P('dawud',3,'Dawud Karam, travelling trader',1.04,{coat:0x5a4a6a,coat2:0xa88a4a,baggy:0x4a4038,sash:0x8a5a2a,top:0xa89878,turban:0x7a3a30,beard:0x9a948c,beardL:.12,hair:0x9a948c,nose:1.2,skin:0x6a4430},['Forty years on this road. It has moved, a little.','Shade first. Then business.','Good day, good day. Mind the camel’s opinion of you.'],['bm_george',.92],['rounded',.8,.7,5])];
const ANIMAL=[{c:0x7d746a,mane:0x4a443e,s:.8},{c:0x8a6a4a,mane:0xd0c0a0,sock:0xc8b898,s:.88},{c:0x5a4636,mane:0x1f1712,s:.82},{c:0xb89058}],COAT=[[0x7d746a,0x5e5248,0x94877a],[0x8a6a4a,0xa08a6c,0x5a4030],[0x5a4636,0x877868,0x6d5a48],[0xb89058,0x8f6a44,0xcdb688]];
Object.assign(BIO,...PEOPLE.map(p=>({[p.id]:`A travelling trader who lives in ${['Greywater','Thornmere','','Saffra'][p.town]} and walks the roads between the towns with ${p.town===3?'a camel':'a pack donkey'} and a tent, selling what the town can spare. A quarter of what they take goes to the town’s purse. Likes the road, and likes complaining about it.`})));
for(const p of PEOPLE){CASTING[p.id]=p.cast;VOICES[p.id]=p.voice;HELLO[p.id]=()=>any(['Good day to you! Are you buying, or walking?','Well met. The road is good today.','Hello there. Mind the animal.'])}
// what is on the table of a trader from each town, for the player to buy
const WARES=[{food:[['veg',4],['bread',5]],iron:[['ironbar',15]],cloth:[['cloak',26]],timber:[['log',5]]},{food:[['cooked',9],['bread',5]],cloth:[['cloak',26]]},{food:[['veg',4],['bread',5]],cloth:[['cloak',26]],iron:[['ironbar',22]],timber:[['log',6]]},{food:[['dates',6],['flatbread',5],['melon',7]],cloth:[['headscarf',18],['dustcloak',26]]}];
const say=(c,t)=>c.n||(c.k==='food'?['bread and vegetables','smoked fish and bread','bread and vegetables','dates and flatbread'][t]:c.k==='stone'?'cut stone':c.k);

// ---- the state of things. now: seconds since the beginning. mates: {id, t: town, w: own coins, next: when they set out again, last: what the last trip brought, T: the trip}
let starts=[],now=0,mates=[],skip=null,want={timber:0,cloth:0,iron:0},given=[0,0,0,0];
const hour=()=>skip??h.hour(),econ=()=>h.econ(),shelf=t=>econ().n.t[t],on=t=>!h.towns.TOWN[t].off&&(t!==OWN||h.estate().open());
const until=q=>(((q-hour())%24+24)%24)*HOUR,rest=(late=0)=>6.3+R()*(6.5+late);
const war=t=>typeof Realm!=='undefined'&&Realm.war&&Realm.war.stage!=='over'&&(Realm.war.t===t||Realm.war.by===t);
const danger=t=>{const g=h.raids().gang,c=h.towns.TOWN[t],r=h.raids().raid;return!!war(t)||!!(r&&!r.lair&&!r.over&&g.some(b=>!b.dead&&!b.gone&&far(b,c)<62))};

// ---- what the town can spare. Food first: two days of it stay on the shelves, whoever asks
const homeStock=()=>{const e=h.estate(),n=e.live().length;return{keep:Math.ceil(n*1.5)+2,have:floor(e.E.stock.veg)+floor(e.E.stock.bread)+(e.craft.cuts?floor(e.craft.cuts()):0)}};
function spare(t){const l=[];if(has('cargo'))return econ().cargo(t).filter(c=>c.q>=1&&WORTH[c.k]).map(c=>({k:c.k,q:min(6,floor(c.q)),v:c.worth||WORTH[c.k],n:c.n,e:c}));if(t===OWN){const e=h.estate(),E=e.E,s=homeStock();let left=min(8,s.have-s.keep);if(left>=2){const v=min(left,floor(E.stock.veg),Math.ceil(left*E.stock.veg/s.have)),b=min(left-v,floor(E.stock.bread));l.push({k:'food',q:v+b,v:3,veg:v,bread:b})}
  const C=e.craft;for(const k of C.LIST){const w=C.of(k),S=C.SHOP[k];if(k==='butcher'||!w||!e.built(k).length||!(w.goods>=3))continue;l.push({k:{smithy:'iron',weaver:'cloth',leather:'cloth',carpentry:'timber'}[k]||'stone',q:min(3,floor(w.goods)-2),v:S.price*1.5,n:S.good[1],shop:k})}return l}
 const s=shelf(t);if(!s)return l;for(const k of KINDS){const days=k==='food'?econ().food(t):0,use=days>0?(s.s.food-5)/days:22,keep=k==='food'?max(48,5+use*2):45,q=min(6,floor(s.s[k]-keep));if(q>=1)l.push({k,q,v:WORTH[k]})}return l}
// how much a town wants each kind of thing: what its households are waiting for, and what its shelves are short of
const has=k=>typeof econ()[k]==='function';
const lack=(t,k)=>has('buy')?(econ().lack(t).find(q=>q.k===k)||{q:0}).q:t===OWN?k==='food'?homeStock().have<h.estate().live().length?min(8,h.estate().E.due||0):0:want[k]||0:(shelf(t).need[k]||0)+max(0,42-shelf(t).s[k]);
const rate=(t,k)=>t===OWN?1.1:[1.4,1.1,.95][shelf(t).b[k]];

// ---- places. Where the animal stands at home, and good ground for a tent: beside a road, facing it, in nobody's way
const posts=[];function post(t,i){const c=h.towns.TOWN[t],g=c.gate,key=t+'/'+i,was=posts[key];if(was&&W.free(was.x,was.z))return was;const k=9/(Math.hypot(c.x-g[0],c.z-g[1])||1),x=g[0]+(c.x-g[0])*k,z=g[1]+(c.z-g[1])*k,others=[...Object.entries(posts).filter(q=>q[0]!==key).map(q=>q[1]),...Object.values(econ().trips.beasts)];
 for(let r=3;r<20;r+=.9)for(let a=i*2.1;a<i*2.1+6.3;a+=.45){const X=x+sin(a)*r,Z=z+cos(a)*r;if([[0,0],[1.4,0],[-1.4,0],[0,1.4],[0,-1.4]].every(([p,q])=>W.free(X+p,Z+q))&&W.paved(X,Z)<.2&&W.pathDist(X,Z)>1.4&&others.every(o=>far(o,{x:X,z:Z})>3.4)&&!h.taken(X,Z,2)&&!royal(t,X,Z,1.5))return posts[key]={x:X,z:Z}}return{x,z}}
const pitches=[[],[],[],[]],scan=[];
// ground the rulers' halls are meant for. Nobody camps there or ties an animal there, whether the hall stands yet or not
const royal=(t,x,z,r)=>typeof seats!=='undefined'&&!!seats.PLOTS&&(seats.PLOTS[t]||[]).some(p=>Math.hypot(p[0]-x,p[1]-z)<8+r);
// the bits of the map that only a tent stands on. Whoever wants to build there may, and the trader moves (see towns.js)
const tents=W.tents=new Set();
const fair=(t,x,z,ry)=>!royal(t,x,z,3.4)&&!h.towns.fits('house',x,z,ry,{gap:.5})&&(t!==OWN||!h.estate().land.kept(x,z,3))&&!Object.values(posts).some(p=>far(p,{x,z})<4.6)&&(typeof walls==='undefined'||!walls.clear||walls.clear(x,z,3.4));
// looked for a little at a time, long before anybody arrives
function*search(t){const c=h.towns.TOWN[t],l=[];for(const p of t===OWN?[...W.PATHS,...W.ways.laid]:W.PATHS)for(let i=1;i<p.length;i++){const[a,b]=p[i-1],[e,d]=p[i],n=Math.hypot(e-a,d-b);for(let q=1;q<n;q+=2.6){const x=a+(e-a)*q/n,z=b+(d-b)*q/n,r=Math.hypot(x-c.x,z-c.z);if(r>(t===OWN?30:48))continue;for(const s of[-1,1])for(const f of[5.4,6.4,7.6])l.push({x:x-s*(d-b)/n*f,z:z+s*(e-a)/n*f,ry:Math.atan2(s*(d-b)/n,-s*(e-a)/n),r})}}
 // the nearer the middle of the town the better, but not all in a row
 l.sort((a,b)=>a.r-b.r);for(const q of l){if(pitches[t].length>=5)return;if(pitches[t].every(o=>far(o,q)>8.5)&&fair(t,q.x,q.z,q.ry))pitches[t].push(q);yield}}
function seek(t,n){const s=scan[t]||=search(t);while(n-->0)if(s.next().done){scan[t]=0;return true}return false}
const pitched=()=>mates.filter(m=>m.T&&m.T.tent).map(m=>m.T.tent);
function place(t){for(let k=0;k<2;k++){const l=pitches[t].filter(q=>pitched().every(o=>far(o,q)>6)&&mates.every(m=>!m.T||m.T.spot!==q)&&fair(t,q.x,q.z,q.ry));if(l.length)return l[min(l.length-1,R()*2|0)];if(k)return null;pitches[t]=[];scan[t]=0;seek(t,1e5)}}
const world=(o,x,z)=>({x:o.x+x*cos(o.ry)+z*sin(o.ry),z:o.z-x*sin(o.ry)+z*cos(o.ry)});
const STAND=[0,.62],FRONT=[0,2.5],BEAST=[2.95,-.5];

// ---- the tent. It stands in the way of other people for as long as it is there
function pitch(m,q){const o=m.T.tent={x:q.x,z:q.z,ry:q.ry,t:m.t,up:0,cells:[],g:null},p=h.hero(),mine=W.cell(p.x,p.z);for(let i=-3;i<=3;i++)for(let j=-3;j<=3;j++){const X=floor(q.x+i)+.5,Z=floor(q.z+j)+.5,dx=X-q.x,dz=Z-q.z,u=dx*cos(q.ry)-dz*sin(q.ry),v=dx*sin(q.ry)+dz*cos(q.ry),c=W.cell(X,Z);if(Math.abs(u)<1.75&&v>-1.75&&v<1.75&&!W.block[c]&&c!==mine){W.block[c]=1;tents.add(c);o.cells.push(c)}}return o}
function drop(o){if(!o)return;for(const c of o.cells)if(tents.delete(c))W.block[c]=0;o.cells=[];if(o.g){W.scene.remove(o.g.g);o.g=null}}
function draw(m){const o=m.T&&m.T.tent;if(!o)return;const on=near(o,105);if(on&&!o.g){o.g=TradeTent.build(m.t);o.g.g.position.set(o.x,W.ground(o.x,o.z),o.z);o.g.g.rotation.y=o.ry;W.scene.add(o.g.g)}if(!o.g)return;o.g.g.visible=on&&o.up>.02;if(on){const u=W.smooth(0,1,o.up);o.g.g.scale.set(.55+.45*u,max(.05,u),.55+.45*u);o.g.stock(o.up<1||m.T.st==='strike'?[]:m.T.cargo.map(c=>[c.k,c.q/c.from]).filter((c,i,l)=>l.findIndex(q=>q[0]===c[0])===i))}}

// ---- the animals. Each treads where the person leading it trod
const show=(b,v)=>{if(b.m)b.m.root.visible=v};
function animal(m,i){const p=post(m.t,i);return{x:p.x,z:p.z,face:i*1.7+m.t,trail:[],full:0,led:0,i,t0:R()*20}}
function model(m){const b=m.b;if(b.m||!near(b,90))return;const A=ANIMAL[m.t],c=COAT[m.t][b.i%3];b.m=m.t===3?Models.camel({c,camel:1,saddle:0x7a3a30,s:.97}):Models.horse({...A,c,harness:0,saddle:0x5a4a3a});b.pack=TradeTent.pack(m.t,m.t===3);b.pack.visible=!!b.full;(b.m.b||b.m.root).add(b.pack);W.scene.add(b.m.root)}
const load=(b,v)=>{b.full=v;if(b.pack)b.pack.visible=!!v};
function follow(m,f,dt,still){const b=m.b,l=b.trail;if(!l.length||Math.hypot(l[0][0]-f.x,l[0][1]-f.z)>.25){l.unshift([f.x,f.z]);if(l.length>14)l.pop()}const to=l[min(l.length-1,10)],d=Math.hypot(to[0]-b.x,to[1]-b.z);
 if(d>12){b.x=to[0];b.z=to[1]}else if(d>.05&&!still&&l.length>9){const v=min(d,max(PACE,d*2)*dt);b.face=Math.atan2(to[0]-b.x,to[1]-b.z);b.x+=sin(b.face)*v;b.z+=cos(b.face)*v}
 model(m);if(!b.m)return;const see=near(b,80);show(b,see);if(see)h.beast(b.m,b.x,b.z,b.face,dt,0,{turn:3,wag:.1})}
function graze(m,dt){const b=m.b;if(b.led)return;model(m);if(!b.m)return;const see=near(b,80);show(b,see);if(!see)return;b.t0+=dt;const q=hour(),n=q<5.5||q>20.5;h.beast(b.m,b.x,b.z,b.face,dt,0,{turn:2,lie:n?1:0,down:!n&&sin(b.t0*.3+b.i)>.2?1:0,wag:max(0,sin(b.t0*.8))**8*sin(b.t0*15)*.4})}

// ---- getting about. Far from the player somebody on the road is only a point that moves along it; close by they walk round what is in the way
function set(f,T,l){T.way=l.map(q=>({...q}));T.path=f.path=[];T.k=T.n=0;T.at=null}
function onward(f,T,dt,v=PACE){if(!near(f,95)||skip!==null){T.path=f.path=[];let s=v*dt;while(T.way.length&&s>0){const q=T.way[0],d=far(f,q);if(d<=s){f.x=q.x;f.z=q.z;s-=d;T.way.shift()}else{f.face=Math.atan2(q.x-f.x,q.z-f.z);f.x+=(q.x-f.x)/d*s;f.z+=(q.z-f.z)/d*s;s=0}}return T.way.length>0}
 if(!W.free(f.x,f.z)&&T.way.length&&!T.path.length&&!near(f,40)){const q=T.way.shift();f.x=q.x;f.z=q.z}
 if(f.path!==T.path||!T.path.length){while(T.way.length>1&&(!W.free(T.way[0].x,T.way[0].z)||far(f,T.way[0])<1))T.way.shift();if(!T.way.length)return false;const q=T.way.shift();T.path=f.path=h.clear(f.x,f.z,q.x,q.z)?[{x:q.x,z:q.z}]:h.find(q.x,q.z,T.way.length?1.2:q.r||.4,f.x,f.z);if(!T.path.length&&far(f,q)>2.5&&(T.lost=(T.lost||0)+1)<4)T.way.unshift(q)}
 h.life().walk(f,dt,v);if((T.k+=dt)>3){T.k=0;if(T.at&&far(f,T.at)<.6&&T.path.length){const q=T.path[T.path.length-1];T.n++;if(T.n>4&&!near(f,14)){f.x=q.x;f.z=q.z;T.path=f.path=[]}else T.path=f.path=h.find(q.x,q.z,.6,f.x,f.z)}else T.n=0;T.at={x:f.x,z:f.z}}
 return T.way.length>0||T.path.length>0}
const length=(a,l)=>{let d=0;for(const q of l){d+=far(a,q);a=q}return d},gate=t=>({x:h.towns.TOWN[t].gate[0],z:h.towns.TOWN[t].gate[1],r:1.5});
const road=(a,b)=>h.route({x:a.x,z:a.z},{x:b.x,z:b.z,r:b.r||.8}),journey=(a,b)=>length(gate(a),road(gate(a),gate(b)))/PACE/HOUR;
const dist=[];const hours=(a,b)=>dist[a*4+b]??=journey(a,b);
function look(f,dt,act,o){f.t+=dt;if(skip!==null)return;const see=near(f,80);f.m.root.visible=see;if(see&&f.m.soon()){h.pose(f.m,f.x,f.z,f.face,dt,{t:f.t,act,...o})}}

// ---- who sells what the town makes, and where its purse is kept
const SELLER=[{food:'maren',timber:'corin',stone:'brannoc',iron:'brannoc',cloth:'ysolde'},{food:'greta',timber:'hamish',stone:'garrick',iron:'garrick',cloth:'sunniva'},{},{food:'zahra',timber:'idris',stone:'hakim',iron:'idris',cloth:'karima'}],INN=['maren','greta','','zahra'];
const beside=(p,r=1.5)=>{for(let k=0;k<3;k++)for(let a=0;a<6.3;a+=.7){const x=p.x+sin(a)*(r+k*.6),z=p.z+cos(a)*(r+k*.6);if(W.free(x,z))return{x,z,r:.4,to:p}}return{x:p.x,z:p.z,r:1.6,to:p}};
function counter(t,k){const p=econ().trips.at(SELLER[t][k])||econ().trips.at(INN[t]);return p?beside(p):gate(t)}
function purse(t){if(t===OWN){const e=h.estate();return e.purseAt?e.purseAt():{x:e.DOOR.x,z:e.DOOR.z,name:'the till'}}const s=typeof seats!=='undefined'&&seats.at?seats.at(t):null,p=s&&s.up&&s.spot;if(p&&W.free(p.x,p.z))return{x:p.x,z:p.z,name:s.name};const q=econ().trips.at(INN[t]);return q?{...beside(q),name:'the inn'}:{...gate(t),name:'the town'}}
const credit=(t,n)=>{if(!(n>0))return;if(has('credit'))econ().credit(t,n);else if(t===OWN){const e=h.estate();if(e.earn)e.earn(n,'trade');else e.E.purse=min(TILL,e.E.purse+n)}else{const s=shelf(t);s.p=min(700,s.p+n)}},debit=(t,n)=>{if(has('debit'))return econ().debit(t,n);const o=t===OWN?h.estate().E:shelf(t),k=t===OWN?'purse':'p',q=min(n,floor(o[k]));o[k]-=q;return q},pay=(t,n)=>{given[t]+=n;credit(t,n)};

// ---- setting out
const idle=f=>!f.guest&&!f.bed&&!f.away&&!f.pack&&!f.errand&&!f.busy&&!f.toil&&!f.trip&&!f.hidden&&!(f.down>0)&&!(f.fall>0)&&!(f.flee>0)&&h.talking()!==f;
// where to: the town that lacks most of what there is to sell, and not the one where everybody else is already
function choose(m,l){let best=-1,bs=0;for(let t=0;t<4;t++){if(t===m.t||!on(t)||danger(t)||h.foe(m.t,t)||hour()+hours(m.t,t)>19.5)continue;const there=mates.filter(o=>o!==m&&o.T&&o.T.to===t).length,s=(2+l.reduce((n,c)=>n+min(c.q,lack(t,c.k))*c.v,0))*(.5+R())/(1+there*1.2)*(t===m.was?.6:1)*(h.pact(m.t,t)?3:1);if(s>bs){bs=s;best=t}}return best}
function begin(m,f){const l=spare(m.t).sort((a,b)=>b.q*b.v-a.q*a.v).slice(0,4);let n=LOAD;for(const c of l){c.q=min(c.q,n);n-=c.q}const c=l.filter(c=>c.q>0);if(sum(c)<LEAST){m.next=now+HOUR*2;m.why='spare';return false}
 const to=choose(m,c);if(to<0){m.next=now+HOUR*2;m.why='road';return false}m.why='';m.was=to;starts.push(hour());
 if(m.w<20)m.w+=debit(m.t,30-m.w);const T=m.T={st:'fetch',to,cargo:[],plan:c,got:0,owe:0,t:0,way:[]};take(m,f);const stops=[];for(const q of c){const p=m.t===OWN?wareSpot(q):counter(m.t,q.k);if(!stops.some(s=>far(s,p)<2))stops.push({...p,for:[q]});else stops.find(s=>far(s,p)<2).for.push(q)}T.stops=stops.slice(0,3);for(const s of stops.slice(3))T.stops[2].for.push(...s.for);set(f,T,[T.stops[0]]);return true}
function wareSpot(c){const e=h.estate(),m=c.shop?e.built(c.shop)[0]:e.built('market')[0];if(!m)return{x:e.DOOR.x,z:e.DOOR.z,r:.6};const[x,z]=c.shop?[e.craft.SHOP[c.shop].counter[0],e.craft.SHOP[c.shop].counter[1]+.9]:[0,1.5],p=world(m,x,z);return W.free(p.x,p.z)?{...p,r:.4,to:m}:{...beside(p,.6),to:m}}
// taking the goods off the shelf, for half of what they are worth. What the trader cannot pay yet is owed, and paid on coming home. Whatever has gone in the meantime stays gone
function collect(m,c){if(has('loadup')){const g=econ().loadup(m.t,c.k,c.q,c.e);if(!g||!(g.q>0))return;const all=round(g.cost),n=min(floor(m.w),all);m.w-=n;credit(m.t,n);m.T.owe+=all-n;m.T.cargo.push({k:c.k,q:g.q,from:g.q,v:c.v,p:all/g.q,...(c.n?{n:c.n}:{}),e:c.e});return}
 if(m.t===OWN){const e=h.estate(),E=e.E;if(c.shop){const w=e.craft.of(c.shop);c.q=min(c.q,max(0,floor(w.goods)-1));w.goods-=c.q;e.craft.show()}else{const s=homeStock(),q=max(0,min(c.q,s.have-s.keep)),v=min(floor(E.stock.veg),c.veg,q),b=min(floor(E.stock.bread),q-v);E.stock.veg-=v;E.stock.bread-=b;c.q=v+b;e.show&&e.show()}}else{const s=shelf(m.t);c.q=max(0,min(c.q,floor(s.s[c.k]-(c.k==='food'?47:42))));s.s[c.k]-=c.q}
 if(c.q<1)return;const all=round(c.q*c.v*HALF),n=min(floor(m.w),all);m.w-=n;credit(m.t,n);m.T.owe+=all-n;m.T.cargo.push({k:c.k,q:c.q,from:c.q,v:c.v,p:all/c.q,...(c.n?{n:c.n}:{})})}
function take(m,f){f.peddle=m;f.busy=1;f.errand='trade';f.hidden=false;f.sat=false;f.wait=999;W.held(f.m.hand)}
function release(m,f){m.T=null;if(!f)return;f.peddle=null;f.busy=0;f.errand=null;f.path=[];f.wait=5;f.at=undefined;const j=f.jobs[f.ji||0]||f.jobs[0];if(j){W.held(f.m.hand,j[4]||f.held||undefined);if(skip===null)f.path=h.find(j[0],j[1],.05,f.x,f.z);else{f.x=j[0];f.z=j[1]}}}

// ---- the trip, one stage after another. True: somebody is on the road, and nothing else has a say
const HAIL=[['Good day! Bound for %.','On my way to %, if the animal agrees.','Well met. % by nightfall.'],['Going home to %, and lighter than I came.','% and my own bed tonight.','Good day! Sold some, kept some. Home to %.']];
function trade(f,dt,talk){const m=f.peddle;if(!m)return false;const T=m.T;if(!T){f.peddle=null;return false}T.t+=dt;const p=h.hero(),b=m.b,road_=T.st==='out'||T.st==='back';
 if(talk){f.face=Math.atan2(p.x-f.x,p.z-f.z);look(f,dt,'chat',{look:p});if(b.led)follow(m,f,dt,1);return true}
 if(T.held){f.path=[];f.face=Math.atan2(T.held.b[0].x-f.x,T.held.b[0].z-f.z);look(f,dt,'stand');if(b.led)follow(m,f,dt,1);return true}
 const go=v=>{const w=onward(f,T,dt,v);look(f,dt,'',{look:road_&&near(f,4.5)?p:null});if(b.led)follow(m,f,dt);return w};
 const still=act=>{look(f,dt,act,{look:near(f,4)?p:null});if(b.led)follow(m,f,dt,1)};
 if(T.st==='fetch'){const s=T.stops[0];if(!T.there){if(go())return true;T.there=1;T.t=0;if(s.to)f.face=Math.atan2(s.to.x-f.x,s.to.z-f.z);return true}still(T.t<2.2?'chat':'pick');if(T.t<6)return true;for(const c of s.for)collect(m,c);T.there=0;T.stops.shift();if(T.stops.length){set(f,T,[T.stops[0]]);return true}if(!sum(T.cargo)){m.next=now+HOUR*3;release(m,f);return true}T.st='load';W.held(f.m.hand,'basket');set(f,T,[{x:b.x+sin(b.face+1.5)*1.2,z:b.z+cos(b.face+1.5)*1.2,r:.8}]);return true}
 if(T.st==='load'){if(!T.there){if(go())return true;T.there=1;T.t=0;f.face=Math.atan2(b.x-f.x,b.z-f.z)}still('pick');if(T.t<7)return true;W.held(f.m.hand);load(b,1);b.led=1;b.trail=[[f.x,f.z],[b.x,b.z]];T.there=0;T.st='out';T.hi=0;set(f,T,road(f,edge(T.to)));if(near(f,40))h.log(`${first(f)} sets out for ${NAME(T.to)} with ${list(T.cargo.map(c=>say(c,m.t)))} to sell.`,'b');return true}
 if(road_){const t=T.st==='out'?T.to:m.t;
  // fighting where they are going: they keep well out of it, off the end of the road, until it is over. A sandstorm stops anybody
  if(danger(t)&&far(f,h.towns.TOWN[t])<96&&far(f,h.towns.TOWN[t])>62||f.x>176&&Desert.storm.now>.5){T.wait=1;still('stand');return true}T.wait=0;
  if(!T.hi&&near(f,6.5)&&h.near()&&!h.talking()){T.hi=1;h.say2(f,any(HAIL[T.st==='out'?0:1]).replace('%',NAME(t)))}
  if(go())return true;
  if(T.st==='back'){T.st='pay';const q=T.at2=purse(m.t);set(f,T,[{x:q.x,z:q.z,r:q.r||.5}]);return true}
  if(!T.let&&h.leave&&h.leave.needs(m.t,T.to)){T.st='ask';T.t=0;T.there=0;set(f,T,[h.leave.spot(T.to)]);return true}
  T.spot=place(T.to);if(!T.spot){T.st='back';T.hi=0;set(f,T,road(f,edge(m.t)));return true}T.st='come';set(f,T,[{...world(T.spot,...FRONT),r:.5}]);return true}
 if(T.st==='ask'){if(!T.there){if(go())return true;T.there=1;T.t=0;h.leave.ask(m,f,T.to)}still(T.t%9<6?'stand':'chat');const a=h.leave.answer(m,dt);if(a===undefined)return true;T.there=0;T.hi=0;if(a){T.let=1;T.st='out';T.hi=1;set(f,T,[edge(T.to)])}else{T.st='back';set(f,T,road(f,edge(m.t)))}return true}
 if(T.st==='come'){if(go())return true;const q=T.spot;if(!fair(T.to,q.x,q.z,q.ry)){T.spot=place(T.to);if(T.spot)set(f,T,[{...world(T.spot,...FRONT),r:.5}]);else{T.st='back';set(f,T,road(f,edge(m.t)))}return true}
  T.st='pitch';T.t=0;pitch(m,q);const w=world(q,...BEAST);b.led=0;if(skip!==null||!near(f,80))Object.assign(b,{x:w.x,z:w.z});T.tie=w;b.face=q.ry+.5;f.face=q.ry+PI;load(b,0);W.held(f.m.hand,'hammer');return true}
 if(T.st==='pitch'){tie(b,T.tie,dt);T.tent.up=min(1,T.t/11);still('hammer');if(T.t<12)return true;W.held(f.m.hand);T.st='sell';T.t=0;T.gap=5;const w=world(T.tent,...STAND);f.x=w.x;f.z=w.z;f.face=T.tent.ry;T.go=now+until(rest(2));if(T.go-now<HOUR*4)T.go+=DAY;
  if(near(f,60)&&h.near())h.log(`${first(f)}, from ${NAME(m.t)}, has put up a tent in ${NAME(T.to)} and is selling ${list(T.cargo.map(c=>say(c,m.t)))}.`,'g');return true}
 if(T.st==='sell'){tie(b,T.tie,dt);const o=T.tent,w=world(o,...STAND),q=hour(),bed=q>=21.2||q<6;if(far(f,w)>.3&&!T.abed){// driven off for a while, and now back
   if(skip!==null||!near(f,80)||far(f,w)<2.6){f.x=w.x;f.z=w.z}else{if(!T.way.length&&!f.path.length)set(f,T,[{...world(o,...FRONT),r:.7}]);if(go())return true;f.x=w.x;f.z=w.z}}
  // somebody has started to build here: find another place
  if(!T.buyer&&h.taken(o.x,o.z,2)){T.move=1;T.abed=0;T.st='strike';T.t=0;W.held(f.m.hand);return true}
  if(bed){const l=world(o,.93,-1.02);if(!T.abed){T.abed=1;W.held(f.m.hand)}f.x=l.x;f.z=l.z;f.face=o.ry-PI/2;f.t+=dt;const see=skip===null&&near(f,80);f.m.root.visible=see;if(see&&f.m.soon())h.pose(f.m,f.x,f.z,f.face,dt,{act:'abed',abed:h.lying(.17),t:f.t,near:true,turn:60,y:W.ground(o.x,o.z)});return true}
  if(T.abed){T.abed=0;f.x=w.x;f.z=w.z}
  // time to go home, or nothing left on the table
  if(!T.buyer&&(now>=T.go||!sum(T.cargo)&&q<17)&&q<19.5-hours(T.to,m.t)&&q>6.2&&!danger(m.t)){T.st='strike';T.t=0;W.held(f.m.hand);return true}
  f.face=o.ry;const c=T.buyer;f.t+=dt;if(skip===null){const see=near(f,80);f.m.root.visible=see;if(see&&f.m.soon())h.pose(f.m,f.x,f.z,f.face,dt,{t:f.t,act:c&&c.buy&&c.buy.st==='at'?'chat':sin(f.t*.11+b.i*2)>.35?'wipe':'stand',look:near(f,4.5)?p:null})}
  if(!T.buyer&&(T.gap-=dt)<0){T.gap=6+R()*8;if(q>7&&q<18.6&&!danger(T.to))customer(m)}return true}
 if(T.st==='strike'){tie(b,T.tie,dt);T.tent.up=max(0,1-T.t/9);const w=world(T.tent,...FRONT);if(T.t<.3+dt){f.x=w.x;f.z=w.z}f.face=T.tent.ry+PI;still('pick');if(T.t<9.5)return true;drop(T.tent);T.tent=null;load(b,1);b.led=1;b.trail=[[f.x,f.z],[b.x,b.z]];T.spot=null;if(T.move){T.move=0;T.spot=place(T.to);if(T.spot){T.st='come';set(f,T,[{...world(T.spot,...FRONT),r:.5}]);return true}}T.st='back';T.hi=0;set(f,T,road(f,edge(m.t)));if(near(f,40))h.log(`${first(f)} packs up the tent and sets off home to ${NAME(m.t)}.`,'b');return true}
 if(T.st==='pay'){if(!T.there){if(go())return true;T.there=1;T.t=0}still(T.t<3?'chat':'pick');if(T.t<6)return true;settle(m,f);T.there=0;T.st='stable';set(f,T,[{...post(m.t,b.i),r:.6}]);return true}
 if(T.st==='stable'){if(!T.there){if(go())return true;T.there=1;T.t=0}still('pick');if(T.t<5)return true;const q=post(m.t,b.i);b.led=0;b.x=q.x;b.z=q.z;load(b,0);m.next=now+until(rest());release(m,f);return true}
 return true}
const edge=t=>{const g=gate(t);return{...g,r:1.5}};
const tie=(b,w,dt)=>{const d=Math.hypot(w.x-b.x,w.z-b.z);if(d>.1){const v=min(d,1.3*dt);b.x+=(w.x-b.x)/d*v;b.z+=(w.z-b.z)/d*v;if(d>.6)b.face=Math.atan2(w.x-b.x,w.z-b.z)}};
// home again: a quarter for the town, and what was not sold goes back on the shelf
function settle(m,f){const T=m.T,n=round(T.got*SHARE);m.w+=T.got-n;m.last={to:T.to,got:T.got,share:n,day:floor(now/DAY)};pay(m.t,n);for(const c of T.cargo)if(c.q>0){const back=round(c.q*(c.p||0)),d=min(T.owe||0,back);T.owe-=d;m.w+=debit(m.t,back-d);if(has('stow'))econ().stow(m.t,c.k,c.q,c.e);else if(m.t===OWN){const E=h.estate().E;if(c.k==='food'&&!c.n)E.stock.veg=min(h.estate().land.most('veg'),E.stock.veg+c.q)}else{const s=shelf(m.t);s.s[c.k]=min(100,s.s[c.k]+c.q)}}
 if(T.owe>0){const d=min(T.owe,floor(m.w));m.w-=d;T.owe=0;credit(m.t,d)}
 if(m.t===OWN)h.estate().show&&h.estate().show();if(skip===null&&(m.t===OWN||near(f,45)))h.log(n?`${first(f)} is home from ${NAME(T.to)}, and puts ${coins(n)} in ${m.t===OWN?'your town’s purse':`the purse of ${NAME(m.t)}`}: a quarter of ${coins(T.got)}.`:`${first(f)} is home from ${NAME(T.to)}, and sold nothing this time.`,n&&m.t===OWN?'g':'b');T.cargo=[];T.got=0;h.save()}

// ---- customers. Somebody of that town whose household needs one of the things on the table walks over, pays, and carries it home
const need=(t,k)=>t===OWN||has('buy')?lack(t,k):max(shelf(t).need[k]||0,shelf(t).s[k]<32?3:0);
const wanted=m=>m.T.cargo.filter(c=>c.q>0&&need(m.T.to,c.k)>=1).sort((a,b)=>need(m.T.to,b.k)-need(m.T.to,a.k))[0];
const able=(f,t)=>f.kind==='folk'&&(f.town||0)===t&&!f.child&&!f.watch&&!f.ride&&!f.place&&!f.keep&&!f.serve&&!f.magic&&!f.passing&&!f.gone&&!f.crew&&!f.lead&&!f.peddle&&idle(f)&&!h.busy(f);
function customer(m){const c=wanted(m);if(!c)return;const t=m.T.to;if(skip!==null){sell(m,c);return}const l=h.life().folk.filter(f=>able(f,t));if(!l.length)return;const f=l[R()*l.length|0];f.buy={m,c,st:'to',t:0,way:[]};f.errand='buy';f.wait=999;W.held(f.m.hand,'basket');m.T.buyer=f;set(f,f.buy,[{...world(m.T.tent,(R()-.5)*1.2,2.35),r:.35}])}
function sell(m,c,f=null){if(has('buy')){const n=min(c.q,3,max(1,Math.ceil(need(m.T.to,c.k)))),got=econ().buy(f,m.T.to,c.k,n)||0;if(got>0){c.q-=n;m.T.got+=got}return got}const t=m.T.to,n=min(c.q,3,max(1,Math.ceil(need(t,c.k))));let cost=round(n*c.v*rate(t,c.k));if(t!==OWN){const s=shelf(t);if(s.p<cost)return 0;s.p-=cost;const q=min(n,s.need[c.k]||0);s.need[c.k]=(s.need[c.k]||0)-q;s.s[c.k]=min(100,s.s[c.k]+n-q)}else if(c.k==='food')h.estate().E.due=max(0,(h.estate().E.due||0)-n);else want[c.k]=max(0,want[c.k]-n);
 c.q-=n;m.T.got+=cost;return cost}
function leave(f){const b=f.buy;if(b.m.T&&b.m.T.buyer===f)b.m.T.buyer=null;f.buy=null;f.errand=null;W.held(f.m.hand);const j=f.jobs&&(f.jobs[f.ji||0]||f.jobs[0]);if(j){W.held(f.m.hand,j[4]||f.held||undefined);f.path=h.find(j[0],j[1],.05,f.x,f.z)}f.wait=5}
const BUY=['Is that fresh?','I will take that one. No, that one.','You came all this way? Then I had better buy something.','That will do nicely.','What is the news from your side?'];
function shop(f,dt,talk){const b=f.buy;if(!b)return false;const T=b.m.T;if(talk){look(f,dt,'chat',{look:h.hero()});return true}b.t+=dt;
 if(b.st!=='home'&&(!T||T.buyer!==f||T.st!=='sell'||T.abed||danger(f.town||0))||b.t>240){leave(f);return true}
 if(b.st==='at'){const m=folk(b.m.id);f.face=Math.atan2(m.x-f.x,m.z-f.z);look(f,dt,b.t<3.4?'chat':'pick');if(b.t<5.5)return true;const n=b.c.q>0&&sell(b.m,b.c,f);if(n&&near(f,9)&&h.near())h.log(`${first(f)} pays ${first(m)} ${coins(n)}.`);T.buyer=null;const q=h.nights.homeOf(f.id),d=q&&q.step;if(!n||!d){leave(f);return true}b.st='home';b.t=0;set(f,b,[{x:d.x,z:d.z,r:.5}]);return true}
 const w=onward(f,b,dt,1.35);look(f,dt,'');if(w)return true;if(b.st==='home'){leave(f);return true}b.st='at';b.t=0;if(near(f,16)&&h.near()&&!h.talking()&&R()<.4)h.say2(f,any(BUY));return true}

// ---- bandits. Whoever walks past a camp while you are close enough to see it may be stopped, and robbed of what they have taken. Put a stop
// to it and they keep their coins; beat the one who has the money afterwards, and you can bring it back
let loot=[];function holdup(dt){const g=h.raids().gang,r=h.raids().raid,C=r&&r.lair;
 for(const m of mates){const T=m.T,f=T&&folk(m.id);if(!f)continue;const o=T.held;if(o){f.flee=0;o.t+=dt;const l=o.b.filter(b=>!b.dead&&!b.gone&&g.includes(b));if(!l.length||l.some(b=>b.mode!=='camp')||r!==o.r){end(m,f);if(!o.done&&r===o.r&&o.b.some(b=>b.dead||b.mode!=='camp')){T.safe=1;T.owes=1;h.log(`${first(f)} is safe, and still has the money. They would like a word with you.`,'g')}continue}
   l.forEach((b,i)=>{const a=f.face+(i?1:-1)*.55;b.home={x:f.x+sin(a)*1.35,z:f.z+cos(a)*1.35}});if(l.some(b=>far(b,f)<2)){o.c=(o.c||0)+dt;if(o.c>4){const b=l.sort((a,b)=>far(a,f)-far(b,f))[0],n=T.got+floor(m.w*.5);T.got=0;m.w-=floor(m.w*.5);b.stole=(b.stole||0)+n;if(n>0)loot.push({b,n,id:m.id});o.done=1;h.log(n>0?`The bandits have taken ${coins(n)} from ${first(f)}. Beat the one who has it, and you can give it back.`:`${first(f)} had nothing worth taking. The bandits let them go.`,'r');end(m,f)}}else if(o.t>40)end(m,f);continue}
  if(!C||T.robbed||!(T.st==='out'||T.st==='back')||h.raids().hunt.on||far(f,C)>34||!near(f,60)||T.st==='out'&&m.w<8)continue;const l=g.filter(b=>!b.dead&&!b.gone&&b.mode==='camp'&&!b.boss).slice(0,2);if(!l.length)continue;T.robbed=1;if(R()>.7)continue;
  T.held={b:l,was:l.map(b=>b.home),t:0,r};h.say2(l[0],any(['You! Stand still!','That is far enough, pedlar.','Let us see that purse.']));h.log(`Bandits are robbing ${first(f)} on the road!`,'r')}
 loot=loot.filter(o=>{if(o.b.dead){o.b.stole=0;if(!near(o.b,9))return true;const m=mates.find(m=>m.id===o.id);h.give('coins',o.n);if(m)m.owed=(m.owed||0)+o.n;h.log(`You find ${coins(o.n)} on the bandit. They belong to ${m&&folk(o.id)?first(folk(o.id)):'a trader'}.`,'g');return false}if(!o.b.gone&&g.includes(o.b))return true;if(has('lose'))econ().lose(o.n);return false})}
function end(m,f){const o=m.T.held;o.b.forEach((b,i)=>{b.home=o.was[i]});m.T.held=null}

// ---- what can be said to them, on top of everything else
const holder=id=>mates.find(m=>m.id===id);
function stall(m){const T=m.T,f=folk(m.id),l=[];for(const c of T.cargo){if(c.q<1)continue;for(const[k,p]of c.n?[]:WARES[m.t][c.k]||[]){if(!ITEMS[k])continue;const cost=round(p*(T.to===OWN?1:rate(T.to,c.k))),use=min(c.q,max(1,round(p/c.v/1.5))),n=h.count('coins');l.push({icon:k,name:h.name(k),info:`${floor(c.q/max(1,use))||1} left. ${ITEMS[k].d.replace(' Select to eat.','')}`,cost:`<em class="${n>=cost?'ok':'no'}">${coins(cost)}</em>`,off:n<cost,label:'Buy',go:()=>{if(m.T!==T||T.st!=='sell'||c.q<1||h.count('coins')<cost)return h.close();if(!h.give(k,1)){h.close();return h.log('Your pack is full to bursting.')}h.take('coins',cost);c.q=max(0,c.q-use);T.got+=cost;h.save();stall(m)}})}}
 h.panel(`${first(f)}’s tent`,`Goods from ${NAME(m.t)}. A quarter of what you pay goes to the purse of ${NAME(m.t)}.`,[...(l.length?l:[{icon:'key',name:'Nothing left to sell you',info:'The rest is for the households here.',cost:'',off:true,label:'Sold'}]),{icon:'key',name:'That is all',info:'',cost:'',label:'Close',go:()=>h.close()}])}
const eta=m=>{const f=folk(m.id),d=length(f,m.T.way);return max(1,round(d/PACE/HOUR))};
function where(m){const T=m.T;if(!T)return m.why==='spare'?`at home. ${m.t===OWN?'There is nothing to spare: what there is stays here for the people of the town':'The town has nothing to spare'}`:'at home';const g=T.cargo.length?` with ${list(T.cargo.filter(c=>c.q>0).map(c=>say(c,m.t)))||'an empty pack'}`:'';
 if(T.wait)return`waiting on the road for trouble to pass, near ${NAME(T.st==='out'?T.to:m.t)}`;return{fetch:`loading up for ${NAME(T.to)}`,load:`loading up for ${NAME(T.to)}`,out:`on the road to ${NAME(T.to)}${g}`,ask:`asking for leave to sell in ${NAME(T.to)}`,come:`looking for a place in ${NAME(T.to)}`,pitch:`putting up the tent in ${NAME(T.to)}`,sell:`selling in ${NAME(T.to)}, ${coins(T.got)} so far`,strike:`packing up in ${NAME(T.to)}`,back:`on the way home from ${NAME(T.to)} with ${coins(T.got)}`,pay:'taking the share to the purse',stable:'home, seeing to the animal'}[T.st]}
const lately=m=>m.last?`Last time I took ${coins(m.last.got)} in ${NAME(m.last.to)}, and ${coins(m.last.share)} of it went in the purse.`:'I have not finished a trip yet.';
function offers(id){const m=holder(id),f=folk(id),o=[];if(!f)return o;if(m){const T=m.T;if(T&&T.st==='ask'&&h.leave)o.push(...h.leave.offers(m));
  if(m.owed>0)o.push([`I have your ${coins(m.owed)}. The bandits will not need them.`,()=>{const n=m.owed;if(h.count('coins')<n)return h.say(`I would be glad of them, but you do not seem to have ${coins(n)} on you.`,[END]);h.take('coins',n);const r=max(1,round(n*.15));h.give('coins',r);m.owed=0;if(T)T.got+=n-r;else m.w+=n-r;h.deed(m.t,4);h.save();h.say(`All of it? I had said goodbye to that money. Here, ${coins(r)} for your trouble. ${NAME(m.t)} will hear about this.`,[END])}]);
  if(T&&T.owes)o.push(['Are you hurt?',()=>{T.owes=0;const r=6+round(T.got*.1);if(T.got>=r)T.got-=r;h.give('coins',r);h.deed(m.t,4);h.save();h.say(`Only my pride. They were two breaths from my purse. Take ${coins(r)}, and my thanks.`,[END])}]);
  if(T&&T.st==='sell')o.push(['Show me what you have.',()=>stall(m)]);
  o.push([T&&(T.st==='out'||T.st==='back')?'Where are you headed?':'How is trade?',()=>h.say(!T?`${m.why==='spare'?m.t===OWN?'I would go today, but there is no more here than we need ourselves. Our own people eat first.':'We need what we have just now. Nobody sends bread away from a hungry street.':'I am off again soon.'} ${lately(m)}`:T.st==='out'?`To ${NAME(T.to)}, with ${list(T.cargo.map(c=>say(c,m.t)))}. ${eta(m)<2?'I can nearly smell it from here.':`Another ${eta(m)} hours or so, at the animal’s pace.`}`:T.st==='back'?`Home to ${NAME(m.t)}. I took ${coins(T.got)}, and a quarter of it goes in the town’s purse.`:T.st==='sell'?`${coins(T.got)} so far. A quarter of it goes home to ${NAME(m.t)}, and the rest buys the next load. ${T.go-now>HOUR*6?'I sleep here tonight, in the tent, and go home tomorrow.':'I pack up before long.'}`:`I am off to ${NAME(T.to)} as soon as I am loaded.`,[END])]);
  if(m.t===OWN)o.push(['Leave the road for now, and stay at home.',()=>{if(T&&T.st!=='fetch'){m.quit=1;h.say('As you like. I will finish this trip, bring the money home, and hang up my boots.',[END])}else{quit(m);h.say('My feet thank you. Ask me again when you want somebody out there.',[END])}h.save()}]);return o}
 if(can(f)&&mates.filter(m=>m.t===OWN).length<MOST)o.push(['Would you take our goods to the other towns and sell them?',()=>{const s=homeStock();hire(f);h.say(`A tent, a donkey and the open road? Yes. I will only take what ${NAME(OWN)} can spare: enough food for a day and a half stays here, whatever happens. A quarter of what I take goes in your purse. ${s.have-s.keep<LEAST&&!spare(OWN).length?'There is nothing to spare just yet, so I will wait until there is.':'I will load up as soon as it is light enough to walk.'}`,[END])}]);return o}
const can=f=>{const e=h.estate();if(!e.open()||f.town!==OWN||f.kind!=='folk'||f.passing||f.pit||f.haul||f.pack||f.away||f.child||!e.built('market').length)return false;const w=e.E.who.find(w=>w[0]===f.id);return!!w&&(!w[1]||h.hands().loose(f))};
function hire(f){if(holder(f.id))return;h.hands().told(f,'');const used=mates.filter(m=>m.t===OWN).map(m=>m.b.i),i=[0,1,2].find(i=>!used.includes(i)),m={id:f.id,t:OWN,w:debit(OWN,30),next:now+HOUR*.5,T:null};mates.push(m);m.b=animal(m,i);h.log(`${first(f)} is a trader now, and will carry what ${NAME(OWN)} can spare to the other towns.`,'g');h.save()}
function quit(m){const f=folk(m.id);if(m.T){drop(m.T.tent);if(m.T.buyer)leave(m.T.buyer);release(m,f)}if(m.b.m)W.scene.remove(m.b.m.root);mates=mates.filter(o=>o!==m)}
function page(){const line=m=>{const f=folk(m.id);return f?`<p><b>${first(f)}</b>${m.t===OWN?'':` of ${NAME(m.t)}`}: ${where(m)}.</p>`:''},own=mates.filter(m=>m.t===OWN);return`<div class="town"><h3>Traders</h3>${on(OWN)?own.length?`${own.map(line).join('')}<p>They have put ${coins(given[OWN])} in your purse so far. ${homeStock().keep} vegetables and loaves always stay at home for your own people.</p>`:`<p>Nobody carries your goods to the other towns yet. ${h.estate().built('market').length?'Ask somebody in your town who has no other work.':'You need a market first.'}</p>`:''}${mates.filter(m=>m.t!==OWN).map(line).join('')}</div>`}

// ---- every frame
let tick=0,dressed=false;function update(dt){now+=dt;if(!dressed){dressed=true;for(const p of PEOPLE)h.later(ms=>folk(p.id).m.base(ms))}holdup(dt);for(const m of mates){graze(m,dt);draw(m)}if((tick+=dt)<1)return;const s=tick;tick=0;slow(s)}
function slow(s){if(on(OWN)){const e=h.estate(),n=e.live().length,C=e.built;for(const[k,v,w]of[['timber',.35,'carpentry'],['cloth',.3,'weaver'],['iron',.25,'smithy']])if(!C(w).length)want[k]=min(6,want[k]+n*v*s/DAY)}
 for(let t=0;t<4;t++)if(on(t)&&pitches[t].length<5&&skip===null&&scan[t]!==0)seek(t,3);
 for(const m of[...mates]){const f=folk(m.id);if(!f||m.t===OWN&&(f.town!==OWN||!m.T&&!can(f)&&!f.guest&&!f.bed)||m.quit&&!m.T){quit(m);continue}if(m.T||now<m.next)continue;const q=hour();if(q<6.2||q>14||danger(m.t)){if(q>14)m.next=now+until(rest());continue}if(idle(f)&&(skip!==null||!h.busy(f)))begin(m,f)}}
// called for each person in turn by life.js
const visit=(f,dt,talk)=>f.peddle?trade(f,dt,talk):f.buy?shop(f,dt,talk):false;
// the hours you sleep through: they walk, sell and pay as they would have, a few seconds at a time, with nobody drawn
function pass(sec){const end=h.hour(),e=econ();for(const f of h.life().folk)if(f.buy)leave(f);for(let s=0,D;s<sec;s+=D){D=min(4,sec-s);skip=((end-(sec-s)/HOUR)%24+24)%24;now+=D;for(const m of mates){const f=folk(m.id);if(f&&f.peddle){if(m.T&&m.T.st==='sell'&&skip>7&&skip<18.6)for(const c of m.T.cargo){const t=m.T.to;if(t!==OWN&&shelf(t).need[c.k]!==undefined)shelf(t).need[c.k]=min(20,shelf(t).need[c.k]+D/DAY*e.LAND[t].use[c.k]*.3)}trade(f,D,false)}}slow(D)}skip=null}
// everybody where they ought to be, after a sleep or after loading
function tidy(){for(const m of mates){const f=folk(m.id);if(!f||!f.peddle)continue;f.hidden=false;f.busy=1;W.scene.add(f.m.root);const T=m.T;if(m.b.led&&T.way){m.b.trail=[];m.b.x=f.x;m.b.z=f.z}T.path=f.path=[]}}

// ---- saving: where each of them is, and with what
const r1=v=>round(v*10)/10,r2=v=>round(v*100)/100,save=()=>({g:given.map(round),m:mates.map(m=>{const f=folk(m.id),T=m.T,b=m.b;return[m.id,m.t,b.i,r2(m.w),round(m.next-now),m.last?[m.last.to,m.last.got,m.last.share]:0,m.owed||0,T?[T.st==='ask'?'out':T.st,T.to,r1(f.x),r1(f.z),r2(T.got),T.cargo.map(c=>[c.k,r1(c.q),c.from,c.v,c.n||0,r1(c.p||0)]),T.tent?[r1(T.tent.x),r1(T.tent.z),round(T.tent.ry*100)/100]:0,T.go?round(T.go-now):0,T.owe||0]:0,m.quit?1:0]})});
function clear(){for(const f of h.life().folk){if(f.buy){f.buy=null;f.errand=null}if(f.peddle){f.peddle=null;f.busy=0;f.errand=null}}for(const m of mates){if(m.T)drop(m.T.tent);if(m.b.m)W.scene.remove(m.b.m.root)}mates=[];loot=[];now=0;tick=0;want={timber:0,cloth:0,iron:0};given=[0,0,0,0];pitches.forEach((l,t)=>{pitches[t]=[];scan[t]=undefined});for(const k in posts)delete posts[k]}
const goHome=(m,f)=>{const T=m.T;take(m,f);T.st='back';load(m.b,1);m.b.led=1;m.b.x=f.x;m.b.z=f.z;set(f,T,road(f,edge(m.t)))};
const goOut=(m,f)=>{const T=m.T;take(m,f);T.st='out';load(m.b,1);m.b.led=1;m.b.x=f.x;m.b.z=f.z;set(f,T,road(f,edge(T.to)))};
function open(m,f,q,go){const T=m.T;take(m,f);pitch(m,q).up=1;T.st='sell';T.gap=5;T.go=now+go;const w=world(q,...STAND),b=T.tie=world(q,...BEAST);f.x=w.x;f.z=w.z;f.face=q.ry;Object.assign(m.b,{x:b.x,z:b.z,face:q.ry+.5,led:0});load(m.b,0)}
const num=(v,a,b,d)=>Number.isFinite(+v)&&v!==null?W.clamp(+v,a,b):d;
function restore(d){clear();const l=d&&Array.isArray(d.m)?d.m.filter(a=>Array.isArray(a)&&typeof a[0]==='string'):null;if(d&&Array.isArray(d.g))given=given.map((_,i)=>num(d.g[i],0,1e7,0));
 for(const p of PEOPLE)mates.push({id:p.id,t:p.town,w:l&&l.some(a=>a[0]===p.id)?0:debit(p.town,40),next:0,T:null});if(l)for(const a of l)if(a[1]===OWN){const f=folk(a[0]);if(f&&f.town===OWN&&mates.filter(m=>m.t===OWN).length<MOST&&on(OWN))mates.push({id:a[0],t:OWN,w:30,next:0,T:null})}
 const n=[0,0,0,0];for(const m of mates)m.b=animal(m,n[m.t]++);
 for(const m of mates){const f=folk(m.id),a=l&&l.find(a=>a[0]===m.id);if(!f)continue;const j=f.jobs[0];
  if(a){m.w=num(a[3],0,1e6,0);m.next=now+num(a[4],-DAY,DAY*3,0);m.owed=num(a[6],0,1e5,0);m.quit=a[8]?1:0;if(Array.isArray(a[5]))m.last={to:num(a[5][0],0,3,0)|0,got:num(a[5][1],0,1e6,0),share:num(a[5][2],0,1e6,0)};const q=a[7];if(!Array.isArray(q)||!Number.isFinite(q[2])||!Number.isFinite(q[3]))continue;const to=num(q[1],0,3,0)|0;if(!on(to)||to===m.t)continue;
   m.T={st:'',to,cargo:(Array.isArray(q[5])?q[5]:[]).filter(c=>Array.isArray(c)&&WORTH[c[0]]).map(c=>({k:c[0],q:num(c[1],0,20,0),from:num(c[2],1,20,6),v:num(c[3],.5,50,3),p:num(c[5],0,50,0),...(typeof c[4]==='string'?{n:c[4].replace(/[<>&"]/g,'')}:{})})),got:num(q[4],0,1e6,0),owe:num(q[8],0,1e5,0),t:0,way:[]};const s=q[6];f.x=q[2];f.z=q[3];
   if(['sell','pitch'].includes(q[0])&&Array.isArray(s)&&s.every(Number.isFinite))open(m,f,{x:s[0],z:s[1],ry:s[2]},num(q[7],0,DAY*2,HOUR*4));else if(['out','come'].includes(q[0])&&m.T.cargo.length)goOut(m,f);else goHome(m,f);continue}
  // a new game, or one from before there were traders: some are at home, and the rest have been about their business since yesterday
  if(m.t===OWN){m.next=now+HOUR;continue}const i=m.b.i,q=hour(),to=[[1,3,2],[0,3,2],[0,1,2]][m.t===3?2:m.t][i],dest=on(to)?to:[1,0,0,1][m.t],mk=(k,n)=>({k,q:n,from:n,v:WORTH[k]});if(!i){m.next=now+(q<11?until(max(q+.2,6.4+m.t*.5)):until(rest()));continue}
  m.T={st:'',to:dest,cargo:[mk('food',4),mk('cloth',4)],got:min(m.w,14+(R()*14|0)),owe:0,t:0,way:[]};m.w-=m.T.got;f.x=j[0];f.z=j[1];
  if(i===2&&q>8.5&&q<16){const g=gate(dest);f.x=g.x;f.z=g.z;goHome(m,f);let s=length(f,m.T.way)*(.1+R()*.7);while(m.T.way.length>1&&s>0){const c=m.T.way.shift();s-=far(f,c);f.x=c.x;f.z=c.z}m.b.x=f.x;m.b.z=f.z}
  else{const p=place(dest);if(p)open(m,f,p,until(6.5+i*.9+m.t*.55));else m.T=null}}
 // an animal is only drawn when somebody comes near it
 for(const m of mates){const f=folk(m.id);if(f&&m.t!==OWN)f.jobs=jobs(m)}}
// at home: by the animal, and about the town
const purses=()=>mates.reduce((n,m)=>n+m.w+(m.T?m.T.got:0),0)+loot.reduce((n,o)=>n+o.n,0);
const jobs=m=>{const b=post(m.t,m.b.i),q=beside(b,1.35),c=h.towns.TOWN[m.t],i=econ().trips.at(INN[m.t]),s=i?beside(i,2.1):q;return[[q.x,q.z,Math.atan2(b.x-q.x,b.z-q.z),'wipe'],[s.x,s.z,Math.atan2((i||c).x-s.x,(i||c).z-s.z),'chat']]};
for(const p of PEOPLE){const c=h.towns.TOWN[p.town],f=h.life().join({...p,later:1,jobs:[[c.gate[0],c.gate[1],0,'stand']]});const q=h.nights.homeOf(INN[p.town]);if(q)h.nights.move(p.id,q)}
if(has('pot'))econ().pot('traders',purses);
return{PEOPLE,SHARE,visit,update,pass,load:restore,settle:tidy,save,offers,page,spare,begin,place,pitches,hire,quit,holder,danger,hours,where,get mates(){return mates},get starts(){return starts},get now(){return now},given:t=>given[t],away:t=>mates.filter(m=>m.t===t&&m.T).length}};
