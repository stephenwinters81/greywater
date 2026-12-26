// The colours of the settlements: a flag, a badge and two colours for each, on flagpoles, banners, shields and whatever their soldiers wear.
// A side is a number, the same as the town's: 0 Greywater, 1 Thornmere, 2 the player and the town of their own, 3 Saffra. Who holds a town is not decided here:
// it is asked of Realm, when there is one (or of whoever calls link). Everything drawn for a town asks again each time, so it changes by itself when the town does.
const Colours=(()=>{
const T=THREE,PI=Math.PI,{sin,cos,abs,hypot}=Math,W=World,{Clay,M,limb,smooth}=Sculpt,{Kit,HELD,bend,lathe,cyl,ball,box,shade,sway,stoneG}=Models,{once,weigh,torso,skirt,pull,more,styleOf}=Bodies,col=new T.Color(),tint=(c,f)=>col.set(c).multiplyScalar(f);
// main: cloth and flag. trim: badge and edges. dark: a deeper shade for borders and linings. fly: how the flag ends, how far out it reaches at each height (0 to 1)
const OF=[
 {main:0x2a58a8,trim:0xe9e6da,dark:0x1a3468,fly:()=>1},
 {main:0x2c7a42,trim:0xf0e0ac,dark:0x174a2a,fly:v=>1-.3*(1-abs(v*2-1))},
 {main:0xe2a828,trim:0x3c1c14,dark:0x8a3a1c,fly:v=>1-.13*(1-abs(((v*3)%1)*2-1))},
 {main:0xa8261f,trim:0xf0bc48,dark:0x651412,fly:v=>1-.62*abs(v*2-1)}];
const hex=c=>'#'+c.toString(16).padStart(6,'0');for(const s of OF)s.css={main:hex(s.main),trim:hex(s.trim),dark:hex(s.dark)};

// ---- the badges, drawn between -1 and 1 with y downwards. ink: the colour, gap: what shows through
const BADGE=[
 // a windmill
 (g,ink,gap,bold)=>{g.fillStyle=ink;g.beginPath();g.moveTo(-.2,-.2);g.lineTo(.2,-.2);g.lineTo(bold?.5:.36,bold?1:.92);g.lineTo(bold?-.5:-.36,bold?1:.92);g.fill();g.beginPath();g.arc(0,-.2,.25,PI,0);g.fill();g.fillStyle=gap;g.beginPath();g.arc(0,.72,.11,PI,0);g.lineTo(.11,.93);g.lineTo(-.11,.93);g.fill();
  for(let i=0;i<4;i++){g.save();g.translate(0,-.2);g.rotate(PI/4+i*PI/2);if(bold){g.fillStyle=gap;if(i===1||i===2)g.fillRect(-.17,-.8,.42,.8);g.fillStyle=ink;g.fillRect(-.09,-.86,.26,.86);g.restore();continue}g.fillStyle=gap;g.fillRect(-.09,-.98,.36,.66);g.fillStyle=ink;g.fillRect(-.045,-.95,.09,.95);g.fillRect(.02,-.95,.21,.68);g.fillStyle=gap;for(let j=0;j<3;j++)g.fillRect(.075,-.88+j*.21,.1,.13);g.restore()}
  if(bold)return;g.fillStyle=gap;g.beginPath();g.arc(0,-.2,.12,0,7);g.fill();g.fillStyle=ink;g.beginPath();g.arc(0,-.2,.07,0,7);g.fill()},
 // a boat under sail, on two waves
 (g,ink,gap)=>{g.fillStyle=ink;g.beginPath();g.moveTo(-.98,-.16);g.quadraticCurveTo(-.76,.26,-.5,.26);g.lineTo(.5,.26);g.quadraticCurveTo(.76,.26,.98,-.16);g.quadraticCurveTo(.98,.62,.42,.62);g.lineTo(-.42,.62);g.quadraticCurveTo(-.98,.62,-.98,-.16);g.fill();
  g.fillRect(-.045,-.98,.09,1.3);g.beginPath();g.moveTo(-.56,-.82);g.lineTo(.56,-.82);g.quadraticCurveTo(.74,-.34,.58,.1);g.quadraticCurveTo(0,-.04,-.58,.1);g.quadraticCurveTo(-.74,-.34,-.56,-.82);g.fill();g.strokeStyle=gap;g.lineWidth=.1;for(const x of[-.27,.27]){g.beginPath();g.moveTo(x,-.84);g.quadraticCurveTo(x*1.35,-.35,x*1.05,.08);g.stroke()}
  g.strokeStyle=ink;g.lineWidth=.1;g.lineCap='round';g.beginPath();for(let i=0;i<=40;i++){const x=-.95+i*.0475;g[i?'lineTo':'moveTo'](x,.86+.075*sin(x*10))}g.stroke()},
 // a fire on two crossed logs
 (g,ink,gap)=>{const F=k=>{g.beginPath();g.moveTo(0,.5);g.bezierCurveTo(-.75*k,.5,-.72*k,-.06,-.42*k,-.38*k);g.bezierCurveTo(-.4*k,-.16*k,-.3*k,-.1*k,-.22*k,-.1*k);g.bezierCurveTo(-.34*k,-.5*k,-.02*k,-.62*k,.04*k,-1.02*k);g.bezierCurveTo(.3*k,-.74*k,.16*k,-.46*k,.3*k,-.2*k);g.bezierCurveTo(.4*k,-.28*k,.42*k,-.4*k,.4*k,-.52*k);g.bezierCurveTo(.74*k,-.1*k,.75*k,.5,0,.5);g.fill()};
  g.fillStyle=ink;F(1);g.save();g.fillStyle=gap;g.translate(.02,.02);F(.5);g.restore();g.strokeStyle=ink;g.lineWidth=.2;g.lineCap='round';for(const e of[-1,1]){g.beginPath();g.moveTo(-.72*e,.62);g.lineTo(.72*e,.88);g.stroke()}},
 // a sun with long and short rays
 (g,ink,gap)=>{g.fillStyle=ink;for(let i=0;i<16;i++){const a=i*PI/8,l=i&1?.72:.99,w=i&1?.1:.135;g.beginPath();g.moveTo(sin(a-w*1.35)*.47,-cos(a-w*1.35)*.47);g.quadraticCurveTo(sin(a-.02)*l*.72,-cos(a-.02)*l*.72,sin(a)*l,-cos(a)*l);g.quadraticCurveTo(sin(a+.02)*l*.72,-cos(a+.02)*l*.72,sin(a+w*1.35)*.47,-cos(a+w*1.35)*.47);g.fill()}g.beginPath();g.arc(0,0,.4,0,7);g.fill();g.strokeStyle=gap;g.lineWidth=.055;g.beginPath();g.arc(0,0,.29,0,7);g.stroke()}];
// bold: without the finest lines, for cloth that is seen from across a street
const badge=(g,s,x,y,r,ink,gap,bold)=>{g.save();g.translate(x,y);g.scale(r,r);BADGE[s](g,ink,gap,bold);g.restore()};
const sheet=(w,h)=>{const c=document.createElement('canvas');c.width=w;c.height=h;return c};
// the thread of the cloth, and the seams
const weave=(g,w,h)=>{g.save();g.globalAlpha=.05;for(let y=0;y<h;y+=3){g.fillStyle=y%6?'#fff':'#000';g.fillRect(0,y,w,1)}for(let x=0;x<w;x+=3){g.fillStyle=x%6?'#fff':'#000';g.fillRect(x,0,1,h)}g.restore()};
const outline=(g,s,w,h,o=0)=>{g.beginPath();g.moveTo(o,o);const n=60;for(let i=0;i<=n;i++){const v=i/n;g.lineTo(w*OF[s].fly(v)-o,Math.max(o,Math.min(h-o,v*h)))}g.lineTo(o,h-o);g.closePath()};
// the whole cloth, three wide by two high, with nothing cut away yet
function cloth(g,s,w,h){const{main,trim,dark}=OF[s].css;g.fillStyle=main;g.fillRect(0,0,w,h);
 if(s===0){const wave=(y,d,c)=>{g.fillStyle=c;g.beginPath();for(let i=0;i<=60;i++){const x=i/60*w;g.lineTo(x,y+h*.022*sin(i*.52))}for(let i=60;i>=0;i--){const x=i/60*w;g.lineTo(x,y+d+h*.022*sin(i*.52))}g.fill()};wave(h*.8,h*.075,trim);wave(h*.92,h*.12,dark);badge(g,s,w*.45,h*.42,h*.34,trim,main)}
 if(s===1){g.fillStyle=trim;g.fillRect(0,0,w,h*.12);g.fillRect(0,h*.88,w,h*.12);g.fillStyle=dark;g.fillRect(0,h*.12,w,h*.03);g.fillRect(0,h*.85,w,h*.03);badge(g,s,w*.35,h*.5,h*.29,trim,main)}
 if(s===2){g.fillStyle=dark;g.fillRect(0,0,w*.15,h);g.fillStyle=trim;g.fillRect(w*.15,0,w*.025,h);badge(g,s,w*.52,h*.48,h*.36,trim,main)}
 if(s===3){g.save();outline(g,s,w,h);g.clip();outline(g,s,w,h);g.strokeStyle=trim;g.lineWidth=h*.13;g.stroke();g.restore();badge(g,s,w*.27,h*.5,h*.31,trim,main)}weave(g,w,h)}
const pics=new Map();
// a picture of the flag for menus and maps, cut to its shape
function picture(s,width=120){const k=s+'/'+width;if(!pics.has(k)){const c=sheet(width,Math.round(width*2/3)),g=c.getContext('2d');outline(g,s,c.width,c.height);g.save();g.clip();cloth(g,s,c.width,c.height);g.restore();pics.set(k,c)}const a=pics.get(k),c=sheet(a.width,a.height);c.getContext('2d').drawImage(a,0,0);return c}
// a long banner: badge above, a pattern below, two points at the foot
const foot=(x,s)=>s===3?.16*abs(x*2-1):s===1?.13*(1-abs(x*2-1)):s===2?.09*(1-abs(((x*3)%1)*2-1)):.08*abs(x*2-1)**2;
function drape(g,s,w,h){const{main,trim,dark}=OF[s].css;g.fillStyle=main;g.fillRect(0,0,w,h);g.fillStyle=dark;g.fillRect(0,0,w,h*.05);g.fillStyle=trim;for(const x of[.05,.91])g.fillRect(w*x,h*.05,w*.04,h);g.fillRect(0,h*.05,w,h*.014);badge(g,s,w*.5,h*.3,w*.33,trim,main);
 g.strokeStyle=trim;g.lineWidth=w*.055;g.lineCap='butt';for(let j=0;j<3;j++){g.beginPath();for(let i=0;i<=40;i++){const x=.14+i/40*.72,y=.62+j*.07;g[i?'lineTo':'moveTo'](w*x,h*(y+(s===0||s===1?.012*sin(i*.62):s===3?.03*abs(x-.5)*2-.015:.014*(abs(((i/40*4)%1)*2-1)-.5)*2)))}g.stroke()}weave(g,w,h)}

// ---- cloth in the wind. The flag streams from its hoist in waves that grow towards the end; a banner only stirs
const mats={flag:[],hang:[]};
function mat(kind,s){if(mats[kind][s])return mats[kind][s];const c=kind==='flag'?sheet(768,512):sheet(384,1024);(kind==='flag'?cloth:drape)(c.getContext('2d'),s,c.width,c.height);const t=new T.CanvasTexture(c);t.anisotropy=4;const m=new T.MeshPhongMaterial({map:t,side:T.DoubleSide,shininess:8,specular:0x14161a});m.userData.side=s;
 m.onBeforeCompile=q=>{q.uniforms.sway=sway;q.vertexShader='uniform float sway;\n'+q.vertexShader.replace('#include <beginnormal_vertex>',`float ph=modelMatrix[3].x*.7+modelMatrix[3].z*.4;float gust=.72+.28*sin(sway*.43+ph);${kind==='flag'?'float a=.15*gust,x=position.x,k=4.3,w=k*x-sway*5.2+ph+position.y*.9;float lift=a*x*sin(w),dx=a*sin(w)+a*x*k*cos(w);':'float d=max(-position.y,0.),w=position.x*5.+position.y*2.4+sway*1.7+ph,a=.03*gust;float lift=a*d*sin(w),dx=a*d*5.*cos(w);'}
vec3 objectNormal=normalize(vec3(-dx,0.,1.));`).replace('#include <begin_vertex>',`vec3 transformed=position;transformed.z+=lift;${kind==='flag'?'transformed.x-=.12*a*x*x;transformed.y-=(.16-.1*gust)*x*x*.6;':''}`)};m.customProgramCacheKey=()=>'colours-'+kind;return mats[kind][s]=m}
const shapes=new Map();
function shape(kind,s,w,h){const k=[kind,s,w,h]+'';if(shapes.has(k))return shapes.get(k);const flag=kind==='flag',NX=flag?22:8,NY=flag?12:18,p=[],n=[],u=[],ix=[];
 for(let j=0;j<=NY;j++)for(let i=0;i<=NX;i++){let a=i/NX,b=j/NY;if(flag){a*=OF[s].fly(b);p.push(a*w,(.5-b)*h,0)}else{b*=1-foot(a,s);p.push((a-.5)*w,-b*h,.02)}n.push(0,0,1);u.push(a,1-b)}
 for(let j=0;j<NY;j++)for(let i=0;i<NX;i++){const a=j*(NX+1)+i,c=a+NX+1;ix.push(a,c,a+1,a+1,c,c+1)}
 const g=new T.BufferGeometry();for(const[q,l,z]of[['position',p,3],['normal',n,3],['uv',u,2]])g.setAttribute(q,new T.Float32BufferAttribute(l,z));g.setIndex(ix);g.computeBoundingSphere();g.boundingSphere.radius*=1.15;shapes.set(k,g);return g}

// ---- who holds what
let L={};const holder=t=>{const v=L.holder?L.holder(t):typeof Realm!=='undefined'?Realm.owner(t):t;return OF[v]?v:t},of=t=>OF[holder(t)];
// a thing that hangs. It looks up its side each time it is drawn, so nobody has to tell it, and one that has been taken away is simply forgotten
function hung(kind,o,w,h){const get=()=>o.side??holder(o.town||0),s=get(),m=new T.Mesh(shape(kind,s,w,h),mat(kind,s));m.castShadow=m.receiveShadow=true;m.userData.colours=1;
 m.onBeforeRender=()=>{const s=get();if(m.material.userData.side===undefined||m.material.userData.side===s)return;m.geometry=shape(kind,s,w,h);m.material=mat(kind,s)};return m}
const flag=(o={})=>{const w=o.w||1.8;return hung('flag',o,w,w*2/3)},hang=(o={})=>{const w=o.w||.7;return hung('hang',o,w,o.h||w*2.6)};
let wood=null;const poles=new Map();
function pole(x,z,o={}){const h=o.h||6.2,w=o.w||1.9,g=new T.Group(),k=h+'';if(!poles.has(k)){const q=new Kit(true);q.add(cyl(.035,.062,h+.3,10),shade(0x6b4c3c,1.25),0,h/2-.15,0).add(ball(.075,14,10),0xc9a045,0,h+.07,0,0,0,0,1,1.25,1).add(cyl(.05,.05,.05,10),0xc9a045,0,h-.02,0);for(const y of[h-.14,h-.2-w*2/3])q.add(new T.TorusGeometry(.055,.012,6,14),0xb8ac90,0,y,0,PI/2);if(!o.bare)for(let i=0;i<6;i++){const a=i*1.047;q.add(bend(new T.SphereGeometry(.17,9,7),v=>{v.y*=.75;v.x*=1+.15*sin(v.y*20+i)}),shade(0x77758a,.85+.1*(i%3)),sin(a)*.17,.04,cos(a)*.17,0,a)}poles.set(k,q.geo())}
 const p=new T.Mesh(poles.get(k),wood||=Models.soft);p.castShadow=p.receiveShadow=true;const f=flag({...o,w});f.position.set(.05,h-.17-w/3,0);g.add(p,f);g.flag=f;g.position.set(x,o.y??W.height(x,z),z);g.rotation.y=o.ry??-.5;if(!o.off)W.scene.add(g);return g}

// ---- what soldiers wear. tabard: a side, for a surcoat with its badge over the mail
const RES=64,ink=s=>once('badge'+s,()=>{const c=sheet(RES,RES),g=c.getContext('2d');g.fillStyle='#000';g.fillRect(0,0,RES,RES);badge(g,s,RES/2,RES/2,RES*.47,'#fff','#000',1);const d=g.getImageData(0,0,RES,RES).data,a=new Float32Array(RES*RES);for(let i=0;i<a.length;i++)a[i]=d[i*4]/255;return a});
// how much of the badge there is at a place between -1 and 1, y upwards
const inkAt=(s,x,y)=>{const u=(x*.5+.5)*RES-.5,v=(.5-y*.5)*RES-.5,i=Math.floor(u),j=Math.floor(v),f=u-i,g=v-j,a=ink(s),q=(i,j)=>i<0||j<0||i>=RES||j>=RES?0:a[j*RES+i];return(q(i,j)*(1-f)+q(i+1,j)*f)*(1-g)+(q(i,j+1)*(1-f)+q(i+1,j+1)*f)*g};
const LOW=.47,DYE=.86,coat=()=>{const c=torso(new Clay(),.021,0).add(skirt(1.02,LOW,.172,.262,.83,9,.014),.05);for(const e of[-1,1]){const s=Bodies.along(e,.035);c.cut((x,y,z)=>hypot(x-s[0]-e*.012,(y-s[1]+.012)*.92,z*.96)-.083,.01);c.cut((x,y,z)=>Math.max(abs(z)-.012-Math.max(0,.86-y)*.11,y-.86,-x*e)*.8,.012)}
 return c.cut(limb([0,1.5,.02],[0,1.62,.04],.074,.09),.012).press((x,y,z)=>{const a=Math.atan2(x,z);return y<1?.0035*sin(a*13+y*5)*smooth(1,.75,y):.0016*sin(a*9+y*24)*smooth(1.0,1.1,y)*smooth(-.02,-.06,z)})};
const surcoat=()=>once('surcoat',()=>weigh(coat().skin([-.33,LOW-.05,-.29],[.33,1.56,.29],.0145),pull));
// the badge is its own fine patch of the same cloth, laid on the chest
const patch=()=>once('surbadge',()=>weigh(Sculpt.go(stitch()),pull)),stitch=function*(){const c=coat(),N=Sculpt.fine.value>1?18:46,H=.125,p=[],n=[],ix=[],r=(x,y)=>{let z=.3;for(let i=0;i<34;i++){const d=c.at(x,y,z)*.85;z-=d;if(d<1e-6&&d>-1e-6)break}return z+.0035};for(let j=0;j<=N;j++)for(let i=0;i<=N;i++){if(i%12===0)yield;const x=(i/N*2-1)*H,y=1.262+(j/N*2-1)*H,z=r(x,y),q=c.normal(x,y,z);p.push(x,y,z);n.push(...q)}for(let j=0;j<N;j++)for(let i=0;i<N;i++){const a=j*(N+1)+i,b=a+N+1;ix.push(a,a+1,b,b,a+1,b+1)}return{p,n,ix}};
more.push((o,{h,sew})=>{if(o.tabard===undefined)return;const{main,trim,dark}=OF[o.tabard];
 h.add(surcoat(),M.cloth,(x,y,z)=>y<LOW+.05?tint(dark,1):tint(main,(.76+.24*smooth(.5,1.02,y))*DYE),pull);
 h.add(patch(),M.cloth,(x,y)=>{tint(main,DYE);const k=inkAt(o.tabard,x/.113,(y-1.262)/.113);return col.lerp(new T.Color(trim),smooth(.3,.7,k))},pull);
 const b=new Kit(true);b.add(lathe([[.186,.968],[.203,.975],[.203,1.02],[.186,1.028]],40,{sz:.83}),shade(0x4a3324,.95));sew(b,M.leather);const q=new Kit(true);q.add(bend(new T.TorusGeometry(.024,.005,8,22),v=>{v.x*=1.15}),0xc2a45e,0,.998,.176);sew(q,M.metal)});
// the same look in the colours of a side. What is not cloth or paint, the face and the hair stay as they were
function dress(l,s){const{main,trim,dark}=OF[s],o={...l,style:l.style||styleOf(l)};
 if(l.scales)return Object.assign(o,{scales:main,cloak:deep(main,.86),sash:main,sash2:trim,wrapc:main,baggy:mix(l.baggy||0x3a3f48,dark,.55)});
 if(l.mail)return Object.assign(o,{tabard:s,under:deep(main,DYE),cloak:deep(main,.72),trim});
 if(l.robe||l.coat)return Object.assign(o,{sash:main,sash2:trim,...(l.turban?{turban:mix(main,l.turban,.12)}:{}),...(l.coat?{coat:main,coat2:trim}:{})});
 return Object.assign(o,{top:mix(main,l.top,.15),trim})}
const deep=(c,f)=>new T.Color(c).multiplyScalar(f).getHex(),mix=(a,b,k)=>new T.Color(a).lerp(new T.Color(b),k).getHex();
// painted shields, one kind for the valley and one for the desert. The front is towards -x
function painted(s,round){const{main,trim,dark}=OF[s],k=new Kit(true).bare(),R=round?.3:.33,rim=round?0xc09a50:0x8b959b,A=72,N=26,p=[],ix=[],deep=round?.085:.05;for(let j=0;j<=N;j++)for(let i=0;i<=A;i++){const r=j/N*R,a=i/A*PI*2;p.push(-.012-deep*(1-(r/R)**2),cos(a)*r,sin(a)*r)}for(let j=0;j<N;j++)for(let i=0;i<A;i++){const a=j*(A+1)+i,b=a+A+1;ix.push(a,b,a+1,a+1,b,b+1)}
 const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setIndex(ix);g.computeVertexNormals();const tc=new T.Color(trim);
 k.add(g,(x,y,z)=>{const r=hypot(y,z)/R;if(r>.82)return r>.86?tint(dark,1):tint(trim,.95);tint(main,.94+.06*sin(z*90));return col.lerp(tc,smooth(.35,.65,inkAt(s,z/(R*.7),y/(R*.7))))});
 k.add(new T.CircleGeometry(R,40).rotateY(PI/2),0x5a4030,-.004,0,0).add(new T.TorusGeometry(R,round?.014:.018,8,44),rim,0,0,0,0,PI/2);for(let i=0;i<12;i++){const a=i/12*PI*2;k.add(ball(.0115,7,6),shade(rim,1.25),-.016,sin(a)*(R-.004),cos(a)*(R-.004))}return k.mesh(Models.metal)}
for(let s=0;s<4;s++){HELD['shield'+s]=()=>painted(s,0);HELD['round'+s]=()=>painted(s,1)}
// one hung on a wall, facing +z, that is painted over when the town changes hands
const faces=[],face=(s,r)=>faces[s*2+r]||=painted(s,r).geometry;
function crest(o={}){const r=o.round?1:0,get=()=>o.side??holder(o.town||0),m=new T.Mesh(face(get(),r),Models.metal);let was=get();m.castShadow=m.receiveShadow=true;m.rotation.y=PI/2;m.position.set(o.x||0,o.y||0,o.z||0);m.scale.setScalar(o.s||1.1);m.onBeforeRender=()=>{const s=get();if(s!==was){was=s;m.geometry=face(s,r)}};return m}
const shield=(s,round)=>(round?'round':'shield')+s,bare=n=>n.replace(/\d$/,'');

// ---- the soldiers themselves
const soldier=p=>!!(p&&(p.watch||p.keep)),home=p=>p.own?2:p.town||0,side=f=>f.livery??holder(home(f));
// before somebody is modelled. Takes the entry they are made from, and gives the look to use
function enlist(p){if(!soldier(p))return p.look;const s=side(p);p.dyed=s;if(p.off&&/^(shield|round)\d?$/.test(p.off))p.off=bare(p.off)+s;return dress(p.look,s)}
const wear=(f,s)=>{f.livery=s;scan()},refit=f=>{f.dyed=-1;scan()};// refit: after f.look has changed
let queue=[];
// anybody whose clothes are not of the side they belong to is put down to be changed, a few milliseconds at a time
function scan(){if(!L.folk)return;for(const f of L.folk())if(soldier(f)&&f.dyed!==undefined&&f.dyed!==side(f)){const s=f.dyed=side(f);if(f.off){const was=f.off;f.off=/^(shield|round)\d$/.test(was)?bare(was)+s:was;const a=f.m.off.children[0];if(a&&a.userData.name===was&&f.off!==was)W.held(f.m.off,f.off)}const m=f.suit&&f.suit.root?f.suit:f.m;m.dye(dress(f.look,s));if(!queue.includes(m)){queue.push(m);if(L.later)L.later(ms=>work(m,ms))}}}
function work(m,ms){if(!m.dyeing(ms))return false;queue=queue.filter(q=>q!==m);return true}

// ---- a flagpole by the way in to each town, and one in the middle. The player's stands on their own land once they have bought it
const SPOTS=[[0,-3,46],[0,-1,20],[1,8,410],[1,36,430],[3,312,291],[3,346,291]],stood=[];
// the nearest place to one that is wanted that is open ground and out of everybody's way
function spot(x,z){for(let r=1.6;r<9;r+=.6)for(let i=0;i<16;i++){const a=i*2.4+r,X=Math.floor(x+sin(a)*r)+.5,Z=Math.floor(z+cos(a)*r)+.5,d=W.pathDist(X,Z);if(d<1.5||d>6||W.paved(X,Z)>.25&&d<2)continue;let ok=true;for(const[p,q]of[[0,0],[1,0],[-1,0],[0,1],[0,-1]])if(!W.free(X+p,Z+q))ok=false;if(ok)return[X,Z]}return null}
const plant=(t,x,z,o)=>{const p=spot(x,z);if(!p)return null;const g=pole(...p,{town:t,...o}),c=W.cell(...p);W.block[c]=1;const e={t,g,x:p[0],z:p[1],c};stood.push(e);return e};
let mine=null;function ours(){const E=L.estate&&L.estate();if(!!(E&&(E.own||E.hall))===!!mine)return;if(mine){W.scene.remove(mine.g);W.block[mine.c]=0;stood.splice(stood.indexOf(mine),1);mine=null}else mine=plant(2,57.5,263,{h:6.6,w:2.1})}
let since=0;W.hooks.push(t=>{if(L.folk&&abs(t-since)>.8){since=t;scan();ours()}});
// given: folk() everyone who lives anywhere, later(job) work for a spare moment, estate() the player's land. holder(t) only if there is no Realm
function link(o){L={...L,...o};if(L.folk&&!stood.length)for(const[t,x,z]of SPOTS)plant(t,x,z)}
return{OF,emblem:badge,of,holder,side,link,refit,changed:()=>{scan();ours()},wear,dress,enlist,shield,flag,hang,crest,pole,picture,drop(){},stood,get busy(){return queue.length}}})();
