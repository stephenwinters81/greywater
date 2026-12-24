// Fire: flames, embers, sparks and smoke, for every fire in the game. Each fire is four small things to draw: a bed of coals and charred
// wood, three sheets of flame one behind the other, a few sparks, and a little smoke. The graphics card moves all of it; every fire shares
// the same shapes and materials, and tells itself apart by where it stands.
// Fire.make(o) gives a group one unit wide to put in a scene. o.roof: under a roof, so no smoke and hardly any wind. o.wide: spread sideways, for a hearth
const Fire=(()=>{
const T=THREE,{Kit,bend,cyl,ball,clamp,smooth}=Models,R=Math.random,PI=Math.PI;
const U={t:{value:0},wind:{value:new T.Vector2()},wet:{value:0},air:{value:new T.Color(0x6a6480)},n:{value:null}};
// ---- a square of soft noise that repeats: broad in red, finer in green, very broad in blue
U.n.value=(()=>{const N=128,a=new Uint8Array(N*N*4),oct=(f,o)=>{const L=[];for(let k=0;k<o;k++){const n=f<<k;L.push([n,Float32Array.from({length:n*n},()=>R())])}return(x,y)=>{let s=0,w=0,m=1;for(const[n,g]of L){const u=x*n,v=y*n,i=u|0,j=v|0,p=u-i,q=v-j,c=p*p*(3-2*p),d=q*q*(3-2*q),I=(i+1)%n,J=(j+1)%n;s+=m*((g[j*n+i]*(1-c)+g[j*n+I]*c)*(1-d)+(g[J*n+i]*(1-c)+g[J*n+I]*c)*d);w+=m;m*=.5}return s/w}};
 const f=[oct(4,4),oct(8,4),oct(4,2)];for(let y=0;y<N;y++)for(let x=0;x<N;x++){const i=(y*N+x)*4;for(let c=0;c<3;c++)a[i+c]=255*clamp((f[c](x/N,y/N)-.5)*1.7+.5,0,1);a[i+3]=255}
 const t=new T.DataTexture(a,N,N,T.RGBAFormat);t.wrapS=t.wrapT=T.RepeatWrapping;t.magFilter=T.LinearFilter;t.minFilter=T.LinearMipmapLinearFilter;t.generateMipmaps=true;t.needsUpdate=true;return t})();
// where this fire stands, how big it is, and which way is across the view
const HEAD=`uniform float t,wet;uniform vec2 wind;varying float seed;
vec3 home,side,near;float big;void stand(){home=modelMatrix[3].xyz;big=length(modelMatrix[1].xyz);seed=fract(home.x*.1371+home.z*.0733)*7.;vec3 d=cameraPosition-home;d.y=0.;near=normalize(d+vec3(1e-4,0.,0.));side=vec3(near.z,0.,-near.x);}
`;
const quads=(n,x,y0,y1,z)=>{const p=[],q=[],ix=[];for(let i=0;i<n;i++){const a=i*4;for(const[u,v]of[[-1,0],[1,0],[1,1],[-1,1]]){p.push(u*x,y0+(y1-y0)*v,z?z[i]:0);q.push(u,v,i)}ix.push(a,a+1,a+2,a,a+2,a+3)}const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setAttribute('q',new T.Float32BufferAttribute(q,3));g.setIndex(ix);g.boundingSphere=new T.Sphere(new T.Vector3(0,(y0+y1)/2,0),Math.hypot(x,(y1-y0)/2)+.5);return g};
const mat=(o,v,f)=>new T.ShaderMaterial({uniforms:U,transparent:true,depthWrite:false,side:T.DoubleSide,...o,vertexShader:HEAD+v,fragmentShader:f});

// ---- flame. The light adds up where sheets overlap, and hides a little of what is behind it, so that it still shows by day
const LIGHT={blending:T.CustomBlending,blendEquation:T.AddEquation,blendSrc:T.OneFactor,blendDst:T.OneMinusSrcAlphaFactor};
const flameM=w=>mat({...LIGHT,defines:{WIDE:w.toFixed(2),CALM:w>1?'.15':'1.'}},`attribute vec3 q;varying vec3 p;varying vec2 lean;varying float turn;void main(){stand();p=vec3(position.xy,q.z);turn=atan(near.x,near.z);lean=vec2(dot(vec3(wind.x,0.,wind.y),side),0.)*CALM;vec3 a=home+(side*position.x+near*position.z)*big;a.y+=position.y*big;gl_Position=projectionMatrix*viewMatrix*vec4(a,1.);}`,
`uniform float t,wet;uniform sampler2D n;varying vec3 p;varying vec2 lean;varying float seed,turn;
void main(){float s=seed+p.z*2.37,y=p.y,k=t*(1.+p.z*.13),x=(p.x-lean.x*y*y*.16)/WIDE;
 // the air drags the flame about, more the higher it gets
 vec2 w=texture2D(n,vec2(x*.34+s,y*.3-k*.42)).rg-.5;x+=w.x*.5*smoothstep(.04,.9,y);
 // tongues: how high the fire reaches just here, just now
 float h=(.42+.98*texture2D(n,vec2(x*.42*WIDE+s*1.7+turn*.12,k*.21+s)).r)*(1.-.3*wet)*(p.z>.5&&p.z<1.5?1.12:.86);
 float r=y/h,b=abs(x)/(.40*(.72+.5*r)*pow(max(1.-r*.82,.002),.62)+1e-3);
 float f=texture2D(n,vec2(x*.95*WIDE-s,y*.40-k*.72+w.y*.12)).g;
 float d=1.02-b*b*.62-r*.52+(f-.5)*(1.1+1.7*r);d*=(1.-smoothstep(1.1,1.5,y))*(1.-smoothstep(.86,1.,abs(p.x)/(.66*WIDE)));
 float a=smoothstep(.12,.5,d);if(a<.004)discard;
 float hot=clamp(d*.92-.03-r*.36+(f-.5)*.35,0.,1.);
 vec3 c=mix(vec3(.62,.07,.008),vec3(1.,.31,.035),smoothstep(.05,.36,hot));c=mix(c,vec3(1.,.62,.16),smoothstep(.34,.66,hot));c=mix(c,vec3(1.,.88,.52),smoothstep(.66,1.,hot));
 a*=smoothstep(-.03,.16,y+.05*f);a*=.36+.3*hot;gl_FragColor=vec4(c*a,a*.72);}`);
const sheets=w=>quads(3,.66*w,-.03,1.5,[-.17,0,.17]);

// ---- sparks: each is born in the coals, rides the heat, and cools as it goes. Most of the time most of them are not there
const N=16,sparkG=(()=>{const g=quads(N,1,0,1),r=[];for(let i=0;i<N;i++){const a=[R(),R(),R(),R()];for(let j=0;j<4;j++)r.push(...a)}g.setAttribute('r',new T.Float32BufferAttribute(r,4));g.boundingSphere=new T.Sphere(new T.Vector3(0,1.3,0),2.2);return g})();
const sparkM=mat({...LIGHT},`attribute vec3 q;attribute vec4 r;varying vec2 c;varying float a;
 vec3 way(float k,float j){float g=k*(1.-.28*k);float s=k*(3.+4.*r.z)+j*6.28;return vec3((r.x-.5)*.5+sin(s)*.16*k+(j-.5)*.7*k,.12+g*(1.3+1.5*r.y),(r.z-.5)*.5+cos(s*.83+r.x*6.)*.16*k+(r.w-.5)*.5*k)+vec3(wind.x,0.,wind.y)*.55*k*k;}
 void main(){stand();float l=.9+1.3*r.w,e=t/l+r.x*9.+seed,k=fract(e),j=fract(sin(floor(e)*12.99+r.y*78.2+seed)*4375.5);float on=step(j,.55*(1.-.8*wet));j=fract(j*17.3);
 vec3 A=home+way(k,j)*big,B=home+way(max(k-.022,0.),j)*big;vec4 m=viewMatrix*vec4(A,1.),o=viewMatrix*vec4(B,1.);vec2 d=m.xy-o.xy;d=d/max(length(d),1e-4);float w=max(.0085*(1.-.5*k),-m.z*.0011);vec4 v=mix(o,m,q.y);v.xy+=vec2(-d.y,d.x)*w*q.x+d*w*(q.y*2.-1.);c=vec2(q.x,q.y*2.-1.);a=on*smoothstep(0.,.06,k)*(1.-smoothstep(.45,1.,k))*(.75+.25*sin(t*31.+r.x*40.));gl_Position=on<.5?vec4(2.,2.,2.,1.):projectionMatrix*v;}`,
`varying vec2 c;varying float a;void main(){float b=a*(1.-smoothstep(.3,1.,length(c)));gl_FragColor=vec4(mix(vec3(1.,.2,.02),vec3(1.,.72,.3),a)*b*1.2,b*.5);}`);

// ---- smoke: thin, lit from below, soon gone
const smokeG=quads(1,.95,.75,3.7),smokeM=mat({},`varying vec2 p;varying float l;void main(){stand();p=position.xy;l=dot(vec3(wind.x,0.,wind.y),side);vec3 a=home+side*(position.x+l*position.y*position.y*.13)*big;a.y+=position.y*big;gl_Position=projectionMatrix*viewMatrix*vec4(a,1.);}`,
`uniform float t,wet;uniform vec3 air;uniform sampler2D n;varying vec2 p;varying float seed,l;void main(){float y=(p.y-.75)/2.95;vec2 w=texture2D(n,vec2(p.x*.16+seed,p.y*.14-t*.11)).rg-.5;float x=p.x+w.x*.9*(.25+y);float b=1.-smoothstep(.1,.24+.62*y,abs(x)),f=texture2D(n,vec2(x*.3-seed,p.y*.2-t*.17+w.y*.2)).g;
 float a=b*smoothstep(.36,.85,f)*smoothstep(0.,.2,y)*pow(max(1.-y,.001),1.3)*(.46+.3*wet);gl_FragColor=vec4(mix(air,vec3(.85,.4,.18),.42*(1.-smoothstep(0.,.45,y))),a);}`);

// ---- the bed: coals, and wood burned black, with the heat breathing in the cracks. Red in the colour is how hot a piece runs
const bedM=new T.ShaderMaterial({uniforms:U,vertexColors:true,vertexShader:HEAD+`varying vec3 o,m;varying float h;void main(){stand();o=position;m=normalize(normal);h=color.r;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
fragmentShader:`uniform float t,wet;uniform sampler2D n;varying vec3 o,m;varying float seed,h;void main(){float a=texture2D(n,o.xz*1.9+o.y*.9+seed).g,b=texture2D(n,vec2(o.x*.5+seed,o.z*.5+t*.05)).r,c=1.-smoothstep(.0,.13,abs(a-.5));
 float e=h*(.35+1.1*b)*(1.-.45*max(m.y,0.))+c*.55*h;e*=1.-.3*wet;vec3 k=mix(vec3(.035,.026,.026),vec3(.2,.17,.17),smoothstep(.45,.8,a)*max(m.y,0.)*.8);k+=vec3(.10,.035,.01)*(.4+.6*max(m.y,0.));
 gl_FragColor=vec4(k+vec3(1.,.21,.025)*smoothstep(.25,.9,e)+vec3(.35,.42,.12)*smoothstep(.75,1.35,e),1.);}`});
const bed=w=>{const k=new Kit(true);for(let i=0;i<24;i++){const a=i*2.4,d=.34*Math.sqrt((i+.5)/24),z=.045+R()*.035;k.add(bend(ball(z,6,4),v=>{v.y*=.72}),new T.Color(1-.75*d/.34*R(),0,0),Math.sin(a)*d*w,.02+.05*(1-d/.34),Math.cos(a)*d*(w>1?.8:1),R()*3,R()*3)}
 for(const[x,z,r,y,l]of w>1?[[0,.1,1.45,.08,.95],[.05,-.1,1.7,.09,.9],[-.06,0,1.2,.17,.7]]:[[.05,.09,.4,.075,.62],[-.05,-.08,1.75,.09,.6],[.02,.02,2.75,.16,.52]])k.add(bend(cyl(.042,.055,l,8,6),v=>{v.x+=Math.sin(v.y*8+l*9)*.012;v.z+=Math.cos(v.y*11)*.008}),(X,Y)=>new T.Color(.85-1.1*Math.abs(Y)/l,0,0),x,y,z,PI/2,0,r);return k.mesh(bedM).geometry};

const KIND={};const kind=w=>KIND[w]=KIND[w]||{flame:sheets(w),mat:flameM(w),bed:bed(w)};
function make(o={}){const k=kind(o.wide||1),g=new T.Group(),add=(q,m,n)=>{const e=new T.Mesh(q,m);e.castShadow=e.receiveShadow=false;e.renderOrder=n;g.add(e);return e};
 add(k.bed,bedM,0);if(!o.roof)g.smoke=add(smokeG,smokeM,2);add(k.flame,k.mat,3);g.sparks=add(sparkG,sparkM,4);return g}
// once a frame. wx is the weather, day runs from 0, night, to 1; air is the colour of the distance
function tick(t,wx,air,roof){U.t.value=t%3600;const g=roof?0:wx&&wx.gust||0;U.wind.value.set(.75*g,.3*g);U.wet.value=roof?0:clamp((wx&&wx.rain||0)*.8+(wx&&wx.snow||0)*.3,0,1);if(air)U.air.value.copy(air).lerp(white,.16)}
const white=new T.Color(0xffffff);
// far off, only the flame itself is drawn
function far(g,d){g.sparks.visible=d<26;if(g.smoke)g.smoke.visible=d<60;g.children[0].visible=d<45;g.visible=d<150}
// how strongly a fire is burning at this moment, about 1. Uneven, as real ones are: it wavers, and now and then it dips or leaps
function flicker(t,p=0){const a=Math.sin(t*2.3+p)+Math.sin(t*3.7+p*2.1),b=Math.sin(t*9.1+p*1.3+a)+Math.sin(t*13.7+p*.7),c=Math.sin(t*23.3+p*3.1+b);return 1+.05*a+.045*b+.03*c}
return{make,tick,far,flicker,U}})();
