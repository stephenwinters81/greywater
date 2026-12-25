// Two buildings that the crew in Saffra puts up a stage at a time: a yard for the camels, and a small walled fort for the gate guard.
// Both keep the same plan on the ground as the stable (stable.js) and the barracks (barracks.js), so everything that happens in and round them is the same.
Object.assign(Desert,(()=>{const D=Desert,{T}=World,{Kit,cyl,cone,ball,box,bend,lathe,shade,C,soft,glow,cloth,stoneG,at}=Models,{walls,rim,door,win,dome,sail,jar,rug,tube,slab,point,star,course,PALE,SAND,CLAY,BEAM,TILE}=D,R=Math.random,PI=Math.PI,{sin,cos,abs}=Math;
const palm=(a=1)=>(x,y,z)=>new T.Color(0x7a5c42).multiplyScalar(a*(.75+.3*(Math.floor(y*7)&1)+.06*sin(x*30)));// a post cut from a palm trunk, with its rings
const stone=D.house(0,0,0,{loose:1,stage:1}).children.find(m=>m.isMesh&&m.material.map&&m.material!==glow);const stoneM=stone.material;
// st: how far along. cap: the colour of the cloth. g: the ground at any place in the plan
function yard(st,cap,g=()=>0){const L=-3.8,M=-1.5,E=.8,B=-1.7,F=1.5,RAIL=-.1,FROM=1.35,TO=3.65,H=3.55,k=new Kit(true),ms=new Kit(true),q=[];k.uv=.6;ms.uv=.42;
 const post=(x,z,top,r=.12)=>{const y=g(x,z)-.35;k.add(bend(cyl(r,r*1.25,top-y,10,8),v=>{v.x+=.04*sin(v.y*2+x)}),palm(),x,(top+y)/2,z);k.add(lathe([[r*1.05,0],[r*1.5,.08],[r*1.1,.16]],10),shade(BEAM,1.3),x,top-.1,z)};
 // the rail to tie up at: two clay piers and a pole, with a stone trough
 for(const x of[FROM,TO]){const y=g(x,RAIL);walls(ms,.24,1.35,.24,PALE,{x,y:y-.15,z:RAIL});k.add(ball(.15,12,8),TILE.gold,x,y+1.3,RAIL)}{const y=g(2.5,RAIL);k.add(tube([[FROM,y+1.02,RAIL],[2.5,y+.98,RAIL+.02],[TO,y+1.02,RAIL]],.055,16),shade(BEAM,1.4));for(const x of[1.98,2.05,2.12])k.add(new T.TorusGeometry(.066,.012,6,16),0xb9503a,x,y+1.0,RAIL,0,PI/2);
  const X=3.05,Z=.42,t=g(X,Z);ms.add(box(1.35,.62,.62,6,3,3),shade(PALE,.9),X,t+.22,Z);k.add(box(1.42,.07,.7),(x)=>new T.Color(TILE.blue).multiplyScalar(Math.floor(x*8+90)&1?1.1:.65),X,t+.55,Z).add(new T.PlaneGeometry(1.12,.4).rotateX(-PI/2),0x2c5058,X,t+.592,Z);jar(k,X+.95,t,Z+.1,.9)}
 if(st>1){for(const x of[L,M,E])for(const z of[B,F])post(x,z,z<0?H+.25:H);for(const z of[B,F])k.add(tube([[L-.4,z<0?H+.28:H+.03,z],[M,z<0?H+.22:H-.03,z],[E+.4,z<0?H+.28:H+.03,z]],.09,20),shade(BEAM,1.35));for(let i=0;i<8;i++){const x=L-.1+i*(E-L+.2)/7;k.add(tube([[x,H+.42,B-.45],[x,H+.3,0],[x,H+.14,F+.5]],.05,8),shade(BEAM,1.1+R()*.3))}}
 if(st>2){const run=(ax,az,bx,bz,h0,h1)=>{const l=Math.hypot(bx-ax,bz-az),ry=-Math.atan2(bz-az,bx-ax);ms.add(bend(box(l+.3,1,.34,Math.ceil(l*3),5,1),v=>{const t=v.x/(l+.3)+.5,x=ax+(bx-ax)*t,z=az+(bz-az)*t,lo=g(x,z)-.3,hi=h0+(h1-h0)*World.smooth(.3,.85,t)+.03*sin(t*17);v.y=lo+(hi-lo)*(v.y+.5);v.z*=1.12-.2*(v.y/3)}),course(SAND,2,ax+bz),(ax+bx)/2,0,(az+bz)/2,0,ry);};
  run(L,B,E,B,2.5,2.5);for(const x of[L,E])run(x,B,x,F,2.5,1.35);run(M,B,M,F-.1,1.9,1.25)}
 if(st>3){// a roof of palm matting, and a striped cloth stretched out in front for shade
  k.add(bend(box(E-L+1,.1,F-B+1.1,30,1,20),v=>{v.y+=.36-.075*(v.z+2)-.07*(1-abs(v.x)/2.8)+.02*sin(v.x*21)*sin(v.z*3)}),(x,y,z)=>new T.Color(0xa88a58).multiplyScalar(.6+.35*abs(sin(x*24+Math.floor(z*5)*1.6))),(L+E)/2,H+.08,0);
  for(let i=0;i<70;i++){const e=i%2?1:-1,x=L-.4+R()*(E-L+.8);k.add(cone(.03,.5,3),shade(0x9a8050,.6+R()*.5),x,H+(e>0?.0:.36),e>0?F+.55:B-.55,PI+e*.35,0,(R()-.5)*.5)}
  for(const x of[L-.1,E+.1])post(x,F+1.9,2.95,.06);q.push(sail(0,[L-.3,H+.02,F+.4],[E+.3,H+.02,F+.4],[E+.15,2.95,F+1.95],[L-.15,2.95,F+1.95],{0:0}[cap]??1,.2));
  const straw=()=>shade(0xc8a860,.65+R()*.5);for(const X of[-2.65,-.35]){for(let i=0;i<300;i++){const x=X+(R()-.5)*1.9,z=-.15+(R()-.5)*2.9;k.add(cone(.011,.3+R()*.25,3),straw(),x,g(x,z)+.035+R()*.03,z,PI/2+(R()-.5)*.25,R()*6.3)}
   const y=g(X,B)*.5;ms.add(box(1.5,.5,.5,4,2,2),shade(PALE,.9),X,y+1.0,B+.42);k.add(bend(ball(1,16,10),v=>v.set(v.x*.62,v.y*.2,v.z*.2)),0xa88a4c,X,y+1.28,B+.42);for(let i=0;i<60;i++)k.add(cone(.011,.34,3),straw(),X+(R()-.5)*1.2,y+1.28+R()*.14,B+.34+R()*.2,(R()-.5)*2,R()*6,(R()-.5)*2)}
  // saddles and rugs along the side, and sacks of dates
  {const y=g(E+.8,-1);k.add(tube([[E+.6,y+.9,-1.6],[E+.62,y+.92,-.5]],.05,6),shade(BEAM,1.3));for(const z of[-1.55,-.55])k.add(cyl(.045,.05,1,7),BEAM,E+.6,y+.42,z);for(const[z,c]of[[-1.3,0x8a3434],[-.85,0x2f5a6a]])k.add(bend(new T.PlaneGeometry(.42,1.3,6,14).rotateX(-PI/2).rotateY(PI/2),v=>{v.y-=Math.pow(abs(v.x)/.62,1.5)*.6;v.x*=.35}),(a,b,d)=>new T.Color(Math.floor((b+3)*11)&1?c:0xc8a868),E+.62,y+.97,z);
   for(let i=0;i<3;i++)k.add(bend(ball(1,12,9),v=>v.set(v.x*.25,v.y*.32+(v.y>.7?.08:0),v.z*.24)),shade(0xa88a5a,.85+R()*.3),E+1.35+(i>1?.12:i*.45),y+.26+(i>1?.4:0),-1.25)}}
 const m=k.mesh();m.add(ms.mesh(stoneM));for(const s of q)m.add(s);return m}

// ---- the fort: a square hall behind a wall-walk with teeth, a tower at each end, and a gate with a pointed arch
const STAGES=[{n:'Footing',d:'A ring of cut stone to stand the walls on.'},{n:'Scaffold',d:'Poles and planks to work from.'},{n:'Walls',d:'Sandstone, laid thick and leaning in a little.'},{n:'Towers',d:'A square tower at each end, and teeth along the top.'},{n:'Gate and bunks',d:'The arch and its door, windows, a hearth, tables and six bunks.'},{n:'Practice yard',d:'Two straw targets, two straw men and a rack for the swords.'}];
function fort(st,o,g=()=>0,col=0x23505c){const A=5.15,B=2.55,CZ=-2.4,DX=-1.3,F=.3,H=3.5,k=new Kit(true),ms=new Kit(true),l=new Kit(),c=new Kit(true);k.uv=.6;ms.uv=.42;c.uv=.9;const low=g(0,CZ)-.6;
 walls(ms,A*1.03,.95,B*1.05,CLAY,{z:CZ,y:Math.min(-.6,low),taper:.03});if(st<3)for(let i=0;i<14;i++)ms.add(box(.55,.27,.34),shade(SAND,.85+R()*.3),-5.7+(i%3)*.05+(i/6|0)*.5,g(-5.6,1.4)+.12+(i%3)*.27,1+(i/3|0)%2*.5,0,(R()-.5)*.2);
 if(st>1&&st<5){for(let i=0;i<7;i++){const x=-A-.4+i*(2*A+.8)/6;for(const e of[-1,1])k.add(cyl(.05,.06,H+1.4,7),shade(BEAM,1.2),x,H/2+.4,CZ+e*(B+.45))}for(const y of[1.3,2.7]){for(const e of[-1,1])k.add(cyl(.045,.045,2*A+1.4,7),shade(BEAM,1.3),0,y,CZ+e*(B+.45),0,0,PI/2);if(y>2)k.add(box(2*A+1,.05,.5),shade(C.plank,1.3),0,y+.06,CZ+B+.35)}}
 if(st>2)walls(ms,A*.985,H+(st>3?.55:-.4),B,SAND,{z:CZ,taper:.045,p:2.3});
 const tooth=(x,y,z,s=1)=>ms.add(bend(box(.46*s,.6*s,.4*s,2,4,2),v=>{const t=v.y/(.6*s)+.5;v.x*=1-t*.5;v.z*=1-t*.35}),shade(SAND,1.12),x,y,z);
 if(st>3){k.add(box(A*1.86,.12,B*1.86),shade(PALE,.8),0,H,CZ);rim(k,A*.945,B*.95,H+.55,.1,shade(SAND,1.12),0,CZ);for(let i=0;i<=12;i++){const x=-A*.9+i*A*1.8/12;for(const e of[-1,1])if(abs(x)<A-1.5)tooth(x,H+.82,CZ+e*B*.93)}
  for(const e of[-1,1]){const x=e*(A-.72),h=5.6;walls(ms,1.18,h,1.3,shade(SAND,1.04),{x,y:-.4,z:CZ+B-1.12,taper:.12,p:e});rim(k,1.04,1.14,h-.4,.1,shade(SAND,1.15),x,CZ+B-1.12);for(const a of[-1,1])for(const b of[-1,1])tooth(x+a*.8,h-.1,CZ+B-1.12+b*.9,.95);dome(k,l,x,h-.45,CZ+B-1.12,.66,e<0?TILE.deep:TILE.blue,{drum:.28});
   for(const y of[1.7,3.5])k.add(slab(point(.075,.7),.03),0x1c1210,x,y,CZ+B+.12-.03*y,0,0,0);
   // a long banner down each tower
   c.add(bend(new T.PlaneGeometry(.56,1.9,10,20),v=>{if(v.y<-.7)v.y+=.24*(1-abs(v.x)/.28);v.z+=.03*sin(v.x*12+v.y*3)}),(X,Y)=>abs(abs(X)-.22)<.03||Math.hypot(X,Y-.45)<.13?0xc9a45c:col,x,3.0,CZ+B+.2,-.03)}
  D.catcher(k,1.2,H,CZ-B*.5,2.3,shade(SAND,1.06))}
 if(st>4){door(k,at(DX,.04,F-.1),.72,2.35,0x5a3a2a,TILE.deep);for(const x of[.7,2.7])win(k,l,at(x,1.25,F-.17),.34,1.1);for(const x of[-3,0,3])win(k,l,at(x,1.5,CZ-B+.08,PI),.26,.85);for(const e of[-1,1])win(k,l,at(e*(A*.955),1.5,CZ-.6,e*PI/2),.28,.9);
  for(const e of[-1,1]){const x=DX+e*1.25;k.add(cyl(.02,.02,.4,6),0x2c2e34,x,2.55,F+.12,PI/2);l.add(lathe([[.02,0],[.1,.08],[.11,.18],[.05,.29],[.02,.33]],10),0xffb054,x,2.12,F+.3);k.add(new T.TorusGeometry(.11,.012,5,14),0xb08a40,x,2.3,F+.3,PI/2)}
  k.add(tube([[DX-1.6,3.05,F+.0],[DX,3.12,F+.05],[DX+1.6,3.05,F]],.05,10),shade(BEAM,1.2));
  // round shields on the wall
  for(const[x,q]of[[1.7,0x2f5a6a],[3.55,0x8a5c2c]])if(x<3.6)k.add(bend(new T.SphereGeometry(.36,26,8,0,2*PI,0,PI*.32),v=>{v.y=(v.y-.115)*1.2}),(X,Y,Z)=>Math.hypot(X,Z)>.28||Math.hypot(X,Z)<.08?0xc9a45c:shade(q,1),x,2.75,F-.1,PI/2);
  jar(k,DX-1.9,g(DX-1.9,F+.35),F+.4,1);jar(k,DX+1.75,g(DX+1.75,F+.35),F+.35,.8,0xb07a50)}
 if(st>5){// a rack of curved swords under a strip of shade, the line the archers stand on, and bales behind the targets
  {const x=3.9,z=F+1.15,y=g(x,z);for(const e of[-1,1])k.add(cyl(.05,.06,1.25,8),shade(BEAM,1.3),x+e*.75,y+.5,z);for(const q of[.45,1.0])k.add(cyl(.035,.035,1.6,7),shade(BEAM,1.5),x,y+q,z,0,0,PI/2);for(let i=0;i<5;i++)k.add(bend(box(.05,1.0,.012,1,12,1),v=>{const t=v.y+.5;v.x+=.16*t*t;v.x*=1}),(X,Y)=>Y<-.36?0x4a2f20:0xb8c2ca,x-.62+i*.29,y+.72,z+.09,-.09)}
  for(let i=0;i<9;i++){const z=1.7+i*.42;ms.add(stoneG(.1),shade(PALE,1.1),1.35+sin(i*2)*.03,g(1.3,z)+.02,z,0,R()*6)}
  for(let i=0;i<4;i++){const z=1.55+i*1.22,y=g(7.75,z);for(let j=0;j<(i%2?1:2);j++)k.add(bend(box(.6,.46,1.12,4,4,8),v=>{v.multiplyScalar(1+.05*sin(v.z*17+v.y*13)*cos(v.x*15))}),(x,y,z)=>new T.Color(0xb8984f).multiplyScalar(.68+.38*abs(sin(x*37+z*23+y*31))),7.8,y+.2+j*.45,z,0,.05-j*.12,0)}}
 const m=k.mesh();m.add(ms.mesh(stoneM));if(c.p.length)m.add(c.mesh(cloth));if(l.p.length)m.add(l.mesh(glow));return m}
return{yard,fort,FORT:STAGES}})());
