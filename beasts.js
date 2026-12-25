// Four-legged animals, each one skin over a skeleton, made with the same tools as the people: wolves and dogs, horses, sheep, deer, wild boar.
// Every one gives back its bones: {root, b, neck[2], head, loin, tail, tip, legs[4][4], shape}. Legs are front left, front right, back left, back right.
// How they move is in strides.js.
const Beasts=(()=>{
const T=THREE,PI=Math.PI,{Clay,Hide,M,ell,orb,limb,smooth,clamp}=Sculpt,{Kit,cyl,ball,cone,bend,lathe,box,R}=Models,{bone,once,weigh,lock,tone}=Bodies;
const col=new T.Color(),mix=new T.Color(),V=(x,y,z)=>new T.Vector3(x,y,z);
const HEAD=3;
// s: where the joints are, as [y, z]. neck: [base, poll]. fore: shoulder, elbow, knee, fetlock, toe. hind: hip, stifle, hock, fetlock, toe.
// loin: where the back bends. x: how far out the legs are. belly: legs below this height move on their own
const TRUNK=0,LOIN=4,TAIL=5,LEG=7;
function rig(s){const root=new T.Group(),b=bone(root,0,0,0),[n0,n1]=s.neck,mid=[(n0[0]+n1[0])/2,(n0[1]+n1[1])/2],nA=bone(b,0,n0[0],n0[1]),nB=bone(nA,0,mid[0]-n0[0],mid[1]-n0[1]),head=bone(nB,0,n1[0]-mid[0],n1[1]-mid[1]),loin=bone(b,0,s.loin[0],s.loin[1]),tail=bone(loin,0,s.tail[0]-s.loin[0],s.tail[1]-s.loin[1]),tip=bone(tail,0,s.tip[0]-s.tail[0],s.tip[1]-s.tail[1]),legs=[],all=[b,nA,nB,head,loin,tail,tip];
 for(let i=0;i<4;i++){const J=i<2?s.fore:s.hind,o=i<2?[0,0]:s.loin,l=[];let par=i<2?b:loin,at=o,x=(i%2?1:-1)*s.x;for(let j=0;j<4;j++){const q=bone(par,j?0:x,J[j][0]-at[0],J[j][1]-at[1]);l.push(q);all.push(q);par=q;at=J[j]}legs.push(l)}
 root.updateMatrixWorld(true);return{root,b,neck:[nA,nB],head,loin,tail,tip,legs,shape:s,hide:new Hide(all)}}
// which bones pull on a point of the coat
const pull=s=>{const[n0,n1]=s.neck,dy=n1[0]-n0[0],dz=n1[1]-n0[1],dd=dy*dy+dz*dz,mid=(s.fore[0][1]+s.hind[0][1])/2,line=(J,y)=>{for(let j=0;j<4;j++)if(y>J[j+1][0]||j===3){const k=clamp((J[j][0]-y)/(J[j][0]-J[j+1][0]||1),0,1);return J[j][1]+(J[j+1][1]-J[j][1])*k}};
 return(x,y,z)=>{const o=[];let rest=1;const u=((y-n0[0])*dy+(z-n0[1])*dz)/dd,h=z>mid+.1?smooth(s.nape?s.nape[0]:-.18,s.nape?s.nape[1]:.28,u)*(s.brow?smooth(s.brow[0],s.brow[1],z):1):0;
 if(h>0){const b=smooth(.3,.68,u),c=smooth(.72,.94,u);o.push([1,h*(1-b)],[2,h*b*(1-c)],[HEAD,h*b*c]);rest-=h}
 if(z<s.tail[1]+.02&&y>s.hind[2][0]){const t=smooth(0,.09,Math.hypot((z-s.tail[1])*(z<s.tail[1]?1:0),(y-s.tail[0])*.35))*smooth(.09,.05,Math.abs(x))*smooth(s.tail[1]+.02,s.tail[1]-.05,z)*rest;if(t>0){const k=smooth(-.5,1.3,((y-s.tail[0])*(s.tip[0]-s.tail[0])+(z-s.tail[1])*(s.tip[1]-s.tail[1]))/((s.tip[0]-s.tail[0])**2+(s.tip[1]-s.tail[1])**2));o.push([TAIL,t*(1-k)],[TAIL+1,t*k]);rest-=t}}
 const f=z>mid,J=f?s.fore:s.hind,q=s.soft,up=smooth(J[0][0]+q*.7,J[1][0],y)*smooth(s.r*1.7,s.r*.6,Math.abs(z-line(J,Math.min(y,J[0][0]))))*smooth(s.x*.15,s.x*.75,Math.abs(x)),own=smooth(s.belly+q*.25,s.belly-q*.35,y),l=Math.max(up,own)*rest;
 if(l>0){const r=smooth(-.03,.03,x),k=[1,2,3].map(j=>smooth(J[j][0]+q*(j>2?.22:.42),J[j][0]-q*(j>2?.22:.42),y)),w=[1-k[0],k[0]*(1-k[1]),k[0]*k[1]*(1-k[2]),k[0]*k[1]*k[2]],n=f?0:2;for(const e of[0,1]){const a=l*(e?r:1-r);if(a>.004)w.forEach((v,j)=>o.push([LEG+(n+e)*4+j,a*v]))}rest-=l}
 const p=smooth(s.loin[1]+s.r,s.loin[1]-s.r*1.4,z);o.push([TRUNK,rest*(1-p)],[LOIN,rest*p]);return o}};
const hold=(m,hide,scale)=>{const mesh=hide.mesh(m.root);m.root.scale.setScalar(scale);delete m.hide;return Object.assign(m,{mesh,beast:1,ph:R()*6})};

// ---- wolves and dogs
const W={neck:[[.94,.4],[1.12,.66]],loin:[.88,-.16],tail:[.9,-.54],tip:[.68,-.73],x:.115,r:.17,soft:.13,belly:.62,gait:'dog',fore:[[.84,.4],[.62,.3],[.22,.335],[.07,.35],[.015,.41]],hind:[[.84,-.4],[.53,-.31],[.29,-.5],[.07,-.462],[.015,-.4]]};
const wolfSkin=pet=>once('wolf'+pet,()=>{const c=new Clay();
 c.add(limb([0,.86,.26],[0,.88,-.36],.165,.128,1),0).add(ell(0,.8,.27,.142,.2,.2),.08).add(ell(0,.885,-.4,.125,.135,.17),.08).both(e=>ell(e*.085,.86,.3,.07,.17,.12),.07).both(e=>ell(e*.088,.77,-.41,.066,.17,.125),.06);
 c.add(limb([0,.93,.38],[0,1.08,.62],pet?.118:.155,pet?.09:.112),.09).add(ell(0,1.125,.68,.092,.084,.112),.05).add(limb([0,1.1,.76],[0,1.068,.93],.056,.034),.045).add(limb([0,1.066,.75],[0,1.04,.89],.042,.024),.02).both(e=>ell(e*.045,1.15,.75,.024,.016,.028),.02).both(e=>ell(e*.055,1.085,.7,.04,.045,.05),.03);
 c.cutBoth(e=>ell(e*.05,1.128,.782,.017,.013,.018),.012).cut(limb([-.03,1.05,.95],[.03,1.05,.95],.003,.003),.004).cutBoth(e=>limb([e*.012,1.05,.95],[e*.044,1.058,.83],.0035,.0025),.006);
 if(pet)c.both(e=>{const a=limb([e*.07,1.19,.66],[e*.125,1.13,.665],.03,.034,.45),b=limb([e*.125,1.13,.665],[e*.128,1.045,.69],.034,.02,.45);return(x,y,z)=>Math.min(a(x,y,z),b(x,y,z))},.018);
 else c.both(e=>limb([e*.052,1.18,.645],[e*.074,1.325,.63],.038,.007,.55),.02).cutBoth(e=>limb([e*.057,1.2,.675],[e*.074,1.29,.655],.018,.004,.6),.008);
 for(const e of[-1,1]){const x=e*W.x;c.add(limb([x,.76,.33],[x,.45,.335],.062,.04),.05).add(limb([x,.45,.335],[x,.09,.34],.038,.029),.02).add(ell(x,.045,.37,.043,.04,.068),.025).add(limb([x*.95,.74,-.38],[x,.47,-.36],.082,.047),.05).add(limb([x,.47,-.36],[x,.29,-.5],.044,.029),.03).add(limb([x,.29,-.5],[x,.08,-.465],.029,.027),.02).add(ell(x,.045,-.435,.041,.038,.062),.025);for(const z of[.425,-.383])for(const q of[-.013,.013])c.cut(limb([x+q,.05,z],[x+q,.02,z+.02],.003,.003),.006)}
 pet?c.add(limb([0,.92,-.52],[0,1.02,-.72],.045,.036),.04).add(limb([0,1.02,-.72],[0,1.16,-.78],.036,.012),.03):c.add(limb([0,.9,-.52],[0,.68,-.72],.048,.074),.05).add(limb([0,.68,-.72],[0,.46,-.8],.072,.014),.04);
 const a=pet?.55:1;c.press((x,y,z)=>{const ruff=Math.exp(-(((z-.42)/.2)**2))*smooth(.7,.9,y),body=smooth(.5,.75,y)*smooth(.8,.66,z)+.3,q=Math.sin(z*47+Math.sin(y*31+x*20)*1.6)*Math.sin(y*39+x*33+Math.sin(z*23)*1.3);return a*(.006*q*body+.013*Math.max(0,Math.sin(z*36+y*24+Math.sin(x*40)*1.2))*ruff)}).keep((x,y)=>.006-y,.004);
 return weigh(c.skin([-.24,0,-.92],[.24,1.36,.98],.0165,.06),pull(W))});
function wolf(s=1,c=0x4b4e50,pet=0){const m=rig(W),h=m.hide,dark=tone(c,.5),light=tone(c,1.45).lerp(new T.Color(0xd8ccb8),pet?.35:.28);
 h.add(wolfSkin(!!pet),(x,y,z)=>M.fur,(x,y,z)=>{col.set(c).multiplyScalar(.98+.1*Math.sin(x*60+z*45));const back=smooth(.88,1.02,y)*(1-smooth(.5,.62,z)),belly=Math.max(smooth(.86,.7,y)*.8,z>.6?smooth(1.1,1.06,y)*.9:0,z>.84?.6:0);col.lerp(mix.copy(dark),.75*back+(z>.6&&y>1.2?.4:0)+(!pet&&z<-.75?.6:0));col.lerp(mix.copy(light),clamp(belly,0,1)*(y<.4?.55:1));if(z>.915&&y>1.055)col.set(0x0d0c0d);if(y<.03)col.multiplyScalar(.5);return col});
 const k=new Kit(true),g=new Kit(true);for(const e of[-1,1]){k.add(new T.SphereGeometry(.0145,14,16).rotateX(PI/2),(x,y,z)=>{const r=Math.hypot(x,y);return tone(z>0&&r<(pet?.0065:.0035)?0x050506:pet?0x5a3418:0xe0a030,1)},e*.0495,1.1275,.7745,0,e*.42);k.add(ball(.0016,5,4),0xffffff,e*.056,1.135,.789)}h.add(k.geo(),M.eye,null,HEAD);
 g.add(ball(1,14,10),0x100e10,0,1.08,.958,0,0,0,.021,.016,.017);h.add(g.geo(),M.leather,null,HEAD);
 if(pet){const q=new Kit(true);q.add(bend(new T.TorusGeometry(.118,.016,10,34),v=>{v.z*=1.4}),pet,0,.995,.485,-1.02);h.add(q.geo(),M.leather,null,(x,y,z)=>[[1,.6],[0,.4]]);h.add(new Kit(true).add(ball(.02,10,8),0xd8b050,0,.875,.575).geo(),M.metal,null,(x,y,z)=>[[1,.6],[0,.4]])}
 return hold(m,h,s)}

// ---- horses
const H={neck:[[1.42,.5],[1.97,1.04]],loin:[1.42,-.2],tail:[1.5,-.86],tip:[1.15,-1.0],x:.165,r:.26,soft:.2,belly:.94,gait:'horse',fore:[[1.3,.62],[1.06,.42],[.62,.466],[.17,.463],[.02,.52]],hind:[[1.3,-.6],[.93,-.5],[.64,-.745],[.17,-.7],[.02,-.65]]};
const horseSkin=()=>once('horse',()=>{const c=new Clay();
 c.add(limb([0,1.28,.4],[0,1.3,-.48],.285,.29),0).add(ell(0,1.22,.5,.215,.29,.22),.1).add(ell(0,1.36,-.58,.255,.25,.27),.1).both(e=>ell(e*.15,1.24,.44,.1,.26,.17),.08).both(e=>ell(e*.14,1.2,-.62,.115,.27,.2),.08).add(ell(0,1.5,.3,.07,.1,.2),.1);
 c.add(limb([0,1.42,.52],[0,1.72,.86],.2,.145),.14).add(limb([0,1.72,.86],[0,1.98,1.02],.14,.105),.09).add(limb([0,2.01,1.06],[0,1.76,1.36],.098,.06),.06).both(e=>ell(e*.045,1.915,1.09,.05,.1,.085),.04).add(ell(0,1.725,1.4,.062,.064,.07),.05).add(limb([0,1.98,1.13],[0,1.8,1.36],.05,.045),.03).add(ell(0,1.665,1.375,.036,.028,.04),.025).both(e=>ell(e*.066,2.0,1.135,.022,.02,.03),.02);
 c.cutBoth(e=>ell(e*.034,1.735,1.462,.014,.02,.016),.012).cutBoth(e=>limb([e*.012,1.685,1.45],[e*.055,1.7,1.36],.004,.003),.007).cutBoth(e=>ell(e*.088,1.985,1.145,.014,.016,.022),.01);
 c.both(e=>limb([e*.052,2.07,.99],[e*.072,2.21,1.0],.032,.006,.6),.02).cutBoth(e=>limb([e*.058,2.09,1.02],[e*.072,2.18,1.02],.015,.003,.6),.006);
 for(const e of[-1,1]){const x=e*H.x;c.add(limb([x,1.16,.45],[x,.66,.46],.108,.062),.08).add(ell(x,.62,.468,.058,.068,.06),.03).add(limb([x,.6,.46],[x,.2,.455],.044,.038),.025).add(ell(x,.17,.465,.05,.045,.052),.025).add(limb([x,.15,.475],[x,.085,.5],.046,.055),.02);
  c.add(limb([x,1.2,-.6],[x,.86,-.6],.15,.095),.09).add(limb([x,.86,-.6],[x,.64,-.74],.088,.056),.05).add(ell(x,.62,-.745,.05,.075,.064),.03).add(limb([x,.6,-.74],[x,.2,-.71],.046,.04),.025).add(ell(x,.17,-.7,.05,.045,.052),.025).add(limb([x,.15,-.69],[x,.085,-.665],.046,.055),.02);
  for(const z of[.505,-.66])c.add((X,Y,Z)=>Math.max(Math.hypot(X-x,(Z-z-(.1-Y)*.35)*.88)-.078+(Y)*.17,Y-.105,-Y),.006)}
 c.press((x,y,z)=>.004*Math.sin(z*17+y*9)*Math.sin(y*13+x*5)*smooth(.8,1.1,y)+(y<.36?.007*Math.max(0,Math.sin(Math.atan2(Math.abs(x)-H.x,z-(z>0?.46:-.7))*9+y*40))*smooth(.11,.16,y)*smooth(.36,.28,y):0));
 return weigh(c.skin([-.36,0,-.98],[.36,2.26,1.54],.0265,.09),pull(H))});
const horseHair=c=>once('mane'+c,()=>{const k={p:[],n:[],c:[]};let q=9;const r=()=>{q=q*16807%2147483647;return q/2147483647};
 for(let i=0;i<70;i++){const t=i/69,y=1.5+t*.6,z=.42+t*.56+Math.sin(t*3)*.02,e=i%5?1:-1,p=[],L=.24+r()*.12;for(let j=0;j<6;j++){const u=j/5;p.push({p:V(e*(.015+Math.sin(Math.min(1,u*1.4)*1.6)*(.12-.03*t)+r()*.006),y+.03*Math.sin(u*3)-u*u*L,z-u*.05+Math.sin(u*6+i)*.012),n:V(e,.6*(1-u)+.1,0).normalize()})}lock(k,p,.021+r()*.008,.009,tone(c,.75+r()*.5))}
 for(let i=0;i<14;i++){const e=(i/13-.5)*2,p=[];for(let j=0;j<5;j++){const u=j/4;p.push({p:V(e*.045*(1+u*.5),2.095-u*.17-u*u*.02,1.02+Math.sin(u*2)*.115),n:V(e*.3,.4,1).normalize()})}lock(k,p,.015,.008,tone(c,.8+r()*.4))}
 return geo(k)}),tailHair=c=>once('tail'+c,()=>{const k={p:[],n:[],c:[]};let q=5;const r=()=>{q=q*16807%2147483647;return q/2147483647};for(let i=0;i<54;i++){const a=i*2.4,R0=Math.sqrt((i+.5)/54),p=[],L=.72+r()*.25;for(let j=0;j<8;j++){const u=j/7,w=.02+.07*Math.sin(u*2.4);p.push({p:V(Math.cos(a)*R0*w+Math.sin(u*5+i)*.008,1.52+.03*Math.sin(u*9)*(1-u)-u*L,-.84-.17*Math.sin(Math.min(1,u*2.2)*1.57)+Math.sin(a)*R0*w+u*.03),n:V(Math.cos(a),.2,Math.sin(a)-.2).normalize()})}lock(k,p,.022,.012,tone(c,.7+r()*.55))}return geo(k)});
function geo(k){const g=new T.BufferGeometry();for(const[n,a]of[['position',k.p],['normal',k.n],['color',k.c]])g.setAttribute(n,new T.Float32BufferAttribute(a,3));return g}
function horse(o={}){const m=rig(H),h=m.hide,c=o.c||0x7a4a2c,mane=o.mane||0x231a16,w=pull(H);
 h.add(horseSkin(),(x,y,z)=>y<.11?M.leather:M.skin,(x,y,z)=>{col.set(c).multiplyScalar(.86+.2*smooth(.9,1.5,y)+.05*Math.sin(z*14+y*11));if(y<.11)return col.set(0x3a3230).multiplyScalar(.7+y*5);const sock=smooth(.75,.45,y);col.lerp(mix.set(o.sock||0x1c1512),sock*.85);if(z>1.3)col.lerp(mix.set(0x2a1d1a),smooth(1.3,1.42,z)*.75);if(o.blaze!==0&&z>1.08&&Math.abs(x)<.03&&y>1.76&&z+y>3.08)col.lerp(mix.set(0xc4b6a2),.75*smooth(.03,.018,Math.abs(x)));return col});
 h.add(horseHair(mane),M.hair,null,w).add(tailHair(mane),M.hair,null,TAIL);
 const e=new Kit(true);for(const q of[-1,1]){e.add(new T.SphereGeometry(.0225,16,14),0x140b08,q*.077,1.985,1.143);e.add(ball(.004,6,5),0xffffff,q*.097,1.994,1.152)}h.add(e.geo(),M.eye,null,HEAD);
 if(o.harness!==0){const L=new Kit(true),B=new Kit(true),lea=0x4a2e1e,loop=(y,z,rx,ry,t,tilt,th=.013)=>L.add(bend(new T.TorusGeometry(1,t,8,48),v=>{const a=Math.hypot(v.x,v.y),d=a-1,n=1/a;v.x=v.x*n*(rx+d*1);v.y=v.y*n*(ry+d*1)}),lea,0,y,z,tilt);
  // the stuffed collar, the girth, the breeching and the bridle
  L.add(bend(new T.TorusGeometry(1,.05,12,48),v=>{const a=Math.hypot(v.x,v.y),d=a-1;v.x=v.x/a*(.225+d);v.y=v.y/a*(.34+d)}),0x5a3520,0,1.375,.6,-.5);loop(1.29,.12,.305,.31,.016,0);loop(1.3,-.33,.305,.31,.014,0);
  L.add(bend(new T.TorusGeometry(1,.015,7,30),v=>{const a=Math.hypot(v.x,v.y),d=a-1;v.x=v.x/a*(.078+d);v.y=v.y/a*(.088+d)}),lea,0,1.79,1.315,.75);L.add(bend(new T.TorusGeometry(1,.013,7,30),v=>{const a=Math.hypot(v.x,v.y),d=a-1;v.x=v.x/a*(.106+d);v.y=v.y/a*(.128+d)}),lea,0,1.985,1.055,.75);
  for(const q of[-1,1]){L.add(cyl(.009,.009,.3,8),lea,q*.092,1.89,1.19,-.86);L.add(bend(cyl(.014,.014,1.25,8,10),v=>{v.x+=q*.0;v.z+=Math.sin(v.y*2)*.02}),lea,q*.305,1.26,-.1,PI/2);B.add(ball(.022,12,8),0xc9a45c,q*.081,1.79,1.3);B.add(ball(.026,12,8),0xc9a45c,q*.305,1.29,.12);B.add(cyl(.013,.013,.42,8),0xa98a4a,q*.2,1.44,.62,-.5,0,q*.18)}
  B.add(ball(.03,12,10),0xc9a45c,0,1.03,.78);h.add(L.geo(),M.leather,null,(x,y,z)=>z>1?[[HEAD,1]]:w(x,Math.max(y,1.2),Math.min(z,.5)));h.add(B.geo(),M.metal,null,(x,y,z)=>z>1?[[HEAD,1]]:[[0,1]])}
 // a riding saddle on a woollen blanket, stirrups, and a bridle with the reins laid back to the rider's hands
 if(o.saddle){const L=new Kit(true),B=new Kit(true),F=new Kit(true),lea=0x5a3520,ring=(rx,ry,t,y,z,tilt,k=L,c=lea)=>k.add(bend(new T.TorusGeometry(1,t,8,44),v=>{const a=Math.hypot(v.x,v.y),d=a-1;v.x=v.x/a*(rx+d);v.y=v.y/a*(ry+d)}),c,0,y,z,tilt);
  const sheet=new T.PlaneGeometry(1,1,34,14),wool=new T.Color(o.saddle),trim=new T.Color(0xc9a860);F.add(bend(sheet,v=>{const a=v.x*2*1.52,z=v.y*.66,p=.012*Math.sin(v.x*30+v.y*4)*Math.abs(v.x);v.set(Math.sin(a)*(.312+p),1.285+Math.cos(a)*.325-Math.max(0,Math.abs(a)-1.35)*.55,-.1-z)}),(x,y,z)=>{const e=Math.min(Math.abs(z+.43),Math.abs(z-.23)),l=y<1.21?1:0;return(e<.045||l)?trim:Math.floor((z+2)*14)&1?wool:new T.Color(wool).multiplyScalar(.82)});
  ring(.31,.315,.016,1.285,.06,0);
  // the seat: low in the middle, with a pommel in front and a cantle behind, and a flap down each side
  L.add(bend(new T.SphereGeometry(1,28,18),v=>{const z=v.z,x=v.x,y=v.y;v.z=z*.27;v.x=x*(.15+.05*Math.max(0,-z));v.y=y*.04+(z>0?.035:.06)*z*z-.075*x*x}),0x3c2114,0,1.632,-.08);L.add(cyl(.02,.026,.09,10),0x4a2a1a,0,1.68,.16,.35).add(ball(.03,12,9),0x3c2114,0,1.73,.175);
  for(const q of[-1,1]){L.add(bend(new T.SphereGeometry(1,20,14),v=>{const y=v.y;v.x=v.x*.014-q*.05*Math.max(0,y)**2*1.6;v.y=y*.24;v.z=v.z*(.17+.03*y)}),0x3a2014,q*.33,1.37,-.03,0,0,0);L.add(box(.012,.34,.032),lea,q*.345,1.17,.06,0,0,q*.04);B.add(bend(new T.TorusGeometry(.062,.009,8,26),v=>{if(v.y<-.03)v.y=-.045}),0xb8b4aa,q*.355,1.0,.07,0,PI/2);B.add(box(.05,.014,.09),0x9a968c,q*.355,.955,.07);
   L.add(cyl(.009,.009,.3,8),lea,q*.092,1.89,1.19,-.86);B.add(ball(.02,12,8),0xc9a45c,q*.081,1.79,1.3)}
  const strap=(z,y,rx,ry,t)=>L.add(bend(new T.TorusGeometry(1,t,7,30),v=>{const a=Math.hypot(v.x,v.y),d=a-1;v.x=v.x/a*(rx+d);v.y=v.y/a*(ry+d)}),lea,0,y,z,.75);strap(1.315,1.79,.078,.088,.013);strap(1.055,1.985,.106,.128,.012);
  // the reins sag from the bit to just in front of the saddle
  for(const q of[-1,1]){const c=new T.CatmullRomCurve3([V(q*.085,1.78,1.29),V(q*.17,1.68,.98),V(q*.2,1.62,.66),V(q*.13,1.72,.4),V(q*.05,1.86,.27)]);L.add(new T.TubeGeometry(c,26,.0085,5),0x4a2a1a)}
  const rein=(x,y,z)=>{if(z>.9&&y>1.84)return[[HEAD,1]];const u=clamp((z-.3)/.95,0,1);return[[HEAD,u],[0,1-u]].filter(a=>a[1]>.001)};h.add(L.geo(),M.leather,null,(x,y,z)=>z>.24&&y>1.5?rein(x,y,z):[[0,1]]);h.add(B.geo(),M.metal,null,(x,y,z)=>z>1?[[HEAD,1]]:[[0,1]]);h.add(F.geo(),M.cloth||M.fur,null,()=>[[0,1]])}
 return Object.assign(hold(m,h,o.s||1),{horse:1})}

// ---- sheep
const S={neck:[[.69,.31],[.765,.42]],loin:[.62,-.06],tail:[.66,-.42],tip:[.58,-.47],x:.1,r:.12,soft:.08,belly:.335,nape:[.45,1.05],gait:'sheep',fore:[[.56,.29],[.41,.205],[.23,.222],[.065,.222],[.01,.245]],hind:[[.56,-.24],[.4,-.17],[.25,-.265],[.065,-.225],[.01,-.2]],front:.22,back:-.22,hip:.42};
const sheepSkin=()=>once('sheep',()=>{const c=new Clay();c.add(ell(0,.6,-.02,.23,.23,.4),0).add(ell(0,.72,.27,.15,.15,.15),.08).add(ell(0,.62,-.43,.05,.1,.05),.05);
 c.press((x,y,z)=>{const q=Math.sin(x*37+Math.sin(z*21)*1.4)*Math.sin(y*35+Math.sin(x*23)*1.4)*Math.sin(z*33+Math.sin(y*19)*1.5);return .026*Math.abs(q)+.006*Math.sin(x*90)*Math.sin(y*85+z*88)});
 c.add(limb([0,.75,.34],[0,.655,.56],.075,.042),.02).add(ell(0,.65,.57,.04,.037,.042),.02).both(e=>limb([e*.06,.785,.38],[e*.155,.75,.365],.026,.013,.6),.015).cutBoth(e=>ell(e*.058,.74,.455,.012,.012,.014),.008).cut(limb([-.02,.637,.615],[.02,.637,.615],.004,.004),.005);
 for(const e of[-1,1]){const x=e*S.x;c.add(limb([x,.46,-.22],[x,.38,-.185],.062,.045),.03).add(limb([x,.38,-.185],[x,.25,-.262],.044,.026),.02).add(limb([x,.25,-.262],[x,.04,-.223],.024,.021),.012).add(limb([x,.028,-.215],[x,.02,-.2],.029,.031),.01)}for(const e of[-1,1])for(const z of[S.front]){const x=e*S.x;c.add(limb([x,.44,z],[x,.23,z],.052,.027),.03).add(limb([x,.23,z],[x,.04,z+.004],.025,.021),.012).add(limb([x,.028,z+.008],[x,.02,z+.02],.029,.031),.01)}
 return weigh(c.keep((x,y)=>.002-y,.004).skin([-.32,0,-.55],[.32,.98,.68],.0155,.07),pull(S))});
function sheep(s=1,wool=0xd9d0bf,face=0x2c2624){const m=rig(S),h=m.hide,fleece=(x,y,z)=>y>(Math.abs(z)<.12||Math.abs(x)<.05?.33:.385)&&(z<.36||y>.86-(z-.36)*.6&&z<.42)&&Math.abs(x)<.3&&!(Math.abs(x)>.1&&y>.72&&z>.335);
 h.add(sheepSkin(),(x,y,z)=>fleece(x,y,z)?M.fur:M.skin,(x,y,z)=>fleece(x,y,z)?col.set(wool).multiplyScalar(.7+.32*smooth(.4,.75,y)):col.set(face).multiplyScalar(y<.05?.6:1));
 const e=new Kit(true);for(const q of[-1,1]){e.add(ball(.0125,12,10),(x,y,z)=>col.set(Math.abs(y)<.003?0x0a0806:0xb98f3a),q*.054,.741,.452);e.add(ball(.0025,5,4),0xffffff,q*.066,.746,.456)}h.add(e.geo(),M.eye,null,HEAD);return Object.assign(hold(m,h,s),{sheep:1})}
// ---- red deer. A stag has antlers and a heavy dark neck, a hind has neither
const D={neck:[[1.0,.42],[1.5,.73]],loin:[.98,-.16],tail:[1.05,-.6],tip:[.95,-.66],x:.105,r:.18,soft:.12,belly:.7,gait:'deer',fore:[[.93,.42],[.72,.3],[.42,.325],[.11,.32],[.012,.365]],hind:[[.95,-.43],[.7,-.33],[.48,-.54],[.11,-.49],[.012,-.445]]};
const deerSkin=stag=>once('deer'+stag,()=>{const c=new Clay();
 c.add(limb([0,.92,.28],[0,.93,-.36],.17,.155,1),0).add(ell(0,.88,.34,.135,.19,.18),.08).add(ell(0,.97,-.43,.135,.145,.17),.08).add(ell(0,1.06,.24,.05,.07,.18),.08).both(e=>ell(e*.085,.9,.33,.06,.17,.11),.06).both(e=>ell(e*.085,.85,-.44,.068,.18,.13),.06);
 c.add(limb([0,1.0,.42],[0,1.28,.6],stag?.135:.1,stag?.1:.07),.09).add(limb([0,1.28,.6],[0,1.49,.71],stag?.098:.068,.058),.05);if(stag)c.add(ell(0,1.13,.58,.075,.17,.08),.07);
 c.add(ell(0,1.51,.765,.07,.07,.095),.04).add(limb([0,1.5,.82],[0,1.425,.985],.05,.032),.04).add(limb([0,1.462,.82],[0,1.405,.96],.034,.024),.02).both(e=>ell(e*.05,1.535,.8,.017,.013,.024),.015);
 c.cutBoth(e=>ell(e*.063,1.513,.812,.012,.013,.02),.01).cut(limb([-.026,1.404,1.0],[.026,1.404,1.0],.0025,.0025),.004).cutBoth(e=>limb([e*.01,1.404,1.0],[e*.038,1.43,.9],.003,.002),.005).cutBoth(e=>ell(e*.017,1.437,1.015,.007,.007,.008),.006);
 // ears like leaves, held out to the side
 c.both(e=>{const a=limb([e*.055,1.555,.71],[e*.135,1.615,.69],.022,.036,.5),b=limb([e*.135,1.615,.69],[e*.205,1.66,.685],.036,.006,.5);return(x,y,z)=>Math.min(a(x,y,z),b(x,y,z))},.015).cutBoth(e=>limb([e*.085,1.578,.728],[e*.175,1.64,.712],.014,.006,.6),.008);
 for(const e of[-1,1]){const x=e*D.x;c.add(limb([x,.84,.36],[x,.47,.325],.066,.034),.05).add(ell(x,.42,.328,.031,.042,.035),.02).add(limb([x,.41,.325],[x,.13,.32],.024,.02),.015).add(ell(x,.115,.32,.026,.028,.03),.015).add(limb([x,.1,.325],[x,.045,.352],.02,.027),.012);
  c.add(limb([x,.86,-.41],[x,.62,-.37],.095,.056),.05).add(limb([x,.64,-.36],[x,.49,-.525],.052,.03),.03).add(ell(x,.475,-.54,.027,.045,.034),.02).add(limb([x,.46,-.535],[x,.13,-.49],.025,.021),.015).add(ell(x,.115,-.49,.026,.028,.03),.015).add(limb([x,.1,-.485],[x,.045,-.458],.02,.027),.012);
  for(const z of[.362,-.448]){c.add(limb([x,.03,z],[x,.022,z+.03],.028,.019),.01);c.cut(limb([x,.06,z+.05],[x,.0,z+.05],.004,.004),.006)}}
 c.add(limb([0,1.045,-.56],[0,.955,-.645],.04,.018,.8),.03).keep((x,y)=>.002-y,.004);
 c.press((x,y,z)=>.0025*Math.sin(z*41+y*17)*Math.sin(y*37+x*23)*smooth(.6,.8,y)+(stag&&y>.95&&z>.38&&z<.72?.012*Math.max(0,Math.sin(y*52+z*30+Math.sin(x*48)*1.3))*smooth(1.46,1.3,y):0));
 return weigh(c.skin([-.24,0,-.74],[.24,1.7,1.06],.0165,.06),pull(D))});
function deer(o={}){const m=rig(D),h=m.hide,st=!!o.stag,c=o.c||(st?0x6e4a34:o.gaz?0xb0824e:0x85583a),dark=tone(c,o.goat?.8:.45),pale=new T.Color(o.pale||0xc9b08c),pale2=c=>o.pale||0xc9b08c;
 h.add(deerSkin(st),(x,y,z)=>y<.05?M.leather:M.fur,(x,y,z)=>{col.set(c).multiplyScalar(.94+.08*Math.sin(x*55+z*38));col.lerp(mix.copy(dark),.6*smooth(1.0,1.1,y)*(z<.35?1:0)+(st&&z>.36&&y>.95&&y<1.42?.55*smooth(.36,.52,z):0)+(y<.5?.25:0));
  // pale underneath, inside the ears, under the chin, and round the tail
  const b=Math.max(smooth(.86,.76,y)*smooth(.62,.72,y)*(Math.abs(x)<.12?.8:.2),z<-.47&&y>.72?smooth(-.47,-.55,z)*.95*(Math.abs(x)<.095?1:.4):0,z>.72&&y<1.46?.6:0,Math.abs(x)>.08&&y>1.56&&z>.705?.7:0);col.lerp(mix.copy(pale),b);if(z<-.56&&y>.94&&Math.abs(x)<.05)col.lerp(mix.copy(dark),.6);
  if(z>.985)col.set(0x17120f);if(y<.05)col.set(0x1c1713);return col});
 if(o.gaz||o.goat){// ringed horns that lean back: long and curved like a bow on a gazelle, short and swept on a goat
  const k=new Kit(true),P=o.goat?[[.035,1.55,.72],[.05,1.68,.66],[.075,1.75,.56],[.11,1.75,.45]]:[[.033,1.55,.735],[.05,1.7,.7],[.075,1.86,.62],[.07,2.0,.57],[.05,2.1,.6]];for(const q of[-1,1]){const u=new T.CatmullRomCurve3(P.map(p=>V(q*p[0],p[1],p[2]))),g=new T.TubeGeometry(u,26,1,9),pos=g.attributes.position,v=V(),ce=V();for(let i=0;i<pos.count;i++){const t=Math.floor(i/10)/26;u.getPointAt(Math.min(1,t),ce);v.fromBufferAttribute(pos,i).sub(ce).multiplyScalar(((o.goat?.024:.019)*(1-t)+.004)*(1+.14*(Math.floor(i/10)&1)*(1-t)));pos.setXYZ(i,ce.x+v.x,ce.y+v.y,ce.z+v.z)}g.computeVertexNormals();k.add(g,(x,y)=>col.set(0x2c221c).lerp(mix.set(0x7a6650),.5*smooth(1.6,2,y)))}
  if(o.goat)k.add(new T.ConeGeometry(.022,.17,7),pale2(c),0,1.3,.93,PI+.15);h.add(k.geo(),M.leather,null,HEAD)}
 const e=new Kit(true);for(const q of[-1,1]){e.add(ball(.0175,14,12),0x140c08,q*.0565,1.5135,.811);e.add(ball(.003,5,4),0xffffff,q*.072,1.521,.817)}h.add(e.geo(),M.eye,null,HEAD);
 if(st){const k=new Kit(true),bone=(x,y,z)=>col.set(0x6b5038).lerp(mix.set(0xd6c6a4),smooth(1.75,2.15,y)*.8).multiplyScalar(.8+.25*Math.abs(Math.sin(y*60+x*40)));
  for(const q of[-1,1]){const tube=(P,a,b)=>{const u=new T.CatmullRomCurve3(P.map(p=>V(q*p[0],p[1],p[2]))),g=new T.TubeGeometry(u,18,1,8),pos=g.attributes.position,v=V(),ce=V();for(let i=0;i<pos.count;i++){const t=Math.floor(i/9)/18;u.getPointAt(Math.min(1,t),ce);v.fromBufferAttribute(pos,i).sub(ce).multiplyScalar((a+(b-a)*t)*(1+.12*Math.sin(t*30+i)));pos.setXYZ(i,ce.x+v.x,ce.y+v.y,ce.z+v.z)}g.computeVertexNormals();k.add(g,bone)};
   tube([[.035,1.55,.74],[.07,1.64,.7],[.19,1.78,.6],[.29,1.97,.57],[.3,2.16,.63],[.25,2.29,.7]],.021,.006);tube([[.048,1.6,.725],[.075,1.63,.82],[.1,1.72,.91]],.013,.004);tube([[.1,1.68,.665],[.14,1.71,.76],[.17,1.8,.84]],.012,.004);tube([[.245,1.87,.58],[.3,1.9,.67],[.335,1.99,.73]],.012,.004);tube([[.3,2.08,.6],[.36,2.17,.58],[.38,2.27,.6]],.011,.004);
   k.add(ball(1,10,8),bone,q*.037,1.558,.738,0,0,0,.029,.014,.029)}h.add(k.geo(),M.leather,null,HEAD)}
 return Object.assign(hold(m,h,(o.s||1)*(st?1.13:1)),{deer:1})}

// ---- wild boar: high at the shoulder, all head and bristle
const B={neck:[[.6,.33],[.57,.6]],loin:[.58,-.08],tail:[.64,-.5],tip:[.44,-.555],x:.1,r:.17,soft:.09,belly:.37,nape:[-.05,.8],gait:'pig',fore:[[.55,.32],[.42,.235],[.23,.255],[.07,.25],[.012,.28]],hind:[[.55,-.34],[.4,-.25],[.265,-.38],[.07,-.345],[.012,-.315]]};
const boarSkin=()=>once('boar',()=>{const c=new Clay();
 c.add(limb([0,.6,.2],[0,.58,-.3],.215,.185,1),0).add(ell(0,.67,.24,.13,.2,.23),.1).add(ell(0,.56,-.38,.15,.165,.15),.08).both(e=>ell(e*.1,.52,.28,.07,.17,.12),.07).both(e=>ell(e*.09,.5,-.36,.075,.17,.13),.06);
 c.add(limb([0,.61,.4],[0,.56,.62],.175,.118),.1).add(limb([0,.555,.64],[0,.42,.93],.105,.056),.07).add(limb([0,.47,.68],[0,.385,.87],.062,.036),.04).add(ell(0,.408,.965,.05,.045,.022),.012).both(e=>ell(e*.068,.6,.68,.025,.018,.03),.02);
 c.cutBoth(e=>ell(e*.018,.41,.99,.009,.013,.012),.006).cutBoth(e=>ell(e*.079,.578,.706,.011,.011,.015),.01).cutBoth(e=>limb([e*.012,.373,.94],[e*.056,.42,.79],.004,.003),.006);
 c.both(e=>{const a=limb([e*.075,.67,.55],[e*.13,.765,.545],.034,.036,.45),b=limb([e*.13,.765,.545],[e*.155,.835,.56],.036,.006,.45);return(x,y,z)=>Math.min(a(x,y,z),b(x,y,z))},.018).cutBoth(e=>limb([e*.098,.71,.572],[e*.142,.795,.572],.016,.008,.6),.008);
 for(const e of[-1,1]){const x=e*B.x;c.add(limb([x,.5,.28],[x,.25,.252],.07,.038),.05).add(limb([x,.24,.254],[x,.08,.25],.032,.027),.02).add(limb([x,.05,.262],[x,.022,.28],.031,.028),.012).add(limb([x,.5,-.35],[x,.38,-.285],.088,.056),.05).add(limb([x,.38,-.285],[x,.265,-.375],.053,.033),.03).add(limb([x,.265,-.375],[x,.08,-.345],.032,.027),.015).add(limb([x,.05,-.333],[x,.022,-.315],.031,.028),.012);for(const z of[.318,-.277])c.cut(limb([x,.05,z],[x,0,z],.004,.004),.006)}
 c.add(limb([0,.64,-.5],[0,.47,-.56],.017,.011),.02).add(ell(0,.44,-.565,.018,.034,.016),.012);
 // coarse hair all over, standing up in a crest along the back
 c.press((x,y,z)=>{const q=Math.sin(z*62+Math.sin(y*37+x*25)*1.7)*Math.sin(y*44+x*39+Math.sin(z*28)*1.2),b=smooth(.34,.5,y)*smooth(.82,.6,z);return .006*q*b+.034*Math.exp(-((x/.028)**2))*smooth(.72,.8,y)*smooth(-.45,-.2,z)*smooth(.58,.45,z)*(.55+.45*Math.sin(z*58))}).keep((x,y)=>.004-y,.004);
 return weigh(c.skin([-.3,0,-.62],[.3,.98,1.02],.0165,.07),pull(B))});
function boar(o={}){const m=rig(B),h=m.hide,c=o.c||0x3d332d,pale=tone(c,1.9);
 h.add(boarSkin(),(x,y,z)=>y<.045||z>.94?M.leather:M.fur,(x,y,z)=>{col.set(c).multiplyScalar(.9+.2*Math.abs(Math.sin(z*50+y*33+x*21)));col.lerp(mix.copy(pale),.45*smooth(.62,.42,y)*smooth(.2,.4,y)+(z>.68&&z<.94?.28:0));col.lerp(mix.set(0x120f0e),.6*smooth(.76,.86,y)*(z<.5?1:.2)+.7*smooth(.3,.18,y));if(z>.945)col.set(0x5a4340);if(y<.045)col.set(0x171311);return col});
 const e=new Kit(true),t=new Kit(true);for(const q of[-1,1]){e.add(ball(.0115,12,10),0x1a0d08,q*.0755,.578,.705);e.add(ball(.0022,5,4),0xffffff,q*.086,.584,.709);if(o.tusks!==0){const u=new T.CatmullRomCurve3([V(q*.045,.4,.86),V(q*.078,.41,.885),V(q*.092,.455,.89),V(q*.082,.5,.875)]);const g=new T.TubeGeometry(u,12,.0095,8),p=g.attributes.position,a=V(),b=V();for(let i=0;i<p.count;i++){const k=Math.floor(i/9)/12;u.getPointAt(k,b);a.fromBufferAttribute(p,i).sub(b).multiplyScalar(1.1-k*.95);p.setXYZ(i,b.x+a.x,b.y+a.y,b.z+a.z)}t.add(g,0xe6dcc2)}}h.add(e.geo(),M.eye,null,HEAD);if(o.tusks!==0)h.add(t.geo(),M.leather,null,HEAD);
 return Object.assign(hold(m,h,o.s||1.05),{boar:1})}
return{wolf,horse,sheep,deer,boar,beastTools:{rig,pull,hold,geo}}})();
Object.assign(Models,Beasts);
