// The house of whoever rules a town, as it stands outside: a lord's hall in Greywater, a king's hall of ships in Thornmere, a sandstone
// castle in Saffra, and a meeting house in the town of your own. All four are long halls at heart, each built the way its own people build.
// The towns' crews put them up a stage at a time, like any other building. What is inside is in longhalls.js, and who lives there in rulers.js.
// Strongholds(W) gives KINDS, in the same form as the buildings in estate.js. Everything is measured from the middle of the plot, the front facing +z.
//   way: where you step to go in. floor: the open ground in front, [x, z]. chair: a place beside the door where the ruler likes to stand and look out. flags: where the banners hang, [x, y, z, how wide]
const Strongholds=W=>{
const T=THREE,PI=Math.PI,{sin,cos,abs,floor,hypot,pow,sign}=Math,{Kit,bend,box,cyl,cone,ball,lathe,shade,smooth,at,C,masonry,cloth,glow,stoneG}=Models;
const hash=(n,k)=>{const v=sin(n*127.1+k*311.7)*43758.5453;return v-floor(v)},tube=(p,r,n=14,s=8)=>new T.TubeGeometry(new T.CatmullRomCurve3(p.map(a=>new T.Vector3(...a))),n,r,s),tone=(c,f)=>new T.Color(c).multiplyScalar(f),on=M=>[0,0,0,0,0,0,1,1,1,M];
// a grid of points turned into a skin. P(i, j) gives [x, y, z]
const skin=(n,m,P,flip)=>{const p=[],ix=[];for(let j=0;j<=m;j++)for(let i=0;i<=n;i++)p.push(...P(i,j));for(let j=0;j<m;j++)for(let i=0;i<n;i++){const a=j*(n+1)+i,b=a+n+1;flip?ix.push(a,b,a+1,b,b+1,a+1):ix.push(a,a+1,b,b,a+1,b+1)}const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setIndex(ix);g.computeVertexNormals();return g};
const kits=()=>{const k=new Kit(true),ms=new Kit(true),g=new Kit(),c=new Kit(true);k.uv=.6;ms.uv=.45;c.uv=.9;return{k,ms,g,c,mesh(){const m=k.mesh();if(ms.p.length)m.add(ms.mesh(masonry));if(c.p.length)m.add(c.mesh(cloth));if(g.p.length)m.add(g.mesh(glow));return m}}};

// ---- the long hall itself: bowed sides, a roof that sweeps down from a lifted ridge, and a gable at each end.
// o: L half its length, w half its width, z its middle, h the walls, H the roof above them, lift how far the ends of the ridge rise, over the eaves,
//   c the roof, rows of shingles, pow how the roof curves (over 1 hangs like cloth, under 1 swells like thatch), wall, board, stage
function hall(o){const{L,w,z:Z,h,H,lift}=o,over=o.over??.55,end=o.end??.6,e_=o.pow??1.25,{k,ms}=o,st=o.stage;
 const half=u=>w*(1-.17*u*u),P=(e,u,s,out=0)=>{const b=half(clamp(u,-1,1))+over,y0=h-.42,n=out*.8;return[e*(b*s+n*.7),y0+(H+.42)*pow(Math.max(0,1-s),e_)-Math.max(0,s-1)*2+lift*u*u*u*u*(1-s*.75)+n+.03*sin(u*7+s*4),Z+u*(L+end)+sign(u)*pow(abs(u),6)*(1-s)*(o.rake??.3)]};
 // the footing
 ms.add(skin(56,3,(i,j)=>{const a=i/56*2*PI,s=sin(a),c=cos(a),r=1/Math.max(abs(s),abs(c)),q=1-(j?.0:-.03)+(j<3?.06:0)-.01*sin(a*11),v=clamp(c*r,-1,1);return[s*r*(half(v)*q+.12),-.6+j*.36+.02*sin(a*17+j),Z+c*r*(L+.1)*q]},true),(x,y,z)=>tone(o.foot||C.stone,.86+.22*abs(sin(x*3.1+floor(y*4)*1.7)*sin(z*2.7+floor(y*4)))));
 if(st<5)k.add(skin(2,14,(i,j)=>{const u=j/7-1;return[(i-1)*half(u)*.98,.36,Z+u*L]}),(x,y,z)=>tone(C.plank,.9+.25*(floor(z*3)&1)));
 // posts and rafters: all there is of it for a while, and what holds it up afterwards
 if(st>1)for(let i=-3;i<=3;i++)for(const e of[-1,1]){const u=i/3*.97,b=half(u);k.add(cyl(.09,.12,h+.4,9),shade(C.wood,1.35),e*(b+.05),h/2,Z+u*L);if(st<4)k.add(tube([0,.25,.5,.75,1].map(s=>P(e,u,s,-.08)),.075,16),shade(C.wood,1.3))}
 if(st===2||st===3)k.add(tube([-1,-.6,0,.6,1].map(u=>{const p=P(1,u,0,-.05);return[0,p[1],p[2]]}),.1,24),shade(C.wood,1.3));
 if(st>2){const col=o.wall;for(const e of[-1,1])k.add(skin(30,8,(i,j)=>{const u=i/15-1,t=j/8;return[e*(half(u)-.02+.03*sin(t*PI)),.1+t*(h-.05),Z+u*L]},e<0),o.skin||((x,y,z)=>tone(col,(.62+.4*smooth(0,1.1,y))*(floor(z*3.2)&1?1:.88))));
  // the ends, filled in up to the roof
  for(const f of[-1,1])k.add(skin(24,12,(i,j)=>{const x=i/12-1,b=half(1),s=abs(x)*b/(b+over),top=h-.42+(H+.42)*pow(1-s,e_)+lift*(1-s*.75)-.12,t=j/12;return[x*b,.1+t*(top-.1),Z+f*L]},f<0),o.gable||((x,y,z)=>tone(col,(.6+.42*smooth(0,1.1,y))*(floor(x*3.2+40)&1?1:.86))))}
 if(st>3){const J=o.rows||10,I=o.cols||26,c=new T.Color(o.c),cc=new T.Color(o.c2||o.c);
  for(const e of[-1,1]){k.add(skin(24,10,(i,j)=>P(e,i/12-1,j/10,-.03),e>0),shade(o.c,.5));
   // from underneath, so that the eaves are not hollow
   k.add(skin(24,4,(i,j)=>P(e,i/12-1,j/4,-.08),e<0),shade(C.wood,.8));
   for(let j=0;j<J;j++)for(let i=0;i<I;i++){const q=(j&1)*.5,s0=j/J,s1=Math.min(1.02,(j+1.35)/J),u0=(i+q)/I*2-1,u1=Math.min(1,(i+1+q)/I*2-1);if(u0>=.999)continue;const n=hash(i*3+j*57,e+2),thick=o.thick||.07,t=n<.16?cc:c,um=(u0+u1)/2,g=.0012*I;
    k.add(skin(3,4,(a,b)=>{const x=a/3,y=Math.min(1,b/3),u=u0+g*.02+(u1-u0-g*.04)*x,round=(o.round??.35)*(1-4*(x-.5)**2)-(o.round??.35)*.5;return P(e,u,s0+(s1-s0)*y+(b>=3?round/J*.7:0),b>3?-.02:.012+(thick)*y)},e>0),(x,y,z)=>_c.copy(t).multiplyScalar(.7+.5*n+.05*sin(z*31+x*17)));}}
  // the ridge, and boards along the edges of the gables that cross at the top
  k.add(tube([-1,-.75,-.4,0,.4,.75,1].map(u=>{const p=P(1,u,0,.06);return[0,p[1]+.02,p[2]]}),o.ridge||.12,40),shade(o.edge||C.wood,1.5));
  for(const f of[-1,1])for(const e of[-1,1]){const p=[1.0,.8,.6,.4,.2,0].map(s=>{const q=P(e,f,s,.05);q[2]+=f*.06;return q}),t=p[5];if(o.horn)p.push([-e*.28,t[1]+.42*o.horn,t[2]+f*.08],[-e*.62,t[1]+.95*o.horn,t[2]+f*.16],[-e*.72,t[1]+1.3*o.horn,t[2]+f*.2],[-e*.5,t[1]+1.5*o.horn,t[2]+f*.2],[-e*.34,t[1]+1.32*o.horn,t[2]+f*.2]);
   k.add(tube(p,.085,40),shade(o.edge||C.wood,1.75));if(o.horn)k.add(ball(.13,10,8),o.gold||0xc09a4a,...p[p.length-1])}}
 return{half,P,front:Z+L}}
const _c=new T.Color(),clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
// a round-headed double door with a carved frame. M: where it is on the wall, facing out along its own +z
function door(o,M,w,h,col,trim){const{k,ms}=o,a=(g,c,x=0,y=0,z=0,rx=0,ry=0,rz=0)=>k.add(g,c,x,y,z,rx,ry,rz,1,1,1,M),s=new T.Shape();s.moveTo(-w,0);s.lineTo(-w,h-w);s.absarc(0,h-w,w,PI,0,true);s.lineTo(w,0);s.closePath();
 a(new T.ExtrudeGeometry(s,{depth:.07,bevelEnabled:false,curveSegments:14}),(x,y)=>tone(col,(floor((x+4)*4.6)&1?1:.82)*(abs(x)<.03?.35:1)));for(const e of[-1,1])a(tube([[e*(w+.08),-.1,.1],[e*(w+.1),(h-w)*.55,.12],[e*(w+.07),h-w,.1]],.11,12),shade(trim,1));a(new T.TorusGeometry(w+.08,.11,8,26,PI),shade(trim,1.05),0,h-w,.1);
 for(const y of[.45,1.25])for(const e of[-1,1]){a(box(w*.78,.08,.03),0x35373e,e*w*.52,y,.085);a(ball(.045,8,6),0x35373e,e*w*.12,y,.1)}for(const e of[-1,1])a(new T.TorusGeometry(.085,.018,7,16),0xc09a4a,e*.14,1.0,.11);
 for(let i=0;i<7;i++){const q=(i+.5)/7*PI;a(ball(.05,8,6),0xc09a4a,cos(q)*(w+.08),h-w+sin(q)*(w+.08),.2)}
 for(let i=0;i<2;i++)ms.add(box(w*2.5+.5-i*.35,.16,.62),shade(C.stone,1.1-i*.05),0,-.03+i*.13,.62-i*.34,0,0,0,1,1,1,M)}
function eye(o,M,r,col=C.wood){const{k,g}=o,a=(q,c,x=0,y=0,z=0,rx=0,ry=0,rz=0)=>k.add(q,c,x,y,z,rx,ry,rz,1,1,1,M);g.add(new T.CircleGeometry(r,22),C.glow,0,0,.03,0,0,0,1,1,1,M);a(new T.TorusGeometry(r+.03,.065,8,24),shade(col,1.6),0,0,.04);a(box(r*2,.04,.04),shade(col,1.5),0,0,.05);a(box(.04,r*2,.04),shade(col,1.5),0,0,.05)}
// a lantern on a bracket, a shield, a post with a bowl of fire, a stump to sit on, the high seat
const lantern=(o,x,y,z)=>{o.k.add(cone(.13,.1,10),0x4a4d58,x,y+.31,z).add(cyl(.012,.012,.3,4),0x2a2024,x,y+.48,z);o.g.add(lathe([[.03,0],[.11,.08],[.11,.2],[.03,.27]],10),C.glow,x,y,z)};
const shield=(o,M,r,a,b,n)=>{const q=on(M);o.k.add(bend(new T.CylinderGeometry(r,r,.05,30,3),v=>{v.y+=.12*(1-hypot(v.x,v.z)**2/r/r)}).rotateX(PI/2),(x,y)=>tone((n&1?floor((Math.atan2(y,x)+PI)/PI*4+.001)&1:abs(x)<r*.33)?b:a,.92+.1*sin(x*23)),...q).add(new T.TorusGeometry(r,.035,7,28),0x6a6e76,...q).add(ball(.09,12,8),0x9aa0a8,0,0,.13,0,0,0,1,1,1,M)};
const stump=(k,x,y,z,s=1)=>{k.add(bend(new T.CylinderGeometry(.24*s,.29*s,.44,16,3),v=>{const a=Math.atan2(v.x,v.z),q=1+.05*sin(a*5+x)+.03*sin(a*11);v.x*=q;v.z*=q}),shade(0x5c4334,.9+.3*hash(x,z)),x,y+.2,z).add(new T.CircleGeometry(.225*s,16).rotateX(-PI/2),(X,Y,Z)=>tone(0xb08a5e,.8+.25*(floor(hypot(X,Z)*30)&1)),x,y+.425,z)};
function chair(o,x,y,z,ry,a,b,style){const M=at(x,y,z,ry),q=(g,c,X=0,Yy=0,Zz=0,rx=0,r2=0,rz=0)=>o.k.add(g,c,X,Yy,Zz,rx,r2,rz,1,1,1,M);q(bend(box(.78,.4,.62,4,3,4),v=>{v.x*=1-.08*v.y}),shade(a,.9),0,.2,-.12);q(box(.66,.07,.5),b,0,.42,-.08);const h=style==='sand'?1.75:1.9;q(bend(box(.8,h,.12,6,10,1),v=>{const t=v.y/h+.5;v.x*=style==='sand'?1-pow(t,3)*.85:1-.28*t+.16*sin(t*PI);v.z-=t*t*.16}),(X,Y)=>tone(a,.85+.2*abs(sin(X*9)*sin(Y*7))),0,h/2,-.42);
 for(const e of[-1,1]){q(tube([[e*.4,0,.16],[e*.41,.4,.18],[e*.4,.7,.16],[e*.4,.72,-.36]],.05,16),shade(a,1.25));q(ball(.075,10,8),0xc09a4a,e*.4,.74,.18);if(style!=='sand')q(tube([[e*.36,.3,-.44],[e*.34,1.3,-.52],[e*.44,1.95,-.6],[e*.62,2.2,-.56],[e*.66,2.05,-.5]],.05,18),shade(a,1.4))}q(ball(.1,12,8),0xc09a4a,0,h+(style==='sand'?.03:.0),-.6)}
const bowl=(o,x,y,z)=>{o.k.add(tube([[x,y,z],[x+.03,y+.6,z],[x,y+1.15,z]],.055,8),0x35373e).add(lathe([[.05,0],[.24,.07],[.3,.22],[.27,.24]],16),0x35373e,x,y+1.12,z);for(let i=0;i<5;i++)o.g.add(ball(.07,7,5),i&1?0xff7a2c:0xffb054,x+sin(i*2.4)*.13,y+1.32+.02*(i%2),z+cos(i*2.4)*.13)};

// ---- Greywater. Plum shingles that sweep nearly to the ground, whitewashed walls between dark beams, and two thin towers that lean a little
function lord(b,st,g){const o=kits(),{k,ms}=o,plum=0x6e3f63,PX=[-3.55,3.5],h=2.0;
 const S=hall({...o,L:4.5,w:2.9,z:-2.1,h,H:4.1,lift:1.25,pow:1.45,over:.85,end:.55,c:plum,c2:0x86507a,rows:12,cols:24,round:.7,thick:.08,edge:0x5a4034,stage:st,skin:(x,y,z)=>tone(0xb09a84,(.55+.45*smooth(0,1.2,y))*(.95+.06*sin(z*9+y*5))),gable:(x,y)=>tone(0xb09a84,(.55+.45*smooth(0,1.2,y))*(.95+.06*sin(x*9+y*5)))});
 // the towers: round, thinner as they rise, each under a tall hat of its own
 if(st>1)PX.forEach((x,i)=>{const H=[6.2,5.1][i],z=1.75,y=g(x,z),top=st>3?H:st>2?H*.7:H*.35,lean=[-.28,.22][i],r=.98;ms.add(bend(new T.CylinderGeometry(r*.82,r*1.12,top,28,16,true),v=>{const t=(v.y+top/2)/H;v.x+=lean*t*t;const a=Math.atan2(v.x,v.z),q=1+.02*sin(a*5+t*9);v.x*=q;v.z*=q}),(X,Y,Z)=>tone(C.stone,1.05*(.82+.3*hash(floor(Math.atan2(X,Z)*3.2+(floor(Y*3.4)&1)*.5),floor(Y*3.4)))),x,y+top/2-.3,z);
  if(st<4)k.add(new T.CylinderGeometry(r*.85,r*.85,.06,20),shade(C.plank,1.1),x,y+top-.32,z);
  else{const cy=y+H-.35,X=x+lean*.95,hat=[[1.42,-.3],[1.22,.02],[.78,.8],[.42,1.9],[.17,3.0],[.02,3.9]],s=[1,.86][i];k.add(bend(lathe(hat,32,{n:20}),v=>{const t=clamp(v.y/3.9,0,1);v.x+=(i?.55:-.7)*t*t}),(a,Y,c)=>tone(i?0x86507a:plum,.6+.5*hash(floor(Math.atan2(a,c)*3.6+(floor(Y*4.2)&1)*.5),floor(Y*4.2))),X,cy,z,0,0,0,s).add(ball(.11,10,8),0xd9b468,X+(i?.55:-.7)*s,cy+3.93*s,z).add(cyl(.014,.014,.6,5),0xd9b468,X+(i?.55:-.7)*s,cy+4.2*s,z);
   ms.add(new T.TorusGeometry(r*.92,.09,8,28),shade(C.stone,1.25),X,cy-.3,z,PI/2);if(st>4)for(const[a,q]of[[.1,H*.36],[i?-.4:.5,H*.66],[i?.9:-.9,H*.5]])eye(o,at(x+lean*q*q/H/H+sin(a)*r*(1.08-.28*q/H),y+q,z+cos(a)*r*(1.08-.28*q/H),a),.22)}});
 if(st>4){const F=S.front;door(o,at(0,.24,F+.03),.82,2.35,0x5a3a4e,0x5a4034);for(const e of[-1,1])eye(o,at(e*1.75,1.55,F+.03),.36);eye(o,at(0,4.35,F+.03),.5);
  // dark beams across the white of the gable, in curves
  for(const e of[-1,1]){k.add(tube([[e*2.45,.3,F+.06],[e*2.2,1.8,F+.08],[e*1.3,3.0,F+.08],[e*.62,3.75,F+.08]],.085,20),shade(C.wood,1.35)).add(tube([[0,2.9,F+.08],[e*.7,2.95,F+.08],[e*1.35,2.75,F+.08],[e*1.95,2.2,F+.08]],.075,18),shade(C.wood,1.35));for(const u of[-.55,-.05,.45])eye(o,at(e*(S.half(u)+.02),1.2,-2.1+u*4.5,e*PI/2),.27)}
  // a hood over the door on two crooked posts
  for(const e of[-1,1])k.add(tube([[e*1.15,g(e*1.15,F+1.35),F+1.35],[e*1.22,1.2,F+1.3],[e*1.05,2.2,F+1.2],[e*.7,2.75,F+.7]],.085,16),shade(C.wood,1.45));
  k.add(skin(16,6,(i,j)=>{const x=i/8-1,t=j/6;return[x*1.5,3.25-.95*pow(abs(x),1.5)-.28*t,F-.02+t*1.65]},true),(x,y,z)=>tone(plum,.68+.45*hash(floor(x*4+20),floor(z*4)))).add(skin(16,6,(i,j)=>{const x=i/8-1,t=j/6;return[x*1.48,3.19-.95*pow(abs(x),1.5)-.28*t,F-.02+t*1.6]}),shade(C.wood,.8)).add(tube([-1,-.6,-.25,0,.25,.6,1].map(x=>[x*1.5,3.0-.95*pow(abs(x),1.5),F+1.63]),.06,30),shade(C.wood,1.7));
  lantern(o,0,2.25,F+1.5);
  for(const[x,z,c]of[[-1.55,F+.75,0xe07a8c],[1.3,F+.42,0xf0c060],[-2.2,F+.5,0xb79af0]])W.pot(k,x,g(x,z),z,1.15,c);chimney(o,-1.35,h+1.6,-4.2,2.2)}
 return o.mesh()}
function chimney(o,x,y,z,h){o.ms.add(bend(new T.CylinderGeometry(.26,.36,h,12,6),v=>{v.x+=sin(v.y*1.7)*.12}),C.dstone,x,y+h/2,z);o.k.add(cone(.4,.36,10),0x4a4048,x,y+h+.2,z)}

// ---- Thornmere. The biggest hull they ever turned over, with a second one set across it for a porch, and a carved beast at every prow
function prow(k,x,y,z,ry,s,col){const M=at(x,y,z,ry,s),q=(g,c,X=0,Y=0,Z=0,a=0,b=0,d=0,sx=1,sy=sx,sz=sx)=>k.add(g,c,X,Y,Z,a,b,d,sx,sy,sz,M),gold=0xd0a040;
 // the neck: rings of decreasing size along a curve, scaled like a fish
 const c=new T.CatmullRomCurve3([[0,-.6,-.6],[0,.05,.05],[0,.75,.38],[0,1.4,.3],[0,1.85,.42]].map(p=>new T.Vector3(...p))),n=26,V=new T.Vector3();
 q(skin(12,n,(i,j)=>{const t=j/n,a=i/12*2*PI,p=c.getPoint(t),d=c.getTangent(t,V),r=.23-.09*t;return[p.x+cos(a)*r*.8,p.y+sin(a)*r*-d.z,p.z+sin(a)*r*d.y]}),(X,Y,Z)=>tone(col,.75+.4*(floor(Y*9)&1)));
 // the head: a long muzzle, an open jaw, eyes, and a mane that curls back
 q(bend(box(.3,.26,.72,6,5,10),v=>{const t=v.z/.72+.5;v.x*=1.05-.5*t;v.y*=1-.35*t;v.y+=.05*sin(t*PI)+(t>.8?.05:0)}),shade(col,1.12),0,1.98,.72);q(bend(box(.22,.1,.6,5,3,8),v=>{const t=v.z/.6+.5;v.x*=1-.45*t;v.y-=.09*t*t}),shade(col,.95),0,1.76,.66,.2);for(const e of[-1,1]){q(ball(.055,10,8),gold,e*.13,2.06,.62);q(tube([[e*.1,2.08,.42],[e*.2,2.3,.22],[e*.18,2.52,.0],[e*.08,2.55,-.12]],.045,12),shade(col,1.35));for(let i=0;i<4;i++)q(cone(.018,.075,5),0xe8dcc0,e*.075,1.83,.72+i*.075,PI)}
 for(let i=0;i<5;i++)q(tube([[0,1.95-i*.3,.3+.02*i],[0,2.0-i*.3,.05],[0,1.86-i*.3,-.12],[0,1.78-i*.3,-.02]],.05-.004*i,10),i&1?gold:shade(col,1.3));q(new T.TorusGeometry(.17,.035,7,20),gold,0,1.15,.36,PI/2-.1)}
function king(b,st,g){const o=kits(),{k,ms}=o,L=11.6,w=2.75,wall=1.75,Z=-2.0,red=0x7a4a3c,U=.8,half=u=>w*U*pow(Math.max(0,1-pow(abs(u),3)),.55),teal=0x3f6a64;
 const main=Thornmere.house(0,0,0,{loose:1,stage:Math.min(st,4),L,w,wall,h:3.3,col:red,board:0xb59a7c,extra:0});main.position.z=Z;
 if(st>2){const r=new Kit(true),y=wall+.35;// the porch: a smaller hull across the middle, its stern in the roof and its prow over the door
  if(st>3){const H=Thornmere.hull(r,6.2,1.75,2.15,teal,{moss:0x5a7050,sheer:.34});const m=r.mesh();m.rotation.y=-PI/2;m.position.set(0,y,-.35);o.porch=m}
  for(const e of[-1,1]){k.add(tube([[e*1.32,g(e*1.32,1.95)-.1,1.95],[e*1.38,1.1,1.95],[e*1.2,wall+.75,1.9]],.12,12),shade(C.wood,1.5));k.add(tube([[e*1.35,g(e*1.35,.5)-.1,.5],[e*1.38,1.3,.5],[e*1.3,wall+.7,.5]],.12,12),shade(C.wood,1.4))}}
 if(st>4){const zf=Z+half(0)+.04;door(o,at(0,.22,zf+.03),.8,2.2,teal,0x8a6a48);
  // shields along the side, windows between them, and the beasts
  const cols=[[0x3f6a64,0xd8c8a0],[0x7a4a3c,0xd8c8a0],[0xc09a4a,0x3f4a5a]];for(let i=0;i<8;i++){const u=(i<4?-.78+i*.155:.315+(i-4)*.155),x=u*L/2*U;shield(o,at(x,1.42,Z+half(u)+.1,-u*.25),.36,...cols[i%3],i)}
  for(const u of[-.62,-.33,.33,.62])eye(o,at(u*L/2*U+(u<0?.02:-.02),.72,Z+half(u)+.06),.2);for(const u of[-.55,0,.55])eye(o,at(u*L/2*U,1.1,Z-half(u)-.03,PI),.27);
  for(const e of[-1,1])prow(k,e*(L/2+.12),wall+2.75,Z,e*PI/2,1.05,0x6a4a34);prow(k,0,wall+2.05,2.95,0,.8,0x6a4a34);
  // the deck in front, with a rail of rope, and the seat under the porch
  for(let i=0;i<9;i++)k.add(box(3.3,.07,.27),shade(C.plank,.9+.3*hash(i,4)),0,.13,.55+i*.29);for(const e of[-1,1]){lantern(o,e*1.32,1.75,2.2);W.barrel(k,e*3.1,g(e*3.1,.9),.9);k.add(cyl(.07,.09,1,8),shade(C.wood,1.5),e*2.6,g(e*2.6,2.2)+.4,2.2).add(tube([[e*1.38,.95,2.0],[e*2,.62,2.15],[e*2.6,.85,2.2]],.03,12),0xb8a888)}
  for(const[x,z,c]of[[-1.9,.95,0x7fb0b8],[-2.4,1.2,0xf0c060]])W.pot(k,x,g(x,z),z,1.1,c);
  // an anchor nobody has moved for years
  {const x=-3.9,z=1.2,y=g(x,z),M=at(x,y,z,.5),q=(a,...p)=>k.add(a,0x4a4c54,...p,1,1,1,M);q(cyl(.06,.07,1.7,8),0,.75,0,-.25,0,0);q(new T.TorusGeometry(.62,.075,8,24,PI),0,.62,.2,-.25,0,PI);q(cyl(.05,.05,.9,7),0,1.35,-.15,0,0,PI/2);q(new T.TorusGeometry(.13,.03,6,14),0,1.65,-.23,0,0,0)}}
 const m=o.mesh();m.add(main);if(o.porch)m.add(o.porch);return m}

// ---- Saffra. A wall of sandstone with a tower at each corner and one great gate, a court to stand in, and the long hall behind it under a dome
const HB=5.7,GZ=5.5,BACK=-6.0;// half the width of the wall, where its front stands, and its back
function shah(b,st,g){const D=Desert,o=kits(),{k,ms}=o,G=o.g,sand=D.SAND,pale=D.PALE,gold=D.TILE.gold,deep=D.TILE.deep,sails=[],m0=st>4?4.1:st>3?4.1:st>2?3.1:st>1?1.7:.75,cw=3.0;
 const merlon=(x,y,z,ry=0,s=1)=>k.add(bend(box(.5*s,.62*s,.3*s,2,4,2),v=>{const t=v.y/.62/s+.5;v.x*=1-t*t*.6}),shade(sand,1.15),x,y,z,0,ry);
 // the wall, a length at a time, thicker at the foot
 const run=(x0,z0,x1,z1,h)=>{const l=hypot(x1-x0,z1-z0),ry=-Math.atan2(z1-z0,x1-x0),y=Math.min(g(x0,z0),g(x1,z1),0);ms.add(bend(box(l,h+.6,.8,Math.ceil(l*2),12,3),v=>{const t=v.y/(h+.6)+.5;v.z*=1.12-.3*t;v.z+=.02*sin(v.x*3+v.y*5);if(t>.98)v.y+=.02*sin(v.x*7)}),(X,Y,Z)=>tone(sand,.82+.26*hash(floor(X*1.5+(floor(Y*2.6)&1)*.5),floor(Y*2.6)+3)),(x0+x1)/2,(h-.6)/2+y*.5,(z0+z1)/2,0,ry);
  if(st>3){k.add(box(l,.12,.86),shade(sand,1.2),(x0+x1)/2,h-.02,(z0+z1)/2,0,ry);const n=Math.round(l/.86);for(let i=0;i<n;i++){const t=(i+.5)/n;merlon(x0+(x1-x0)*t,h+.32,z0+(z1-z0)*t,ry)}}};
 const wh=Math.min(m0,cw),gate=1.75;run(-HB,BACK,HB,BACK,wh);run(-HB,BACK,-HB,GZ,wh);run(HB,BACK,HB,GZ,wh);run(-HB,GZ,-gate-.6,GZ,wh);run(gate+.6,GZ,HB,GZ,wh);
 // corner towers with tiled caps
 for(const[x,z,i]of[[-HB,GZ,0],[HB,GZ,1],[-HB,BACK,2],[HB,BACK,3]]){const h=Math.min(m0,i<2?4.4:3.9),y=Math.min(0,g(x,z));ms.add(bend(new T.CylinderGeometry(.92,1.16,h+.6,28,14),v=>{const a=Math.atan2(v.x,v.z),q=1+.015*sin(a*7+v.y*3);v.x*=q;v.z*=q}),(X,Y,Z)=>tone(sand,.84+.26*hash(floor(Math.atan2(X,Z)*2.6+(floor(Y*2.6)&1)*.5),floor(Y*2.6)+i)),x,(h-.6)/2+y*.5,z);
  if(st>3){k.add(new T.TorusGeometry(.98,.11,8,28),shade(pale,1.1),x,h+.02,z,PI/2);D.dome(k,G,x,h-.05,z,.8,i<2?deep:gold,{drum:.42});if(st>4)for(const a of[i&1?.5:-.5,i&1?PI/2:-PI/2])D.win(k,G,at(x+sin(a)*1.0,h*.55,z+cos(a)*1.0,a),.17,.7)}}
 // the gatehouse: two square piers and a pointed arch between them
 for(const e of[-1,1]){const h=Math.min(m0,4.0);D.walls(ms,.72,h+.4,.85,shade(sand,1.05),{x:e*(gate+.62),y:-.4,z:GZ,taper:.08,p:e+2});if(st>3)for(const f of[-.45,.45])merlon(e*(gate+.62)+f,h+.25,GZ+.4,0,.9)}
 if(st>3){const s=D.point(gate+.3,4.35,0),i=D.point(gate,3.35);s.holes.push(i);ms.add(D.slab(s,1.0),(X,Y)=>tone(pale,.82+.22*(floor(Math.atan2(X,Y-1.6)*6+30)&1)),0,-.1,GZ-.5);k.add(D.slab(D.ring?D.point(.01,.01):null,.01),0,0,-9,0);for(const f of[-.56,.52])k.add(D.ring(gate,3.35,.13,.05),(X,Y)=>tone(deep,floor((abs(X)+Y)*7)&1?1.15:.7),0,-.1,GZ+f);k.add(D.slab(D.star(.36),.06),gold,0,3.72,GZ+.5);k.add(box(3.9,.16,1.1),shade(sand,1.2),0,4.1,GZ);for(let i=0;i<5;i++)merlon(-1.6+i*.8,4.45,GZ+.32,0,.95)}
 // the hall at the back of the court: long, tall in the middle, a dome over the seat and a wind tower beside it
 if(st>1){const h=Math.min(m0+.3,4.2),z=-3.55,w=4.45,d=1.95;D.walls(ms,w,h+.4,d,shade(pale,.98),{z,y:-.3,taper:.04,p:2});
  if(st===3)for(let i=-5;i<=5;i++)k.add(cyl(.08,.08,d*2+.5,7),shade(D.BEAM,1.2),i*.78,h-.2,z,PI/2);
  if(st>3){k.add(box(w*1.86,.12,d*1.86),shade(pale,.85),0,h-.02,z);D.rim(k,w*.95,d*.95,h+.12,.12,shade(sand,1.15),0,z);D.dome(k,G,0,h,z,1.65,D.TILE.blue,{drum:.7});for(const e of[-1,1]){D.dome(k,G,e*3.1,h,z,.72,gold,{drum:.35})}for(let i=-3;i<=3;i++)if(abs(i)>0)k.add(cyl(.065,.075,.5,8),shade(D.BEAM,1.2),i*1.15,h-.45,z+d*.98,PI/2);D.catcher(k,3.55,h-.1,z-.75,2.3,shade(sand,1.05))}
  if(st>4){const f=z+d*.985;D.door(k,at(0,.1,f),.78,2.55,0x7a3034,deep);for(const e of[-1,1])for(const x of[1.75,3.05])D.win(k,G,at(e*x,1.05,f),.32,1.25);
   // steps up to the door, a carpet across the court, the seat under its cloth, water and palms
   for(let i=0;i<3;i++)ms.add(box(3.1-i*.4,.13,.5),shade(pale,1.02-i*.04),0,.0+i*.09,f+.95-i*.3);D.rug(k,0,.055,1.6,0,1.5,3.9,0x8a2c34,0xc09a50);
   const X=3.35,Zs=.15;ms.add(box(2.2,.24,1.7),shade(pale,1),X,.1,Zs);D.rug(k,X,.235,Zs,0,1.9,1.4,0x8a2c34,0xc09a50);for(const e of[-1,1])k.add(cyl(.045,.055,2.9,8),D.BEAM,X+e*1.2,1.45,Zs+1.05).add(ball(.09,10,8),0xd0a040,X+e*1.2,2.94,Zs+1.05);sails.push(D.sail(k,[X-1.25,3.15,f+.1],[X+1.25,3.15,f+.1],[X+1.2,2.85,Zs+1.05],[X-1.2,2.85,Zs+1.05],0,.16));for(const[x,z,r,c]of[[-.62,-.3,.26,0x2f4f6a],[.6,-.32,.27,0xc09a50],[-.55,.42,.23,0xc09a50],[.62,.4,.24,0x2f6a7c]])k.add(ball(r,14,10),c,X+x,.31,Zs+z,0,x,0,1,.42,1);k.add(cyl(.34,.3,.06,20),0xb08a4a,X,.46,Zs).add(cyl(.06,.14,.24,10),0x8a6a38,X,.33,Zs).add(ball(.1,12,9),0xc09a50,X+.02,.57,Zs);
   for(const[x,z,s]of[[-4.35,3.9,1.2],[-4.0,4.35,.85],[4.4,4.2,1.1],[-1.5,-.95,1.05],[1.55,-.95,1.05]])D.jar(k,x,g(x,z),z,s,s>1?0x9a5c3c:0xb07a50);
   {const x=-3.4,z=1.0;const s=D.star(.95,8,.8);s.holes.push(D.star(.76,8,.8));ms.add(D.slab(s,.42).rotateX(-PI/2),pale,x,0,z);k.add(new T.ShapeGeometry(D.star(.78,8,.8)).rotateX(-PI/2),(X,Y,Z)=>tone(0x2a6a78,.9+.3*sin(X*14+Z*9)),x,.31,z).add(lathe([[.2,0],[.1,.2],[.08,.62],[.32,.78],[.34,.84],[.05,.8]],20),shade(pale,1.05),x,.1,z)}
   for(const e of[-1,1]){bowl(o,e*1.25,g(e*1.25,3.9),3.9);k.add(cyl(.012,.012,.6,4),0x3a3028,e*.0,3.0,GZ)}G.add(lathe([[.03,0],[.17,.12],[.19,.3],[.08,.46],[.03,.52]],12),0xffb054,0,2.35,GZ)}}
 if(st<4)for(const x of[-3,3])for(const z of[GZ+.8])k.add(cyl(.05,.06,st>1?3.4:1.2,7),D.BEAM,x,(st>1?3.4:1.2)/2-.1,z);
 if(st>1&&st<4)k.add(cyl(.045,.045,7,6),D.BEAM,0,2.2,GZ+.8,0,0,PI/2);
 const m=o.mesh();for(const s of sails)m.add(s);return m}

// ---- your own. Straw to the ground, a carved gable with horns, a veranda to sit on, and a ring of stumps round a fire for everybody else
function moot(b,st,g){const o=kits(),{k,ms}=o,F=2.15,h=1.7,straw=0xa88a50,oak=0x8a6242;
 const S=hall({...o,L:4.4,w:3.3,z:F-4.4,h,H:4.2,lift:.75,pow:.92,over:.8,end:1.05,c:straw,c2:0x8a7848,rows:6,cols:30,round:.25,thick:.17,ridge:.17,horn:.85,edge:0x6a4630,rake:.5,wall:oak,stage:st});
 if(st>3)for(let i=0;i<9;i++){const u=i/8*2-1;for(const e of[-1,1])k.add(tube([S.P(e,u*.92,.0,.2),S.P(e,u*.92,.1,.2),S.P(e,u*.92+(i&1?.05:-.05),.2,.2)],.03,6,5),0x6a5434)}
 if(st>4){door(o,at(0,.24,F+.03),.85,2.3,0x3f5a52,0x6a4630);for(const e of[-1,1]){eye(o,at(e*1.85,1.45,F+.03),.36);for(const u of[-.6,-.1,.4])eye(o,at(e*(S.half(u)+.0),1.05,F-4.4+u*4.4,e*PI/2),.25)}
  // a sun of split boards over the door, and the smoke hole on the ridge
  for(let i=0;i<11;i++){const a=(i-5)/5*1.35;k.add(bend(box(.13,.95,.05,2,4,1),v=>{v.x*=1-.5*(v.y/.95+.5)}),i&1?0xc09a4a:0x7a3f34,sin(a)*.88,3.2+cos(a)*.88,F+.07,0,0,-a)}k.add(new T.CylinderGeometry(.4,.4,.08,26),0xc09a4a,0,3.2,F+.1,PI/2).add(new T.TorusGeometry(.4,.05,8,26),0x6a4630,0,3.2,F+.13);
  {const p=S.P(1,-.1,0);k.add(box(.9,.5,1.3),shade(C.wood,1.2),0,p[1]+.18,p[2]);for(const e of[-1,1])k.add(bend(box(.85,.08,1.7),v=>v),shade(straw,.85),e*.32,p[1]+.62,p[2],0,0,-e*.65)}
  // the veranda: four carved posts and a boarded floor
  for(let i=0;i<5;i++)k.add(box(6,.07,.24),shade(C.plank,.95+.3*hash(i,7)),0,.12,F+.2+i*.26);for(const x of[-2.75,-1.3,1.3,2.75]){const y=g(x,F+1.2);k.add(bend(cyl(.1,.13,2.3-(abs(x)>2?.72:0),12,8),v=>{const q=1+.16*sin(v.y*14);v.x*=q;v.z*=q}),shade(0x7a5238,1.1),x,1.05-(abs(x)>2?.36:0),F+1.15);if(abs(x)<2)lantern(o,x,1.62,F+1.42)}k.add(tube([[-2.8,1.45,F+1.15],[-1.3,2.22,F+1.15],[0,2.5,F+1.15],[1.3,2.22,F+1.15],[2.8,1.45,F+1.15]],.09,30),shade(0x7a5238,1.3));
  for(const e of[-1,1])shield(o,at(e*2.35,.98,F+.12),.0001,0,0,0);
  k.add(box(1.5,.08,.36),shade(C.plank,1.25),-2.05,.5,F+.62);for(const e of[-.6,.6])k.add(box(.1,.4,.32),shade(C.wood,1.4),-2.05+e,.28,F+.62);W.logs(k,-3.75,g(-3.75,1.2),1.2,PI/2,4,.6);
  // the fire, and the stumps round it, leaving a way through from the road to the door
  const X=-3.2,Z=5.2,y=g(X,Z);for(let i=0;i<9;i++)ms.add(stoneG(.19,i),shade(C.stone,1),X+sin(i*.7)*.62,y+.05,Z+cos(i*.7)*.62);for(let i=0;i<4;i++)k.add(cyl(.05,.06,.75,7),0x3a2a22,X+sin(i*1.57)*.14,y+.16,Z+cos(i*1.57)*.14,1.2,i*1.57,0);for(let i=0;i<6;i++)o.g.add(cone(.09,.34,7),i&1?0xff8a3a:0xffc060,X+sin(i)*.13,y+.3,Z+cos(i)*.13,.1*sin(i*3),0,.1*cos(i*2));
  STUMPS.forEach(([x,z],i)=>stump(k,x,g(x,z),z,i%3?1:1.15));W.barrel(k,3.6,g(3.6,2.6),2.6);W.pot(k,1.25,.14,F+.4,1.1,0xe07a5a);W.pot(k,-1.2,.14,F+.35,1.05,0xf0c060)}
 return o.mesh()}
const STUMPS=[2.6,1.9,1.2,.5,-.2,-.9,-1.6,-2.4].map(a=>[-3.2+sin(a+.6)*1.5,5.2+cos(a+.6)*1.5]);

// ---- what each one takes to build
const long=(L,w,Z,m=.28)=>(x,z)=>abs(z-Z)<L+m&&abs(x)<w*(1-.17*((z-Z)/L)**2)+m;
const lordIn=long(4.5,2.9,-2.1),mootIn=long(4.4,3.3,-2.25),keep=(x,z)=>abs(x)<4.6&&abs(z+3.55)<2.1,ringed=(x,z)=>abs(x)<HB+.55&&z>BACK-.55&&z<GZ+.55&&!(abs(x)<HB-.5&&z>BACK+.5&&z<GZ-.5);
const KINDS={
 lordhall:{what:'a lord’s hall',r:7.5,step:7.9,bare:5.2,door:[0,4.6],way:[0,3.6],spot:[0,5.6],chair:[2.15,3.55,.12,.44],flags:[[-1.75,3.0,2.62,.7],[1.75,3.0,2.62,.7]],pole:[-3.55,1.75,9.7],fade:4.4,slope:1.9,shape:lord,solid:(x,z,st)=>st>0&&(lordIn(x,z)||st>1&&(hypot(x+3.55,z-1.75)<1.25||hypot(x-3.5,z-1.75)<1.25)),
  stages:[{n:'the footing',need:{stone:32,log:8}},{n:'the frame',need:{log:22}},{n:'the walls',need:{stick:20,stone:20,log:6}},{n:'the roof and the towers',need:{log:16,stick:14,stone:12}},{n:'the door, the windows and the hearth',need:{log:8,stone:20}}]},
 kinghall:{what:'a king’s hall',r:7.5,step:7.9,bare:5,door:[0,3.4],way:[0,1.15],spot:[0,4.6],chair:[2.15,1.6,.1,.44],flags:[[-3.6,1.9,.35,.62],[3.6,1.9,.35,.62]],pole:[-5.2,2.2,0],fade:4.6,slope:1.9,shape:king,solid:(x,z,st)=>st>0&&(abs(x)<5&&abs(z+2)<2.35*(1-(abs(x)/5.6)**3)+.12||st>2&&abs(abs(x)-1.36)<.3&&abs(z-2)<.35||st>4&&hypot(x+3.9,z-1.2)<.6),
  stages:[{n:'the footing',need:{stone:26,log:12}},{n:'the ribs',need:{log:26}},{n:'the planks',need:{log:20,stick:14}},{n:'the two hulls',need:{log:24,stick:12}},{n:'the carving, the door and the hearth',need:{log:14,stone:22}}]},
 castle:{what:'a sandstone castle',r:8,step:8.3,bare:7.2,door:[0,7.2],way:[0,-.85],spot:[0,2.6],chair:[3.35,.35,-.35,.66],flags:[[-2.42,3.25,6.42,.8],[2.42,3.25,6.42,.8]],pole:[0,-3.55,7.4],fade:6.4,slope:1.7,shape:shah,solid:(x,z,st)=>st>0&&(ringed(x,z)&&!(z>0&&abs(x)<1.62)||st>1&&keep(x,z)||[[-HB,GZ],[HB,GZ],[-HB,BACK],[HB,BACK]].some(([a,b])=>hypot(x-a,z-b)<1.15)||st>4&&hypot(x+3.4,z-1)<1.05),
  stages:[{n:'the footing',need:{stone:44,log:4}},{n:'the lower walls',need:{stone:40,stick:8}},{n:'the hall and the towers',need:{stone:34,log:10}},{n:'the domes and the gate',need:{stone:26,log:12,stick:8}},{n:'the court and the seat',need:{stone:18,log:8}}]},
 moot:{what:'a meeting house',info:'A long hall of your own, with a hearth, tables for everybody, your chair at the end of them, and a bed and a chest behind it.',r:7.5,step:7.9,bare:6,door:[0,4.6],way:[0,3.9],spot:[.6,5.8],chair:[2.1,3.2,0,.56],flags:[[-2.35,1.95,2.24,.55],[2.35,1.95,2.24,.55]],pole:[3.9,4.6,0],most:1,icon:'house',fade:4.6,slope:1.9,shape:moot,solid:(x,z,st)=>st>0&&mootIn(x,z)||st>4&&hypot(x+3.2,z-5.2)<.8,
  stages:[{n:'the footing',need:{stone:24,log:8}},{n:'the frame',need:{log:24}},{n:'the walls',need:{log:20,stick:12}},{n:'the roof',need:{log:14,stick:28}},{n:'the hearth, the tables and the door',need:{log:14,stone:20}}]}};
return{KINDS,STUMPS,HALL:['lordhall','kinghall','moot','castle'],lib:{hash,tube,tone,skin,shield,stump,chair,bowl,lantern}}};
