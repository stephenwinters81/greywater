// Strides: how four-legged animals move. As with the people in motion.js, nothing is swung by guesswork. Each foot is
// planted and stays where it is while the body passes over it, then it is picked up and carried forward, and the
// shoulder, elbow, knee and fetlock (or hip, stifle, hock and fetlock) follow from where the foot has to be.
// Everything here happens in the plane of the leg, so a place is [up, forward] and an angle turns up towards forward.
const Stride=(()=>{
const PI=Math.PI,TAU=PI*2,clamp=(v,a,b)=>v<a?a:v>b?b:v,smooth=(a,b,x)=>{x=clamp((x-a)/(b-a),0,1);return x*x*(3-2*x)},mix=(a,b,k)=>a+(b-a)*k;
const add=(a,b)=>[a[0]+b[0],a[1]+b[1]],sub=(a,b)=>[a[0]-b[0],a[1]-b[1]],len=a=>Math.hypot(a[0],a[1]),arg=a=>Math.atan2(a[1],a[0]),spin=(a,t)=>{const c=Math.cos(t),s=Math.sin(t);return[a[0]*c-a[1]*s,a[0]*s+a[1]*c]},cross=(a,b)=>a[0]*b[1]-a[1]*b[0];
let ground=()=>0;

// When each foot comes down, as a part of the stride: front left, front right, back left, back right. on: how long it then stays down.
// A walk goes back left, front left, back right, front right. A trot moves corner with corner. A gallop is hind feet, then fore feet, then air
const GAITS=[{at:[.25,.75,0,.5],on:.64,far:.82,lift:.1},{at:[0,.5,.5,0],on:.44,far:.74,lift:.15},{at:[.56,.44,0,.11],on:.29,far:.98,lift:.2},
// a horse's own gallop: four separate beats, with longer in the air
 {at:[.6,.43,0,.14],on:.27,far:1,lift:.23},
// a camel does not trot, it paces: the two legs on one side together
 {at:[.08,.58,0,.5],on:.47,far:.78,lift:.12}];
// muzzle: where the nose is. neck: how far it bends to reach the ground. flex: how much the back works in a gallop. lie: how far the body sinks to lie down
const KIND={dog:{muzzle:[1.06,.93],neck:1.15,flex:.3,lie:.52,nod:.03,trot:.42,run:1.5},camel:{tall:1,muzzle:[2.07,1.62],neck:2.15,flex:.12,lie:1.02,nod:.09,trot:.42,run:1.7},horse:{tall:1,muzzle:[1.68,1.42],neck:2.05,flex:.17,lie:.8,nod:.055,trot:.5,run:1.75},sheep:{muzzle:[.64,.6],neck:1.9,flex:.2,lie:.29,nod:.04,trot:.5,run:1.45},deer:{muzzle:[1.42,1.02],neck:1.78,flex:.26,lie:.66,nod:.045,trot:.5,run:1.35},pig:{muzzle:[.41,.98],neck:.62,flex:.14,lie:.36,nod:.03,trot:.45,run:1.35}};

const facts=new Map();function know(s){if(!facts.has(s)){const v=J=>[1,2,3,4].map(i=>sub(J[i],J[i-1])),f=v(s.fore),h=v(s.hind);facts.set(s,{...KIND[s.gait],h:(s.fore[0][0]+s.hind[0][0])/2,mid:(s.fore[0][1]+s.hind[0][1])/2,base:s.hind[0][1]-s.fore[0][1],f,hd:h,fs:Math.sign(cross(f[0],add(f[1],f[2]))),hs:Math.sign(cross(add(h[0],h[2]),h[1])),nl:len(sub(s.neck[1],s.neck[0])),na:arg(sub(s.neck[1],s.neck[0])),mz:sub(KIND[s.gait].muzzle,s.neck[1])})}return facts.get(s)}
// two lengths a then b, reaching for d. side: which way the joint between them points. Gives how far each has turned
function reach(a,b,d,side){const la=len(a),lb=len(b),l=clamp(len(d),Math.abs(la-lb)+.004,(la+lb)*.9992),e=spin([l,0],arg(d)),c=Math.acos(clamp((la*la+l*l-lb*lb)/(2*la*l),-1,1)),ta=arg(d)-side*c-arg(a),tb=arg(sub(e,spin(a,ta)))-arg(b);return[ta,tb]}
const near0=t=>Math.atan2(Math.sin(t),Math.cos(t));
// toe: where the tip of the foot is. pas: how far the foot has tipped back. fold: how far a front knee is bent. hip: the joint at the top, tilt: how the trunk leans
// tuck: how far the whole leg leans in under the body, seen from behind
function leg(bones,front,k,toe,pas,fold,hip,tilt,tuck){const v=front?k.f:k.hd,d=spin(sub(sub(toe,spin(v[3],pas)),hip),-tilt);let a;
 // in front, the knee is straight while it bears weight, and the elbow gives. Behind, the stifle and the hock always fold together
 if(front){const[s,l]=reach(v[0],add(v[1],spin(v[2],fold)),d,k.fs);a=[s,l,l+fold]}else{const[t,g]=reach(add(v[0],v[2]),v[1],d,k.hs);a=[t,g,t]}
 a.push(pas-tilt);if(tuck!==undefined){bones[0].rotation.z=tuck;bones[3].rotation.z=-tuck*.7}let was=0;for(let j=0;j<4;j++){bones[j].rotation.x=near0(a[j]-was);was=a[j]}}

// a: {x, z, y, face, dt, near, turn, down, lie, sit, low, lunge, leap, flinch, look, wag}. leap: only in the air over a jump, 1 going up to -1 coming down.
// Gives back how many feet came down since last time
function move(m,a){const s=m.shape,k=know(s),R=m.root,size=R.scale.x||1,dt=Math.max(a.dt,1e-4),h=k.h,o=m.st||={x:a.x,z:a.z,v:0,w:0,g:Math.random(),t:Math.random()*60,F:[...GAITS[0].at],on:.64,far:.82,lift:.1,tr:0,ga:0,down:0,lie:0,sit:0,low:0,yaw:0,slope:0,was:[]};
 const l=Math.hypot(a.x-o.x,a.z-o.z),v=l>1.5?0:l/dt/size;const back=v>.1&&(a.x-o.x)*Math.sin(R.rotation.y)+(a.z-o.z)*Math.cos(R.rotation.y)<-.3*l?-1:1;o.x=a.x;o.z=a.z;o.v+=(v*back-o.v)*(1-Math.exp(-dt*9));if(!v&&Math.abs(o.v)<.03)o.v=0;o.t+=dt;
 let d=near0(a.face-R.rotation.y);const tr=d*(1-Math.exp(-dt*(a.turn||6)));o.w+=(tr/dt-o.w)*(1-Math.exp(-dt*9));const y0=a.y??ground(a.x,a.z);R.position.set(a.x,y0,a.z);if(!a.fallen)R.rotation.set(0,R.rotation.y+tr,0);
 // the gait follows from speed for size, as it does in life
 const V=Math.abs(o.v),fr=V*V/(9.8*h),G=o.G=fr>(o.G===2?k.run*.75:k.run)?2:fr>(o.G===1||o.G===2?k.trot*.75:k.trot)?1:0,q=GAITS[G===2&&k.tall?3:G===1&&s.gait==='camel'?4:G],e=1-Math.exp(-dt*7);for(let i=0;i<4;i++)o.F[i]+=near0((q.at[i]-o.F[i])*TAU)/TAU*e;o.on+=(q.on-o.on)*e;o.far+=(q.far-o.far)*e;o.lift+=(q.lift-o.lift)*e;o.tr+=((G===1?1:0)-o.tr)*e;o.ga+=((G===2?1:0)-o.ga)*e;
 const turnStep=smooth(.35,1.4,Math.abs(o.w))*(1-smooth(.1,.5,V)),stride=2.4*h*Math.pow(Math.max(fr,1e-5),.34),beat=(V?V/stride:0)+turnStep*.95,on=Math.min(o.on,o.far*h/stride),span=stride*on*(o.v<0?-1:1)*(V/stride/(beat||1)),go=Math.max(smooth(.04,.5,V),turnStep*.7),fly=a.leap!==undefined,j=fly?a.leap:o.lp||0,lp=o.lw=(o.lw||0)+((fly?1:0)-(o.lw||0))*(1-Math.exp(-dt*(fly?16:12)));o.lp=j;o.g=fly?.4:(o.g+beat*dt)%1;
 for(const n of['down','lie','sit','low']){const w=+(a[n]||0);o[n]+=(w-o[n])*(1-Math.exp(-dt*(n==='low'?6:2.6)))}const g=o.g,wk=1-o.tr-o.ga,{down,lie,sit,low}=o,cs=(n,p)=>Math.cos(TAU*(n*g-p));
 // the ground under each foot, so that no foot hangs in the air or sinks on a slope
 const c=Math.cos(R.rotation.y),n=Math.sin(R.rotation.y),lay=(x,z)=>a.near?clamp((ground(a.x+(x*c+z*n)*size,a.z+(z*c-x*n)*size)-y0)/size,-.3*h,.3*h):0;
 const gf=lay(0,s.fore[4][1]),gb=lay(0,s.hind[4][1]);o.slope+=(Math.atan2(gb-gf,-k.base)-o.slope)*(1-Math.exp(-dt*8));
 const L=a.lunge||0,la=Math.sin(L*PI),fl=a.flinch||0;
 // the trunk: it dips as the feet take the weight and floats while they are off the ground
 let rise=go*h*(wk*.012*cs(2,.62)+o.tr*.026*cs(2,.94)+o.ga*(k.tall?.066:.055)*cs(1,.93))-go*h*(.012+.03*o.ga)+.003*Math.sin(o.t*2.1);
 let pitch=o.slope+go*(o.ga*(k.tall?-.115:-.085)*cs(1,.2)+wk*.012*cs(2,.3))+low*.05-la*.2*(L<.5?1:.4)+down*(s.gait==='sheep'?.2:.09),bend=go*o.ga*-k.flex*cs(1,.95),shift=la*.34*h;
 pitch=mix(pitch,o.slope-(j>0?.3:.24)*j,lp);bend=mix(bend,j*-.14+.1,lp);rise-=h*(.17*low+.1*fl)+lie*k.lie+sit*.29*h/.84+la*.03;pitch-=.66*sit;
 const C=[h,k.mid],B=add(add(C,[rise+(gf+gb)/2,shift]),spin(C,pitch).map(w=>-w)),at=p=>add(B,spin(p,pitch));m.b.position.set(0,B[0],B[1]);const gh=k.tall?go*o.ga:0;m.b.rotation.set(pitch,gh*.03*cs(1,.3),go*(.022*wk*cs(1,.35))+gh*.035*cs(1,.1)-fl*.16+clamp(-o.w*V*.02,-.14,.14));
 m.loin.rotation.set(bend,go*wk*.05*cs(1,.2)-clamp(o.w*.07,-.16,.16)-gh*.05*cs(1,.22),gh*.085*cs(1,.06));const hipAt=i=>i<2?at(s.fore[0]):at(add(s.loin,spin(sub(s.hind[0],s.loin),bend)));
 // a standing horse takes the weight off one back foot after a while
 o.still=go<.05&&!down?(o.still||0)+dt:0;const rest=k.tall?smooth(5,6.5,o.still)*smooth(0,.4,Math.sin(o.t*.12)+.6):0;let falls=0;
 for(let i=0;i<4;i++){const front=i<2,J=front?s.fore:s.hind,p=((g-o.F[i])%1+1)%1,down1=p<on;let z,up=0,pas=0,fold=0;if(beat>0&&o.was[i]===false&&down1&&go>.3)falls++;o.was[i]=down1;
  const big=Math.min(1,Math.abs(span)/(.45*h));
  if(down1){const u=p/on;z=span*(.5-u);pas=go*big*smooth(.72,1,u)*.62}
  else{const u=(p-on)/(1-on),w=-span*Math.min((1-on)/on,1.2)*.7,u2=u*u,u3=u2*u;z=-span/2*(2*u3-3*u2+1)+w*(u3-2*u2+u)+span/2*(3*u2-2*u3)+w*(u3-u2);const arc=Math.sin(PI*Math.pow(u,.78));up=go*o.lift*h*arc*(front?1:.8);pas=go*(big*.62*(1-smooth(0,.5,u))+arc*(front?1.05:.7)*(.35+.65*big)-.12*smooth(.7,1,u));const f=len(k.f[1]),t=len(k.f[2]);if(front)fold=Math.min(1.6,Math.sqrt((s.gait==='dog'?1.8:2.3)*up*(f+t)/(f*t)))}
  let tz=J[4][1]+z,x=(i%2?1:-1)*s.x;
  // grazing with one foot forward, lying with the legs gathered, sitting with the back feet tucked under, leaping with the front feet out
  if(down>.01&&front)tz+=down*h*(i?.16:-.1)*(1-go);tz+=lie*h*(front?.3:.2)+sit*h*(front?-.1:.3)+low*h*(front?.06:.03);if(la&&front){tz+=(shift+.22*h)*la;up+=.24*h*la*(L<.6?1:.5);fold+=.5*la*(1-L)}
  // over a jump: push away behind with the knees folded in front, gather at the top, then reach down with the front feet
  let lift=J[4][0]+up;if(lp>.01){const u=Math.max(0,j),d=Math.max(0,-j),t=1-Math.abs(j),e=(i%2?.05:-.04)*h,q=front?[.5*u+.46*t+.1*d,.16*u+.2*t+.34*d,.5*u+.6*t-.1*d,1.75*u+1.6*t+.15*d]:[.1*u+.34*t+.42*d,-.62*u-.3*t-.22*d,.95*u+.75*t+.6*d,0];lift=mix(lift,J[4][0]+q[0]*h,lp);tz=mix(tz,J[4][1]+q[1]*h+e,lp);pas=mix(pas,q[2],lp);fold=mix(fold,q[3],lp)}
  if(lie>.01)pas-=lie*(front?1.1:1)*(s.gait==='dog'?.35:-.6);if(i===2&&rest)pas+=rest*.55;
  leg(m.legs[i],front,k,[lift+(a.near?lay(x,tz):0),tz],pas,fold,hipAt(i),pitch+(front?0:bend),k.tall?(i%2?-1:1)*(go*(o.ga*(front?.045:.062)+o.tr*.03)-(down1?0:gh*(front?.035:.075)*Math.sin(PI*(p-on)/(1-on))))-(front?gh*.035*cs(1,.1):gh*.11*cs(1,.07)):undefined)}
 // a camel kneels: the front legs fold forward and back under the chest, the back legs shut like a rule
 if(s.gait==='camel'&&lie>.01){const F=[[.05,-1.35,2.86,.3],[-.63,1.26,-2.04,.6]];m.legs.forEach((l,i)=>l.forEach((b,j)=>{b.rotation.x=mix(b.rotation.x,F[i<2?0:1][j]-(j?0:pitch),lie)}))}
 // the neck: it reaches down to graze, nods with the walk, and holds the head steady against the pitching of the body
 const idle=1-go,nod=go*(wk*k.nod*cs(2,.05)+o.ga*.09*cs(1,.3)+o.tr*.015*cs(2,.5)),alert=idle*(1-down)*.06*Math.sin(o.t*.5);let N=down*k.neck+nod+alert+low*.42+lie*.1+(s.gait==='deer'?.16*(1-down):0)+o.ga*.28*(k.tall?1.4:1)-la*.5*(L<.45?1:-.9)+fl*.35;const hold=mix(pitch,o.slope*.5,.8)*(1-down);
 const A=near0(N*mix(.6,.78,down)+hold),Bn=near0(N+hold),face0=arg(k.mz),chew=down>.8?Math.sin(o.t*6)*.05:0;let H=mix(hold+N*.35+nod*-.4,PI*.93-face0+chew,smooth(.1,1,down));if(low>.02)H+=low*-.05;if(la)H-=.25*la;
 // how much the neck has to stretch for the lips to touch the grass
 let st=1;if(down>.02){const b=at(s.neck[0])[0]-gf,w=.5*k.nl*(Math.cos(k.na+A)+Math.cos(k.na+Bn)),t=.035+Math.cos(face0+H)*-len(k.mz);if(w<-.02)st=mix(1,clamp((t-b)/w,1,s.gait==='sheep'?1.6:1.4),smooth(.4,1,down))}
 let want=0,wantH=0;if(a.look){const f=near0(Math.atan2(a.look.x-a.x,a.look.z-a.z)-R.rotation.y);want=Math.abs(f)<2.2?clamp(f,-1.1,1.1):0}else want=idle*(1-down)*.4*Math.sin(o.t*.37)*smooth(-.2,.5,Math.sin(o.t*.13))+down*.14*Math.sin(o.t*.7)+clamp(o.w*.14,-.35,.35);o.yaw+=(want+fl*.5-o.yaw)*(1-Math.exp(-dt*4));
 const[nA,nB]=m.neck,mid=sub(s.neck[1],s.neck[0]).map(w=>w/2*st);nB.position.set(0,mid[0],mid[1]);m.head.position.set(0,mid[0],mid[1]);nA.rotation.set(A-pitch,o.yaw*.3,0);nB.rotation.set(near0(Bn-A),o.yaw*.35,0);m.head.rotation.set(near0(H-Bn),o.yaw*.45,down*.05*Math.sin(o.t*3)*idle);
 // the tail trails behind at speed
 const wag=a.wag||0,swish=k.tall?Math.max(0,Math.sin(o.t*.61))**9*Math.sin(o.t*9)*.5:0,fast=(o.ga+.5*o.tr)*go;m.tail.rotation.set((s.gait==='dog'?.45:k.tall?.6:.32)*fast+gh*.16*cs(1,.55)+low*.15-pitch*.5-fl*.4,wag+swish+.05*Math.sin(o.t*1.3)+go*.06*cs(1,.1)+gh*.1*Math.sin(o.t*3.7),0);m.tip.rotation.set((k.tall?-.12:.2)*fast+gh*.24*cs(1,.72)+.06*go*cs(2,.3),wag*.7+swish*.8+gh*.2*Math.sin(o.t*3.7-1.1),0);
 return falls}
// gone: the legs and the neck let go
function limp(m,dt){const k=1-Math.exp(-dt*5);m.legs.forEach((l,i)=>{l[0].rotation.x=mix(l[0].rotation.x,i<2?-.25:.2,k);l[1].rotation.x=mix(l[1].rotation.x,i<2?.35:-.25,k);l[2].rotation.x=mix(l[2].rotation.x,.3,k);l[3].rotation.x=mix(l[3].rotation.x,.45,k)});m.b.rotation.x=mix(m.b.rotation.x,0,k);m.neck[0].rotation.x=mix(m.neck[0].rotation.x,.25,k);m.head.rotation.x=mix(m.head.rotation.x,.1,k)}
return{move,limp,GAITS,set ground(f){ground=f}}})();
