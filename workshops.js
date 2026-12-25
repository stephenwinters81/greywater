// Craft workshops for your own town: a smithy, a weaver's cottage, a pottery, a carpenter's shop, a leather workshop and a candlemaker's.
// Each is ordered from the builder like any other building and wants one person to run it. That person fetches what the work needs, makes
// things where you can watch, and sets them out on the counter. People who live here walk up and buy them, and the coins go in the till.
// Nothing is made unless somebody makes it, and nobody makes more than there is room for on the counter.
// Workshops(W, x). x comes from estate.js: E, built, world, near, trade, live, mine, busy, L, h, awning, hash
const Workshops=(()=>{
const T=THREE,PI=Math.PI,R=Math.random,{sin,cos,abs,floor,hypot}=Math,{Kit,bend,box,cyl,cone,ball,lathe,shade,smooth,C,masonry,cloth,glow,stoneG,HELD}=Models;

// ---- a saw to hold, and five ways of working with the hands
HELD.saw=()=>new Kit().add(bend(box(.13,.62,.006,1,6,1),v=>{v.x*=1-.45*(v.y/.62+.5)}),0xa3aeb4,.03,.42,0).add(box(.12,.14,.03),0x7a5236,.02,.06,0);
const mix=(a,b,k)=>a+(b-a)*k,FEET=[[-.17,0,.12,0,.2],[.18,0,-.1,0,.3]],stood=(P,lean,look)=>{P.f=FEET.map(q=>[...q]);P.hip=[0,-.03,-.02];P.hr=[.06,0,0];P.sp=[lean,0,0];P.hd=[look,0,0];P.tool=null};
Object.assign(Motion.ACTS,{
 // long strokes through a length of timber, the other hand holding it still
 saw(P,t){const w=sin(t*4.4),z=.42+.13*w,a=[0,-.42,.91];stood(P,.36+.05*w,.42);P.hr[1]=-.16;P.sp[1]=-.1-.1*w;P.hip[2]=.03*w;P.arm=[{at:[-.24,.86,.5],wide:.7},{at:[.1,1.02-.05*w,z],dir:a,wide:.6}];P.tool={a,e:[0,-.91,-.42]};return w>.9},
 // both hands round wet clay, drawing it up and letting it settle
 throw(P,t){const u=.5-.5*cos(t*.7),w=.012*sin(t*9),q=mix(.1,.065,u),y=mix(.83,1.02,u);stood(P,.4-.06*u,.5);P.hip[1]=-.08;P.arm=[{at:[-q+w,y,.5],wide:1,curl:-.3},{at:[q+w,y-.02,.5],wide:1,curl:-.3}]},
 // the shuttle goes across from hand to hand, and the beater comes down on it
 weave(P,t){const c=t*.55%1,s=c<.5?smooth(.04,.4,c):1,b=smooth(.55,.7,c)*(1-smooth(.78,.95,c)),side=floor(t*.55)%2?1:-1,x=side*mix(-.3,.3,s);stood(P,.1+.1*b,.16);P.hd[1]=-.2*x;P.sp[1]=-.25*x*(1-b);P.arm=[{at:[mix(Math.min(-.12,x),-.2,b),mix(1.16,1.05,b),mix(.4,.32,b)],wide:.7},{at:[mix(Math.max(.12,x),.2,b),mix(1.18,1.05,b),mix(.4,.32,b)],wide:.7}]},
 // an awl through leather, and the thread drawn out wide
 stitch(P,t){const c=t*.6%1,o=smooth(.3,.55,c)*(1-smooth(.7,.95,c));stood(P,.3,.55);P.sp[1]=-.12*o;P.arm=[{at:[-.07,.98,.42],wide:.8},{at:[mix(.03,.4,o),mix(.99,1.22,o),mix(.42,.3,o)],wide:.8}]},
 // a rod of wicks let down into the wax, held, and lifted out to drip
 dip(P,t){const c=t*.16%1,d=smooth(.1,.25,c)*(1-smooth(.5,.68,c)),w=.01*sin(t*3);stood(P,.16+.16*d,.42);P.arm=[{at:[-.2,mix(1.3,1.06,d)+w,.45],wide:.8},{at:[.2,mix(1.3,1.06,d)+w,.45],wide:.8}]}});

// ---- what each one is. cap: room on the counter. load: how much one trip brings, cost: what the till pays for it. want: how many of the
// things somebody buys in a day. price: what the till gets for each. takes: what you can bring them yourself. sells: what you can buy
const NEED=(...l)=>[{n:'the footing',need:{stone:12,log:5}},{n:'the frame',need:{log:10}},{n:'the walls',need:{stick:12,log:6,stone:5}},{n:'the roof',need:{log:10,stick:8}},{n:l[0],need:l[1]}];
const SHOP={
 smithy:{r:4,step:4,door:[.2,3.3],what:'a smithy',name:'the smithy',job:'blacksmith',good:['tool','tools'],cap:6,load:4,cost:4,want:.1,price:5,icon:'ironbar',raw:['ore',{ore:1,ironbar:1}],sells:{ironbar:22,axe:12,pick:12},counter:[-1.7,2.35],
  info:'An open forge with an anvil. The smith makes tools, and you can use the fire and the anvil too.',stages:NEED('the forge, the anvil and the trough',{log:4,stone:24}),
  ask:'The smithy needs a blacksmith.',hail:'Hot work and loud. Nobody will ever ask me to keep my voice down again.',fetch:'has gone to buy ore'},
 weaver:{r:3.9,step:4,door:[-.9,3.1],what:'a weaver’s cottage',name:'the weaver’s cottage',job:'weaver',good:['length of cloth','lengths of cloth'],cap:6,load:3,cost:0,want:.12,price:4,icon:'cloak',raw:['flax',{}],sells:{cloak:26,roll:18},counter:[.9,2.4],
  info:'A cottage with a loom beside it, and a patch of flax behind. The weaver makes cloth.',stages:NEED('the loom, the dye tubs and the flax',{log:8,stick:10}),
  ask:'The weaver’s cottage needs a weaver.',hail:'Over, under, and nobody talking to me all morning. I accept.',fetch:'is cutting flax'},
 pottery:{r:3.9,step:4,door:[.6,3.2],what:'a pottery',name:'the pottery',job:'potter',good:['pot','pots'],cap:6,load:4,cost:0,want:.12,price:3,icon:'claypot',raw:['clay',{}],sells:{},counter:[2,2.3],
  info:'A tall kiln, and a wheel under a roof. The potter digs clay by the water and makes pots for every kitchen.',stages:NEED('the kiln and the wheel',{log:4,stone:24}),
  ask:'The pottery needs a potter.',hail:'Mud in, supper bowls out. I have always wanted to try that.',fetch:'has gone to the water for clay'},
 carpentry:{r:4,step:4,door:[0,3.3],what:'a carpenter’s shop',name:'the carpenter’s shop',job:'carpenter',good:['piece of furniture','pieces of furniture'],cap:6,load:4,cost:0,want:.09,price:6,icon:'chair',raw:['timber',{log:1}],sells:{rod:9,bow:26},counter:[-2,2.3],
  info:'A long open shed with a bench and a sawhorse. The carpenter makes furniture, and you can use the bench.',stages:NEED('the bench, the sawhorse and the racks',{log:10,stick:6}),
  ask:'The carpenter’s shop needs a carpenter.',hail:'My own bench? Then yes, before you give it to somebody else.',fetch:'is out looking for timber'},
 leather:{r:3.8,step:3.9,door:[-.9,3],what:'a leather workshop',name:'the leather workshop',job:'leatherworker',good:['pair of boots','pairs of boots'],cap:6,load:3,cost:5,want:.1,price:5,icon:'hide',raw:['hides',{hide:1,bristle:1,pelt:1}],sells:{waterskin:16,cap:18,leather:34},counter:[.4,2.7],
  info:'Hides on stretching frames, and a bench for stitching. The leatherworker makes boots.',stages:NEED('the frames, the vats and the bench',{log:8,stick:10}),
  ask:'The leather workshop needs somebody to run it.',hail:'It smells, and it pays, and everybody needs boots. All right.',fetch:'has gone to buy hides'},
 candles:{r:3.7,step:3.9,door:[.9,3],what:'a candlemaker’s',name:'the candlemaker’s',job:'candlemaker',good:['candle','candles'],cap:9,load:6,cost:0,want:.25,price:2,icon:'candle',raw:['wax',{}],sells:{honey:9},counter:[2.2,2.2],
  info:'Three beehives and a pot of warm wax. The candlemaker lights the whole town, and sells honey.',stages:NEED('the hives, the wax pot and the racks',{log:6,stick:8,stone:8}),
  ask:'The candlemaker’s needs somebody to run it.',hail:'Bees, honey and warm wax. I have had worse offers. I have accepted worse offers.',fetch:'is at the hives'}};
const LIST=Object.keys(SHOP),JOBS=Object.fromEntries(LIST.map(k=>[SHOP[k].job,k]));
const p=(d,f)=>`<path d="${d}" fill="${f}"/>`,ICONS={claypot:p('M11 5h10l-1 4q7 4 6 11-1 7-6 8h-8q-5-1-6-8-1-7 6-11z','#b5643c')+p('M20 9q7 4 6 11-1 7-6 8h-3q5-9 1-19z','#8a4527')+p('M7 17h18v3H7z','#e0b48a'),
 candle:p('M12 13h8v15h-8z','#efe2b8')+p('M17 13h3v15h-3z','#cdb981')+p('M7 26h18v3H7z','#8a6a3a')+p('M16 2q5 5 2 9h-4q-3-4 2-9z','#ffb14a')+p('M16 6q2 3 1 5h-2q-1-2 1-5z','#fff0b8'),
 chair:p('M8 3h3v26H8z','#7a5236')+p('M8 16h15v4H8z','#a9744a')+p('M20 19h3v10h-3z','#7a5236')+p('M11 5h8v2h-8zM11 10h8v2h-8z','#a9744a')+p('M19 4h2v13h-2z','#8a6040')};

return Object.assign((W,x)=>{
const {h,world,E,built,hash}=x,kits=()=>({k:new Kit(true),s:new Kit(true),c:new Kit(true),l:new Kit()}),height=W.height;
const join=(G,o)=>{for(const[n,m]of[['k'],['s',masonry],['c',cloth],['l',glow]])if(o[n].p.length)G.add(o[n].mesh(m));return G};
const tube=(pts,r,n=8,s=6)=>new T.TubeGeometry(new T.CatmullRomCurve3(pts.map(p=>new T.Vector3(...p))),n,r,s);

// ---- pieces they share
// a roof on crooked posts, higher at the back, hollowed like a leaf, with shingles from the front edge up. st: 2 frame, 3 back wall, 4 roof
function shed(o,st,x0,x1,z0,z1,hb,hf,col,g,wall=1){const{k}=o,w=x1-x0,d=z1-z0,Y=(u,v)=>mix(hb,hf,v)-.24*sin(u*PI)*(.4+.6*v)-.1*sin(v*PI),P=(u,v,e=0)=>[x0+u*w,Y(u,v)+e,z0+v*d];
 if(st>1){for(const[u,v]of[[.03,.05],[.97,.05],[.03,.93],[.97,.93]]){const[X,y,Z]=P(u,v),b=g(X,Z),e=u<.5?-1:1;k.add(tube([[X+e*.05,b-.2,Z],[X-e*.04,mix(b,y,.45),Z+.03],[X+e*.03,y-.02,Z]],.085,10,8),shade(C.wood,1.35));k.add(tube([[X-e*.02,y-.65,Z],[X-e*.3,y-.2,Z],[X-e*.55,Y(u-e*.55/w*(u<.5?-1:1)*-1,v)-.06,Z]],.045,6),shade(C.wood,1.5))}
  for(const v of[.05,.93])k.add(tube([0,.25,.5,.75,1].map(u=>P(u,v,-.05)),.07,16,8),shade(C.wood,1.5));for(let i=0;i<=5;i++)k.add(tube([0,.35,.7,1.03].map(v=>P(.02+i*.192,v,.0)),.04,8),shade(C.wood,1.2))}
 if(st>2&&wall){const n=Math.round(w/.27);for(let i=0;i<n;i++){const u=(i+.5)/n,X=x0+u*w,Z=z0+.05*d-.06,b=g(X,Z),y=Y(u,.03)-.1;k.add(bend(box(w/n*.95,y-b+.1,.045,1,4,1),v=>{v.x+=.012*sin(v.y*3+i*2)}),shade(0x7a5f49,.72+hash(i,w)*.4),X,(y+b)/2-.05,Z)}for(const q of[.8,1.7])k.add(tube([[x0,g(x0,z0)+q,z0+.02],[(x0+x1)/2,g(0,z0)+q+.03,z0+.02],[x1,g(x1,z0)+q,z0+.02]],.035),shade(C.wood,1.4))}
 if(st>3){k.add(bend(new T.PlaneGeometry(w+.3,d+.3,18,12).rotateX(-PI/2),v=>{const u=v.x/w+.5,q=v.z/d+.5;v.y=Y(clamp01(u),q)+.03}),shade(col,.5),(x0+x1)/2,0,(z0+z1)/2);
  const rows=Math.round((d+.4)/.27),tilt=Math.atan2(hb-hf,d);for(let i=0;i<rows;i++){const v=1.06-i/(rows-1)*1.1,m=Math.round((w+.4)/.3);for(let j=0;j<m;j++){const u=(j+.5+(i&1)*.5-.25)/m*1.1-.05,q=clamp01(u);k.add(bend(box(.31,.034,.42,3,1,2),a=>{if(a.z>0)a.y-=a.x*a.x*.5;a.z-=a.x*a.x*(a.z>0?1.6:0)}),shade(col,.72+hash(i*17+j,3)*.5),x0+u*w,Y(q,v)+.075+hash(j,i)*.02,z0+v*d-.08,tilt+.09,(hash(i,j)-.5)*.1,-.24*cos(q*PI)*PI/w*(.4+.6*v))}}
  k.add(tube([-.04,.25,.5,.75,1.04].map(u=>P(u,-.05,.13)),.09,16,8),shade(col,.6))}
 return Y}
const clamp01=u=>u<0?0:u>1?1:u;
// a stout table with a worn top. ry turns it
function table(k,X,Z,w,d,y,g,c=0x8a6a4a,ry=0){const b=g(X,Z),M=Models.at(X,b,Z,ry);for(const e of[-1,1])for(const f of[-1,1])k.add(cyl(.045,.06,y,8),shade(C.wood,1.45),e*(w/2-.1),y/2-.02,f*(d/2-.09),0,0,0,1,1,1,M);k.add(bend(box(w,.08,d,8,1,3),v=>{v.y+=.012*sin(v.x*7)}),(a,q,z)=>new T.Color(c).multiplyScalar(.82+.2*abs(sin(z*21+sin(a*4)))),0,y,0,0,0,0,1,1,1,M).add(box(w-.3,.05,.05),shade(C.wood,1.6),0,y*.35,0,0,0,0,1,1,1,M);return b+y+.04}
// a round board on a crooked post, as at the tavern. draw(k, x, y, z, side) puts the picture on each face
function sign(k,X,Z,g,col,draw){const b=g(X,Z);k.add(tube([[X,b-.2,Z],[X+.05,b+1.2,Z],[X-.03,b+2.75,Z]],.07,10,8),shade(C.wood,1.35)).add(tube([[X-.05,b+2.55,Z],[X+.35,b+2.68,Z],[X+.8,b+2.6,Z]],.04),shade(C.wood,1.5));for(const u of[.25,.65])k.add(cyl(.008,.008,.22,4),0x33363d,X+u,b+2.52,Z);const x_=X+.45,y=b+2.02;k.add(new T.CylinderGeometry(.42,.42,.07,28),col,x_,y,Z,PI/2).add(new T.TorusGeometry(.42,.04,7,30),0xc09a4a,x_,y,Z);for(const f of[-1,1])draw(k,x_,y,Z+f*.045,f)}
const tub=(k,X,y,Z,s,water)=>{k.add(lathe([[.3,0],[.36,.16],[.37,.4],[.33,.41],[.31,.3]],22),(a,b,d)=>new T.Color(0x7a5a40).multiplyScalar(floor(Math.atan2(a,d)*3.6+9)&1?1:.78),X,y,Z,0,0,0,s);for(const q of[.1,.32])k.add(new T.TorusGeometry(.366,.014,5,24),0x5d5f6b,X,y+q*s,Z,PI/2,0,0,s);k.add(new T.CircleGeometry(.325,22).rotateX(-PI/2),water,X,y+.35*s,Z,0,0,0,s)};
const flowers=(k,X,Z,n,r,g,cols)=>{for(let i=0;i<n;i++){const a=i*2.4,q=r*Math.sqrt((i+.5)/n),u=X+sin(a)*q,v=Z+cos(a)*q,b=g(u,v),t=.3+hash(i,X)*.28;k.add(cyl(.006,.01,t,4),0x5f8a50,u,b+t/2,v,.12*sin(i),0,.12*cos(i));k.add(bend(ball(.042,7,5),e=>{e.y*=.6}),cols[i%cols.length],u,b+t,v)}};
// the small round house most of them have. Shapes from world.js, stage by stage
const hut=(G,st,X,Z,o)=>{const m=W.pod(0,0,0,{loose:1,stage:st,wall:0xb89a74,...o});m.position.set(X,0,Z);m.rotation.y=o.ry||0;G.add(m)};
const slab=(o,st,x0,x1,z0,z1,g)=>{for(let i=0,n=Math.round((x1-x0)*(z1-z0)*2.1);i<n;i++){const u=x0+(x1-x0)*((i*.618)%1),v=z0+(z1-z0)*(i+.5)/n;o.s.add(bend(stoneG(.28+hash(i,1)*.12,i%9),q=>{q.y*=.3}),shade(0x8d8a94,.72+hash(i,2)*.4),u,g(u,v)+.0,v,0,i*2.4)}if(st===1)for(const z of[z0,z1])o.k.add(tube([[x0,g(x0,z)+.14,z],[(x0+x1)/2,g(0,z)+.16,z],[x1,g(x1,z)+.14,z]],.09,8,8),shade(C.wood,1.4))};
const embers=(l,X,y,Z,r,n=12)=>{for(let i=0;i<n;i++){const a=i*2.4,q=r*Math.sqrt(i/n);l.add(bend(stoneG(.07,i%7),v=>v),[0xff8a3a,0xffb45a,0xe0502a][i%3],X+sin(a)*q,y,Z+cos(a)*q)}};

// ---- how they look, stage by stage. Fronts to +z
const SHAPE={
 smithy(o,G,st,g){const{k,s,l}=o,X=-1.55,Z=-1.0;slab(o,st,-2.6,3,-2.1,1.6,g);
  // the forge: a leaning stone chimney as wide as a cart at the foot
  const lean=v=>{const t=clamp01(v.y/4.6);v.x+=t*t*.55-.08*sin(v.y*2);v.z-=t*.22;const a=Math.atan2(v.x,v.z),w=1+.035*sin(a*5+v.y*3);v.x*=w;v.z*=w},top=st<2?.5:st<3?1:st<5?2.1:4.7,PR=[[1.3,-.3],[1.27,.5],[1.18,1.1],[.98,1.8],[.66,2.6],[.5,3.4],[.47,4.3],[.58,4.6]].filter(q=>q[1]<top);
  if(PR.length>1)s.add(bend(lathe(PR,34),lean),shade(C.stone,1.2),X,0,Z);
  shed(o,st,-.35,3.35,-2.1,1.35,3.1,2.45,0x51687a,g);
  if(st<5)return;const y=g(X,.3);
  s.add(bend(new T.CylinderGeometry(.98,1.08,.86,26,3),v=>{v.z*=.72}),shade(C.stone,1.05),X,y+.38,.18);k.add(bend(new T.TorusGeometry(.74,.13,9,26,PI),v=>{v.y*=1.05}),shade(C.stone,1.45),X,y+.84,.12,-.1);k.add(new T.CircleGeometry(.72,26,0,PI),0x0d0808,X,y+.84,.16,-.1);k.add(bend(new T.CylinderGeometry(.66,.7,.1,24),v=>{v.z*=.6}),0x2a2022,X,y+.84,.42);embers(l,X,y+.9,.42,.36);for(let i=0;i<16;i++)k.add(stoneG(.07,i%7),0x1f1b20,X+sin(i*2.4)*.5,y+.87,.42+cos(i*2.4)*.26);
  // bellows at the side of it
  k.add(bend(new T.SphereGeometry(.34,18,12),v=>{v.x*=1.35;v.y*=.52+.06*abs(sin(v.x*22))}),0x6a3f2a,-2.95,g(-2.95,.1)+.75,.05,0,.5,.12).add(cone(.09,.4,10),0x5d5f6b,-2.5,g(-2.5,.1)+.72,.12,0,0,-PI/2).add(box(.9,.05,.42),0x7a5a3c,-2.98,g(-2.95,.1)+.93,.05,0,.5,.22);for(const e of[-.25,.25])k.add(cyl(.04,.05,.65,7),shade(C.wood,1.4),-2.95+e,g(-2.95,.1)+.3,.05);
  // the anvil on its stump
  const A=[1.3,.45],b=g(...A);k.add(bend(new T.CylinderGeometry(.3,.36,.56,16,3),v=>{const a=Math.atan2(v.x,v.z);v.x*=1+.06*sin(a*5);v.z*=1+.06*sin(a*5)}),0x5f4638,A[0],b+.26,A[1]);k.add(box(.36,.1,.24),0x4c545c,A[0],b+.6,A[1]).add(box(.18,.18,.16),0x565f67,A[0],b+.72,A[1]).add(box(.52,.14,.2),0x78838b,A[0],b+.86,A[1]).add(cone(.085,.34,14),0x78838b,A[0]+.4,b+.875,A[1],0,0,-PI/2);l.add(box(.22,.025,.045),0xffa24a,A[0]-.05,b+.945,A[1]);
  tub(k,2.75,g(2.75,-.2),-.2,1,0x3f6a80);
  // tools along the back wall
  const w=g(1.5,-2)+1.55;k.add(box(2.7,.07,.06),0x5a4334,1.5,w+.32,-1.86);for(let i=0;i<8;i++){const u=.35+i*.33;k.add(cyl(.014,.016,.42,6),i%3?0x8a6844:0x5d6670,u,w+.08,-1.83);k.add(i%3===0?new T.TorusGeometry(.07,.017,6,14,PI*1.5):i%3===1?box(.15,.08,.07):cone(.05,.16,8),0x8c979e,u,w-.15,-1.83)}
  // coal, and bars waiting
  for(let i=0;i<26;i++){const a=i*2.4,q=.09*Math.sqrt(i);k.add(stoneG(.1,i%8),shade(0x2a2830,.8+hash(i,1)*.6),-2.9+sin(a)*q,g(-2.9,-1.1)+.05+(.42-q)*.7,1.25+cos(a)*q)}
  for(let i=0;i<5;i++)k.add(box(.06,.06,1),shade(0x6d767e,.9+hash(i,2)*.3),2.9+(i%3)*.08,g(2.9,-1.4)+.07+(i/3|0)*.07,-1.35,0,.06*i);
  sign(k,2.9,2.15,g,0x3a4450,(k,X,y,z)=>{k.add(new T.TorusGeometry(.2,.05,8,20,PI*1.35),0xb8c0c6,X,y,z,0,0,-PI*.18-PI/2+PI*.02)})},

 weaver(o,G,st,g){const{k,c}=o;hut(G,st,-1.1,-.75,{cap:0x74508a,r:1.75,h:2.25,H:3.3,lean:-.7,clutter:0,p:1.3});shed(o,st,1.05,3.3,-1.75,1.05,2.65,2.35,0x8a5f8c,g,0);if(st<5)return;
  // the loom: a tall frame, threads drawn tight, and half a length of patterned cloth
  const X=2.75,Z=-.35,b=g(X,Z),W2=.72;for(const e of[-1,1])k.add(tube([[X+.1,b-.1,Z+e*W2],[X,b+1,Z+e*W2],[X-.06,b+2.02,Z+e*W2]],.055,8,8),shade(C.wood,1.7)).add(box(.62,.08,.1),shade(C.wood,1.5),X,b+.06,Z+e*W2);for(const[y,r]of[[2.0,.06],[.58,.07],[1.42,.03]])k.add(cyl(r,r,1.62,12),shade(0xa9805a,y===1.42?1.2:1),X-(y>1.9?.06:0),b+y,Z,PI/2);
  for(let i=0;i<34;i++)k.add(cyl(.0035,.0035,1.42,3),0xe8dcc0,X-.04,b+1.29,Z-.62+i*.0376);const CO=[0x8a3f52,0xd9b468,0x3f6a80,0xe4d8ba];c.add(new T.PlaneGeometry(1.26,.6,42,20),(u,v)=>new T.Color(CO[(floor((v+.3)*14)+(abs(((u*9)%1+1)%1-.5)>abs((((v+.3)*7)%1)-.5)?1:0))%4]),X-.045,b+.9,Z,0,-PI/2);k.add(cyl(.09,.09,1.24,14),CO[0],X,b+.58,Z,PI/2);k.add(box(.05,.05,.26),0xc09a6a,X-.1,b+1.24,Z+.3);
  // dyed lengths hung out along the edge of the roof
  for(let i=0;i<3;i++){const z=-1.2+i*.78;c.add(bend(new T.PlaneGeometry(.62,1.15,8,14),v=>{v.z+=.05*sin(v.x*9+i)*(.6-v.y)}),[0x3f7a86,0xb8574a,0xd0a04a][i],3.38,g(3.4,z)+1.72,z,0,PI/2)}k.add(cyl(.02,.02,2.6,6),shade(C.wood,1.6),3.38,g(3.4,-.4)+2.3,-.4,PI/2);
  tub(k,-3,g(-3,.75),.75,1,0x7a3a6a);tub(k,-2.75,g(-2.75,1.65),1.65,.9,0x2f7a8a);tub(k,-3.35,g(-3.35,-.1),-.1,.85,0xc08a30);k.add(cyl(.02,.02,1.2,6),0xa9805a,-2.85,g(-2.75,1.6)+.6,1.6,.3,0,.2);
  // flax in rows behind, in flower
  for(let i=0;i<70;i++){const u=.75+(i%14)*.2+hash(i,1)*.08,v=-2.35-(i/14|0)*.2,y=g(u,v),t=.62+hash(i,2)*.22;k.add(cyl(.006,.009,t,4),0x86a05a,u,y+t/2,v,.08*sin(i),0,.08*cos(i*2));k.add(ball(.034,6,5),i%4?0x7f9ae0:0xa8bcf0,u+.02,y+t,v)}
  // wool and thread in a basket by the door
  k.add(lathe([[.02,0],[.24,.02],[.3,.24],[.27,.25]],18),0xa58454,.15,g(.15,1.5),1.5);for(let i=0;i<6;i++)k.add(ball(.11,10,8),CO[i%4],.15+sin(i*1.05)*.13,g(.15,1.5)+.26,1.5+cos(i*1.05)*.13);
  sign(k,-2.6,2.7,g,0x4a3a5a,(k,X,y,z,f)=>{for(let i=0;i<4;i++)k.add(new T.TorusGeometry(.2-i*.035,.02,6,22),[0xd9b468,0xe4d8ba][i%2],X,y,z+f*i*.006);k.add(cyl(.015,.015,.6,6),0xc09a6a,X,y,z+f*.03,0,0,.7)})},

 pottery(o,G,st,g){const{k,s,l}=o,X=-1.55,Z=-.75,b=g(X,Z);slab(o,st,-2.4,3,-1.9,1.3,g);
  // the kiln, like a great clay bottle
  const top=st<2?.5:st<3?1.1:st<5?2:9,PR=[[1.3,-.3],[1.4,.4],[1.42,1],[1.28,1.7],[.95,2.4],[.58,3.1],[.43,3.8],[.5,4.15]].filter(q=>q[1]<top);if(PR.length>1)s.add(bend(lathe(PR,36),v=>{const t=clamp01(v.y/4.2);v.x+=.3*t*t+.05*sin(v.y*2.2);const a=Math.atan2(v.x,v.z),w=1+.02*sin(a*7+v.y*4);v.x*=w;v.z*=w}),(x,y)=>new T.Color(0xb8714a).multiplyScalar(.72+.3*hash(floor(y*4.5),2)-(y>3.2?.35:0)),X,b,Z);
  shed(o,st,-.05,3.35,-1.9,1.15,2.85,2.4,0xb8663c,g);if(st<5)return;
  for(const y of[.62,1.75])k.add(new T.TorusGeometry(y<1?1.44:1.3,.035,6,40),0x4a4448,X+.02,b+y,Z,PI/2);k.add(new T.TorusGeometry(.44,.11,9,24,PI),0x8a5238,X,b+.42,Z+1.38,-.04).add(box(.18,.5,.2),0x8a5238,X-.44,b+.2,Z+1.36).add(box(.18,.5,.2),0x8a5238,X+.44,b+.2,Z+1.36);k.add(new T.PlaneGeometry(.84,.55),0x0d0808,X,b+.18,Z+1.42).add(new T.CircleGeometry(.42,22,0,PI),0x0d0808,X,b+.42,Z+1.42);embers(l,X,b+.12,Z+1.52,.26,9);
  // the wheel, with something on it
  const wx=1.25,wz=.3,y=g(wx,wz);k.add(new T.CylinderGeometry(.5,.5,.07,28),0x7a5a40,wx,y+.14,wz).add(cyl(.05,.05,.7,10),0x5d5f6b,wx,y+.42,wz).add(new T.CylinderGeometry(.27,.27,.05,26),0x9a7a5c,wx,y+.76,wz);for(const e of[-1,1])k.add(tube([[wx+e*.62,y-.05,wz-.1],[wx+e*.56,y+.35,wz],[wx+e*.5,y+.68,wz]],.04),shade(C.wood,1.5));k.add(box(1.2,.05,.12),shade(C.wood,1.6),wx,y+.64,wz+.3);
  k.add(lathe([[.03,0],[.1,.01],[.15,.1],[.14,.2],[.09,.28],[.11,.32],[.09,.31],[.07,.27]],24),0x9a6a52,wx,y+.79,wz);
  // shelves of pots along the back
  for(const q of[.55,1.1,1.65]){const u=g(1.7,-1.7);k.add(box(2.8,.05,.32),shade(C.plank,1.15),1.7,u+q,-1.62);for(let i=0;i<8;i++)urn(k,.5+i*.345,u+q+.025,-1.6,.62+hash(i,q)*.25,i+q*10|0)}
  // clay, wet, under a cloth, and a bucket
  k.add(bend(new T.SphereGeometry(.5,20,12,0,PI*2,0,PI/2),v=>{v.multiplyScalar(1+.09*sin(v.x*9)*sin(v.z*8));v.y*=.8}),0x8a5a48,3.0,g(3,-.6),-.55);W.logs(k,-3.2,g(-3.2,-.2),-.2,.2,3,.8);
  sign(k,-3.1,1.75,g,0x5a3f34,(k,X,y,z)=>k.add(lathe([[.02,0],[.09,.0],[.17,.12],[.15,.24],[.08,.32],[.12,.38]],18),0xd98a5a,X,y-.19,z,0,0,0,1,1,.35))},

 carpentry(o,G,st,g){const{k}=o;slab(o,st>1?2:1,-2.7,2.7,-1.9,1.2,g);shed(o,st,-3,3,-1.95,1.3,3.25,2.5,0x5d8060,g);if(st<5)return;
  // the bench, a vice, a plane, curls of wood
  const y=table(k,-1.35,.2,1.7,.62,.84,g,0xa07a52);k.add(box(.34,.09,.09),0x8a5a34,-1.6,y+.05,.24).add(box(.04,.09,.05),0xa3aeb4,-1.58,y+.12,.24).add(box(1.1,.05,.2),0xc79a66,-1.1,y+.02,.12).add(cyl(.03,.03,.3,8),0x7a5236,-2.24,y-.14,.45,0,0,PI/2).add(box(.09,.2,.2),0x8a6a4a,-2.16,y-.1,.45);
  // the sawhorse, with a length half cut through
  const X=1.4,Z=.35,b=g(X,Z);for(const e of[-.55,.55])for(const f of[-1,1])k.add(cyl(.035,.045,1.05,7),shade(C.wood,1.6),X+e,b+.42,Z+f*.02,f*.62);k.add(cyl(.11,.12,1.75,14),(x,y,z)=>new T.Color(0x6a4b38).multiplyScalar(.8+.25*abs(sin(Math.atan2(x,z)*7))),X+.1,b+.8,Z,0,0,PI/2);for(const e of[-1,1])k.add(new T.CircleGeometry(.11,14),0xc99d6c,X+.1+e*.88,b+.8,Z,0,e*PI/2);k.add(box(.018,.14,.26),0x1a1210,X+.05,b+.87,Z);
  for(let i=0;i<34;i++){const a=i*2.4,q=.1*Math.sqrt(i)+.1,sx=i%2?X:-1.35;k.add(new T.TorusGeometry(.035,.009,4,9,PI*1.5),shade(0xd8b080,.85+hash(i,1)*.3),sx+sin(a)*q,g(sx,.5)+.04,.35+cos(a)*q,i,i*2,i)}
  // boards stacked at the end, tools on the wall, a wheel to be mended
  for(let i=0;i<12;i++)k.add(box(.2,.05,2.1),shade(0xb98f62,.78+hash(i,3)*.35),2.42+(i%3)*.215,g(2.6,-.8)+.12+(i/3|0)*.065,-.75);
  const w=g(0,-1.9)+1.6;k.add(box(3.6,.07,.06),0x5a4334,-.3,w+.32,-1.72);for(let i=0;i<9;i++){const u=-1.95+i*.4;if(i%3===0)k.add(bend(box(.12,.5,.01,1,4,1),v=>{v.x*=1-.5*(v.y+.25)}),0xa3aeb4,u,w-.02,-1.68,0,0,PI).add(box(.12,.12,.03),0x7a5236,u,w+.24,-1.68);else k.add(cyl(.014,.016,.36,6),0x8a6844,u,w+.1,-1.69).add(i%3===1?box(.14,.07,.06):box(.05,.13,.012),0x8c979e,u,w-.12,-1.69)}
  {const wx=-3.15,wz=1.15,q=g(wx,wz)+.5;k.add(new T.TorusGeometry(.48,.05,8,30),0x7a5a40,wx,q,wz,0,1.15).add(ball(.09,10,8),0x5a4334,wx,q,wz);for(let i=0;i<4;i++)k.add(cyl(.022,.022,.92,6),0x9a7a5c,wx,q,wz,0,1.15,i*PI/4)}
  sign(k,2.95,2.2,g,0x3a5040,(k,X,y,z,f)=>{k.add(bend(box(.42,.13,.02,4,1,1),v=>{v.y*=1-.5*(v.x/.42+.5)}),0xc8d0d4,X+.03,y,z,0,0,.5).add(box(.1,.14,.03),0xa9744a,X-.18,y-.1,z,0,0,.5)})},

 leather(o,G,st,g){const{k,c}=o;hut(G,st,-1.1,-.75,{cap:0x94602f,r:1.8,h:2.3,H:3.1,lean:.75,clutter:0,p:3.7});if(st<5)return;
  // hides laced into frames to dry
  const frame=(X,Z,ry,col,n)=>{const b=g(X,Z),M=Models.at(X,b,Z,ry);for(const e of[-1,1])k.add(cyl(.04,.05,1.95,8),shade(C.wood,1.5),e*.68,.93,0,-.12,0,0,1,1,1,M).add(cyl(.03,.035,1.5,7),shade(C.wood,1.3),e*.62,.68,-.42,.42,0,0,1,1,1,M);for(const y of[.3,1.78])k.add(cyl(.035,.035,1.5,8),shade(C.wood,1.6),0,y,-(y-.93)*.12,0,0,PI/2,1,1,1,M);
   const edge=a=>.5*(1+.16*cos(a*4+.4)+.09*sin(a*3+n)+.05*cos(a*9));c.add(bend(new T.CircleGeometry(1,46).rotateZ(.01),v=>{const a=Math.atan2(v.y,v.x),q=hypot(v.x,v.y)*edge(a);v.set(cos(a)*q*.98,sin(a)*q*1.18,.02*sin(a*4))}),(x,y)=>new T.Color(col).multiplyScalar(.8+.22*sin(x*5+n)*sin(y*4)+.12),0,1.04,-.01,-.12,0,0,1,1,1,M);
   for(let i=0;i<14;i++){const a=i/14*6.283,q=edge(a),x0=cos(a)*q*.96,y0=1.04+sin(a)*q*1.15,x1=abs(cos(a))>.6?Math.sign(cos(a))*.66:x0*1.15,y1=abs(cos(a))>.6?y0:y0>1.04?1.76:.32;k.add(new T.TubeGeometry(new T.LineCurve3(new T.Vector3(x0,y0,-(y0-.93)*.12),new T.Vector3(x1,y1,-(y1-.93)*.12)),1,.007,4),0xd8c8a0,0,0,0,0,0,0,1,1,1,M)}};
  frame(1.6,-1.55,.12,0xb8834f,1);frame(3.05,-.75,-.75,0x8a5c3a,2.4);
  // the bench for stitching, under a stretched awning
  x.awning(k,c,1.75,.85,1.9,1.5,2.05,0x8a4a34,0xc0a880);const y=table(k,1.75,1.0,1.55,.58,.88,g,0x8a6244);k.add(bend(box(.5,.02,.36,8,1,6),v=>{v.y+=.02*sin(v.x*9)*sin(v.z*8)}),0xa8683a,1.72,y+.02,.95).add(cyl(.012,.02,.16,7),0x7a5236,2.15,y+.03,1.05,PI/2,.6).add(new T.TorusGeometry(.05,.022,7,14),0xe0d2aa,2.3,y+.03,.88,PI/2);boots(k,1.2,y,1.05,.9,0x5a3a26,.3);
  tub(k,-3.05,g(-3.05,.55),.55,1.1,0x4a3020);tub(k,-2.8,g(-2.8,1.5),1.5,.95,0x5a4a2a);for(let i=0;i<5;i++)k.add(bend(box(.7,.05,.5,8,1,6),v=>{v.y+=.03*sin(v.x*7+i)*cos(v.z*6)}),[0xb8834f,0x8a5c3a,0x9a7450][i%3],3.1,g(3.1,.9)+.06+i*.055,.75,0,.2*i);
  sign(k,-2.5,2.6,g,0x4a3528,(k,X,y,z)=>{k.add(bend(box(.13,.32,.05),v=>v),0xd09a5a,X-.05,y+.04,z).add(bend(ball(.1,12,8),v=>{v.x*=1.5;v.y*=.62;v.z*=.35}),0xd09a5a,X+.03,y-.11,z).add(box(.27,.03,.05),0x5a3a26,X+.03,y-.175,z)})},

 candles(o,G,st,g){const{k,l}=o;hut(G,st,.95,-.8,{cap:0xd0a040,r:1.7,h:2.2,H:3.5,lean:.55,clutter:0,p:5.5});if(st<5)return;
  // three straw hives on a plank, and flowers for them
  const b=g(-2.4,-1.3);k.add(box(2.1,.07,.6),shade(C.plank,1.2),-2.3,b+.5,-1.35);for(const e of[-.85,0,.85])k.add(cyl(.06,.08,.6,8),shade(C.wood,1.4),-2.3+e,b+.2,-1.35);for(let i=0;i<3;i++){const X=-2.98+i*.68,s=.92+hash(i,1)*.14;for(let j=0;j<8;j++){const t=j/8,q=.28*Math.sqrt(1-t*t*.96)*s;k.add(new T.TorusGeometry(Math.max(.02,q-.03),.042,7,22),shade(0xd8b060,.85+(j&1)*.18),X,b+.57+j*.062*s,-1.35,PI/2)}k.add(ball(.05,10,8),0xb08a40,X,b+.57+.5*s,-1.35).add(new T.CircleGeometry(.055,12),0x241810,X,b+.6,-1.35+.3*s)}
  flowers(k,-2.5,-.35,30,.75,g,[0xe07a8c,0xf0c060,0xb79af0,0xf0ead8]);flowers(k,-3.1,.6,18,.45,g,[0xf0c060,0xe8a0c0,0xf0ead8]);
  // wax, kept warm over a small fire
  const X=-1.35,Z=1.0,y=g(X,Z);for(let i=0;i<3;i++){const a=i*2.09+.5;k.add(tube([[X+sin(a)*.42,y-.05,Z+cos(a)*.42],[X+sin(a)*.34,y+.4,Z+cos(a)*.34],[X+sin(a)*.3,y+.74,Z+cos(a)*.3]],.025),0x4a4d55)}k.add(lathe([[.03,.32],[.2,.34],[.33,.48],[.35,.66],[.31,.8],[.36,.84],[.32,.83],[.29,.76]],24),0x4a4d55,X,y,Z).add(new T.CircleGeometry(.3,22).rotateX(-PI/2),0xf0d890,X,y+.75,Z);for(let i=0;i<8;i++)o.s.add(stoneG(.12,i),shade(0x8d8a94,.9),X+sin(i*.785)*.42,y+.03,Z+cos(i*.785)*.42);embers(l,X,y+.06,Z,.2,8);
  // racks where they hang to set
  const w=g(-.4,2.1);for(const e of[-1,1])k.add(tube([[-2.6+e*.62,g(-2.6,2)-.1,2.05],[-2.6+e*.6,g(-2.6,2)+.7,2],[-2.6+e*.62,g(-2.6,2)+1.4,2.05]],.04),shade(C.wood,1.5));for(const q of[.8,1.35]){const u=g(-2.6,2)+q;k.add(cyl(.022,.022,1.4,8),shade(C.wood,1.7),-2.6,u,2.04,0,0,PI/2);for(let i=0;i<9;i++)k.add(cyl(.024,.028,.32,9),i%4===2?0xe0b060:0xf0e6c8,-3.1+i*.125,u-.21,2.04).add(cyl(.004,.004,.08,4),0x6a5a40,-3.1+i*.125,u-.03,2.04)}
  for(const[a,q]of[[.86,1],[-.86,1]]){for(let i=-1;i<2;i++){const d=1.7*1.2,A=a+i*.09,u=.95+sin(A)*d,v=-.8+cos(A)*d,z=1.24+(i?0:.08);k.add(cyl(.028,.032,.2+(i?0:.08),9),0xf0e6c8,u,z,v);l.add(bend(ball(.022,8,6),e=>{e.y*=2}),0xffd080,u,z+.15+(i?0:.04),v)}}
  sign(k,3.0,1.35,g,0x5a4a2a,(k,X,y,z)=>{k.add(cyl(.055,.06,.3,12),0xf0e6c8,X,y-.06,z).add(bend(ball(.055,10,8),v=>{v.y*=1.7}),0xffb14a,X,y+.18,z)})}};
function urn(k,X,y,Z,s,i,c){k.add(lathe(i%3===0?[[.05,0],[.13,.03],[.17,.14],[.13,.26],[.08,.31],[.11,.35],[.08,.33]]:i%3===1?[[.06,0],[.16,.06],[.2,.17],[.18,.2],[.15,.09]]:[[.06,0],[.12,.04],[.13,.2],[.07,.3],[.06,.4],[.09,.43],[.06,.4]],18),c||[0xb8683f,0x9a5236,0x6a8a86,0xd0a070][i%4],X,y,Z,0,i,0,s)}
function boots(k,X,y,Z,s,c,ry){for(const e of[-1,1]){const M=Models.at(X+e*.09*s,y,Z,ry,s);k.add(bend(cyl(.062,.052,.27,12),v=>{v.z*=1.12}),c,0,.19,-.03,0,0,0,1,1,1,M).add(bend(ball(1,12,9),v=>{v.set(v.x*.055,Math.max(-.7,v.y)*.062,v.z*.125)}),c,0,.05,.035,0,0,0,1,1,1,M).add(box(.1,.02,.25),0x2a1c16,0,.01,.03,0,0,0,1,1,1,M).add(new T.TorusGeometry(.062,.012,6,14),shade(c,1.4),0,.32,-.03,PI/2,0,0,1,1,1,M)}}
// one thing on the counter. i: which
const GOOD={smithy(k,X,y,Z,i){if(i%3===0)k.add(cyl(.016,.02,.6,7),0x8a6844,X,y+.03,Z,PI/2,.2).add(bend(box(.2,.05,.14),v=>v),0x98a3a9,X-.02,y+.035,Z-.26);else if(i%3===1)k.add(new T.TorusGeometry(.11,.02,7,18,PI*1.5),0x98a3a9,X,y+.02,Z,-PI/2,0,i).add(cyl(.018,.02,.2,7),0x7a5236,X+.02,y+.03,Z+.17,PI/2);else k.add(cyl(.016,.018,.46,7),0x8a6844,X,y+.03,Z+.04,PI/2,-.1).add(box(.17,.075,.075),0x7a848a,X+.02,y+.05,Z-.2)},
 weaver(k,X,y,Z,i){const c=[0x8a3f52,0x3f6a80,0xd0a04a,0x5a7a52,0x74508a,0xe0d4b4][i%6];k.add(bend(cyl(.085,.085,.52,16,6),v=>{v.x*=1+.03*sin(v.y*30)}),c,X,y+.085,Z,PI/2).add(new T.TorusGeometry(.05,.012,5,12),shade(c,.6),X,y+.085,Z+.262)},
 pottery(k,X,y,Z,i){urn(k,X,y,Z,.95,i)},
 carpentry(k,X,y,Z,i){const c=shade(0xa9744a,.85+hash(i,4)*.35);if(i%2){k.add(new T.CylinderGeometry(.2,.19,.05,18),c,X,y+.44,Z);for(let j=0;j<3;j++)k.add(cyl(.02,.028,.45,7),shade(c,.8),X+sin(j*2.1)*.14,y+.21,Z+cos(j*2.1)*.14,cos(j*2.1)*-.12,0,sin(j*2.1)*.12)}else{k.add(box(.38,.045,.36),c,X,y+.42,Z);for(const e of[-1,1])k.add(cyl(.02,.026,.42,7),shade(c,.8),X+e*.15,y+.2,Z+.14).add(cyl(.022,.026,.98,7),shade(c,.85),X+e*.16,y+.48,Z-.15,-.06);for(const q of[.62,.8])k.add(bend(box(.36,.07,.025,5,1,1),v=>{v.z-=.03*cos(v.x*8)}),c,X,y+q,Z-.165)}},
 leather(k,X,y,Z,i){boots(k,X,y,Z,.95,[0x6a4028,0x3f2c22,0x8a5a34][i%3],.15*(i%3-1))},
 candles(k,X,y,Z,i){const t=.2+hash(i,2)*.14;k.add(cyl(.032,.036,t,10),i%4===1?0xe0b060:0xf0e6c8,X,y+t/2,Z).add(cyl(.004,.004,.05,4),0x4a3a2a,X,y+t+.02,Z).add(lathe([[.02,0],[.07,.005],[.075,.02],[.03,.015]],14),0xa08040,X,y,Z)}};
// where things are set out: a table for most, the ground for furniture
function counter(b,k,g){const S=SHOP[b],[X,Z]=S.counter,l=[];if(b==='carpentry'){for(let i=0;i<6;i++){const u=X-.85+(i%3)*.72,v=Z-.3+(i/3|0)*.62;l.push([u,g(u,v),v])}return l}
 const w=b==='candles'?1.1:1.55,y=table(k,X,Z,w,.6,.78,g,0x94704c);for(let i=0;i<S.cap;i++){const n=b==='weaver'?6:b==='candles'?5:3,r=i/n|0;l.push([X-w/2+(i%n+.5+(b==='candles'&&r?.5:0))*w/n,y,b==='weaver'?Z:Z+(b==='smithy'?0:-.14)+r*(b==='smithy'?.0:.27)])}
 if(b==='smithy')l.forEach((q,i)=>{q[0]=X-w/2+(i+.5)*w/6});return l}

// ---- what is solid, in the building's own measure, and where people stand to work
const SOLID={smithy:[[-1.55,-1,1.32],[-1.55,.1,1],[-2.95,.1,.4],[1.3,.45,.35],[2.75,-.2,.4],[2.9,-1.35,.4],[-.2,-2.1,.35],[1,-2.1,.4],[2,-2.1,.4],[3.1,-2.1,.35]],weaver:[[-1.1,-.75,1.95],[2.75,-.95,.3],[2.75,.25,.3],[-3,.75,.4],[-2.75,1.65,.4],[-3.35,-.1,.35]],
 pottery:[[-1.55,-.75,1.5],[1.25,.3,.45],[.4,-1.75,.4],[1.3,-1.75,.4],[2.2,-1.75,.4],[3.1,-1.75,.4],[3,-.55,.5],[-3.2,-.2,.45]],carpentry:[[-1.8,.2,.4],[-.9,.2,.4],[1,.35,.35],[1.8,.35,.35],[2.6,-1.3,.45],[2.6,-.3,.45],[-2.6,-1.95,.45],[-1.5,-1.95,.45],[-.4,-1.95,.45],[.7,-1.95,.45],[1.8,-1.95,.45]],
 leather:[[-1.1,-.75,2],[1.6,-1.55,.6],[3.05,-.75,.6],[1.4,1,.35],[2.1,1,.35],[-3.05,.55,.45],[-2.8,1.5,.4],[3.1,.75,.35]],candles:[[.95,-.8,1.9],[-2.9,-1.35,.45],[-2.2,-1.35,.45],[-1.6,-1.35,.4],[-1.35,1,.42],[-2.9,2.04,.3],[-2.3,2.04,.3]]};
// [x, z, the way they face, what they do, for how long, tool]
const SPOT={smithy:{fire:[-1.55,1.65,PI,'stand',9],work:[1.3,-.5,0,'hammer',26,'hammer'],cool:[2.05,-.75,.9,'pick',4],out:[-1.7,1.55,0,'pick',3]},
 weaver:{fire:[.55,-2.05,PI,'pick',12],work:[2.25,-.35,PI/2,'weave',40],cool:[-2.2,.95,-1.4,'pick',7],out:[.9,1.6,0,'pick',3]},
 pottery:{fire:[1.25,-.45,0,'throw',34],work:[1.25,-.45,0,'throw',14],cool:[-1.55,1.75,PI,'pick',9],out:[2,1.5,0,'pick',3]},
 carpentry:{fire:[1.4,-.35,0,'saw',22,'saw'],work:[-1.35,-.6,0,'hammer',18,'hammer'],cool:[-1.35,-.6,0,'wipe',8],out:[-2,1.25,0,'pick',3]},
 leather:{fire:[1.45,-.75,PI-.1,'hang',14],work:[1.75,.25,0,'stitch',32],cool:[-2.3,2.15,-2.3,'pick',6],out:[.4,1.95,0,'pick',3]},
 candles:{fire:[-2.5,-.5,PI,'pick',9],work:[-1.35,.2,0,'dip',34],cool:[-2.6,2.75,PI,'hang',9],out:[2.2,1.45,0,'pick',3]}};
const solidAt=k=>{const l=[...SOLID[k]];if(k!=='carpentry')for(const e of[-.45,.45])l.push([SHOP[k].counter[0]+e,SHOP[k].counter[1],.32]);const keep=[...Object.values(SPOT[k]),[SHOP[k].counter[0],SHOP[k].counter[1]+.8]],big=l.filter(q=>q[2]>=.9);
 return(X,Z,st)=>{if(st<1)return false;if(big.some(q=>hypot(X-q[0],Z-q[1])<q[2]))return true;return st>4&&l.some(q=>hypot(X-q[0],Z-q[1])<q[2]+.12)&&!keep.some(q=>hypot(X-q[0],Z-q[1])<.78)}};
const KINDS={};for(const k of LIST){const S=SHOP[k];KINDS[k]={r:S.r,step:S.step,bare:S.r-.3,door:S.door,what:S.what,info:S.info,most:1,icon:S.icon,fade:2.9,stages:S.stages,solid:solidAt(k),shape(b,st,g){const G=new T.Group(),o=kits();SHAPE[k](o,G,st,g);if(st>4){const l=counter(k,o.k,g);join(G,o);G.goods=l.map((q,i)=>{const a=new Kit(true);GOOD[k](a,...q,i);const m=a.mesh();m.visible=false;G.add(m);return m})}else join(G,o);return G}}}

// ---- what is in each: raw materials, and things on the counter
const blank=()=>Object.fromEntries(LIST.map(k=>[k,{raw:0,goods:0,due:0}])),wares=()=>E().wares||=blank(),of=k=>wares()[k],one=k=>built(k)[0];
const show=k=>{const b=one(k);if(b&&b.m&&b.m.goods)b.m.goods.forEach((m,i)=>m.visible=i<of(k).goods)},showAll=()=>LIST.forEach(show);
const coins=n=>`${n} coin${n===1?'':'s'}`,keeper=k=>{const w=E().who.find(w=>w[1]===SHOP[k].job),f=w&&x.folk(w[0]);return f||null},first=f=>f.name.replace(/^Old /,'').split(/[ ,]/)[0];

// ---- the day's work, as a list of places to go
const put=(b,q,o={})=>{const w=world(b,q[0],q[1]);return{x:w.x,z:w.z,face:Math.atan2(sin(b.ry+q[2]),cos(b.ry+q[2])),act:q[3],secs:q[4],tool:q[5],exact:1,...o}};
// a tree out on the edge of the woods, to gather what has come down
function tree(b){let l=null,d=1e9;for(const t of Wilds.wood){if(t.gone||t.held)continue;const q=hypot(t.x-b.x,t.z-b.z);if(q<d&&q<90&&W.stream(t.x,t.z)>5){d=q;l=t}}return l}
const CLAY=[90,170],WAYS=[[-2,208],[30,322],[122,279],[2,216]];
const away=()=>{const p=h.hero(),l=WAYS.filter(q=>hypot(q[0]-p.x,q[1]-p.z)>80);return l.length?l[R()*l.length|0]:null};
function fetch(k,b){const S=SHOP[k],w=of(k),got=()=>{w.raw+=S.load;if(S.cost)x.pay(S.cost,'stuff')},home=t=>put(b,SPOT[k].cool,{act:'pick',secs:4,tool:t}),e=E();
 w.short=0;if(S.cost&&e.purse<S.cost&&!(k==='smithy'&&h.mines)){w.short=1;return[]}
 if(k==='weaver'||k==='candles')return[put(b,SPOT[k].fire,{tool:'basket',secs:k==='weaver'?14:9,then:()=>{w.raw+=S.load}})];
 if(k==='carpentry'){const t=tree(b);if(!t)return[];const a=Math.atan2(b.x-t.x,b.z-t.z);return[{x:t.x+sin(a)*1.5,z:t.z+cos(a)*1.5,face:a+PI,act:'chop',secs:16,tool:'axe',loose:1},{...home('timber'),then:got}]}
 if(k==='pottery')return[{x:CLAY[0],z:CLAY[1],face:PI,act:'pick',secs:14,tool:'bucket',loose:1},{...home('bucket'),then:got}];
 if(k==='smithy'&&h.mines){h.mines().send(keeper(k));return[]}
 const g=away();return g?[{x:g[0],z:g[1],face:0,act:'stand',secs:1,tool:'basket',gone:70,loose:1},{...home('basket'),then:got}]:[]}
function make(k,b){const S=SHOP[k],w=of(k),q=SPOT[k],n=k==='candles'?3:1,forge=k==='smithy',at=forge&&world(b,1.3,.45);
 const saw=(f,dt,hit)=>{if(hit&&!f.saw&&x.near(f,16))h.sfx.hiss('bandpass',2100+R()*300,1.3,.05,.16,{attack:.05,to:1500});f.saw=hit},fire={start(){lit.set(k,1)}};
 return[put(b,q.fire,k==='carpentry'?{fx:saw}:fire),put(b,q.work,forge?{fx:(f,dt,hit)=>x.L().life().strike(f.m,hit,true,at.x,at.z)}:{}),...(k==='pottery'?[]:[put(b,q.fire,{secs:q.fire[4]*.6,...(k==='carpentry'?{fx:saw}:{})}),put(b,q.work,forge?{fx:(f,dt,hit)=>x.L().life().strike(f.m,hit,true,at.x,at.z)}:{})]),put(b,q.cool),
  put(b,q.out,{tool:k==='pottery'||k==='candles'||k==='smithy'?'basket':undefined,then:()=>{if(w.raw<1)return;const m=Math.min(n,w.raw,S.cap-w.goods);w.raw-=m;w.goods+=m;b.made=(b.made||0)+m;b.all=(b.all||0)+m;show(k)}})]}
const lit=new Map();
function task(f){const k=JOBS[x.trade(f)],b=k&&one(k);if(!b)return[];const w=of(k),S=SHOP[k],full=w.goods>S.cap-(k==='candles'?3:1),A=k==='smithy'&&h.arms&&h.arms();
 // the smithy makes steel for soldiers, and arms for its rack: see armoury.js
 if(A){const o=A.order(w,full);if(o){const l=w.raw<o.raw?fetch(k,b):make(k,b);if(w.raw>=o.raw)l[l.length-1].then=()=>A.made(o,w);if(l.length)return l}}
 if(full)return[];return w.raw<1?fetch(k,b):make(k,b)}
// where they are when there is nothing to make
function rota(f,put2){const k=JOBS[x.trade(f)],b=k&&one(k);if(!b)return false;const[X,Z]=SHOP[k].counter,[a,c]=SHOP[k].door;put2(b,X,Z-.8,0,'stand');put2(b,a,c-.4,1.2,'sweep','broom');put2(b,a+.5,c+.6,.3,'chat');return true}

// ---- buying. Everybody who lives here comes to want one of these now and then, and goes to the counter for it
const buyers=new Set();
function sell(k,n=1){const w=of(k),M=h.money(),p=SHOP[k].price,can=M.people(2).reduce((a,f)=>a+M.pocket(f),0)*.5,m=Math.min(n,w.goods,floor(can/p));w.due=Math.max(0,w.due-n);if(m<1)return 0;w.goods-=m;x.earn(M.fund(2,m*p),'craft');show(k);return m}
function hourly(q,seen,n){if(q<8||q>=18)return;for(const k of LIST){if(!one(k))continue;const w=of(k);w.due=Math.min(4,w.due+n*SHOP[k].want/10);if(w.due<1||w.goods<1)continue;const c=Math.min(floor(w.due),w.goods);if(!seen){sell(k,c);continue}
  for(const f of buyers)if(!f.toil||f.gone)buyers.delete(f);if(buyers.size>1)continue;const f=x.mine().filter(f=>!x.busy(f)&&!f.guest&&!f.bed&&!f.serve&&!f.toil&&!f.hidden&&!(f.down>0)).sort(()=>R()-.5)[0];if(!f)return;const b=one(k),[X,Z]=SHOP[k].counter,o=x.L().nights.homeOf(f.id),d=o&&o.step;buyers.add(f);
  f.toil=[put(b,[X+(R()-.5)*.8,Z+.85,PI,'pick',4,'basket'],{loose:1,then:()=>{sell(k,c)}}),...(d?[{x:d.x,z:d.z,face:(o.ry||0)+PI,act:'pick',secs:2,tool:'basket'}]:[])]}}
// while you sleep the same work is done, an hour at a time
function night(q){if(q<7||q>=17.5)return;for(const k of LIST){if(!one(k)||!keeper(k))continue;const w=of(k),S=SHOP[k],n=k==='candles'?3:1;if(k==='smithy'&&h.arms&&h.arms().night(w,w.goods>S.cap-n))continue;if(w.goods>S.cap-n)continue;if(w.raw<1){if(k==='smithy'&&h.mines){h.mines().night(w);continue}if(E().purse<S.cost)continue;x.pay(S.cost,'stuff');w.raw+=S.load;continue}const m=Math.min(n,w.raw);w.raw-=m;w.goods+=m;one(k).made=(one(k).made||0)+m;one(k).all=(one(k).all||0)+m}}

// ---- fires: the forge, the kiln and the wax pot
const FIRE={smithy:[-1.55,.42,.92,.62],pottery:[-1.55,.78,.1,.5],candles:[-1.35,1,.03,.4]},fires=new Map();
function put_out(b){const f=fires.get(b);if(!f)return;fires.delete(b);f.g&&W.scene.remove(f.g);f.halo&&W.scene.remove(f.halo);const i=W.flames.indexOf(f);if(i>=0)W.flames.splice(i,1)}
function kindle(){for(const b of[...fires.keys()])if(one(b.kind)!==b)put_out(b);for(const k in FIRE){const b=one(k);if(!b||!b.m||fires.has(b))continue;const[X,Z,y,s]=FIRE[k],p=world(b,X,Z),n=W.flames.length;W.flame(p.x,b.y+(k==='smithy'?y:height(p.x,p.z)-b.y+y),p.z,s,{roof:1});fires.set(b,W.flames[n])}}
let slow=0;function update(dt){if((slow-=dt)>0)return;slow=1.5;kindle()}

// ---- for you: the counter, and at the smithy and the carpenter's the forge, the anvil and the bench as well
const things=new Map();
function near(){const o=[];for(const k of LIST){const b=one(k);if(!b)continue;let l=things.get(k);if(!l||l.b!==b){const S=SHOP[k],at=(X,Z,q)=>({...world(b,X,Z),...q});l=[at(S.counter[0],S.counter[1]+.1,{kind:'shop',shop:k,name:S.name,h:.45,r:.9,reach:2})];if(k==='smithy')l.push(at(1.3,.45,{kind:'anvil',name:'Anvil',h:.6,r:.95}),at(-1.55,.75,{kind:'furnace',name:'Forge',h:1.2,r:1.1,reach:2.2}));if(k==='carpentry')l.push(at(-1.35,.2,{kind:'bench',name:'Workbench',h:.9,r:1.1}));l.b=b;things.set(k,l)}o.push(...l)}return o}
function panel(k){const S=SHOP[k],w=of(k),f=keeper(k),n=w.goods,rows=[],who=f?`${first(f)} works here${k==='smithy'&&h.mines?h.mines().wants()?` and ${h.mines().wants()}`:'':w.raw<1&&f.toil?` and ${S.fetch}`:''}.`:`Nobody works here yet. It wants a ${S.job}.`,m=S.raw[0];
 for(const i in S.sells){const c=Math.round(S.sells[i]*(W.renown?W.renown.mark('own',i):1));rows.push({icon:i,name:W.renown?W.renown.label('own',i):h.name(i),info:n?'Made here':'Nothing on the counter just now',cost:`<em class="${h.count('coins')>=c?'ok':'no'}">${coins(c)}</em>`,off:n<1||h.count('coins')<c,label:'Buy',go:()=>{if(h.give(i,1)){if(W.renown)W.renown.got('own',i);h.take('coins',c);w.goods--;x.earn(c,'craft');show(k);h.save()}panel(k)}})}
 for(const i in S.raw[1]){const c=h.count(i);if(!c)continue;const q=Math.min(c,Math.max(0,12-w.raw));rows.push({icon:i,name:`Bring ${i==='ironbar'?'iron':m}`,info:`You have ${c} ${h.name(i).toLowerCase()}. It saves a trip.`,cost:'',off:!q,label:q?`Leave ${q}`:'Full',go:()=>{h.take(i,q);w.raw+=q;w.short=0;h.sfx.bench();h.save();panel(k)}})}
 if(k==='smithy'&&h.arms)rows.push(h.arms().row());
 rows.push({icon:'key',name:'That is all',info:'',cost:'',label:'Close',go:()=>h.close()});
 h.panel(S.name[0].toUpperCase()+S.name.slice(1),`${who} On the counter: ${n} ${S.good[n===1?0:1]}. ${w.short&&w.raw<1?`There is no money in the town’s purse for ${m}.`:w.raw?`Enough ${m} for ${w.raw} more.`:m==='hides'?'The hides are used up.':`The ${m} is used up.`} People here buy them, and it goes to the town.${k==='smithy'&&h.mines&&w.raw<1?` ${h.mines().shortOf()}`:''}`,rows)}

const r1=v=>Math.round(v*100)/100;
return{x,parts:{shed,table,sign,tub,hut,slab,tube,kits,join},KINDS,LIST,SHOP,JOBS,is:t=>t in JOBS,TRADES:Object.fromEntries(LIST.map(k=>[k,[SHOP[k].job,SHOP[k].name]])),task,rota,hourly,night,update,near,panel,show:showAll,sell,of,keeper,fires,
 save:()=>Object.fromEntries(LIST.map(k=>[k,[of(k).raw,of(k).goods,r1(of(k).due)]])),
 load(d){const o=blank();if(d&&typeof d==='object')for(const k of LIST){const q=d[k];if(!Array.isArray(q))continue;o[k].raw=Math.min(24,Math.max(0,floor(+q[0]||0)));o[k].goods=Math.min(SHOP[k].cap,Math.max(0,floor(+q[1]||0)));o[k].due=Math.min(4,Math.max(0,+q[2]||0))}buyers.clear();things.clear();return o}}},{SHOP,LIST,JOBS,ICONS})})();
