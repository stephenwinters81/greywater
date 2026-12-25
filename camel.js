// Camels: one hump, long legs, a neck that dips and rises again. Made with the same tools as the other animals (beasts.js) and moved by strides.js,
// where they pace: both legs on one side go forward together.
(()=>{
const T=THREE,PI=Math.PI,{Clay,M,ell,limb,smooth,clamp}=Sculpt,{Kit,cyl,ball,bend,box}=Models,{once,weigh,lock,tone}=Bodies,{rig,pull,hold,geo}=Models.beastTools;
const col=new T.Color(),mix=new T.Color(),V=(x,y,z)=>new T.Vector3(x,y,z),HEAD=3,TAIL=5;
const A={neck:[[1.5,.56],[2.2,1.17]],loin:[1.56,-.24],tail:[1.6,-.84],tip:[1.12,-.93],x:.175,r:.25,soft:.2,belly:1.12,nape:[-.06,.3],brow:[.4,.72],gait:'camel',fore:[[1.52,.5],[1.27,.34],[.76,.385],[.17,.375],[.02,.46]],hind:[[1.55,-.6],[1.1,-.45],[.84,-.7],[.17,-.655],[.02,-.57]]};
const skin=()=>once('camel',()=>{const c=new Clay();
 c.add(limb([0,1.44,.36],[0,1.47,-.42],.28,.265),0).add(ell(0,1.36,.46,.215,.31,.23),.1).add(ell(0,1.52,-.55,.215,.24,.25),.1).both(e=>ell(e*.15,1.42,.42,.1,.27,.17),.08).both(e=>ell(e*.13,1.36,-.6,.11,.3,.19),.09);
 // the hump, a little behind the middle, leaning back
 c.add(ell(0,1.74,-.1,.155,.3,.33),.17).add(ell(0,1.95,-.13,.085,.13,.17),.12).add(ell(0,1.14,.3,.1,.06,.12),.06);
 // the neck sinks forward from the chest and climbs again to the head
 c.add(limb([0,1.4,.5],[0,1.33,.84],.2,.135),.14).add(limb([0,1.33,.84],[0,1.5,1.06],.135,.108),.09).add(limb([0,1.5,1.06],[0,1.86,1.16],.108,.09),.07).add(limb([0,1.86,1.16],[0,2.17,1.19],.09,.082),.06);
 c.add(ell(0,2.225,1.245,.09,.09,.13),.05).add(limb([0,2.23,1.33],[0,2.13,1.555],.066,.055),.05).add(ell(0,2.115,1.585,.054,.05,.05),.03).add(ell(0,2.06,1.555,.036,.034,.05),.022).add(limb([0,2.14,1.3],[0,2.075,1.5],.044,.03),.03).both(e=>ell(e*.066,2.27,1.31,.024,.024,.036),.02).both(e=>ell(e*.022,2.105,1.615,.026,.032,.026),.012);
 c.cutBoth(e=>limb([e*.018,2.152,1.612],[e*.04,2.165,1.585],.009,.005),.008).cutBoth(e=>limb([e*.008,2.08,1.625],[e*.05,2.1,1.5],.004,.003),.007).cut(limb([0,2.075,1.64],[0,2.13,1.635],.004,.003),.008).cutBoth(e=>ell(e*.087,2.252,1.325,.013,.016,.021),.01);
 c.both(e=>limb([e*.062,2.3,1.185],[e*.108,2.365,1.17],.024,.01,.6),.018).cutBoth(e=>limb([e*.078,2.315,1.2],[e*.106,2.352,1.188],.011,.004,.6),.006);
 for(const e of[-1,1]){const x=e*A.x;
  c.add(limb([x,1.36,.42],[x,.83,.375],.115,.06),.09).add(ell(x,.765,.39,.066,.085,.068),.03).add(limb([x,.72,.385],[x,.22,.372],.046,.04),.025).add(ell(x,.19,.38,.053,.05,.055),.025).add(limb([x,.17,.39],[x,.07,.44],.047,.055),.025).add(ell(x,.04,.46,.086,.042,.108),.03);
  c.add(limb([x,1.46,-.58],[x,1.06,-.5],.14,.092),.1).add(limb([x,1.08,-.51],[x,.86,-.685],.088,.052),.05).add(ell(x,.835,-.7,.05,.078,.06),.03).add(limb([x,.8,-.695],[x,.22,-.655],.045,.039),.025).add(ell(x,.19,-.65,.051,.05,.053),.025).add(limb([x,.17,-.64],[x,.07,-.59],.046,.053),.025).add(ell(x,.04,-.57,.08,.04,.1),.03);
  for(const z of[.545,-.495])c.cut(limb([x,.075,z],[x,.01,z+.035],.007,.007),.012)}
 // woolly on the hump, the throat and the shoulders
 c.press((x,y,z)=>{const w=Math.max(smooth(1.68,1.86,y)*(z<.35?1:0),smooth(.5,.8,z)*smooth(1.42,1.28,y-.0)*.8,Math.exp(-(((z-.45)/.18)**2))*smooth(1.5,1.65,y));return .012*w*Math.sin(z*43+Math.sin(y*29+x*17)*1.7)*Math.sin(y*37+x*31)+.004*Math.sin(z*17+y*9)*Math.sin(y*13+x*5)}).keep((x,y)=>-y,.004);
 return weigh(c.skin([-.36,0,-.94],[.36,2.42,1.7],.027,.09),pull(A))});
// a shaggy beard down the throat, a tuft on the hump and between the ears, and the end of the tail
const hair=(c,dark)=>once('camelhair'+c+dark,()=>{const k={p:[],n:[],c:[]};let q=11;const r=()=>{q=q*16807%2147483647;return q/2147483647};
 for(let i=0;i<46;i++){const t=i/45,s=t<.5?[1.24+(t*2)*.13,.76+t*2*.34]:[1.37+(t-.5)*2*.42,1.1+(t-.5)*2*.13],e=(r()-.5)*2,p=[],L=.1+r()*.1;for(let j=0;j<5;j++){const u=j/4;p.push({p:V(e*.055*(1-u*.4),s[0]-u*L+.012,s[1]+(t<.5?0:.035*(1-u))+u*.01),n:V(e*.5,-.2,1).normalize()})}lock(k,p,.022,.008,tone(dark,.7+r()*.6))}
 for(let i=0;i<34;i++){const a=i*2.4,R0=Math.sqrt((i+.5)/34),p=[];for(let j=0;j<4;j++){const u=j/3;p.push({p:V(Math.cos(a)*R0*(.07+u*.035),2.075-R0*R0*.05-u*u*.09,-.14+Math.sin(a)*R0*(.15+u*.03)-u*.03),n:V(Math.cos(a)*.7,1,Math.sin(a)*.5).normalize()})}lock(k,p,.026,.01,tone(dark,.8+r()*.5))}
 for(let i=0;i<12;i++){const e=(i/11-.5)*2,p=[];for(let j=0;j<4;j++){const u=j/3;p.push({p:V(e*.045*(1+u*.5),2.312-u*.05-Math.abs(e)*.01,1.2+Math.sin(u*2)*.05),n:V(e*.3,.8,.6).normalize()})}lock(k,p,.017,.008,tone(dark,.8+r()*.4))}
 return geo(k)}),tuft=dark=>once('cameltail'+dark,()=>{const k={p:[],n:[],c:[]};let q=5;const r=()=>{q=q*16807%2147483647;return q/2147483647};for(let i=0;i<22;i++){const a=i*2.4,p=[];for(let j=0;j<6;j++){const u=j/5,w=.012+.03*Math.sin(u*2.6);p.push({p:V(Math.cos(a)*w,1.62-u*(.5+r()*.03),-.85-.085*Math.sin(u*1.7)+Math.sin(a)*w),n:V(Math.cos(a),.2,Math.sin(a)).normalize()})}lock(k,p,.018,.012,tone(dark,.7+r()*.5))}return geo(k)});
// o: c coat, dark: woolly parts, saddle: colour of the cloth, trim, pack: bales in place of a seat, halter:0 for none
function camel(o={}){const m=rig(A),h=m.hide,c=o.c||0x9a7448,dark=o.dark||0x6a4a2c,w=pull(A),lea=0x5a3520;
 h.add(skin(),()=>M.skin,(x,y,z)=>{col.set(c).multiplyScalar(.82+.22*smooth(.9,1.7,y)+.05*Math.sin(z*14+y*11));const wool=Math.max(smooth(1.76,1.98,y)*(z<.4?1:0),z>.6&&z<1.25?smooth(1.4,1.26,y+(z<1.1?0:-.3))*.8:0);col.lerp(mix.set(dark),wool*.75);
  // pale inside the legs and under the belly, bare grey pads on the knees and chest, dark toes
  col.lerp(mix.set(0xc9ab80),.35*smooth(1.32,1.16,y)*smooth(.95,1.12,y));if((Math.abs(y-.765)<.05&&z>.42&&z<.6)||(y<1.12&&Math.abs(x)<.09&&z>.15&&z<.5))col.lerp(mix.set(0x5a4a3e),.6);if(z>1.46)col.lerp(mix.set(0x5a4334),smooth(1.46,1.62,z)*.65);if(y<.03)col.multiplyScalar(.55);if(y<.075&&(z>.52||(z<-.46&&z>-.5)))col.lerp(mix.set(0x2a2018),.7);return col});
 h.add(hair(c,dark),M.hair,null,w).add(tuft(dark),M.hair,null,TAIL);
 const e=new Kit(true),L=new Kit(true),B=new Kit(true),F=new Kit(true);for(const q of[-1,1]){e.add(new T.SphereGeometry(.0225,16,14),0x120a06,q*.074,2.258,1.318);e.add(ball(.004,6,5),0xffffff,q*.094,2.267,1.328);
  // heavy lids with long lashes
  L.add(bend(new T.SphereGeometry(.0265,14,8,0,PI*2,0,PI*.42),v=>{v.x+=q*.002}),tone(c,.8),q*.074,2.258,1.318,.25,0,-q*.5);for(let i=0;i<7;i++)L.add(cyl(.0012,.002,.026,3),0x140e0a,q*(.096+.002*Math.sin(i)),2.265,1.3+i*.006,PI/2-.2+.1*(i-3),0,q*1.1)}h.add(e.geo(),M.eye,null,HEAD);
 const S=o.saddle!==undefined&&o.saddle!==null,cloth=S?o.saddle:0x8a2f2a,trim=o.trim||0xd0a050,ring=(k,y,z,rx,ry,t,tilt,c0)=>k.add(bend(new T.TorusGeometry(1,t,7,30),v=>{const a=Math.hypot(v.x,v.y),d=a-1;v.x=v.x/a*(rx+d);v.y=v.y/a*(ry+d)}),c0,0,y,z,tilt);
 // the halter, woven, with tassels at the cheeks and a rope back to the rider
 if(o.halter!==0){ring(F,2.17,1.46,.07,.082,.011,.42,cloth);ring(F,2.2,1.2,.1,.13,.012,.3,cloth);for(const q of[-1,1]){F.add(cyl(.009,.009,.27,7),trim,q*.092,2.2,1.33,-1.15);B.add(ball(.014,10,8),0xc9a45c,q*.078,2.17,1.45);for(const[y,z,s]of[[2.13,1.25,1],[2.12,1.4,.7]]){F.add(ball(.018*s,8,6),trim,q*.108,y,z);F.add(Models.cone(.022*s,.085*s,8),cloth,q*.11,y-.05*s,z)}}h.add(L.geo(),M.leather,null,HEAD);h.add(F.geo(),M.cloth||M.fur,null,HEAD);h.add(B.geo(),M.metal,null,HEAD)}
 else h.add(L.geo(),M.leather,null,HEAD);
 if(S){const L=new Kit(true),F=new Kit(true),B=new Kit(true),W=new T.Color(cloth),W2=new T.Color(cloth).multiplyScalar(.6),TR=new T.Color(trim),pale=new T.Color(0xc8b490);
  // a long striped cloth over the hump, tapestry at the hem, tassels all round
  const top=z=>1.72+.36*Math.exp(-(((z+.12)/.27)**2)),wide=(y,z)=>.33+.02*Math.cos(z*4);
  F.add(bend(new T.PlaneGeometry(1,1,44,18),v=>{const a=v.x*2,z=-.1-v.y*.98,s=Math.sign(a),u=Math.abs(a),t=top(z)+.03,q=Math.min(1,u/.55),k=q*PI/2,d=Math.max(0,u-.55)/.45;v.set(s*(Math.sin(k)*(.335+.012*Math.sin(z*22+d*3)*d)+.02*d),t-(1-Math.cos(k))*(t-1.45)-d*.42,z)}),(x,y,z)=>{const E=Math.min(z+.59,.39-z),i=Math.floor((z+3)*17);if(y<1.09||E<.035)return TR;if(y<1.2)return((Math.floor((z+3)*24)+Math.floor(y*24))&1)?pale:W2;return i%4===0?TR:i&1?W:W2});
  for(let i=0;i<13;i++)for(const q of[-1,1]){const z=-.56+i*.077;F.add(ball(.014,7,5),trim,q*.36,1.035,z);F.add(Models.cone(.02,.09,7),i&1?cloth:trim,q*.36,.985,z)}
  if(o.pack){for(const q of[-1,1])for(const[z,s,c1]of[[-.33,1,0x8a6a44],[.13,.92,0x6a4a5a]]){F.add(bend(new T.SphereGeometry(1,26,18),v=>{const p=(a,n)=>Math.sign(a)*Math.abs(a)**n;v.set(p(v.x,.7)*.2*s,p(v.y,.6)*.3*s,p(v.z,.6)*.24*s)}),(x,y)=>Math.floor((y+3)*15)%3?new T.Color(c1):pale,q*.52,1.5,z,0,0,q*.12);for(const y of[1.36,1.64])ring(L,y,z,.21*s,.25*s,.011,PI/2,0x9a8258)}
   F.add(bend(cyl(.15,.15,.9,20,8),v=>{v.x*=1+.05*Math.sin(v.y*19)}),(x,y,z)=>Math.floor((z+3)*11)&1?W:pale,0,2.17,-.12,PI/2);for(const z of[-.42,-.12,.18])L.add(new T.TorusGeometry(.158,.011,6,22),0x9a8258,0,2.17,z);
   L.add(cyl(.011,.011,1.0,6),0x9a8258,0,1.86,.13,0,0,PI/2)}
  else{ // the seat: a wooden frame before and behind the hump, sheepskins between
   for(const[z,t]of[[.21,.2],[-.44,-.2]]){for(const q of[-1,1])L.add(cyl(.022,.03,.5,9),0x5a3a20,q*.13,1.9,z,t,0,q*.5);L.add(cyl(.026,.032,.2,10),0x5a3a20,0,2.17,z+(z>0?.03:-.03),t*.6);B.add(ball(.034,12,9),0xc9a45c,0,2.28,z+(z>0?.05:-.05))}
   F.add(bend(new T.SphereGeometry(1,34,22),v=>{const z=v.z,x=v.x,y=v.y,n=.05*Math.sin(x*19+z*7)*Math.sin(z*17+x*5);const w=(a,e)=>Math.sign(a)*Math.abs(a)**e;v.z=w(z,.6)*(.27+n*.5);v.x=w(x,.6)*(.27+n);v.y=y*(.07+n*.3)+.05*z*z-.3*x*x}),(x,y,z)=>new T.Color(0xcbb894).multiplyScalar(.75+.3*Math.abs(Math.sin(x*33+z*29))),0,2.125,-.11);
   for(const q of[-1,1]){F.add(bend(box(.05,.36,.3,2,8,8),v=>{v.x+=q*.02*Math.cos(v.y*8);v.z*=1-.1*v.y}),(x,y)=>y<1.36?TR:Math.floor((y+2)*20)&1?W2:pale,q*.37,1.5,-.42);for(let i=0;i<5;i++)F.add(Models.cone(.017,.11,7),cloth,q*.385,1.27,-.53+i*.055)}
   // the rein, from the halter to the rider's hands
   const c0=new T.CatmullRomCurve3([V(.07,2.13,1.42),V(.13,1.88,1.12),V(.13,1.78,.72),V(.08,1.98,.42),V(.02,2.2,.28)]);const R0=new T.TubeGeometry(c0,26,.009,5),K=new Kit(true).add(R0,trim);h.add(K.geo(),M.leather,null,(x,y,z)=>{const u=clamp((z-.4)/.9,0,1);return z>1.3?[[HEAD,1]]:[[HEAD,u],[0,1-u]].filter(a=>a[1]>.001)})}
  for(const z of[.17,-.4])ring(L,1.43,z,.305,.335,.014,0,lea);
  // a woven breast band with coins
  F.add(bend(new T.TorusGeometry(1,.024,7,40,PI),v=>{const a=Math.hypot(v.x,v.y),d=a-1;const x=v.x/a*(.3+d*.4),y=v.y/a*(.44+d*.4);v.set(x,v.z*1.8-.12*(y/.44),y)}),(x,y,z)=>Math.floor((x+3)*26)&1?W:TR,0,1.46,.27);for(let i=-3;i<4;i++)B.add(ball(.016,8,6),0xc9a45c,i*.055,1.29-.0*i,.735-Math.abs(i)*.012);
  h.add(L.geo(),M.leather,null,()=>[[0,1]]);h.add(F.geo(),M.cloth||M.fur,null,()=>[[0,1]]);h.add(B.geo(),M.metal,null,()=>[[0,1]])}
 return Object.assign(hold(m,h,o.s||1),{horse:1,camel:1,seat:2.12})}
Models.camel=camel})();
