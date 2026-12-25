// A marble statue of the hero on a rearing horse: fine steel armour, sword up for the blow, the badge of their own town on the shield. Only the
// player can raise one, and it takes nothing but stone. It is the hero's own body, sword and shield, posed on a horse and turned to marble.
// The model is the bronze Alexander from Herculaneum: a rearing horse, a bare head, a cloak flying behind. Marble cannot stand on two thin legs,
// so there is a prop under the belly, as the Romans had: the stump of a tree.
// Marble makes the shape. Statue stands in front of everything else you can build, answers to the same calls as home.js and hands the rest on.
const Marble=(()=>{
const T=THREE,PI=Math.PI,{sin,cos,abs,hypot,exp,atan2}=Math,{Clay,M,ell,orb,limb,smooth,clamp}=Sculpt,V=(x=0,y=0,z=0)=>new T.Vector3(x,y,z);
const K=1.22,TOP=1.62;// how much larger than life, and how high the plinth is
// ---- the stone: warm white, with grey veins that run through it, and a soft polish
const stone=(()=>{const m=new T.MeshPhongMaterial({vertexColors:true,shininess:34,specular:0x1c1b19,side:T.DoubleSide});m.extensions={derivatives:true};m.onBeforeCompile=q=>{q.uniforms.grain={value:Sculpt.grain};
 q.vertexShader='varying vec3 vB,vBn;\n'+q.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nvB=position;vBn=normal;');
 q.fragmentShader='uniform sampler2D grain;varying vec3 vB,vBn;\n'+q.fragmentShader.replace('#include <map_fragment>',`#include <map_fragment>
{vec3 w=pow(abs(normalize(vBn)),vec3(4.));w/=w.x+w.y+w.z;
#define TRI(p) (texture2D(grain,(p).zy)*w.x+texture2D(grain,(p).xz)*w.y+texture2D(grain,(p).xy)*w.z)
vec3 p=vB*.17+vec3(vB.y*.09,vB.x*.05,vB.y*.07);vec4 a=TRI(p+.03*TRI(vB*.5).b),b=TRI(vB*.61);float vein=smoothstep(.36,.2,a.b),fine=smoothstep(.34,.2,b.b);
diffuseColor.rgb*=vec3(.64,.63,.615)*mix(vec3(1.),vec3(.70,.72,.78),vein*.7)*mix(vec3(1.),vec3(.84,.85,.88),fine*.4)*(.97+.06*(b.b-.5));}`)
 .replace('#include <aomap_fragment>',`#include <aomap_fragment>
{float fr=pow(1.-clamp(dot(normal,normalize(vViewPosition)),0.,1.),2.5);reflectedLight.indirectDiffuse+=diffuseColor.rgb*vec3(.17,.165,.16)*(1.+fr);}`)};m.customProgramCacheKey=()=>'marble';return m})();
const WHITE=[.86,.845,.815];
class Block{constructor(){this.p=[];this.n=[];this.c=[];this.ix=[]}
 vert(p,n,s){this.p.push(p.x,p.y,p.z);this.n.push(n.x,n.y,n.z);this.c.push(WHITE[0]*s,WHITE[1]*s,WHITE[2]*s)}
 add(g,s=1,M4){const a=g.attributes,b=this.p.length/3,p=V(),n=V(),N=M4&&new T.Matrix3().getNormalMatrix(M4),f=typeof s==='function';for(let i=0;i<a.position.count;i++){p.fromBufferAttribute(a.position,i);n.fromBufferAttribute(a.normal,i);const k=f?s(p.x,p.y,p.z):s;if(M4){p.applyMatrix4(M4);n.applyMatrix3(N).normalize()}this.vert(p,n,k)}if(g.index)for(const i of g.index.array)this.ix.push(b+i);else for(let i=0;i<a.position.count;i++)this.ix.push(b+i);return this}
 clay(s,k=1){const b=this.p.length/3;for(let i=0;i<s.p.length;i+=3)this.vert(V(s.p[i],s.p[i+1],s.p[i+2]),V(s.n[i],s.n[i+1],s.n[i+2]),k*(s.ao?.35+.65*s.ao[i/3]:1));for(const i of s.ix)this.ix.push(b+i);return this}
 geo(){const g=new T.BufferGeometry();for(const[k,a]of[['position',this.p],['normal',this.n],['color',this.c]])g.setAttribute(k,new T.Float32BufferAttribute(a,3));g.setIndex(this.p.length/3>65535?new T.Uint32BufferAttribute(this.ix,1):new T.Uint16BufferAttribute(this.ix,1));g.computeBoundingSphere();return g}}
// a creature as it stands at this moment, bones and all, taken over into the block. What was dark or in a fold stays a little darker, because that is all marble has to draw with
function*cast(B,mesh,o={}){const g=mesh.geometry,a=g.attributes,n=a.position.count,mt=a.mt?a.mt.array:null,lum=new Float32Array(n),by=[];for(let i=0;i<n;i++){const l=a.color?a.color.getX(i)*.3+a.color.getY(i)*.59+a.color.getZ(i)*.11:1;lum[i]=o.lum?o.lum(l,a.position.getX(i),a.position.getY(i),a.position.getZ(i),mt?mt[i]:3):l;(by[mt?mt[i]:3]||=[]).push(lum[i])}
 const top=by.map(l=>l&&(l.sort((x,y)=>x-y),l[Math.floor(l.length*.9)]||1)),b=B.p.length/3,p=V(),q=V(),u=V(),v=V(),w=V();mesh.updateMatrixWorld(true);
 const sk=mesh.isSkinnedMesh?mesh.skeleton.bones.map((e,i)=>new T.Matrix4().multiplyMatrices(e.matrixWorld,mesh.skeleton.boneInverses[i]).multiply(mesh.bindMatrix)):null,N3=new T.Matrix3().getNormalMatrix(mesh.matrixWorld);
 // reshaped before it is posed: o.press says how far out along the skin, o.move puts a point somewhere else and may give back how dark it is
 let P=a.position,Q=a.normal,dim=null;if(o.press||o.move){P=P.clone();Q=Q.clone();dim=new Float32Array(n).fill(1);const hit=new Uint8Array(n),f=new Float32Array(n*3),ix=g.index?g.index.array:null,N=ix?ix.length:n,W3=a.skinWeight?a.skinWeight.array:null,I3=W3&&a.skinIndex.array,on=(i,l)=>{let s=0;for(let j=0;j<4;j++)if(l.includes(I3[i*4+j]))s+=W3[i*4+j];return s};
  for(let i=0;i<n;i++){p.fromBufferAttribute(P,i);q.fromBufferAttribute(Q,i);u.copy(p);const m=mt?mt[i]:3;if(o.press)p.addScaledVector(q,o.press(p.x,p.y,p.z,m));if(o.move)dim[i]=o.move(p,m,l=>on(i,l))??1;if(u.distanceToSquared(p)>1e-10){hit[i]=1;P.setXYZ(i,p.x,p.y,p.z)}}
  for(let i=0;i<N;i+=3){const A=ix?ix[i]:i,B2=ix?ix[i+1]:i+1,C=ix?ix[i+2]:i+2;if(!hit[A]&&!hit[B2]&&!hit[C])continue;u.fromBufferAttribute(P,A);v.fromBufferAttribute(P,B2).sub(u);w.fromBufferAttribute(P,C).sub(u);v.cross(w);for(const e of[A,B2,C]){f[e*3]+=v.x;f[e*3+1]+=v.y;f[e*3+2]+=v.z}}
  for(let i=0;i<n;i++)if(hit[i]&&(!mt||mt[i]===M.skin||mt[i]===M.cloth)){u.fromArray(f,i*3);if(u.lengthSq()<1e-16)continue;u.normalize();if(u.dot(q.fromBufferAttribute(Q,i))<0)u.negate();Q.setXYZ(i,u.x,u.y,u.z)}}
 for(let i=0;i<n;i++){if(i%6000===5999)yield;p.fromBufferAttribute(P,i);q.fromBufferAttribute(Q,i);const m=mt?mt[i]:3,s=clamp(lum[i]/top[m],0,1.08);
  if(sk){u.set(0,0,0);v.set(0,0,0);for(let j=0;j<4;j++){const k=a.skinWeight.array[i*4+j];if(!k)continue;const S=sk[a.skinIndex.array[i*4+j]];u.addScaledVector(w.copy(p).applyMatrix4(S),k);v.addScaledVector(w.copy(q).transformDirection(S),k)}v.normalize()}else{u.copy(p).applyMatrix4(mesh.matrixWorld);v.copy(q).applyMatrix3(N3).normalize()}
  B.vert(u,v,m===M.eye?.45+.55*s:m===M.hair?.5+.5*s:(.42+.58*Math.pow(s,.8))*(dim?dim[i]:1))}
 if(g.index)for(const i of g.index.array)B.ix.push(b+i);else for(let i=0;i<n;i++)B.ix.push(b+i)}

// ---- the horse. In the plane of its legs a place is [up, forward], and an angle turns up towards forward (as in strides.js)
const add=(a,b)=>[a[0]+b[0],a[1]+b[1]],sub=(a,b)=>[a[0]-b[0],a[1]-b[1]],len=a=>hypot(...a),arg=a=>atan2(a[1],a[0]),spin=(a,t)=>[a[0]*cos(t)-a[1]*sin(t),a[0]*sin(t)+a[1]*cos(t)],near0=t=>atan2(sin(t),cos(t));
function reach(a,b,d,side){const la=len(a),lb=len(b),l=clamp(len(d),abs(la-lb)+.004,(la+lb)*.999),e=spin([l,0],arg(d)),c=Math.acos(clamp((la*la+l*l-lb*lb)/(2*la*l),-1,1)),t=arg(d)-side*c-arg(a);return[t,arg(sub(e,spin(a,t)))-arg(b)]}
const turnTo=(bones,abs0,tilt)=>{let was=tilt;abs0.forEach((a,j)=>{bones[j].rotation.x=near0(a-was);was=a})};
function rear(m){const s=m.shape,pitch=-.92,bend=.44,hind=pitch+bend,hd=[1,2,3,4].map(i=>sub(s.hind[i],s.hind[i-1])),side=Math.sign(hd[0][0]*hd[1][1]-hd[0][1]*hd[1][0]+(hd[2][0]*hd[1][1]-hd[2][1]*hd[1][0]))||1;
 // the hips come first, low and forward over the hind feet, and the rest of the body rises from them
 const hip=[1.08,-.52],at=add(s.loin,spin(sub(s.hind[0],s.loin),bend)),B=sub(hip,spin(at,pitch));m.b.position.set(0,...B);m.b.rotation.set(pitch,0,.03);m.loin.rotation.x=bend;
 [[[.02,-.40],.10],[[.02,-.80],.34]].forEach(([toe,pas],i)=>{const l=m.legs[2+i],d=sub(sub(toe,spin(hd[3],pas)),hip),[t,g]=reach(add(hd[0],hd[2]),hd[1],d,side);turnTo(l,[t,g,t,pas],hind);l[0].rotation.z=(i?1:-1)*.10;l[3].rotation.z=(i?-1:1)*.08});
 // the fore legs beat the air, one higher than the other
 turnTo(m.legs[0],[-1.15,-1.95,-.35,.55],pitch);turnTo(m.legs[1],[-.80,-1.42,.42,1.25],pitch);m.legs[0][0].rotation.z=-.05;m.legs[1][0].rotation.z=.05;
 // neck arched, chin in, head turned a little away from the sword
 m.neck[0].rotation.set(-.38-pitch,.10,0);m.neck[1].rotation.set(.30,.14,0);m.head.rotation.set(.50,.12,.05);
 m.tail.position.z+=.05;m.tail.rotation.set(1.12-hind,-.16,0);m.tip.rotation.set(-.72,-.24,0);m.root.updateMatrixWorld(true)}
// muscle and tendon, which a statue shows and a living coat hides
const G=(x,y,z,a,b,c,r)=>exp(-(((abs(x)-a)/r[0])**2+((y-b)/r[1])**2+((z-c)/r[2])**2)),line=(y,z,a,b,w)=>{const dy=b[0]-a[0],dz=b[1]-a[1],t=clamp(((y-a[0])*dy+(z-a[1])*dz)/(dy*dy+dz*dz),0,1);return exp(-(((y-a[0]-dy*t)**2+(z-a[1]-dz*t)**2)/(w*w)))*smooth(0,.15,t)*smooth(1,.8,t)};
function muscle(x,y,z,m){if(m===M.cloth)return .016;if(m!==M.skin)return 0;let h=0;const ax=abs(x);
 // shoulder blade, upper arm and breast, the big muscles of the thigh, ribs, the groove of the neck
 h+=.020*G(x,y,z,.24,1.22,.50,[.14,.15,.10])+.018*G(x,y,z,.24,1.44,.40,[.14,.12,.08])-.022*line(y,z,[1.56,.22],[1.12,.40],.030)*smooth(.1,.2,ax)-.016*line(y,z,[1.38,.60],[1.14,.46],.026)*smooth(.1,.2,ax);
 h+=.020*G(x,y,z,.09,1.22,.74,[.07,.12,.10])-.024*exp(-((x/.022)**2))*smooth(.6,.7,z)*smooth(1.42,1.3,y)*smooth(.98,1.08,y);
 h+=.022*G(x,y,z,.25,1.28,-.52,[.14,.16,.12])-.018*line(y,z,[1.42,-.44],[.96,-.44],.026)*smooth(.1,.2,ax)-.016*line(y,z,[1.42,-.70],[.92,-.62],.024)*smooth(.1,.2,ax)+.012*G(x,y,z,.2,.98,-.62,[.1,.12,.08]);
 h-=.020*line(y,z,[1.52,.52],[1.88,.94],.026)*smooth(.05,.10,ax);if(z>-.32&&z<.2&&y>1.02&&y<1.42)h+=.0055*sin((z+(y-1.2)*.25)*62)*smooth(-.32,-.2,z)*smooth(.2,.08,z)*smooth(1.02,1.12,y)*smooth(1.42,1.32,y)*smooth(.15,.25,ax);
 // the cheekbone, and veins on the face and inside the legs
 h+=.007*line(y,z,[1.93,1.15],[1.79,1.30],.016);if(y<.98&&y>.62)h+=.007*sin(atan2(ax-.165,z-(z>0?.45:-.65))*3+y*9)*smooth(.62,.7,y)*smooth(.98,.88,y);return h*1.35}

// the mouth is open: the lower jaw swings down about a point below the ear, and what joins the lips is drawn in to make the hollow between them.
// grip: where the hand with the reins is, so that they can be led to it
const bite=grip=>(p,m)=>{if(m===M.leather&&grip&&p.z>.24&&p.y>1.5&&p.z<1){const k=smooth(.95,.27,p.z),e=p.x<0?-1:1;p.x+=(grip.x+e*.012-e*.05)*k;p.y+=(grip.y-1.86)*k;p.z+=(grip.z-.27)*k;return}
 if(m!==M.skin||p.z<1.16||p.y>1.80)return;const lip=1.694+(1.45-p.z)*.16,k=smooth(.020,-.018,p.y-lip)*smooth(1.16,1.34,p.z);if(k<=0)return;const mid=4*k*(1-k)*smooth(1.32,1.38,p.z),a=.30*k,y=p.y-1.84,z=p.z-1.16;p.y=1.84+y*cos(a)-z*sin(a);p.z=1.16+y*sin(a)*.4+z*cos(a)-.07*mid;p.x*=1-.28*mid;return 1-.7*mid};
// a mane that streams out behind, lock by lock, along the crest of the neck
function mane(B,m){const k={p:[],n:[],c:[]},N=[m.b,...m.neck,m.head],inv=REST.map((r,i)=>new T.Matrix4().multiplyMatrices(N[i].matrixWorld,r)),q=V(),at=(x,y,z,t)=>{const w=[smooth(.25,.0,t),smooth(0,.25,t)*smooth(.7,.4,t),smooth(.4,.7,t)*smooth(1,.85,t),smooth(.85,1,t)],o=V();let s=0;w.forEach((e,i)=>{o.addScaledVector(q.set(x,y,z).applyMatrix4(inv[i]),e);s+=e});return o.divideScalar(s)};let seed=3;const r=()=>{seed=seed*16807%2147483647;return seed/2147483647};
 for(let i=0;i<150;i++){const t=i/149*.92,e=i%3?1:-1,L=(.17+r()*.15)*(1-.3*abs(t-.5)),up=.05+r()*.08,ph=r()*6,o=at(e*.012,1.53+t*.58,.40+t*.60,t),c=at(0,1.53+t*.58-.1,.40+t*.60+.09,t),out=o.clone().sub(c).normalize(),pts=[];
  for(let j=0;j<=9;j++){const u=j/9;pts.push({p:V(o.x+e*(.02+.15*u*(.5+ph*.08))+.014*sin(u*6+ph),o.y+out.y*up*sin(u*2.6)-.42*L*u*u+.016*sin(u*7+ph),o.z+out.z*up*sin(u*2.2)-L*u),n:V(e*.8,.6,-.1).normalize()})}Bodies.lock(k,pts,.026+r()*.014,.013,Bodies.tone(0xffffff,.78+r()*.22))}
 for(let i=0;i<16;i++){const e=(i/15-.5)*2,pts=[],o=at(e*.03,2.10,1.02,1);for(let j=0;j<=6;j++){const u=j/6;pts.push({p:V(o.x+e*.05*u,o.y+.045*sin(u*2.6)-.05*u*u,o.z+.03*sin(u*3)-.20*u),n:V(e*.3,1,.2).normalize()})}Bodies.lock(k,pts,.016,.009,Bodies.tone(0xffffff,.8+r()*.2))}
 const g=new T.BufferGeometry();for(const[n,a]of[['position',k.p],['normal',k.n],['color',k.c]])g.setAttribute(n,new T.Float32BufferAttribute(a,3));const C=g.attributes.color;let i=0;B.add(g,()=>.45+.55*Math.min(1,C.getX(i++)))}
let REST=null;

// ---- the rider
const LOOK={top:0xffffff,cloak:0xd0d0d0,trim:0xffffff,hair:0xffffe0,style:'mop',broad:1,scruff:0xffffff,skin:0xffffff,leg:0xffffff,iris:0x808080,plate:0xd0d0d0,pads:0xd0d0d0,boot:0xffffff};
function strike(m,horse){const b=horse.b,seat=V(0,1.735,-.075).applyMatrix4(b.matrixWorld),S=m.root.scale.y,R=m.root;R.position.set(seat.x,seat.y-.88,seat.z-.01);R.rotation.set(0,0,0);R.updateMatrixWorld(true);
 const P=Motion.stance(),feel=(x,y,z)=>{const q=V(x,y,z).applyMatrix4(b.matrixWorld).sub(R.position).divideScalar(S);return[-q.x,q.y,q.z]};
 P.hip=[0,.045,-.01];P.hr=[.10,-.10,0];P.sp=[.02,-.42,-.05];P.hd=[.12,-.34,-.03];
 P.f=[[...feel(.362,.985,.06),-.22,.20,.85],[...feel(-.362,.985,.06),-.22,.20,.85]];
 // the sword is back over the shoulder, a moment before it comes down. The shield is up in front, and its hand holds the reins as well
 const dir=[.10,.80,-.62];P.arm=[{at:[-.30,1.22,.40],wide:.95,curl:.1},{at:[.37,1.80,-.13],dir,wide:1.15}];P.tool={a:dir,e:[-.25,.55,.80]};Motion.solve(m,P);
 m.cape.rotation.set(.62,-.10,.10);m.hem[0].rotation.set(.50,.12,.06);m.hem[1].rotation.set(-.34,.16,.1);R.updateMatrixWorld(true)}
// the wind in the hem of the cloak
function flutter(p,m,on){if(m!==M.cloth)return;const a=on([10]),b=on([16]),c=on([17]),k=a*.15+b*.6+c;if(k<.02)return;const x=p.x,y=p.y;p.z+=k*(.055*sin(x*13+y*5)+.03*sin(x*27-y*9+1));p.y+=c*(.07*sin(x*8+1.2)-.05*sin(x*19))}
// the badge on the shield stands out from it, cut in low relief
let picture=null;const ink=(side,x,y)=>{const N=256;if(!picture||picture.side!==side){const c=document.createElement('canvas');c.width=c.height=N;const g=c.getContext('2d');g.fillStyle='#000';g.fillRect(0,0,N,N);Colours.emblem(g,side,N/2,N/2,N*.47,'#fff','#000');const d=g.getImageData(0,0,N,N).data;picture={side,d:Float32Array.from({length:N*N},(_,i)=>d[i*4]/255)}}
 const u=(x*.5+.5)*N-.5,v=(.5-y*.5)*N-.5,i=Math.floor(u),j=Math.floor(v),f=u-i,g=v-j,q=(i,j)=>i<0||j<0||i>=N||j>=N?0:picture.d[j*N+i];return(q(i,j)*(1-f)+q(i+1,j)*f)*(1-g)+(q(i,j+1)*(1-f)+q(i+1,j+1)*f)*g};
// a round face with the badge on it, towards +z. dome: how far the middle stands out
function medal(side,R,dome,deep,A=132,N=60){const p=[],c=[],ix=[];for(let j=0;j<=N;j++)for(let i=0;i<=A;i++){const r=j/N*R,a=i/A*PI*2,x=sin(a)*r,y=cos(a)*r,t=r/R,k=smooth(.25,.75,ink(side,x/(R*.70),y/(R*.70))),ring=smooth(.80,.825,t)*smooth(.965,.94,t),beads=t>.83&&t<.94?.35*Math.max(0,cos(a*44)):0;p.push(x,y,dome*(1-t*t)+deep*Math.max(k,ring*(.7+beads)));c.push(k>.5||ring>.5?1:.80)}
 for(let j=0;j<N;j++)for(let i=0;i<A;i++){const a=j*(A+1)+i,b=a+A+1;ix.push(a,b,a+1,a+1,b,b+1)}const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setIndex(ix);g.computeVertexNormals();g.shades=c;return g}
const shaded=(B,g,M4)=>{let i=0;B.add(g,()=>g.shades[i++],M4)};

// ---- the plinth: two steps, a die with panels, and a cornice. HX, HZ: half its width and half its length at the top
const HX=.92,HZ=1.80;
// a moulding that runs round a rectangle: pairs of [how far out, how high]
function band(B,pts,hx,hz){const C=[[1,1],[1,-1],[-1,-1],[-1,1]];for(let i=0;i<4;i++){const a=C[i],b=C[(i+1)%4];for(let j=0;j<pts.length-1;j++){const[o0,y0]=pts[j],[o1,y1]=pts[j+1],q=(c,o,y)=>V(c[0]*(hx+o),y,c[1]*(hz+o)),v=[q(a,o0,y0),q(b,o0,y0),q(b,o1,y1),q(a,o1,y1)],n=V().crossVectors(v[1].clone().sub(v[0]),v[3].clone().sub(v[0]));if(n.lengthSq()<1e-12)continue;n.normalize();const out=V(a[0]+b[0],0,a[1]+b[1]);if(n.dot(out)<0||abs(n.y)>.99&&o1>o0===n.y>0)n.negate();const s=B.p.length/3,k=y1<y0?.72:1;for(const p of v)B.vert(p,n,k*(.86+.14*smooth(0,.4,p.y)));B.ix.push(s,s+1,s+2,s,s+2,s+3)}}}
function plinth(B,side){const lid=(o,y)=>{const s=B.p.length/3;for(const[x,z]of[[1,1],[1,-1],[-1,-1],[-1,1]])B.vert(V(x*(HX+o),y,z*(HZ+o)),V(0,1,0),.95);B.ix.push(s,s+1,s+2,s,s+2,s+3)};
 band(B,[[.52,-.9],[.52,.17],[.50,.19],[.32,.19],[.32,.36],[.30,.38],[.16,.38],[.17,.42],[.14,.47],[.09,.49],[.075,.53],[.02,.56],[0,.60],[0,1.30],[.02,1.33],[.05,1.34],[.06,1.38],[.12,1.42],[.17,1.44],[.17,1.53],[.15,1.555],[.06,1.56],[.06,1.60],[.05,TOP],[-.2,TOP]],HX,HZ);lid(-.15,TOP);
 // the panels on the four sides: the badge in a laurel wreath at the ends, a key pattern along the flanks
 const M4=(x,y,z,ry)=>new T.Matrix4().makeRotationY(ry).setPosition(x,y,z),leaf=new T.SphereGeometry(1,8,6),bar=(w,h,x,y,m,d=.022)=>B.add(new T.BoxGeometry(w,h,d*2),1,m.clone().multiply(new T.Matrix4().makeTranslation(x,y,0)));
 for(const e of[1,-1]){const m=M4(0,.95,e*HZ,e>0?0:PI);shaded(B,medal(side,.235,.02,.022,96,40),m);
  for(const s of[-1,1])for(let i=0;i<13;i++){const a=.22+i*.215,r=.292;for(const d of[-1,1]){const x=s*sin(a)*(r+d*.022),y=-cos(a)*(r+d*.022);B.add(leaf,.96,m.clone().multiply(new T.Matrix4().compose(V(x,y,.012),new T.Quaternion().setFromEuler(new T.Euler(0,0,s*(a-PI/2)+PI/2+s*PI/2+s*d*.42)),V(.042,.0155,.017))))}}
  for(const x of[-.80,.80])bar(.024,.62,x,0,m,.018);for(const y of[-.3,.3])bar(1.6,.024,0,y,m,.018);for(const x of[-.55,.55])spear(B,m,x)}
 for(const e of[1,-1]){const m=M4(e*HX,.95,0,e*PI/2);for(const y of[-.3,.3])bar(3.36,.024,0,y,m,.018);for(const x of[-1.68,1.68])bar(.024,.62,x,0,m,.018);
  // the key pattern, one unit after another
  const q=.031,N=17,w=.017;for(const f of[1,-1])for(let i=0;i<N;i++){const X=(i-N/2)*6*q+q/2,Y=f*.20,go=(a,b,c,d)=>bar(abs(c-a)*q+w,abs(d-b)*q+w,X+(a+c)/2*q,Y+f*((b+d)/2-2)*q,m,.016);go(0,0,6,0);go(0,0,0,4);go(0,4,4,4);go(4,4,4,1.4);go(4,1.4,2,1.4);go(2,1.4,2,2.6)}
  // a sword laid along the middle
  B.add(new T.BoxGeometry(1.25,.055,.05),1,m.clone().multiply(new T.Matrix4().makeTranslation(.18,0,.008)));B.add(new T.ConeGeometry(.036,.16,4),1,m.clone().multiply(new T.Matrix4().makeRotationZ(-PI/2).setPosition(.885,0,.008)));bar(.045,.24,-.46,0,m,.03);bar(.24,.038,-.60,0,m,.026);B.add(new T.SphereGeometry(.036,12,9),1,m.clone().multiply(new T.Matrix4().makeTranslation(-.74,0,.012)))}}
const spear=(B,m,x)=>{for(const s of[-1,1]){B.add(new T.CylinderGeometry(.011,.011,.44,8),1,m.clone().multiply(new T.Matrix4().makeRotationZ(s*.16).setPosition(x,-.02,.012)));B.add(new T.ConeGeometry(.026,.09,4),1,m.clone().multiply(new T.Matrix4().makeRotationZ(s*.16).setPosition(x-s*.039,.24,.012)))}};
// rough ground on top, and the tree stump that carries the horse
function*ground(B){const c=new Clay();c.add((x,y,z)=>{const q=[abs(x)-HX/K-.0,abs(y-.0)-.05,abs(z)-HZ/K-.0];return Math.max(...q)},0).add(limb([.02,-.05,.10],[-.02,.62,.05],.17,.125),.10).add(limb([-.02,.6,.05],[.02,1.22,.10],.125,.145),.08).both(e=>limb([e*.05,.10,.12],[e*.36,-.02,.26],.09,.03),.09).add(limb([.0,.1,.0],[.1,-.02,-.26],.09,.03),.09).add(limb([-.0,.1,.2],[-.06,-.02,.52],.08,.03),.09)
 // a branch that was lopped, a knot, and stones and turf round about
 .add(limb([.03,.62,.06],[.25,.86,.16],.062,.05),.05).cut(ell(-.13,.45,.13,.045,.06,.05),.03).add(ell(.42,.0,.80,.22,.09,.2),.05).add(ell(-.42,.0,.55,.18,.08,.22),.05).add(ell(.36,.0,-1.05,.24,.07,.18),.05).add(ell(-.1,.0,1.15,.24,.06,.16),.05)
 .press((x,y,z)=>{const a=atan2(x,z-.08),trunk=smooth(.03,.16,y)*smooth(.75,.5,hypot(x,z-.08)*2);return trunk*(.017*sin(a*9+sin(y*7)*1.1+y*2)+.008*sin(a*21+y*9+sin(y*17)*.9))+(1-trunk)*(.012*sin(x*9+2*sin(z*4+x*3))*sin(z*8-x*3+1.5*sin(x*6))+.004*sin(x*23+3*sin(z*7))*sin(z*19+2*sin(x*11)))*smooth(-.03,.03,y)}).keep((x,y,z)=>Math.max(abs(x)-HX/K+.02,abs(z)-HZ/K+.02),.02);
 B.clay(yield*c.skinning([-.8,-.09,-1.55],[.8,1.3,1.55],.026*Sculpt.fine.value,.09))}

// ---- the whole thing, a little at a time: answers true when it is done. parts: {plinth, horse, rider, arms}, each a shape of its own
function*carve(o){const out={},up=new T.Matrix4().makeScale(K,K,K).setPosition(0,TOP,0),done=(k,B,scaled=1)=>{const g=B.geo();if(scaled){g.applyMatrix4(up);g.computeBoundingSphere()}out[k]=g};
 {const B=new Block();plinth(B,o.side);done('plinth',B,0)}yield;
 {const B=new Block();yield*ground(B);done('rock',B)}yield;
 // the horse is cut finer than a living one
 let horse=null;for(;;){const was=Sculpt.fine.value;Sculpt.fine.value=.72;try{if(Sculpt.step(()=>{horse=Models.horse({c:0xffffff,mane:0xffffff,sock:0xffffff,blaze:0,harness:0,saddle:0xffffff});return true},5))break}finally{Sculpt.fine.value=was}yield}
 REST||=[horse.b,...horse.neck,horse.head].map((q,i)=>horse.mesh.skeleton.boneInverses[i]);rear(horse);yield;
 const m=Models.person({...LOOK,later:1});while(!m.finish(5))yield;let mesh=null;m.root.traverse(q=>{if(q.isSkinnedMesh)mesh=q});
 const I=ITEMS[o.sword]||ITEMS.steel;I.shape?Models.held(m.hand,'sword',I.shape,0xffffff,0xd8d8d8):Models.held(m.hand,'blade',0xffffff,0xd8d8d8,1.12);strike(m,horse);yield;
 {const B=new Block();m.hand.parent.updateWorldMatrix(true,false);const grip=V(.0,-.085,.02).applyMatrix4(m.wL.matrixWorld).applyMatrix4(horse.b.matrixWorld.clone().invert());yield*cast(B,horse.mesh,{press:muscle,move:bite(grip),lum:(l,x,y,z,m)=>m===M.skin?l/(z>1.3?1-.656*smooth(1.3,1.42,z):1):m===M.leather&&y<.11?.9:m===M.cloth?.86+.14*l:m===M.eye?.8+.2*l:l});mane(B,horse);done('horse',B)}yield;
 {const B=new Block();yield*cast(B,mesh,{move:flutter});done('rider',B)}yield;
 {const B=new Block();m.root.updateMatrixWorld(true);const held=[];m.hand.traverse(q=>{if(q.isMesh)held.push(q)});for(const q of held)yield*cast(B,q);
  // the front of a shield is towards -x of the arm that wears it
  const R=.36,X=m.off.matrixWorld.clone().multiply(new T.Matrix4().makeRotationY(-PI/2)).clone();{const e=X.elements,up=atan2(-e[1],e[5]);X.multiply(new T.Matrix4().makeRotationZ(up))}shaded(B,medal(o.side,R,.075,.013,240,90),X);B.add(new T.CircleGeometry(R,48).rotateY(PI),.8,X.clone().multiply(new T.Matrix4().makeTranslation(0,0,-.006)));B.add(new T.TorusGeometry(R,.016,10,72),1,X);done('arms',B)}
 for(const q of[m,horse])q.root.traverse(e=>{if(e.isMesh)e.geometry.dispose()});return out}
{const g=stone.clone();g.transparent=true;g.opacity=.06;g.depthWrite=false;g.side=T.FrontSide;Models.ghosts.set(stone,g)}
const plinthOnly=side=>{const B=new Block();plinth(B,side);return B.geo()};
return{stone,carve,plinthOnly,K,TOP,HX,HZ}})();

