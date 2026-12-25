// Weather: mostly clear, now and then a spell of rain, snow or light fog. Everything that cares reads World.wx, where each part runs from 0 to 1:
// rain, snow and fog are what is falling or hanging in the air now; wet and white are what it leaves on the ground.
// The snow and the wet go on in the shader every lit material shares, so roofs, trees and hills all take them. Load this before anything is drawn.
const Weather=(()=>{
const W=World,T=THREE,R=Math.random,{clamp,smooth}=W,wx={rain:0,snow:0,fog:0,wet:0,white:0,kind:'clear',gust:0};
// it never rains or snows in the desert. What everybody else reads is the weather where you are: the valley's, thinning out as you cross the pass
let dry=0;W.wx={get kind(){return dry>.5?'clear':wx.kind},get gust(){return wx.gust}};for(const n of['rain','snow','wet','white'])Object.defineProperty(W.wx,n,{get:()=>wx[n]*(1-dry),set:v=>{wx[n]=v}});
Object.defineProperty(W.wx,'fog',{get:()=>Math.max(wx.fog*(1-dry),dry*Desert.storm.now),set:v=>{wx.fog=v}});
const WX={x:0,y:0,z:0,w:0};T.ShaderLib.phong.uniforms.wx={value:WX};
T.ShaderChunk.emissivemap_pars_fragment+='\n#if defined(PHONG)&&!defined(NOWX)\nuniform vec4 wx;\n#endif\n';
T.ShaderChunk.emissivemap_fragment=`#if defined(PHONG)&&!defined(NOWX)
if(wx.x+wx.y>.002){float up=dot(normal,viewMatrix[1].xyz);vec3 wp=cameraPosition-vViewPosition*mat3(viewMatrix);
 float n=.5+.25*sin(wp.x*1.7+2.*sin(wp.z*.9))+.25*sin(wp.z*2.3+2.*sin(wp.x*1.1)+wp.y),fine=.5+.5*sin(wp.x*13.+3.*sin(wp.z*7.))*sin(wp.z*11.+3.*sin(wp.x*5.));
 // wet things are darker, and shine where the water lies
 diffuseColor.rgb*=1.-.34*wx.y*smoothstep(-.3,.6,up);specularStrength=mix(specularStrength,1.6+3.*smoothstep(.5,.8,n),wx.y*smoothstep(.75,.98,up));
 // snow settles on whatever faces the sky, thinly at first
 float k=smoothstep(1.12-wx.x*.95,1.3-wx.x*.8,up*.8+n*.22+fine*.07);diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.36,.39,.5)*(.9+.1*fine),k*.95);}
#endif
`+T.ShaderChunk.emissivemap_fragment;
// water and people do not turn white
const spare=m=>{m.defines={...m.defines,NOWX:1};m.needsUpdate=true};W.scene.traverse(o=>{if(o.isMesh&&o.material.isMeshPhongMaterial&&o.material.transparent&&o.material.opacity<.95&&!o.material.map)spare(o.material)});

// ---- what falls. Both wrap round the camera in the shader, so there is always the same amount in view
const U={t:{value:0},at:{value:new T.Vector3()},k:{value:0},wind:{value:new T.Vector2()},tint:{value:new T.Color()}};
const rainG=new T.BufferGeometry(),RN=2600;{const p=new Float32Array(RN*6),e=new Float32Array(RN*2),q=new Float32Array(RN*2);for(let i=0;i<RN;i++){const a=[R(),R(),R()],s=R();p.set(a,i*6);p.set(a,i*6+3);e[i*2+1]=1;q[i*2]=q[i*2+1]=s}rainG.setAttribute('position',new T.BufferAttribute(p,3));rainG.setAttribute('e',new T.BufferAttribute(e,1));rainG.setAttribute('q',new T.BufferAttribute(q,1))}
const rain=new T.LineSegments(rainG,new T.ShaderMaterial({uniforms:U,transparent:true,depthWrite:false,vertexShader:`attribute float e,q;uniform float t,k;uniform vec3 at;uniform vec2 wind;varying float a;void main(){vec3 b=vec3(30.,17.,30.),p=position*b;float v=15.+q*5.;p.y-=t*v;p.xz+=wind*t*3.;p=mod(p-at+b*.5,b)-b*.5+at;vec2 lean=wind*.16;p.y+=e*(.42+q*.35);p.xz-=e*lean;vec4 m=viewMatrix*vec4(p,1.);float d=-m.z;a=step(q,k)*smoothstep(.6,2.5,d)*(1.-smoothstep(9.,17.,d))*(.3+.4*e);gl_Position=projectionMatrix*m;}`,fragmentShader:'uniform vec3 tint;varying float a;void main(){if(a<.01)discard;gl_FragColor=vec4(tint,a);}'}));
const SN=3400,snowG=new T.BufferGeometry();{const p=new Float32Array(SN*3),q=new Float32Array(SN);for(let i=0;i<SN;i++){p.set([R(),R(),R()],i*3);q[i]=R()}snowG.setAttribute('position',new T.BufferAttribute(p,3));snowG.setAttribute('q',new T.BufferAttribute(q,1))}
const US={...U,k:{value:0},px:{value:600}};
const snow=new T.Points(snowG,new T.ShaderMaterial({uniforms:US,transparent:true,depthWrite:false,vertexShader:`attribute float q;uniform float t,k,px;uniform vec3 at;uniform vec2 wind;varying float a;void main(){vec3 b=vec3(30.,15.,30.),p=position*b;p.y-=t*(1.1+q*.9);p.x+=sin(t*(.6+q)+q*40.)*.6;p.z+=cos(t*(.5+q*.8)+q*70.)*.6;p.xz+=wind*t*1.3;p=mod(p-at+b*.5,b)-b*.5+at;vec4 m=viewMatrix*vec4(p,1.);float d=-m.z;a=step(fract(q*7.3),k)*smoothstep(.5,2.,d)*(1.-smoothstep(10.,16.,d));gl_PointSize=(.055+.06*fract(q*13.))*px/max(d,.5);gl_Position=projectionMatrix*m;}`,fragmentShader:'uniform vec3 tint;varying float a;void main(){float r=length(gl_PointCoord-.5);float c=a*smoothstep(.5,.15,r);if(c<.01)discard;gl_FragColor=vec4(tint,c*.9);}'}));
for(const m of[rain,snow]){m.frustumCulled=false;m.visible=false;m.renderOrder=5;W.scene.add(m)}
// little crowns where the drops land
const DN=70,drops=Array.from({length:DN},()=>({t:R()}));const splash=new T.InstancedMesh(new T.RingGeometry(.035,.06,9).rotateX(-Math.PI/2),new T.MeshBasicMaterial({color:0xbcd0ea,transparent:true,opacity:.4,depthWrite:false}),DN);splash.frustumCulled=false;splash.visible=false;W.scene.add(splash);const mt=new T.Matrix4();

// ---- the sky and the light under it. Runs after World has set them for the time of day
const c1=new T.Color(),grey=(o,night,noon,day,k)=>{if(k>0)o.lerp(c1.set(night).lerp(new T.Color(noon),day),k)};let last=0;
W.after.push((t,px,pz,cam,day,o)=>{const dt=clamp(t-last,0,.1);last=t;dry=smooth(130,190,px);const r=wx.rain*(1-dry),s=wx.snow*(1-dry),f=wx.fog*(1-dry),k=Math.max(r*.85,s*.7,f*.55),{skyU,sun,hemi,edge}=o,fog=W.scene.fog;
 grey(skyU.top.value,0x14162a,0x5a6284,day,k*.85);grey(skyU.mid.value,0x272b48,0x8a86a4,day,k*.85);grey(skyU.low.value,0x3c3f60,0xa8a2b4,day,k*.8);grey(skyU.ember.value,0x4c4a70,0xb4a6b4,day,k*.85);grey(fog.color,0x33364f,s>r?0xa9a8bc:0x8c89a0,day,Math.max(k*.8,f*.7));skyU.storm.value=Math.max(skyU.storm.value,k*.9);
 // light fog: it closes in the distance and leaves what is near alone
 fog.near+=(34-r*10-s*10-f*20-fog.near)*(1-dry);fog.far+=(118-r*18-s*22-f*50-fog.far)*(1-dry);sun.intensity*=1-.5*k;edge.intensity=o.edgeI*(1-.6*k);hemi.intensity*=1+.18*s-.08*r;
 WX.x=W.room.on?0:wx.white*(1-dry);WX.y=W.room.on?0:wx.wet*(1-dry);U.t.value=t;U.at.value.copy(cam.position);const g=wx.gust=.6+.4*Math.sin(t*.31)+.25*Math.sin(t*.83);U.wind.value.set(.9*g,.35*g);U.tint.value.set(0xaebfdc).lerp(c1.set(0xe8ecff),s>r?1:0).multiplyScalar(.6+.4*day);
 rain.visible=r>.02;U.k.value=r;snow.visible=s>.02;US.k.value=s;US.px.value=innerHeight*1.07;splash.visible=r>.05;
 if(splash.visible){for(let i=0;i<DN;i++){const d=drops[i];d.t+=dt*3.6;if(d.t>1){d.t=R()*.3;const a=R()*6.3,q=1.5+Math.sqrt(R())*10;d.x=px+Math.sin(a)*q;d.z=pz+Math.cos(a)*q;const lake=W.POOLS.some(p=>W.shore(p,d.x,d.z)<0);d.y=(lake||W.inRiver(d.x,d.z)&&!W.onBridge(d.x,d.z)?W.ground(d.x,d.z)>-.5&&!lake?W.ground(d.x,d.z):lake?W.POOLS[0].y:-.55:W.ground(d.x,d.z))+.03;d.on=R()<r}const z=d.on?.5+d.t*2.2:0;mt.makeScale(z,1,z).setPosition(d.x||px,d.y||-9,d.z||pz);splash.setMatrixAt(i,mt)}splash.instanceMatrix.needsUpdate=true;splash.material.opacity=.38}});

// ---- what comes next. About a quarter of the time it does something
const NAMES={clear:'Clear',rain:'Rain',snow:'Snow',fog:'Light fog'},TOLD={rain:'Clouds have come over, and it starts to rain.',snow:'It has begun to snow.',fog:'A light fog comes up off the low ground.'};
// snow that has settled lies for three or four days, then thaws. After that there is a stretch without any, so it is not always winter
const DAY=W.DAY;let lie=0,rest=0;
let left=300+R()*240,want='clear',tell=()=>{};
function set(k,secs){const was=want;want=NAMES[k]?k:'clear';wx.kind=want;left=secs??(want==='clear'?330+R()*360:want==='fog'?90+R()*70:150+R()*130);if(want!=='clear'&&want!==was)tell(TOLD[want]);else if(was!=='clear'&&want==='clear')tell(was==='rain'?'The rain passes over.':was==='snow'?'The snow stops. It will lie for some days yet.':'The fog lifts.')}
function update(dt){left-=dt;if(left<=0){if(want==='clear'){const q=R();set(lie>0?q<.4?'snow':q<.6?'fog':'clear':wx.white>.2?'fog':q<.52||q<.85&&rest>0?'rain':q<.85?'snow':'fog')}else set('clear')}
 const to=(n,v,up,dn)=>wx[n]+=clamp(v-wx[n],-dt/dn,dt/up);to('rain',want==='rain'?1:0,14,10);to('snow',want==='snow'?1:0,14,12);to('fog',want==='fog'?.7:0,25,20);
 to('wet',wx.rain>.3?1:0,35,120);if(wx.white>.6&&wx.snow>.3&&lie<=0&&rest<=0){lie=DAY*(3+R());rest=DAY*4}
 if(lie>0)lie-=dt;else if(wx.white<.05&&rest>0)rest-=dt;to('white',wx.snow>.3?1:lie>0?Math.max(.8,Math.min(wx.white,.8+lie/DAY*.1)):0,75,wx.rain>.3&&lie<=0?200:420)}
// skip ahead to how a spell looks once it has settled in: for loading a game, and for the Help tab's button
const settle=()=>{for(const n of['rain','snow'])wx[n]=want===n?1:0;wx.fog=want==='fog'?.7:0;if(wx.rain)wx.wet=1;lie=0;wx.white=wx.snow?1:0};
return{update,set(...a){rest=lie>0?rest:0;set(...a)},settle,wx,get left(){return left},set tell(f){tell=f},name:()=>NAMES[want],save:()=>[want,Math.round(left),Math.round(wx.wet*100),Math.round(wx.white*100),Math.round(lie),Math.round(rest)],load(l){const ok=Array.isArray(l)&&NAMES[l[0]],f=tell;tell=()=>{};set(ok?l[0]:'clear',ok?clamp(+l[1]||60,5,700):undefined);tell=f;wx.wet=ok?clamp(l[2]/100||0,0,1):0;wx.white=ok?clamp(l[3]/100||0,0,1):0;lie=ok?clamp(l[4]??(wx.white>.5?DAY*2:0),0,DAY*4)||0:0;rest=ok?clamp(+l[5]||0,0,DAY*4):0;for(const n of['rain','snow'])wx[n]=want===n?1:0;wx.fog=want==='fog'?.7:0},
 say:()=>dry>.5?Desert.storm.now>.3?'A sandstorm is blowing.':'The sky is clear and the sun is fierce by day.':want==='rain'?'It is raining.':want==='snow'?'It is snowing.':want==='fog'?'There is a light fog.':wx.white>.4?'It is clear, and there is snow on the ground.':wx.wet>.4?'The rain has just stopped.':'The weather is clear.'}})();
