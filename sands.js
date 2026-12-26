// The lie of the desert: a second country east of the valley, reached by a pass through the mountains, with one great river running from
// north to south through the middle of it. Only the shape and the colour of the land are here. World (world.js) asks for both.
// The town, the boats and everything that grows are in desert.js.
const Sands=(()=>{const{T,clamp,smooth}=Models,PI=Math.PI,{sin,cos,hypot,abs}=Math;
const vn=(x,y)=>{const i=Math.floor(x),j=Math.floor(y),f=x-i,g=y-j,u=f*f*(3-2*f),v=g*g*(3-2*g),A=sin(i*127.1+j*311.7)*43758.5,B=sin((i+1)*127.1+j*311.7)*43758.5,C=sin(i*127.1+(j+1)*311.7)*43758.5,D=sin((i+1)*127.1+(j+1)*311.7)*43758.5;return((A-Math.floor(A))*(1-u)+(B-Math.floor(B))*u)*(1-v)+((C-Math.floor(C))*(1-u)+(D-Math.floor(D))*u)*v},mix=(a,b,k)=>a+(b-a)*k;
// ---- how big it is, where the town stands, and the way in
const MX=402,MZ=290,WIDE=142,LONG=190,TOWN={x:350,z:292,r:34,y:1};
const PASS=[[100,274],[124,280],[150,289],[176,294],[202,285],[230,280],[266,285]];
const segd=(x,z,a,b)=>{const dx=b[0]-a[0],dz=b[1]-a[1],t=clamp(((x-a[0])*dx+(z-a[1])*dz)/(dx*dx+dz*dz),0,1);return hypot(x-a[0]-dx*t,z-a[1]-dz*t)};
const pass=(x,z)=>{let m=99;for(let i=1;i<PASS.length;i++)m=Math.min(m,segd(x,z,PASS[i-1],PASS[i]));return m};
// metres past the foot of the cliffs, less than nothing inside: the desert's own bowl, and the pass
const rim=(x,z)=>{const a=(x-MX)/WIDE,b=(z-MZ)/LONG,e=hypot(a,b)||1e-6,q=(e-1)*e/hypot(a/WIDE,b/LONG);return x<300&&z>240&&z<330?Math.min(q,pass(x,z)-20-2.5*sin(x*.19+z*.05)):q};
// ---- the river: its middle, half its width, and how far a spot is from the water's edge
const nile=z=>398+15*sin(z*.0165+.4)+5*sin(z*.041+2),half=z=>11.5+1.6*sin(z*.047+1),bank=(x,z)=>abs(x-nile(z))-half(z),LEVEL=-.4;
// oases, in the same form as the pools of the valley: x, z, how far across, how deep, how high the water stands
const OASES=[{x:320,z:176,r:9,d:1.8,y:.6,name:'the Well of Doves'},{x:474,z:238,r:11,d:2,y:.6,name:'the Hidden Oasis'},{x:306,z:392,r:8,d:1.7,y:.6,name:'the Three Palms'},{x:470,z:372,r:9,d:1.8,y:.6,name:'the Salt Oasis'}];
const shore=(p,x,z)=>{const a=Math.atan2(x-p.x,z-p.z);return hypot(x-p.x,z-p.z)/(1+.13*sin(a*3+p.x)+.07*sin(a*5+p.z))-p.r};
// how green a spot is: 1 on the watered strip by the river and round an oasis, 0 out in the sand
const green=(x,z)=>{const e=bank(x,z),w=vn(x*.05,z*.05)*14;let g=smooth(24+w,13+w,e);for(const p of OASES)g=Math.max(g,smooth(12,4,shore(p,x,z)+vn(x*.2,z*.2)*4));return g};
// one long wave of sand: a slow climb on the side the wind comes from, and a steep fall on the other
const wave=u=>{const f=u-Math.floor(u);return f<.74?smooth(0,.74,f):1-smooth(.74,1,f)};
const dunes=(x,z)=>{const w=vn(x*.013+3,z*.013+8)*3.2,a=vn(x*.019+60,z*.019+2);return 6.5*vn(x*.0135+31,z*.0135+17)+(1+3.6*a)*wave(x*.041+z*.017+w)+.55*wave(x*.13-z*.07+w*2.3)};
function height(x,z){const e=bank(x,z),r=rim(x,z),t=hypot(x-TOWN.x,z-TOWN.z),out=smooth(16,58,e)*smooth(TOWN.r*.8,TOWN.r*1.7,t),track=smooth(258,300,x);
 let h=.9+.5*vn(x*.07,z*.07)+.12*sin(x*.31)*cos(z*.27);h+=out*dunes(x,z)*track+(1-track)*2.2*vn(x*.03,z*.03);
 h=mix(TOWN.y+.07*sin(x*.3)*cos(z*.27),h,smooth(TOWN.r*.72,TOWN.r*1.25,t));
 for(const p of OASES){const X=x-p.x,Z=z-p.z,R=(p.r+22)*1.2;if(X*X+Z*Z>=R*R)continue;const d=shore(p,x,z);if(d<22){h=(p.y+.5)+(h-p.y-.5)*smooth(1,22,d);h-=(p.d+.5)*smooth(2.4,-p.r*.5,d)}}
 h+=smooth(-16,0,r)*(6+2.2*sin(x*.13+1)*cos(z*.11)+1.2*sin(x*.31+z*.23))*smooth(1,16,e);
 return mix(.35,h,smooth(-.5,11,e))-3.1*smooth(1,-5,e)}
// ---- the roads, the lanes of the town, and what is paved
const ROADS=[[...PASS,[296,290],[322,291.5],[338,292],[350,292]],
 [[350,292],[351,276],[346,262]],[[350,292],[351,309],[346,324]],[[350,292],[364,292.5],[374,293]],[[351,276],[337,279],[331,291.5],[336,306],[351,309]],[[351,276],[365,280],[364,292.5],[366,305],[351,309]],
 [[346,262],[351,236],[347,206],[332,184]],[[346,324],[342,352],[326,376],[312,386]],[[374,293],[407,293],[430,288],[456,262],[466,248]],[[430,288],[452,318],[466,346],[467,361]]];
const lane=(x,z,d)=>{const t=hypot(x-TOWN.x,z-TOWN.z);if(t>40)return 0;return Math.max((1-smooth(24,31,t))*(1-smooth(1.5,2.3,d)),1-smooth(7.4,8.8,hypot(x-350,z-292)))};
// ---- colour. c is filled in; what comes back is paving, bare ground and the distance to a path, as for the valley
const k=n=>new T.Color(n),sandy=k(0x84603e),pale=k(0x957452),red=k(0x7a4c32),lush=k(0x3f5c30),crop=k(0x566836),mud=k(0x443224),flag=k(0x8a7258),track=k(0x7c5836),rock=k(0x74482c);
function tint(x,z,c,d){const g=green(x,z),e=bank(x,z),r=rim(x,z),pv=lane(x,z,d),t=hypot(x-TOWN.x,z-TOWN.z);c.copy(sandy).lerp(pale,vn(x*.03+4,z*.03)*.8).lerp(red,smooth(.5,.9,vn(x*.017+20,z*.017+6))*.45);
 const q=g*(1-smooth(TOWN.r*.95,TOWN.r*.6,t)*.75);c.lerp(vn(x*.09,z*.09)>.5?lush:crop,q*.92);let wet=e;for(const p of OASES)wet=Math.min(wet,shore(p,x,z));c.lerp(mud,1-smooth(-1,3.2,wet));c.lerp(rock,smooth(-15,-7,r)*.9);
 if(d<2.4)c.lerp(track,(1-smooth(.8,2.2,d))*.8);c.lerp(flag,pv*.92);return[c,pv,Math.max(1-q*smooth(1,4,wet),1-smooth(.7,1.9,d)),d]}
// ---- the cliffs: flat-topped, stepped, banded red and gold
function cliffs(all,rock){const A=620,B=40,p=[],ix=[],hs=[];for(let j=0;j<=B;j++)for(let i=0;i<A;i++){const t=j/B,a=i/A*PI*2,nx=cos(a)/WIDE,nz=sin(a)/LONG,nl=hypot(nx,nz),d=-4+Math.pow(t,1.35)*104,x=MX+cos(a)*WIDE+nx/nl*d,z=MZ+sin(a)*LONG+nz/nl*d,D=Math.min(d,all(x,z),x<300&&z>240&&z<330?pass(x,z)-20-2.5*sin(x*.19+z*.05):99),cut=smooth(-3,7,bank(x,z)+D*.16),u=smooth(-3,34,D);
  // broad tables of rock with steps cut in their sides
  const m=vn(x*.021+7,z*.021+3)*.62+vn(x*.055+1,z*.055+9)*.3+.16*vn(x*.17,z*.17),q=(m*u*1.5)*5.2,st=Math.floor(q),f=q-st,s=(st+smooth(.12,.5,f)*.86+f*.14)/5.2;let h=3+s*52*(.55+.45*smooth(0,60,D))+1.3*vn(x*.3,z*.3)*u;if(D<-3)h=-14;let y=(h-4*(1-smooth(-4,8,D))-2)*cut-6*(1-cut);/* never up through the sand at the foot */if(D<9)y=mix(Math.min(y,height(x,z)-1.2),y,smooth(3,9,D));p.push(x,y,z)}
 for(let j=0;j<B;j++)for(let i=0;i<A;i++){const a=j*A+i,b=j*A+(i+1)%A;ix.push(a,a+A,b,b,a+A,b+A)}
 const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setIndex(ix);g.computeVertexNormals();const n=g.attributes.normal.array;let sum=0;for(let i=1;i<n.length;i+=3)sum+=n[i];if(sum<0){for(let i=0;i<n.length;i++)n[i]*=-1;for(let i=0;i<ix.length;i+=3)[ix[i],ix[i+1]]=[ix[i+1],ix[i]];g.setIndex(ix)}
 const c=[],mt=[],q=new T.Color(),bands=[0x78432c,0x936040,0x6e3a28,0x9e744a,0x844e34,0xa58058].map(k),top=k(0x9a7048);for(let i=0;i<p.length;i+=3){const y=p[i+1]+2.2*vn(p[i]*.05,p[i+2]*.05),b=Math.max(0,y/3.1),j=Math.floor(b);q.copy(bands[j%6]).lerp(bands[(j+1)%6],smooth(.7,1,b-j)).multiplyScalar(.74+.36*vn(p[i]*.35,p[i+2]*.35+y*.2)).lerp(top,smooth(.72,.92,n[i+1])*.7);c.push(q.r,q.g,q.b);mt.push(6)}
 g.setAttribute('color',new T.Float32BufferAttribute(c,3));g.setAttribute('mt',new T.Float32BufferAttribute(mt,1));return new T.Mesh(g,rock)}
return{MX,MZ,WIDE,LONG,TOWN,PASS,OASES,ROADS,LEVEL,EDGE:176,rim,pass,nile,half,bank,shore,green,height,tint,lane,cliffs,vn,
 // where the desert begins, for the light, the weather and the like: 0 in the valley, 1 past the pass
 share:x=>smooth(178,262,x)}})();
