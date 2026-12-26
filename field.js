// The town field of Greywater: a proper farm on open ground by the south road, with room to walk between the rows.
// It took the place of a little plot between two houses. Trees that stood here are gone, and nothing may be built on it.
const Field=(()=>{
const W=World,T=THREE,{Kit,bend,box,cyl,cone,ball,shade,C,stoneG,soft,masonry,smooth}=Models,{scene,height}=W,PI=Math.PI,sin=Math.sin,cos=Math.cos;
const X=17,Z=41,HX=6.2,HZ=4.7,GATE=1.15,ROWS=6,row=i=>Z-3.55+i*1.42,LONG=5.1;
const hash=(a,b)=>{const v=sin(a*127.1+b*311.7+9.3)*43758.5453;return v-Math.floor(v)},inside=(x,z,p=0)=>Math.abs(x-X)<HX+p&&Math.abs(z-Z)<HZ+p;

// ---- clear the ground: trees whose branches would hang over it, and the grass inside the fence
for(let i=W.trees.length;i--;){const t=W.trees[i];if(!inside(t.x,t.z,2.6))continue;scene.remove(t.m);const f=W.culled.indexOf(t.m);if(f>=0)W.culled.splice(f,1);for(let a=-1;a<=1;a++)for(let b=-1;b<=1;b++){const x=Math.floor(t.x+a)+.5,z=Math.floor(t.z+b)+.5;if(Math.hypot(x-t.x,z-t.z)<.6)W.block[W.cell(x,z)]=0}W.trees.splice(i,1)}
// the flowers and pebbles of the wild ground are all in a few big shapes: those that stood inside are folded away
const a=W.undergrowth||[];for(const m of a){const p=m.geometry.attributes.position,v=p.array,ix=m.geometry.index;let any=0;if(ix){const q=ix.array;for(let i=0;i<q.length;i+=3){const[a,b,c]=[q[i]*3,q[i+1]*3,q[i+2]*3];if(inside((v[a]+v[b]+v[c])/3,(v[a+2]+v[b+2]+v[c+2])/3,.1)){q[i+1]=q[i+2]=q[i];any=1}}if(any)ix.needsUpdate=true;continue}for(let i=0;i<v.length;i+=9)if(inside((v[i]+v[i+3]+v[i+6])/3,(v[i+2]+v[i+5]+v[i+8])/3,.1)){for(let j=0;j<9;j+=3){v[i+j]=v[i];v[i+j+1]=v[i+1]-3;v[i+j+2]=v[i+2]}any=1}if(any)p.needsUpdate=true}
const WAY=[[X-HX+.3,Z],[8.6,40.7],[4.4,42.2],[-1.6,42.6]];
// laid again whenever the towns lay their paths afresh
function lay(){W.ways.floor(X,Z,Math.hypot(HX,HZ),(x,z)=>inside(x,z,.1));W.ways.add(WAY)}

// ---- the fence, with a gate to the west where the path comes in
const k=new Kit(true),d=new Kit(true),s=new Kit(true),y=(x,z)=>height(x,z);k.uv=.6;
{const P=[],run=(x0,z0,x1,z1)=>{const l=Math.hypot(x1-x0,z1-z0),n=Math.round(l/1.45);for(let i=0;i<=n;i++)P.push([x0+(x1-x0)*i/n,z0+(z1-z0)*i/n,i<n&&[x0+(x1-x0)*(i+1)/n,z0+(z1-z0)*(i+1)/n]])};
 run(X-HX,Z+GATE,X-HX,Z+HZ);run(X-HX,Z+HZ,X+HX,Z+HZ);run(X+HX,Z+HZ,X+HX,Z-HZ);run(X+HX,Z-HZ,X-HX,Z-HZ);run(X-HX,Z-HZ,X-HX,Z-GATE);
 P.forEach(([x,z,q],i)=>{const h=y(x,z);k.add(bend(cyl(.055,.085,1.3,8),v=>{v.x+=sin(v.y*3+i)*.03}),shade(C.wood,1.1+hash(i,1)*.3),x,h+.48,z,0,i);if(q)for(const u of[.42,.84])k.add(new T.TubeGeometry(new T.QuadraticBezierCurve3(new T.Vector3(x,h+u,z),new T.Vector3((x+q[0])/2,(h+y(...q))/2+u+.05*sin(i*3+u),(z+q[1])/2),new T.Vector3(q[0],y(...q)+u,q[1])),6,.034,7),shade(C.plank,.85+hash(i,u)*.35))});
 for(let i=0;i<P.length;i++){const[x,z,q]=P[i];if(q)for(let t=0;t<=1;t+=.25)W.rail(x+(q[0]-x)*t,z+(q[1]-z)*t)}
 // the gate stands open against the fence
 const gx=X-HX-.08,gz=Z+GATE,h=y(gx,gz);for(const u of[.35,.62,.9])k.add(box(.05,.07,1.7),shade(C.plank,1.1),gx-.1,h+u,gz+.95);k.add(box(.05,.07,1.75),shade(C.plank,1),gx-.14,h+.62,gz+.95,.33);
 for(const e of[-1,1])k.add(cyl(.09,.12,1.8,10),shade(C.wood,1.2),X-HX,y(X-HX,Z+e*GATE)+.7,Z+e*GATE)}

// ---- six long beds. What grows in each: cabbages, carrots, wheat, squash, beans on poles, leeks
const beds=[];
for(let r=0;r<ROWS;r++){const z=row(r);
 d.add(bend(new T.PlaneGeometry(LONG*2,.92,72,8).rotateX(-PI/2),v=>{const e=1-Math.abs(v.z)/.46,x=X+v.x;v.y=y(x,z+v.z)+.02+.15*smooth(0,.6,e)*(1-smooth(LONG-.3,LONG,Math.abs(v.x)))+.022*sin(v.x*23+r)*sin(v.z*31)}),(a,b,c)=>new T.Color(0x4a3428).multiplyScalar(.75+.4*Math.abs(sin(a*17)*sin(c*29))),X,0,z);
 const q=new Kit(true),n=[15,24,46,8,13,26][r];
 for(let i=0;i<n;i++){const x=X-LONG+.35+(LONG*2-.7)*i/(n-1)+(hash(i,r)-.5)*.06,h=y(x,z)+.15,a=i*2.4+r,g=.85+hash(i,r+4)*.3;
  if(r===0){q.add(bend(ball(.16*g,12,9),v=>{const u=Math.atan2(v.x,v.z);v.multiplyScalar(1+.08*sin(u*5+v.y*9))}),0x8fb468,x,h+.13,z);for(let j=0;j<7;j++){const u=a+j*.9;q.add(bend(new T.CircleGeometry(.17*g,9),v=>{v.z+=v.y*v.y*2.2-.02;v.x*=1+.1*sin(v.y*40)}),j%2?0x5c8a50:0x74a05a,x+sin(u)*.14,h+.12,z+cos(u)*.14,-.5,u)}}
  else if(r===1){for(let j=0;j<5;j++){const u=a+j*1.26;q.add(bend(new T.PlaneGeometry(.05,.34*g,2,4),v=>{v.x*=1+.8*sin((v.y+.17)*20);v.z+=(v.y+.17)**2*.9}),j%2?0x5f9048:0x70a254,x+sin(u)*.03,h+.17,z+cos(u)*.03,0,u)}q.add(ball(.045,7,5),0xd07a34,x,h+.01,z)}
  else if(r===2){for(let j=0;j<3;j++){const u=a+j*2.1,X0=x+sin(u)*.1,Z0=z+cos(u)*.22,H=.72*g+hash(i,j)*.14;q.add(bend(new T.CylinderGeometry(.006,.01,H,4,3),v=>{v.x+=((v.y+H/2)/H)**2*.07}),0xc9a85a,X0,h+H/2,Z0,0,u).add(bend(ball(.026,6,6),v=>{v.y*=3.1}),0xe0bd66,X0+.08*cos(u),h+H+.05,Z0-.08*sin(u),.12,0,-.25)}}
  else if(r===3){const S=.22*g+(i===5?.13:0);q.add(bend(ball(S,20,12),v=>{const u=Math.atan2(v.x,v.z);v.x*=1+.09*Math.abs(sin(u*4));v.z*=1+.09*Math.abs(sin(u*4));v.y*=.72}),i%3?0xcf7d36:0xd99a4a,x,h+S*.62,z+(hash(i,2)-.5)*.2).add(cyl(.016,.03,.1,6),0x5a6a3a,x,h+S*1.4,z,.3);for(let j=0;j<6;j++){const u=a+j*1.1,D=S+.12+hash(j,i)*.12;q.add(bend(new T.CircleGeometry(.14,9),v=>{v.z-=v.x*v.x*1.6+v.y*v.y}),j%2?0x54804a:0x68965a,x+sin(u)*D*1.3,h+.13+hash(i,j)*.05,z+cos(u)*D*.8,-PI/2+.3*cos(u),0,u)}}
  else if(r===4){for(const e of[-1,1])k.add(cyl(.013,.019,1.65,5),shade(C.plank,1.2),x,h+.75,z+e*.13,e*-.17);for(let j=0;j<11;j++){const t=.1+j*.125,u=j*2.1+i;q.add(bend(new T.CircleGeometry(.075,6),v=>{v.z+=v.y*v.y*3}),j%3?0x6b9a50:0x537f45,x+sin(u)*.09,h+t,z+cos(u)*(.05+.13*(1-t/1.5)),-.3,u);if(j%3===1)q.add(bend(cyl(.012,.008,.17,5),v=>{v.x+=v.y*v.y*2}),0x8fb45c,x+sin(u+1)*.1,h+t-.02,z+cos(u+1)*.1)}}
  else{q.add(cyl(.022,.03,.18,7),0xe2e4c8,x,h+.07,z);for(let j=0;j<5;j++){const e=(j-2)*.3;q.add(bend(new T.PlaneGeometry(.045,.42*g,2,5),v=>{const t=v.y/.42+.5;v.x*=1-t*.7;v.z+=t*t*.16*(j%2?1:-1)}),j%2?0x5d8b6a:0x769f74,x,h+.32,z+e*.05,0,PI/2+e*.4,e)}}}
 beds.push(q)}

// ---- a lean-to for the tools, a water barrel, a barrow, full baskets, and somebody made of straw
{const x=X+HX-1.05,z=Z-HZ-1.25,h=y(x,z);for(const e of[-1,1])for(const f of[-1,1])k.add(cyl(.055,.07,f<0?2:1.65,8),shade(C.wood,1.3),x+e*1.05,h+(f<0?.95:.78),z+f*.6);for(let i=0;i<9;i++)k.add(box(.24,1.6,.05),shade(C.plank,.8+hash(i,4)*.4),x-.98+i*.245,h+.78,z-.6);for(let i=0;i<11;i++)k.add(box(.24,.05,1.7),shade(0x5a7058,.8+hash(i,6)*.4),x-1.2+i*.24,h+1.84,z,.28);W.crate(k,x-.5,h,z-.2,.55,.2);W.barrel(k,x+.75,h,z+.75,.9,0x5a6a70);for(const[e,c]of[[.15,.16],[.45,-.12]])k.add(cyl(.02,.022,1.45,6),0x8a6a4a,x+e,h+.72,z-.42,-.15,0,c);W.solid(x,z,.95)}
{const x=X-HX-1.1,z=Z-2.6,h=y(x,z);k.add(bend(box(.72,.36,1,6,3,8),v=>{const t=v.y/.36+.5;v.x*=.72+.3*t;v.z*=.82+.2*t}),shade(C.plank,1),x,h+.55,z).add(new T.TorusGeometry(.2,.035,8,20),shade(C.wood,1),x,h+.22,z+.72,0,PI/2);for(const e of[-1,1])k.add(cyl(.024,.03,1.9,7),shade(C.wood,1.3),x+e*.3,h+.42,z-.25,PI/2-.08).add(cyl(.026,.026,.45,6),shade(C.wood,1.2),x+e*.3,h+.2,z-.4);d.add(bend(ball(.36,14,8),v=>{v.y*=.4;v.z*=1.25}),0x3d2c22,x,h+.7,z);W.solid(x,z,.5,.9)}
for(const[x,z,c]of[[X-HX+.55,Z+1.75,0x8fb468],[X-HX+.6,Z-1.85,0xd07a34]]){const h=y(x,z);k.add(bend(new T.CylinderGeometry(.27,.2,.32,18,5,true),v=>{const u=Math.atan2(v.x,v.z);v.multiplyScalar(1+.03*sin(u*12+v.y*40))}),0xa88452,x,h+.16,z).add(new T.TorusGeometry(.27,.025,6,20),0x8a6a40,x,h+.32,z,PI/2);for(let i=0;i<8;i++)k.add(ball(.085,9,7),shade(c,.85+hash(i,3)*.3),x+sin(i*2.4)*.13,h+.31+(i>5?.06:0),z+cos(i*2.4)*.13)}
{const x=X+.6,z=row(2)+.71,h=y(x,z);k.add(cyl(.04,.05,1.9,8),C.wood,x,h+.9,z).add(cyl(.03,.03,1.3,7),C.wood,x,h+1.35,z,0,0,PI/2).add(bend(ball(.3,16,12),v=>{v.y*=1.25;v.z*=.7}),0x7a4a5a,x,h+1.2,z).add(ball(.15,12,10),0xc8b080,x,h+1.75,z).add(cone(.24,.3,14),0x5a4436,x,h+1.97,z).add(new T.CylinderGeometry(.3,.3,.02,16),0x5a4436,x,h+1.83,z);for(let i=0;i<14;i++)k.add(cone(.01,.28,4),0xc8a860,x+(i%2?.68:-.68),h+1.35+(hash(i,1)-.5)*.1,z+(hash(i,2)-.5)*.1,0,0,(i%2?-1:1)*(PI/2+(hash(i,3)-.5)));W.solid(x,z,.25,.5)}
// each shape is held by its own middle, so that what is out of sight is not drawn
for(const q of[k,d,...beds]){const g=q.geo();g.translate(-X,0,-Z);const m=new T.Mesh(g,soft);m.position.set(X,0,Z);m.castShadow=q!==d;m.receiveShadow=true;scene.add(m);W.culled.push(m)}
lay();
return{x:X,z:Z,r:Math.hypot(HX,HZ)+.4,inside,lay,row,way:WAY}})();
