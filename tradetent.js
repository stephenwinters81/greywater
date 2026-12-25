// The tent of a travelling trader, what stands on the table in front of it, and the load on the animal's back. Only shapes: who puts it up,
// where and when is in merchants.js. Each shape is made once for each town and used again by every tent of that town.
const TradeTent=(()=>{
const T=THREE,PI=Math.PI,{sin,cos,abs,min,max}=Math,{Kit,bend,box,cyl,cone,ball,lathe,shade,windy,glow,stoneG}=Models,made=new Map(),once=(k,f)=>{if(!made.has(k))made.set(k,f());return made.get(k)},hash=(n,k)=>{const v=sin(n*127.1+k*311.7)*43758.5453;return v-Math.floor(v)};
let cloth_=null;const cloth=()=>cloth_||=windy(new T.MeshPhongMaterial({vertexColors:true,shininess:3,specular:0x0a0a0a,side:T.DoubleSide}));
const W2=1.7,TOP=.86;// half the width, and the height of the table
// the line of the roof from the front edge, over the ridge, down to the ground behind
const LINE=[[1.72,2.28],[1.2,2.44],[.15,2.76],[-.75,2],[-1.45,1.42],[-1.75,.02]];
const roof=u=>{const q=u*(LINE.length-1),i=min(LINE.length-2,Math.floor(q)),t=q-i,a=LINE[i],b=LINE[i+1];return[a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t]};
const over=z=>{for(let i=1;i<LINE.length;i++){const a=LINE[i-1],b=LINE[i];if(z<=a[0]&&z>=b[0])return a[1]+(b[1]-a[1])*(a[0]-z)/(a[0]-b[0])}return 0};
const side=t=>typeof Colours==='undefined'?{main:0x7a4a3a,trim:0xc8bc9c,dark:0x4a2a20}:Colours.OF[t];
function tent(t){return once('tent'+t,()=>{const c=side(t),k=new Kit(true),s=new Kit(true),l=new Kit(),stripe=x=>new T.Color(Math.floor((x+20)*2.35)&1?c.main:c.trim).multiplyScalar(.82),wood=a=>shade(0x6a5240,a);k.uv=.6;s.uv=.7;
 s.add(bend(new T.PlaneGeometry(1,1,34,40),v=>{const u=.5-v.y,x=v.x*2,[z,y]=roof(u),sag=.07*sin(u*PI*5)**2*(1-x*x);v.set(x*(W2+.06),y-sag+.012*sin(x*21+u*9),z)}),(x)=>stripe(x));
 // a scalloped edge along the front
 s.add(bend(new T.PlaneGeometry(1,1,60,3),v=>{const x=v.x*2*(W2+.06),d=.5-v.y;v.set(x,2.28-d*(.15+.09*abs(sin((x+20)*2.35*PI))),1.73+.015*sin(x*8))}),(x,y)=>new T.Color(y<2.11?c.dark:c.main).multiplyScalar(.85));
 // the two ends. The front third stays open, so that the light gets in
 for(const e of[-1,1])s.add(bend(new T.PlaneGeometry(1,1,14,12),v=>{const z=.35-(v.x+.5)*2.08,h=over(z);v.set(e*(W2+.03+.03*sin(z*9)),(v.y+.5)*h,z)}),()=>new T.Color(c.main).multiplyScalar(.6));
 for(const e of[-1,1]){k.add(bend(cyl(.035,.05,2.32,8),v=>{v.x+=.015*sin(v.y*4)}),wood(1),e*W2,1.13,1.66).add(ball(.06,10,8),0xb8924a,e*W2,2.33,1.66).add(cyl(.035,.05,2.78,8),wood(.9),e*(W2-.1),1.37,.15);
  for(const[z,o]of[[1.7,1],[-1.6,-1]]){const y=z>0?2.25:.7,a=new T.Vector3(e*W2,y,z),b=new T.Vector3(e*(W2+.55),.04,z+o*.55);k.add(new T.TubeGeometry(new T.LineCurve3(a,b),1,.009,5),0xb8ab8c).add(cyl(.022,.012,.26,6),wood(.7),b.x,.07,b.z,.3*o,0,-.3*e)}}
 k.add(cyl(.03,.035,W2*2+.1,8),wood(1.05),0,2.74,.15,0,0,PI/2).add(cyl(.02,.025,W2*2,8),wood(1),0,2.25,1.66,0,0,PI/2);
 // the table, with a cloth that hangs to the ground in front
 k.add(box(2.7,.05,.72),wood(1.25),0,TOP-.03,1.28);for(const x of[-1.2,1.2])for(const z of[1.02,1.54])k.add(cyl(.028,.034,TOP-.04,7),wood(1),x,TOP/2-.02,z);
 s.add(bend(new T.PlaneGeometry(2.78,1.3,40,14),v=>{const d=.65-v.y;if(d<.5)v.set(v.x,TOP+.005,1.19+d*.94);else{const q=d-.5;v.set(v.x,TOP-q*.92,1.665+.025*sin(v.x*11)*min(1,q*4))}}),(x,y)=>new T.Color(y<.3?c.trim:c.dark).multiplyScalar(.8));
 // a rug, a bedroll at the back, a stool and a box for the coins
 k.add(bend(box(2.7,.025,1.7,20,1,12),v=>v),(x,y,z)=>new T.Color([c.main,c.dark,c.trim][abs(Math.floor(z*4.4)+Math.floor(abs(x)*2.2))%3]).multiplyScalar(.55),0,.02,-.35);
 k.add(bend(box(1.95,.1,.72,14,3,8),v=>{v.y+=v.y>0?.02*sin(v.x*9):0}),0x8a7a5c,0,.1,-1.02).add(bend(cyl(.11,.11,.6,12,3),v=>{v.x*=1+.12*sin(v.y*8)}),shade(0xb0a488,1),.86,.21,-1.02,PI/2);
 k.add(cyl(.17,.16,.05,14),wood(1.3),-1.25,.42,.35);for(let i=0;i<3;i++)k.add(cyl(.016,.022,.42,6),wood(1),-1.25+sin(i*2.1)*.1,.2,.35+cos(i*2.1)*.1);
 k.add(box(.26,.14,.18),0x5a3e2a,1.16,TOP+.08,1.14).add(box(.27,.02,.19),0xa8883e,1.16,TOP+.15,1.14).add(cone(.09,.07,10),0x4a4d58,.95,2.12,1.45).add(cyl(.006,.006,.16,4),0x33363d,.95,2.2,1.45);l.add(lathe([[.02,0],[.08,.06],[.08,.15],[.02,.2]],10),Models.C.glow,.95,1.89,1.45);
 return{k:k.mesh(),s:s.mesh(cloth()),l:l.mesh(glow)}})}
// what is for sale, as two heaps for each kind: the second goes when half of it is sold. at: which part of the table, from 0
const SHOW={
 food(k,x,n,t){const y=TOP+.01;for(let i=0;i<9;i++){const X=x-.2+(i%3)*.19,Z=(n?1.16:1.4)+Math.floor(i/3)*.1,Y=y+(i%2)*.03;if(t===1)k.add(bend(ball(1,14,8),v=>{const a=v.x;v.set(a*.15,v.y*.035,v.z*.045*(a<-.6?1.6*abs(a+.75)+.3:1-.5*max(0,a)))}),shade(0x8b98a0,.85+hash(i,n)*.4),X,Y+.03,Z,0,.2);else if(t===3)k.add(bend(ball(.045,8,6),v=>{v.x*=1.35}),n?0x6a3420:0xb87a34,X,Y+.03,Z,0,i);else if(n)k.add(bend(ball(1,12,8),v=>v.set(v.x*.085,max(-.5,v.y)*.07,v.z*.1)),shade(0xb8803e,.85+hash(i,3)*.3),X,Y+.03,Z,0,i);else k.add(bend(ball(.065,10,8),v=>{const a=Math.atan2(v.x,v.z);v.multiplyScalar(1+.08*sin(a*6))}),i%3?0x7fa25a:0xc87434,X,Y+.05,Z)}},
 cloth(k,x,n,t){const C=[[0x34506a,0x8a5a3a,0x5a7058],[0x3d6e6a,0xb8a888,0x7a3a30],[0x7a4a5a,0x8a7a4a,0x44546a],[0xa8482f,0xc8a050,0x2f5a5a]][t];for(let i=0;i<4;i++)k.add(bend(cyl(.062,.062,.46,16,6),v=>{v.x*=1+.05*sin(v.y*16)}),(X,Y,Z)=>new T.Color(C[(i+n)%3]).multiplyScalar(.8+.2*abs(sin(Z*26))),x-.17+(i%3)*.13+(i>2?.065:0),TOP+.07+(i>2?.11:0)+n*.0,1.29,PI/2,0,0)},
 iron(k,x,n){const c=0x8a9298;if(n)for(let i=0;i<5;i++)k.add(box(.06,.045,.34),shade(c,.8+hash(i,2)*.3),x-.16+(i%3)*.09+(i>2?.045:0),TOP+.035+(i>2?.046:0),1.3,0,.05*i);else{k.add(cyl(.014,.017,.5,7),0x7a5a3c,x+.05,TOP+.03,1.44,0,.2,PI/2).add(box(.09,.09,.17),shade(c,.8),x-.18,TOP+.06,1.44,0,.2);k.add(lathe([[.02,0],[.1,.02],[.12,.1],[.105,.13],[.09,.05]],16),shade(0x55585c,1),x+.13,TOP+.01,1.14)}},
 timber(k,x,n){for(let i=0;i<5;i++)k.add(cyl(.045,.055,1.5,9),(X,Y)=>new T.Color(abs(Y)>.74?0xc09a68:0x6a5038).multiplyScalar(.85+.2*sin(X*40)),(n?-1:1)*(1.97+(i%2)*.09),.72,.5+i*.09,.05*(i-2),0,(n?-1:1)*.13)},
 stone(k,x,n){for(let i=0;i<4;i++)n?k.add(lathe([[.02,0],[.07,.02],[.1,.1],[.06,.18],[.075,.21],[.06,.2]],16),shade([0xb5643c,0x9a7a5a,0x6a7a78][i%3],1),x-.14+(i%2)*.25,TOP,1.16+(i>1?.24:0)):k.add(box(.17,.11,.13),shade(0xc0a884,.85+hash(i,4)*.3),x-.12+(i%2)*.2,TOP+.06+(i>1?.11:0),1.42,0,.1*i)}};
const goods=(kind,n,at,t)=>once(['g',kind,n,at,t]+'',()=>{const k=new Kit(true);k.uv=.9;SHOW[kind](k,-.95+at*.62,n,t);return k.mesh()});
const twin=m=>{const o=m.clone();o.traverse(q=>{q.castShadow=m.castShadow});return o};
// one tent, ready to stand somewhere. t: the town of the trader. wares(): [[kind, how much of it is left, from 0 to 1], ...]
function build(t){const g=new T.Group(),q=tent(t);for(const k in q)g.add(twin(q[k]));let was='';const heaps=[];if(typeof Colours!=='undefined'){const f=Colours.flag({town:t,w:.6});f.position.set(W2-.1,3.05,.15);g.add(f);const p=once('pole',()=>new Kit(true).add(cyl(.014,.018,.75,6),0x6b4c3c,W2-.1,2.95,.15).mesh());g.add(twin(p))}
 return{g,stock(l){const key=l.map(([k,v])=>k+(v>.5?2:v>0?1:0))+'';if(key===was)return;was=key;for(const h of heaps.splice(0))g.remove(h);l.slice(0,4).forEach(([k,v],i)=>{for(const n of[0,1])if(v>n*.5){const m=twin(goods(k,n,i,t));g.add(m);heaps.push(m)}})}}}
// bales on both sides of the animal and a roll across the back: the tent itself
const pack=(t,camel)=>twin(once('pack'+t+(camel?1:0),()=>{const k=new Kit(true),c=side(t),p=(a,n)=>Math.sign(a)*Math.pow(abs(a),n),y=camel?1.42:1.12;k.uv=.7;for(const e of[-1,1]){k.add(bend(new T.SphereGeometry(1,16,12),v=>v.set(p(v.x,.7)*.18,p(v.y,.6)*.28,p(v.z,.6)*.4)),(x,y,z)=>new T.Color(0x9a8058).multiplyScalar(.75+.25*abs(sin(z*22))),e*.42,y,-.1);for(const z of[-.28,.1])k.add(box(.03,.62,.03),0x3a2a1e,e*.6,y,z)}
 k.add(bend(cyl(.14,.14,.95,16,6),v=>{v.x*=1+.04*sin(v.y*20)}),(x,y,z)=>new T.Color(Math.floor((z+2)*8)&1?c.main:c.trim).multiplyScalar(.8),0,y+.42,-.1,PI/2,0,0);return k.mesh()}));
return{build,pack,R:2.6,HALF:W2,TOP}})();