const Statue=(W,h,home)=>{ // h: what Home needs, and also eq (what the hero has on). home: everything else that can be built
const{scene,height,free,clamp}=W,{Kit,cyl,shade}=Models,{sin,cos,abs,PI}=Math,R=Math.random,$=q=>document.querySelector(q),dist=(a,b)=>Math.hypot(a.x-b.x,a.z-b.z),r2=v=>Math.round(v*100)/100;
// stone, and nothing else
const STAGES=[{n:'The plinth',d:'Two steps, a block with your badge on it, and a level top.',need:{stone:20}},{n:'The horse',d:'Roughed out of one great block, with a tree stump left under the belly to carry the weight.',need:{stone:30}},{n:'The rider',d:'The horse is finished with finer tools, and you begin to show in the stone above it.',need:{stone:20}},{n:'Sword, shield and polish',d:'The raised sword, the badge on the shield, your own face, and sand and water until it shines.',need:{stone:10}}];
const LAST=STAGES.length,AHEAD=6.2,HX=Marble.HX+.54,HZ=Marble.HZ+.54,SIDE=2;
const local=(o,X,Z)=>{const a=X-o.x,b=Z-o.z,c=cos(o.ry),s=sin(o.ry);return{x:a*c-b*s,z:a*s+b*c}},world=(o,x,z)=>{const c=cos(o.ry),s=sin(o.ry);return{x:o.x+x*c+z*s,z:o.z-x*s+z*c}};
function*spread(o,m=.1,q=.6){for(let i=-Math.ceil((HX+m)/q);i<=Math.ceil((HX+m)/q);i++)for(let j=-Math.ceil((HZ+m)/q);j<=Math.ceil((HZ+m)/q);j++)yield world(o,clamp(i*q,-HX-m,HX+m),clamp(j*q,-HZ-m,HZ+m))}
const level=o=>{let y=-99;for(const p of spread(o))y=Math.max(y,height(p.x,p.z));return y};

// ---- the shapes. They are cut in spare moments, a few milliseconds in each frame, and kept
let shapes=null,cut=null,cutFor='';const rough=new Map();
function want(sword){if(shapes&&cutFor===sword||cut&&cutFor===sword)return;shapes=null;cutFor=sword;cut=Marble.carve({side:SIDE,sword})}
function chisel(ms){if(!cut)return;const t=performance.now();do{const r=cut.next();if(r.done){shapes=r.value;cut=null;rough.clear();if(site)stand(site,site.st);if(ghost)dressGhost();return}}while(performance.now()-t<ms)}
// as it comes from the first, coarse chisel: big flat facets
function block(k){if(!rough.has(k)){const g=Sculpt.thin(shapes[k],.13).toNonIndexed();g.computeVertexNormals();g.computeBoundingSphere();rough.set(k,g)}return rough.get(k)}
let base=null;const plinth=()=>shapes?shapes.plinth:base||=Marble.plinthOnly(SIDE);
function shape(st){const g=new THREE.Group(),put=q=>{const m=new THREE.Mesh(q,Marble.stone);m.castShadow=m.receiveShadow=true;g.add(m)};if(!st)return pegs();put(plinth());if(st>1&&shapes){put(shapes.rock);put(st>2?shapes.horse:block('horse'));if(st>2)put(st>3?shapes.rider:block('rider'));if(st>3)put(shapes.arms)}return g}
function pegs(){const k=new Kit(true),c=[[1,1],[1,-1],[-1,-1],[-1,1]].map(([x,z])=>[x*HX,.4,z*HZ]);c.forEach((p,i)=>{k.add(cyl(.03,.045,1.1,6),0x8a6a4c,p[0],0,p[2]);const q=c[(i+1)%4];k.add(new THREE.TubeGeometry(new THREE.LineCurve3(new THREE.Vector3(...p),new THREE.Vector3(...q)),2,.012,5),0xe6dcc4)});const g=new THREE.Group();g.add(k.mesh());g.own=1;return g}
const scrap=g=>g.traverse(q=>{if(q.isMesh&&g.own)q.geometry.dispose()});

// ---- standing it on the ground
let site=null;
function clear(o){if(!o.m)return;scene.remove(o.m);scrap(o.m);if(o.fade){const i=W.fades.indexOf(o.fade);if(i>=0)W.fades.splice(i,1);o.fade=null}for(const k of o.cells)W.block[k]=0;o.cells=[];o.due=[];o.m=null}
function stand(o,st){clear(o);o.st=st;o.m=shape(st);o.m.position.set(o.x,level(o)-(st?.12:0),o.z);o.m.rotation.y=o.ry;scene.add(o.m);o.m.updateMatrixWorld(true);if(st){W.fader(o.m,o.x,o.z,1.5);o.fade=W.fades[W.fades.length-1]}shut(o);
 o.e||={kind:'plot',x:o.x,z:o.z,r:2.6,reach:4.5};o.e.name=st<LAST?'your statue site':'your statue';o.e.h=st<LAST?1.2:2.2;return o}
// close the squares it stands on. One you are standing in closes when you have left it
// while it is only pegged out, the pegs and the middle keep others from building there
function shut(o){const p=h.hero(),here=W.cell(p.x,p.z);for(let i=-4;i<=4;i++)for(let j=-4;j<=4;j++){const X=Math.floor(o.x+i)+.5,Z=Math.floor(o.z+j)+.5,q=local(o,X,Z);if(o.st?abs(q.x)>HX+.25||abs(q.z)>HZ+.25:Math.hypot(q.x,q.z)>.75&&Math.hypot(abs(q.x)-HX,abs(q.z)-HZ)>.6)continue;const k=W.cell(X,Z);if(W.block[k])continue;if(k===here){o.due.push(k);continue}W.block[k]=1;o.cells.push(k)}}
function found(at,st=0,got=0,sword='steel'){site={x:at.x,z:at.z,ry:Math.atan2(sin(at.ry),cos(at.ry)),st:0,got,sword,cells:[],due:[],m:null,floor:null};want(sword);stand(site,st);return site}
function remove(){if(!site)return;clear(site);if(site.floor)W.ways.lift(null,site.floor);site=null}
// nothing grows under it
function mow(){const o=site;o.floor=W.ways.floor(o.x,o.z,Math.hypot(HX,HZ)+.3,(x,z)=>{const q=local(o,x,z);return abs(q.x)<HX+.12&&abs(q.z)<HZ+.12})}

// ---- choosing the spot: blue where it can stand and red where it cannot
const see=c=>new THREE.MeshBasicMaterial({color:c,transparent:true,opacity:.36,depthWrite:false}),okM=see(0x8fd0ff),noM=see(0xff6a5a);let ghost=null;
function fits(x,z,ry){const o={x,z,ry};if(h.taken(x,z,2.4))return'It is too close to another building.';let lo=99,hi=-99;for(const b of[home.house,home.stable,home.tent,home.roll,home.fire])if(b&&dist(b,o)<(b===home.house||b===home.stable?6.5:3.4))return'It is too close to something of yours.';if(h.wreck.near().some(p=>dist(p,o)<3.6))return'Something is in the way.';if(h.camps().some(c=>dist(c,o)<40))return'Bandits are camped too close.';
 for(const p of spread(o,.3)){if(W.rim(p.x,p.z)>-12)return'It is too close to the cliffs.';if(W.paved(p.x,p.z)>.2||W.pathDist(p.x,p.z)<.8)return'People need to use that path.';if(W.POOLS.some(q=>W.shore(q,p.x,p.z)<.8)||W.stream(p.x,p.z)<3)return'The ground is too wet here.';if(!free(p.x,p.z))return'Something is in the way.';const y=height(p.x,p.z);lo=Math.min(lo,y);hi=Math.max(hi,y)}for(const t of[...W.trees,...Wilds.wood])if(!t.dug&&abs(t.x-x)<5&&abs(t.z-z)<5&&dist(t,o)<4.6)return'There is a tree in the way.';return hi-lo>.85?'The ground is too steep here.':''}
const blade=()=>{const k=h.eq().weapon,i=ITEMS[k];return i&&i.slot==='weapon'&&!i.two&&!i.bow&&k!=='rusty'?k:'steel'};
function dressGhost(){const q=ghost;if(q.g){scene.remove(q.g);scrap(q.g)}q.g=shape(shapes?LAST:1);q.g.traverse(m=>{if(m.isMesh){m.castShadow=false;m.material=okM}});q.why=null;scene.add(q.g);aim(h.hero())}
function choose(){h.close();if(W.room.on)return h.log('Not in here. Go outside first.');home.drop();drop();want(blade());ghost={kind:'statue',g:null,turn:0,why:null};$('#place').hidden=false;$('#place p').textContent='A marble statue of you';dressGhost()}
function aim(p){const q=ghost,a=p.face;q.x=p.x+sin(a)*AHEAD;q.z=p.z+cos(a)*AHEAD;q.ry=a+PI+q.turn;const why=fits(q.x,q.z,q.ry);q.g.position.set(q.x,level(q)-.1,q.z);q.g.rotation.y=q.ry;if(why!==q.why){q.why=why;q.g.traverse(m=>{if(m.isMesh)m.material=why?noM:okM});$('#place span').textContent=why||'Good ground.';$('#place').classList.toggle('bad',!!why);$('#place .yes').disabled=!!why}}
function drop(){if(!ghost)return;scene.remove(ghost.g);scrap(ghost.g);ghost=null;$('#place').hidden=true}
function settle(){const q=ghost;if(!q||q.why)return;const at={x:q.x,z:q.z,ry:q.ry};drop();h.sfx.bench();found(at,0,0,cutFor);h.log('You peg out the ground for your statue. It takes nothing but stone, 80 in all, brought a load at a time.','b');h.save()}

// ---- cutting it: a mallet and chisel, with the same ring as the hammer has for a house
let nails=null;const PACE=1.05,ting=k=>{h.sfx.hiss('bandpass',3200+R()*600,1.4,.16*k,.03);h.sfx.tone(1450+R()*160,.10*k,.10,{to:1150});h.sfx.tone(320+R()*30,.14*k,.05)};
function takeUp(){if(site.st&&!shapes)chisel(1e9);const next=shape(site.st+1);next.traverse(q=>{if(q.isMesh){q.material=okM;q.castShadow=false}});next.position.copy(site.m.position);next.position.y=level(site)-.12;next.rotation.y=site.ry;next.scale.setScalar(1.004);scene.add(next);nails={next,at:0,done:0,sw:0,need:9,run:0};$('#nail').hidden=false;$('#nail p').textContent='Strike with E as the ring meets the chisel';h.close();h.act({k:'build',e:site.e,t:0,c:.2})}
function putDown(){if(!nails)return;scene.remove(nails.next);nails=null;$('#nail').hidden=true}
function blow(){const n=nails;if(!n||n.sw>0)return;const off=abs(n.at-.8);n.q=off<.055?1:off<.13?.7:.3;n.sw=.0001}
function pound(a,dt){const n=nails;if(!n||!site)return h.stop();a.t+=dt;n.at=(n.at+dt/PACE)%1;if(n.sw>0){const was=n.sw;n.sw+=dt/.42;a.c=.3+.62*Math.min(1,n.sw);if(was<.64&&n.sw>=.64){ting(.7+.5*n.q);n.done+=n.q;n.run=n.q===1?n.run+1:0;$('#nail p').textContent=n.q===1?n.run>2?`Clean! ${n.run} in a row.`:'Clean. A good long chip.':n.q>.5?'Good enough.':'It skidded. Wait for the ring.';h.dust(site,n.q)}if(n.sw>=1)n.sw=0}else a.c+=(.3-a.c)*Math.min(1,dt*10);
 const r=n.sw>0?0:Math.max(0,.8-n.at)/.8,ring=$('#nail circle.ring');ring.setAttribute('r',15+44*r);ring.style.opacity=n.at>.93||n.sw>0?0:1;$('#nail i').style.width=Math.min(1,n.done/n.need)*100+'%';if(n.done>=n.need&&n.sw===0){h.stop();raise()}}
function raise(){const o=site,st=o.st+1;o.got=0;stand(o,st);h.xp('Crafting',16+st*8);h.sfx.thud();h.log(st>=LAST?'You wipe off the last of the dust. There you are, in white marble.':`${STAGES[st-1].n} finished. Next: ${STAGES[st].n.toLowerCase()}.`,'b');if(st>=LAST)h.banner('Your statue','White marble, sword raised, as if about to strike',4);h.save()}

// ---- the panels
const lacks=()=>site.st<LAST?STAGES[site.st].need.stone-site.got:0;
function deliver(){const q=Math.min(lacks(),h.count('stone'));if(q>0){h.take('stone',q);site.got+=q;h.sfx.bench();h.save()}else h.log('You are not carrying any stone.');page()}
const razeRow=()=>({icon:'stick',name:'Take it down',info:'Clear the ground. You get back the stone that is stacked here and half of what is built.',cost:'',label:'Take down',go:()=>h.panel('Take down your statue?','You can mark out another whenever you like, somewhere else if you want to.',[{icon:'stick',name:'Yes, take it down',info:'The stone is piled up beside the spot',cost:'',label:'Take down',go:raze},{icon:'key',name:'No, leave it standing',info:'',cost:'',label:'Keep it',go:()=>h.close()}])});
function raze(){let n=site.got;for(let i=0;i<site.st;i++)n+=STAGES[i].need.stone>>1;const o={x:site.x,z:site.z,ry:site.ry};remove();if(n)h.wreck.leave(o,{stone:n},'your statue');h.close();h.save()}
function page(){const st=site.st;if(st>=LAST)return h.panel('Your statue','You, in fine steel armour on a rearing horse, sword back for the blow and your town’s badge on the shield. All of it white marble.',[razeRow(),{icon:'key',name:'That is all',info:'',cost:'',label:'Close',go:()=>h.close()}]);
 const l=lacks(),q=STAGES[st];h.panel('Your statue',`Stage ${st+1} of ${LAST}: ${q.n.toLowerCase()}. ${q.d}`,[...STAGES.map((g,i)=>({icon:'stone',name:g.n,info:i<st?'Finished':i===st?'What is stacked here so far':'Later',cost:i<st?'':i===st?`<em class="${l?'no':'ok'}">${site.got}/${g.need.stone} ${h.name('stone')}</em>`:`<em>${g.need.stone} ${h.name('stone')}</em>`,off:i!==st||l>0&&!h.count('stone'),label:i<st?'Done':i>st?'Later':l?'Put in':'Carve',go:()=>l?deliver():takeUp()})),razeRow()])}
const offer=()=>({icon:'stone',name:'A marble statue of you',info:site?site.st<LAST?`Stage ${site.st+1} of ${LAST}. Go to the site to work on it.`:'Standing.':'On a rearing horse, in fine steel armour, sword raised. Nobody else can build one.',cost:site?'':'80 stones and nothing else, brought a load at a time',off:!!site,label:site?'Built':'Mark out',go:choose});

const mine=e=>!!site&&e===site.e;
function key(e,down){if(nails&&down){if(['KeyE','Space','KeyR'].includes(e.code)){if(!e.repeat)blow();return true}if(e.key==='Escape'){h.stop();return true}return false}
 if(ghost&&down){if(e.code==='KeyE'||e.code==='Enter'){if(!e.repeat)ghost.why?h.log(ghost.why):settle();return true}if(e.code==='KeyQ'){ghost.turn+=PI/8;return true}if(e.key==='Escape'){drop();return true}return false}return home.key(e,down)}
function update(dt,t){home.update(dt,t);chisel(5);if(ghost)aim(h.hero());const o=site;if(!o)return;if(!o.floor)mow();if(o.due.length){const p=h.hero(),here=W.cell(p.x,p.z);o.due=o.due.filter(k=>{if(k===here)return true;if(!W.block[k]){W.block[k]=1;o.cells.push(k)}return false})}}
function load(d){drop();putDown();remove();home.load(d);const a=d&&d.statue;if(Array.isArray(a)&&a.slice(0,3).every(Number.isFinite)){const st=clamp(a[3]|0,0,LAST);found({x:a[0],z:a[1],ry:a[2]},st,clamp(a[4]|0,0,st<LAST?STAGES[st].need.stone:0),ITEMS[a[5]]?a[5]:'steel')}}
const parts={offerStatue:offer,marble:()=>shapes,fitsStatue:fits,menu(){drop();home.menu()},use:e=>mine(e)?(page(),true):home.use(e),verb:e=>mine(e)?site.st<LAST?'Work on':'Look at':home.verb(e),key,update,load,near:()=>site?[...home.near(),site.e]:home.near(),choose(k){drop();k==='statue'?choose():home.choose(k)},drop(){drop();home.drop()},settle(){ghost?settle():home.settle()},turn(){ghost?ghost.turn+=PI/8:home.turn()},blow(){nails?blow():home.blow()},
 work(a,dt){mine(a.e)?pound(a,dt):home.work(a,dt)},rest(a){mine(a.e)?putDown():home.rest(a)},save:()=>({...home.save(),...(site?{statue:[r2(site.x),r2(site.z),r2(site.ry),site.st,site.got,site.sword]}:{})})};
// whatever is not named here belongs to the rest
return Object.defineProperties(Object.assign(Object.create(home),parts),{ghost:{get:()=>ghost||home.ghost},nails:{get:()=>nails||home.nails},statue:{get:()=>site}})};
