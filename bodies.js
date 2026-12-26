// Bodies: people, each sculpted as one continuous skin over a skeleton. Animals are in beasts.js.
// Uses Sculpt for the clay and Models for small sewn-on things. The rest of the game moves them by turning the bones.
const Bodies=(()=>{
const T=THREE,PI=Math.PI,{Clay,Hide,M,ell,orb,limb,ring,smooth,clamp}=Sculpt,{Kit,box,cyl,cone,ball,bend,lathe,shade,mixc,glow,R}=Models;
const cache=new Map(),fine=Sculpt.fine,{slice,step}=Sculpt,once=(k,f)=>{k+='/'+fine.value;if(!cache.has(k)){const was=slice.key,n=slice.n;slice.key=k;slice.n=0;try{cache.set(k,f());for(const q of slice.parts.keys())if(q.startsWith(k+'#'))slice.parts.delete(q)}finally{slice.key=was;slice.n=n}}return cache.get(k)};
const bone=(par,x,y,z)=>{const b=new T.Bone();b.position.set(x,y,z);par.add(b);return b},col=new T.Color(),tint=(c,f)=>col.set(c).multiplyScalar(f),mixTo=new T.Color();
const wob=(x,y,z)=>Math.sin(x*3.1+y*1.7)*Math.sin(y*2.3+z*2.9)*Math.cos(z*1.9-x*1.3);

// ---- the shape of a person. Modelled with the arms held out, so that armpits are cut cleanly
const OUT=.72,SX=.19,SY=1.4,U=[Math.sin(OUT),-Math.cos(OUT)],HIP=.88;
const along=(e,d)=>[e*(SX+U[0]*d),SY+U[1]*d,0];
// how much each bone pulls on a point of the clothes or the skin
const B={b:0,head:1,aL:2,eL:3,aR:4,eR:5,lL:6,kL:7,lR:8,kR:9,cape:10,spine:11,fL:12,fR:13,wL:14,wR:15};
function pull(x,y,z){const e=x<0?-1:1,ax=Math.abs(x),t=(ax-SX)*U[0]+(y-SY)*U[1],off=Math.hypot((ax-SX)*U[1]*-1+(y-SY)*U[0]*1,z*.8),o=[];
 // distance to the side of the ribs decides where the shoulder ends and the chest begins
 const rib=Math.hypot(Math.max(0,ax-.075),z*.9)-.1+Math.max(0,y-1.36)*.35,arm=(y>.95||ax>.36)&&t>-.06?smooth(-.035,.06,rib-(off-.055)*.9+.01)*smooth(-.05,.055,t):0;let rest=1-arm;
 if(arm>0){const f=smooth(.215,.335,t);o.push([e<0?2:4,arm*(1-f)],[e<0?3:5,arm*f])}
 const neck=smooth(1.47,1.57,y)*rest;if(neck>0){o.push([1,neck]);rest-=neck}
 const leg=smooth(HIP+.06,HIP-.2,y)*rest*.86;if(leg>0){const s=smooth(-.09,.09,x),k=smooth(.56,.42,y)*0;o.push([6,leg*(1-s)],[8,leg*s]);rest-=leg}
 o.push([0,rest]);return o}
const legPull=(x,y)=>{const e=x<0?6:8,l=smooth(HIP+.09,HIP-.07,y),k=smooth(.55,.41,y),s=y>.7?smooth(-.03,.03,Math.abs(x)):1;return[[0,1-l],[e,l*(1-k)*(.5+.5*s)],[14-e,l*(1-k)*(.5-.5*s)],[e+1,l*k]]};
const weigh=(s,f)=>{s.ws=[];for(let i=0;i<s.p.length;i+=3)s.ws.push(f(s.p[i],s.p[i+1],s.p[i+2]));return s};
// folds that gather at the belt, the elbow and the armpit
const creases=(x,y,z)=>{const t=(Math.abs(x)-SX)*U[0]+(y-SY)*U[1],a=Math.atan2(x,z);let h=0;if(Math.abs(x)>.2&&y>.95){const w=Math.exp(-(((t-.275)/.09)**2))+.55*Math.exp(-(((t-.04)/.07)**2))+.35;h+=.0021*w*Math.sin(t*62+Math.atan2(z,y-SY)*.8+Math.sin(z*30+t*9)*1.4)}else if(y>.98){const w=Math.exp(-(((y-1.04)/.07)**2))+.3*Math.exp(-(((y-1.3)/.08)**2));h+=.0042*w*Math.sin(a*11+y*16+Math.sin(y*30))+.0024*Math.sin(y*46+a*3)*smooth(1.42,1.2,y)}return h};
const skirt=(y0,y1,r0,r1,sz,k,amp)=>(x,y,z)=>{const t=clamp((y0-y)/(y0-y1),0,1.2),a=Math.atan2(x,z/sz),r=r0+(r1-r0)*Math.pow(t,.8)+amp*t*(Math.sin(a*k+Math.sin(a*3)*.8)+.4*Math.sin(a*k*2.1+1)),d=(Math.hypot(x,z/sz)-r)*sz*.93;return Math.max(d,y1-y+.012*Math.sin(a*5),y-y0-.04)};
function torso(c,g=0,sleeve=1,loose=0){c.add(limb([-.052,1.285,.006],[.052,1.285,.006],.126+g,.126+g,.8),0).add(limb([0,1.02,0],[0,1.2,0],.137+g,.142+g,.76),.09).add(limb([-.12,1.403,-.008],[.12,1.403,-.008],.058+g,.058+g),.075).add(limb([0,1.4,-.006],[0,1.5,-.004],.066+g*.5,.056+g*.5),.05).add(ell(0,.97,0,.163+g,.09+g,.122+g),.07).both(e=>ell(e*.062,1.33,.066,.07+g,.055+g,.045+g),.06);
 if(sleeve)for(const e of[-1,1])c.add(limb(along(e,-.005),along(e,.13),0+.057+g+loose*.3,.05+g+loose*.4),.055).add(limb(along(e,.12),along(e,.275),.05+g+loose*.4,.044+g+loose*.5),.03).add(limb(along(e,.275),along(e,.5*sleeve+.02),.045+g+loose*.5,.039+g+loose*1.25),.03);return c}
const LO=[-.74,0,-.45],HI=[.74,1.56,.45];
const short=o=>!o.robe&&!o.mail&&!o.pads&&!!o.sleeve&&o.sleeve!==o.top;
const top=o=>once('top'+[o.robe,o.rag?1:0,short(o)],()=>{const c=torso(new Clay(),0,1,o.robe?.028:.004);if(o.robe)c.add(skirt(1.02,o.rag?.1:.025,.15,.29,.86,11,o.rag?.03:.022),.05);else c.add(skirt(1.01,.56,.15,.235,.82,9,o.rag?.022:.014),.05);for(const e of[-1,1]){const w=along(e,o.robe?.6:.56);c.cut(orb(w[0],w[1],0,o.robe?.07:.035),.012)}
 if(short(o))for(const e of[-1,1]){const f=limb(along(e,.0),along(e,.13),.064,.07);c.add((x,y,z)=>Math.max(f(x,y,z),(Math.abs(x)-SX)*U[0]+(y-SY)*U[1]-.115),.006)}
 // the collar opens at the throat
 c.cut(limb([0,1.52,.02],[0,1.62,.04],.05,.075),.012).cut(limb([0,1.47,.1],[0,1.52,.06],.012,.03),.02).press(creases);return weigh(c.skin(LO,HI,.0185),pull)});
const legs=once('legs',()=>{const c=new Clay();c.add(ell(0,.93,0,.135,.1,.105),0);for(const e of[-1,1])c.add(limb([e*.082,.87,0],[e*.092,.5,.006],.083,.057),.04).add(limb([e*.092,.5,.004],[e*.094,.3,-.014],.056,.056),.03).add(limb([e*.094,.3,-.014],[e*.095,.1,-.012],.056,.043),.03);c.press((x,y,z)=>y>.4?.003*Math.sin(y*70+Math.atan2(x,z)*3)*(Math.exp(-(((y-.5)/.07)**2))+.3):0);return weigh(c.skin([-.24,.05,-.2],[.24,1.06,.22],.0165),legPull)});
const boots=once('boots',()=>{const c=new Clay();for(const e of[-1,1]){const x=e*.095;c.add(limb([x,.37,-.012],[x,.13,-.014],.067,.052),0).add(limb([x,.35,-.012],[x,.375,-.012],.074,.077),.012).add(limb([x,.075,-.03],[x,.058,.09],.05,.043),.035).add(ell(x,.05,.125,.046,.036,.055),.03).cut(orb(x,.42,-.012,.06),.008).cut((X,Y)=>Y-.03,.004).add(limb([x,.024,-.045],[x,.024,.135],.042,.044,1),.004)}c.keep((X,Y)=>.008-Y,.004).press((x,y,z)=>.0032*Math.sin(y*88+z*16)*Math.exp(-(((y-.17)/.07)**2)));return weigh(c.skin([-.2,0,-.12],[.2,.44,.22],.0135),(x)=>[[x<0?7:9,1]])});
// a hand, half closed as if about to take hold of something. It hangs below a wrist at the origin; the palm faces +x
const hand=once('hand',()=>{const c=new Clay();c.add(limb([0,.05,0],[0,-.01,0],.026,.024,1.2),0).add(limb([-.002,-.03,.018],[0,-.07,.022],.017,.0165),.02).add(limb([-.002,-.03,-.016],[0,-.068,-.022],.017,.015),.02).add(ell(-.001,-.05,0,.016,.034,.034),.015);
 const F=[[.031,.034,1],[.011,.039,1.06],[-.01,.036,1.02],[-.029,.028,.86]];for(const[z,l,s]of F){const a=[.0,-.078,z*.92],b=[.008,-.078-l*.9,z],d=[.03,-.078-l*1.28,z*.96],f=[.047,-.078-l*.98,z*.93];c.add(limb(a,b,.0094*s,.0088*s),.008).add(limb(b,d,.0088*s,.008*s),.003).add(limb(d,f,.008*s,.0068*s),.003)}
 c.add(limb([.004,-.03,.026],[.02,-.055,.049],.0125,.0105),.014).add(limb([.02,-.055,.049],[.037,-.077,.046],.0102,.0078),.004);return c.skin([-.04,-.15,-.06],[.075,.07,.075],.007,.025)});

// ---- a face
function headClay(o){if(o.broad)return broadHead(o);const j=1+((o.jaw||1)-1)*.38,n=o.nose||1,g=o.gaunt?1:0,k=o.child?1:0,w=o.stern?.003:0,c=new Clay(),fem=o.long&&!o.beard||k?1:0;
 c.add(ell(0,.036,-.014,.0785,.098,.098),0).add(ell(0,-.018,.03,.062-g*.003,.09,.0655),.04).add(ell(0,-.086,.042,(.037-fem*.004)*j,.034,.041),.05).both(e=>orb(e*(.044-fem*.004)*j,-.062,.004,.018),.05).add(orb(0,-.108-.004*(j-1)+k*.012,.0665,.0165*(.6+.4*j)-fem*.002),.028);
 c.both(e=>ell(e*.05,-.019,.056,.018,.013,.018),.03).add(limb([-.044,.034,.0705],[.044,.034,.0705],.0115+w-fem*.002,.0115+w-fem*.002),.022).add(ell(0,.075,.05,.055,.045,.04),.03);
if(!g)c.both(e=>ell(e*.044,-.047,.034,.0235,.036,.032),.03);
 c.cutBoth(e=>ell(e*.0325,.006,.1035,.02,.0125,.0165),.02);if(g)c.cutBoth(e=>ell(e*.06,-.052,.062,.014,.024,.014),.024);
 // a soft muzzle; the lips are then laid along whatever curve it has
 c.add(ell(0,-.064,.066,.032,.026,.027),.028);const z=(x,y)=>{let q=.16;for(let i=0;i<40;i++)q-=c.at(x,y,q)*.8;return q};
 // eyelids, open in the middle
 const ez=z(.0325,.0045)-.0085;c.eye=ez;c.both(e=>{const s=orb(e*.0325,.0045,ez,.0158),cx=e*.0325;return(x,y,q)=>{const u=(x-cx)/.0132,h=Math.sqrt(Math.max(1-u*u,.0001)),t=y-.0045+e*(x-cx)*-.1;return Math.max(s(x,y,q),Math.min(t+.0046*h,.0062*(k?1.25:1)*h-t))}},.0055);
 const nz=z(0,.0),nl=.0018*(n-1)*8;c.add(limb([0,.026,nz-.006],[0,-.017,nz+.0065+nl],.0068,.0082*Math.sqrt(n)),.014).add(ell(0,-.0245,nz+.0075+nl,.0102*Math.sqrt(n),.0092*n,.0108),.009).both(e=>ell(e*.0108*Math.sqrt(n),-.0275,nz+.0005,.0064,.0064,.0095),.008).cutBoth(e=>ell(e*.0058,-.0365,nz+.0075+nl*.5,.003,.003,.0045),.004);
 const L=(x,y,d,q,r2=q)=>[x,y,z(x,y)+d],m=-.0635,W=.0225;
 // lips are too small for the simple copy to hold, so it leaves them out and has a line instead (see brows)
 if(fine.value<=1){for(const e of[-1,1]){c.add(limb(L(e*W*.96,m+.0006,-.0045),L(e*.0045,m+.0058,-.0012),.0026,.0046),.006).add(limb(L(e*W*.8,m-.0045,-.003),L(0,m-.0072,-.001),.0032,.0054),.006)}
 const Z=[0,.5,1].map(t=>z(t*W,m));for(const e of[-1,1])for(let i=0;i<2;i++)c.cut(limb([e*W*i/2,m-.0003*i,Z[i]+.0004],[e*W*(i+1)/2,m-.0003*(i+1),Z[i+1]+.0004],.0014,.0014),.003)}
 for(const e of[-1,1])c.add(ell(e*.0815,-.004,-.012,.0095,.03,.0185),.01).cut(ell(e*.092,-.001,-.007,.0055,.019,.0105),.008).add(limb([e*.083,-.025,-.004],[e*.0815,-.032,-.001],.006,.005),.006);
 return c.add(limb([0,-.06,-.018],[0,-.2,-.028],.046-fem*.005,.052-fem*.005),.032).both(e=>limb([e*.05,-.05,-.018],[e*.014,-.2,.012],.011,.01),.02)}
// a broad, full face: wide cheeks and jaw, a soft chin, a wide nose, full lips and calm, slightly hooded eyes
function broadHead(o){const c=new Clay();c.add(ell(0,.036,-.014,.0795,.098,.098),0).add(ell(0,-.016,.026,.0672,.09,.0675),.04).add(ell(0,-.091,.043,.041,.031,.04),.05).both(e=>orb(e*.0465,-.067,.008,.0215),.05).add(ell(0,-.108,.03,.05,.02,.042),.035);
 c.both(e=>ell(e*.053,-.018,.055,.0185,.015,.018),.032).add(limb([-.046,.027,.0705],[.046,.027,.0705],.0125,.0125),.024).add(ell(0,.068,.05,.058,.045,.04),.03).both(e=>ell(e*.0455,-.046,.036,.025,.036,.033),.034);
 c.cutBoth(e=>ell(e*.0325,.004,.1045,.02,.0105,.0155),.02).add(ell(0,-.064,.066,.034,.026,.027),.028);const z=(x,y)=>{let q=.16;for(let i=0;i<40;i++)q-=c.at(x,y,q)*.8;return q};
 const ez=z(.0325,.0045)-.0085;c.eye=ez;c.both(e=>{const s=orb(e*.0325,.0045,ez,.0159),cx=e*.0325;return(x,y,q)=>{const u=(x-cx)/.0137,h=Math.sqrt(Math.max(1-u*u,.0001)),t=y-.0042+e*(x-cx)*.03;return Math.max(s(x,y,q),Math.min(t+.0042*h,.0043*h-t))}},.0055);
 // the nose: a low, straight bridge that widens to a rounded tip and broad wings
 const nz=z(0,.0);c.add(limb([0,.024,nz-.0065],[0,-.018,nz+.005],.0082,.0108),.016).add(ell(0,-.0268,nz+.0072,.0138,.0098,.0112),.011).both(e=>ell(e*.0172,-.0295,nz+.0003,.0084,.0078,.0108),.009).cutBoth(e=>ell(e*.0078,-.0388,nz+.0072,.0042,.003,.005),.004);
 const L=(x,y,d)=>[x,y,z(x,y)+d],m=-.0625,W=.0268;
 if(fine.value<=1){for(const e of[-1,1]){c.add(limb(L(e*W*.96,m+.0004,-.0045),L(e*.0062,m+.0056,-.0030),.0028,.0050),.006).add(limb(L(e*W*.8,m-.0046,-.0035),L(e*.003,m-.0078,-.0034),.0034,.0062),.006)}
 const Z=[0,.5,1].map(t=>z(t*W,m));for(const e of[-1,1])for(let i=0;i<2;i++)c.cut(limb([e*W*i/2,m-.0002*i,Z[i]+.0004],[e*W*(i+1)/2,m-.0002*(i+1),Z[i+1]+.0004],.0014,.0014),.003)}
 for(const e of[-1,1])c.add(ell(e*.0862,-.004,-.012,.0098,.031,.0185),.01).cut(ell(e*.0968,-.001,-.007,.0055,.019,.0105),.008).add(limb([e*.0875,-.026,-.004],[e*.086,-.034,-.001],.0065,.0055),.006);
 return c.add(limb([0,-.06,-.018],[0,-.2,-.028],.056,.062),.034).both(e=>limb([e*.056,-.05,-.018],[e*.016,-.2,.014],.012,.011),.022)}
const plain=o=>fine.value>1?{broad:o.broad,scruff:o.scruff,style:o.style,long:o.long,beard:o.beard,child:o.child,gaunt:o.gaunt,hair:o.hair}:o;
const face=o=>once('face'+[o.broad,plain(o).jaw,plain(o).nose,o.gaunt,plain(o).stern,o.child,!!o.long,!!o.beard],()=>{const c=headClay(plain(o)),f=c.face(92,70,{y0:.012,top:.2,low:-.205,z:-.004});f.eye=c.eye;return f});
const G2=(x,y,a,b,s,t)=>Math.exp(-(((x-a)/s)**2+((y-b)/t)**2));
function flesh(o,sk){const lip=mixc(sk,o.gaunt?0x6a5a5a:0x9a4540,.5),rose=mixc(sk,0xc0604c,.4),dark=mixc(sk,0x2a1a18,.5),hair=o.beard||(o.stubble?0x33261f:0),broad=!!o.broad,scalp=(o.hair||0x4a3a30),far=fine.value>1;return(x,y,z,ny,nz)=>{const ax=Math.abs(x);col.set(sk);
 if(z>.03){const l=broad?Math.max(G2(x,y,0,-.0563,.022,.0044),G2(x,y,0,-.0708,.0185,.0056)):Math.max(G2(x,y,0,-.0585,.0185,.0042),G2(x,y,0,-.0705,.0155,.0048));col.lerp(mixTo.set(rose),.75*G2(ax,y,.045,-.028,.02,.017)+.6*G2(x,y,0,-.026,.013,.012));col.lerp(mixTo.set(dark),.42*G2(ax,y,.0335,.013,.017,.0075)+.25*G2(ax,y,.0335,-.013,.015,.004)+(o.gaunt?.25:0)*G2(ax,y,.05,-.05,.015,.02)+.3*G2(ax,y,.03,-.045,.005,.012)*(o.beardL?0:1)*(o.nose>1.2?1:.4));col.lerp(mixTo.set(lip),clamp(l*1.15,0,.85)*(far?.55:1));if(!far)col.lerp(mixTo.set(0x3a1a18),.7*G2(x,y,0,-.0637,.022,.0013))}
 else col.lerp(mixTo.set(rose),.5*G2(ax,y,.09,0,.01,.03));
 // the shadow a short beard leaves on the skin
 if(o.scruff){const m=scruffy(x,y,z);col.lerp(mixTo.set(o.scruff),m*(far?.62:.5))}
 if(hair&&y<-.03){const m=smooth(-.03,-.055,y-Math.max(0,.03-z)*.5)*smooth(-.17,-.125,y)*(1-.9*Math.max(G2(x,y,0,-.0575,.018,.005),G2(x,y,0,-.0705,.014,.006)))*(z>-.02?1:0);col.lerp(mixTo.set(hair),m*(o.beard?.8:.34))}
 if(o.hair&&!o.bald&&y>-.09){const line=hairline(x,z,recede(o),o.style);col.lerp(mixTo.set(scalp).multiplyScalar(.6),.92*smooth(line-.007,line+.01,y))}return col}}

// lid: something sits on top of the hair. hid: the hair is out of sight altogether. more: pieces of clothing added by other files, see clothes.js
const lid=o=>o.hat||o.turban,hid=o=>!!(o.hood||o.helm||o.scarf||o.casque),more=[];
const MOLES=[[.001,-.004,.0009],[-.0105,-.001,.0007],[.0175,.036,.0007],[-.034,-.017,.0008],[.03,-.024,.0006]];
// where a short beard grows, 0 to 1: along the jaw, over the chin and under it, thin on the cheeks, bare beside the mouth and below the lip
function scruffy(x,y,z){const ax=Math.abs(x),line=-.045-.05*smooth(.062,.02,ax)+.05*smooth(.045,-.01,z),j=smooth(line+.012,line-.016,y)*smooth(-.165,-.13,y)*smooth(-.035,-.008,z),chin=G2(ax,y,0,-.1,.03,.0135)*(z>.03?1:0),bare=z>.03?Math.max(G2(x,y,0,-.0795,.012,.0055),G2(x,y,0,-.066,.031,.011)):0,tash=z>.03?lipHair(ax,y):0;return Math.max(Math.max(j,chin)*(1-bare),tash)}
const lipHair=(ax,y)=>{const t=clamp((ax-.003)/.03,0,1),c=-.0482-.0035*t-.0105*t**6;return Math.exp(-(((y-c)/.0042)**2))*smooth(.001,.006,ax)*smooth(.036,.029,ax)};

// ---- hair: many tapering locks that lie along the skull and then fall
function lock(k,pts,w,th,c){const n=pts.length,S=6,p=[],nn=[],cc=[],A=new T.Vector3(),N=new T.Vector3(),X=new T.Vector3(),q=new T.Color();for(let i=0;i<n;i++){const P=pts[i],a=pts[Math.max(0,i-1)].p,b=pts[Math.min(n-1,i+1)].p;A.subVectors(b,a).normalize();N.copy(P.n);X.crossVectors(A,N).normalize();N.crossVectors(X,A).normalize();const t=i/(n-1),r=w*Math.pow(Math.sin(PI*(.07+.88*t)),.7);for(let j=0;j<S;j++){const f=j/S*2*PI,u=Math.cos(f),v=Math.sin(f);p.push(P.p.clone().addScaledVector(X,u*r).addScaledVector(N,v*th*(r/w)));nn.push(new T.Vector3().addScaledVector(X,u*.6).addScaledVector(N,v).normalize());q.set(c).multiplyScalar((.62+.55*t)*(.82+.3*Math.max(0,v)));cc.push([q.r,q.g,q.b])}}
 // points shared between their triangles, where the shape can take them
 if(k.ix){const b=k.p.length/3;for(let i=0;i<p.length;i++){k.p.push(p[i].x,p[i].y,p[i].z);k.n.push(nn[i].x,nn[i].y,nn[i].z);k.c.push(...cc[i])}for(let i=0;i<n-1;i++)for(let j=0;j<S;j++){const a=b+i*S+j,e=b+i*S+(j+1)%S;k.ix.push(a,a+S,e,e,a+S,e+S)}return}
 for(let i=0;i<n-1;i++)for(let j=0;j<S;j++){const a=i*S+j,b=i*S+(j+1)%S,d=a+S,e=b+S;for(const v of[a,d,b,b,d,e]){k.p.push(p[v].x,p[v].y,p[v].z);k.n.push(nn[v].x,nn[v].y,nn[v].z);k.c.push(...cc[v])}}}
// where the hair begins, as a height for each direction seen from above: high over the brow, down past the temple and round the ear to the nape
const EVEN=[[0,.086],[.42,.087],[.75,.07],[1.0,.04],[1.22,.02],[1.5,.01],[1.72,.012],[1.95,-.022],[2.4,-.066],[3.15,-.078]];
// a full head of curls comes a little lower on the brow, lies over the top of the ears and runs down to the nape
const LOW=[[0,.0765],[.42,.0765],[.7,.066],[.95,.04],[1.13,.017],[1.27,.008],[1.42,.03],[1.72,.03],[1.88,-.002],[2.05,-.05],[2.35,-.09],[3.15,-.105]];
function hairline(x,z,back=0,style){const LINE=style==='mop'?LOW:EVEN;const a=Math.abs(Math.atan2(x,z+.014));let i=1;while(i<LINE.length-1&&LINE[i][0]<a)i++;const[p,q]=[LINE[i-1],LINE[i]],t=clamp((a-p[0])/(q[0]-p[0]),0,1);return p[1]+(q[1]-p[1])*t*t*(3-2*t)+back*Math.max(0,1-a/1.15)*(1+.35*Math.sin(a*4))}
// how it is worn. A look may name one; otherwise it follows from the colours somebody wears, so that they always have the same head of hair
const LONG=['loose','bun','tail','braid','loose','wavy'],SHORT=['crop','swept','part','curly','crop','part'];
const styleOf=o=>o.style||(lid(o)||o.hood?(o.long?'loose':'part'):(o.long?LONG:SHORT)[(Math.abs(Math.sin((o.top||1)*.37+(o.hair||1)*.013+(o.leg||o.skirt||3)*.71))*997|0)%6]);
const old=o=>{const c=o.hair||0,r=c>>16&255,g=c>>8&255,b=c&255;return!o.long&&!o.child&&r-b<26&&r>110&&g>90},recede=o=>old(o)?.03:0;
const BULK={crop:.0095,swept:.012,part:.012,curly:.018,mop:.0115,loose:.0115,wavy:.014,bun:.0085,tail:.0085,braid:.0085},KNOT={bun:[0,.012,-.142],tail:[0,.05,-.135],braid:[0,-.03,-.112]};
const scalpOf=()=>new Clay().add(ell(0,.036,-.014,.0785,.098,.098),0).add(ell(0,-.03,-.04,.066,.066,.062),.035).add(ell(0,.075,.05,.055,.045,.04),.03).add(limb([0,-.06,-.024],[0,-.2,-.05],.046,.052),.03);
function hairMass(o){const st=styleOf(o),B=lid(o)?.005:BULK[st],K=KNOT[st],L=st==='loose'||st==='wavy',s=scalpOf(),back=recede(o),c=new Clay().add((x,y,z)=>{const l=hairline(x,z,back,st),h=smooth(l-.002,l+(st==='mop'?.02:.034),y);return s.at(x,y,z)-(-.021+(B+.021)*h+.004*smooth(.06,.13,y)*h)},0);
 if(L)c.add(limb([0,-.03,-.07],[0,-.24,-.105],.066,.036,.6),.03).both(e=>limb([e*.07,-.005,-.045],[e*.066,-.16,-.05],.018,.012),.03);
 if(st==='mop')c.add(ell(0,-.022,-.082,.07,.066,.042),.04).add(ell(0,.105,.0,.062,.035,.075),.04);
 if(st==='bun')c.add(ell(...K,.036,.034,.03),.012).press((x,y,z)=>{const X=x-K[0],Y=y-K[1],d=Math.hypot(X,Y);return z<-.12?.0035*Math.sin(Math.atan2(Y,X)+d*230):0});
 if(st==='tail')c.add(limb([0,.05,-.125],[0,.035,-.16],.012,.017),.01).add(limb([0,.035,-.16],[0,-.17,-.15],.021,.008,.7),.012);
 if(st==='braid')for(let i=0;i<8;i++){const y=-.045-i*.031,w=.0175-i*.0012;for(const e of[-1,1])c.add(limb([e*w*.95,y+.012,-.112-i*.0012],[-e*w*.35,y-.012,-.122-i*.0012],w*.72,w*.55),i?.002:.012)}
 return c.press((x,y,z)=>{if(y<-.02&&st==='braid')return 0;const a=Math.atan2(x-.012,z+.05),d=Math.hypot(x-.012,z+.05,(y-.12)*.6);if(st==='curly'||st==='mop')return .0035*Math.sin(x*150)*Math.sin(y*150+x*40)*Math.sin(z*150);return K?.0018*Math.sin(a*30):.0018*Math.sin(a*34+Math.sin(d*50+a*5)*1.3)*smooth(.01,.05,d)}).skin([-.12,L?-.3:st==='braid'?-.32:st==='tail'?-.2:-.13,-.2],[.12,.18,.12],.0066)}
function beardMass(o){const h=headClay(o),L=o.beardL||.2;return new Clay().add((x,y,z)=>h.at(x,y,z)-.0085*smooth(-.03,-.055,y),0).add(ell(0,-.1,.055,.05,.04,.042),.03).add(limb([0,-.11,.052],[0,-.11-L*.42,.062],.042,.011,.62),.03).keep((x,y,z)=>Math.max(y+.036+Math.max(0,.035-Math.abs(x))*.55,-.005-z,-.13-L-y),.008).cut(ell(0,-.0645,.12,.0265,.0085,.05),.004).press((x,y,z)=>.0028*Math.sin(x*190+Math.sin(y*60)*1.4)+.0018*Math.sin(x*410+y*50)).skin([-.1,-.13-L*.6,-.02],[.1,-.02,.14],.0062)}
const tone=(c,f)=>{const q=new T.Color(c).multiplyScalar(f);q.r=Math.min(q.r,1);q.g=Math.min(q.g,1);q.b=Math.min(q.b,1);return q};
// done a few locks at a time, so that nobody's hair holds up a frame
const combed=(o,style)=>Sculpt.go(combing(o,style));
function*combing(o,style){const k={p:[],n:[],c:[],ix:[]},hair=style==='hair',sk=hair?scalpOf():new Clay().add(ell(0,.036,-.014,.0815,.101,.101),0).add(ell(0,-.018,.03,.069,.092,.069),.035).add(limb([0,-.06,-.024],[0,-.2,-.05],.05,.06),.03),c0=o.hair;let seed=7;const rnd=()=>{seed=seed*16807%2147483647;return seed/2147483647};
 const grow=(P,L,steps,flow,w,th,c,lift=.004,fall=0,curl=0)=>{const pts=[];let p=P.clone();const ph=rnd()*6;for(let i=0;i<=steps;i++){const n=new T.Vector3(...sk.normal(p.x,p.y,p.z)),d=sk.at(p.x,p.y,p.z),free=fall&&p.y<fall,l=typeof lift==='function'?lift(i/steps,p):lift*(1-.5*i/steps);if(!free||d<l)p.addScaledVector(n,l-d);const q=p.clone();if(curl){const a=ph+i*1.35;q.addScaledVector(n,curl*Math.sin(a));q.x+=curl*Math.cos(a)*.9;q.y+=curl*Math.cos(a+1)*.6}pts.push({p:q,n});const f=free&&fall>-.049?new T.Vector3(p.x*-.5,-1,.12):flow(p,n,i/steps);if(!free)f.addScaledVector(n,-f.dot(n));p.addScaledVector(f.normalize(),L/steps)}lock(k,pts,w,th,c)};
 if(hair){const st=styleOf(o),B=lid(o)?.005:BULK[st],K=KNOT[st]&&new T.Vector3(...KNOT[st]),long=st==='loose'||st==='wavy',back=recede(o),V=(x,y,z)=>new T.Vector3(x,y,z),f2=fine.value*fine.value,wide=.0068*Math.pow(fine.value,1.1),px=st==='part'?.03:.008;
  const root=(a,y)=>{const r=Math.sqrt(Math.max(.02,1-((y-.036)/.098)**2));return V(Math.sin(a)*.0785*r,y,-.014+Math.cos(a)*.098*r)},shade_=()=>tone(c0,.82+rnd()*.42);
  const dir={crop:(p,n)=>{const d=p.clone().sub(V(.012,.13,-.06));d.y-=.05;if(p.z>.02&&p.y>.06){d.x+=.09;d.y+=.02;d.z*=.55}d.x+=Math.sin(p.y*70+p.z*50)*.025;return d},
   swept:p=>V(p.x*3.2+(p.x>0?.12:-.12)*(p.z>0?1:.2),p.z<-.07?-1:-.16,p.z<-.07?-.1:-1),
   part:p=>{const e=p.x>px?1:-1;return p.y<.05||p.z<-.08?V(e*.12,-1,p.z>0?-.55:-.2):V(e*1,-.35,p.z>.03?.12:-.35)},
   curly:p=>{const d=p.clone().sub(V(0,.13,-.04));d.y-=.06;d.x+=.09*Math.sin(p.z*90+p.y*40);d.z+=.09*Math.sin(p.x*90+p.y*60);return d},
   loose:p=>{const e=p.x>px?1:-1;return p.y<.03?V(e*(p.z>-.02?.16:-.05),-1,p.z>-.02?-.42:p.z<-.1?.12:-.22):V(e*1,-.5,p.z>.04?-.28:-.5)}};dir.wavy=dir.loose;
  const lens={crop:()=>.05+rnd()*.03,swept:()=>.085+rnd()*.05,part:()=>.075+rnd()*.045,curly:()=>.05+rnd()*.03,loose:()=>.23+rnd()*.13,wavy:()=>.24+rnd()*.11}[st];
  const plant=(P,edge)=>{if(K){const d=P.distanceTo(K),L=d*(1.02+.2*smooth(.05,.2,d));grow(P,L,7,p=>K.clone().sub(p).add(V(0,P.y<0?.02:0,0)),wide*(.85+rnd()*.5),.0032,shade_(),t=>edge?.0015+(B+.002)*smooth(0,.35,t):B+.001);return}
   const L=lens()*(long?1:clamp((P.y+.105)/.15,.22,1)),s=long?9:st==='curly'?9:6,F=dir[st],up=edge?(st==='swept'?.008:.012):0;grow(P,L*(edge&&!long?st==='crop'?.8:1:1),s,F,wide*(.8+rnd()*.6),st==='curly'?.0045:.0034,shade_(),(t,p)=>edge?.001+(B+up*Math.sin(Math.min(1,t*1.6)*PI)*(st==='part'||st==='swept'?1:.5))*smooth(0,.3,t):B+.0015+.002*rnd(),long?-.05:-.045,st==='curly'?.0105:st==='wavy'?.0045:0)};
  // all over the head, then a second row along the edge of it, where the skin shows between the roots
  const N=(K?230:long?200:270)/f2|0;for(let i=0;i<N;i++){if(i%6===0)yield;const y=1-(i+.5)/N*1.75,a=i*2.39996,r=Math.sqrt(Math.max(0,1-y*y)),P=V(Math.sin(a)*r*.0785,.036+y*.098,-.014+Math.cos(a)*r*.098);if(P.y<hairline(P.x,P.z,back)+.008||P.y<(K?-.09:-.03)||lid(o)&&P.y>.075)continue;plant(P,false)}
  const E=(K?74:66)/fine.value|0;for(let i=0;i<E;i++){if(i%6===0)yield;const a=((i+rnd()*.6)/E*2-1)*(long?1.9:3.1),q=root(a,.05),y=hairline(q.x,q.z,back)+.002+rnd()*.007;if((!lid(o)||y<.07)&&(K||y>-.045))plant(root(a,y),true)}
  if(st==='bun')for(let i=0;i<30/f2;i++){const a=i*2.4,r=.008+.026*(i%6)/6;const pts=[];for(let j=0;j<=6;j++){const b=a+j*.32;pts.push({p:V(K.x+Math.cos(b)*r,K.y+Math.sin(b)*r,K.z-.031*Math.sqrt(Math.max(0,1-(r/.038)**2))-.002),n:V(Math.cos(b)*r*20,Math.sin(b)*r*20,-1).normalize()})}lock(k,pts,wide*.8,.003,shade_())}
  if(st==='tail')for(let i=0;i<34/f2+4;i++){const a=i*2.4,r=.012+.007*rnd(),pts=[],L=.17+rnd()*.07;for(let j=0;j<=8;j++){const t=j/8,w=1+1.1*Math.sin(Math.min(1,t*1.5)*PI)*.6-t*.4;pts.push({p:V(Math.cos(a)*r*w+Math.sin(t*5+a)*.003,.05-t*L+.018*Math.sin(Math.min(1,t*4)*PI),-.128-.034*Math.sin(Math.min(1,t*2.6)*PI/2)+Math.sin(a)*r*w*.8+t*.012),n:V(Math.cos(a),0,Math.sin(a))})}lock(k,pts,wide*.9,.0034,shade_())}}
 else{const L=o.beardL||.2;for(let i=0;i<170/fine.value/fine.value;i++){if(i%6===0)yield;const a=(i*.61803%1-.5)*2.5,t=(i%9)/9,P=new T.Vector3(Math.sin(a)*(.066+.006*t),-.032-.075*t*Math.cos(a*.5),.022+Math.cos(a)*.066);if(Math.abs(P.x)<.026&&P.y>-.078)P.y=-.08-t*.03;grow(P,Math.max(.034,L*.75*(.3+.7*Math.cos(a*.75))*(.55+.6*t)),6,(p,n)=>new T.Vector3(-p.x*2.2+Math.sin(p.y*50+i)*.12,-1,p.y<-.11?.18:.5),.0056+rnd()*.0035,.004,tone(o.beard,.82+rnd()*.42),.005,-.1)}
  for(const e of[-1,1])for(let i=0;i<11;i++)grow(new T.Vector3(e*(.002+i*.0027),-.0445-(i%3)*.0022,.1),.027+i*.0012,4,(p,n)=>new T.Vector3(e,-.32-i*.12,-.4),.0048,.0032,tone(o.beard,.95+rnd()*.3),.0035)}
 return geoOf(k)}
const geoOf=k=>{const g=new T.BufferGeometry();for(const[n,a]of[['position',k.p],['normal',k.n],['color',k.c]])g.setAttribute(n,new T.Float32BufferAttribute(a,3));g.setIndex(k.ix);return g};
// a head of loose curls. Each one is a small coil that stands out from the mass of the hair and drops as it goes
function*curls(o){const k={p:[],n:[],c:[],ix:[]},sk=new Clay().add(ell(0,.036,-.014,.0815,.098,.098),0).add(ell(0,-.022,-.082,.066,.062,.036),.04).add(ell(0,.105,0,.058,.032,.07),.04).add(ell(0,.075,.05,.055,.045,.04),.03).add(limb([0,-.06,-.024],[0,-.2,-.05],.05,.056),.03);let seed=11;const rnd=()=>{seed=seed*16807%2147483647;return seed/2147483647},f=fine.value,N=640/f/f|0,V=(x,y,z)=>new T.Vector3(x,y,z);
 const coil=(P,edge)=>{const n=V(...sk.normal(P.x,P.y,P.z)),d=sk.at(P.x,P.y,P.z);P.addScaledVector(n,(edge?.004:.0125+.004*rnd())-d);
  // the way it hangs: down the side of the head, forward over the brow
  const g=V(P.x*1.2,-1,P.z>.02?1.1:-.35);g.addScaledVector(n,-g.dot(n)).normalize();const s=V(0,0,0).crossVectors(n,g).normalize(),a0=rnd()*6.28,hand=rnd()<.5?-1:1,r=(.0052+.0048*rnd())*(edge?.8:1),L=(.016+.016*rnd())*(edge?.8:1),turns=1.1+rnd()*.7,S=f>1?5:8,pts=[];
  for(let i=0;i<=S;i++){const t=i/S,a=a0+hand*t*turns*6.283,q=r*(1-.25*t),u=Math.cos(a),v=Math.sin(a);pts.push({p:P.clone().addScaledVector(g,L*(t-.35)).addScaledVector(s,u*q).addScaledVector(n,v*q*.85+.0035*Math.sin(t*PI)),n:V(0,0,0).addScaledVector(s,u).addScaledVector(n,v+.35).normalize()})}
  lock(k,pts,(.0026+.0016*rnd())*(f>1?2.1:1),.0021*(f>1?1.7:1),tone(o.hair,.75+rnd()*.5))};
 for(let i=0;i<N;i++){if(i%6===0)yield;const y=1-(i+.5)/N*2.1,a=i*2.39996,r=Math.sqrt(Math.max(0,1-Math.min(1,y*y))),P=V(Math.sin(a)*Math.max(r,y<-.8?.6:0)*.0815,.036+y*.098,-.014+Math.cos(a)*Math.max(r,y<-.8?.6:0)*.098);if(P.y<hairline(P.x,P.z,0,'mop')+.007||lid(o)&&P.y>.075)continue;coil(P,false)}
 for(let i=0;i<130/f/f;i++){if(i%6===0)yield;const a=PI+(i*.61803%1-.5)*2.1,y=-.02-.09*rnd();if(y>hairline(Math.sin(a)*.08,-.014+Math.cos(a)*.098,0,'mop')+.004)coil(V(Math.sin(a)*.08,y,-.014+Math.cos(a)*.098),false)}
 // the top, where it falls forward over the brow
 if(!lid(o))for(let i=0;i<150/f/f;i++){if(i%6===0)yield;coil(V((i*.61803%1-.5)*.115,.088+.06*rnd(),.02+.075*rnd()),false)}
 const E=110/f|0;for(let i=0;i<E;i++){if(i%6===0)yield;const a=((i+rnd()*.7)/E*2-1)*PI,y=hairline(Math.sin(a)*.0815,-.014+Math.cos(a)*.098,0,'mop')+rnd()*.007,r=y<0?1:Math.sqrt(Math.max(.03,1-((y-.036)/.098)**2));if(!lid(o)||y<.07)coil(V(Math.sin(a)*.0815*r,y,-.014+Math.cos(a)*.098*r),true)}
 return geoOf(k)}
// a short beard, a light moustache and the eyebrows, hair by hair, and a few small moles
function*scruff(o){const k={p:[],n:[],c:[],ix:[]},h=headClay(o);let seed=5;const rnd=()=>{seed=seed*16807%2147483647;return seed/2147483647},V=(x,y,z)=>new T.Vector3(x,y,z),hairAt=(x,y,L,fx,fy,w)=>{let q=.16;for(let i=0;i<30;i++)q-=h.at(x,y,q)*.8;put(V(x,y,q),L,fx,fy,w)},put=(p,L,fx,fy,w)=>{const pts=[];for(let i=0;i<=2;i++){const n=V(...h.normal(p.x,p.y,p.z)),d=h.at(p.x,p.y,p.z);p.addScaledVector(n,.0006+.0011*i/2-d);pts.push({p:p.clone(),n});const f=V(fx,fy,p.z>.03?.1:.5);f.addScaledVector(n,-f.dot(n)).normalize();p.addScaledVector(f,L/2)}lock(k,pts,w,.0006,tone(o.scruff,.8+rnd()*.7))};
 // down the side of the face, along the jaw and round under the chin
 for(let i=0;i<2000;i++){if(i%8===0)yield;const a=(rnd()*2-1)*2.1,y=-.03-rnd()*.1;let r=.16;const s=Math.sin(a),c=Math.cos(a);for(let j=0;j<26;j++)r-=h.at(s*r,y,.004+c*r)*.8;const x=s*r,z=.004+c*r;if(rnd()>scruffy(x,y,z)*.8||lipHair(Math.abs(x),y)>.3&&z>.05)continue;put(V(x,y,z),.0038+rnd()*.0035,x*2+(rnd()-.5)*.9,-1,.0005)}
 for(const e of[-1,1])for(let i=0;i<115;i++){if(i%8===0)yield;const t=Math.pow(rnd(),.85),x=.0045+.0275*t,y=-.0482-.0035*t-.0105*t**6+(rnd()-.5)*.0055;hairAt(e*x,y,.0062+rnd()*.003,e*(1-.55*t*t),-.35-1.6*t*t*t,.0006)}
 if(o.broad){for(const e of[-1,1])for(let i=0;i<150;i++){if(i%8===0)yield;const t=(i+rnd())/150,u=rnd()*2-1,w=.0040*Math.min(1,.55+t*3)*(1-.72*smooth(.45,1,t));hairAt(e*(.0135+t*.037),.0222+Math.sin(t*2.4)*.0030-Math.max(0,t-.65)*.007+u*w,.0055+rnd()*.0025,e,.5*(1-t*1.9)-u*.35,.00062)}
  for(const[x,y,q]of MOLES)hairAt(x-q,y,q*2,1,0,q)}
 return geoOf(k)}
function brows(o){const strokes=o.scruff&&o.broad&&fine.value<=1;const cl=headClay(o),zs=(x,y)=>{let q=.16;for(let i=0;i<40;i++)q-=cl.at(x,y,q)*.8;return q};const k={p:[],n:[],c:[],ix:[]},c=o.beard||o.hair||0x3a2c24,s=o.stern?.0035:-.001,W=o.broad;for(const e of[-1,1]){const at=t=>{const x=e*(.013+t*.038),y=W?.0218+Math.sin(t*2.4)*.0032-Math.max(0,t-.65)*.007:.0285+Math.sin(t*2.5)*.0055-(1-t)*s*1.6;return new T.Vector3(x,y,zs(x,y)+.0012)};const pts=[];for(let i=0;i<=11;i++)pts.push({p:at(i/11),n:new T.Vector3(e*.35*i/11,.15,1).normalize()});if(!strokes)lock(k,pts,W?.0040:.0036*(o.long?.7:1),.0018,tone(c,W?1:.75));
  // a line of lashes along the upper lid, which is what gives an eye its shape from across a street
  const lash=[],ez=cl.eye;for(let i=0;i<=8;i++){const u=i/4-1,x=e*.0325+u*.0136,h=Math.sqrt(Math.max(0,1-u*u*.92)),y=.0045+(W?.0049:.0068)*h*(o.child?1.2:1)+u*.0136*.1*1;lash.push({p:new T.Vector3(x,y,Math.max(zs(x,y)+.0006,ez+Math.sqrt(Math.max(0,.0149**2-(x-e*.0325)**2-(y-.0045)**2)))),n:new T.Vector3(u*.4,.3,1).normalize()})}lock(k,lash,o.long?.0017:.0012,.0009,tone(0x2a1c18,1))}
 // full lips meet in a soft dark line
 if(strokes){const m=[];for(let i=0;i<=12;i++){const u=i/6-1,x=u*.0245,y=-.0628+.0011*Math.cos(u*6.5)*(1-u*u)+.0006*u*u;m.push({p:new T.Vector3(x,y,zs(x,y)+.0002),n:new T.Vector3(u*.5,0,1).normalize()})}lock(k,m,.0009,.0007,tone(0x54281f,1))}
 // from further off the mouth is only a line, but it has to be a line
 if(fine.value>1){const m=[];for(let i=0;i<=6;i++){const u=i/3-1,x=u*.021,y=-.0632-.0012*u*u;m.push({p:new T.Vector3(x,y,zs(x,y)+.0022),n:new T.Vector3(u*.5,0,1).normalize()})}lock(k,m,.0019,.0012,tone(0x6a332c,1))}
 const g=new T.BufferGeometry();for(const[n,a]of[['position',k.p],['normal',k.n],['color',k.c]])g.setAttribute(n,new T.Float32BufferAttribute(a,3));g.setIndex(k.ix);return g}

// ---- the whole person. o: colours and clothes, as before
const thin=()=>fine.value>1?1.55:1; // beaten sheets need small stitches, or they tear

function person(o){const root=new T.Group(),b=bone(root,0,0,0),robe=!!o.robe,lea=0x4a3324,HY=1.665,hs=1.13;let sk,sl,trim;const read=()=>{sk=o.skin||0xb58c6e;sl=o.sleeve||o.top;trim=o.trim||mixc(o.top,0xc9b485,.38)};read();
 const spine=bone(b,0,1,0),head=bone(spine,0,HY-1,.008),arm=e=>{const a=bone(spine,e*SX,SY-1,0);a.rotation.z=e*OUT;const f=bone(a,0,-.275,0),w=bone(f,0,-.25,0);return[a,f,w]},[aL,eL,wL]=arm(-1),[aR,eR,wR]=arm(1),leg=e=>{const l=bone(b,e*.095,HIP,0),k=bone(l,0,-.4,0),f=bone(k,0,-.4,0);return[l,k,f]},[lL,kL,fL]=leg(-1),[lR,kR,fR]=leg(1),cape=bone(spine,0,.44,-.09),hem=bone(cape,0,-.5,-.12),hem2=bone(hem,0,-.41,-.04);
 root.updateMatrixWorld(true);
 // the back bends above the belt, and the foot at the ankle
 const bends=(l,y)=>{const o=[];for(const[i,w]of l)if(i===0){const s=smooth(.97,1.17,y);o.push([0,w*(1-s)],[11,w*s])}else if(i===7||i===9){const s=smooth(.15,.07,y);o.push([i,w*(1-s)],[i===7?12:13,w*s])}else o.push([i,w]);return o};
 // everything a person wears, sewn on at the present level of detail
 const dress=()=>{const h=new Hide([b,head,aL,eL,aR,eR,lL,kL,lR,kR,cape,spine,fL,fR,wL,wR,hem,hem2],bends);const AT=(q,x=0,y=0,z=0,s=1,rz=0)=>q.matrixWorld.clone().multiply(new T.Matrix4().compose(new T.Vector3(x,y,z),new T.Quaternion().setFromEuler(new T.Euler(0,0,rz)),new T.Vector3(s,s,s)));
 const sew=(k,mt,w=0,M4)=>h.add(k.geo(),mt,null,w,M4),cloth=o.mail?M.mail:M.cloth;
 let t,vest,lg,H,hw,fall,at=0;const S=[...(o.night?[]:[
 // clothes
 ()=>{t=top(o),vest=(x,y)=>{const u=(Math.abs(x)-SX)*U[0]+(y-SY)*U[1];return u>.119&&Math.abs(x)>.17&&(y>.95||Math.abs(x)>.36)?sl:y<.99&&!robe?(o.skirt||o.top):o.top};},
 ()=>{const hid=(x,y)=>o.under!==undefined&&((Math.abs(x)-SX)*U[0]+(y-SY)*U[1]<.055||Math.abs(x)<.18||y<.95&&Math.abs(x)<.36);// what lies under a surcoat has its colour, so that nothing shows through from far off
 h.add(t,o.under===undefined?cloth:(x,y)=>hid(x,y)?M.cloth:cloth,(x,y,z)=>{if(hid(x,y))return tint(o.under,.8);const c=vest(x,y),low=robe?smooth(.0,.9,y):smooth(.55,.9,y),u=(Math.abs(x)-SX)*U[0]+(y-SY)*U[1];col.set(o.mail?o.mail:c).multiplyScalar(.74+.26*(y>1?1:low));const hem=robe?.075:.6;if(!o.rag&&!o.mail&&(y<hem&&y>(robe?.045:.575)))col.set(trim);if(!o.mail&&u>(robe?.515:.485)&&u<(robe?.55:.51)&&Math.abs(x)>.2&&(y>.95||Math.abs(x)>.36))col.set(trim);return col},pull);},
 ()=>{lg=o.leg||0x3a312a;if(!robe)h.add(legs,M.cloth,(x,y)=>tint(lg,.7+.3*smooth(.2,.8,y)),legPull);h.add(boots,M.leather,(x,y)=>tint(o.boot||lea,y>.335?1.3:y<.034?.5:.95),()=>[[0,1]]);},
 // belt, buckle, purse, buttons
 ()=>{const k=new Kit(true);k.add(lathe([[.166,.975],[.181,.982],[.181,1.022],[.166,1.03]],40,{sz:.81}),robe?(o.belt||0x7a6238):shade(lea,.95));sew(k,robe?M.cloth:M.leather);},
 ()=>{{const q=new Kit(true);q.add(bend(new T.TorusGeometry(.021,.0045,8,22),v=>{v.x*=1.15}),0xc2a45e,0,1.002,.151).add(box(.004,.03,.006),0xc2a45e,.004,1.002,.154);if(!robe&&!o.mail&&!o.plate)for(let i=0;i<5;i++)q.add(ball(.0068,10,8),0xb79c5a,0,1.09+i*.066,[.119,.122,.129,.131,.112][i]+.004,0,0,0,1,1,.6);sew(q,M.metal)}},
 ()=>{if(!robe){const p=new Clay().add(ell(.13,.925,.075,.04,.045,.027),0).add(ell(.137,.945,.086,.036,.024,.024),.004);h.add(once('purse',()=>p.skin([.06,.86,.02],[.2,1,.14],.011)),M.leather,shade(lea,1.5),0);sew(new Kit(true).add(ball(.007,8,6),0xc2a45e,.142,.93,.113),M.metal)}
 else if(!o.rag){const q=new Kit(true);for(const e of[-1,1])q.add(bend(new T.BoxGeometry(.042,.6,.008,3,14,1),v=>{v.x+=Math.sin(v.y*9)*.006;v.z+=(.3-v.y)*.13+Math.sin(v.y*11+e)*.004}),shade(o.belt||trim,.95),e*.034,.7,.145,0,0,e*.03);sew(q,M.cloth,pull)}},
 ()=>{if(o.apron)h.add(once('apron',()=>{const u=torso(new Clay(),0,0).add(skirt(1.01,.4,.15,.25,.82,9,.014),.05),c=new Clay().add((x,y,z)=>u.at(x,y,z)-.02-.012*smooth(.09,0,Math.abs(y-1.02)),0).add(ring(1.0,.17,.016,.8),.02).both(e=>limb([e*.075,1.34,.13],[e*.062,1.5,.05],.011,.011),.006).keep((x,y,z)=>-z+.035,.008).keep((x,y)=>Math.abs(x)-(y>1.05?.088+Math.max(0,1.12-y)*.9:.175),.012).keep((x,y)=>Math.max(y-1.37-(Math.abs(x)>.045?.2:0),.47-y),.01).press((x,y)=>.0025*Math.sin(x*70+y*9)*smooth(1,.6,y));return weigh(c.skin([-.26,.42,0],[.26,1.54,.3],.014),pull)}),M.leather,(x,y)=>tint(0x5a4231,.72+.28*smooth(.45,1.2,y)),pull);},
 ]),
 // cloak: two sheets of cloth with deep folds, hung from the shoulders and swung by their own bone
 ...[0,1].map(under=>()=>{if(o.cloak){const drop=(q,y)=>{const a=smooth(1.08,.74,y),b=smooth(.68,.34,y);return[[10,q*(1-a)],[16,q*a*(1-b)],[17,q*a*b]]},cw=(x,y,z)=>{const q=smooth(1.36,.95,y),s=smooth(1.15,1.4,y)*smooth(.1,.2,Math.abs(x))*.45;return[[0,(1-q)*(1-s)],[x<0?2:4,(1-q)*s],...drop(q,y)]},F=(r,d)=>v=>{const a=Math.atan2(v.x,v.z),l=smooth(1.42,.2,v.y),w=1+l*(.075*Math.sin(a*9+Math.sin(v.y*3)*.5)+.035*Math.sin(a*17+2+v.y*2))+.012*Math.sin(v.y*21+a*4)*l;v.x=v.x*w+d*Math.sin(a);v.z=v.z*w+d*Math.cos(a);if(o.rag&&v.y<.32)v.y+=Math.abs(Math.sin(a*13)+Math.sin(a*7.3))*o.rag*1.4};
  const P=[[.115,1.505],[.19,1.468],[.245,1.4],[.262,1.25],[.285,.85],[.335,.42],[.365,.16]],sheet=()=>{const g=new Kit(true).add(bend(lathe(P,!under&&o.crest?(fine.value>1?70:170):fine.value>1?44:96,{from:PI*.53,arc:PI*.94,sz:.86,n:!under&&o.crest?(fine.value>1?46:130):fine.value>1?14:40}),F(1,under?-.012:0)),0xffffff,0,0,-.012).geo();return weigh({p:g.attributes.position.array,n:g.attributes.normal.array,ix:g.index&&g.index.array},cw)};
  // everybody's cloak is cut from the same pattern, so it is only cut once
  h.add(once('cloak'+[under,o.rag||0,!under&&o.crest?1:0],sheet),M.cloth,under?()=>tint(shade(o.cloak,.62),.8):(x,y,z)=>{tint(o.cloak,.6+.4*smooth(.1,1.2,y));if(o.crest)o.crest(x,y,col);return col})}}),
 ()=>{if(o.cloak){
  const col2=new Clay().add(ring(1.475,.115,.03,.82,0,-.006),0).add(ring(1.505,.092,.022,.85,0,-.008),.03).press((x,y,z)=>.0055*Math.sin(Math.atan2(x,z)*9+y*60));h.add(once('collar',()=>weigh(col2.skin([-.2,1.4,-.18],[.2,1.56,.18],.0125),(x,y,z)=>[[0,1]])),M.cloth,shade(o.cloak,1.18),()=>[[0,1]]);if(!o.rag)sew(new Kit(true).add(ball(.019,16,12),0xc2a45e,0,1.468,.118,0,0,0,1,1,.5).add(ball(.009,12,8),mixc(trim,0x8a3040,.5),0,1.468,.127),M.metal)}},
 ()=>{if(o.fur)h.add(once('ruff',()=>weigh(new Clay().add(ring(1.485,.15,.05,.8),0).press((x,y,z)=>.013*Math.sin(Math.atan2(x,z)*23+y*70)*Math.sin(y*90+x*40)).skin([-.26,1.38,-.24],[.26,1.6,.24],.014),(x,y,z)=>[[0,1]])),M.fur,(x,y,z)=>tint(0xd8d0c4,.8+.2*Math.sin(x*60)),()=>[[0,1]]);},
 // armour is beaten out over the same chest, so it moves and sits like part of the body
 ()=>{if(o.plate||o.guard){const c=o.plate||o.guard,mt=o.plate?M.metal:M.leather;if(o.tabard===undefined)h.add(once('cuirass',()=>{const c=torso(new Clay(),.015,0);c.add((x,y,z)=>Math.max(Math.hypot(x*1.4,(z-.115)*1.1)-.02,Math.abs(y-1.23)-.13),.05).keep((x,y,z)=>Math.max(1.005-y,y-1.455+Math.max(0,.09-Math.abs(x))*.9),.008);for(const e of[-1,1]){const s=along(e,.03);c.cut(orb(s[0]+e*.02,s[1]-.01,0,.092),.008)}const line=(v,w)=>Math.exp(-((v/w)**2));c.press((x,y,z)=>.005*line(y-1.03,.008)-.004*line(y-1.055,.006)+(z>0?.0035*line(y-1.16-x*x*3,.007):.003*line(y-1.25,.008)));return weigh(c.skin([-.24,.96,-.2],[.24,1.5,.22],.0125),pull)}),mt,(x,y,z)=>tint(c,(y<1.045?1.18:1)*(.9+.1*wob(x*20,y*20,z*20))),pull);
  // overlapping skirts of plate
  if(o.tabard===undefined)h.add(once('fauld',()=>{const c=new Clay();for(let i=0;i<4;i++){const y=1.01-i*.055,r=.184+i*.017;c.add((x,Y,z)=>{const t=(y-Y)/.07;return Math.max(Math.abs(Math.hypot(x,z/.82)-(r+t*.026))-.011,Y-y-.004,y-.075-Y)*.9},.001)}return weigh(c.skin([-.3,.74,-.26],[.3,1.04,.26],.0115/thin()),pull)}),mt,(x,y,z)=>tint(c,.8+.25*((y*18.2+.18)%1)),pull)}},
 ()=>{if(o.pads)for(const e of[-1,1]){const g=once('pad'+e,()=>{const c=new Clay();for(let i=0;i<4;i++){const y=.03-i*.036,r=.09-i*.004;c.add((x,Y,z)=>{const s=ell(e*(.012+i*.006),y-.05,0,r,.085,r*1.02)(x,Y,z);return Math.max(Math.abs(s)-.0075,y-.055-Y-e*x*.12)},.002)}c.press((x,y,z)=>.002*Math.sin(y*175));return c.skin([-.14,-.15,-.13],[.14,.1,.13],.0105/thin(),.04)});h.add(g,o.plate?M.metal:M.leather,(x,y)=>tint(o.pads,.86+.24*((y*28+.3)%1+1)%1),e<0?2:4,AT(e<0?aL:aR))}},
 // hands, cuffs and bracers
 ()=>{for(const e of[-1,1]){const el=e<0?eL:eR,i=e<0?3:5,M4=AT(el,0,-.245,0);if(e>0)M4.multiply(new T.Matrix4().makeRotationY(PI));if(e>0)M4.multiply(new T.Matrix4().makeScale(1,1,-1));M4.multiply(new T.Matrix4().makeScale(1.12,1.12,1.12));const g={...hand};if(e>0){g.ix=hand.ix.slice();for(let q=0;q<g.ix.length;q+=3)[g.ix[q],g.ix[q+1]]=[g.ix[q+1],g.ix[q]]}h.add(g,o.plate?M.metal:M.skin,o.plate?shade(o.plate,.8):(x,y,z)=>{col.set(sk);return col.lerp(mixTo.set(0xb0604c),.22*smooth(-.075,-.11,y))},e<0?14:15,M4);
  const K=new Kit(true),ac=o.plate||o.mail||o.guard;if(!robe&&!o.night){K.add(lathe([[.052,-.095],[.0585,-.1],[.0575,-.15],[.0525,-.225],[.0535,-.238],[.046,-.239]],28,{n:20}),ac||shade(lea,1.05));for(const y of[-.118,-.216])K.add(new T.TorusGeometry(y<-.2?.053:.0585,.0035,7,28),ac?shade(ac,1.2):shade(lea,1.7),0,y,0,PI/2);sew(K,o.plate||o.mail?M.metal:M.leather,i,AT(el));if(!ac){const s=new Kit(true);for(let j=0;j<4;j++)s.add(cyl(.0016,.0016,.03,5),0xb09468,.057*-e,-.13-j*.024,0,PI/2,0,(j%2?.6:-.6));sew(s,M.cloth,i,AT(el))}}}},
 ()=>{if(o.plate||o.mail)for(const e of[-1,1]){if(robe)break;const g=new Kit(true);g.add(lathe([[.052,-.33],[.062,-.24],[.071,-.12],[.069,-.05]],26,{from:-PI*.55,arc:PI*1.1}),o.plate||shade(o.mail,.9),0,0,-.008).add(bend(ball(.056,18,12),v=>{v.z=Math.max(v.z,-.01)}),shade(o.plate||o.mail,1.1),0,-.005,.022,0,0,0,1,1.05,.95);sew(g,M.metal,e<0?7:9,AT(e<0?kL:kR))}},
 // the head, with its neck running down inside the collar
 ()=>{H=AT(head,0,0,0,hs),hw=(x,y)=>{const n=smooth(HY-.225,HY-.12,y);return[[1,n],[0,1-n]]};h.add(face(o),M.skin,flesh(o,sk),hw,H);},
 ()=>{{const g=new Kit(true),iris=o.iris||0x5b6a5a;for(const e of[-1,1]){if(o.eyes)continue;const X=e*.0325,ez=face(o).eye;g.add(new T.SphereGeometry(.0145,26,30).rotateX(PI/2),(x,y,z)=>{const r=Math.hypot(x,y);return tint(z>0&&r<.0034?0x050406:z>0&&r<.0078?iris:0xb4a89c,z>0&&r>.0066&&r<.0078?.34:z>0&&r<.0078?(.5+.45*Math.abs(Math.sin(Math.atan2(y,x)*9)))*(1-.35*smooth(0,.006,y)):.95-.4*smooth(.001,.007,y)-.25*smooth(.007,.012,Math.abs(x)))},X,.0045,ez).add(ball(.0011,6,5),0xffffff,X+.0028,.0078,ez+.0139)}if(!o.eyes)sew(g,M.eye,1,H)}},
 ()=>{h.add(once('brow'+[o.broad,o.beard,o.hair,plain(o).stern,plain(o).jaw,plain(o).nose,o.gaunt,o.long,o.child],()=>brows(plain(o))),M.hair,null,1,H);},
 ()=>{fall=o.long?((x,y,z)=>{const n=smooth(HY-.24,HY-.08,y);return[[1,n],[0,1-n]]}):1;if(o.hair&&!hid(o))h.add(once('hair'+[o.hair,styleOf(o),!!lid(o)],()=>styleOf(o)==='mop'?Sculpt.go(curls(o)):combed(o,'hair')),M.hair,null,fall,H)},
 ()=>{if(o.hair&&!hid(o))h.add(once('mass'+[styleOf(o),recede(o),!!lid(o)],()=>hairMass(o)),M.hair,(x,y,z)=>tint(o.hair,.62+.1*Math.sin(Math.atan2(x-.012,z+.05)*21)+.2*smooth(-.1,.15,y)),fall,H);},
 ()=>{if(o.scruff&&fine.value<=1)h.add(once('scruff'+o.scruff,()=>Sculpt.go(scruff(o))),M.hair,null,1,H)},
 ()=>{if(o.long&&(o.hood||o.helm));if(o.beard)h.add(once('beard'+[o.beard,o.beardL],()=>combed(o,'beard')),M.hair,null,1,H)},
 ()=>{if(o.beard)h.add(once('chin'+[o.beardL,plain(o).jaw,plain(o).nose,o.gaunt],()=>beardMass({...plain(o),beardL:o.beardL})),M.hair,(x,y)=>tone(o.beard,.8+.18*Math.sin(x*190+Math.sin(y*60)*1.4)),1,H);},
 ()=>{if(o.hood){h.add(once('hood'+!!o.rag,()=>{const c=new Clay().add(ell(0,.032,-.01,.112,.134,.125),0).add(limb([0,.1,-.06],[0,.12,-.16],.07,.018),.05).add(ell(0,-.12,-.02,.12,.09,.105),.06).press((x,y,z)=>.004*Math.sin(y*55+Math.atan2(x,z)*3)+.0025*Math.sin(x*70+y*30));c.cut(ell(0,-.018,.13,.07,.094,.108),.014).cut(ell(0,-.17,0,.09,.1,.09),.01);return weigh(c.skin([-.16,-.24,-.24],[.16,.2,.16],.0105),(x,y,z)=>[[1,1]])}),M.cloth,(x,y)=>tint(o.hood,.75+.25*smooth(-.15,.1,y)),(x,y)=>{const n=smooth(HY-.24,HY-.1,y);return[[1,n],[0,1-n]]},H)}},
 // a cloth tied over the nose and mouth
 ()=>{if(o.mask){h.add(once('mask',()=>{const c=new Clay().add(ell(0,-.052,.004,.087,.075,.107),0).add(limb([0,-.012,.112],[0,-.05,.118],.016,.02),.03).add(ell(0,-.1,.05,.07,.055,.06),.04).add(ell(0,-.03,-.1,.03,.022,.02),.02).add(limb([.012,-.04,-.115],[.03,-.13,-.125],.014,.006),.01).add(limb([-.01,-.04,-.115],[-.022,-.11,-.13],.013,.005),.01).keep((x,y,z)=>y+.012-(z>0?.012*(1-Math.abs(x)*9):0),.006).press((x,y,z)=>.0035*Math.sin(y*95+Math.abs(x)*50)*Math.sin(x*30+1));return c.skin([-.12,-.2,-.17],[.12,.04,.16],.0088,.03)}),M.cloth,(x,y)=>tint(o.mask,.78+.24*smooth(-.16,-.02,y)),1,H)}},
 ()=>{if(o.hat){const g=new Kit(true);g.add(bend(new T.CylinderGeometry(.1,.27,.014,56,8),v=>{const a=Math.atan2(v.x,v.z),r=Math.hypot(v.x,v.z)/.27;v.y+=Math.sin(a*2+.6)*.045*r*r-.03*r*r+.006*Math.sin(a*9)*r}),(x,y,z)=>tint(o.hat,.8+.2*Math.hypot(x,z)/.27),0,.078,-.008,.05).add(bend(new T.ConeGeometry(.108,.42,40,22),v=>{const t=(v.y+.21)/.42;v.z-=t*t*.15;v.x+=Math.sin(t*3)*.026;const w=1+.05*Math.sin(v.y*46+Math.atan2(v.x,v.z)*2)*t*(1-t)*4;v.x*=w;v.z*=w;v.y-=t*t*.05}),(x,y)=>tint(o.hat,.72+.3*smooth(-.2,.2,y)),0,.285,-.012,-.07);sew(g,M.cloth,1,H);sew(new Kit(true).add(new T.TorusGeometry(.106,.0095,10,44),o.band||0x7a6535,0,.096,-.01,PI/2+.05),M.leather,1,H);sew(new Kit(true).add(box(.027,.034,.008),0xc2a45e,.03,.098,.093),M.metal,1,H)}},
 ()=>{if(o.helm){h.add(once('helm',()=>{const c=new Clay().add(ell(0,.04,-.012,.097,.113,.114),0).add((x,y,z)=>Math.max(Math.hypot(x*1.6,0)-.012,Math.hypot(y-.04,(z+.012))-.128),.03).both(e=>ell(e*.083,-.045,.02,.017,.056,.046),.02).add(ell(0,-.05,-.075,.085,.055,.045),.03).add(limb([0,.05,.103],[0,-.03,.116],.0095,.008),.01).add(limb([-.075,.036,.072],[.075,.036,.072],.009,.009,1.5),.012).cut(ell(-.034,-.02,.115,.03,.036,.05),.005).cut(ell(.034,-.02,.115,.03,.036,.05),.005).cut(ell(0,-.105,.09,.05,.06,.06),.01).add(limb([0,.05,.103],[0,-.03,.116],.0085,.007),.006).keep((x,y)=>-.1-y,.006);c.press((x,y,z)=>.0022*Math.exp(-(((y-.047)/.006)**2)));return c.skin([-.14,-.14,-.16],[.14,.2,.16],.0082,.03)}),o.helm===0x6a4730?M.leather:M.metal,(x,y,z)=>tint(o.helm,Math.abs(x)<.014&&y>.09?1.2:y<.055&&y>.03?1.15:.95),1,H);const g=new Kit(true);for(let i=0;i<14;i++){const a=i/14*6.283;g.add(ball(.0045,8,6),shade(o.helm,1.35),Math.sin(a)*.1,.047,-.012+Math.cos(a)*.117)}sew(g,M.metal,1,H)}},
 ];
 for(const f of more)S.push(()=>f(o,{h,sew,AT,H,hw,HY,pull,sk,trim,aL,aR,eL,eR,kL,kR}));
 // carries on from the last piece it got to. A piece cut short is taken off again and done afresh
 return()=>{while(at<S.length){const lists=[h.p,h.n,h.c,h.m,h.si,h.sw,h.ix],was=lists.map(l=>l.length);try{S[at]()}catch(e){lists.forEach((l,i)=>l.length=was[i]);throw e}at++;if(slice.on&&performance.now()>slice.until)throw slice}return h.mesh(root)}};
 // seen from afar a simpler copy will do. The fine one is made the first time somebody comes close, one person at a time
 let far=null;const bones=[b,head,aL,eL,aR,eR,lL,kL,lR,kR,cape,spine,fL,fR,wL,wR,hem,hem2,root],rest=bones.map(q=>[q.position.clone(),q.quaternion.clone(),q.scale.clone()]);fine.value=1;let mesh=null,maker=null,asked=-1e9,plainer=null;
 const set=l=>bones.forEach((q,i)=>{q.position.copy(l[i][0]);q.quaternion.copy(l[i][1]);q.scale.copy(l[i][2])}),build=()=>{const now=bones.map(q=>[q.position.clone(),q.quaternion.clone(),q.scale.clone()]),turn=root.rotation.clone();set(rest);root.updateMatrixWorld(true);fine.value=1;try{mesh=(maker||=dress())();maker=null}finally{set(now);
  // a turn past side-on can be written as angles in two ways. Keep the plain one, or the person ends up facing backwards
  root.rotation.copy(turn);root.updateMatrixWorld(true)}};
 const detail=(near,now)=>{if(near&&!mesh){if(now)build();else{asked=performance.now();near=false}}if(mesh)mesh.visible=near;if(far)far.visible=!near};
 // the simpler copy is needed at once, unless whoever asked for this person said they can wait. That is kept from the start, because other clothes (dye) can come before the copy is made
 const later=o.later,base=ms=>far?true:ms?step(()=>base(),ms):(()=>{const was=fine.value;fine.value=2.4;try{const f=()=>(plainer||=dress())();far=later?atRest(f):f();plainer=null}finally{fine.value=was}return true})();if(!later)base();
 // other clothes for the same person, made in spare moments while they go on wearing the old ones (see colours.js). dye says what, dyeing does some of it and answers true when it is done
 let next=null;const atRest=f=>{const now=bones.map(q=>[q.position.clone(),q.quaternion.clone(),q.scale.clone()]),turn=root.rotation.clone();set(rest);root.updateMatrixWorld(true);try{return f()}finally{set(now);root.rotation.copy(turn);root.updateMatrixWorld(true)}};
 const dye=l=>{o={...l,s:o.s,child:o.child};read();maker=plainer=null;if(next)for(const q of[next.a,next.b])if(q){root.remove(q);q.geometry.dispose()}next={}},swap=(was,now)=>{now.visible=was.visible;root.remove(was);was.geometry.dispose();return now};
 const dyeing=ms=>!next||!far||step(()=>{const n=next;if(!n.a)atRest(()=>{fine.value=2.4;try{n.a=(n.fa||=dress())();n.a.visible=false}finally{fine.value=1}});if(mesh&&!n.b)atRest(()=>{fine.value=1;n.b=(n.fb||=dress())();n.b.visible=false});far=swap(far,n.a);if(mesh)mesh=swap(mesh,n.b);next=null},ms);
 if(o.eyes){const e=new Kit(true);for(const q of[-1,1])e.add(ball(.014,10,8),o.eyes,q*.038,.005,.1);head.add(e.mesh(glow))}
 root.scale.setScalar((o.s||1)*1.04);if(o.child)head.scale.setScalar(1.24);
 // a person facing +z has their right side at -x. The right hand holds the tool and the left arm wears the shield
 const fist=bone(wL,.022,-.08,.004),off=bone(eR,.055,-.13,.02);off.rotation.y=PI;
 const m={root,b,spine,head,aL:aR,aR:aL,eL:eR,eR:eL,wL:wR,wR:wL,rL:lR,rR:lL,sL:kR,sR:kL,fL:fR,fR:fL,cape,hem:[hem,hem2],hand:fist,off,robe,get far(){return far},base,detail,dye,dyeing,ready:()=>!!mesh,asked:()=>asked,finish:ms=>mesh?true:step(()=>{build();mesh.visible=false},ms),ph:R()*6,get tool(){return fist.children[0]}};Motion.still(m);return m}
const inner=torso(new Clay(),.001,0).add(skirt(1.02,.4,.155,.243,.82,9,.012),.05),torsoIn=(x,y,z)=>inner.at(x,y,z);
return{more,styleOf,legs,boots,torso,skirt,pull,legPull,along,person,step,once,bone,face,headClay,weigh,cache,lock,tone}})();
Models.person=Bodies.person;
