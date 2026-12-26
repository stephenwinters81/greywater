// Motion: how people move. Nobody is animated by turning joints at a guess. Feet are given a place to stand,
// hands and tools are given a path through the air, and the knees, elbows and wrists follow from that.
//
// Places are written [right, up, forward] in metres from the ground between a person's feet, for somebody of ordinary
// height. A lean or a turn is written in radians: turn + is to their left, pitch + is forward, roll + is to their right.
const Motion=(()=>{
const T=THREE,PI=Math.PI,TAU=PI*2,V=(x=0,y=0,z=0)=>new T.Vector3(x,y,z),Q=()=>new T.Quaternion(),clamp=(v,a,b)=>v<a?a:v>b?b:v,smooth=(a,b,x)=>{x=clamp((x-a)/(b-a),0,1);return x*x*(3-2*x)},mix=(a,b,k)=>a+(b-a)*k;
const HIP=.88,THIGH=.4,SHIN=.4,ANKLE=.08,WAIST=1,SHOULDER=1.4,UPPER=.275,FORE=.25,GRIP=.08;
let ground=()=>0;const place=(a,o=V())=>o.set(-a[0],a[1],a[2]);

// ---- a pose, before the joints are worked out
// hip: shift. hr, sp, hd: [pitch, turn, roll] of the hips, the back (on the hips) and the gaze.
// f: feet, left then right, [right, up, forward, toe down, turned out, which way the knee points if not with the foot, how far up it points]. arm: [forward, out, elbow, in], or a hand target {at, dir}
const stance=()=>({hip:[0,-.012,0],hr:[0,0,0],sp:[0,0,0],hd:[0,0,0],f:[[-.1,0,.02,0,.16],[.11,0,-.03,0,.2]],arm:[[.05,.1,.24,.1],[.04,.1,.26,.1]],tool:null,cape:0});
const blend=(a,b,k)=>{const l=(p,q)=>p.map((v,i)=>Array.isArray(v)?l(v,q[i]):mix(v,q[i],k));return{hip:l(a.hip,b.hip),hr:l(a.hr,b.hr),sp:l(a.sp,b.sp),hd:l(a.hd,b.hd),f:l(a.f,b.f),arm:l(a.arm,b.arm),tool:null,cape:mix(a.cape,b.cape,k)}};

// ---- joints
const v1=V(),v2=V(),v3=V(),v4=V(),v5=V(),q1=Q(),q2=Q(),q3=Q(),m1=new T.Matrix4(),e1=new T.Euler();
// a quaternion whose y axis is along y, with z as near as it can be
const frame=(y,z,out)=>{v4.copy(z).addScaledVector(y,-z.dot(y));if(v4.lengthSq()<1e-6)v4.set(y.y,-y.x,.01);v4.normalize();v5.crossVectors(y,v4);return out.setFromRotationMatrix(m1.makeBasis(v5,y,v4))};
// two bones from s towards t. The middle joint bulges towards pole; bend is +1 for a knee and -1 for an elbow
function limb(up,low,s,t,a,b,pole,bend){const d=v1.copy(t).sub(s),l=clamp(d.length(),.12,(a+b)*.9985);d.normalize();const h=v2.copy(pole).addScaledVector(d,-pole.dot(d)).normalize(),c=clamp((a*a+l*l-b*b)/(2*a*l),-1,1),n=Math.sqrt(1-c*c);
 v3.copy(d).multiplyScalar(-c).addScaledVector(h,-n);frame(v3,h.multiplyScalar(bend).clone(),up.quaternion);low.quaternion.setFromAxisAngle(X,bend*(PI-Math.acos(clamp((a*a+b*b-l*l)/(2*a*b),-1,1))))}
const X=V(1,0,0),hipC=V(0,.95,0),bq=Q(),bi=Q(),cq=Q(),ci=Q(),cp=V(),S=V(),G=V(),A=V(),E=V(),N=V(),hq=Q(),wt=V(),pole=V(),want=Q(),arm=Q();
const ease=(q,max)=>{if(q.w<0)q.set(-q.x,-q.y,-q.z,-q.w);const a=2*Math.acos(clamp(q.w,-1,1));if(a>max)q.slerp(I,1-max/a);return q},I=Q();
function solve(m,P){const b=m.b,sp=m.spine;
 bq.setFromEuler(e1.set(...P.hr,'YXZ'));b.quaternion.copy(bq);b.position.copy(hipC).sub(v1.copy(hipC).applyQuaternion(bq)).add(place(P.hip,v2));bi.copy(bq).invert();
 sp.quaternion.setFromEuler(e1.set(...P.sp,'YXZ'));cq.copy(bq).multiply(sp.quaternion);ci.copy(cq).invert();cp.set(0,WAIST,0).applyQuaternion(bq).add(b.position);
 want.setFromEuler(e1.set(...P.hd,'YXZ'));m.head.quaternion.copy(ease(q1.copy(ci).multiply(want),1.05));
 // legs
 const L=[[m.rL,m.sL,m.fL,1],[m.rR,m.sR,m.fR,-1]];for(let i=0;i<2;i++){const[l,k,f,x]=L[i],o=P.f[i],out=o[4]*x;S.set(x*.095,HIP,0);G.set(-o[0],o[1]+ANKLE,o[2]).sub(b.position).applyQuaternion(bi);pole.set(Math.sin(o[5]?o[5]*x:out*.8),o[6]||0,Math.cos(o[5]?o[5]*x:out*.8)).applyQuaternion(bi);
  limb(l,k,S,G,THIGH,SHIN,pole,1);if(m.robe){l.quaternion.slerp(I,.42);k.quaternion.slerp(I,.42)}q1.copy(bq).multiply(l.quaternion).multiply(k.quaternion).invert();q2.setFromEuler(e1.set(o[3],out,0,'YXZ'));f.quaternion.copy(ease(q1.multiply(q2),.95))}
 // arms: 0 is the left, 1 the right, which holds the tool
 for(let i=1;i>=0;i--){const a=P.arm[i],x=i?-1:1,up=i?m.aR:m.aL,lo=i?m.eR:m.eL,w=i?m.wR:m.wL;let dir=null,edge=null;
  if(Array.isArray(a)){up.quaternion.setFromEuler(e1.set(-a[0],-x*a[3],x*a[1],'YXZ'));lo.quaternion.setFromAxisAngle(X,-a[2]);w.quaternion.set(0,0,0,1);if(i&&P.tool&&m.tool&&!hangs(m)){dir=place(P.tool.a,A).normalize();arm.copy(cq).multiply(up.quaternion).multiply(lo.quaternion);N.set(0,-1,0).applyQuaternion(arm);v3.copy(dir).negate();
    N.addScaledVector(dir,-N.dot(dir)).normalize().negate();frame(N.clone(),dir,hq);w.quaternion.copy(ease(q1.copy(arm).invert().multiply(hq),1.1))}}
  else{place(a.at,G);S.set(x*.19,SHOULDER,0).sub(v1.set(0,WAIST,0)).applyQuaternion(cq).add(cp);N.copy(G).sub(S).normalize();
   if(a.dir){dir=place(a.dir,A).normalize();N.y-=.12;N.addScaledVector(dir,-N.dot(dir)*.999).normalize();N.negate();frame(N.clone(),dir,hq);v1.set(x*.015,GRIP,-.004).applyQuaternion(hq);wt.copy(G).add(v1)}else{wt.copy(G).addScaledVector(N,-.06)}
   wt.sub(cp).applyQuaternion(ci);S.set(x*.19,SHOULDER-WAIST,0);pole.set(x*(a.wide??.45),-.8,-.55);limb(up,lo,S,wt,UPPER,FORE,pole,-1);
   if(dir){arm.copy(cq).multiply(up.quaternion).multiply(lo.quaternion);w.quaternion.copy(ease(q1.copy(arm).invert().multiply(hq),1.35))}else w.quaternion.setFromAxisAngle(X,-(a.curl??.15))}
  // the tool turns in the fist until its edge leads
  if(i&&m.tool){arm.copy(cq).multiply(up.quaternion).multiply(lo.quaternion).multiply(w.quaternion).invert();if(hangs(m)){q2.setFromEuler(e1.set((P.sway||0),0,0));m.tool.quaternion.copy(arm).multiply(q2)}else if(P.tool){place(P.tool.a,A).normalize();place(P.tool.e,E);E.addScaledVector(A,-E.dot(A)).normalize();v5.crossVectors(E,A);q2.setFromRotationMatrix(m1.makeBasis(E,A,v5));m.tool.quaternion.copy(arm).multiply(q2)}}}
 if(m.off.children.length&&!m.off.children[0].userData.shield){arm.copy(cq).multiply(m.aL.quaternion).multiply(m.eL.quaternion).multiply(m.off.quaternion).invert();m.off.children[0].quaternion.copy(arm)}}
const hangs=m=>m.tool&&(m.tool.userData.name==='bucket'||m.tool.userData.name==='basket'||m.tool.userData.name==='rocks'),long=m=>m.tool&&['hoe','broom','rod'].includes(m.tool.userData.name);

// ---- walking and running. ph is how far through a pair of steps: the left heel lands at 0, the right at a half
function gait(m,o,v){const run=smooth(2.1,3.7,v);if(run>=1)return running(o,v);const P=stance(),slow=Math.min(1,v/o.pace),C=cycle(v),D=mix(.62,STEP(v)/C,run),ph=o.ph,c=(a,k=1)=>Math.cos(TAU*k*(ph-a)),reach=D*C*slow,front=reach*mix(.5,.36,run),back=reach-front;
 for(let i=0;i<2;i++){const u=(((ph+i*.5)%1)+1)%1,x=i?1:-1,side=x*mix(.085,.05,run),lift=mix(.1,.17,run)*Math.max(.35,slow);let y,z,t;
  if(u<D){const s=u/D,h=smooth(mix(.52,.45,run),1,s);z=front-reach*s;y=lift*h;t=mix(-.3,-.12,run)*slow*(1-smooth(0,.2,s))+mix(.75,.95,run)*h*slow}
  else{const s=(u-D)/(1-D),g=s-Math.sin(TAU*s)/TAU*.55;z=-back+reach*g+Math.sin(PI*s)*mix(0,.05,run)*slow;y=lift*(1-smooth(0,.7,s))+Math.sin(PI*Math.pow(s,.78))*mix(.075,.34,run)*Math.max(.5,slow);t=mix(.75,1.15,run)*slow*(1-smooth(.1,.75,s))-mix(.3,.12,run)*slow*smooth(.6,1,s)}
  P.f[i]=[side,y,z,t,mix(.1,.03,run)]}
 P.hip=[-mix(.026,.012,run)*c(D/2),mix(-.034-.017*c(.04,2),-.075-.036*c(D/2+.02,2),run),mix(0,.02,run)];
 P.hr=[mix(.02,.1,run),-mix(.1,.17,run)*c(0)*slow,mix(.035,.05,run)*c(D/2)];P.sp=[mix(.03,.13,run)+mix(.012,.02,run)*c(.1,2),mix(.2,.36,run)*c(0)*slow,-mix(.045,.06,run)*c(D/2)];P.hd=[mix(.02,.06,run),0,0];
 for(let i=0;i<2;i++){const s=(i?1:-1)*c(.035)*slow,k=(s+1)/2;P.arm[i]=[mix(.06,-.12,run)+s*mix(.36,.78,run),mix(.1,.16,run),mix(.24+.26*k,1.35+.42*k,run),mix(.12,.42,run)]}
 P.cape=mix(.1,.3,run)+c(.1,2)*mix(.015,.035,run);return run>0?blend(P,running(o,v),run):P}
const cycle=v=>{const r=smooth(2.1,3.7,v);return mix(.72+.56*v,1.3+.42*v,r)};
// How a leg swings through between leaving the ground (0) and landing (1): [when, thigh forward, knee bent, foot pointed].
// The moments before 0 and after 1 are there so that it leaves and meets the ground already moving. Measured runners, simplified
const SWING={easy:[[-.3,-.02,.5,.1],[0,-.42,.34,.42],[.2,-.24,1.12,.36],[.42,.24,1.72,.16],[.62,.7,1.42,.02],[.78,.8,.92,-.06],[.92,.62,.4,-.08],[1,.46,.3,-.04],[1.3,.16,.62,-.2]],
 flat:[[-.3,-.05,.5,.1],[0,-.52,.3,.5],[.2,-.3,1.3,.4],[.4,.24,2.12,.18],[.6,.94,1.86,.02],[.76,1.1,1.2,-.06],[.91,.8,.45,-.1],[1,.54,.3,-.04],[1.3,.16,.62,-.2]]};
const swing=(K,s,j)=>{let i=1;while(i<K.length-3&&K[i+1][0]<=s)i++;const a=K[i-1],b=K[i],c=K[i+1],d=K[i+2],h=c[0]-b[0],u=(s-b[0])/h,m0=(c[j]-a[j])/(c[0]-a[0])*h,m1=(d[j]-b[j])/(d[0]-b[0])*h,u2=u*u,u3=u2*u;return b[j]*(2*u3-3*u2+1)+m0*(u3-2*u2+u)+c[j]*(3*u2-2*u3)+m1*(u3-u2)};
// a foot rolling up off its ball, t: how far. Gives how far the ankle has risen and come forward
const BALL=.125,roll=t=>[BALL*Math.sin(t)+ANKLE*(Math.cos(t)-1),BALL*(1-Math.cos(t))+ANKLE*Math.sin(t)];
// The run. The body floats between steps and sinks as each foot takes it, the heel folds up behind and the knee drives through
function running(o,v){const P=stance(),f=smooth(4.8,8,v),C=cycle(v),reach=STEP(v),D=reach/C,front=reach*mix(.36,.32,f),back=reach-front,ph=o.ph,c=(a,k=1)=>Math.cos(TAU*k*(ph-a)),mid=D*.46;
 P.hip=[-.014*c(mid),mix(-.052,-.056,f)-mix(.034,.03,f)*c(mid,2),.015];const H=HIP+P.hip[1],jog=smooth(2.2,5,v);
 const fk=s=>{const th=mix(swing(SWING.easy,s,1),swing(SWING.flat,s,1),f)*mix(.72,1,jog),k=mix(swing(SWING.easy,s,2),swing(SWING.flat,s,2),f)*mix(.72,1,jog),e=th-k;return[H-THIGH*Math.cos(th)-SHIN*Math.cos(e)-ANKLE,THIGH*Math.sin(th)+SHIN*Math.sin(e),mix(swing(SWING.easy,s,3),swing(SWING.flat,s,3),f)-e]};
 const off=mix(.86,1.02,f),r1=roll(off),end=[r1[0],-back+r1[1],off],start=[0,front,-.06];
 for(let i=0;i<2;i++){const u=(((ph+i*.5)%1)+1)%1,side=(i?1:-1)*mix(.052,.04,f);let y,z,t;
  if(u<D){const s=u/D;t=-.06*(1-smooth(0,.16,s))+off*Math.pow(smooth(.3,1.12,s),1.15)/Math.pow(smooth(.3,1.12,1),1.15);const r=roll(Math.max(0,t));y=r[0];z=front-reach*s+r[1]}
  else{const s=(u-D)/(1-D),q=fk(s),a=fk(0),b=fk(1),k0=1-smooth(0,.55,s),k1=smooth(.5,1,s);[y,z,t]=q.map((w,n)=>w+(end[n]-a[n])*k0+(start[n]-b[n])*k1);y=Math.max(y,.012*Math.sin(PI*s))}
  P.f[i]=[side,y,z,t,.05]}
 // hips and shoulders wind against each other; the loose hip drops a little; the head stays level
 P.hr=[.07+.05*f+.02*c(mid+.1,2),-.15*c(-.02),.05*c(mid)];P.sp=[.13+.09*f-.025*c(mid,2),mix(.32,.4,f)*c(-.01),-.075*c(mid)];P.hd=[.05-.015*c(mid,2),.03*c(-.01),-.012*c(mid)];
 // the arms hang from the shoulders and swing from there. The elbow trails, opening as the hand passes the hip and closing at the chest
 for(let i=0;i<2;i++){const x=i?1:-1,s=x*c(.02),late=x*c(.085),fore=(late+1)/2,pass=1-late*late;P.arm[i]=[mix(-.36,-.4,f)+s*mix(.62,.9,f)+.05*c(mid,2),.15+.1*(1-fore),mix(1.38,1.42,f)+.5*fore*fore-.3*pass*(1-fore*.5),.12+.42*fore]}
 P.cape=mix(.3,.46,f)+.035*c(.1,2);return P}
const STEP=v=>mix(.8,.9,smooth(3.5,8,v));
function idle(m,o,t){const P=stance(),s=o.seed,w=smooth(-.55,.55,Math.sin(t*.31+s))*2-1,br=Math.sin(t*1.55+s);P.hip=[.03*w,-.014-.006*w*w,.004];P.hr=[0,.04*w,-.04*w];P.sp=[.012*br-.01,-.05*w,.05*w];P.hd=[.02*Math.sin(t*.7+s),.2*Math.sin(t*.29+s*2)*smooth(-.2,.5,Math.sin(t*.17+s)),.02*w];
 P.arm=[[.05+.012*br,.09+.01*br,.27,.12],[.04-.012*br,.1+.01*br,.3,.12]];P.cape=.02+.012*Math.sin(t*1.1+s);return P}
// what the hands carry changes how the arms hang
function carry(m,o,P,v){const run=smooth(2.1,3.7,v),go=smooth(.2,1,v),c=Math.cos(TAU*(o.ph-.03))*go;
 if(m.off.children.length&&m.off.children[0].userData.shield)P.arm[0]=[P.arm[0][0]*.35+.22,.2,mix(1.05,1.4,run),.5];
 else if(m.off.children.length&&m.off.children[0].userData.name==='baby'){P.arm[0]={at:[-.05,1.09+.008*c,.25],wide:.8};if(!m.tool)P.arm[1]={at:[.1,1.03+.008*c,.24],wide:.8};P.hd[0]+=.1}
 if(!m.tool)return;const n=m.tool.userData.name;
 if(hangs(m)){P.arm[1]=[P.arm[1][0]*.35,.17,.2,.05];P.sway=c*.1;P.sp[2]-=.03}
 else if(n==='mug'||n==='tray'||n==='teaglass'||n==='teapot'){P.arm[1]={at:n!=='tray'?[.2,1.02,.3]:[.27,1.1+.01*c,.26],dir:[0,1,0],wide:.7};P.tool={a:[0,1,0],e:n!=='tray'?[-1,0,0]:[0,0,1]}}
 else if(n==='stewpot'){P.arm[1]={at:[.07,1.1+.01*c,.44],wide:.6};P.arm[0]={at:[-.07,1.1+.01*c,.44],wide:.6,curl:.4};P.tool={a:[0,1,0],e:[1,0,0]};P.sp[0]-=.05}
 else if(n==='timber'){P.arm[1]={at:[.27,1.4+.01*c,.24],dir:[0,.35,-.9],wide:.6};P.tool={a:[.02,.06+.02*c,-1],e:[1,0,0]};P.arm[0]={at:[.02,1.42,.3],dir:[.5,.6,-.4],wide:.6}}
 else if(n==='staff'){const u=((o.ph+.5)%1+1)%1,l=go*Math.max(0,Math.sin(TAU*u))*.1,f=.24+go*.14*c;P.arm[1]={at:[.3,1.12+l,f],dir:[.03,1,-.06-go*.12*c],wide:.7};P.tool={a:[.03,1,-.06-go*.12*c],e:[0,0,1]}}
 else if(long(m)){const a=[.04,.74,-.66];P.arm[1]={at:[.19,1.16+Math.abs(c)*.012,.21],dir:a,wide:.7};P.tool={a,e:n==='rod'?[-1,0,0]:[1,0,0]}}
 else{const q=P.arm[1];P.arm[1]=[q[0]*mix(.75,.8,run)+mix(0,.05,run),.15,mix(.42,1.25,run)+go*.1*c,mix(.08,.2,run)];P.tool={a:n==='blade'?[mix(.16,.02,run),mix(-.32,.62,run),mix(.93,.78,run)]:[mix(.1,.05,run),mix(.12,.75,run),mix(.98,.66,run)],e:[0,-1,.1]}}}

// ---- work. A path is a loop of moments: [when, hand, tool points, edge faces, back [pitch, turn, roll], hips [turn, up, forward], left hand, 1 if it strikes something]
function loop(K,c){const n=K.length;c=((c%1)+1)%1;let i=n-1;for(let j=0;j<n;j++)if(K[j][0]<=c)i=j;const at=j=>K[((j%n)+n)%n],tm=j=>at(j)[0]+Math.floor(j/n),t0=tm(i),t1=tm(i+1);let t=c;if(t<t0)t+=1;const d=t1-t0,u=(t-t0)/d;
 const h=(p,a)=>{const p0=at(i)[p][a],p1=at(i+1)[p][a],m0=at(i)[7]?0:(p1-at(i-1)[p][a])/(t1-tm(i-1))*d,m1=at(i+1)[7]?(p1-p0)*1.5:(at(i+2)[p][a]-p0)/(tm(i+2)-t0)*d,u2=u*u,u3=u2*u;return p0*(2*u3-3*u2+1)+m0*(u3-2*u2+u)+p1*(3*u2-2*u3)+m1*(u3-u2)};
 return[1,2,3,4,5,6].map(p=>[h(p,0),h(p,1),h(p,2)])}
const FEET={wide:[[-.17,0,.24,0,.1],[.18,0,-.22,0,.55]],even:[[-.17,0,.1,0,.2],[.18,0,-.08,0,.3]]};
function swung(P,K,c,feet,hold){const[at,a,e,sp,h,l]=loop(K,c);P.arm[1]={at,dir:a,wide:.8};P.tool={a,e};P.sp=sp;P.hr=[sp[0]*.3,h[0],0];P.hip=[0,h[1],h[2]];P.arm[0]={at:l,wide:.6,curl:.3};P.f=feet.map(f=>[...f]);
 // the back heel comes up as the weight goes forward
 const k=smooth(0,.12,h[2]);P.f[1][3]=k*.5;P.f[1][1]=k*.05;P.hd=[clamp(sp[0]*.7,-.1,.4)+.12,clamp((sp[1]+h[0])*.12,-.2,.2),0];if(hold)P.arm[0]=hold;P.cape=.05+Math.abs(sp[1])*.12}
const CHOP=[[.08,[.36,1.24,.1],[.42,.85,.1],[-.25,.1,.95],[.02,-.3,.03],[-.12,-.03,0],[-.2,1.05,.3]],
 [.34,[.41,1.47,-.1],[.5,.6,-.62],[-.2,.7,.68],[-.06,-.62,.08],[-.3,-.02,-.05],[-.14,1.14,.36]],
 [.5,[.45,1.36,.2],[.85,.42,.3],[-.35,-.05,.93],[.08,-.22,0],[-.05,-.05,.03],[-.3,1.06,.2]],
 [.64,[-.02,1.04,.5],[.4,.0,.92],[-.88,-.22,.4],[.24,.52,-.08],[.24,-.09,.1],[-.42,.98,-.12],1],
 [.73,[-.01,1.05,.49],[.41,.02,.91],[-.87,-.22,.4],[.23,.5,-.08],[.23,-.09,.1],[-.42,.98,-.1],1],
 [.88,[.16,1.08,.36],[.4,.36,.84],[-.75,-.2,.5],[.12,.12,0],[.06,-.05,.05],[-.32,1,.1]]];
// straight down: a pick into rock, a hatchet into a log. y and z are where it lands
const down=(y,z,len,edge,top=1.66)=>{const at=[.03,y+.16*len+edge*.97,z-.985*len+edge*.17];return[[.08,[.24,1.2,.3],[.06,.8,.6],[0,-.6,.8],[.04,-.12,.02],[-.05,-.03,0],[-.24,1,.22]],
 [.36,[.32,top,-.02],[.12,.62,-.77],[0,.77,.62],[-.16,-.32,.07],[-.16,.0,-.05],[-.2,1.15,.34]],
 [.52,[.27,top-.02,.3],[.04,.88,.42],[0,-.42,.9],[.08,-.1,.02],[-.02,-.05,.04],[-.28,1.08,.16]],
 [.64,at,[-.03,-.17,.985],[0,-.985,-.17],[.42,.22,-.05],[.12,-.13,.1],[-.36,.95,-.06],1],
 [.72,[at[0],at[1]+.01,at[2]-.01],[-.03,-.15,.985],[0,-.985,-.15],[.41,.21,-.05],[.12,-.13,.1],[-.36,.95,-.04],1],
 [.88,[.13,at[1]+.08,at[2]-.08],[0,.3,.95],[0,-.95,.3],[.2,.06,0],[.03,-.07,.04],[-.3,.98,.1]]]};
const MINE=down(.62,.98,.585,.3),SPLIT=down(.56,1.04,.55,.2,1.58);
const FORGE=[[.12,[.2,1.2,.36],[.05,.6,.8],[0,-.8,.6],[.1,-.05,0],[0,-.03,0],[-.16,1,.5]],[.46,[.31,1.47,.12],[.12,.82,-.5],[0,.5,.86],[.03,-.24,.04],[-.08,-.02,-.01],[-.16,1.01,.5]],[.6,[.22,1.36,.36],[.02,.75,.66],[0,-.66,.75],[.12,-.04,0],[0,-.04,.02],[-.16,1,.5]],[.7,[.05,1.06,.54],[-.1,-.06,1],[0,-1,-.06],[.24,.14,-.03],[.06,-.06,.05],[-.16,.99,.5],1],[.78,[.06,1.1,.53],[-.1,.12,1],[0,-1,.12],[.22,.12,-.02],[.05,-.06,.04],[-.16,.99,.5]]];
// a sword: down from the right shoulder, then back up from the left hip. Blows land at .5 and at 1
const SWORD=[[0,[.34,1.3,.42],[.5,.5,.72],[.8,.2,-.55],[.1,-.36,.06],[-.2,-.07,.09],[-.3,1.12,.24]],
 [.07,[.46,1.42,.12],[.75,.62,-.1],[.4,-.2,-.9],[.02,-.62,.08],[-.3,-.05,.05],[-.24,1.1,.32]],
 [.2,[.3,1.2,.3],[-.05,.72,.7],[-.1,-.7,.7],[.06,-.24,.02],[-.1,-.06,0],[-.26,1.1,.3]],
 [.37,[.4,1.55,-.08],[.35,.6,-.72],[-.2,.75,.62],[-.05,-.6,.08],[-.28,-.03,-.05],[-.14,1.16,.42]],
 [.45,[.36,1.52,.24],[.4,.86,.32],[-.5,-.12,.85],[.08,-.2,.02],[-.06,-.06,.05],[-.3,1.1,.2]],
 [.5,[.08,1.2,.54],[-.02,.12,1],[-.75,-.66,.05],[.24,.32,-.05],[.18,-.1,.13],[-.42,1.02,-.06]],
 [.56,[-.2,.95,.36],[-.8,-.32,.5],[-.45,-.72,-.52],[.28,.62,-.08],[.28,-.1,.12],[-.42,1,-.14]],
 [.7,[.05,1.08,.38],[-.45,.55,.7],[-.2,-.8,.5],[.14,.2,0],[.1,-.07,.03],[-.32,1.05,.16]],
 [.86,[-.2,1.1,.26],[-.85,-.05,-.3],[.3,-.3,.9],[.12,.66,-.04],[.26,-.05,-.03],[-.38,1.05,.1]],
 [.95,[.02,1.14,.5],[-.6,.12,.78],[.78,.1,.6],[.16,.2,0],[.06,-.08,.07],[-.36,1.06,.12]]];

const hold=(P,at,a,e,two)=>{P.arm[1]={at,dir:a,wide:.5};P.tool={a,e};if(two!==undefined){const l=Math.hypot(...a);P.arm[0]={at:at.map((v,i)=>v+a[i]/l*two),dir:a,wide:.5}}};
const ACTS={
 tree(P,t){swung(P,CHOP,t/1.05,FEET.wide)},rock(P,t){swung(P,MINE,t/.95,FEET.wide)},
 trunk(P,t,o){swung(P,SPLIT,o.c??.2,FEET.wide)},
 foe(P,t,o){swung(P,SWORD,(t/1.25+(o.n||0))/2,FEET.wide,o.shield&&[.75,.25,1.35,.55]);P.hd[0]=.05},
 // one cut, t from 0 to 1. On the move or in the air, the legs carry on with what they were doing
 slash(P,t,o){const{f,hip,hr,sp,hd}=P,k=o.loose,l=(p,q)=>p.map((v,i)=>mix(v,q[i],k));swung(P,SWORD,(o.n?.8+.29*t:.33+.27*t),FEET.wide,o.shield&&[.75,.25,1.35,.55]);if(o.two){const a=P.tool.a,q=Math.hypot(...a);P.arm[0]={at:P.arm[1].at.map((v,i)=>v-a[i]/q*.17),dir:a,wide:.5}}if(k>0){P.f=P.f.map((q,i)=>l(q,f[i]));P.hip=l(P.hip,hip);P.hr=l(P.hr,hr);P.sp=l(P.sp,[P.sp[0]*.7+sp[0],P.sp[1],P.sp[2]])}P.hd[0]=.05},
 // facing somebody: knees bent, shield or free hand forward, blade up between you
 ready(P,t,o){const k=o.loose,w=Math.sin(t*2.6+o.seed),up=o.lift=(o.lift||0);P.arm[1]={at:[.24,1.13+.012*w,.32],dir:[-.12,.8,.58],wide:.75};P.tool={a:[-.12,.8,.58],e:[-.25,-.5,.8]};P.arm[0]=o.shield?(o.block?[1.32,.12,1.25,.75]:[.8,.24,1.3,.55]):{at:[-.24,1.12+.015*w,.34],wide:.8};if(k<1){P.f=P.f.map((f,i)=>f.map((v,n)=>mix(FEET.wide[i][n],v,k)));P.hip[1]=mix(-.07-.012*w,P.hip[1],k);P.hr[1]=mix(-.3,P.hr[1],k)}P.sp=[P.sp[0]+.12+(o.block?.1:0),P.sp[1]*k+(o.block?.05:-.02),0];P.hd=[.02,.2*(1-k),0]},
 // knocked back a step
 reel(P,t){const k=Math.sin(PI*clamp(t,0,1)),s=1-clamp(t,0,1);P.sp=[-.34*k,.3*k,.12*k];P.hd=[-.25*k,.2*k,.1*k];P.hip=[0,-.06*k,-.1*k];P.arm=[[.5*k,.55*k,.7,.05],[.35*k,.6*k,.8,.05]];P.f=[[-.14,.05*k,.16,0,.15],[.16,.0,-.26*(.5+.5*k),.35*k,.35]];P.tool=null},
 chop(P,t){const c=t*.62%1;swung(P,SPLIT,c-.08,FEET.wide);return c>.72&&c<.8},
 hammer(P,t){const c=t*1.05%1;swung(P,FORGE,c,FEET.even);P.hd=[.36,.05,0];return c>.68&&c<.76},
 // dig in, draw the soil back, lift, reach
 hoe(P,t){const c=t*.42%1,lift=smooth(.42,.62,c)*(1-smooth(.78,.92,c)),pull=smooth(.95,1,c)+(c<.42?1-smooth(.02,.42,c):0),f=mix(.5,.86,pull)+lift*.12,at=[.2,1.0+lift*.1,.02+pull*.12],to=[-.02,.05+lift*.34,f+.02],a=to.map((v,i)=>v-at[i]);hold(P,at,a,[-1,0,0],.46);P.f=FEET.wide.map(q=>[...q]);P.hip=[0,-.06-.03*pull,-.02+.07*pull];P.hr=[.16,-.18,0];P.sp=[.26+.12*pull-.1*lift,-.12,0];P.hd=[.5,0,0]},
 sweep(P,t){const w=Math.sin(t*2.1),u=Math.cos(t*2.1),at=[.12-w*.05,1.12,.2],to=[w*.34-.05,.02+Math.max(0,u)*.05,.62-Math.abs(w)*.06],a=at.map((v,i)=>v-to[i]);hold(P,at,a,[1,0,0],-.42);P.f=FEET.even.map(q=>[...q]);P.hip=[-.03*w,-.035,0];P.hr=[.07,-.12*w,0];P.sp=[.16,-.2*w,0];P.hd=[.42,-.12*w,0]},
 // reach up, fasten, take the next from the basket
 hang(P,t){const c=t*.19%1,d=smooth(.66,.8,c)*(1-smooth(.88,1,c)),w=Math.sin(t*5)*.012*(1-d);P.arm=[{at:[mix(-.13,-.16,d),mix(1.83,.72,d)+w,mix(.3,.42,d)],wide:.8},{at:[mix(.12,.16,d),mix(1.85,.7,d)-w,mix(.3,.42,d)],wide:.8}];P.hip=[.03*Math.sin(t*.8),-.012-.1*d,-.08*d];P.hr=[.35*d,0,0];P.sp=[mix(-.08,.5,d),.08*Math.sin(t*.8),0];P.hd=[mix(-.45,.6,d),0,0];if(d<.4){for(const f of P.f){f[1]=.03*(1-d*2.5);f[3]=.3*(1-d*2.5)}P.hip[1]+=.03*(1-d*2.5)}},
 sit(P,t,o){const h=o.lift||0,w=Math.sin(t*.8);P.hip=[0,-.42+h,-.02];P.hr=[-.08,0,0];P.sp=[.26+.02*w,.05*Math.sin(t*.3),0];P.hd=[.12+.05*Math.sin(t*.5),.25*Math.sin(t*.23),0];P.f=[[-.15,h,.4,0,.12],[.14,h,.46,0,.2]];if(o.ride){P.sp[0]=.08;P.hd=[0,0,0];const j=(o.jog||0);P.arm=[{at:[-.09,.62+h+j,.38],wide:.35},{at:[.09,.62+h-j,.38],wide:.35}]}else{const r=Math.sin(t*2.2)*.02*smooth(.2,.6,Math.sin(t*.4));P.arm=[{at:[-.1+r,.74,.5],wide:.4,curl:-.35},{at:[.1+r,.75,.49],wide:.4,curl:-.35}]}},
 fish(P,t){const b=Math.sin(t*.9)*.03,a=[-.02,.86+b,.5];hold(P,[.13,1.02,.3],a,[-1,0,0],.19);P.sp=[.05,-.08,0];P.hd=[.2,.1*Math.sin(t*.27),0];P.f=FEET.even.map(q=>[...q])},
 // the hero's line: what the arms do follows the state of the cast
 angle(P,t,o){const f=o.f,p=f.ph,k=f.t;P.f=FEET.wide.map(q=>[...q]);P.hip=[0,-.045,0];P.hd=[.16,0,0];let el=.98,at=[.13,1.04,.32],two=.19,lean=.05,tw=-.1,z=0;
  if(p==='cast'){const bk=smooth(0,.5,k)*(1-smooth(.54,.72,k)),fw=smooth(.56,.74,k)*(1-smooth(.95,1.25,k));el=mix(.98,2.45,bk)-fw*.45;at=[.13+.18*bk,1.04+.36*bk+.1*fw,.32-.22*bk+.16*fw];lean=.05-.12*bk+.16*fw;tw=-.1-.4*bk+.25*fw;z=.09*fw-.04*bk;two=null}
  else if(p==='pull'){const w=Math.sin(k*13);el=1.3+.12*smooth(0,.3,k)+w*.03;at=[.12,1.12,.28+w*.01];lean=-.14+w*.02;z=-.07;P.hip[1]=-.09}
  else if(p==='hold'){el=.8;at=[.2,1,.28];two=null}
  P.hip[2]=z;P.sp=[lean,tw,0];const a=[-.03,Math.sin(el),Math.cos(el)];hold(P,at,a,[-1,0,0]);P.arm[0]=two!==null?{at:at.map((v,i)=>v+a[i]*two+(p==='pull'&&i===1?Math.sin(k*17)*.03:0)),dir:a,wide:.6}:p==='hold'?{at:[-.12,1.26,.4],wide:.6}:{at:[-.3,1.1,.22],wide:.6}},
 fire(P,t){squat(P,.34);const w=Math.sin(t*2.4);P.arm[1]={at:[.1+w*.03,.62,.62],wide:.6};P.arm[0]={at:[-.16,.5,.32],wide:.6};P.hd=[.4,0,0]},
 herb(P,t){squat(P,.4);const w=Math.sin(t*5);P.arm[1]={at:[.06,.2+Math.max(0,w)*.1,.58-Math.max(0,w)*.08],wide:.5};P.arm[0]={at:[-.14,.24,.5],wide:.5};P.hd=[.65,0,0]},
 // stoop and gather for a while, then straighten and ease the back
 pick(P,t){const c=t*.12%1,d=1-smooth(.74,.84,c)*(1-smooth(.92,1,c)),w=Math.sin(t*1.9);squat(P,.24*d);P.hr[0]=.5*d;P.sp=[.55*d-.06*(1-d),.12*w*d,0];P.hip[2]=-.16*d;P.hd=[.8*d,.1*w,0];P.arm=[{at:[-.16,mix(1,.3+.07*w,d),mix(-.06,.5+.04*w,d)],wide:mix(1.6,.5,d)},{at:[.16,mix(1,.3-.07*w,d),mix(-.06,.5-.04*w,d)],wide:mix(1.6,.5,d)}]},
 // talking hands: they rise with a point being made, and settle
 chat(P,t,o){const s=o.seed,g=smooth(-.3,.4,Math.sin(t*.9+s)),h=smooth(0,.6,Math.sin(t*.63+s*1.7)),w=Math.sin(t*2.7+s),y=Math.sin(t*1.9+s);const L=[mix(.05,.42,h)+.07*w*h,.12,mix(.3,1.4,h)+.16*y*h,mix(.12,.1,h)],R=[mix(.05,.46,g)+.08*y*g,.13,mix(.3,1.35,g)+.2*w*g,mix(.12,.05,g)];if(!o.busyL)P.arm[0]=L;if(!o.busyR)P.arm[1]=R;P.hd[0]+=.05*Math.max(0,Math.sin(t*2.3+s))*Math.max(g,h);P.hd[2]=.06*Math.sin(t*.5+s);P.sp[1]+=.06*Math.sin(t*.6+s)},
 stand(P,t,o){P.hd[1]+=.45*Math.sin(t*.35+o.seed)},
 play(P,t,o){const c=(t*1.35+o.seed)%1,air=c>.3&&c<.75?Math.sin((c-.3)/.45*PI):0,dip=c<.3?Math.sin(c/.3*PI):c>.75?Math.sin((c-.75)/.25*PI)*.7:0;P.hip=[0,-.02-.17*dip+.27*air,0];P.f=[[-.12,.25*air,.02-.05*air,.5*air,.1],[.12,.25*air,-.02-.08*air,.6*air,.1]];P.sp=[.2*dip-.08*air,.25*Math.sin(t*1.1+o.seed),0];const u=air;P.arm=[[mix(.1-.5*dip,2.5,u),.25+.2*u,.5,.1],[mix(.1-.5*dip,2.4,u),.25+.2*u,.5,.1]];P.hd=[-.1*air,0,0]}};
function squat(P,d){P.hip=[0,-d,-.1*d];P.hr=[.3*d/.4,0,0];P.sp=[.32*d/.4,0,0];P.f=[[-.15,0,.16,0,.25],[.15,.0+.1*smooth(.2,.35,d),-.14,.8*smooth(.2,.35,d),.2]]}
// making camp. Down on one knee, driving pegs; laying things out by hand; sawing the bow drill; breathing on an ember
Object.assign(ACTS,{
 peg(P,t){const c=(t*1.5)%1,up=c<.45?smooth(0,.4,c):1-smooth(.45,.62,c);squat(P,.42);hold(P,[.22,.34+.62*up,.44-.16*up],[-.1,.25+.75*up,.95-.9*up],[0,-1,.2]);P.arm[0]={at:[-.02,.24,.6],wide:.6};P.sp=[.42-.2*up,-.12*up,0];P.hd=[.4,0,0]},
 kneel(P,t){const a=Math.sin(t*5),b=Math.sin(t*5+2);squat(P,.44);P.arm=[{at:[-.18+.05*b,.16+.12*Math.max(0,b),.56],wide:.6},{at:[.18+.05*a,.16+.12*Math.max(0,a),.58],wide:.6}];P.sp=[.5,.08*a,0];P.hd=[.4,0,0]},
 drill(P,t,o){const b=o.bow||0;squat(P,.46);P.arm=[{at:[-.02,.53,.5],wide:.9},{at:[.36+.17*b,.3,.5],wide:.8}];P.sp=[.5,-.06+.07*b,0];P.hd=[.45,0,0];P.tool=null},
 blow(P,t){const w=Math.sin(t*2.2);squat(P,.5);P.sp=[.86+.03*w,0,0];P.hd=[.1,0,0];P.arm=[{at:[-.13,.14,.6],wide:.9},{at:[.13,.14,.6],wide:.9}];P.tool=null},
 scrap(P,t){ACTS.kneel(P,t)},build(P,t,o){ACTS.hammer(P,(o.c??.3)/1.05)}});
// down beside an animal with a knife: short pulls towards you, the other hand holding
ACTS.skin=(P,t)=>{const w=Math.sin(t*4.2),l=Math.sin(t*.9)*.08;squat(P,.44);P.arm=[{at:[-.17+l,.22,.52],wide:.7},{at:[.12+l+.03*w,.2+.05*Math.max(0,w),.56-.09*w],wide:.6}];P.tool=null;P.sp=[.5+.03*w,.05*w,0];P.hd=[.42,0,0]};
// side on to the mark, bow arm out straight, string drawn back to the cheek. t: how far it is drawn. el: how high it points
ACTS.bow=(P,t,o)=>{const k=smooth(0,.25,t),u=t,e=o.el||0,r=.012*Math.sin((o.shiver||0)*23)*(o.shiver>0?1:0),low=o.crouch?.0:0;P.f=[[-.03,0,.24,0,.55],[.05,0,-.26,0,1.25]];P.hip=[0,-.04-low,-.02];P.hr=[.0,-.75*k,0];P.sp=[.02-e*.5,-.42*k-.12*u,.03];P.hd=[-e*.7,-.06,.05];
 const y=1.4+Math.sin(e)*.5;P.arm=[{at:[-.03+r,mix(1.05,y,k)+r,mix(.36,.74,k)],wide:.9},{at:[mix(.0,.1,u),mix(1.02,y-.0,k)-Math.sin(e)*.3*u,mix(.34,.44-.42*u,k)],wide:1.5}];P.tool=null};
ACTS.fork=ACTS.hoe;

// ---- off the ground. Push away through the toes, draw the knees up, then reach down for the landing
function leap(P,j,m){const k=clamp(j.vy/5,-1,1),up=Math.max(0,k),dn=Math.max(0,-k),tuck=1-k*k,r=j.run,shield=m.off.children.length>0;
 const stand=[[[-.1,.02+.24*tuck,.02+.1*tuck+.07*dn,.75*up-.1*dn,.1],[.1,.02+.2*tuck,-.04+.08*tuck+.05*dn,.8*up-.05*dn,.14]]][0],run=[[-.07,.16+.34*tuck-.14*dn,.34+.1*tuck,-.1-.1*dn+.3*tuck,.04],[.07,.04*up+.36*tuck+.12*dn,-.52*up-.34*tuck-.12*dn,1.05*up+.8*tuck+.4*dn,.04]];
 if(j.far){run[0][2]+=.12*up+.08*tuck;run[0][1]+=.04;run[1][2]-=.14*up+.16*tuck}P.f=stand.map((f,i)=>f.map((v,n)=>mix(v,run[i][n],r)));P.hip=[0,-.01-.02*tuck,.02*r];P.hr=[.06+.08*tuck,-.14*r,0];P.sp=[.02-.1*up+.2*tuck+.08*dn+(j.far?.1:0),.2*r,0];P.hd=[.05+.2*dn,0,0];
 const L=[mix(1.15*up+.75*tuck+.35*dn,-.55*up-.3*tuck+.3*dn,r),.22+.3*tuck+.22*dn,mix(.5,1,r),.05],R=[mix(1*up+.6*tuck+.3*dn,1.05*up+.8*tuck+.4*dn,r)*(m.tool?.7:1),.2+.28*tuck+.2*dn,mix(.55,1.05,r),.05];if(!shield)P.arm[0]=L;else P.arm[0]=[.35+.2*up,.3,1.15,.4];if(Array.isArray(P.arm[1])&&!(hangs(m)))P.arm[1]=R;P.cape=.05+.22*r+.45*dn}
// the knees and back take the weight, less so when the run carries on
function settle(P,l,run){const d=Math.sin(Math.pow(l,.7)*PI)*mix(1,.45,run);P.hip[1]-=.2*d;P.hip[2]-=.05*d;P.hr[0]+=.16*d;P.sp[0]+=.24*d;P.hd[0]+=.1*d;for(const a of P.arm)if(Array.isArray(a)){a[1]+=.18*d;a[2]+=.25*d}P.cape-=.05*d}

// in the saddle: knees round the horse, heels down, hands with the reins. At a gallop the rider leans up out of the seat. g: 0 at rest to 1 flat out
// The knees and hips give as the horse comes up, so the head and shoulders ride almost level while the saddle works underneath
function astride(P,a,o){const g=a.pace||0,t=a.pitch||0,b=a.air?.05:0;o.sy=o.sy===undefined||Math.abs(a.y-o.sy)>1?a.y:mix(o.sy,a.y,1-Math.exp(-a.dt*7));o.st=mix(o.st||0,t,1-Math.exp(-a.dt*9));const give=clamp(a.y-o.sy,-.04,.09)*g,push=clamp((o.st-t)*1.1,-.08,.08)*g;P.hip=[0,.035*g+b-give*.75,-.01*g+push*.5];P.hr=[.05+.36*g+t*.5+give*1.2,0,0];P.f=[[-.355,.135-.02*g,.1-.12*g,-.12,.22,.85],[.355,.135-.02*g,.1-.12*g,-.12,.22,.85]];for(const f of P.f)f[2]-=.7*Math.sin(t);P.cape=.07+.62*g+.05*g*Math.sin(o.t*9)-give*2;
 if(!a.act){P.sp=[.04+.38*g-t*.6+give*1.5,.03*Math.sin(o.t*.6)*(1-g),0];P.hd=[.05*g,.1*Math.sin(o.t*.4)*(1-g),0];P.arm=[{at:[-.07,1.0+.05*g-give,.33+.14*g+push],wide:.35+.35*g},{at:[.07,1.0+.05*g-give,.33+.14*g+push],wide:.35+.35*g}];P.tool=null}}

// seen through your own eyes: what you carry is held up where you can see it, and rides a little with each step
// a cut from right to left, and one back again: [when, hand, blade, edge]. The blow lands at .63
const CUT=[[[0,[.25,1.36,.47],[-.2,.8,.56],[-.35,-.4,.8]],[.3,[.3,1.5,.42],[.35,.86,.35],[-.6,.3,-.7]],[.5,[.24,1.52,.46],[.1,.72,.7],[-.9,-.3,.1]],[.63,[.04,1.42,.52],[-.35,.22,.9],[-.9,-.4,-.2]],[.78,[-.12,1.42,.47],[-.88,-.02,.46],[-.5,-.4,-.8]],[1,[.15,1.38,.47],[-.42,.7,.58],[-.35,-.4,.8]]],
 [[0,[.25,1.36,.47],[-.2,.8,.56],[-.35,-.4,.8]],[.3,[-.12,1.48,.44],[-.75,.62,.2],[.6,.3,-.7]],[.5,[.02,1.5,.48],[-.35,.6,.72],[.9,-.3,.1]],[.63,[.16,1.42,.52],[.2,.25,.94],[.9,-.4,0]],[.8,[.3,1.42,.45],[.84,.05,.5],[.5,-.4,-.8]],[1,[.25,1.37,.47],[.1,.8,.56],[-.35,-.4,.8]]]];
// seen through your own eyes: what you carry is held up where you can see it, and rides a little with each step. own: 2 indoors, where a sword is kept low
function inView(m,P,a,o){if(a.ride===2)return;const n=m.tool&&m.tool.userData.name;
 if((a.act==='slash'||a.act==='foe')&&P.arm[1].at){const t=a.t||0,c=a.act==='slash'?(a.n?.8+.29*t:.33+.27*t):((t/1.25+(a.n||0))/2%1+1)%1,back=c>.7||c<.09,u=back?((c<.09?c+1:c)-.8)/.29:(c-.33)/.27,K=CUT[back?1:0],q=clamp(u,0,1);let i=0;while(i<K.length-2&&K[i+1][0]<q)i++;const k=smooth(K[i][0],K[i+1][0],q),g=j=>K[i][j].map((v,r)=>mix(v,K[i+1][j][r],k));
  const d=g(2);P.arm[1]={at:g(1),dir:d,wide:.75};P.tool={a:d,e:g(3)};P.sp=[.06,P.sp[1]*.25,0];P.hr[1]*=.3;P.hip=[0,-.03,0];if(a.two){const l=Math.hypot(...d);P.arm[0]={at:P.arm[1].at.map((v,r)=>v-d[r]/l*.17),dir:d,wide:.5}}return}
 if(a.act)return;const run=smooth(2.1,6,o.v),go=smooth(.2,1,o.v),c=Math.cos(TAU*o.ph)*go,b=Math.abs(c)*.02;
 if(m.tool&&a.own!==2&&!hangs(m)&&!long(m)&&!['mug','teaglass','teapot','tray','timber','staff'].includes(n)){const d=n==='blade'?[-.2,.8-.12*run,.56+.12*run]:[-.16,.8,.55];P.arm[1]={at:[.25+.02*c,1.36+b-.04*run,.47+.02*c],dir:d,wide:.7};P.tool={a:d,e:n==='blade'?[-.35,-.4,.8]:[-.2,-.5,.85]}}
 if(m.off.children.length&&m.off.children[0].userData.shield)P.arm[0]=[.72+.05*c,.2,1.25,.5]}

// ---- every frame. a: {x, z, y, face, dt, act, t, look, near, turn, …whatever the work needs}
const nodes=m=>m.nodes||=[m.b,m.spine,m.head,m.aL,m.eL,m.wL,m.aR,m.eR,m.wR,m.rL,m.sL,m.fL,m.rR,m.sR,m.fR];
function move(m,a){const o=m.mo||={ph:Math.random(),v:0,t:Math.random()*60,seed:Math.random()*6,x:a.x,z:a.z,key:'',k:1,cape:0,cv:0,w:0,snap:null,pace:1},dt=Math.max(a.dt,1e-4),R=m.root,s=R.scale.x;
 R.position.set(a.x,(a.y??ground(a.x,a.z))+(a.air?a.air.h:0),a.z);let d=a.face-R.rotation.y;d=Math.atan2(Math.sin(d),Math.cos(d));const tr=d*(1-Math.exp(-dt*(a.turn||10)));R.rotation.set(0,R.rotation.y+tr,0);
 // speed is measured from the ground actually covered, so the feet never skate
 const dx=a.x-o.x,dz=a.z-o.z,l=Math.hypot(dx,dz);o.x=a.x;o.z=a.z;let v=a.ride===2||l>1.5||a.act&&!a.free?0:Math.min(9,l/dt/s);const back=v>.2&&dx*Math.sin(R.rotation.y)+dz*Math.cos(R.rotation.y)<-.3*l?-1:1;
 const was=o.v;o.v+=(v-o.v)*(1-Math.exp(-dt*12));if(!v&&o.v<.05)o.v=0;o.w+=(tr/dt-o.w)*(1-Math.exp(-dt*10));o.t+=dt;const tw=a.act&&!a.free?0:Math.min(1.1,Math.max(0,Math.abs(o.w)-.5)*.4);o.pace=Math.max(o.v,tw,.01);o.ph=(o.ph+dt*back*o.pace/cycle(o.pace)+10)%1;m.ph=o.ph*TAU;
 const go=smooth(.12,.9,o.pace);let P=idle(m,o,o.t),hit;if(go>0){P=blend(P,gait(m,o,o.v),go);P.sp[0]+=clamp((o.v-was)/dt*.012,-.14,.14)*back;P.hr[2]-=clamp(o.w*o.v*.012,-.16,.16);P.hd[1]+=clamp(o.w*.09,-.3,.3)}
 a.seed=o.seed;a.busyR=!!m.tool;a.busyL=m.off.children.length>0;a.loose=a.air?1:smooth(.4,2,o.v);carry(m,o,P,o.v);if(a.air)leap(P,a.air,m);else if(a.land>0)settle(P,a.land,smooth(1,4,o.v));if(a.act&&ACTS[a.act])hit=ACTS[a.act](P,a.t??o.t,a);if(a.ride===2)astride(P,a,o);
 if(a.look&&!(a.act&&!['chat','stand','sit'].includes(a.act))&&o.v<.4){const h=Math.atan2(a.look.x-a.x,a.look.z-a.z)-R.rotation.y,y=Math.atan2(Math.sin(h),Math.cos(h));o.gz=(o.gz||0)+((Math.abs(y)<1.5?1:0)-(o.gz||0))*Math.min(1,dt*4);P.hd[1]=mix(P.hd[1],clamp(y,-.95,.95),o.gz);P.sp[1]+=clamp(y,-.95,.95)*.18*o.gz}else o.gz=Math.max(0,(o.gz||0)-dt*3);
 // hunger, tiredness, cold and thirst: see plight.js
 if(a.ail)a.ail(P,m,o,a);
 // the people of the towns, when they are hungry or cold: see hunger.js
 if(m.weak>.05&&(!a.act||a.act==='stand'||a.act==='chat')){P.sp[0]+=.3*m.weak;P.hd[0]+=.34*m.weak;P.hip[1]-=.03*m.weak}
 // stand on the ground as it lies, not on a flat floor
 if(a.near&&!a.air&&a.y===undefined){const c=Math.cos(R.rotation.y),n=Math.sin(R.rotation.y);let low=0;for(const f of P.f){const x=-f[0]*s,z=f[2]*s,g=clamp((ground(a.x+x*c+z*n,a.z-x*n+z*c)-R.position.y)/s,-.22,.22);f[1]+=g;low=Math.min(low,g)}P.hip[1]+=low*.8}
 // keeping low: knees bent, back over, head up
 {const k=o.low=(o.low||0)+((a.crouch?1:0)-(o.low||0))*(1-Math.exp(-dt*7));if(k>.01){P.hip[1]-=.25*k;P.hip[2]-=.05*k;P.hr[0]+=.22*k;P.sp[0]+=(a.act==='bow'?.06:.34)*k;if(a.act==='bow')for(const q of P.arm)if(q.at)q.at[1]-=.24*k;P.hd[0]=mix(P.hd[0],.03,k)}}
 if(a.own)inView(m,P,a,o);
 solve(m,P);
 // a change of mind is eased into, never snapped
 const key=(a.air?'air':a.act||'')+(m.tool?m.tool.uuid:'')+(m.off.children.length);if(key!==o.key){if(o.key&&o.last){o.snap=o.last.map(q=>[q[0].clone(),q[1].clone()]);o.k=0}o.key=key}const N=nodes(m);
 if(o.k<1&&o.snap){o.k=Math.min(1,o.k+dt/(a.air||a.land>0?.11:a.act==='foe'?.16:a.act==='slash'||a.act==='reel'?.1:a.act==='ready'?.16:.26));const k=1-smooth(0,1,o.k);N.forEach((b,i)=>{b.quaternion.slerp(o.snap[i][1],k);if(!i)b.position.lerp(o.snap[i][0],k)})}
 if(o.last)N.forEach((b,i)=>{o.last[i][0].copy(b.position);o.last[i][1].copy(b.quaternion)});else o.last=N.map(b=>[b.position.clone(),b.quaternion.clone()]);
 // the cloak lags behind on a spring, and always hangs from the shoulders towards the ground
 const lean=P.hr[0]+P.sp[0];for(let r=dt;r>1e-5;r-=.02){const h=Math.min(.02,r);o.cv+=((P.cape-o.cape)*70-o.cv*9)*h;o.cape+=o.cv*h}const side=-P.sp[2]-P.hr[2]*.6-clamp(o.w*.05,-.2,.2);m.cape.rotation.set(Math.max(-.1-.1*smooth(.5,0,lean),o.cape-lean*(o.v>2?.35:.8)),0,side);
 // below the waist the cloth is looser: each part follows the one above a little later, the wind lifts it, and a ripple runs down to the hem.
 // over a horse it lies along the back until the wind takes it
 if(m.hem){const wind=a.ride===2?a.pace||0:smooth(1.5,8,o.v)*.62,top=lean+m.cape.rotation.x,g=o.hem||=[top,0,top,0,0,0],lie=a.ride===2?1:0,hz=5+7*wind;
  // it lies over a bent back, and gathers on the ground when somebody sits or kneels
  const down=a.ride||a.air?0:1,y1=WAIST+P.hip[1]+.44*Math.cos(lean)-.5*Math.cos(top)-.12*Math.sin(top),m2=Math.max(P.hr[0]*1.1+Math.max(0,lean-.3)*.35,down*Math.acos(clamp((y1-.06)/.41,.05,1))),m3=down*Math.acos(clamp((y1-.41*Math.cos(Math.max(m2,g[0]))-.04)/.4,.05,1));for(let r=dt;r>1e-5;r-=.02){const h=Math.min(.02,r);for(let i=0;i<2;i++){const j=i*2,up=i?g[0]:top,w=TAU*o.t*hz/6.3,to=Math.max(up*mix(.55,1,Math.min(1,wind*3))+wind*(.2+.1*i)+wind*(.1+.09*i)*Math.sin(w-1.3*(i+1)),lie*(i?1.18:1.06)*(1+wind*.12),i?m3:m2);g[j+1]+=((to-g[j])*(i?60:85)-g[j+1]*(i?8:10))*h;g[j]+=g[j+1]*h}g[4]+=((side*1.6+wind*.1*Math.sin(o.t*3.1))-g[4])*(1-Math.exp(-h*7));g[5]+=(g[4]*1.2-g[5])*(1-Math.exp(-h*5))}
  m.hem[0].rotation.set(clamp(g[0]-top,-.7,1.35),wind*.1*Math.sin(o.t*4.3),(g[4]-side)*.6);m.hem[1].rotation.set(clamp(g[2]-g[0],-.7,.8),wind*.16*Math.sin(o.t*4.3-1.2),(g[5]-g[4])*.6+wind*.07*Math.sin(o.t*5.7))}
 return hit}
// standing square for a portrait
function still(m){const P=stance();P.arm=[[.04,.08,.2,.1],[.04,.08,.2,.1]];solve(m,P);m.cape.rotation.set(0,0,0);if(m.hem)for(const q of m.hem)q.rotation.set(0,0,0);if(m.mo)m.mo.key=''}
return{move,still,solve,stance,ACTS,set ground(f){ground=f}}})();
