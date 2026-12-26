// Timber yards. A place in the village where timber, branches and stone lie ready, so that the builders can build while other people fetch.
// Yard hands go out with a handcart, fell a tree or split stone, and bring the load home. One tree fills a cart. The crew in towns.js takes what it
// needs from here first, and only walks out to the woods itself when there is nothing left. All of it is really cut, really carried, and counted.
// In the player's town the yard is ordered from the builder and two villagers can be asked to work there. The other towns build one for themselves
// after the stable and the barracks, with a hand of their own.
// Yards(W, h). h: life, towns, nights, estate, econ, raided, find, pose, hero, hour, talking, fell, puff, snd, log, say, panel, close, count, give, take, name, save
const Yards=(()=>{
const T=THREE,{sin,cos,PI,random:R,min,max,floor,ceil,round,hypot,abs}=Math,{Kit,bend,box,cyl,shade,stoneG,C}=Models,OWN=2,JOB='yard hand';
const hash=(n,k)=>{const v=sin(n*127.1+k*311.7)*43758.5453;return v-floor(v)};
const world=(o,x,z)=>({x:o.x+x*cos(o.ry)+z*sin(o.ry),z:o.z-x*sin(o.ry)+z*cos(o.ry)});

// ---- who keeps the yards of the other towns
const HANDS={
 0:{id:'jory',name:'Jory Sedley, yard hand',s:1.03,look:{top:0x5a6a4a,sleeve:0xb0a284,leg:0x3a342e,apron:1,hair:0x8a5a2a,beard:0x8a5a2a,beardL:.07,skin:0xc8967a},idle:['One tree, one cart. It works out nicely.','Rolf takes it out as fast as I bring it in.','Mind the stack. It rolls.']},
 1:{id:'liv',name:'Liv Aasen, yard hand',s:1.01,look:{top:0x4a5f6a,sleeve:0xb8a888,leg:0x3f362e,apron:1,hair:0xd0b070,long:1,style:'braid',iris:0x4a6a8a,skin:0xd8ac90},idle:['Pine splits clean. Oak argues.','Boats or houses, it all starts on my cart.','Never take two trees that stand side by side.']},
 3:{id:'nabil',name:'Nabil Khoury, yard hand',s:1.02,look:{robe:1,top:0x8a7a5a,trim:0x5a6a4a,sash:0x5a4030,turban:0xa89468,beard:0x1a1210,beardL:.06,hair:0x1a1210,skin:0x8a5e44},idle:['Trees are few here. I thank each one.','Stone we have. Stone we always have.','Tariq asks for wood as if I could grow it on my head.']}};
Object.assign(BIO,{jory:'Thirties, easygoing, strong. Fells trees for Greywater and brings them home on a handcart, so that Rolf and his crew can get on with building.',liv:'Twenties, quick and tidy. Keeps the timber yard at Thornmere full for Ingrid and the builders. Leaves every wood standing thicker than people expect.',nabil:'Forties, patient, dry. Keeps the timber yard at Saffra, where trees are scarce, so he fetches more stone than wood.'});
Object.assign(CASTING,{jory:['bm_lewis',1.02],liv:['bf_emma',1.05],nabil:['bm_daniel',.95]});
Object.assign(VOICES,{jory:['rounded',.94,.8,2],liv:['airy',1.05,.9,1],nabil:['rounded',.88,.8,3]});
const any=(...l)=>()=>l[R()*l.length|0];
Object.assign(HELLO,{jory:any('Morning. Stand clear of the stack, would you?','Hello. If you hear a crack, step sideways.'),liv:any('Hello! Careful, there are splinters in everything.','Good day. Is it wood you want, or a chat?'),nabil:any('Peace. Sit on a log, they are all comfortable but one.','Welcome. Touch the stack and it will touch you back.')});

// ---- the building. Front to +z: a long open shed for the timber, a heap of stone, a sawhorse, and room for the carts
const STACK=[[-2.15,-2],[0,-2]],TWIGS=[2.2,-2],HEAP=[3.1,.85],HORSE=[-2.7,1.35],PARK=[[-.75,2.55],[.95,2.55]],SPOT={log:[-1,-.3],stick:[2.1,-.3],stone:[2.05,1.55]};
const SAW=[HORSE[0],HORSE[1]-.72];
const STAGES=[{n:'the footing',need:{stone:12,log:6}},{n:'the posts',need:{log:12}},{n:'the roof and the racks',need:{log:10,stick:14}}];
const solid=(x,z,st)=>st>1&&abs(x)<3.35&&z>-3.1&&z<-.95||st>2&&(hypot(x-HEAP[0],z-HEAP[1])<.95||abs(x-HORSE[0])<.85&&abs(z-HORSE[1])<.3||hypot(x+3.6,z-3.2)<.3);
const KIND=craft=>{const{shed,sign,tube,kits,join,slab}=craft.parts;return{r:4.8,step:4.6,bare:4.6,door:[0,4.3],what:'a timber yard',info:'Timber, branches and stone, ready for the builders. It wants two yard hands, who fetch it all with handcarts.',most:1,icon:'log',fade:2.9,slope:1.5,hands:2,stages:STAGES,solid,
 shape(b,st,g){const G=new T.Group(),o=kits(),{k}=o;slab(o,st,-3.2,3.2,-3,-1,g);if(st>1)shed(o,st===2?3:st+2,-3.4,3.4,-3.15,-.85,2.9,2.45,0x6a7a52,g,0);
  if(st<3){join(G,o);return G}
  // bearers for the stacks to lie on, and stakes that keep them from rolling
  for(const[X,Z]of[...STACK,TWIGS]){for(const e of[-.6,.6])k.add(box(1.75,.1,.12),shade(C.wood,1.3),X,g(X,Z+e)+.05,Z+e);for(const e of[-.93,.93])for(const f of[-.6,.6])k.add(cyl(.035,.045,1.15,7),shade(C.wood,1.6),X+e,g(X+e,Z+f)+.5,Z+f)}
  // the sawhorse, sawdust, and an axe left in the block
  {const[X,Z]=HORSE,y=g(X,Z);for(const e of[-.5,.5])for(const f of[-1,1])k.add(cyl(.035,.045,1.05,7),shade(C.wood,1.6),X+e,y+.42,Z+f*.02,f*.62);k.add(cyl(.11,.12,1.6,14),(x,Y,z)=>new T.Color(0x6a4b38).multiplyScalar(.8+.25*abs(sin(Math.atan2(x,z)*7))),X,y+.8,Z,0,0,PI/2);for(const e of[-1,1])k.add(new T.CircleGeometry(.11,14),0xc99d6c,X+e*.805,y+.8,Z,0,e*PI/2);for(let i=0;i<26;i++){const a=i*2.4,q=.11*Math.sqrt(i);k.add(box(.05,.02,.03),shade(0xd8b080,.85+hash(i,1)*.3),X+sin(a)*q,g(X+sin(a)*q,Z+.2+cos(a)*q)+.02,Z+.2+cos(a)*q,0,i)}}
  {const X=-3.6,Z=3.2,y=g(X,Z);k.add(bend(new T.CylinderGeometry(.27,.32,.5,18,3),v=>{const a=Math.atan2(v.x,v.z);v.x*=1+.05*sin(a*5);v.z*=1+.05*sin(a*5)}),(a,q,b)=>new T.Color(q>.23?0xc09a6c:0x5f4638).multiplyScalar(.85+.2*abs(sin(hypot(a,b)*60))),X,y+.22,Z).add(cyl(.016,.02,.62,8),0x8a6844,X+.16,y+.78,Z,0,0,-.5).add(bend(box(.2,.13,.035),v=>{v.y*=1-.35*(v.x/.2+.5)}),0x98a3a9,X+.0,y+.5,Z,0,0,-.5)}
  // a kerb of big stones round the heap
  for(let i=0;i<13;i++){const a=i/13*2*PI,X=HEAP[0]+sin(a)*.86,Z=HEAP[1]+cos(a)*.8;o.s.add(stoneG(.2,i%9),shade(0x8d8a94,.8+hash(i,3)*.35),X,g(X,Z)+.04,Z,0,i)}
  sign(k,3.35,3.35,g,0x4a4030,(k,X,y,z,f)=>{for(const[a,c]of[[-.13,-.07],[.13,-.07],[0,.14]])k.add(new T.CylinderGeometry(.115,.115,.03,18),0xd0a874,X+a,y+c,z,PI/2).add(new T.TorusGeometry(.07,.01,5,16),0x8a6040,X+a,y+c,z+f*.018).add(new T.TorusGeometry(.115,.016,5,18),0x6a4b38,X+a,y+c,z+f*.01)});
  join(G,o);return G}}};
// what is asked, and answered, when somebody is given the work
const ASK_='The timber yard needs somebody with strong arms.',HAIL='An axe, a cart and fresh air? Yes. The builders will not know what hit them.';
// where a hand who has nothing to fetch spends the day
const POSTS=[[...SAW,0,'saw','saw','saw'],[-1.2,-.25,PI,'pick'],[1.5,3.6,.3,'stand']];
const rota=(f,put,b)=>{if(!b)return false;for(const q of POSTS)put(b,...q);return true};

const make=(W,h)=>{
// CAP: the most of each kind the yard holds. TREE: what one tree gives, as for the crew. ROCK: a cartload of stone. BACK: how long a felled tree takes to grow back
const KIND_HANDS=2,CAP={log:60,stick:40,stone:40},KEYS=Object.keys(CAP),TREE={log:9,stick:7},ROCK=8,LOAD={log:4,stick:6,stone:4},BACK=W.DAY*21,THIN=.3,REACH=95,TOWNS=[0,1,2,3],WORD={log:['log','logs'],stick:['branch','branches'],stone:['stone','stones']};
const far=(a,b)=>hypot(a.x-b.x,a.z-b.z),near=(q,d)=>far(q,h.hero())<d,folk=id=>h.life().folk.find(f=>f.id===id),first=f=>f.name.replace(/^Old /,'').split(/[ ,]/)[0],END=['Goodbye.',0],and=l=>l.length>1?l.slice(0,-1).join(', ')+' and '+l[l.length-1]:l[0]||'';
const say=m=>and(KEYS.filter(k=>m[k]>=1).map(k=>`${floor(m[k])} ${WORD[k][m[k]>=2?1:0]}`))||'nothing',none=()=>({log:0,stick:0,stone:0}),S=t=>h.towns().S[t],mid=t=>h.towns().TOWN[t],yours=t=>(typeof Realm==='undefined'?t:Realm.owner(t))===OWN;
// one for each town. n: what is stored, out: what the builders have taken since the beginning, carts: one for each hand
const Y=TOWNS.map(t=>({t,n:none(),out:none(),carts:[],g:null,key:'',at:null,b:null}));
const built=t=>S(t)&&S(t).list.find(b=>b.kind==='timber'&&!b.down&&b.st>=STAGES.length)||null,has=t=>!!built(t);
// labourers from elsewhere, sent by whoever hires them (hands.js). They are not kept in the save here
let hired=[];const hands=t=>t===OWN?h.estate().open()?[...h.estate().workers('timber'),...hired].map(folk).filter(Boolean):[]:[folk(HANDS[t].id)].filter(Boolean);

// ---- the store. Nobody can take more than is there: what a builder is already on the way to fetch is spoken for
function add(y,m){for(const k of KEYS)if(m[k])y.n[k]=min(CAP[k]+TREE.log,y.n[k]+m[k]);draw(y)}
const promised=(y,k)=>mid(y.t).crew.reduce((n,id)=>{const f=folk(id),c=f&&f.crew;return n+(c&&c.src&&c.src.left===y.left&&c.src.left&&!c.load&&c.item===k?c.n:0)},0);
const spot=(y,k)=>y.at[k]||={...world(y.b,...SPOT[k]),s:.3,yard:1};
function store(s,k){const y=Y[s.t],b=built(s.t);if(!b||!(k in CAP))return null;fit(y,b);if(y.n[k]-promised(y,k)<LOAD[k])return null;const t=spot(y,k);if(s.bad&&s.bad.has(t))return null;
 if(!y.left){y.left={};for(const i of KEYS)Object.defineProperty(y.left,i,{enumerable:true,get:()=>y.n[i],set(v){v=max(0,v);y.out[i]+=max(0,y.n[i]-v);y.n[i]=v;draw(y)}})}return{t,left:y.left,near:1}}
const count=(t,k)=>has(t)?floor(Y[t].n[k]-promised(Y[t],k)):0;
function take(t,k,n){const q=max(0,min(n,count(t,k)));Y[t].n[k]-=q;draw(Y[t]);return q}
function put(t,k,n){if(!has(t))return 0;const y=Y[t],q=max(0,min(n,floor(CAP[k]-y.n[k])));y.n[k]+=q;draw(y);return q}
// the yard is coming down: everything goes on the pile beside it
function empty(t,to){const y=Y[t];for(const c of y.carts)for(const k of KEYS){y.n[k]+=c.load[k];c.load[k]=0}for(const k of KEYS){const n=floor(y.n[k]);if(n)to[k]=(to[k]||0)+n;y.n[k]=0}for(const f of h.life().folk)if(f.yd&&f.yd.y===y)drop(f);close(y);return to}
function close(y){if(y.g){W.scene.remove(y.g);bin(y.g);y.g=null}for(const c of y.carts)if(c.m){W.scene.remove(c.m.g);bin(c.m.g);c.m=null}y.carts=[];y.b=y.at=null;y.key=''}
const bin=m=>m.traverse(q=>{if(q.isMesh)q.geometry.dispose()});
function fit(y,b){if(y.b===b)return;close(y);y.b=b;y.at={}}

// what lies there, drawn as it is: every log in the stack is one or two of those counted
function draw(y){const b=y.b;if(!b)return;const on=near(b,100),key=[ceil(y.n.log/2),ceil(y.n.stick/3),ceil(y.n.stone/2)]+'';if(y.g)y.g.visible=on;if(!on||y.key===key&&y.g)return;y.key=key;if(y.g){W.scene.remove(y.g);bin(y.g)}const k=new Kit(true),Y0=W.height(b.x,b.z),g=(x,z)=>{const p=world(b,x,z);return W.height(p.x,p.z)-Y0},[a,c,d]=key.split(',').map(Number);
 for(let i=0;i<min(34,a);i++){const s=i%2,j=i>>1,row=j<6?0:j<11?1:j<15?2:3,q=[0,6,11,15][row],w=[6,5,4,3][row],[X,Z]=STACK[s],x=X+(j-q-(w-1)/2)*.27,u=g(X,Z)+.23+row*.225;k.add(cyl(.115,.13,1.85,10),shade(0x6a4b38,.8+hash(i,3)*.35),x,u,Z+(hash(i,4)-.5)*.1,PI/2);for(const e of[-1,1])k.add(new T.CircleGeometry(.112,12),shade(0xc79a68,.9+hash(i,5)*.2),x,u,Z+(hash(i,4)-.5)*.1+e*.93,0,e<0?PI:0)}
 for(let i=0;i<min(17,c);i++){const row=i<6?0:i<11?1:2,q=[0,6,11][row],w=[6,5,6][row],[X,Z]=TWIGS,x=X+(i-q-(w-1)/2)*.27,u=g(X,Z)+.2+row*.2;for(let j=0;j<6;j++){const v=j*1.05;k.add(cyl(.016,.026,1.5+hash(i,j)*.35,5),shade(0x6a5040,.75+hash(i*7+j,4)*.45),x+sin(v)*.065,u+cos(v)*.065,Z+(hash(i,j+9)-.5)*.2,PI/2,(hash(j,i)-.5)*.12)}k.add(new T.TorusGeometry(.1,.014,5,12),0xb9aa82,x,u,Z+.25)}
 for(let i=0;i<min(24,d);i++){const u=Math.sqrt((i%14)/14),v=i*2.4,r=u*(i<14?.66:.38),x=HEAP[0]+sin(v)*r,z=HEAP[1]+cos(v)*r;k.add(stoneG(.2+hash(i,1)*.06,i%9),shade(0x8d8096,.75+hash(i,7)*.4),x,g(x,z)+.1+(i<14?(1-u)*.12:.3+(1-u)*.12),z,0,i)}
 y.g=k.p.length?k.mesh():new T.Group();y.g.position.set(b.x,Y0,b.z);y.g.rotation.y=b.ry;W.scene.add(y.g)}

// ---- a handcart: two wheels, a bed with low sides, and two shafts to pull it by. The middle is over the axle
const D=1.62,made=new Map(),once=(k,f)=>{if(!made.has(k))made.set(k,f());return made.get(k).clone()};
function cartShape(){const g=new T.Group(),bed=new T.Group();g.add(bed);bed.add(once('bed',()=>{const k=new Kit(true);for(let i=0;i<5;i++)k.add(box(.17,.045,1.55),shade(C.plank,.85+(i%3)*.12),-.36+i*.18,.1,-.02);for(const e of[-1,1]){for(const z of[-.65,0,.6])k.add(cyl(.022,.028,.46,7),shade(C.wood,1.5),e*.46,.3,z);k.add(box(.035,.1,1.5),shade(C.plank,1),e*.47,.42,-.02).add(box(.035,.1,1.5),shade(C.plank,.85),e*.47,.24,-.02);k.add(new T.TubeGeometry(new T.CatmullRomCurve3([[.38,.06,-.7],[.38,.07,.7],[.33,.2,1.2],[.3,.42,1.66]].map(([x,y,z])=>new T.Vector3(e*x,y,z))),16,.028,7),shade(C.wood,1.7))}k.add(cyl(.03,.03,1.2,9),0x3b3a3c,0,0,0,0,0,PI/2).add(cyl(.022,.022,.62,8),shade(C.wood,1.8),0,.42,1.62,0,0,PI/2);return k.mesh()}));bed.position.y=.42;
 const ws=[-1,1].map(e=>{const w=new T.Group();w.add(once('wheel',()=>{const k=new Kit(true);k.add(new T.TorusGeometry(.38,.038,8,28),shade(C.plank,.8),0,0,0,0,PI/2).add(cyl(.08,.08,.15,12),shade(C.plank,.7),0,0,0,0,0,PI/2);for(let i=0;i<8;i++)k.add(cyl(.014,.02,.33,6),shade(C.plank,.95),0,cos(i*PI/4)*.19,sin(i*PI/4)*.19,i*PI/4);return k.mesh()}));w.position.set(e*.6,.42,0);g.add(w);return w});
 const on={wood:once('wood',()=>{const k=new Kit(true);for(let i=0;i<9;i++){const r=i<4?0:i<7?1:2,q=[0,4,7][r],w=[4,3,2][r],x=(i-q-(w-1)/2)*.21;k.add(cyl(.095,.105,1.75,9),shade(0x6a4b38,.85+hash(i,3)*.3),x,.23+r*.18,0,PI/2);for(const e of[-1,1])k.add(new T.CircleGeometry(.093,10),0xc09464,x,.23+r*.18,e*.882,0,e<0?PI:0)}for(let i=0;i<8;i++)k.add(cyl(.012,.022,1.5+hash(i,1)*.5,5),shade(0x6a5040,.8+hash(i,4)*.4),(hash(i,5)-.5)*.6,.72+hash(i,6)*.08,(hash(i,8)-.5)*.3,PI/2,(hash(i,7)-.5)*.3);return k.mesh()}),stone:once('stone',()=>{const k=new Kit(true);for(let i=0;i<15;i++){const u=Math.sqrt((i%10)/10),a=i*2.4;k.add(stoneG(.17,i%9),shade(0x8d8096,.75+hash(i,7)*.4),sin(a)*u*.3,.22+(i<10?0:.2),cos(a)*u*.55,0,i)}return k.mesh()})};
 for(const k in on){on[k].visible=false;bed.add(on[k])}return{g,bed,ws,on}}
const park=(y,i)=>{const p=world(y.b,...PARK[i%2]);return{x:p.x,z:p.z,cy:y.b.ry}};
const cartOf=(y,i)=>y.carts[i]||=(()=>{const p=park(y,i);return{i,...p,load:none(),m:null,lift:0}})();
// the end of the shafts, where somebody stands to pull
const shafts=c=>({x:c.x+sin(c.cy)*(D+.12),z:c.z+cos(c.cy)*(D+.12)});
function pull(c,f){const x0=c.x,z0=c.z,dx=f.x-c.x,dz=f.z-c.z,d=hypot(dx,dz)||1;if(d>9){c.x=f.x-sin(f.face)*D;c.z=f.z-cos(f.face)*D;c.cy=f.face;return}if(d>D){c.x+=dx/d*(d-D);c.z+=dz/d*(d-D)}c.cy=Math.atan2(f.x-c.x,f.z-c.z);c.lift=1;if(c.m)for(const w of c.m.ws)w.rotation.x+=hypot(c.x-x0,c.z-z0)/.42}
function drawCart(c,dt){const see=near(c,85);if(see&&!c.m){c.m=cartShape();W.scene.add(c.m.g)}if(!c.m)return;c.m.g.visible=see;if(!see)return;const g=c.m.g,s=sin(c.cy),k=cos(c.cy),y=W.ground(c.x,c.z),y1=W.ground(c.x+s*1.5,c.z+k*1.5);c.up=(c.up??0)+((c.lift?1:0)-(c.up??0))*min(1,dt*6);
 // level in somebody's hands, and down on its shafts when it is left standing
 g.position.set(c.x,y,c.z);g.rotation.set(0,c.cy,0);c.m.bed.rotation.x=(1-c.up)*.46-Math.atan2(y1-y,1.5);c.m.on.wood.visible=c.load.log>=1||c.load.stick>=1;c.m.on.stone.visible=c.load.stone>=1;c.lift=0}

// ---- where it comes from. Never more than three trees in ten may be down round a town, and gaps are not made wider while there is another tree to take
const woods=TOWNS.map(()=>null),hold=TOWNS.map(()=>({t:-1e9,v:0}));let clock=0;
const wood=t=>{const o=mid(t);if(!woods[t]||woods[t].x!==o.x||woods[t].z!==o.z)woods[t]={x:o.x,z:o.z,l:Wilds.wood.filter(q=>{const d=hypot(q.x-o.x,q.z-o.z);return d<REACH&&d>=o.wood})};return woods[t].l};
const bare=t=>{const l=wood(t);let n=0;for(const q of l)if(q.gone||q.dug)n++;return l.length?n/l.length:1},thin=t=>{const q=hold[t];if(clock-q.t>15){q.t=clock;q.v=bare(t)}return q.v>=THIN};
const dug=new Set();
function tree(y){const t=y.t,o=mid(t),H=h.home(),l=[];if(thin(t))return null;const w=wood(t),gap=w.filter(q=>q.gone||q.dug);for(const q of w){if(q.gone||q.held||q.dug||q.pitted||dug.has(q)||far(q,y.b)<9||H&&far(q,H)<13||W.stream(q.x,q.z)<5)continue;l.push([far(q,y.b),q])}l.sort((a,b)=>a[0]-b[0]);let best=null,bs=1e9;for(const[d,q]of l.slice(0,60)){const v=d+9*gap.filter(g=>far(g,q)<8).length;if(v<bs){bs=v;best=q}}return best}
function rock(y){const t=y.t,o=mid(t),ok=q=>!dug.has(q)&&!q.off&&!q.clr;let l=W.rocks.filter(r=>(!r.res||r.res==='stone')&&!(r.gone>0)&&far(r,o)<REACH&&far(r,o)>16&&ok(r));if(!t){const q=W.rocks.filter(r=>far(r,W.QUARRY)<11&&ok(r));if(q.length)l=q}if(!l.length)l=(y.rocks&&y.rocks.x===o.x?y.rocks.l:(y.rocks={x:o.x,l:Wilds.stones.filter(q=>q.s>.55&&far(q,o)>18&&far(q,o)<100).sort((a,b)=>far(a,y.b)-far(b,y.b)).slice(0,6)}).l).filter(ok);return l.length?l[R()*min(3,l.length)|0]:null}
// what the yard is shortest of, counting what is already on its way. The site that is being built comes first
function choose(y){const n={...y.n};for(const f of hands(y.t))if(f.yd&&f.yd.what)for(const k in f.yd.what)n[k]+=f.yd.what[k];const s=S(y.t).now,l=s&&!s.down?Object.fromEntries(h.towns().lacks(s)):{},fill=k=>(n[k]-(l[k]||0))/CAP[k],logs=n.log>=CAP.log?9:min(fill('log'),n.stick<LOAD.stick?0:9),stone=n.stone>=CAP.stone-ROCK/2?9:fill('stone');
 for(const k of logs<=stone?['log','stone']:['stone','log']){if((k==='log'?logs:stone)>=.93)continue;const src=k==='log'?tree(y):rock(y);if(src)return{src,what:k==='log'?{...TREE}:{stone:ROCK}}}return null}

// ---- the work, as a list of things to do one after another
const held=(f,k,...a)=>{if((f.m.tool?f.m.tool.userData.name:'')!==(k||'')||a.length)W.held(f.m.hand,k||undefined,...a)};
const beside=(p,r,to)=>{const a0=to?Math.atan2(to.x-p.x,to.z-p.z):0;for(let k=0;k<4;k++)for(let i=0;i<16;i++){const a=a0+(i%2?-1:1)*ceil(i/2)*.39,x=p.x+sin(a)*(r+k*.5),z=p.z+cos(a)*(r+k*.5);if(W.free(x,z))return{x,z}}return{x:p.x+sin(a0)*r,z:p.z+cos(a0)*r}};
const face=(f,p)=>{f.face=Math.atan2(p.x-f.x,p.z-f.z)},work=()=>{const q=h.hour();return q>=6.9&&q<16.4};
const knock=(f,p,v)=>{const d=far(p,h.hero());if(d<30)h.snd(170+R()*40,.1,'triangle',v*(1-d/30),70)};
const free=f=>!f.guest&&!f.bed&&!f.away&&!f.pack&&!f.errand&&!f.busy&&!f.toil&&!f.trip&&!f.crew&&!f.pit&&!f.haul&&!f.hidden&&!f.gone&&!f.lead&&!f.off_&&!f.law&&!(f.down>0)&&!(f.fall>0)&&!(f.flee>0)&&h.talking()!==f;
function home(y,f,c){const p=()=>park(y,c.i),b=y.b;return[{at:()=>shafts(c),r:.5},{at:()=>{const q=p();return{x:q.x+sin(q.cy)*(D+.1),z:q.z+cos(q.cy)*(D+.1)}},r:.45,pull:1,v:1.2,then(){Object.assign(c,p())}},
 {at:()=>world(b,PARK[c.i%2][0]+(c.i%2?1.1:-1.1),PARK[c.i%2][1]-.4),r:.5,look:c,act:'pick',secs:4,tool:c.load.stone?'rocks':'timber',then(){const l={...c.load};c.load=none();add(y,l);knock(f,c,.08);held(f);if(near(b,24)&&say(l)!==say(none()))h.log(`${first(f)} brings ${say(l)} into the yard.`,'b');h.save()}}]}
// the bare trunk on the ground beside its stump, while it is cut into lengths. half: when the first lengths are on the cart
function lie(q,s,by){const d=far(s,by)||1,x=(s.x-by.x)/d,z=(s.z-by.z)/d,mid=k=>({x:s.x+x*(1.9+k),z:s.z+z*(1.9+k)}),p=mid(0),side=e=>({x:p.x+z*e,z:p.z-x*e}),to=[side(.62),side(-.62)].find(o=>W.free(o.x,o.z));q.cut=to?{at:to,look:p}:{at:by,look:s};unlie(q);if(!near(p,90))return;
 const k=new Kit(true),y0=W.height(p.x,p.z),a=Math.atan2(x,z);for(let i=0;i<6;i++){const u=-1.35+i*.54;k.add(cyl(.17-i*.012,.18-i*.012,.5,12),shade(0x6a4b38,.85+hash(i,3)*.25),0,.16,u,PI/2);for(const e of[-1,1])k.add(new T.CircleGeometry(.165-i*.012,14),0xc79a68,0,.16,u+e*.252,0,e<0?PI:0)}for(let i=0;i<9;i++)k.add(cyl(.012,.024,1.1+hash(i,2)*.5,5),shade(0x6a5040,.8+hash(i,4)*.4),.55+hash(i,5)*.3,.05+hash(i,6)*.1,(hash(i,8)-.5)*1.4,PI/2,(hash(i,7)-.5)*.6);
 const g=q.trunk=k.mesh();g.position.set(p.x,y0,p.z);g.rotation.y=a;g.rotation.order='YXZ';g.rotation.x=-Math.atan2(W.height(p.x+x,p.z+z)-W.height(p.x-x,p.z-z),2);W.scene.add(g)}
const unlie=q=>{if(q.trunk){W.scene.remove(q.trunk);bin(q.trunk);q.trunk=null}};
function trip(y,f,c,q){const s=q.src,stone=!!q.what.stone,stop=beside(s,stone?2.6+(s.s||.3)*.5:3.4,y.b),by=beside(s,stone?1.25+(s.s||.3)*.5:1.15,stop),beat=(n,v)=>({every:n,hit(){knock(f,s,v);if(near(f,30))h.puff(s.x,W.height(s.x,s.z)+(stone?.5:1),s.z,stone?.1:.07)}}),side=()=>world({...c,ry:c.cy},-1.05,-.2),load=(m,tool)=>({at:side,r:.6,look:c,act:'pick',secs:3,tool,then(){for(const k in m)c.load[k]+=m[k]}});
 const out=[{at:()=>shafts(c),r:.5},{at:()=>stop,r:.6,pull:1,v:1.45,far:1}];
 if(stone)out.push({at:()=>by,r:.5,look:s,act:'rock',secs:22,tool:'pick',...beat(.95,.07),then(){q.src=null}},load({stone:ROCK/2},'rocks'),{at:()=>by,r:.5,look:s,act:'pick',secs:3},load({stone:ROCK/2},'rocks'));
 else out.push({at:()=>by,r:.5,look:s,act:'tree',secs:11,tool:'axe',...beat(1.05,.09),then(){s.held=0;q.src=null;h.fell(s,f)}},{at:()=>by,r:.9,look:s,act:'stand',secs:3,tool:'axe',then(){lie(q,s,by)}},{at:()=>q.cut.at,r:.5,get look(){return q.cut.look},act:'chop',secs:16,tool:'axe',...beat(1.6,.07)},load({log:5},'timber'),{at:()=>q.cut.at,r:.5,get look(){return q.cut.look},act:'pick',secs:2,then(){unlie(q)}},load({log:4,stick:TREE.stick},'timber'));
 return out}
function begin(f,y){let i=0;while(h.life().folk.some(o=>o.yd&&o.yd.y===y&&o.yd.c.i===i))i++;const c=cartOf(y,i),p=park(y,c.i),stray=far(c,p)>2.5||KEYS.some(k=>c.load[k]>0);let q=null;if(!stray&&!(q=choose(y)))return false;f.yd={y,c,i:0,t:0,n:0,src:q&&q.src,what:stray?{...c.load}:q.what,l:null};if(q&&!q.what.stone)q.src.held=1;f.yd.l=stray?home(y,f,c):null;if(q){f.yd.l=trip(y,f,c,f.yd)}
 f.busy=1;f.errand='yard';f.hidden=false;f.sat=false;f.wait=999;f.path=[];held(f);return true}
// whatever happens, nothing is lost: a cart that is left standing is fetched later with all that is on it
function drop(f){const q=f.yd;if(!q)return;unlie(q);if(q.src)q.src.held=0;f.yd=null;f.busy=0;f.errand=null;f.path=[];f.wait=4;f.at=undefined;held(f);if(f.gone||f.down>0||f.guest||f.bed)return;const j=f.jobs&&(f.jobs[f.ji||0]||f.jobs[0]);if(j){held(f,j[4]&&(j[5]||j[4])||f.held||undefined);f.path=h.find(j[0],j[1],.05,f.x,f.z)}}
function look(f,dt,act,o){f.t+=dt;const see=near(f,80);f.m.root.visible=see;if(see)h.pose(f.m,f.x,f.z,f.face,dt,{t:f.t,act,...o})}
// one step nearer. 1: there, -1: no way there. In a straight line where nobody could see it, round what is in the way when somebody can
function go(f,q,p,s,dt){const r=s.r||.5,d=far(f,p),v=s.v||1.45;if(!near(f,95)&&!near(p,95)||q.blind&&!near(f,85)){q.blind=1;f.path=q.path=[];if(d<=v*dt+r*.5){f.x=p.x;f.z=p.z;return 1}f.face=Math.atan2(p.x-f.x,p.z-f.z);f.x+=(p.x-f.x)/d*v*dt;f.z+=(p.z-f.z)/d*v*dt;return 0}q.blind=0;
 if(d<=r+.25&&!f.path.length)return 1;if(!q.path||f.path!==q.path||!f.path.length){if(q.n++>5)return d<r+1.4?1:-1;q.path=f.path=h.find(p.x,p.z,r,f.x,f.z);if(!f.path.length)return d<r+1.2?1:0}
 const x=f.x,z=f.z;h.life().walk(f,dt,v);if(hypot(f.x-x,f.z-z)<v*dt*.2)q.stuck=(q.stuck||0)+dt;else q.stuck=0;if(q.stuck>4){q.stuck=0;q.path=null}return 0}
function run(f,dt,talk){const q=f.yd,{y,c}=q;if(y.b!==built(y.t)||!y.b){drop(f);return false}if(h.raided(y.t)&&far(f,mid(y.t))<70){drop(f);return false}if(talk){face(f,h.hero());look(f,dt,'chat',{look:h.hero()});return true}
 const s=q.l[q.i];if(!s){if(q.back||!KEYS.some(k=>c.load[k]>0)&&far(c,park(y,c.i))<2.5){drop(f);return true}q.back=1;q.l=home(y,f,c);q.i=0;q.on=0;return true}
 if(!q.on){q.on=1;q.t=0;q.n=0;q.b=0;q.path=null;q.p=s.at();if(s.pull)held(f)}
 if(!q.there){if(!(s.pull&&!q.lifted&&(q.lifted=1))){const g=go(f,q,q.p,s,dt);
   if(g<0){if(s.far||!q.back&&s.look===q.src&&q.src){// there is no way to it: leave that one alone
     dug.add(q.src);q.src.held=0;q.src=null;q.back=1;q.l=home(y,f,c);q.i=0;q.on=0;return true}if(!near(f,16)||q.t>25){f.x=q.p.x;f.z=q.p.z}else{q.n=0;q.t+=dt;look(f,dt,'stand');return true}}
   if(s.pull)pull(c,f);if(g!==1&&g>=0){look(f,dt,s.pull?'haul':'',{free:1,look:near(f,4.5)?h.hero():null});return true}}else return true;q.there=1;q.t=0;if(s.look)face(f,s.look);if(s.act)held(f,s.tool)}
 if(s.act){look(f,dt,s.act);q.t+=dt;if(s.every){const was=floor(q.b);q.b+=dt/s.every;if(floor(q.b)!==was)s.hit()}if(q.t<s.secs)return true}
 if(s.then)s.then();if(!f.yd)return true;q.there=q.on=q.lifted=0;q.i++;return true}
function visit(f,dt,talk){if(f.yd)return run(f,dt,talk);return false}

// ---- every frame, and now and then
let tick=0;function staff(){for(const t of[0,1,3]){const b=built(t),f=folk(HANDS[t].id);if(b&&!f){const jobs=[];rota(null,(o,x,z,face,...a)=>{const p=world(o,x,z);jobs.push([p.x,p.z,Math.atan2(sin(o.ry+face),cos(o.ry+face)),...a])},b);const g=h.life().join({...HANDS[t],town:t,staff:1,jobs}),q=h.towns().innOf(t);if(q)h.nights().move(g.id,q)}else if(!b&&f){drop(f);h.life().leave(f)}}
 if(h.estate().open()&&!has(OWN)){for(const id of h.estate().workers('timber')){const f=folk(id);if(f){drop(f);h.estate().dismiss(f)}}hired=[]}}
function slow(){staff();for(const y of Y){const b=built(y.t);if(!b){if(y.b)close(y);continue}fit(y,b);draw(y);const s=S(y.t);if(s.bad)for(const k in y.at)if(R()<.02)s.bad.delete(y.at[k]);hands(y.t).forEach((f,i)=>{cartOf(y,i);if(!f.yd&&work()&&free(f)&&!h.raided(y.t)&&!h.unpaid(y.t)&&(f.rest_=(f.rest_||0)-1)<0)if(!begin(f,y))f.rest_=25})}}
function update(dt){clock+=dt;for(const y of Y)for(const c of y.carts)drawCart(c,dt);if((tick-=dt)<0){tick=1;slow()}}
// while you sleep they go on, at the pace of somebody who has to walk there and back
function pass(sec){staff();for(const y of Y){const b=built(y.t);if(!b)continue;fit(y,b);for(const f of h.life().folk)if(f.yd&&f.yd.y===y)drop(f);for(const c of y.carts)if(c){add(y,c.load);c.load=none();Object.assign(c,park(y,c.i))}if(h.unpaid(y.t))continue;const q=h.hour(),day=W.DAY/24;let on=0;for(let i=0;i<sec;i+=30){const k=((q-(sec-i)/day)%24+24)%24;if(k>=6.9&&k<17)on+=30}
  let n=on*hands(y.t).length;for(let i=0;i<80&&n>0;i++){hold[y.t].t=-1e9;const o=choose(y);if(!o)break;const e=far(o.src,y.b)*(1/1.45+1/1.2)+(o.what.stone?48:55);if(n<e&&R()>n/e)break;n-=e;if(!o.what.stone)Wilds.take(o.src,BACK);add(y,o.what)}}}

// ---- what you can see and do there
const E={kind:'lumber',name:'the timber yard',h:.9,r:1.2,reach:2.5},thing=TOWNS.map(t=>({...E,t}));
function near_(){const l=[];for(const y of Y){if(!y.b||!near(y.b,30))continue;const e=thing[y.t],p=world(y.b,...SPOT.log);e.x=p.x;e.z=p.z-0;l.push(e)}return l}
const verb=e=>e.kind==='lumber'?'Look over':'';
function doing(f){const q=f.yd;return!q?h.hour()<6.9||h.hour()>=17?'off for the night':'at the yard':q.back||KEYS.some(k=>q.c.load[k]>0)?q.what.stone?'bringing stone home':'bringing timber home':q.what.stone?'out for stone':'out for timber'}
function state(t){const l=hands(t);return`${l.length?`${and(l.map(f=>`${first(f)} is ${doing(f)}`))}.`:t===OWN?'Nobody works here yet. Ask one of your people to look after the yard.':''}${thin(t)?' Enough trees are down for now, so the woods are left alone until they have grown back.':''}`}
function use(e){const t=e.t,y=Y[t],own=yours(t),rows=[];for(const k of KEYS){const n=count(t,k),m=h.count(k),room=max(0,floor(CAP[k]-y.n[k]));rows.push({icon:k,name:h.name(k),info:k==='log'?'For frames, floors and roofs':k==='stick'?'For walls and thatch':'For footings and hearths',cost:`<em>${floor(y.n[k])} of ${CAP[k]}</em>`,off:!own||n<1,label:own?`Take ${max(1,min(5,n))}`:'Theirs',go:()=>{let i=0;while(i<5&&count(t,k)>0&&h.give(k,1)){take(t,k,1);i++}if(!i)h.log('Your pack is full to bursting.');h.save();use(e)}});if(m&&own)rows.push({icon:k,name:`Leave ${WORD[k][1]}`,info:`You are carrying ${m}`,cost:'',off:!room,label:room?`Leave ${min(m,room)}`:'Full',go:()=>{const q=put(t,k,min(h.count(k),room));h.take(k,q);h.save();use(e)}})}
 h.panel(`The timber yard at ${mid(t).name}`,`The builders take what they need from here first. ${state(t)} They have had ${say(y.out)} from it so far.`,[...rows,{icon:'key',name:'That is all',info:'',cost:'',label:'Close',go:()=>h.close()}])}
function offers(id){const t=TOWNS.find(t=>has(t)&&hands(t).some(f=>f.id===id)),l=t===undefined&&TOWNS.find(t=>has(t)&&mid(t).crew[0]===id);if(t!==undefined)return[['What is in the yard?',()=>h.say(`${say(Y[t].n).replace(/^./,c=>c.toUpperCase())}. ${thin(t)?'I have taken enough trees for a while. They need three weeks to come back, so it is stone for now.':Y[t].n.log>=CAP.log*.9?'It is full. I can sit down for once.':'I bring one tree to a cart, and never two that stand side by side.'}`,[END])]];
 return l!==false&&l!==undefined?[['Is the timber yard any use to you?',()=>h.say(Y[l].out.log+Y[l].out.stone>0?`Every day. We have had ${say(Y[l].out)} from it, and not one of my people had to walk to the woods for that.`:'It will be, as soon as there is something in it.',[END])]]:[]}
function page(){const l=TOWNS.filter(has);return l.length?`<div class="town"><h3>Timber yards</h3>${l.map(t=>`<p><b>${mid(t).name}</b>: ${say(Y[t].n)}. ${state(t)}</p>`).join('')}</div>`:''}

// for whoever fills the posts of the town: how many can work here, who does, and how badly it is needed (0 to 1)
const posts=()=>has(OWN)?[{key:'timber',want:KIND_HANDS,who:hands(OWN).map(f=>f.id)}]:[];
function send(key,f){if(key!=='timber'||!has(OWN))return false;if(f.town===OWN&&h.estate().E.who.some(w=>w[0]===f.id))h.estate().employ(f,'timber');else if(!hired.includes(f.id))hired.push(f.id);return true}
// whoever is let go finishes the trip they are on, and brings the load home
function dismiss(key,id){if(hired.includes(id)){hired=hired.filter(i=>i!==id);return}const f=folk(id);if(f&&h.estate().workers('timber').includes(id))h.estate().dismiss(f)}
const short=()=>{if(!has(OWN))return 0;const n=Y[OWN].n,s=S(OWN).now,l=s&&!s.down?Object.fromEntries(h.towns().lacks(s)):{};return W.clamp(1-min(...KEYS.map(k=>(n[k]-(l[k]||0))/CAP[k])),0,1)};

// ---- saving. A load on the road counts as brought home
const save=()=>Y.map(y=>[KEYS.map(k=>round(y.n[k]+y.carts.reduce((n,c)=>n+c.load[k],0))),KEYS.map(k=>round(y.out[k]))]);
function clear(){hired=[];for(const f of h.life().folk)if(f.yd){const q=f.yd;unlie(q);if(q.src)q.src.held=0;f.yd=null;f.busy=0;f.errand=null;f.path=[];held(f)}for(const y of Y){close(y);y.n=none();y.out=none();y.rocks=null}dug.clear();for(const q of hold)q.t=-1e9;tick=0}
function load(d){clear();if(Array.isArray(d))Y.forEach((y,t)=>{const q=d[t];if(!Array.isArray(q))return;KEYS.forEach((k,i)=>{y.n[k]=W.clamp(floor(+(q[0]||[])[i])||0,0,CAP[k]+TREE.log);y.out[k]=max(0,floor(+(q[1]||[])[i])||0)})});staff()}
// where a cart from a mining camp can stand to unload stone, if there is room for any
function unload(t){if(!has(t)||floor(CAP.stone-Y[t].n.stone)<1)return null;const b=Y[t].b||built(t),p=world(b,SPOT.stone[0],SPOT.stone[1]+1.1);return{x:p.x,z:p.z,to:world(b,...HEAP)}}
return{unload,CAP,Y,has,built,count,take,put,add:(t,m)=>add(Y[t],m),store,empty,hands,visit,update,pass,save,load,near:near_,verb,use,offers,page,bare,tree,rock,choose,begin,drop,doing,posts,send,dismiss,short,yours,wood,busy:f=>!!f.yd,tools:{go,look,beside,held,face,knock,free,spot:(t,k)=>world(Y[t].b||built(t),...SPOT[k])}}};
return Object.assign(make,{KIND,JOB,ASK:ASK_,HAIL,rota,STAGES,HANDS})})();
// walking between the shafts of a handcart: leaning into it, both hands low and a little behind
Motion.ACTS.haul=(P,t)=>{P.arm=[{at:[-.3,.86,-.04],wide:.35},{at:[.3,.86,-.04],wide:.35}];P.sp[0]+=.17;P.hr[0]+=.04;P.hd[0]-=.1};
