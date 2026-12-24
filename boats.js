// Rowing boats on the lake at Thornmere. Three lie at the jetty. Get in, row, and step out wherever there is a bank or the jetty beside you.
// A rower sits facing the stern and pulls, so the hero has their back to where they are going, as in a real boat.
// Along a boat, +x is the bow. face is the way the bow points, measured as for people: x is sin, z is cos.
const Boats=(W,h)=>{ // h: hero, log, pose, sfx, out(place)
const T=THREE,R=Math.random,PI=Math.PI,{Kit,cyl,box,bend,ball,shade,C}=Models,{clamp,smooth}=W,mix=(a,b,k)=>a+(b-a)*k,near0=a=>Math.atan2(Math.sin(a),Math.cos(a)),V=(x=0,y=0,z=0)=>new T.Vector3(x,y,z);
const LAKE=W.POOLS[0],Y=LAKE.y,L=3.9,BEAM=.76,DEEP=.68,DRAFT=.3,FLOOR=.17,BENCH=.43,LOCK=-.36,OUT=1.62,IN=.62,SEAT=0;
const ROW=3.3,HARD=4.9; // metres a second, once under way

// ---- the boat
const half=u=>BEAM*Math.pow(Math.max(0,1-Math.pow(Math.abs(u),2.5)),.62);
// half the width inside, at x along the boat and y above the keel
const wide=(x,y)=>{const u=x/L*2,r=DEEP*(1-.55*u**4),c=(DEEP-y)/r;return c>=1?0:half(u)*Math.pow(Math.sin(Math.acos(Math.pow(Math.max(0,c),1/.82))),.8)};
function outline(y,k){const s=new T.Shape(),n=30;for(let i=0;i<=n;i++){const x=(-1+2*i/n)*L/2*.985;s[i?'lineTo':'moveTo'](x,wide(x,y)*k)}for(let i=n;i>=0;i--){const x=(-1+2*i/n)*L/2*.985;s.lineTo(x,-wide(x,y)*k)}return new T.ShapeGeometry(s).rotateX(-PI/2)}
const both=m=>{m.material=m.material.clone();m.material.side=T.DoubleSide;return m};
// water is drawn after solid things, so this unseen lid over the open top keeps the lake out of the boat
const lidG=outline(DEEP,1),lidM=new T.MeshBasicMaterial({colorWrite:false,transparent:true,side:T.DoubleSide});
const oarM=new T.MeshPhongMaterial({vertexColors:true,shininess:22,specular:0x221a14});
function oarMesh(){const k=new Kit(true).bare(),w=0x9a7650;k.add(cyl(.021,.026,OUT+IN-.62,9),w,0,0,(OUT-.5-IN+.12)/2,PI/2);k.add(cyl(.017,.017,.18,9),shade(w,.72),0,0,-IN+.05,PI/2).add(cyl(.034,.034,.13,10),0x4a3426,0,0,.02,PI/2);
 k.add(bend(box(.022,.15,.56,2,3,8),v=>{const u=(v.z+.28)/.56;v.y*=.35+.65*smooth(0,.45,u);v.x+=.025*u*u}),shade(w,1.12),0,0,OUT-.28);return k.mesh(oarM)}
function build(tone){const g=new T.Group(),k=new Kit(true);Thornmere.hull(k,L,BEAM,DEEP,tone,{sheer:-.55,rake:-.45,strakes:7,n:28,stem:1});const m=both(k.mesh());m.rotation.x=PI;m.position.y=DEEP;g.add(m);
 const i=new Kit(true),wood=0x8a6a48;i.add(outline(FLOOR,.985),(a,b,d)=>new T.Color(wood).multiplyScalar(Math.abs(Math.sin(d*15))<.13?.38:.78+.12*Math.sin(Math.floor(d*4.8)*5)),0,FLOOR,0);
 for(let j=-4;j<=4;j++){const x=j*.36,p=[];for(let q=0;q<=14;q++){const a=-1+q/7,y=mix(DEEP-.02,FLOOR-.03,Math.pow(1-Math.abs(a),.6));p.push(V(x,y,Math.sign(a)*(a?wide(x,y)-.018:0)))}i.add(new T.TubeGeometry(new T.CatmullRomCurve3(p),22,.017,5),shade(wood,.72))}
 for(const x of[-1.12,SEAT,1.12]){const w=wide(x,BENCH)*2;i.add(box(.27,.045,w-.02,1,1,4),(a,b,d)=>new T.Color(wood).multiplyScalar(.95+.1*Math.sin(a*40)),x,BENCH-.022,0)}
 i.add(box(.09,.07,wide(-.66,FLOOR+.05)*2),shade(wood,.8),-.7,FLOOR+.05,0); // something to push the feet against
 for(const e of[-1,1]){const p=[];for(let q=0;q<=24;q++){const u=-.985+1.97*q/24;p.push(V(u*L/2,DEEP+.005,e*(half(u)+.01)))}i.add(new T.TubeGeometry(new T.CatmullRomCurve3(p),40,.027,7),shade(tone,1.25));
  const z=e*(half(LOCK/L*2)+.01);i.add(box(.2,.05,.07),shade(wood,.8),LOCK,DEEP+.035,z);for(const a of[-1,1])i.add(cyl(.011,.014,.13,7),0x5c6266,LOCK+a*.045,DEEP+.11,z)}
 for(let j=0;j<4;j++)i.add(new T.TorusGeometry(.13-j*.012,.018,6,20).rotateX(PI/2),shade(0xb8a07a,.8+j*.07),1.42,FLOOR+.03+j*.03,.02);
 g.add(both(i.mesh()));const lid=new T.Mesh(lidG,lidM);lid.position.y=DEEP-.004;lid.renderOrder=-2;g.add(lid);const oars=[1,-1].map(()=>{const o=oarMesh();o.receiveShadow=false;g.add(o);return o});g.rotation.order='YXZ';W.scene.add(g);return{g,oars,lid,skin:m}}

// ---- where they lie: along both sides of the jetty, bows to the lake, the last of them turned out so that nothing is in its way
const D=Thornmere.DECK,dl=Math.hypot(D.x1-D.x0,D.z1-D.z0),dx=(D.x1-D.x0)/dl,dz=(D.z1-D.z0)/dl;
const BERTHS=[['the Kittiwake',0x4f7a86,18.4,-1,0],['the Marrow',0x8a4f42,18.2,1,0],['the Old Plum',0x7a6a8a,13,-1,.75]];
const list=BERTHS.map(([name,tone,t,e,a])=>{const w=2.12+a*.9,x=D.x0+dx*t+dz*e*w,z=D.z0+dz*t-dx*e*w,s=Math.sin(a),c=Math.cos(a),face=Math.atan2(dx*c+dz*e*s,dz*c-dx*e*s);
 return{kind:'boat',name,r:1.35,get h(){return Y+.45-W.ground(this.x,this.z)},...build(tone),x,z,face,home:[x,z,face],v:0,w:0,roll:0,p:R()*6,ship:0,reach:2.6,th:[0,0],de:[.1,.1]}});

// ---- keeping afloat. How far a boat is into something it should not be: the bottom, the jetty, or another boat. Nothing, if below 0
const PTS=[[-1.8,.12],[-1,.6],[0,.76],[1,.6],[1.8,.12]];
const toJetty=(x,z)=>{const t=clamp((x-D.x0)*dx+(z-D.z0)*dz,0,dl);return Math.hypot(x-D.x0-dx*t,z-D.z0-dz*t)};
function stuck(o,x,z,f){const s=Math.sin(f),c=Math.cos(f);let b=-1;for(const[a,r]of PTS){const px=x+s*a,pz=z+c*a;b=Math.max(b,W.height(px,pz)-(Y-(r>.5?.34:.22)),1.24+r-toJetty(px,pz));
  for(const q of list)if(q!==o&&Math.hypot(q.x-x,q.z-z)<4.4){const S=Math.sin(q.face),K=Math.cos(q.face);for(const[A,Q]of PTS)b=Math.max(b,r+Q+.04-Math.hypot(px-q.x-S*A,pz-q.z-K*A))}}return b}
// go there if there is room. Against a bank or a post, slide along it
function shift(o,x,z,f){let b=stuck(o,x,z,f);const was=stuck(o,o.x,o.z,o.face);for(let i=0;b>0&&i<5;i++){let bx=x,bz=z,bb=b;for(let a=0;a<8;a++){const X=x+Math.sin(a*PI/4)*.045,Z=z+Math.cos(a*PI/4)*.045,n=stuck(o,X,Z,f);if(n<bb){bb=n;bx=X;bz=Z}}if(bb===b)break;x=bx;z=bz;b=bb}
 if(b>0&&b>=was)return false;o.x=x;o.z=z;o.face=f;return true}

// the way to steer for somewhere, round the jetty and other boats. Banks are left alone: they are what you row towards
function clearWay(o,f,d){for(const a of[0,.35,-.35,.7,-.7,1.1,-1.1,1.6,-1.6]){let ok=true;const s=Math.sin(f+a),c=Math.cos(f+a);for(let l=.8;l<=d&&ok;l+=.8){const x=o.x+s*l,z=o.z+c*l;for(const k of[-1.2,0,1.6]){const X=x+s*k,Z=z+c*k;if(toJetty(X,Z)<Math.min(1.95,toJetty(o.x,o.z)-.05)||list.some(q=>q!==o&&Math.hypot(q.x-X,q.z-Z)<Math.min(2,Math.hypot(q.x-o.x,q.z-o.z)-.05))){ok=false;break}}}if(ok)return f+a}return f}

// ---- getting out. Only where you could walk away: dry ground or the jetty, and not a pocket shut in by other things
const open=new Map();function walkable(x,z){if(!W.free(x,z))return false;const key=Math.floor(x)+','+Math.floor(z);if(open.has(key))return open.get(key);const seen=new Set([key]),l=[[Math.floor(x),Math.floor(z)]];for(let n=0;n<l.length&&l.length<500;n++)for(const[a,b]of[[1,0],[-1,0],[0,1],[0,-1]]){const X=l[n][0]+a,Z=l[n][1]+b,k=X+','+Z;if(!seen.has(k)&&W.free(X+.5,Z+.5)){seen.add(k);l.push([X,Z])}}const ok=l.length>=500;open.set(key,ok);return ok}
function bank(o,far=3.9){const s=Math.sin(o.face),c=Math.cos(o.face);let best=null,bd=far;for(const a of[0,-.8,.8,-1.6,1.6])for(let i=0;i<20;i++)for(let r=.9;r<=far;r+=.3){const x=o.x+s*a+Math.sin(i*PI/10)*r,z=o.z+c*a+Math.cos(i*PI/10)*r,d=r+Math.abs(a)*.12;if(d>=bd)break;if(walkable(x,z)){bd=d;best={x,z}}}return best}
// how near you have to be to climb in from where it lies now
function lie(o){const p=bank(o,4.4);o.reach=p?Math.max(2.6,Math.hypot(p.x-o.x,p.z-o.z)+.7):2.6}

// ---- rings and drops on the water, and the wake
const rings=Array.from({length:14},()=>{const m=new T.Mesh(new T.RingGeometry(.86,1,34).rotateX(-PI/2),new T.MeshBasicMaterial({color:0xdcecff,transparent:true,opacity:0,depthWrite:false}));m.visible=false;W.scene.add(m);return{m,t:9,s:1}});let rn=0;
function ring(x,z,s){const r=rings[rn=(rn+1)%rings.length];r.t=0;r.s=s;r.m.visible=true;r.m.position.set(x,Y+.012,z)}
const ND=70,dropM=new T.InstancedMesh(new T.IcosahedronGeometry(1,0),new T.MeshBasicMaterial({color:0xb4d4f2}),ND),dr=Array.from({length:ND},()=>({t:9})),dq=new T.Object3D();dropM.frustumCulled=false;dropM.visible=false;W.scene.add(dropM);let dn=0,wet=0;
function drops(x,y,z,n,k,vx=0,vz=0){wet=1.2;for(let i=0;i<n;i++)Object.assign(dr[dn=(dn+1)%ND],{t:0,x:x+(R()-.5)*.25,y,z:z+(R()-.5)*.25,vx:vx+(R()-.5)*1.5*k,vz:vz+(R()-.5)*1.5*k,vy:(.5+R()*1.9)*k,s:.011+R()*.014})}
const wake=(()=>{const g=new T.BufferGeometry(),p=[],c=[],ix=[],N=14;for(const e of[-1,1])for(let i=0;i<=N;i++){const u=i/N,x=1.75-u*6.4,z=e*(.12+u*1.75),b=(1-u)**1.4*smooth(0,.08,u),o=p.length/3;for(const[d,k]of[[-.07-.1*u,0],[0,1],[.05+.22*u,0]]){p.push(x,0,z+e*d);c.push(b*k*.8,b*k*.92,b*k)}if(i<N)for(const q of[0,1])ix.push(o+q,o+q+3,o+q+1,o+q+1,o+q+3,o+q+4)}
 g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setAttribute('color',new T.Float32BufferAttribute(c,3));g.setIndex(ix);const m=new T.Mesh(g,new T.MeshBasicMaterial({vertexColors:true,transparent:true,opacity:0,blending:T.AdditiveBlending,depthWrite:false,side:T.DoubleSide}));m.visible=false;m.rotation.order='YXZ';W.scene.add(m);return m})();
function water(dt){for(const r of rings)if(r.t<1.7){r.t+=dt;const k=r.t/1.7;r.m.scale.setScalar(r.s*(.12+k*.95));r.m.material.opacity=Math.max(0,.5*(1-k));r.m.visible=k<1}
 if(wet>0){wet-=dt;dropM.visible=wet>0;dr.forEach((d,i)=>{d.t+=dt;d.vy-=9.8*dt;d.x+=d.vx*dt;d.y+=d.vy*dt;d.z+=d.vz*dt;const on=d.t<1.2&&d.y>Y-.02;if(!on)d.t=9;dq.position.set(d.x||0,d.y||0,d.z||0);dq.scale.setScalar(on?d.s:0);dq.updateMatrix();dropM.setMatrixAt(i,dq.matrix)});dropM.instanceMatrix.needsUpdate=true}}

// ---- the oars. th: how far the blade is swung towards the bow. de: how far it is dipped. 0 is the starboard oar, 1 the port one
const CATCH=.62,END=-.34,DRIVE=.44,dir=V(),hand=[V(),V()],q1=new T.Quaternion(),q2=new T.Quaternion(),q3=new T.Quaternion(),mt=new T.Matrix4(),X=V(),U=V(),v1=V();
const flat=[[-.2,-.13],[-.2,.13]]; // laid down inside, when nobody is rowing
function oar(o,i,turn){const e=i?-1:1,m=o.oars[i],th=o.th[i],de=o.de[i];dir.set(Math.sin(th)*Math.cos(de),-Math.sin(de),e*Math.cos(th)*Math.cos(de));const px=LOCK,py=DEEP+.1,pz=e*(half(LOCK/L*2)+.01);hand[i].set(px,py,pz).addScaledVector(dir,-IN+.05);
 U.set(0,1,0).addScaledVector(dir,-dir.y).normalize();X.crossVectors(U,dir);q1.setFromRotationMatrix(mt.makeBasis(X,U,dir)).multiply(q2.setFromAxisAngle(v1.set(0,0,1),turn*1.35*e));q3.setFromAxisAngle(v1.set(0,1,0),PI/2+(i?-.05:.05));const k=smooth(0,1,o.ship);m.quaternion.copy(q3).slerp(q1,k);m.position.set(mix(flat[i][0]-.35,px,k),mix(BENCH+.035,py,k)+.25*Math.sin(k*PI),mix(flat[i][1],pz,k));if(k<1)hand[i].lerp(v1.set(-.42,FLOOR+.45,e*.2),1-k)}
const tip=(o,i)=>o.g.localToWorld(v1.set(0,0,OUT-.25).applyQuaternion(o.oars[i].quaternion).add(o.oars[i].position));

// how a rower sits. o.row: {lean, hands: where the grips are, dirs}
Motion.ACTS.row=(P,t,a)=>{const r=a.row,l=r.lean;P.hip=[0,-.5,-.02+.03*l];P.hr=[.3*l-.04,0,0];P.sp=[.42*l+.06,.1*r.twist,0];P.hd=[.06+.1*Math.max(0,l),r.look+.06*Math.sin(t*.7),0];P.f=[[-.12,.05,.6,-.5,.08],[.12,.05,.6,-.5,.08]];P.arm=[0,1].map(i=>({at:r.at[i],dir:r.dir[i],wide:.55}));P.tool=null;P.cape=.03};

// ---- in the boat
let on=null,trip=null,ph=.9,push=[0,0],effort=0,lean=0,to=null,near=null,nearT=0,go=false,hard=false,knock=0,glance=0;const deck={x0:0,z0:0,x1:1,z1:1,w:.55,y:0},pos=V(),quat=new T.Quaternion(),turnQ=new T.Quaternion().setFromAxisAngle(V(0,1,0),-PI/2);
// the boat counts as something to stand on while you are in it, so that the view and everything else find you above the water
function floorAt(o){const s=Math.sin(o.face),c=Math.cos(o.face);deck.x0=o.x-s*1.4;deck.z0=o.z-c*1.4;deck.x1=o.x+s*1.4;deck.z1=o.z+c*1.4;deck.y=Y-DRAFT+FLOOR}
function take(o){on=o;to=null;near=null;nearT=0;ph=.9;push=[0,0];effort=0;lean=0;o.v=0;o.w=0;floorAt(o);if(!W.DECKS.includes(deck))W.DECKS.push(deck)}
function up(o,m){const p=m.root.position;take(o);trip={t:0,n:.75,from:p.clone(),q:m.root.quaternion.clone(),in:1};o.roll=.09*(((p.x-o.x)*Math.cos(o.face)-(p.z-o.z)*Math.sin(o.face))>0?-1:1);h.sfx.land('wood')}
function drop(){const i=W.DECKS.indexOf(deck);if(i>=0)W.DECKS.splice(i,1);if(on){on.v=0;on.w=0;lie(on)}on=null;trip=null;to=null;near=null;wake.visible=false}
// step out onto the nearest bank, if there is one
function out(){if(!on||trip)return;const p=bank(on);if(!p)return h.log('You are too far out to climb ashore. Row up to the jetty or the bank first.');to=null;const y=Math.max(W.height(p.x,p.z),W.ground(p.x,p.z));trip={t:0,n:.55+.16*Math.hypot(p.x-on.x,p.z-on.z),from:V(p.x,y,p.z),place:p};h.sfx.cloth()}
// home again to the jetty, for when the hero is carried off without it
function lose(){if(!on)return;const o=on;drop();[o.x,o.z,o.face]=o.home;lie(o)}
// what the prompt on screen points at when there is somewhere to step out
const ashore={kind:'ashore',name:'ashore',get x(){return near?near.x:0},get z(){return near?near.z:0},h:.3,r:1};
const aim=(x,z)=>{if(on&&!trip)to={x,z}};
// one frame of rowing. mx, mz: the keys, as for walking. Answers with where the hero now is
function row(dt,mx,mz,yaw,quick){const o=on;let want=null,power=0;hard=false;go=false;
 if(trip){trip.t+=dt/trip.n;mx=mz=0;if(trip.t>=1){if(trip.in)trip=null;else{const p=trip.place;drop();h.out(p);return{x:p.x,z:p.z,face:Math.atan2(p.x-o.x,p.z-o.z),gone:true}}}}
 o.ship=clamp(o.ship+(trip&&!trip.in?-1:trip?(trip.t>.6?1:0):1)*dt*2.4,0,1);
 if(mx||mz){to=null;if(mz>0&&!mx)power=-.6;else{const c=Math.cos(yaw),n=Math.sin(yaw);want=Math.atan2(mx*c+mz*n,-mx*n+mz*c);power=1}}
 else if(to){const d=Math.hypot(to.x-o.x,to.z-o.z);to.t=(to.t||0)+dt;if(d<1.6||to.t>1&&d>(to.d??1e9)-.02*dt&&(to.idle=(to.idle||0)+dt)>2.5)to=null;else{if(d<(to.d??1e9)){to.d=d;to.idle=0}want=clearWay(o,Math.atan2(to.x-o.x,to.z-o.z),Math.min(d,5));power=clamp(d/5,.35,1)}}
 let e=0;if(want!==null){e=near0(want-o.face);const a=Math.abs(e);power*=a>1.2?.12:a>.5?.55:1}
 hard=quick&&power>.5;go=!!power||want!==null;const spin=want===null?0:clamp(e*1.7,-1,1);
 // turning is done with the oars: pull harder on one side, and back the other if there is no way on. Turning left needs the starboard oar
 const k=1-Math.exp(-dt*5);push[0]+=(clamp(power+spin*.8,-1,1)-push[0])*k;push[1]+=(clamp(power-spin*.8,-1,1)-push[1])*k;effort+=((go?1:0)-effort)*(1-Math.exp(-dt*(go?6:4)));
 const T0=hard?1.25:1.7,was=ph;if(go||effort>.12)ph=(ph+dt/T0)%1;else ph=.9;const drive=ph<DRIVE,bite=drive?Math.sin(ph/DRIVE*PI):0;
 // the pull comes in strokes, and the boat runs on between them
 const top=hard?HARD:ROW,drag=.5,mean=2*DRIVE/PI;o.v+=(go?power*top*drag*bite/mean:0)*dt*(o.ship>.9?1:0);o.v*=Math.exp(-drag*dt*(go?1:1.5));o.w+=((spin*1.15*(.55+.45*bite/mean))*o.ship-o.w)*(1-Math.exp(-dt*2.6));if(Math.abs(o.v)<.01)o.v=0;
 const x0=o.x,z0=o.z,f=o.face+o.w*dt,s=Math.sin(f),c=Math.cos(f);if(o.v||Math.abs(o.w)>.002){if(!shift(o,o.x+s*o.v*dt,o.z+c*o.v*dt,f)&&!shift(o,o.x+Math.sin(o.face)*o.v*dt,o.z+Math.cos(o.face)*o.v*dt,o.face))o.w*=.5;
  const got=((o.x-x0)*s+(o.z-z0)*c)/dt;if(Math.abs(got)<Math.abs(o.v)*.7){if(Math.abs(o.v)>1&&knock<=0){h.sfx.knock();o.roll+=.05;knock=1.2}o.v=mix(o.v,got,Math.min(1,dt*9))}}knock-=dt;
 // each blade
 const a=[Math.abs(push[0]),Math.abs(push[1])],j=drive?ph/DRIVE:(ph-DRIVE)/(1-DRIVE),sweep=drive?j*j*(3-2*j)*.35+j*.65:1-j*j*(3-2*j);for(const i of[0,1]){const g=Math.min(1,a[i]*1.3)*effort,mid=(CATCH+END)/2,r=(CATCH-END)/2*g,sg=push[i]<0?-1:1,th=mix(.08,mid+(1-2*sweep)*r*sg,effort),dip=drive?smooth(0,.1,ph)*(1-smooth(DRIVE-.05,DRIVE,ph)):0,de=mix(.12,.34,dip*smooth(.1,.3,g));const q=1-Math.exp(-dt*22);o.th[i]+=(th-o.th[i])*q;o.de[i]+=(de-o.de[i])*q}
 if(go&&o.ship>.9){const caught=was>.8&&ph<.3||was<.03&&ph>=.03&&!row.c,left=was<DRIVE&&ph>=DRIVE;if(caught){row.c=1;for(const i of[0,1])if(a[i]>.25){const p=tip(o,i);ring(p.x,p.z,.55);drops(p.x,Y+.02,p.z,hard?7:4,.8)}h.sfx.hiss('bandpass',760+R()*200,.7,hard?.13:.085,.26,{attack:.03,to:380});h.sfx.tone(150+R()*25,.05,.06,{to:95});h.sfx.hiss('bandpass',420,7,.05,.09,{at:.1,to:560})}
  if(left){row.c=0;for(const i of[0,1])if(a[i]>.25){const p=tip(o,i);ring(p.x,p.z,.9);drops(p.x,Y+.03,p.z,hard?6:3,.6)}h.sfx.hiss('highpass',2600,.6,.022,.3,{at:.03});for(let i=0;i<3;i++)h.sfx.tone(700+R()*500,.012,.05,{at:.2+R()*.5,to:1300})}}
 floorAt(o);const L0=drive?mix(1,-.62,sweep):mix(1,-.62,sweep),av=(push[0]+push[1])/2;lean+=((L0*clamp(Math.abs(av)*1.2,.3,1)*(av<0?-.6:1)*effort+.12*(1-effort))-lean)*(1-Math.exp(-dt*16));
 if((nearT-=dt)<0){nearT=.2;const p=!trip&&Math.abs(o.v)<2.2&&bank(o);near=p?{x:p.x,z:p.z}:null}
 return{x:o.x,z:o.z,face:o.face,hard,go}}
// put the hero on the bench, or on the way to it or from it. Call after row, in place of the usual pose
function sit(m,dt){const o=on;set(o);m.root.rotation.order='YXZ';m.hand.visible=m.off.visible=false;glance+=dt;const look=go&&glance%7>5.6?.95*Math.sin((glance%7-5.6)/1.4*PI):0;
 // left hand: starboard is on the left of somebody who faces the stern
 const at=[],dirs=[];for(const i of[0,1]){const q=hand[i],e=i?-1:1;at.push([-q.z,q.y-FLOOR,-(q.x-SEAT)]);const th=o.th[i],de=o.de[i];dirs.push([e*Math.cos(th)*Math.cos(de),Math.sin(de),Math.sin(th)*Math.cos(de)])}
 o.g.updateMatrixWorld(true);pos.set(SEAT,FLOOR,0).applyMatrix4(o.g.matrixWorld);quat.copy(o.g.quaternion).multiply(turnQ);const k=trip?smooth(0,1,trip.in?trip.t:1-trip.t):1,seated=k>.55;
 h.pose(m,pos.x,pos.z,o.face+PI,dt,{near:true,y:pos.y,turn:60,act:seated?'row':'',crouch:!seated,row:{lean,twist:clamp((push[0]-push[1])*.5,-1,1),look:look+clamp(o.w*.4,-.3,.3),at,dir:dirs}});
 if(trip){if(!trip.in&&!trip.q)trip.q=new T.Quaternion().setFromAxisAngle(V(0,1,0),Math.atan2(trip.from.x-o.x,trip.from.z-o.z));pos.lerp(v1.copy(trip.from),1-k);pos.y+=.3*Math.sin(k*PI);quat.slerp(trip.q,1-k)}m.root.position.copy(pos);m.root.quaternion.copy(quat)}
let clock=0;function set(o){const t=clock,a=o===on?Math.min(1,Math.abs(o.v)/4):0;o.g.position.set(o.x,Y-DRAFT+Math.sin(t*1.1+o.p)*.022,o.z);o.g.rotation.set(Math.sin(t*.8+o.p)*.022+o.roll,o.face-PI/2,Math.sin(t*.6+o.p*2)*.012+.018*a-(o===on?lean*.012*effort:0));for(const i of[0,1])oar(o,i,o===on?(ph>=DRIVE?smooth(DRIVE,DRIVE+.12,ph)*(1-smooth(.86,.98,ph)):0)*effort:0)}
function update(dt){clock+=dt;for(const o of list){o.roll-=(o.roll)*Math.min(1,dt*1.8);if(o!==on){o.ship=Math.max(0,o.ship-dt*2);const p=h.hero();o.g.visible=Math.hypot(o.x-p.x,o.z-p.z)<100;if(o.g.visible)set(o)}else o.g.visible=true;o.lid.visible=o.skin.layers.mask!==0}
 water(dt);if(on){const a=clamp((on.v-.5)/4,0,1);wake.visible=a>0;wake.material.opacity=.55*a;wake.position.set(on.x,Y+.015,on.z);wake.rotation.y=on.face-PI/2}}
// ---- keeping it. Three boats, and which of them the hero is sitting in
const save=()=>({at:list.map(o=>[Math.round(o.x*100),Math.round(o.z*100),Math.round(o.face*100)]),on:on&&!(trip&&!trip.in)?list.indexOf(on):-1});
function load(d){drop();list.forEach((o,i)=>{const q=d&&Array.isArray(d.at)&&Array.isArray(d.at[i])?d.at[i].map(n=>+n/100):null;[o.x,o.z,o.face]=o.home;o.v=o.w=o.roll=o.ship=0;if(q&&q.every(isFinite)&&W.shore(LAKE,q[0],q[1])<0)[o.x,o.z,o.face]=q});
 // two saved into the same place, or one somewhere it could not be or be reached from, goes back to the jetty
 list.forEach((o,i)=>{if(stuck(o,o.x,o.z,o.face)>.12||d&&i!==d.on&&!bank(o,4.4))[o.x,o.z,o.face]=o.home});list.forEach(o=>{lie(o);set(o);o.g.updateMatrixWorld(true)});const o=d&&list[d.on];if(!o)return null;take(o);o.ship=1;return{x:o.x,z:o.z,face:o.face}}
list.forEach(lie);
if(typeof ASK==='object'&&ASK.hamish)ASK.hamish.push(['May I take a boat out?','The three at the jetty are for anybody. Sit with your back to the bow and pull. Bring her in to a bank or the jetty when you want to get out, and do not stand up to wave.',[['What if I leave her across the lake?','Then you will have a walk, and she will be where you left her.']]]);
return{list,up,out,lose,aim,row,sit,update,save,load,bank,stuck,water:Y,get on(){return on},get trip(){return trip},get near(){return near},ashore,get go(){return go},get still(){return!!on&&!trip}}};
