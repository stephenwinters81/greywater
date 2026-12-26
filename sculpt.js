// The sculptor. Shapes are described as distances (how far is this point from the clay?), pressed together softly,
// and then skinned in one piece. That is what lets a shoulder flow into an arm with no seam.
// Hide joins the pieces of one creature, gives them bones, and paints them with one material that knows skin, cloth, leather, metal, hair, fur and stone.
const Sculpt=(()=>{
const T=THREE,PI=Math.PI,clamp=(v,a,b)=>v<a?a:v>b?b:v,smooth=(a,b,v)=>{v=clamp((v-a)/(b-a),0,1);return v*v*(3-2*v)};
const smin=(a,b,k)=>{if(k<=0)return Math.min(a,b);const h=Math.max(k-Math.abs(a-b),0)/k;return Math.min(a,b)-h*h*k*.25},smax=(a,b,k)=>-smin(-a,-b,k);
// ---- distances
const ell=(cx,cy,cz,rx,ry,rz)=>(x,y,z)=>{x-=cx;y-=cy;z-=cz;const a=x/rx,b=y/ry,c=z/rz,k0=Math.sqrt(a*a+b*b+c*c),A=a/rx,B=b/ry,C=c/rz,k1=Math.sqrt(A*A+B*B+C*C);return k1<1e-6?-Math.min(rx,ry,rz):k0*(k0-1)/k1};
const orb=(cx,cy,cz,r)=>(x,y,z)=>{x-=cx;y-=cy;z-=cz;return Math.sqrt(x*x+y*y+z*z)-r};
// a limb from a to b whose thickness changes on the way; sz flattens it front to back
const limb=(a,b,ra,rb=ra,sz=1)=>{const dx=b[0]-a[0],dy=b[1]-a[1],dz=(b[2]-a[2])/sz,l=dx*dx+dy*dy+dz*dz||1e-9,q=Math.min(1,sz);return(x,y,z)=>{const X=x-a[0],Y=y-a[1],Z=(z-a[2])/sz,t=clamp((X*dx+Y*dy+Z*dz)/l,0,1);return(Math.sqrt((X-dx*t)*(X-dx*t)+(Y-dy*t)*(Y-dy*t)+(Z-dz*t)*(Z-dz*t))-ra-(rb-ra)*t)*q}};
const ring=(cy,R,r,sz=1,cx=0,cz=0)=>(x,y,z)=>Math.hypot(Math.hypot(x-cx,(z-cz)/sz)-R,y-cy)-r;
const fine={value:1}; // 1 is full detail; larger is coarser
// Modelling is slow work. While slice.on, it stops when its time is up by throwing slice, and asking for the same thing again carries on from there.
// key: which part is being made. parts: the ones begun and not finished
const slice={on:false,until:0,key:null,n:0,parts:new Map()};
const go=g=>{if(!slice.on||!slice.key){let r;do r=g.next();while(!r.done);return r.value}
 const k=slice.key+'#'+slice.n++,o=slice.parts.get(k)||{g};slice.parts.set(k,o);const least=Math.min(slice.until,performance.now()+2);while(!o.done){const r=o.g.next();if(r.done){o.done=true;o.v=r.value}else{const t=performance.now();if(t>slice.until&&t>least)throw slice}}return o.v};
// do f for about ms milliseconds. True when it is finished
function step(f,ms=6){slice.on=true;slice.until=performance.now()+ms;const was=fine.value;try{f();return true}catch(e){if(e!==slice)throw e;return false}finally{slice.on=false;slice.key=null;fine.value=was}}
class Clay{constructor(){this.ops=[]}
  add(f,k=.02){this.ops.push([0,f,k]);return this}
  cut(f,k=.01){this.ops.push([1,f,k]);return this}
  keep(f,k=.01){this.ops.push([2,f,k]);return this}
  press(f){this.ops.push([3,f]);return this} // adds a small height to the surface
  both(f,k){this.add(f(-1),k);return this.add(f(1),k)}
  cutBoth(f,k){this.cut(f(-1),k);return this.cut(f(1),k)}
  at(x,y,z,ops=this.ops){let d=9;for(let i=0;i<ops.length;i++){const q=ops[i],o=q[0],f=q[1],k=q[2],v=f(x,y,z);d=o===0?smin(d,v,k):o===1?smax(d,-v,k):o===2?smax(d,v,k):d-v}return d}
  // only the lumps that can matter within R of a point: most of a body is far from any one spot
  close(x,y,z,R){const o=this.ops,v=o.map(q=>q[0]===3?0:q[1](x,y,z)),d=Math.abs(this.at(x,y,z))+R*2.4;return o.filter((q,i)=>q[0]===3||q[0]===0&&v[i]<d+q[2]||q[0]===1&&v[i]<d+q[2]||q[0]===2&&-v[i]<d+q[2])}
  // which way is out, near enough to move a point on to the surface. d: what at() says here
  slope(x,y,z,e,d,o){const a=this.at(x+e,y,z,o)-d,b=this.at(x,y+e,z,o)-d,c=this.at(x,y,z+e,o)-d,l=Math.hypot(a,b,c)||1;return[a/l,b/l,c/l]}
  normal(x,y,z,e=.004,o){const a=this.at(x+e,y,z,o)-this.at(x-e,y,z,o),b=this.at(x,y+e,z,o)-this.at(x,y-e,z,o),c=this.at(x,y,z+e,o)-this.at(x,y,z-e,o),l=Math.hypot(a,b,c)||1;return[a/l,b/l,c/l]}
  *finish(p,ix,e,ao=.07,near){const n=[],o=[];for(let i=0;i<p.length;i+=3){if(i%300===0)yield;const l=near&&near[i/3],v=this.normal(p[i],p[i+1],p[i+2],e,l);n.push(...v);let s=0;for(const h of[.35,1])s+=clamp(this.at(p[i]+v[0]*ao*h,p[i+1]+v[1]*ao*h,p[i+2]+v[2]*ao*h,l)/(ao*h),0,1);o.push(.42+.58*s/2)}return{p,n,ix,ao:o}}
  // one skin over the whole shape. lo, hi: corners of the space; c: the size of a stitch
  skin(lo,hi,c,ao){return go(this.skinning(lo,hi,c*fine.value,ao))}
  *skinning(lo,hi,c,ao){const B=5,nx=Math.ceil((hi[0]-lo[0])/c/B)*B+1,ny=Math.ceil((hi[1]-lo[1])/c/B)*B+1,nz=Math.ceil((hi[2]-lo[2])/c/B)*B+1,g=new Float32Array(nx*ny*nz).fill(9),id=(i,j,k)=>i+nx*(j+ny*k),on=[],far=B*c*.866*1.25+c;
    for(let k=0;k<nz-1;k+=B)for(let j=0;j<ny-1;j+=B){yield;for(let i=0;i<nx-1;i+=B){const d=this.at(lo[0]+(i+B/2)*c,lo[1]+(j+B/2)*c,lo[2]+(k+B/2)*c);if(Math.abs(d)<far)on.push([i,j,k,this.close(lo[0]+(i+B/2)*c,lo[1]+(j+B/2)*c,lo[2]+(k+B/2)*c,B*c*.866+(ao||.07))]);else if(d<0)for(let a=0;a<=B;a++)for(let b=0;b<=B;b++)for(let e=0;e<=B;e++){const q=id(i+a,j+b,k+e);if(g[q]===9)g[q]=-9}}}
    const seen=new Uint8Array(g.length);for(const[i,j,k,l]of on){yield;for(let e=0;e<=B;e++)for(let b=0;b<=B;b++)for(let a=0;a<=B;a++){const q=id(i+a,j+b,k+e);if(!seen[q]){seen[q]=1;g[q]=this.at(lo[0]+(i+a)*c,lo[1]+(j+b)*c,lo[2]+(k+e)*c,l)}}}
    const vi=new Int32Array(g.length).fill(-1),p=[],near=[],ix=[],E=[[0,1],[2,3],[4,5],[6,7],[0,2],[1,3],[4,6],[5,7],[0,4],[1,5],[2,6],[3,7]],v=new Float32Array(8);
    for(const[I,J,K,l]of on){yield;for(let k=K;k<K+B;k++)for(let j=J;j<J+B;j++)for(let i=I;i<I+B;i++){let m=0;for(let q=0;q<8;q++){v[q]=g[id(i+(q&1),j+(q>>1&1),k+(q>>2))];if(v[q]<0)m++}if(!m||m===8)continue;let n=0,X=0,Y=0,Z=0;for(const[a,b]of E)if(v[a]<0!==v[b]<0){const t=v[a]/(v[a]-v[b]);n++;X+=(a&1)+((b&1)-(a&1))*t;Y+=(a>>1&1)+((b>>1&1)-(a>>1&1))*t;Z+=(a>>2)+((b>>2)-(a>>2))*t}X=lo[0]+(i+X/n)*c;Y=lo[1]+(j+Y/n)*c;Z=lo[2]+(k+Z/n)*c;
      const d=this.at(X,Y,Z,l),w=this.slope(X,Y,Z,c*.4,d,l),s=clamp(d,-c*.4,c*.4);vi[id(i,j,k)]=p.length/3;near.push(l);p.push(X-w[0]*s,Y-w[1]*s,Z-w[2]*s)}}
    const quad=(a,b,e,d,f)=>{a=vi[a];b=vi[b];e=vi[e];d=vi[d];if(a<0||b<0||e<0||d<0)return;f?ix.push(a,b,e,a,e,d):ix.push(a,e,b,a,d,e)};
    for(let k=1;k<nz-1;k++){yield;for(let j=1;j<ny-1;j++)for(let i=1;i<nx-1;i++){const q=id(i,j,k);if(vi[q]<0&&vi[q-1]<0&&vi[q-nx]<0&&vi[q-nx*ny]<0)continue;const s=g[q]<0;if(g[q+1]<0!==s)quad(id(i,j-1,k-1),id(i,j,k-1),q,id(i,j-1,k),s);if(g[q+nx]<0!==s)quad(id(i-1,j,k-1),id(i-1,j,k),q,id(i,j,k-1),s);if(g[q+nx*ny]<0!==s)quad(id(i-1,j-1,k),id(i,j-1,k),q,id(i-1,j,k),s)}}
    return yield*this.finish(p,ix,c*.7,ao,near)}
  // a head: rays from the middle outwards, packed closely across the face
  face(nu,nv,o){return go(this.facing(Math.round(nu/fine.value),Math.round(nv/fine.value),o))}
  *facing(nu,nv,o){const p=[],ix=[],{y0,top,low,far=.2}=o;for(let j=0;j<=nv;j++){yield;const t=j/nv,cap=.3;let oy,el;if(t<cap){oy=y0;el=PI/2*(1-Math.pow(t/cap,.9))}else{oy=y0-(y0-low)*Math.pow((t-cap)/(1-cap),1.12);el=0}const ce=Math.cos(el),se=Math.sin(el);
      for(let i=0;i<nu;i++){const u=(i/nu-.5)*2*PI,a=u-.52*Math.sin(u),dx=Math.sin(a)*ce,dz=Math.cos(a)*ce;let r=far;for(let s=0;s<34;s++){const d=this.at(dx*r,oy+se*r,dz*r+o.z);if(Math.abs(d)<.0002)break;r-=d*.8;if(r<.004){r=.004;break}}p.push(dx*r,oy+se*r,dz*r+o.z)}}
    for(let j=0;j<nv;j++)for(let i=0;i<nu;i++){const a=j*nu+i,b=j*nu+(i+1)%nu;ix.push(a,a+nu,b,b,a+nu,b+nu)}return yield*this.finish(p,ix,.0022,.03)}}

// ---- fine grain, in four layers: r weave, g leather, b stone, a hair
const grain=(()=>{const N=256,d=new Uint8Array(N*N*4),lat=(s,seed)=>{const a=Float32Array.from({length:s*s},(_,i)=>{const v=Math.sin(i*127.1+seed*311.7)*43758.5453;return v-Math.floor(v)});return(x,y)=>{x=x/N*s;y=y/N*s;const i=Math.floor(x),j=Math.floor(y),u=x-i,v=y-j,f=u*u*(3-2*u),h=v*v*(3-2*v),q=(m,n)=>a[(m%s+s)%s+((n%s+s)%s)*s];return(q(i,j)*(1-f)+q(i+1,j)*f)*(1-h)+(q(i,j+1)*(1-f)+q(i+1,j+1)*f)*h}};
  const n8=lat(8,1),n16=lat(16,2),n32=lat(32,3),n64=lat(64,4),n128=lat(128,5),pts=Array.from({length:400},(_,i)=>[(Math.sin(i*91.7)*4375.5%1+1)%1*N,(Math.sin(i*47.3)*9631.7%1+1)%1*N]),cell=(x,y)=>{let a=1e9,b=1e9;for(const p of pts){let u=Math.abs(p[0]-x),v=Math.abs(p[1]-y);if(u>N/2)u=N-u;if(v>N/2)v=N-v;const e=u*u+v*v;if(e<a){b=a;a=e}else if(e<b)b=e}return Math.sqrt(b)-Math.sqrt(a)};
  for(let y=0;y<N;y++)for(let x=0;x<N;x++){const i=(y*N+x)*4,wv=(Math.floor(x/4)+Math.floor(y/4))&1?Math.sin((x%4+.5)/4*PI):Math.sin((y%4+.5)/4*PI),f=n8(x,y)*.4+n16(x,y)*.28+n32(x,y)*.18+n64(x,y)*.14;
    d[i]=clamp((.35+.45*wv+(n64(x,y)-.5)*.3+(n16(x,y)-.5)*.2)*255,0,255);d[i+1]=clamp((.35+.5*smooth(0,3.2,cell(x,y))+(f-.5)*.5)*255,0,255);const cr=smooth(0,.035,Math.abs(n8(x,y)*.6+n16(x,y)*.4-.5));d[i+2]=clamp((.12+.5*f+.38*cr+(n128(x,y)-.5)*.2)*255,0,255);
    const st=y=>(n128(x,y*.12)-.5)*.55+(n64(x+n8(x,y)*9,y*.09)-.5)*.6,q=smooth(N*.7,N,y);d[i+3]=clamp((.5+st(y)*(1-q)+st(y-N)*q)*255,0,255)}
  const t=new T.DataTexture(d,N,N,T.RGBAFormat);t.wrapS=t.wrapT=T.RepeatWrapping;t.magFilter=T.LinearFilter;t.minFilter=T.LinearMipmapLinearFilter;t.generateMipmaps=true;t.anisotropy=4;t.needsUpdate=true;return t})();
// what a surface is made of
const M={skin:0,cloth:1,leather:2,metal:3,hair:4,fur:5,stone:6,eye:7,mail:8,wood:9};
const sky={value:0};
function material(skinning,side=T.DoubleSide){const m=new T.MeshPhongMaterial({vertexColors:true,shininess:10,specular:0x222222,side,skinning});if(skinning)m.defines={NOWX:1};m.extensions={derivatives:true};m.onBeforeCompile=q=>{q.uniforms.grain={value:grain};q.uniforms.warm=sky;
  q.vertexShader='attribute float mt;varying float vMt;varying vec3 vB,vBn;\n'+q.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nvMt=mt;vB=position;vBn=normal;');
  q.fragmentShader='uniform sampler2D grain;uniform float warm;varying float vMt;varying vec3 vB,vBn;float gH,gT;\n'+q.fragmentShader
   .replace('#include <map_fragment>',`gT=floor(vMt+.5);{vec3 w=pow(abs(normalize(vBn)),vec3(5.));w/=w.x+w.y+w.z;
float s=gT==1.?5.:gT==2.?7.:gT==6.?.42:gT==4.||gT==5.?3.2:gT==9.?1.3:gT==0.?2.6:4.;vec3 p=vB*s;vec4 a=texture2D(grain,p.zy)*w.x+texture2D(grain,p.xz)*w.y+texture2D(grain,p.xy)*w.z;
if(gT==6.){vec3 k=vB*1.9;a=a*.6+.4*(texture2D(grain,k.zy)*w.x+texture2D(grain,k.xz)*w.y+texture2D(grain,k.xy)*w.z);}
gH=gT==1.?a.r:gT==2.?a.g:gT==6.?a.b:gT==4.||gT==5.||gT==9.?a.a:gT==0.?a.b*.5+.3:.6;
if(gT==8.){vec2 c=vec2(w.x>.5?vB.z:vB.x,vB.y)*105.;c.x+=step(1.,mod(c.y,2.))*.5;vec2 f=fract(c)-.5;gH=smoothstep(.5,.28,abs(length(f)-.3)*2.6);}
float k=gT==1.?.42:gT==2.?.5:gT==6.?.95:gT==4.?.6:gT==5.?.9:gT==0.?.12:gT==8.?1.:gT==9.?.8:0.;diffuseColor.rgb*=1.+(gH-.55)*k;}`)
   .replace('#include <normal_fragment_maps>',`{float b=gT==1.?.0011:gT==2.?.0007:gT==6.?.05:gT==4.?.0015:gT==5.?.005:gT==0.?.0003:gT==8.?.0035:gT==9.?.006:0.;float fade=1.-smoothstep(9.,30.,length(vViewPosition));if(gT==6.)fade=1.-smoothstep(24.,62.,length(vViewPosition));vec3 sx=dFdx(-vViewPosition),sy=dFdy(-vViewPosition);vec2 dh=vec2(dFdx(gH),dFdy(gH))*b*fade;vec3 r1=cross(sy,normal),r2=cross(normal,sx);float de=dot(sx,r1);vec3 gr=sign(de)*(dh.x*r1+dh.y*r2);normal=normalize(abs(de)*normal-gr);}`)
   .replace('#include <lights_phong_fragment>',`#include <lights_phong_fragment>
{float g=gT==3.?70.:gT==8.?40.:gT==7.?120.:gT==2.?26.:gT==4.?34.:gT==0.?18.:gT==5.?12.:8.;material.specularShininess=g;material.specularColor=gT==3.?diffuseColor.rgb*.42+.04:gT==8.?vec3(.4)*gH:gT==7.?vec3(.3):gT==2.?vec3(.16):gT==4.?diffuseColor.rgb*.5+.04:gT==0.?vec3(.1,.085,.08):vec3(.035);}`)
   .replace('#include <aomap_fragment>',`#include <aomap_fragment>
{vec3 V=normalize(vViewPosition);float fr=pow(1.-clamp(dot(normal,V),0.,1.),3.);
if(gT==3.||gT==8.){vec3 r=reflect(-V,normal);vec3 wr=(vec4(r,0.)*viewMatrix).xyz;float h=wr.y;vec3 e=mix(vec3(.10,.09,.13),vec3(.42,.36,.62),smoothstep(-.1,.75,h));e+=vec3(.75,.42,.42)*exp(-pow((h-.06)*6.,2.))*.75;e=mix(e,e*vec3(1.5,1.25,1.),warm);reflectedLight.indirectSpecular+=e*diffuseColor.rgb*(gT==3.?.62:.6*gH);reflectedLight.directDiffuse*=.55;}
if(gT==0.){reflectedLight.directDiffuse+=diffuseColor.rgb*vec3(.10,.03,.02)*fr;reflectedLight.indirectDiffuse*=1.12;}
if(gT==1.||gT==5.)reflectedLight.indirectDiffuse+=diffuseColor.rgb*fr*.35;}`)};return m}
const still=material(false),bends=material(true);

// gives an ordinary material a rough, slightly uneven surface. layer: r weave, g leather, b stone and plaster, a grain
function rough(m,size,depth,tint,layer='b'){m.extensions={derivatives:true};m.onBeforeCompile=q=>{q.uniforms.grain={value:grain};q.vertexShader='varying vec3 vB,vBn;\n'+q.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nvB=position;vBn=normal;');
  q.fragmentShader='uniform sampler2D grain;varying vec3 vB,vBn;float gH;\n'+q.fragmentShader.replace('#include <map_fragment>',`#include <map_fragment>
{vec3 w=pow(abs(normalize(vBn)),vec3(5.));w/=w.x+w.y+w.z;vec3 p=vB*${size.toFixed(3)};gH=(texture2D(grain,p.zy)*w.x+texture2D(grain,p.xz)*w.y+texture2D(grain,p.xy)*w.z).${layer};diffuseColor.rgb*=1.+(gH-.5)*${tint.toFixed(3)};}`)
  .replace('#include <normal_fragment_maps>',`{float fade=1.-smoothstep(12.,34.,length(vViewPosition));vec3 sx=dFdx(-vViewPosition),sy=dFdy(-vViewPosition);vec2 dh=vec2(dFdx(gH),dFdy(gH))*${depth.toFixed(4)}*fade;vec3 r1=cross(sy,normal),r2=cross(normal,sx);float de=dot(sx,r1);vec3 gr=sign(de)*(dh.x*r1+dh.y*r2);normal=normalize(abs(de)*normal-gr);}`)};return m}

// ---- Hide: the pieces of one creature, all bending on the same bones
const _c=new T.Color();
// a long list of numbers that is kept packed. It grows by itself, and making it shorter by hand forgets the end of it
class Row{constructor(K){this.K=K;this.a=new K(3000);this.length=0}
  // room for k more. Gives the whole list, to be written from length onwards
  room(k){const n=this.length+k;if(n>this.a.length){const b=new this.K(Math.max(n,this.a.length*2));b.set(this.a.subarray(0,this.length));this.a=b}return this.a}
  cut(K=this.K){return new K(this.a.subarray(0,this.length))}}
const _b=[0,0,0,0],_w=[0,0,0,0];
class Hide{constructor(bones,share){this.bones=bones;this.share=share;this.p=new Row(Float32Array);this.n=new Row(Float32Array);this.c=new Row(Float32Array);this.m=new Row(Float32Array);this.si=new Row(Uint16Array);this.sw=new Row(Float32Array);this.ix=new Row(Uint32Array)}
  // s: a skin from Clay, or a geometry. col: colour or (x,y,z)=>colour. w: a bone's number, or (x,y,z)=>[[bone,weight],…]. M4 places the piece
  add(s,mt,col,w=0,M4){if(s.isBufferGeometry){const a=s.attributes;s={p:a.position.array,n:a.normal.array,ix:s.index?s.index.array:null,own:a.color&&a.color.array}}const fn=typeof col==='function',base=this.p.length/3,v=new T.Vector3(),n=s.p.length/3,wf=typeof w==='function',ws=s.ws,keep=ws&&!wf&&w===0&&!M4,done=keep&&s.pulls,fresh=keep&&!done?new Float64Array(n*8):null,N=M4&&new T.Matrix3().getNormalMatrix(M4),none=col===undefined||col===null,mf=typeof mt==='function',spread=wf||ws&&w===0||this.share&&(w===0||w===7||w===9);if(!fn&&!none)_c.set(col);
    const P=this.p.room(n*3),O=this.n.room(n*3),C=this.c.room(n*3),K=this.m.room(n),I=this.si.room(n*4),W=this.sw.room(n*4),p0=base*3,k0=base*4;
    for(let i=0;i<n;i++){const j=i*3,x=s.p[j],y=s.p[j+1],z=s.p[j+2],a=s.ao?s.ao[i]:1,q=p0+j,k=k0+i*4;if(fn)_c.set(col(x,y,z,s.n[j+1],s.n[j+2]));if(s.own&&none)_c.setRGB(s.own[j],s.own[j+1],s.own[j+2]);C[q]=_c.r*a;C[q+1]=_c.g*a;C[q+2]=_c.b*a;K[base+i]=mf?mt(x,y,z):mt;
      v.set(x,y,z);if(M4)v.applyMatrix4(M4);P[q]=v.x;P[q+1]=v.y;P[q+2]=v.z;
      if(done){const e=i*8;for(let h=0;h<4;h++){I[k+h]=done[e+h];W[k+h]=done[e+4+h]}}
      else if(spread){let l=ws?ws[i]:wf?w(v.x,v.y,v.z):[[w,1]];if(this.share)l=this.share(l,v.y);
        // the four that pull hardest, sharing the whole pull between them
        let m=0,t=0;for(const[b,g]of l){if(!(g>.004))continue;let h=m;while(h>0&&_w[h-1]<g){if(h<4){_w[h]=_w[h-1];_b[h]=_b[h-1]}h--}if(h<4){_w[h]=g;_b[h]=b;if(m<4)m++}}for(let h=0;h<m;h++)t+=_w[h];
        for(let h=0;h<4;h++){const b=h<m?_b[h]:0,g=h<m?_w[h]/t:0;I[k+h]=b;W[k+h]=g;if(fresh){fresh[i*8+h]=b;fresh[i*8+4+h]=g}}}
      else{I[k]=w;I[k+1]=I[k+2]=I[k+3]=0;W[k]=1;W[k+1]=W[k+2]=W[k+3]=0}
      v.set(s.n[j],s.n[j+1],s.n[j+2]);if(N)v.applyMatrix3(N).normalize();O[q]=v.x;O[q+1]=v.y;O[q+2]=v.z}
    if(fresh)s.pulls=fresh;const m=s.ix?s.ix.length:n,X=this.ix.room(m),x0=this.ix.length;for(let i=0;i<m;i++)X[x0+i]=base+(s.ix?s.ix[i]:i);
    this.p.length+=n*3;this.n.length+=n*3;this.c.length+=n*3;this.m.length+=n;this.si.length+=n*4;this.sw.length+=n*4;this.ix.length+=m;return this}
  raw(){const g=new T.BufferGeometry(),f=(n,a,s)=>g.setAttribute(n,new T.BufferAttribute(a.cut(),s));f('position',this.p,3);f('normal',this.n,3);f('color',this.c,3);f('mt',this.m,1);if(this.bones){f('skinIndex',this.si,4);f('skinWeight',this.sw,4)}g.setIndex(new T.BufferAttribute(this.ix.cut(this.p.length/3>65535?Uint32Array:Uint16Array),1));g.computeBoundingSphere();return g}
  geo(){return Swift.tight(this.raw())}
  // root holds the bones, standing in the pose the clay was modelled in
  mesh(root,g=this.geo()){let o;if(this.bones){g.boundingSphere.radius*=1.35;root.updateMatrixWorld(true);o=new T.SkinnedMesh(g,bends);root.add(o);o.updateMatrixWorld(true);o.bind(new T.Skeleton(this.bones),o.matrixWorld)}else o=new T.Mesh(g,still);o.castShadow=o.receiveShadow=true;return o}}
// ---- a coarser version of a shape, for when it is far away. Points that share a cube of the given size are drawn as one of
// their number, and triangles that vanish are left out. It uses the same points, so it costs almost no memory and bends on the same bones
function thin(g,cell){const w=g.copies,p=g.attributes.position.array,n=p.length/3,ids=new Map(),of=new Int32Array(n),sum=[],best=[],far=[],q=v=>Math.floor(v/cell)+512;
 for(let i=0;i<n;i++){const k=q(p[i*3])+q(p[i*3+1])*1024+q(p[i*3+2])*1048576;let c=ids.get(k);if(c===undefined){c=sum.length;ids.set(k,c);sum.push([0,0,0,0]);best.push(i);far.push(1e9)}of[i]=c;const s=sum[c],u=w?w[i]:1;s[0]+=p[i*3]*u;s[1]+=p[i*3+1]*u;s[2]+=p[i*3+2]*u;s[3]+=u}
 for(let i=0;i<n;i++){const c=of[i],s=sum[c],d=(p[i*3]-s[0]/s[3])**2+(p[i*3+1]-s[1]/s[3])**2+(p[i*3+2]-s[2]/s[3])**2;if(d<far[c]){far[c]=d;best[c]=i}}
 const ix=g.index&&g.index.array,m=ix?ix.length:n,out=[],seen=new Set(),N=sum.length;for(let i=0;i<m;i+=3){const a=of[ix?ix[i]:i],b=of[ix?ix[i+1]:i+1],c=of[ix?ix[i+2]:i+2];if(a===b||b===c||a===c)continue;const lo=Math.min(a,b,c),hi=Math.max(a,b,c),k=(lo*N+hi)*N+(a+b+c-lo-hi);if(seen.has(k))continue;seen.add(k);out.push(best[a],best[b],best[c])}
 const o=new T.BufferGeometry();for(const k in g.attributes)o.setAttribute(k,g.attributes[k]);o.setIndex(n>65535?new T.Uint32BufferAttribute(out,1):new T.Uint16BufferAttribute(out,1));if(!g.boundingSphere)g.computeBoundingSphere();o.boundingSphere=g.boundingSphere.clone();return o}
const tris=g=>(g.index?g.index.count:g.attributes.position.count)/3;
// a mesh that changes to a coarser version of itself with distance. steps: [[metres, cube size], …]
class Fade{constructor(mesh,steps){this.m=mesh;this.hi=mesh.geometry;this.steps=steps;this.lo=[]}
  make(i){if(!this.lo[i]){const a=this.hi.thins||=new Map(),c=this.steps[i][1];if(!a.has(c))a.set(c,thin(this.hi,c));this.lo[i]=a.get(c)}return this.lo[i]}
  // d: how far off it is
  at(d){let i=-1;while(i+1<this.steps.length&&d>this.steps[i+1][0]*(this.now>i?.93:1))i++;if(i===this.now)return;const g=this.m.geometry;if(g!==this.hi&&!this.lo.includes(g))return;this.now=i;this.m.geometry=i<0?this.hi:this.make(i)}}
return{slice,step,go,thin,tris,Fade,fine,rough,Clay,Hide,M,ell,orb,limb,ring,smin,smax,smooth,clamp,still,bends,grain,material,sky}})();
