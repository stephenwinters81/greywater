// Towns that build themselves. Each town has a builder with a crew of three. They walk out to the woods and the quarry, fell real trees, split
// stone, carry it all back a load at a time and put up what the town needs next: a stable, a barracks for the watch, homes for people
// who have none of their own, then homes for new neighbours. How fast it goes depends only on how fast they can fetch.
// Towns(W, h). h: life, npcs, nights, barracks, horses, home, stable (its shapes), house (the hull houses of Thornmere), find, pose, hero, hour,
//   mine: the player's own town (estate.js): next, done, fits, lodgers, KINDS. snd, puff, fell, log, say, count, take, give, trust, panel, close, save, cart, busy
const Towns=(()=>{
// ---- the people this brings. Builders are here from the start; keepers come when there is a stable to keep
const J=(x,z,f,...a)=>[x,z,f,...a];
const HANDS=[
 {id:'rolf',name:'Rolf Hollis, builder',s:1.05,look:{top:0x7a4a2a,sleeve:0xc0a880,leg:0x3a3a40,apron:1,hair:0x5a3a22,beard:0x5a3a22,beardL:.12,jaw:1.25,skin:0xc08a68},jobs:[J(2.6,18.2,2.2,'stand'),J(5.2,24.4,-2.4,'chat')],idle:['Measure twice. Then ask somebody else to measure.','A good wall is mostly patience and a bit of stone.','If it leans, call it character.']},
 {id:'ingrid',name:'Ingrid Sole, builder',town:1,look:{top:0x3f5a5a,sleeve:0xb8a888,leg:0x4a3f34,apron:1,hair:0xc8a060,long:1,iris:0x4a6a8a,skin:0xd0a088},jobs:[J(31.5,432.4,1.2,'stand'),J(35.6,424.8,-2,'chat')],idle:['Every house here is a boat that changed its mind.','Pass me the long nails. The other long nails.','It will hold. I have stood on it.']}];
const KEEPERS=[
 {id:'hobb',name:'Hobb Anstey, stable keeper',s:1.02,look:{top:0x5a4a34,sleeve:0x9a8a6a,leg:0x3a2f28,hat:0x4a3a28,hair:0x8a8078,beard:0x8a8078,beardL:.08,nose:1.25,skin:0xb98468},idle:['She likes you. She likes everybody, but still.','Never stand behind them. Never stand behind anybody.','A horse is a thousand coins and worth two.']},
 {id:'maud',name:'Maud Kellet, stable keeper',town:1,look:{top:0x6a3f44,sleeve:0xa89878,leg:0x3f3830,hair:0x4a2a1a,long:1,iris:0x6a5a3a,skin:0xc8967a},idle:['Hay is dear and horses are hungry. That is the whole trade.','Slow hands, soft voice, and an apple if you have one.','They know what you are thinking. Most of it is food.']}];
const GROOM2={id:'fitch',name:'Fitch Arden, groom',town:1,look:{top:0x7a7a5a,sleeve:0xb0a890,leg:0x3a4048,hair:0x9a5a2a,skin:0xd8a890},idle:['I have been trodden on by every horse in this yard.','That one bites. That one only looks as if it does.','Mind the bucket.']};
// new neighbours. Which of them come, and in what order, is up to the towns
const TOPS=[0x5f7a4a,0x7a4a4a,0x46607a,0x8a7044,0x5a4a6a,0x3f6a68,0x8a5a3a,0x6a6a5a],HAIR=[0x2a1c14,0x5a3a22,0x8a5a2a,0xb0602c,0xc8a060,0x3a2a24,0x8a8078,0x1f1a17],SKIN=[0xd8b098,0xc89a7c,0xa87858,0x8a5e44,0xd0a58c,0xb98a68];
const NEW=[['Alis Penner','f'],['Bertram Slade','m'],['Cora Whitlow','f'],['Dorrin Hask','m'],['Elspeth Marl','f'],['Fenwick Coyle','m'],['Greer Dunmore','f'],['Hollis Brant','m'],['Imke Farrow','f'],['Jarek Stoll','m'],['Kestrel Vane','f'],['Lorne Abbot','m'],['Merle Cotter','f'],['Nils Harrod','m'],['Orla Finnick','f'],['Piet Garrow','m'],['Rosalind Tew','f'],['Stellan Croft','m'],['Thea Morrow','f'],['Ulric Bane','m'],['Vera Lusk','f'],['Willem Yarrow','m'],['Ysa Tolland','f'],['Aldric Penn','m']];
const TRADES=[['weaver','hang'],['cooper','hammer'],['gardener','hoe'],['potter','pick'],['tailor','hang'],['cobbler','hammer'],['beekeeper','pick'],['candlemaker','stand']];
const SAY=['I came for a week. That was before I saw the house.','The roof does not leak. I keep checking.','Everybody waves here. I am getting used to it.','My old street had one tree. This has nothing but.','I can hear the river from my bed.','New door, new key, same old boots.','They built it in days. I watched every nail.','Quiet here at night. I like it quiet.'];
const hash=(n,k)=>{const v=Math.sin(n*127.1+k*311.7)*43758.5453;return v-Math.floor(v)};
const maker=(n,town)=>{const[name,g]=NEW[n],[trade]=TRADES[n%TRADES.length],q=k=>hash(n+1,k),pick=(l,k)=>l[q(k)*l.length|0],hair=pick(HAIR,2);return{id:'new'+n,name:`${name}, ${trade}`,town,newcomer:1,s:.97+q(9)*.08,look:{top:pick(TOPS,1),sleeve:[0xc0b498,0xa89878,0x8a8a78,0xb0a890][q(3)*4|0],[g==='f'&&q(4)<.7?'skirt':'leg']:[0x3a3a42,0x4a3a2c,0x34485a,0x4a4432][q(5)*4|0],hair,long:g==='f'?1:0,...(g==='m'&&q(6)<.5?{beard:hair,beardL:.06+q(7)*.14}:g==='m'&&q(6)<.8?{stubble:1}:{}),...(q(8)<.4?{apron:1}:{}),skin:pick(SKIN,10),nose:.9+q(11)*.4,jaw:.95+q(12)*.3},idle:[SAY[n%8],SAY[(n*3+1)%8],SAY[(n*5+3)%8]]}};
FOLK.push(...HANDS);
const any=(...l)=>()=>l[Math.random()*l.length|0];
Object.assign(BIO,{rolf:'Forties, broad, cheerful, builds things for Greywater with a crew of three. Talks about timber the way other people talk about weather.',ingrid:'Thirties, exact, dry, builds things for Thornmere. Learned on boats and builds houses the same way.',hobb:'Fifties, keeps the stable at Greywater and sells the horses in it. Knows horses better than people and says so.',maud:'Forties, keeps the stable at Thornmere. Drives a fair bargain and means every word.',fitch:'Twenties, groom at the Thornmere stable. Bruised, patient, fond of every horse in the yard.'});
Object.assign(CASTING,{rolf:['bm_lewis',1],ingrid:['bf_emma',1.03],hobb:['bm_george',.95],maud:['bf_isabella',.96],fitch:['bm_fable',1.05]});
Object.assign(VOICES,{rolf:['rounded',.9,.7,1],ingrid:['glassy',.98,.8,3],hobb:['rounded',.85,.7,2],maud:['buttery',.95,.8,0],fitch:['airy',1.1,1,4]});
NEW.forEach((q,n)=>{const f=q[1]==='f',id='new'+n;CASTING[id]=[f?['bf_alice','bf_emma','bf_isabella'][n%3]:['bm_george','bm_fable','bm_lewis'][n%3],.95+hash(n,5)*.1];VOICES[id]=[['airy','buttery','glassy','rounded'][n%4],f?1.05:.88,.9,n%6];BIO[id]=`Moved here not long ago, into a new house. Works as a ${TRADES[n%TRADES.length][0]}. Still finding out who everybody is, and glad to have come.`;HELLO[id]=any('Hello. New here, so do not ask me the way.','Good day to you. Have you seen the new house? That one is mine.')});

const TOWN=[{name:'Greywater',x:0,z:20,out:58,wood:30,gate:[-3,46],crew:['rolf','harl','perrin','corin']},{name:'Thornmere',x:34,z:430,out:62,wood:30,gate:[-4,396],crew:['ingrid','hamish','bram','una']},
 {name:'',x:0,z:0,out:24,wood:27,gate:[0,0],crew:[],off:1}];// the third is the player's own, and is only a blank until they have earned it: see estate.js
const LIMIT=12;// how many new people a town takes in. Set by how many a browser can draw without slowing down
const HOUSE=[{n:'the footing',need:{stone:14,log:6}},{n:'the frame',need:{log:12}},{n:'the walls',need:{stick:16,log:8,stone:8}},{n:'the roof',need:{log:12,stick:10}},{n:'the door, windows and hearth',need:{log:4,stone:12}}];
const LOAD={log:4,stick:6,stone:4},CAPS=[0x3f5f86,0x8a4a52,0x54457c,0x3d6e6a,0x7a5236,0x466a52,0x86703a,0x6e3f63],COLS=[0x55808a,0x6b7d52,0x8a6a3e,0x4e6a8c,0x86504a,0x5d6b84];

return Object.assign((W,h)=>{
const T=THREE,PI=Math.PI,R=Math.random,sin=Math.sin,cos=Math.cos,{scene,height,free}=W,{Kit,cyl,shade,soft}=Models,wrap=a=>Math.atan2(sin(a),cos(a)),dist=(a,b)=>Math.hypot(a.x-b.x,a.z-b.z),Y=h.stable;
const S=TOWN.map((o,t)=>({t,o,list:[],now:null,new:[],rest:0})),folk=id=>h.life().folk.find(f=>f.id===id),near=(q,d)=>dist(q,h.hero())<d;
const roles=new Map(),muster=()=>{roles.clear();TOWN.forEach((o,t)=>o.crew.forEach((id,i)=>roles.set(id,[t,i])))};muster();const own=h.mine,KIND=own.KINDS;

// ---- choosing a plot: beside a road, facing it, on level ground, with room all round and a short new path to the door
const SIZE={house:{r:3.1,step:3.1},stable:{r:5.2,step:4.6}};for(const k in KIND)SIZE[k]=KIND[k];
function sites(){const l=[...own.sites()];for(const s of S)for(const b of s.list)l.push({x:b.x,z:b.z,r:SIZE[b.kind]?SIZE[b.kind].r:6});for(const q of[[10,58],[35,406]])l.push({x:q[0],z:q[1],r:9});l.push(Field);for(const o of h.barracks.sites)l.push({x:o.x,z:o.z,r:8.5});const y=h.home.house;if(y)l.push({x:y.x,z:y.z,r:5});if(h.home.stable)l.push({x:h.home.stable.x,z:h.home.stable.z,r:6});return l}
const lane=[];{for(let d=0;d<h.cart.len;d+=1.5){const p=h.cart.at(d);lane.push([p.x,p.z])}}
let spots=null;const busySpots=()=>spots||=[...FOLK.flatMap(f=>f.jobs||[]).map(j=>[j[0],j[1]]),...h.npcs().map(n=>[n.x,n.z]),...W.spots.map(s=>[s.x,s.z]),...h.places()];
// why a building cannot stand here, or an empty string
function fits(kind,x,z,ry,o={}){const r=SIZE[kind].r;if(Math.abs(z-W.riverZ(x))<r+4||W.POOLS.some(p=>W.shore(p,x,z)<r+1.2))return'The ground is too wet here.';if(W.rim(x,z)>-14-r)return'It is too close to the cliffs.';
 for(const q of sites())if(Math.hypot(q.x-x,q.z-z)<q.r+r+(o.gap??1.6))return'It is too close to another building.';for(const q of h.nights.homes)if(!q.town_&&Math.hypot(q.step.x-x,q.step.z-z)<r+2.2)return'It would block somebody’s door.';
 for(const[a,b]of busySpots())if(Math.hypot(a-x,b-z)<r+.7)return'People need that spot.';for(const[a,b]of lane)if(Math.hypot(a-x,b-z)<r+1.6)return'The cart comes this way.';
 let lo=99,hi=-99;for(let a=-r-.6;a<=r+.6;a+=.6)for(let b=-r-.6;b<=r+.6;b+=.6){const d=Math.hypot(a,b);if(d>r+.6)continue;const X=x+a,Z=z+b;if(!free(X,Z))return'Something is in the way.';if(W.paved(X,Z)>.15||W.pathDist(X,Z)<1.2)return'People need to use that path.';if(d<r){const y=height(X,Z);lo=Math.min(lo,y);hi=Math.max(hi,y)}}
 if(hi-lo>(SIZE[kind].slope||(kind==='stable'?1.5:1.35)))return'The ground is too steep here.';
 for(const t of W.trees)if(!t.dug&&Math.hypot(t.x-x,t.z-z)<r+1)return'There is a tree in the way.';for(const t of Wilds.wood)if(Math.abs(t.x-x)<9&&Math.abs(t.z-z)<9&&Math.hypot(t.x-x,t.z-z)<r+1)return'There is a tree in the way.';for(const t of Wilds.stones)if(Math.abs(t.x-x)<9&&Math.hypot(t.x-x,t.z-z)<r+t.s)return'There is a boulder in the way.';return''}
const roads=t=>t===2?[...W.PATHS,...W.ways.laid]:W.PATHS;
function*candidates(t,kind){const o=TOWN[t],r=SIZE[kind].r;for(const p of roads(t).slice())for(let i=1;i<p.length;i++){const[a,b]=p[i-1],[c,d]=p[i],l=Math.hypot(c-a,d-b);for(let q=0;q<l;q+=1.7){const x=a+(c-a)*q/l,z=b+(d-b)*q/l,far=Math.hypot(x-o.x,z-o.z);if(far>o.out)continue;for(const e of[-1,1])for(const f of[r+2.3,r+3.6,r+5.4,r+8])yield{x:x-e*(d-b)/l*f,z:z+e*(c-a)/l*f,road:[x,z],off:f,far}}}
  // your own land: when the roadsides are full, any open grass on it will do
  if(t===2)for(let x=-o.out;x<=o.out;x+=2.5)for(let z=-o.out;z<=o.out;z+=2.5)yield{x:o.x+x,z:o.z+z,road:[o.x,o.z],off:30,far:Math.hypot(x,z)}}
function plot(t,kind){const o=TOWN[t],all=[...sites(),...h.nights.homes.filter(q=>!q.inn).map(q=>({x:q.x,z:q.z,r:2.6}))];let best=null,bs=1e9;const l=[];for(const c of candidates(t,kind)){let near=99;for(const q of all)near=Math.min(near,Math.hypot(q.x-c.x,q.z-c.z)-q.r-SIZE[kind].r);
  // close to the middle, but not on top of anybody, and not all by itself
  l.push([Math.hypot(c.x-o.x,c.z-o.z)*(kind==='stable'?.7:1)+c.off*1.2+Math.max(0,3.4-near)*4+Math.max(0,near-7)*1.1+hash(c.x*3.7|0,c.z*5.1|0)*7,c])}l.sort((a,b)=>a[0]-b[0]);
 for(const[,c]of l){const ry=Math.atan2(c.road[0]-c.x,c.road[1]-c.z);if(t===2&&own.beyond(c.x,c.z,SIZE[kind].r)||fits(kind,c.x,c.z,ry))continue;const e={x:c.x+sin(ry)*(SIZE[kind].step),z:c.z+cos(ry)*SIZE[kind].step},w=h.find(TOWN[t].x,TOWN[t].z,2.5,e.x,e.z);if(!w.length||Math.hypot(w[w.length-1].x-TOWN[t].x,w[w.length-1].z-TOWN[t].z)>5)continue;best={x:c.x,z:c.z,ry};break}return best}
// from the door to the nearest road, with a small bend in it so that it looks walked and not ruled
function pathFrom(b){const K=KIND[b.kind],e=K?at(b,...K.door):b.kind==='stable'?at(b,-.9,3.6):at(b,0,2.5),a=[e.x,e.z];let q=null,m=1e9;for(const p of roads(b.t))for(let i=1;i<p.length;i++){const[x,z]=p[i-1],[c,d]=p[i],l=(c-x)**2+(d-z)**2,t=Math.max(0,Math.min(1,((a[0]-x)*(c-x)+(a[1]-z)*(d-z))/l)),X=x+(c-x)*t,Z=z+(d-z)*t,D=Math.hypot(X-a[0],Z-a[1]);if(D<m){m=D;q=[X,Z]}}
 const k=(hash(b.x|0,b.z|0)-.5)*Math.min(1.6,m*.3),n=[-(q[1]-a[1])/(m||1),(q[0]-a[0])/(m||1)];return[a,[(a[0]+q[0])/2+n[0]*k,(a[1]+q[1])/2+n[1]*k],q].map(p=>p.map(v=>Math.round(v*100)/100))}

// ---- putting it up, a stage at a time
const at=(o,x,z)=>{const c=cos(o.ry),s=sin(o.ry);return{x:o.x+x*c+z*s,z:o.z-x*s+z*c}};
const stagesOf=b=>KIND[b.kind]?KIND[b.kind].stages:b.kind==='house'?HOUSE:b.kind==='stable'?Y.STAGES:h.barracks.STAGES,last=b=>stagesOf(b).length,needOf=b=>b.site?null:(stagesOf(b)[b.st]||{}).need;
const lacks=b=>b.site?Object.entries(b.site.lacks?Object.fromEntries(pairs(b.site.lacks())):{}):Object.entries(needOf(b)||{}).map(([k,n])=>[k,n-(b.got[k]||0)]).filter(q=>q[1]>0),pairs=l=>Array.isArray(l)?l:Object.entries(l);
function shape(b,st){if(KIND[b.kind])return KIND[b.kind].shape(b,st,(x,z)=>{const p=at(b,x,z);return height(p.x,p.z)-b.y});if(b.kind==='stable')return Y.build(st,b.cap,(x,z)=>{const p=at(b,x,z);return height(p.x,p.z)-b.y});return b.t===1?h.house(0,0,0,{loose:1,stage:st,col:b.cap,L:5.6,extra:0,net:b.k%3===0}):W.pod(0,0,0,{loose:1,stage:st,cap:b.cap,r:2.1+b.k%3*.1,h:2.5,H:3.6+b.k%2*.4,lean:b.k%2?.9:-.9,clutter:b.k%4,p:b.k*1.7})}
function pegs(b){const k=new Kit(true),r=KIND[b.kind]?KIND[b.kind].r*.8:b.kind==='stable'?4:2.6,p=[];for(let i=0;i<8;i++){const a=i/8*2*PI,x=sin(a)*r,z=cos(a)*r,q=at(b,x,z),y=height(q.x,q.z)-b.y;k.add(cyl(.03,.045,.7,6),0x8a6a4c,x,y+.28,z);p.push(new T.Vector3(x,y+.52,z))}for(let i=0;i<8;i++)k.add(new T.TubeGeometry(new T.LineCurve3(p[i],p[(i+1)%8]),2,.012,5),0xe6dcc4);return k.mesh()}
const bin=m=>m.traverse(q=>{if(q.isMesh)q.geometry.dispose()});
function lift(b){if(b.m){scene.remove(b.m);const i=W.fades.indexOf(b.fade);if(i>=0)W.fades.splice(i,1);bin(b.m);b.m=b.fade=null}for(const c of b.cells||[])W.block[c]=0;b.cells=[];if(b.pile){scene.remove(b.pile);bin(b.pile);b.pile=null}}
function shut(b){const p=h.hero(),here=W.cell(p.x,p.z);b.due=[];const K=KIND[b.kind],L=b.kind==='stable'?Y.lines(b.st):null,r=b.t===1?0:2.45;for(let i=-7;i<=7;i++)for(let j=-7;j<=7;j++){const X=Math.floor(b.x+i)+.5,Z=Math.floor(b.z+j)+.5,dx=X-b.x,dz=Z-b.z,c=cos(b.ry),s=sin(b.ry),x=dx*c-dz*s,z=dx*s+dz*c;
  const in_=K?K.solid(x,z,b.st):L?L.some(([ax,az,bx,bz])=>{const l=(bx-ax)**2+(bz-az)**2,t=l?Math.max(0,Math.min(1,((x-ax)*(bx-ax)+(z-az)*(bz-az))/l)):0;return Math.hypot(ax+(bx-ax)*t-x,az+(bz-az)*t-z)<(l?.42:.35)}):b.st<1?false:r?Math.hypot(x,z)<r:Math.abs(x)<2.6&&Math.abs(z)<1.75*(1-Math.abs(x)*.12)+.25;
  if(!in_)continue;const k=W.cell(X,Z);if(W.block[k])continue;if(k===here||h.life().folk.some(f=>!f.hidden&&W.cell(f.x,f.z)===k)){b.due.push(k);continue}W.block[k]=1;b.cells.push(k)}}
// while time is slept away, only what is there in the morning is drawn, not every step on the way to it
let unseen=null;
function stand(b){if(b.site)return;if(unseen&&b.st&&b.st<last(b)){unseen.add(b);return}if(unseen)unseen.delete(b);lift(b);b.y=b.kind==='stable'?Y.level(b):height(b.x,b.z);b.m=b.st?shape(b,b.st):pegs(b);b.m.position.set(b.x,b.y,b.z);b.m.rotation.y=b.ry;scene.add(b.m);shut(b);if(b.st>2&&!(KIND[b.kind]&&!KIND[b.kind].fade)){W.fader(b.m,b.x,b.z,KIND[b.kind]?KIND[b.kind].fade:b.kind==='stable'?2.9:2.7);b.fade=W.fades[W.fades.length-1]}
 if(!b.floor)b.floor=KIND[b.kind]?W.ways.floor(b.x,b.z,KIND[b.kind].bare):b.kind==='stable'?W.ways.floor(b.x,b.z,5.5,(X,Z)=>{const dx=X-b.x,dz=Z-b.z,c=cos(b.ry),s=sin(b.ry),x=dx*c-dz*s,z=dx*s+dz*c;return x>-4&&x<1&&z>-1.9&&z<1.8}):W.ways.floor(b.x,b.z,2.8);if(!b.road&&b.st>0){b.road=pathFrom(b)}if(b.road&&!b.laid){b.laid=1;W.ways.add(b.road)}heap(b)}
// what has been brought so far, stacked beside the work
function heap(b){if(unseen&&!b.site){unseen.add(b);return}if(b.pile){scene.remove(b.pile);bin(b.pile);b.pile=null}if(b.site||b.st>=last(b))return;const g=b.got,n=(g.log||0)+(g.stick||0)+(g.stone||0);if(!n)return;const k=new Kit(true),p=b.pileAt||=pileSpot(b);for(let i=0;i<Math.min(15,g.log||0);i++){const row=i<5?0:i<9?1:i<12?2:3,c=[0,5,9,12][row],w=[5,4,3,3][row];k.add(cyl(.09,.1,1.7,9),shade(0x6a4b38,.85+hash(i,3)*.3),(i-c-(w-1)/2)*.21,.1+row*.175,0,PI/2).add(cyl(.075,.075,1.712,9),0xb98f62,(i-c-(w-1)/2)*.21,.1+row*.175,0,PI/2)}
 for(let i=0;i<Math.min(16,g.stone||0);i++)k.add(Models.stoneG(.14,i%9),shade(0x8d8096,.75+hash(i,7)*.4),1.15+(hash(i,1)-.5)*.7,.08+(i/7|0)*.15,(hash(i,2)-.5)*.8);for(let i=0;i<Math.min(16,g.stick||0);i++)k.add(cyl(.012,.018,1.1,5),shade(0x6a5040,.8+hash(i,4)*.4),-1.05+(hash(i,5)-.5)*.4,.05+(i/6|0)*.05,(hash(i,6)-.5)*.2,PI/2,(hash(i,8)-.5)*.5);
 b.pile=k.mesh();b.pile.position.set(p.x,height(p.x,p.z),p.z);b.pile.rotation.y=b.ry+PI/2;scene.add(b.pile)}
function pileSpot(b){const r=SIZE[b.kind].r+.7;for(const a of[1.2,-1.2,1.6,-1.6,2.2,-2.2,.7,-.7]){const p={x:b.x+sin(b.ry+a)*r,z:b.z+cos(b.ry+a)*r};if(free(p.x,p.z)&&W.pathDist(p.x,p.z)>1)return p}return at(b,r,0)}

// ---- what to build next
const BAR=h.nights.BAR,lodgers=t=>h.nights.homes.flatMap(q=>q.town!==t&&!(q.inn&&!t)?[]:q.inn&&t===0?q.who.filter(id=>!BAR[id]):q.label&&t===1?q.who.filter(id=>id!=='greta'):q.who.slice(2).filter(id=>{const f=h.nights.person(id);return f&&!f.child})).filter(id=>folk(id)||h.npcs().some(n=>n.id===id));
const has=(s,kind)=>s.list.some(b=>b.kind===kind),serves=s=>h.barracks.sites.some(o=>o.town===s.t);
function next(s){if(s.t===2)return own.next(s);if(!has(s,'stable'))return'stable';if(!has(s,'barracks')&&!serves(s))return'barracks';if(lodgers(s.t).length||s.new.length+(s.left||0)<LIMIT&&unused())return'house';return null}
const unused=()=>S.reduce((n,s)=>n+s.new.length,0)<NEW.length;
function start(s,kind,to){let p=null;if(kind==='barracks'){const b=h.barracks,q=b.plot(s.t);if(!q){s.list.push({kind,t:s.t,none:1,x:0,z:-999,st:0});return null}const site=b.found(q,{owner:'town',town:s.t});p={kind,t:s.t,x:q.x,z:q.z,ry:q.ry,site,get st(){return site.st},got:site.got}}
 else{const q=to||plot(s.t,kind);if(!q){if(s.t<2)s.full=1;return null}const k=s.list.length;p={kind,t:s.t,k,...q,st:0,got:{},cap:kind==='stable'?[0x8a4a3a,0x4e6a7c,0x5a6a4a][s.t]:s.t===1?COLS[k%COLS.length]:CAPS[(k*3+1)%CAPS.length],cells:[]};stand(p)}
 s.list.push(p);s.now=p;s.work=0;if(near(p,60))h.log(`${name(TOWN[s.t].crew[0])} is marking out ${what(kind)}.`,'b');return p}
const what=k=>KIND[k]?KIND[k].what:WHAT[k],WHAT={stable:'a stable',barracks:'a barracks for the watch',house:'a new house'},name=id=>{const f=folk(id);return f?f.name.split(/[ ,]/)[0]:''};
function done(s){const b=s.now;s.now=null;s.rest=20;const by=name(TOWN[s.t].crew[0]);if(b.kind==='stable')openStable(b);else if(b.kind==='house')settleIn(s,b);if(s.t===2)own.done(b);if(b.kind==='barracks'&&!b.laid&&b.site.door)roadTo(b);const tell={stable:`${TOWN[s.t].name} has a stable. There are horses for sale.`,barracks:`${TOWN[s.t].name} has a barracks for its watch.`,house:`A new house is finished in ${TOWN[s.t].name}.`}[b.kind]||`${TOWN[s.t].name} has ${what(b.kind)}.`;if(Math.hypot(h.hero().x-TOWN[s.t].x,h.hero().z-TOWN[s.t].z)<130)h.log(tell,'g');h.save();return by}
function roadTo(b){const d=b.site.door;b.road=pathFrom({kind:'house',x:d.x-sin(d.face)*2.5,z:d.z-cos(d.face)*2.5,ry:d.face});b.laid=1;W.ways.add(b.road)}
function raise(s){const b=s.now;if(b.site){if(b.site.raise(!!unseen)&&unseen&&b.site.stale)unseen.add(b)}else{b.st++;b.got={};stand(b)}s.work=0;if(near(b,45)){for(let i=0;i<7;i++)h.puff(b.x+(R()-.5)*4,height(b.x,b.z)+.4,b.z+(R()-.5)*4,.4);thud(b,.2)}if(b.st>=last(b))done(s);else h.save()}
const thud=(p,v)=>{const d=dist(p,h.hero());if(d<34)h.snd(95,.22,'triangle',v*(1-d/34),48)};

// ---- who lives in a new house: people with no home of their own first, then new neighbours
function homeAt(b){return b.home||=h.nights.add({town:b.t,town_:1,x:b.x,z:b.z,ry:b.ry,out:b.t===1?2.35:2.85,who:[]})}
function settleIn(s,b,who){if(s.t===2){for(const id of own.lodgers().slice(0,2))h.nights.move(id,homeAt(b));return}// turn about: a house for two who have none, then one for two new faces
 const q=homeAt(b),l=lodgers(s.t).slice(0,2);if(l.length&&(s.list.filter(o=>o.kind==='house').length%2||s.new.length>=LIMIT)){for(const id of l)h.nights.move(id,q);return}
 for(let i=0;i<2&&s.new.length+(s.left||0)<LIMIT;i++){const n=NEW.findIndex((_,n)=>!S.some(q=>q.new.includes(n))&&(n%2===i||n>NEW.length-3));if(n<0)break;arrive(s,b,n,true)}}
// two or three things to do near the house and in the middle of the town
function chores(b,n){const[,act]=TRADES[n%TRADES.length],l=[],put=(x,z,f,...a)=>{for(let d=0;d<3;d+=.5)for(const e of[0,1.6,3.1,-1.6]){const X=x+sin(e)*d,Z=z+cos(e)*d;if(free(X,Z)&&W.pathDist(X,Z)>.4){l.push([X,Z,f,...a]);return}}},side=n%2?1:-1,p=at(b,side*3.9,.9),o=TOWN[b.t],q=at(b,-side*1.6,4.1);
 put(p.x,p.z,wrap(b.ry+(side>0?-PI/2:PI/2)),act,...({hoe:['hoe','hoe','hoe'],hammer:['hammer','hammer','hammer'],pick:[0,'basket']}[act]||[]));const a=n*2.4;put(o.x+(b.t?-1.5:.6)+sin(a)*(4.2+n%3),o.z+(b.t?-2:.5)+cos(a)*(4.2+n%3),wrap(a+PI),n%3?'chat':'stand',0,'basket');put(q.x,q.z,b.ry,'stand');return l}
function arrive(s,b,n,walk){const p=maker(n,s.t);p.jobs=chores(b,n);if(!p.jobs.length)p.jobs=[[homeAt(b).step.x,homeAt(b).step.z,b.ry,'stand']];s.new.push(n);const g=TOWN[s.t].gate,f=h.life().join(p,walk?{x:g[0]+n%2,z:g[1]}:null);f.home_=n;h.nights.move(f.id,homeAt(b));return f}

// ---- the stable: horses for sale, a keeper to buy them from and a groom to look after them
function openStable(b){const t=b.t,front=(x,z,f,...a)=>{const p=at(b,x,z);return[p.x,p.z,wrap(b.ry+f),...a]};h.horses.stock(t,Y.SLOTS.map(s=>{const p=at(b,s.x,s.z);return[p.x,p.z,wrap(b.ry+s.face)]}));
 const k={...KEEPERS[t],staff:1,jobs:[front(-1.5,2.5,0,'stand'),front(.9,2.7,-.5,'sweep','broom'),front(-1.5,2.5,0,'chat')]};if(!folk(k.id)){const f=h.life().join(k);h.nights.move(f.id,innOf(t))}
 const g=t?GROOM2:null,js=[front(-3.5,2.3,2.7,'fork','hoe'),front(3.1,1.1,PI,'pick','bucket','bucket'),front(1.6,3.4,-2.2,'stand','bucket','bucket')];if(g&&!folk(g.id)){const f=h.life().join({...g,staff:1,jobs:js});h.nights.move(f.id,innOf(t))}if(!g){const f=folk('sorrel');if(f){f.jobs0||=f.jobs;f.jobs=js;f.ji=0;f.staff=1;f.path=[]}}}
const innOf=t=>h.nights.homes.find(q=>t?q.town===1&&q.label:q.inn);
const coins=n=>`${n.toLocaleString('en-AU')} coins`;
function keeperTalk(id,t){const end=['Goodbye.',0],l=h.horses.list.filter(o=>o.town===t),sale=l.filter(o=>!o.own&&!o.hidden),mine=h.horses.list.filter(o=>o.own);
 h.say(sale.length?t?'Looking, or buying? Looking is free. Buying is a thousand.':'Good legs, good teeth, good tempers. A thousand coins each, and I do not haggle.':'All sold, and I miss every one of them.',[...(sale.length?[['Show me the horses.',()=>show(t)]]:[]),...(mine.length?[['Show me the saddles.',()=>tack(t)],...mine.filter(o=>o!==h.horses.on).map(o=>[`Would you take ${o.name} back?`,()=>h.say(`I would, for ${coins(500)}. That is what a used horse is worth, and I am being kind.`,[['Done.',()=>{const back=o.bags||[];for(const[k,n]of back)h.give(k,n);o.bags=[];h.horses.sell(o);h.give('coins',500);h.save();h.say(`I will look after ${o.name}.`,[end])}],['No. We stay together.',()=>keeperTalk(id,t)]])])]:[]),end])}
function show(t){const l=h.horses.list.filter(o=>o.town===t&&!o.hidden),n=h.count('coins');h.panel('Horses for sale','Fed, shod and used to a rider. A plain saddle goes with each of them.',[...l.map(o=>({icon:'horse',name:o.name,info:o.own?'Yours':PRAISE[o.name],cost:o.own?'':`<em class="${n>=h.horses.PRICE?'ok':'no'}">${coins(h.horses.PRICE)}</em>`,off:o.own||n<h.horses.PRICE,label:o.own?'Yours':'Buy',go:()=>{h.take('coins',h.horses.PRICE);h.horses.buy(o);h.save();h.sold(o);h.close()}})),{icon:'key',name:'Not today',info:'',cost:'',label:'Close',go:()=>h.close()}])}
const PRAISE={Bracken:'Steady, and never in a hurry to stop.',Thistle:'Grey, clever, and knows it.',Sloe:'Dark, quiet and quick off the mark.',Juniper:'Chestnut, with four white socks and opinions.',Barley:'Pale gold. Fond of apples and people, in that order.'};
function tack(t){h.tack(()=>tack(t))}
TALK.hobb=()=>keeperTalk('hobb',0);TALK.maud=()=>keeperTalk('maud',1);
HELLO.fitch=any('Hello. Mind your feet, and mind theirs more.','Maud does the selling. I do the shovelling.');
const progress=t=>{const s=S[t],b=s.now;if(!b)return s.full?'There is no good ground left to build on. We mend what stands.':'Nothing on the go this minute. It never lasts.';const q=stagesOf(b)[b.st],l=lacks(b).map(([k,n])=>`${n} more ${{log:'logs',stick:'branches',stone:'stones'}[k]||k}`);return`We are putting up ${what(b.kind)}. ${q&&q.n?`We are on ${q.n.toLowerCase()}, `:''}${l.length?`and we still want ${l.join(' and ')}.`:'and everything is here, so it is only hammering now.'}`};
HELLO.rolf=()=>progress(0);HELLO.ingrid=()=>progress(1);
ASK.rolf=[['Who works with you?','Harl on the roofs, Perrin on anything heavy, and Corin, who can hear which way a tree wants to fall.'],['What comes after this?','Whatever is missing most. People first, once the horses and the watch have a roof.'],['Can I help?','Bring timber or stone to the pile and I will not stop you.']];
ASK.ingrid=[['Who works with you?','Hamish, Bram and Una. They built boats before I got hold of them.'],['Why do the houses look like boats?','Because they were. The first ones, at any rate. Now it would feel odd to stop.'],['Can I help?','There is a pile beside the work. Add to it.']];
ASK.hobb=[['How do I look after a horse?','Water, hay, and get down now and then. They will do the rest.'],['Will it come when I call?','Whistle with H. If it is yours, it will come.']];ASK.maud=[['Which is the best one?','The one you can afford.'],['Will it come when I call?','Whistle with H. They hear further than you think.']];

// ---- the crew at work. Everybody but the builder fetches; whoever is there hammers
const working=()=>{const q=h.hour();return q>=7.4&&q<17.2},player=(p,d)=>near(p,d);
const inbound=(s,k)=>TOWN[s.t].crew.reduce((n,id)=>{const f=folk(id);return n+(f&&f.crew&&f.crew.item===k?f.crew.n:0)},0);
const source={log:s=>timberAt(s),stick:s=>timberAt(s),stone:s=>stoneAt(s)};
const cutDown=[new Map(),new Map(),new Map()];// what is left lying where a tree was felled: tree -> {log, stick, m}
function timberAt(s,k){const b=s.now,o=TOWN[s.t],H=h.home.house;for(const[t,q]of cutDown[s.t])if((q[k]||0)>0&&!q.by)return{t,left:q};let best=null,bd=1e9;for(const t of Wilds.wood){if(t.gone||t.held||Math.abs(t.x-b.x)>95||Math.abs(t.z-b.z)>95)continue;const d=dist(t,b);if(d>=bd||Math.hypot(t.x-o.x,t.z-o.z)<o.wood||d<9||s.bad&&s.bad.has(t)||H&&dist(t,H)<13||Math.abs(t.z-W.riverZ(t.x))<5)continue;bd=d;best=t}return best&&{t:best}}
function stoneAt(s){const b=s.now;if(!s.t){const l=W.rocks.filter(r=>Math.hypot(r.x-W.QUARRY.x,r.z-W.QUARRY.z)<11);if(l.length)return{rock:l[R()*l.length|0]}}const o=TOWN[s.t];let l=s.stones;if(!l){l=s.stones=Wilds.stones.filter(q=>q.s>.55&&Math.hypot(q.x-o.x,q.z-o.z)>18&&Math.hypot(q.x-o.x,q.z-o.z)<100).sort((p,q)=>dist(p,o)-dist(q,o)).slice(0,8)}l=l.filter(q=>!(s.bad&&s.bad.has(q)));return l.length?{rock:l[R()*Math.min(4,l.length)|0]}:null}
const holding=(f,n,...a)=>{if((f.m.tool?f.m.tool.userData.name:'')!==(n||''))W.held(f.m.hand,n||undefined,...a)};
// far from anybody they go in a straight line; near enough to be seen they find their way properly
function send(f,x,z,r){const c=f.crew;c.to=[x,z,r];c.tries=(c.tries||0)+1;c.blind=!near(f,95)&&!near({x,z},95);f.path=c.blind?[{x,z}]:h.find(x,z,r,f.x,f.z)}
function got(f){const c=f.crew,[x,z,r]=c.to,d=Math.hypot(f.x-x,f.z-z);if(f.path.length)return 0;if(d<r+1.2)return 1;if(c.tries>3||!near(f,70)){if(!near(f,70)&&!near({x,z},70)){f.x=x;f.z=z;return 1}return-1}send(f,x,z,r);return 0}
function pose(f,dt,act,o={}){f.t+=dt;const see=near(f,80);f.m.root.visible=see;if(see)h.pose(f.m,f.x,f.z,f.face,dt,{t:f.t,act,...o})}
const face=(f,p)=>{f.face=Math.atan2(p.x-f.x,p.z-f.z)};
function beat(f,every,hit){const c=f.crew,was=Math.floor(c.b||0);c.b=(c.b||0)+f.dt/every;if(Math.floor(c.b)!==was)hit()}
const knock=(f,p,v)=>{const d=dist(p,h.hero());if(d<30)h.snd(170+R()*40,.1,'triangle',v*(1-d/30),70)};
function release(f){const c=f.crew;if(!c)return;if(c.src){if(c.src.left)c.src.left.by=null;c.src.t&&(c.src.t.held=0)}if(c.load&&S[c.s].now)put(S[c.s],c.item,c.n);f.crew=null;f.up=0;holding(f);const j=f.jobs&&f.jobs[f.ji||0];if(j){f.path=h.find(j[0],j[1],.05,f.x,f.z);f.wait=4}}
function put(s,k,n){const b=s.now;if(!b||!k)return;if(b.site)b.site.put(k,n);else{const q=(needOf(b)||{})[k]||0;b.got[k]=Math.min(q,(b.got[k]||0)+n);heap(b)}}
function visit(f,dt,talk){const role=roles.get(f.id);if(!role||f.away||f.hidden&&!f.crew||f.guest||f.bed)return false;const[t,i]=role,s=S[t];if(!working()||h.raided(t)){if(f.crew)release(f);return false}
 if(!s.now){if(f.crew)release(f);if(i===0&&!s.full&&(s.rest-=dt)<0){s.rest=t===2?6:30;const k=next(s);if(k)k.kind?start(s,k.kind,k):start(s,k)}return false}
 const c=f.crew||={st:'',s:t,b:0,tries:0},b=s.now;f.dt=dt;if(talk){pose(f,dt,'chat',{look:h.hero()});return true}
 if(!c.st){const l=lacks(b).map(([k,n])=>[k,n-inbound(s,k)]).filter(q=>q[1]>0&&LOAD[q[0]]).sort((p,q)=>q[1]/LOAD[q[0]]-p[1]/LOAD[p[0]]);
  if(i&&l.length){const[k,n]=l[0],src=k==='stone'?stoneAt(s):timberAt(s,k);if(src){c.item=k;c.n=Math.min(LOAD[k],Math.max(n,2));c.src=src;c.load=0;c.t=0;c.tries=0;c.st='go';if(src.left)src.left.by=f.id;if(src.t)src.t.held=1;holding(f,k==='stone'?'pick':'axe');const p=src.t||src.rock;send(f,p.x,p.z,k==='stone'?1.25+(p.s||.3)*.5:1.15)}}
  if(!c.st){c.st='site';c.tries=0;c.t=2+R()*4;c.item=null;const p=post(b,i);send(f,p.x,p.z,.4);c.face=p.face}}
 if(c.st==='go'){const g=got(f);if(g<0){(s.bad||=new Set()).add(c.src.t||c.src.rock);free_(c);c.st='';return idle(f,dt)}if(g){c.st='cut';c.t=0;c.b=0}else{move(f,dt,1.55);return true}}
 if(c.st==='cut'){const p=c.src.t||c.src.rock;face(f,p);c.t+=dt;if(c.item==='stone'){pose(f,dt,'rock');beat(f,.95,()=>{knock(f,p,.07);if(near(f,30))h.puff(p.x,height(p.x,p.z)+.5,p.z,.1)});if(c.t>13)pick(f,c)}
  else if(c.src.left){pose(f,dt,'pick');if(c.t>3){c.src.left[c.item]-=c.n;const q=c.src.left;q.by=null;spare(s.t,c.src.t);pick(f,c)}}
  else if(c.t<11){pose(f,dt,'tree');beat(f,1.05,()=>{knock(f,p,.09);if(near(f,30))h.puff(p.x,height(p.x,p.z)+1,p.z,.07)})}
  else if(!c.down){c.down=1;h.fell(p,f);cutDown[s.t].set(p,{log:9,stick:7,by:f.id});pose(f,dt,'')}
  else if(c.t<14)pose(f,dt,'stand');else if(c.t<21){pose(f,dt,'chop');beat(f,1.6,()=>knock(f,p,.07))}else{const q=cutDown[s.t].get(p);if(q){q[c.item]-=c.n;q.by=null}spare(s.t,p);c.down=0;pick(f,c)}return true}
 if(c.st==='back'){const g=got(f);if(g){if(g<0){f.x=c.to[0];f.z=c.to[1]}put(s,c.item,c.n);knock(f,b,.08);c.load=0;c.item=null;c.st='';holding(f);return true}move(f,dt,1.25);return true}
 // at the site: hammering once everything is there, otherwise the builder paces, measures and sorts the pile
 const g=got(f);if(!g){move(f,dt,1.4);return true}c.t-=dt;const ready=b.site?b.site.ready():!lacks(b).length;if(ready){holding(f,'hammer');face(f,b);pose(f,dt,'hammer');beat(f,.95,()=>{if(near(f,34)){const d=dist(f,h.hero());h.snd(620+R()*80,.05,'triangle',.05*(1-d/34),420)}});s.work+=dt;if(s.work>42)raise(s);if(!s.now)c.st='';return true}
 f.face=c.face??f.face;holding(f);pose(f,dt,i?'stand':['stand','pick','chat'][Math.floor(f.t/7)%3===2?0:Math.floor(f.t/7)%3]);if(c.t<0)c.st='';return true}
const free_=c=>{if(c.src){if(c.src.left)c.src.left.by=null;if(c.src.t)c.src.t.held=0}c.src=null;c.item=null};
function pick(f,c){free_({src:c.src});c.src=null;const b=S[c.s].now,p=b.site?post(b,2):b.pileAt||=pileSpot(b);c.load=1;c.st='back';c.tries=0;c.item==='stone'?holding(f,'rocks'):holding(f,'timber',c.item==='stick');send(f,p.x,p.z,1.1)}
// a few logs left beside the stump until somebody comes back for them
function spare(t,p){const q=cutDown[t].get(p);if(!q)return;if(q.m){scene.remove(q.m);bin(q.m);q.m=null}if(q.log<2&&q.stick<2)return cutDown[t].delete(p);if(q.log<1)return;const k=new Kit(true);for(let i=0;i<Math.min(5,q.log);i++)k.add(cyl(.09,.1,1.5,9),shade(0x6a4b38,.85+hash(i,3)*.3),(i<3?i-1:i-3.5)*.21,i<3?.1:.27,0,PI/2).add(cyl(.075,.075,1.512,9),0xb98f62,(i<3?i-1:i-3.5)*.21,i<3?.1:.27,0,PI/2);const a=hash(p.x|0,p.z|0)*6;q.m=k.mesh();q.m.position.set(p.x+sin(a)*1.3,height(p.x+sin(a)*1.3,p.z+cos(a)*1.3),p.z+cos(a)*1.3);q.m.rotation.y=a;scene.add(q.m)}
function move(f,dt,v){const c=f.crew;if(c.blind&&near(f,80)){c.blind=false;f.path=h.find(...c.to,f.x,f.z)}h.life().walk(f,dt,v);pose(f,dt,'')}
const idle=(f,dt)=>{pose(f,dt,'stand');return true};
function post(b,i){if(b.site){const p=b.site.stand(i);return{x:p.x,z:p.z,face:p.face}}const r=SIZE[b.kind].r+.35;for(let k=0;k<8;k++){const a=b.ry+[.35,-.5,1.1,-1.2,2,-2,2.7,3.6][(i+k)%8],p={x:b.x+sin(a)*r,z:b.z+cos(a)*r};if(free(p.x,p.z))return{...p,face:wrap(a+PI)}}return{x:b.x+sin(b.ry)*r,z:b.z+cos(b.ry)*r,face:wrap(b.ry+PI)}}

// ---- while you sleep the hours go by for them too, at the rate they have been keeping
function pass(sec){unseen=new Set();try{slept(sec)}finally{const l=unseen;unseen=null;for(const b of l)b.site?b.site.stale&&b.site.redo():b.st<last(b)&&stand(b)}}
function slept(sec){const q=h.hour(),day=W.DAY/24;let on=0;for(let i=0;i<sec;i+=30){const k=((q-(sec-i)/day)%24+24)%24;if(k>=7.4&&k<17.2)on+=30}for(const s of S){if(TOWN[s.t].off||!TOWN[s.t].crew.length)continue;let n=on*.13;for(const id of TOWN[s.t].crew){const f=folk(id);if(f&&f.crew)release(f)}
  for(let g=0;g<60&&n>0;g++){if(!s.now){const k=s.full?null:next(s);if(!k||!(k.kind?start(s,k.kind,k):start(s,k))&&!s.now)break}const b=s.now,l=lacks(b);if(!l.length){n-=3;raise(s);continue}const[k,m]=l[0],q=Math.min(LOAD[k]||4,m,Math.ceil(n));if(k!=='stone'){const src=timberAt(s,k);if(src&&!src.left){Wilds.take(src.t,W.DAY*21);cutDown[s.t].set(src.t,{log:9,stick:7,by:null})}const c=src&&cutDown[s.t].get(src.t);if(c){c[k]-=q;spare(s.t,src.t)}}put(s,k,q);n-=q}}}

// ---- what you can do about it: look, or lend a hand
const card=s=>s.now&&s.now.kind!=='barracks'?s.card||={kind:'works',r:1,h:.7,reach:2,s}:null;
function near_(){const l=[];for(const s of S){const c=card(s);if(!c)continue;const p=s.now.pileAt||=pileSpot(s.now);c.x=p.x;c.z=p.z;c.name=what(s.now.kind).replace(/^a (new )?/,'the new ');if(near(c,20))l.push(c)}return l}
const verb=e=>e.kind==='works'?'Look at':'';
function use(e){const s=e.s,b=s.now;if(!b)return h.close();const l=lacks(b),q=stagesOf(b),carry=l.some(([k])=>h.count(k)>0),need=needOf(b)||{};h.panel(`${TOWN[s.t].name}: ${what(b.kind).replace(/^a /,'')}`,`Stage ${b.st+1} of ${q.length}. ${l.length?`The crew is fetching what it needs. Anything you add gets it up sooner${s.t===2?'':', and the town will remember it'}.`:'Everything is here. They are building.'}`,[{icon:'log',name:(t=>t[0].toUpperCase()+t.slice(1))(q[b.st].n.replace(/^the /,'')),info:'What is stacked here so far',cost:Object.entries(need).map(([k,n])=>`<em class="${(b.got[k]||0)>=n?'ok':'no'}">${b.got[k]||0}/${n} ${h.name(k)}</em>`).join(' '),off:!carry,label:'Add to it',go:()=>{let n=0;for(const[k,m]of lacks(b)){const q=Math.min(m,h.count(k));if(q>0){h.take(k,q);put(s,k,q);n+=q}}if(n){s.gift=(s.gift||0)+n;const d=Math.floor(s.gift/6);s.gift-=d*6;if(d&&s.t<2)h.trust(s.t,d);h.log(`${name(TOWN[s.t].crew[0])} nods. “That helps.”`,'g');h.save()}use(e)}},{icon:'key',name:'Leave them to it',info:'',cost:'',label:'Close',go:()=>h.close()}])}
function page(){return'<div class="town"><h3>Building</h3>'+S.filter(s=>!TOWN[s.t].off).map(s=>`<p><b>${TOWN[s.t].name}</b>: ${s.now?`${what(s.now.kind).replace(/^a /,'')}, stage ${s.now.st+1} of ${last(s.now)}`:s.full?'nothing more to build':'between jobs'}. ${s.new.length?`${s.new.length} new ${s.new.length>1?'neighbours':'neighbour'}.`:''}</p>`).join('')+'</div>'}
let tick=0;function update(dt){if((tick-=dt)>0)return;tick=.5;const p=h.hero(),here=W.cell(p.x,p.z);for(const s of S)for(const b of s.list)if(b.due&&b.due.length)b.due=b.due.filter(k=>{if(k===here||h.life().folk.some(f=>!f.hidden&&W.cell(f.x,f.z)===k))return true;if(!W.block[k]){W.block[k]=1;b.cells.push(k)}return false})}

// ---- saving
const r2=v=>Math.round(v*100)/100;
function save(){return S.map(s=>({b:s.list.map(b=>b.site||b.none?[b.kind]:[b.kind,r2(b.x),r2(b.z),r2(b.ry),b.st,b.got,b.cap,b.k,b.road||0,b.home?b.home.who:0]),n:s.new,f:s.full?1:0,l:s.left||0}))}
function load(d){for(const s of S){for(const id of TOWN[s.t].crew){const f=folk(id);if(f)f.crew=null}for(const b of s.list)lift(b);for(const q of cutDown[s.t].values())if(q.m){scene.remove(q.m);bin(q.m)}cutDown[s.t].clear();Object.assign(s,{list:[],now:null,new:[],rest:6,full:0,left:0,work:0,bad:null})}
 W.ways.clear();Field.lay();for(const f of[...h.life().folk])if(f.newcomer||f.settler===1||f.staff&&f.id!=='sorrel')h.life().leave(f);{const f=folk('sorrel');if(f&&f.jobs0){f.jobs=f.jobs0;f.staff=0}}h.nights.reset();h.horses.stock(0,null);h.horses.stock(1,null);muster();own.load();
 if(Array.isArray(d))S.forEach((s,t)=>{const q=d[t];if(!q||!Array.isArray(q.b))return;s.full=q.f||0;s.left=q.l|0;if(t===2&&TOWN[2].off)return;const later=[];for(const a of q.b){if(a[0]==='barracks'){const site=h.barracks.sites.find(o=>o.town===t&&o.owner==='town');if(!site){s.list.push({kind:'barracks',t,none:1,x:0,z:-999,st:0});continue}const b={kind:'barracks',t,x:site.x,z:site.z,ry:site.ry,site,get st(){return site.st},got:site.got};s.list.push(b);if(site.st<last(b))s.now=b;else if(site.door)roadTo(b);continue}
   if(!SIZE[a[0]]||!a.slice(1,4).every(Number.isFinite))continue;const b={kind:a[0],t,x:a[1],z:a[2],ry:a[3],st:Math.max(0,Math.min(last({kind:a[0]}),a[4]|0)),got:a[5]&&typeof a[5]==='object'?{...a[5]}:{},cap:a[6],k:a[7]|0,road:Array.isArray(a[8])?a[8]:null,cells:[]};s.list.push(b);stand(b);if(b.st<last(b))s.now=b;else later.push([b,a[9]])}
  // stables first, so that the people who came with them exist before the houses they moved into
  for(const[b]of later)if(b.kind==='stable')openStable(b);for(const[b,who]of later)if(b.kind==='house'){const q=homeAt(b);for(const id of Array.isArray(who)?who:[]){const n=/^new(\d+)$/.exec(id);if(n&&t<2){if(+n[1]<NEW.length&&!S.some(q=>q.new.includes(+n[1])))arrive(s,b,+n[1],false)}else if(h.nights.person(id))h.nights.move(id,q)}}})}
// the player's own town begins, or somebody changes towns
function open(o){Object.assign(TOWN[2],o,{off:0});muster()}
function poach(id){const n=/^new(\d+)$/.exec(id);if(!n)return;for(const s of S)if(s.t<2&&s.new.includes(+n[1])){s.new.splice(s.new.indexOf(+n[1]),1);s.left=(s.left||0)+1}S[2].new.push(+n[1])}
return{open,poach,muster,maker,what,last,stagesOf,innOf,progress,pileSpot,visit,update,pass,save,load,near:near_,verb,use,page,fits,plot,start,S,TOWN,LIMIT,HOUSE,SIZE,sites,at,raise,put,lacks,done,next,lodgers,stand,pathFrom,shape,Y,busy:f=>!!f.crew||!!(f.staff&&h.hour()>=6&&h.hour()<18)||working()&&roles.has(f.id)&&!!S[roles.get(f.id)[0]].now}},{HANDS})})();
