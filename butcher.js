// A butcher's shop for your own town. It is ordered from the builder like the craft workshops (workshops.js) and wants one person to run it.
// The meats are the ones the animals of this world give: venison, pork, mutton, goat and chicken. Dogs, and the beasts people ride, are nobody's supper.
// The butcher walks out to buy a sheep, a goat or a few hens and leads or carries them home to the pen, or goes hunting for deer and boar.
// The work itself is done indoors, out of sight. What comes out is hung on the rail, and people walk up and buy it. You can buy there too, and sell what you have hunted.
// Butcher(W, craft): craft is what Workshops gave. The butcher's is added to it in place, so estate.js need not know the difference.
const Butcher=(()=>{
const T=THREE,PI=Math.PI,R=Math.random,{sin,cos,abs,floor,hypot,min,max}=Math,{Kit,bend,box,cyl,cone,ball,lathe,shade,C,stoneG,HELD,at}=Models;
// pay: what you are given for one. ask: what one costs you. till: what the town gets from each sale. gives: cuts from one animal. beast: what is led home, load: how many, cost: for all of them
const MEAT={
 venison:{pay:5,ask:13,till:6,gives:3,short:'venison'},
 pork:{pay:5,ask:12,till:6,gives:3,short:'pork'},
 mutton:{pay:4,ask:9,till:5,gives:4,beast:'sheep',load:1,cost:11,short:'mutton'},
 goat:{pay:4,ask:8,till:5,gives:3,beast:'goat',load:1,cost:8,short:'goat'},
 chicken:{pay:3,ask:6,till:4,gives:2,uses:2,beast:'hen',load:4,cost:8,short:'chicken'}},KEYS=Object.keys(MEAT),CAP=8,LOW=3,WANT=.18;
Object.assign(ITEMS,{mutton:{n:'Raw mutton',d:'Cook it at any fire.',cook:'roastmutton'},roastmutton:{n:'Roast mutton',d:'Heals 12. Select to eat.',heal:12},
 goat:{n:'Raw goat',d:'Cook it at any fire.',cook:'roastgoat'},roastgoat:{n:'Roast goat',d:'Heals 11. Select to eat.',heal:11},
 chicken:{n:'Raw chicken',d:'Cook it at any fire.',cook:'roastchicken'},roastchicken:{n:'Roast chicken',d:'Heals 9. Select to eat.',heal:9}});
const p=(d,f)=>`<path d="${d}" fill="${f}"/>`,leg=(a,b)=>p('M20 4l6 6-4 3-5-5z','#e8dcc4')+p('M18 9q5 3 3 10-3 9-11 9-6-1-5-7 2-9 13-12z',a)+p('M16 13q2 3 0 8-2 4-6 4 0-9 6-12z',b),bird=(a,b)=>p('M5 19q0-9 11-9 10 0 11 7 0 9-12 9-10 0-10-7z',a)+p('M12 14q8-2 12 4-5 4-11 1z',b)+p('M24 20l5 4-2 3-6-4z',a)+p('M27 25l3 1-1 3-3-1z','#e8dcc4');
const SHOP={r:4.4,step:4.3,door:[-.3,3.3],what:'a butcher’s shop',name:'the butcher’s',job:'butcher',good:['cut of meat','cuts of meat'],cap:CAP*KEYS.length,icon:'mutton',counter:[1.95,1.5],
 info:'A shop with a pen behind it. The butcher keeps the town in meat, sells to you, and buys what you hunt.',stages:[{n:'the footing',need:{stone:12,log:5}},{n:'the frame',need:{log:10}},{n:'the walls',need:{stick:12,log:6,stone:5}},{n:'the roof',need:{log:10,stick:8}},{n:'the counter, the rail and the pen',need:{log:12,stick:8,ironbar:0}}],
 ask:'We need a butcher.',hail:'Somebody has to, and I am not squeamish. Tell the hens it is nothing personal.'};
delete SHOP.stages[4].need.ironbar;
Workshops.SHOP={...Workshops.SHOP,butcher:SHOP};Workshops.LIST=[...Workshops.LIST,'butcher'];Workshops.JOBS={...Workshops.JOBS,butcher:'butcher'};
Object.assign(Workshops.ICONS,{mutton:leg('#a8443f','#cf7a70'),roastmutton:leg('#80492a','#b07a44'),goat:leg('#8f3a34','#b5605a'),roastgoat:leg('#6e3f26','#9c6a3c'),chicken:bird('#e6bfa4','#f3d8c4'),roastchicken:bird('#b06f34','#d59a55')});

// ---- things to hold, and the work at the block
HELD.cleaver=()=>new Kit().add(cyl(.014,.018,.16,8),0x6a4630,0,.02,0).add(box(.12,.2,.008),0xaab4ba,.03,.19,0).add(box(.02,.2,.004),0xdfe6ea,.098,.19,0);
HELD.huntbow=()=>{const k=new Kit(true);for(const e of[-1,1])k.add(bend(cyl(.008,.016,.6,8,10),v=>{const t=(v.y*e+.3)/.6;v.z-=.13*t*t}),0x6a4428,0,e*.33,0);k.add(cyl(.0025,.0025,1.22,4),0xd8cfba,0,0,-.13).add(cyl(.02,.02,.13,9),0x3a2418,0,0,0);return k};
// what comes home from a hunt, wrapped in cloth
HELD.game=()=>{const k=new Kit(true);k.add(bend(cyl(.13,.1,.66,16,8),v=>{const q=1+.07*sin(v.y*24)+.04*sin(v.x*30+v.z*20);v.x*=q;v.z*=q}),0xb09a74,0,-.1,.02,.25);for(const y of[-.24,-.02,.17])k.add(new T.TorusGeometry(.125,.011,6,18),0x5a4030,0,y-.06,.02-y*.2,PI/2+.25);return k};
HELD.joint=()=>{const k=new Kit(true);joint(k,0,-.02,.05,'mutton',.9);return k};
// a wicker carrier with a few heads looking out of it
HELD.coop=()=>{const k=new Kit(true).add(lathe([[.02,-.44],[.17,-.43],[.21,-.28],[.19,-.14],[.17,-.14]],18),(x,y,z)=>new T.Color(0xa58454).multiplyScalar(.78+.25*abs(sin(y*60)*cos(Math.atan2(x,z)*9)))).add(new T.TorusGeometry(.17,.013,5,16,PI),0x7a5a36,0,-.15,0);for(let i=0;i<3;i++){const X=sin(i*2.1)*.08,Z=cos(i*2.1)*.08,c=[0xb9a08c,0x8a5a3e,0xd8d0c4][i];k.add(cyl(.025,.04,.12,8),c,X,-.1,Z).add(ball(.034,9,7),c,X,-.03,Z).add(cone(.011,.04,6),0xe0a040,X,-.035,Z+.045,PI/2).add(ball(.014,7,5),0xc03a3a,X,.005,Z)}return k};
Motion.ACTS.cleave=(P,t)=>{const hit=Motion.ACTS.hammer(P,t*.8);P.arm[0]={at:[-.2,1,.5],wide:.8};P.hd[0]=.42;return hit};

// one joint hanging from (x, y, z), or a bird lying there
const TONE={venison:[0x74262a,0x9a4a44],pork:[0xd0837a,0xe8b8aa],mutton:[0x9c423d,0xd8b4a0],goat:[0x86342f,0xb8806e]};
function joint(k,x,y,z,kind,s=1,ry=0){const[a,b]=TONE[kind],w={venison:1,pork:1.18,mutton:.95,goat:.8}[kind]*s,l={venison:.46,pork:.36,mutton:.42,goat:.42}[kind]*s,M=at(x,y,z,ry);
 k.add(cyl(.004,.004,.09,5),0x3a3d44,0,.04,0,0,0,0,1,1,1,M).add(cyl(.013*s,.017*s,.12*s,8),0xe8dcc4,0,-.05*s,0,0,0,0,1,1,1,M).add(ball(.021*s,8,6),0xf0e6d0,0,.005,0,0,0,0,1,1,1,M);
 k.add(bend(new T.SphereGeometry(1,20,18),v=>{const t=(1-v.y)/2,q=.25+.85*Math.pow(t,.8);v.set(v.x*.1*w*q*1.1+.012*sin(t*5),v.y*l*.5,v.z*.075*w*q*1.1)}),(X,Y,Z)=>new T.Color(a).lerp(new T.Color(b),Math.max(0,sin(Y*26+X*18+sin(Z*30)))**3*.7+(kind==='pork'&&Z<0?.4:0)),0,-.09*s-l*.5,0,0,0,0,1,1,1,M)}
function fowl(k,x,y,z,ry){const M=at(x,y,z,ry);k.add(bend(ball(1,16,12),v=>v.set(v.x*.075,v.y*.062+(v.z>0?.008:0),v.z*.115)),(X,Y,Z)=>new T.Color(0xe4bc9e).multiplyScalar(.9+.12*sin(Z*40)),0,.06,0,0,0,0,1,1,1,M);for(const e of[-1,1])k.add(bend(ball(1,10,8),v=>v.set(v.x*.03,v.y*.032,v.z*.06)),0xdcae90,e*.055,.06,.07,-.3,e*.25,0,1,1,1,M).add(cyl(.008,.01,.07,6),0xe0a860,e*.045,.085,.14,PI/2-.3,0,0,1,1,1,M)}
// cuts laid out on the counter
function slab(k,x,y,z,kind,i){const[a,b]=TONE[kind];k.add(bend(cyl(.075,.078,.03,16),v=>{v.x*=1.25+.12*sin(v.z*40+i)}),a,x,y+.017,z,0,i*.7).add(bend(new T.TorusGeometry(.078,.011,6,20),v=>{v.x*=1.25}),b,x,y+.024,z,PI/2,0,-i*.7).add(cyl(.013,.013,.034,8),0xeee2cc,x+.02,y+.019,z+.01)}

// ---- the pen, in the shop's own measure
const PEN={x0:.55,x1:3.05,z0:-3.1,z1:-.75},GATE=[3.05,-1.45];
const SPOT={pen:[3.75,-1.45,-PI/2,'pick',4],door:[-1.55,1.6,PI,'stand',6],block:[1.05,.1,0,'cleave',24,'cleaver'],rail:[2.15,.3,PI,'hang',5],mind:[2.1,.62,0,'stand']},HUT=[-1.55,-.8,1.7];
const PAWS=[...Object.values(SPOT),[SHOP.counter[0],SHOP.counter[1]+.85]],PROPS=[[1.05,.85,.28],[1.45,1.5,.32],[2.45,1.5,.32],[3.55,.35,.3],[-3.15,.75,.38]];
const solid=(X,Z,st)=>{if(st<1)return false;if(hypot(X-HUT[0],Z-HUT[1])<1.95)return true;if(st<5)return false;if(X>PEN.x0-.3&&X<PEN.x1+.25&&Z>PEN.z0-.3&&Z<PEN.z1+.25)return true;return PROPS.some(q=>hypot(X-q[0],Z-q[1])<q[2]+.12)&&!PAWS.some(q=>hypot(X-q[0],Z-q[1])<.7)};

return(W,craft)=>{
const base={...craft},x=base.x,{h,world,E,built}=x,{shed,table,sign,tub,hut,slab:floorSlab,tube,kits,join}=base.parts;for(const k of['mutton','roastmutton','goat','roastgoat','chicken','roastchicken'])Worth.SHELF[k]='food';
function shape(b,st,g){const G=new T.Group(),o=kits(),{k,c}=o;hut(G,st,HUT[0],HUT[1],{cap:0x8a3f34,r:1.7,h:2.3,H:3.2,lean:.6,clutter:0,p:2.7});floorSlab(o,st,.5,3.4,-.35,2,g);shed(o,st,.4,3.5,-.5,1.95,2.75,2.35,0x9a4a3a,g,0);if(st<5){join(G,o);return G}
 // the pen: rails on posts, a gate, straw, and something to drink
 const Q=[[PEN.x0,PEN.z0],[PEN.x1,PEN.z0],[PEN.x1,PEN.z1],[PEN.x0,PEN.z1]];Q.forEach(([a,z],i)=>{const[a1,z1]=Q[(i+1)%4],n=2;for(let j=0;j<n;j++){const u=j/n,X=a+(a1-a)*u,Z=z+(z1-z)*u,X2=a+(a1-a)*(u+1/n),Z2=z+(z1-z)*(u+1/n),y=g(X,Z),y2=g(X2,Z2);k.add(bend(cyl(.05,.065,1.25,8),v=>{v.x+=.025*sin(v.y*4+i)}),shade(C.wood,1.45),X,y+.4,Z,0,i);for(const q of[.25,.55,.86])k.add(tube([[X,y+q,Z],[(X+X2)/2,(y+y2)/2+q+.03*sin(i*3+q*9+j),(Z+Z2)/2],[X2,y2+q,Z2]],.03,6),shade(C.wood,1.5+.25*sin(j+q*20)))}});
 {const y=g(...GATE);for(const e of[-.42,.42])k.add(cyl(.045,.055,1.35,8),shade(C.wood,1.7),GATE[0]+.05,y+.5,GATE[1]+e);k.add(box(.04,.07,.95),0x9a7248,GATE[0]+.1,y+.92,GATE[1]).add(box(.04,.07,.95),0x9a7248,GATE[0]+.1,y+.3,GATE[1]).add(box(.03,.07,1.05),0x8a6440,GATE[0]+.1,y+.61,GATE[1],.62)}
 for(let i=0;i<90;i++){const X=PEN.x0+.2+x.hash(i,1)*2.1,Z=PEN.z0+.2+x.hash(i,2)*1.95;k.add(cyl(.006,.006,.2+x.hash(i,3)*.15,3),shade(0xd0b468,.8+x.hash(i,4)*.4),X,g(X,Z)+.02,Z,PI/2,i*2.4)}
 {const X=1.2,Z=-2.85,y=g(X,Z);k.add(box(.9,.2,.3),0x7a5a40,X,y+.14,Z).add(box(.8,.02,.2),0x4f7f92,X,y+.235,Z)}
 // the block, the counter with its cloth, and the rail to hang things on
 {const[X,Z]=PROPS[0],y=g(X,Z);k.add(bend(new T.CylinderGeometry(.29,.33,.86,20,3),v=>{const a=Math.atan2(v.x,v.z);v.x*=1+.05*sin(a*5);v.z*=1+.05*sin(a*5)}),(a,q,b)=>new T.Color(q>.42?0xc09a6c:0x7a5a42).multiplyScalar(.85+.2*abs(sin(hypot(a,b)*60))),X,y+.43,Z)}
 const[X,Z]=SHOP.counter,top=table(k,X,Z,2.3,.62,.8,g,0xa07c56);c.add(bend(new T.PlaneGeometry(2.1,.36,40,5),v=>{v.z+=.02*sin(v.x*16)}),(a,b)=>new T.Color(floor((a+3)*7)&1?0x9a3a34:0xd8c8a8),X,top-.2,Z+.33);k.add(box(2,.025,.46),0xc8a878,X,top+.005,Z);
 {const y=g(2,-.2);k.add(tube([[.5,y+2.02,-.2],[2,y+1.98,-.2],[3.4,y+2.02,-.2]],.035,12,8),0x4a4d55);for(const e of[.5,3.4])k.add(cyl(.04,.05,2.1,8),shade(C.wood,1.5),e,g(e,-.2)+1,-.2)}
 tub(k,PROPS[3][0],g(3.55,.35),PROPS[3][1],.75,0x4f7f92);tub(k,PROPS[4][0],g(-3.15,.75),PROPS[4][1],.95,0xe6ddcc);for(let i=0;i<4;i++)k.add(bend(ball(.17,12,9),v=>{v.y*=.8}),0xd8c8a4,-3.0+(i%2)*.32,g(-3,1.6)+.12+(i>>1)*.2,1.6);
 sign(k,-.55,2.75,g,0x4a2a26,(k,a,y,z,f)=>{k.add(bend(ball(1,16,12),v=>v.set(v.x*.2,v.y*.12,v.z*.03)),0xe8b8aa,a,y,z).add(bend(ball(1,12,9),v=>v.set(v.x*.085,v.y*.075,v.z*.03)),0xe8b8aa,a+.2,y+.02,z).add(cone(.03,.07,6),0xd0988a,a+.19,y+.1,z,0,0,-.3);for(const e of[-.12,-.05,.07,.13])k.add(box(.028,.11,.02),0xd0988a,a+e,y-.13,z);k.add(new T.TorusGeometry(.035,.009,5,12,5),0xe8b8aa,a-.21,y+.05,z)});
 join(G,o);G.meats={};KEYS.forEach((m,n)=>{G.meats[m]=[0,1,2].map(i=>{const q=new Kit(true);if(m==='chicken')for(const e of[0,1])fowl(q,X+.62+(i%3)*.17,top+.02,Z-.12+e*.27,.2*(i-1)+PI*e);else{const u=.72+(n*3+i)*.232;joint(q,u,g(2,-.2)+1.96,-.2,m,.98+.12*x.hash(i,n),.3*sin(i*3+n));if(i<2)slab(q,X-.95+n*.38,top+.02,Z-.12+i*.25,m,i+n)}const a=q.mesh();a.visible=false;G.add(a);return a})});return G}
const KIND={r:SHOP.r,step:SHOP.step,bare:SHOP.r-.3,door:SHOP.door,what:SHOP.what,info:SHOP.info,most:1,icon:SHOP.icon,fade:2.9,stages:SHOP.stages,solid,shape};

// ---- what there is. c: cuts for sale. p: animals in the pen. g: game brought home and not yet cut up
const zero=l=>Object.fromEntries(l.map(k=>[k,0])),blank=()=>({c:zero(KEYS),p:{sheep:0,goat:0,hen:0},g:{venison:0,pork:0},due:0}),mine=()=>{base.of('smithy');return E().wares.butcher||=blank()},shop=()=>built('butcher')[0];
const cuts=()=>shop()?KEYS.reduce((a,k)=>a+mine().c[k],0):0,coins=n=>`${n} coin${n===1?'':'s'}`,keeper=()=>{const w=E().who.find(w=>w[1]==='butcher');return w&&x.folk(w[0])||null},first=f=>f.name.replace(/^Old /,'').split(/[ ,]/)[0];
const earn=n=>x.earn?x.earn(n,'market'):(E().purse=min(TILL,E().purse+n)),pay=n=>x.pay?x.pay(n,'stuff'):(E().purse=max(0,E().purse-n));
const show=()=>{const b=shop();if(b&&b.m&&b.m.meats)for(const k of KEYS)b.m.meats[k].forEach((m,i)=>m.visible=mine().c[k]>i*CAP/3)};

// ---- the day's work
const put=(b,q,o={})=>{const w=world(b,q[0],q[1]);return{x:w.x,z:w.z,face:Math.atan2(sin(b.ry+q[2]),cos(b.ry+q[2])),act:q[3],secs:q[4],tool:q[5],exact:1,...o}};
const WAYS=[[-2,208],[30,322],[122,279],[2,216]],away=()=>{const q=h.hero(),l=WAYS.filter(w=>hypot(w[0]-q.x,w[1]-q.z)>80);return l.length?l[R()*l.length|0]:null};
// how many of a kind are waiting to be cut up, and what to see to next: what is here already before what has to be fetched, and the shortest first
const waits=k=>{const M=MEAT[k],w=mine();return M.beast?floor(w.p[M.beast]/(M.uses||1)):w.g[k]},wanted=()=>{const w=mine(),l=KEYS.filter(k=>w.c[k]<=LOW).map(k=>[k,(waits(k)>0?0:9)+w.c[k]+R()*.5]);return l.sort((a,b)=>a[1]-b[1]).map(q=>q[0])};
const bring=k=>{const M=MEAT[k],w=mine();if(M.beast){pay(M.cost);w.p[M.beast]+=M.load}else w.g[k]+=2},cut=k=>{const M=MEAT[k],w=mine(),b=shop();if(!b||waits(k)<1)return 0;if(M.beast)w.p[M.beast]-=M.uses||1;else w.g[k]--;const n=min(M.gives,CAP-w.c[k]);w.c[k]+=n;b.made=(b.made||0)+n;show();return n};
let led=null,out='';// the animal at the butcher's heels, and the kind whose animal is out of the pen
function task(f){const b=shop();if(!b)return[];const w=mine();w.short=0;led=null;out='';
 for(const k of wanted()){const M=MEAT[k];if(waits(k)>0){const own=f;
   return[...(M.beast?[put(b,SPOT.pen,{then(){const q=world(b,GATE[0]-.3,GATE[1]);out=M.beast;if(M.beast!=='hen')follow(M.beast,own,q)}}),]:[]),put(b,SPOT.door,{tool:M.beast==='hen'?'coop':undefined,then(){led=null}}),put(b,SPOT.block,{fx:(f,dt,hit)=>{if(hit&&!f.chopped&&x.near(f,16)){h.sfx.tone(150+R()*20,.2,.08,{to:85});h.sfx.hiss('bandpass',900+R()*200,1.2,.1,.05)}f.chopped=hit}}),put(b,SPOT.rail,{tool:'joint',then(){out='';cut(k)}})]}
  if(M.cost&&E().purse<M.cost){w.short=1;continue}
  const g=away();if(!g)return[];const hunt=!M.beast,own=f;
  return[{x:g[0],z:g[1],face:0,act:'stand',secs:1,tool:hunt?'huntbow':undefined,gone:hunt?70:40,loose:1,then(){if(M.beast&&M.beast!=='hen')follow(M.beast,own,g&&{x:g[0],z:g[1]})}},hunt?put(b,SPOT.door,{act:'pick',secs:4,tool:'game',then(){bring(k)}}):put(b,SPOT.pen,{tool:M.beast==='hen'?'coop':undefined,then(){led=null;bring(k)}})]}
 return[]}
function rota(f,put2){const[X,Z]=SPOT.mind;put2(shop(),X,Z,0,'stand');put2(shop(),2.5,.62,0,'wipe');put2(shop(),SHOP.door[0]+.2,SHOP.door[1]-.5,1.2,'sweep','broom');put2(shop(),SHOP.door[0]+.6,SHOP.door[1]+.5,.3,'chat');return true}

// ---- buying. Meat is food, so whoever buys some needs that much less from the market
const buyers=new Set(),best=()=>KEYS.filter(k=>mine().c[k]>0).sort((a,b)=>mine().c[b]-mine().c[a]);
function sell(n=1){const w=mine(),e=E();let m=0;while(m<n){const l=best();if(!l.length)break;const k=l[R()*min(3,l.length)|0];w.c[k]--;earn(MEAT[k].till);m++}w.due=max(0,w.due-m);e.due=max(0,(e.due||0)-m);show();return m}
function hourly(q,seen,n){if(q<8||q>=18||!shop())return;const w=mine();w.due=min(6,w.due+n*WANT/10);if(w.due<1||!cuts())return;const c=min(3,floor(w.due));if(!seen)return void sell(c);
 for(const f of buyers)if(!f.toil||f.gone)buyers.delete(f);if(buyers.size>1)return;const f=x.mine().filter(f=>!x.busy(f)&&!f.guest&&!f.bed&&!f.serve&&!f.child&&!f.toil&&!f.hidden&&!(f.down>0)).sort(()=>R()-.5)[0];if(!f)return;const[X,Z]=SHOP.counter,o=x.L().nights.homeOf(f.id),d=o&&o.step;buyers.add(f);
 f.toil=[put(shop(),[X+(R()-.5)*1.2,Z+.9,PI,'pick',4,'basket'],{then(){sell(c)}}),...(d?[{x:d.x,z:d.z,face:(o.ry||0)+PI,act:'pick',secs:2,tool:'basket'}]:[])]}
// while you sleep the same work is done, an hour at a time
function night(q){if(q<7||q>=17.5||!shop()||!keeper())return;for(const k of wanted()){if(waits(k)>0)return void cut(k);if(MEAT[k].cost&&E().purse<MEAT[k].cost)continue;return void bring(k)}}

// ---- the animals themselves. They are only drawn while somebody is near enough to see them
const pool={sheep:[],goat:[],hen:[]},MAKE={sheep:i=>Models.sheep(.86+.08*(i%2),[0xd9d0bf,0xcfc4b0][i%2]),goat:i=>Models.deer({goat:1,s:.52,c:[0x7a5238,0xb8a68c][i%2],pale:[0xb09070,0xe0d8c8][i%2]}),hen:i=>{const m=W.hen([0xb9a08c,0x8a5a3e,0xd8d0c4,0x5a4640][i%4]);m.root.scale.setScalar(1.15);return m}};
const beastOf=(t,i)=>pool[t][i]||(pool[t][i]=(()=>{const m=MAKE[t](i);W.scene.add(m.root);return{m,t:R()*9,wait:R()*3,go:0,face:R()*6,u:null}})()),hide=()=>{for(const t in pool)for(const a of pool[t])if(a)a.m.root.visible=false};
function follow(t,f,q){led={t,f,x:q.x,z:q.z,face:f.face,trail:[[f.x,f.z],[q.x,q.z]]}}
function lead(dt){const l=led;if(!l)return;const f=l.f;if(!f.toil||f.down>0||f.flee>0||f.gone){led=null;out='';return}const a=beastOf(l.t,2),tr=l.trail;if(hypot(tr[0][0]-f.x,tr[0][1]-f.z)>.25){tr.unshift([f.x,f.z]);if(tr.length>12)tr.pop()}
 const to=tr[min(tr.length-1,6)],d=hypot(to[0]-l.x,to[1]-l.z);if(d>8){l.x=to[0];l.z=to[1]}else if(d>.08&&hypot(f.x-l.x,f.z-l.z)>1.15){const v=min(d,max(1.4,d*1.8)*dt);l.face=Math.atan2(to[0]-l.x,to[1]-l.z);l.x+=sin(l.face)*v;l.z+=cos(l.face)*v}
 const on=!f.hidden&&x.near(l,80);a.m.root.visible=on;if(on)h.beast(a.m,l.x,l.z,l.face,dt,0,{turn:4})}
function hop(a,q,dt,v){const r=a.m.root;r.position.set(q.x,W.ground(q.x,q.z),q.z);const t=a.face+(shop()?shop().ry:0)-r.rotation.y;r.rotation.y+=Math.atan2(sin(t),cos(t))*min(1,dt*8);a.ph=(a.ph||0)+v*dt*18;a.m.legs.forEach((l,i)=>{const s=sin(a.ph+i*PI)*(v?1:0);l.up.rotation.x=s*.6;l.low.rotation.x=max(0,-s)*.9});a.pk=(a.pk||0)+((!v&&sin(a.t*.9)>-.1?1:0)-(a.pk||0))*min(1,dt*5);a.m.b.rotation.x=a.pk*.45;a.m.head.rotation.x=a.pk*(1.25+.35*max(0,sin(a.t*11)));a.m.head.position.y=.26-a.pk*.05}
let call=8;function pen(dt){const b=shop(),on=b&&b.m&&x.near(b,60),w=on&&mine(),dark=h.hour()<5.5||h.hour()>20.5,all=[];for(const t in pool){const n=on?max(0,w.p[t]-(out===t?t==='hen'?2:1:0)):0;for(let i=0;i<min(n,t==='hen'?6:2);i++){const a=beastOf(t,i);a.kind=t;all.push(a)}pool[t].forEach((a,i)=>{if(!(led&&led.t===t&&i===2&&t!=='hen'))a.m.root.visible=i<n&&(t==='hen'||i<2)})}
 const M=t=>t==='hen'?.25:.62;for(const a of all){const m=M(a.kind);a.t+=dt;a.wait-=dt;if(!a.u)a.u=[PEN.x0+m+R()*(PEN.x1-PEN.x0-2*m),PEN.z0+m+R()*(PEN.z1-PEN.z0-2*m)];let v=0;if(!dark&&a.wait<0){a.wait=3+R()*7;a.go=.6+R()*1.4;a.face+=(R()-.5)*3}
  if(a.go>0){a.go-=dt;v=a.kind==='hen'?.5:.45;const X=a.u[0]+sin(a.face)*v*dt,Z=a.u[1]+cos(a.face)*v*dt,gap=o=>max(.3,M(a.kind)+M(o.kind)-.3),ok=X>PEN.x0+m&&X<PEN.x1-m&&Z>PEN.z0+m&&Z<PEN.z1-m&&all.every(o=>o===a||!o.u||hypot(o.u[0]-X,o.u[1]-Z)>gap(o)||hypot(o.u[0]-X,o.u[1]-Z)>hypot(o.u[0]-a.u[0],o.u[1]-a.u[1]));if(ok)a.u=[X,Z];else{v=0;a.go=0;a.face=Math.atan2((PEN.x0+PEN.x1)/2-a.u[0],(PEN.z0+PEN.z1)/2-a.u[1])+(R()-.5)*1.4;a.wait=.5+R()}}
  const q=world(b,...a.u);if(a.kind==='hen')hop(a,q,dt,v);else h.beast(a.m,q.x,q.z,a.face+b.ry,dt,0,{turn:2.5,lie:dark?1:0,down:!v&&!dark&&sin(a.t*.4)>.1?1:0})}
 if(all.length&&!dark&&(call-=dt)<0){call=14+R()*26;const a=all[R()*all.length|0],q=world(b,...a.u);if(x.near(q,26)&&typeof CALLS==='object')h.cry(a.kind==='hen'?'cluck':'baa',q.x,q.z,a.kind==='goat'?1.25:1)}}
function update(dt){lead(dt);pen(dt)}

// ---- for you: what hangs there, and what you have brought
let thing=null;function near(){const b=shop();if(!b)return[];if(!thing||thing.b!==b)thing={...world(b,SHOP.counter[0],SHOP.counter[1]+.1),kind:'shop',shop:'butcher',name:SHOP.name,h:.45,r:1,reach:2.1,b};return[thing]}
function trade(k,n,way){const w=mine(),M=MEAT[k];if(way<0){if(w.c[k]<1||h.count('coins')<M.ask)return'';if(!h.give(k,1))return'Your pack is full.';h.take('coins',M.ask);w.c[k]--;earn(M.till);show();h.save();return`You buy a piece of ${M.short} for ${coins(M.ask)}.`}
 const q=min(n,h.count(k),CAP-w.c[k],floor(E().purse/M.pay));if(q<1)return'';if(!h.give('coins',q*M.pay))return'You have nowhere to put the coins.';h.take(k,q);pay(q*M.pay);w.c[k]+=q;show();h.sfx.bench();h.save();return`You sell ${q===1?'a piece':q+' pieces'} of ${M.short} for ${coins(q*M.pay)}.`}
function panel(say){const w=mine(),f=keeper(),have=KEYS.filter(k=>h.count(k)>0),n=cuts(),rows=[];
 const sells=have.map(k=>{const M=MEAT[k],c=h.count(k),q=min(c,CAP-w.c[k],floor(E().purse/M.pay)),why=!f?'There is no butcher here to buy it':w.c[k]>=CAP?'The rail is full of it already':q<1?'The town has no money to pay for it':q<c?`Room or money for ${q} of your ${c}`:`You have ${c}`;return{k,q:f?q:0,row:{icon:k,name:h.name(k),info:why,cost:`<em class="ok">${coins(M.pay)}</em> each`,off:!f||q<1,label:q>1?`Sell ${q}`:'Sell',go:()=>panel(trade(k,q,1))}}});rows.push(...sells.map(s=>s.row));
 for(const k of KEYS){const M=MEAT[k],c=w.c[k],rich=h.count('coins')>=M.ask;rows.push({icon:k,name:h.name(k),info:c?`${c} for sale`:'None today',cost:`<em class="${rich?'ok':'no'}">${coins(M.ask)}</em>`,off:c<1||!rich,label:'Buy',go:()=>panel(trade(k,1,-1))})}
 rows.push({icon:'key',name:'That is all',info:'',cost:'',label:'Close',go:()=>h.close()});
 h.panel('The butcher’s',say||`${f?`${first(f)} works here.`:'Nobody works here yet. It wants a butcher.'} ${n?`There ${n===1?'is 1 cut':`are ${n} cuts`} of meat for sale.`:'The rail is empty.'}${w.short?' The town has no money to buy animals.':''} Raw meat has to be cooked at a fire.`,rows);
 // a heading over each half, and a button to part with just one
 const l=[...document.querySelectorAll('#rows .row')],head=t=>{const e=document.createElement('h3');e.textContent=t;e.style.cssText='margin:6px 0 0;font:400 17px Metamorphous,Georgia,serif;color:#ffd2a0';return e};l[sells.length].before(head('Buy'));if(sells.length)l[0].before(head('Sell what you have'));
 sells.forEach((s,i)=>{if(s.q<2)return;const all=l[i].querySelector('button'),one=document.createElement('button'),two=document.createElement('div');one.textContent='Sell 1';one.onclick=()=>panel(trade(s.k,1,1));two.style.cssText='display:flex;gap:6px';all.replaceWith(two);two.append(one,all)})}
const offers=j=>j==='butcher'&&shop()?[['Let me see your meat. I may have some to sell, too.',()=>panel()]]:[];

const num=(v,m)=>min(m,max(0,floor(+v||0))),r1=v=>Math.round(v*100)/100;
const own=k=>k==='butcher';
return Object.assign(craft,{KINDS:{...base.KINDS,butcher:KIND},LIST:Workshops.LIST,SHOP:Workshops.SHOP,JOBS:Workshops.JOBS,TRADES:{...base.TRADES,butcher:['butcher',SHOP.name]},is:t=>t==='butcher'||base.is(t),MEAT,cuts,trade,offers,pool,led:()=>led,
 task:f=>x.trade(f)==='butcher'?task(f):base.task(f),rota:(f,q)=>x.trade(f)==='butcher'&&shop()?rota(f,q):base.rota(f,q),
 hourly(...a){base.hourly(...a);hourly(...a)},night(q){base.night(q);night(q)},update(dt){base.update(dt);update(dt)},near:()=>[...base.near(),...near()],
 panel:k=>own(k)?panel():base.panel(k),show(){base.show();show()},sell:(k,n)=>own(k)?sell(n):base.sell(k,n),of:k=>own(k)?mine():base.of(k),keeper:k=>own(k)?keeper():base.keeper(k),
 save(){const w=mine();return{...base.save(),butcher:[KEYS.map(k=>w.c[k]),[w.p.sheep,w.p.goat,w.p.hen],[w.g.venison,w.g.pork],r1(w.due)]}},
 load(d){const o=base.load(d),w=o.butcher=blank(),q=d&&typeof d==='object'&&d.butcher,l=i=>Array.isArray(q[i])?q[i]:[];if(Array.isArray(q)){KEYS.forEach((k,i)=>w.c[k]=num(l(0)[i],CAP));['sheep','goat','hen'].forEach((k,i)=>w.p[k]=num(l(1)[i],k==='hen'?8:3));['venison','pork'].forEach((k,i)=>w.g[k]=num(l(2)[i],4));w.due=min(6,max(0,+q[3]||0))}buyers.clear();thing=null;led=null;out='';hide();return o}})}})();
