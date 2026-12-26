// The hero's own work, made physical: sounds, flying chips and water, the swing of an axe, a felled tree, and a line in the river.
// Sfx makes every noise from scratch, so there are no sound files. Labour moves bodies and scenery. Neither decides what you gain.
const Sfx=live=>{ // live() gives the audio context, or null when sound is off
const R=Math.random;let buf,ctx,out;
function on(){const c=live();if(!c)return null;if(c!==ctx){ctx=c;buf=c.createBuffer(1,c.sampleRate*2,c.sampleRate);const d=buf.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=R()*2-1;const comp=c.createDynamicsCompressor();comp.threshold.value=-14;comp.connect(c.fx||c.destination);out=c.createGain();out.gain.value=3.4;out.connect(comp)}return c}
// filtered noise: scrapes, splashes, footfalls. at is a delay in seconds
function hiss(type,f,q,vol,dur,o={}){const c=on();if(!c)return;const t=c.currentTime+(o.at||0),n=c.createBufferSource(),b=c.createBiquadFilter(),g=c.createGain(),a=o.attack||.002;n.buffer=buf;n.loop=true;b.type=type;b.Q.value=q;b.frequency.setValueAtTime(f,t);if(o.to)b.frequency.exponentialRampToValueAtTime(o.to,t+dur);g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(vol,t+a);g.gain.exponentialRampToValueAtTime(.0001,t+a+dur);n.connect(b);b.connect(g);g.connect(out);n.start(t,R()*1.5);n.stop(t+a+dur+.02)}
// a struck body: a tone that dies away
function tone(f,vol,dur,o={}){const c=on();if(!c)return;const t=c.currentTime+(o.at||0),s=c.createOscillator(),g=c.createGain(),a=o.attack||.002;s.type=o.type||'sine';s.frequency.setValueAtTime(f,t);if(o.to)s.frequency.exponentialRampToValueAtTime(o.to,t+dur);g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(vol,t+a);g.gain.exponentialRampToValueAtTime(.0001,t+a+dur);s.connect(g);g.connect(out);s.start(t);s.stop(t+a+dur+.02)}
const v=(x,d=.12)=>x*(1-d+R()*d*2);
// recorded footsteps, in treads.js, made ready the first time they are needed
const feet={};let side=1;const LOUD={grass:.4,leaves:.4,dirt:.52,stone:.74,wood:.84,mud:.56,snow:.5,water:.42};
function ready(){if(typeof TREADS!=='object')return false;const c=on();if(!c)return false;if(feet.c!==c){feet.c=c;const all=[];for(const k in TREADS){const l=feet[k]={b:[],last:-1};TREADS[k].forEach((d,i)=>all.push([i,l,d]))}all.sort((a,b)=>a[0]-b[0]);const next=()=>{const q=all.shift();if(!q||feet.c!==c)return;c.decodeAudioData(Uint8Array.from(atob(q[2]),q=>q.charCodeAt(0)).buffer).then(b=>q[1].b.push(b),()=>{});setTimeout(next,20)};next()}return true}
// one foot on one surface. Never the same recording twice running, and never at quite the same pitch or strength
function tread(k,vol=1,o={}){if(!ready())return false;const l=feet[k];if(!l||!l.b.length)return false;let i=R()*l.b.length|0;if(l.b.length>1&&i===l.last)i=(i+1)%l.b.length;l.last=i;const c=feet.c,t=c.currentTime+(o.at||0),s=c.createBufferSource(),g=c.createGain(),f=c.createBiquadFilter(),p=c.createStereoPanner();s.buffer=l.b[i];s.playbackRate.value=v(o.rate||1,.06);g.gain.value=v(LOUD[k]*vol,.16)*.42;f.type='lowpass';f.frequency.value=o.dull||12000;p.pan.value=(o.pan||0);s.connect(f);f.connect(g);g.connect(p);p.connect(out);s.start(t);return true}
const S={hiss,tone,tread,
 // k: how hard the foot comes down, 1 at a run. sky: {snow, wet} from 0 to 1, how much lies on the ground
 step(on,k=1,sky={}){side=-side;const pan=side*.09,soft=Math.min(1,k),o={pan,rate:.94+.06*k,dull:3800+7000*soft},snow=sky.snow||0,wet=sky.wet||0;
  if(feet[on]&&feet[on].b.length||ready()&&feet[on]&&feet[on].b.length){const hard=on==='stone'||on==='wood',water=on==='water',deep=water?0:snow*(hard?.75:1);
   if(deep>.05)tread('snow',k*deep,o);if(deep<.9)tread(on,k*(1-deep*(hard?.6:1)),o);
   if(wet>.15&&!water&&deep<.5){if(on==='dirt'||on==='grass')tread('mud',k*wet*(on==='dirt'?.6:.28),o);tread('water',k*wet*(hard?.3:.14),{...o,rate:1.25})}return}
  k*=1.9;if(on==='mud'||on==='grass')k*=1.6;if(on==='stone'){hiss('bandpass',v(2100),1.2,.10*k,.045);tone(v(150),.10*k,.06,{to:70});hiss('highpass',4200,.7,.022*k,.05,{at:.035})}
  else if(on==='wood'){tone(v(128),.2*k,.11,{to:84});tone(v(240),.06*k,.07);hiss('bandpass',v(950),1.4,.07*k,.05)}
  else if(on==='dirt'){hiss('lowpass',v(850),.8,.17*k,.07);hiss('bandpass',v(2600),.9,.035*k,.06,{at:.02});tone(v(92),.09*k,.06,{to:55})}
  else if(on==='mud'){hiss('lowpass',v(520),3,.2*k,.1,{to:210});hiss('bandpass',v(1300),4,.04*k,.07,{at:.05,to:2100})}
  else{hiss('bandpass',v(3100),.6,.05*k,.1,{attack:.018});hiss('lowpass',v(420),.8,.12*k,.06)}},
 whoosh(k=1){k*=1.5;hiss('bandpass',v(420),1.5,.09*k,.19,{attack:.07,to:1500})},
 chop(depth=0){const p=1-depth*.22;hiss('bandpass',v(1500*p),1,.42,.035);hiss('highpass',3000,.7,.12,.03);tone(v(205*p),.34,.13,{to:120*p});tone(v(415*p),.16,.07);tone(v(690*p),.07,.05);for(let i=0;i<4;i++)hiss('bandpass',v(2600,.3),3,.05,.015,{at:.05+R()*.12})},
 creak(){for(let i=0;i<13;i++){const at=i*.095+R()*.05+(i>8?.1:0);hiss('bandpass',v(520+i*42,.25),9,.16+i*.02,.045,{at});tone(v(96+i*5,.2),.05,.05,{at,type:'sawtooth',to:70})}for(let i=0;i<5;i++)hiss('bandpass',v(1700,.3),1.5,.28,.03,{at:1.05+i*.1+R()*.06})},
 door(){tone(v(120),.34,.12,{to:60});for(let i=0;i<7;i++)tone(v(230+i*16,.1),.035,.06,{at:.05+i*.045,type:'sawtooth',to:200});hiss('lowpass',v(700),.8,.22,.08,{at:.42});tone(v(92),.35,.14,{at:.42,to:50})},
 crack(){for(let i=0;i<5;i++)hiss('bandpass',v(1500,.4),2.2,.34-.05*i,.03,{at:i*.022*(1+R())});tone(v(310),.2,.06,{to:140});hiss('highpass',3400,.6,.1,.18,{at:.05})},
 knock(){tone(v(150),.4,.12,{to:70});hiss('lowpass',v(600),.9,.2,.07);tone(v(190),.16,.08,{at:.16,to:90})},
 fall(){hiss('bandpass',900,.5,.16,.8,{attack:.75,to:2600})},
 jump(){S.whoosh(.55);hiss('lowpass',v(700),.8,.12,.07,{to:250})},
 land(f,sky){const real=ready()&&feet[f]&&feet[f].b.length;S.step(f,real?1.35:1,sky);tone(v(96),real?.16:.3,.11,{to:46});if(!real)hiss('lowpass',v(520),.8,.22,.1,{to:160});setTimeout(()=>S.step(f,real?1.1:1,sky),45)},
 thud(){tone(78,.6,.5,{to:32});hiss('lowpass',420,.8,.5,.28,{to:120});hiss('bandpass',2300,.5,.2,.7,{at:.03});for(let i=0;i<7;i++)hiss('bandpass',v(1900,.4),2,.12,.02,{at:.05+R()*.4})},
 pick(gem){hiss('bandpass',v(2900),1.4,.2,.03);tone(v(gem?3050:2250,.05),.10,gem?.5:.22);tone(v(gem?4570:3390,.05),.05,gem?.42:.16);tone(v(160),.2,.07,{to:80});for(let i=0;i<4;i++)hiss('bandpass',v(1500,.3),2,.05,.03,{at:.06+R()*.2})},
 cast(){S.whoosh(2.2);for(let i=0;i<16;i++)hiss('bandpass',v(3700,.08),8,.022,.012,{at:.2+i*.028})},
 plop(k=1){tone(v(300),.17*k,.11,{to:880});hiss('bandpass',v(1300),.8,.10*k,.14,{to:600});tone(v(520),.05*k,.06,{at:.09,to:1100})},
 splash(k=1){hiss('bandpass',v(1100),.5,.32*k,.34,{to:2500});hiss('highpass',3500,.5,.08*k,.4,{at:.05});for(let i=0;i<5;i++)tone(v(600,.4),.04*k,.05,{at:.08+R()*.3,to:v(1200,.3)})},
 nibble(){tone(v(720),.09,.05,{to:1000})},
 reel(){for(let i=0;i<3;i++)hiss('bandpass',v(2500,.05),9,.2,.018,{at:i*.036})},
 flop(){hiss('lowpass',v(1100),1,.2,.05);tone(v(170),.09,.05,{to:100})},
 sizzle(){hiss('highpass',v(4600),.6,.05,.55,{attack:.1});for(let i=0;i<5;i++)hiss('bandpass',v(3000,.4),3,.07,.012,{at:R()*.6})},
 burn(){hiss('bandpass',1900,.6,.16,.6,{to:500})},
 pluck(){hiss('bandpass',v(2700),1.2,.13,.07);tone(v(480),.05,.05,{to:900});hiss('highpass',3600,.6,.04,.14,{at:.05})},
 clang(i=0){tone(v(1240,.02),.13,.45);tone(v(2010,.02),.09,.36);tone(v(3380,.02),.05,.24);hiss('bandpass',4200,1,.15,.02);tone(180,.2,.06,{to:90})},
 forge(){hiss('lowpass',300,.7,.3,.8,{attack:.35,to:900});for(let i=0;i<8;i++)hiss('bandpass',v(2200,.4),3,.06,.015,{at:R()*.9})},
 bench(){hiss('bandpass',v(1500),.9,.13,.13,{attack:.03,to:2600});tone(v(210),.12,.06,{at:.16})},
 slash(hit){S.whoosh(1.3);if(hit){hiss('lowpass',v(1400),1,.34,.07,{at:.07,to:300});tone(v(130),.24,.1,{at:.07,to:60})}else tone(v(1750),.05,.15,{at:.08})},
 hurt(armoured){tone(v(120),.26,.12,{to:55});hiss('lowpass',900,.8,.22,.07);if(armoured)tone(v(1500),.07,.22)},
 eat(){for(let i=0;i<3;i++)hiss('bandpass',v(1900,.2),1.4,.13,.05,{at:i*.17})},
 drink(){for(let i=0;i<3;i++)tone(v(240),.12,.1,{at:i*.2,to:430})},
 cloth(){hiss('bandpass',v(2300),.6,.08,.13,{attack:.04,to:1300})},
 take(){hiss('lowpass',v(1200),.8,.12,.05);tone(v(330),.05,.06,{at:.02,to:420})}};
return S};

const Labour=(W,sfx)=>{
const T=THREE,R=Math.random,PI=Math.PI,{Kit,ball,cyl,bend}=Models,smooth=W.smooth;
// ---- bits: a pool of little pieces that fly, bounce, settle and vanish
const N=220,geo=new T.BoxGeometry(1,1,1),mk=m=>{const o=new T.InstancedMesh(geo,m,N);o.frustumCulled=false;o.count=N;for(let i=0;i<N;i++){o.setMatrixAt(i,new T.Matrix4().makeScale(0,0,0));o.setColorAt(i,new T.Color(1,1,1))}W.scene.add(o);return{o,n:0,p:Array(N).fill(null)}};
const dull=mk(new T.MeshPhongMaterial({shininess:8,specular:0x111111})),bright=mk(new T.MeshBasicMaterial({fog:false}));dull.o.castShadow=true;
const q=new T.Object3D(),col=new T.Color();
function bit(pool,x,y,z,o){const i=pool.n=(pool.n+1)%N;pool.p[i]={x,y,z,vx:o.vx||0,vy:o.vy||0,vz:o.vz||0,sx:o.s[0],sy:o.s[1],sz:o.s[2],a:R()*6,b:R()*6,wa:(R()-.5)*(o.spin??22),wb:(R()-.5)*(o.spin??22),t:0,life:o.life||4,g:o.g??9.8,drag:o.drag||0,wet:o.wet,rest:0};pool.o.setColorAt(i,col.set(o.c).multiplyScalar(.8+R()*.4));pool.o.instanceColor.needsUpdate=true}
function bits(dt){for(const pool of[dull,bright]){let any=false;pool.p.forEach((p,i)=>{if(!p)return;any=true;p.t+=dt;if(p.t>p.life){pool.p[i]=null;q.scale.setScalar(0);q.updateMatrix();pool.o.setMatrixAt(i,q.matrix);return}
  if(!p.rest){const k=Math.exp(-p.drag*dt);p.vy=(p.vy-p.g*dt)*k;p.vx*=k;p.vz*=k;p.x+=p.vx*dt;p.y+=p.vy*dt;p.z+=p.vz*dt;p.a+=p.wa*dt;p.b+=p.wb*dt;const f=W.ground(p.x,p.z)+p.sy*.5;if(p.wet?p.y<-.55&&p.vy<0:false){p.t=p.life;return}if(p.y<f&&p.vy<0){p.y=f;if(p.vy<-1.4&&!p.drag){p.vy*=-.32;p.vx*=.5;p.vz*=.5;p.wa*=.5;p.wb*=.5}else{p.rest=1;p.a=0;p.b*=1}}}
  const s=Math.min(1,(p.life-p.t)*2.5);q.position.set(p.x,p.y,p.z);q.rotation.set(p.a,p.b,p.rest?0:p.a*.7);q.scale.set(p.sx*s,p.sy*s,p.sz*s);q.updateMatrix();pool.o.setMatrixAt(i,q.matrix)});if(any)pool.o.instanceMatrix.needsUpdate=true}}
// soft puffs of dust
const dust=Array.from({length:14},()=>{const m=W.halo(0,-50,0,1,0xa89aa0,0);m.material.blending=T.NormalBlending;return{m,t:9}});let dn=0;
function puff(x,y,z,s=1){const d=dust[dn=(dn+1)%dust.length];d.t=0;d.s=s;d.m.position.set(x,y,z)}

// ---- chopping
const cutG=new Kit(true).add(bend(ball(1,16,12),v=>{v.z*=.55;v.y*=Math.abs(v.x)>.7?.7:1}),(x,y)=>new T.Color(Math.abs(y)>.72||Math.abs(x)>.86?0x5a3a26:0xe0b880).multiplyScalar(.82+.18*Math.sin(y*40)),0,0,0).geo();
const ray=new T.Raycaster();
function strikeAt(e,hero){const o=hero.root.position,y=W.ground(e.x,e.z)+.98,dx=e.x-o.x,dz=e.z-o.z,l=Math.hypot(dx,dz)||1;return{y,nx:-dx/l,nz:-dz/l}}
// how thick the trunk is at axe height, seen from where the hero stands
function girth(e,hero){const s=strikeAt(e,hero);ray.set(new T.Vector3(e.x+s.nx*2.4,s.y,e.z+s.nz*2.4),new T.Vector3(-s.nx,0,-s.nz));const probe=new T.Mesh(e.geo,Models.metal),h=[];probe.matrixWorld.copy(e.m.matrixWorld);probe.raycast(ray,h);return h.length?2.4-Math.min(...h.map(a=>a.distance)):.28}
function chop(e,hero){e.hits=(e.hits||0)+1;const s=strikeAt(e,hero),max=e.max||5,deep=Math.min(1,e.hits/max);
 if(!e.cut){const d=girth(e,hero);const c=new T.Mesh(cutG,Models.soft);c.receiveShadow=true;c.position.set(e.x+s.nx*(d-.02),s.y,e.z+s.nz*(d-.02));c.rotation.y=Math.atan2(s.nx,s.nz);W.scene.add(c);e.cut=c;e.cutR=Math.max(.14,Math.min(.4,d))}
 const r=e.cutR;e.cut.scale.set(r*(.45+deep*.42),.045+deep*.13,r*(.22+deep*.4));const p=e.cut.position,n=13+(deep*8|0);
 for(let i=0;i<n;i++){const a=(R()-.5)*2.1,v=1.3+R()*2.6,c=Math.cos(a),k=Math.sin(a),big=R()<.35;bit(dull,p.x+s.nx*.06,p.y+(R()-.5)*.08,p.z+s.nz*.06,{vx:(s.nx*c-s.nz*k)*v,vz:(s.nz*c+s.nx*k)*v,vy:1+R()*2.7,s:big?[.085+R()*.05,.014,.045]:[.035,.012,.022],c:R()<.2?0x5a3c2a:[0xe8c48c,0xd9ad72,0xf0d6a4][R()*3|0],life:3.5+R()*4})}
 for(let i=0;i<4;i++)bit(dull,e.x+(R()-.5)*2,W.ground(e.x,e.z)+3.1+R()*1.3,e.z+(R()-.5)*2,{vx:(R()-.5)*.6,vz:(R()-.5)*.6,vy:-.2,g:2.2,drag:1.9,spin:7,s:[.1,.008,.06],c:e.name==='Pine'?0x4d6a55:e.name==='Oak'?0x7d8a4e:0x5a4a50,life:6});
 e.shake=1;sfx.chop(deep)}
// ---- the tree goes over, away from you
const falling=[],logG=new Map();
// the felled part: everything below the cut is drawn in to a point, which closes the end with pale heartwood
function felled(g){if(logG.has(g))return logG.get(g);const o=g.clone(),p=o.attributes.position,c=o.attributes.color,n=o.attributes.normal;for(let i=0;i<p.count;i++)if(p.getY(i)<.5){p.setXYZ(i,0,.5,0);c.setXYZ(i,.95,.72,.44);n.setXYZ(i,0,-1,0)}logG.set(g,o);return o}
function fell(e,hero,done){const s=strikeAt(e,hero),g=new T.Group(),m=new T.Mesh(felled(e.geo),Models.soft);m.castShadow=true;m.scale.copy(e.m.scale);m.rotation.y=e.m.rotation.y;m.position.y=-.5*e.m.scale.y;if(e.leaf)m.add(new T.Mesh(e.leaf[0],e.leaf[1]));g.position.set(e.x,W.ground(e.x,e.z)+.44*e.m.scale.y,e.z);g.add(m);W.scene.add(g);const w=(R()-.5)*.7,c=Math.cos(w),k=Math.sin(w);falling.push({g,done,t:0,dx:-(s.nx*c-s.nz*k),dz:-(s.nz*c+s.nx*k),axis:new T.Vector3(),h:4.2*e.m.scale.y,c:e.name==='Pine'?0x4d6a55:e.name==='Oak'?0x7d8a4e:0x5a4a50});if(e.cut){W.scene.remove(e.cut);e.cut=null}e.hits=0;sfx.creak()}
function topple(dt,shake){for(let i=falling.length;i--;){const f=falling[i],was=f.t;f.t+=dt;const t=f.t,a=t<1.05?.09*smooth(0,1.05,t)+Math.sin(t*26)*.004:Math.min(1.47,.09+.62*(t-1.05)**2*2.35);f.axis.set(f.dz,0,-f.dx);f.g.quaternion.setFromAxisAngle(f.axis,a+(f.down?Math.sin((t-f.down)*17)*.03*Math.exp(-(t-f.down)*5):0));if(was<1&&t>=1)sfx.fall();
  if(a>=1.47&&!f.down){f.down=t;sfx.thud();shake(f.g.position);const p=f.g.position;for(let j=0;j<46;j++){const u=1+R()*f.h,x=p.x+f.dx*u+(R()-.5)*1.7,z=p.z+f.dz*u+(R()-.5)*1.7;bit(dull,x,W.ground(x,z)+.2+R()*.8,z,{vx:(R()-.5)*3.2,vz:(R()-.5)*3.2,vy:1+R()*2.6,g:3.5,drag:1.5,spin:9,s:[.11,.01,.07],c:j%5?f.c:0xb58c5c,life:3+R()*4})}for(let j=0;j<7;j++)puff(p.x+f.dx*(1+j*.55),W.ground(p.x+f.dx*(1+j*.55),p.z+f.dz*(1+j*.55))+.35,p.z+f.dz*(1+j*.55),1.6)}
  if(f.down&&f.done){W.scene.remove(f.g);falling.splice(i,1);f.done(f.dx,f.dz);continue}
  if(f.down&&t>f.down+3){f.g.position.y-=dt*.5}if(f.down&&t>f.down+5.2){W.scene.remove(f.g);falling.splice(i,1)}}}
// chips from a trunk lying down, and leaves if it is a branch that is being cut
function chips(x,y,z,leaf,q){for(let i=0;i<8+q*9;i++){const a=R()*6.28,v=.7+R()*2;bit(dull,x,y,z,{vx:Math.sin(a)*v,vz:Math.cos(a)*v,vy:1.4+R()*2.4,s:R()<.35?[.085,.014,.045]:[.035,.012,.022],c:R()<.25?0x5a3c2a:[0xe8c48c,0xd9ad72,0xf0d6a4][R()*3|0],life:3+R()*3})}if(leaf)for(let i=0;i<9;i++)bit(dull,x+(R()-.5),y+.2+R()*.5,z+(R()-.5),{vx:(R()-.5)*1.6,vz:(R()-.5)*1.6,vy:.8+R(),g:2.4,drag:1.8,spin:7,s:[.1,.008,.06],c:leaf,life:4})}
function regrow(e){e.hits=0;e.left=0;if(e.cut){W.scene.remove(e.cut);e.cut=null}e.full??=e.m.scale.x;e.grow=.01}

// ---- mining
function mine(e,hero){const s=strikeAt(e,hero),gem=e.res in MAGIC,c=e.res==='coal'?0x24222c:e.res==='silver'?0xcfd8e4:gem?MAGIC[e.res].c:0x8a7a7c,x=e.x+s.nx*.5,z=e.z+s.nz*.5,y=W.ground(e.x,e.z)+.62;for(let i=0;i<9;i++){const v=1+R()*2.2,a=(R()-.5)*2.4;bit(dull,x,y,z,{vx:(s.nx*Math.cos(a)-s.nz*Math.sin(a))*v,vz:(s.nz*Math.cos(a)+s.nx*Math.sin(a))*v,vy:1+R()*2.4,s:Array(3).fill(.03+R()*.06),c:i%3?0x77707c:c,life:2.5+R()*3})}for(let i=0;i<9;i++)bit(bright,x,y,z,{vx:s.nx*1.6+(R()-.5)*4,vz:s.nz*1.6+(R()-.5)*4,vy:1+R()*3,s:[.012,.012,.05],c:gem?c:[0xffe0a0,0xffa040][i&1],life:.25+R()*.3});puff(x,y,z,.6);sfx.pick(gem)}

// ---- fishing: a float, a line that sags, and a trout that does not want to come
const float=new Kit(true).add(ball(.07,12,9),0xe8432c).add(ball(.067,12,6),0xf0e8dc,0,-.024,0,0,0,0,1,.8).add(cyl(.006,.006,.13,5),0x3a2a20,0,.075,0).mesh();
const trout=new Kit(true).add(bend(ball(1,20,12),v=>v.set(v.x*.035*(1-.3*Math.max(0,v.z)),v.y*.065,v.z*.2)),(x,y,z)=>new T.Color(y>.02?0x5e7f7a:0xd3dcd8).multiplyScalar(Math.sin(z*90)*Math.sin(y*90)>.6?.6:1)).add(bend(new T.PlaneGeometry(.13,.12,2,2).rotateY(PI/2),v=>{if(v.z>0)v.y*=.3}),0x7f9a92,0,0,-.23).add(bend(new T.PlaneGeometry(.08,.05).rotateY(PI/2),v=>v),0x5e7f7a,0,.07,.01).mesh(Models.metal);
const LN=22,lg=new T.BufferGeometry();lg.setAttribute('position',new T.BufferAttribute(new Float32Array(LN*3),3));const line=new T.Line(lg,new T.LineBasicMaterial({color:0xe8eef4,transparent:true,opacity:.85}));line.frustumCulled=false;for(const o of[float,trout,line]){o.visible=false;W.scene.add(o)}
const rings=Array.from({length:4},()=>{const m=new T.Mesh(new T.RingGeometry(.9,1,30).rotateX(-PI/2),new T.MeshBasicMaterial({color:0xdcecff,transparent:true,opacity:0,depthWrite:false}));m.position.y=-50;W.scene.add(m);return{m,t:9}});let rn=0;
// how high the water stands: the lake at Thornmere lies above the river
const tide=z=>z>330?.25:-.5;
const ring=(x,z,s=1)=>{const r=rings[rn=(rn+1)%4];r.t=0;r.s=s;r.m.position.set(x,tide(z)+.01,z)};
function drops(x,z,n,k=1){for(let i=0;i<n;i++)bit(bright,x+(R()-.5)*.2,tide(z)+.05,z+(R()-.5)*.2,{vx:(R()-.5)*1.8*k,vz:(R()-.5)*1.8*k,vy:1.2+R()*2.4*k,s:[.022,.034,.022],c:0xa9cdf0,life:1.2,wet:1})}
const tip=new T.Vector3(),fp=new T.Vector3(),from=new T.Vector3();
// steps through one cast. Returns 'fish' or 'miss' once, when the line comes home.
function fish(a,dt,hero,chance,wait=1){const f=a.f??={ph:'cast',t:0,x:0,z:0},e=a.e;f.t+=dt;const O=hero.root.position,next=p=>{f.ph=p;f.t=0;f.n=0};
 if(f.ph==='cast'){if(!f.go){f.go=1;f.x=e.x+(R()-.5)*.7;f.z=e.z+(R()-.5)*.5}if(f.t>.62&&!f.fly){f.fly=1;sfx.cast()}if(f.t>1.25){next('wait');f.bite=wait*(1.3+R()*2.4)*(1-.35*(W.wx?W.wx.rain:0));sfx.plop();ring(f.x,f.z,.8);drops(f.x,f.z,7,.6);f.fly=0;f.go=0}}
 else if(f.ph==='wait'){if(f.t>f.bite-.75&&!f.n){f.n=1;sfx.nibble();ring(f.x,f.z,.35)}if(f.t>f.bite-.35&&f.n===1){f.n=2;sfx.nibble();ring(f.x,f.z,.45)}if(f.t>f.bite){f.win=R()<chance;next('pull');sfx.splash(.7);ring(f.x,f.z,1.1);drops(f.x,f.z,14)}}
 else if(f.ph==='pull'){f.tick=(f.tick||0)-dt;if(f.tick<0){f.tick=.13;sfx.reel()}const D=f.win?1.5:.75;if(f.t>(f.n+1)*.38&&f.t<1.2){f.n++;ring(f.x+(R()-.5)*.4,f.z+(R()-.5)*.4,.8);drops(f.x,f.z,6,.8);sfx.splash(.28)}if(f.win&&f.t>1.05&&!f.out){f.out=1;sfx.splash(.8);drops(f.x,f.z,20,1.2);ring(f.x,f.z,1.3)}if(f.t>D){if(f.win){next('hold');sfx.flop()}else{next('slack');return'miss'}}}
 else if(f.ph==='hold'){if(f.t>.3+f.n*.28&&f.n<2){f.n++;sfx.flop()}if(f.t>.85){f.out=0;next('cast');return'fish'}}
 else if(f.ph==='slack'&&f.t>.7)next('cast')}
function drawLine(a,m,dt,t){const f=a.f,p=f.ph,k=f.t;m.root.updateMatrixWorld(true);
 const rod=m.hand.children[0];if(rod)rod.localToWorld(tip.set(0,1.983,.677));let y=tide(f.z)+.035+Math.sin(t*2.1)*.014,x=f.x,z=f.z,sag=.5;trout.visible=false;
 if(p==='cast'&&k<1.25){const u=smooth(0,1,(k-.66)/.59);if(k<.66){x=tip.x;z=tip.z;y=tip.y-.45;sag=.02}else{from.set(tip.x,tip.y-.3,tip.z);x=from.x+(f.x-from.x)*u;z=from.z+(f.z-from.z)*u;y=from.y+(tide(f.z)-from.y)*u+Math.sin(u*PI)*1.1;sag=-.15}}
 else if(p==='wait'){const d=f.n===1?Math.max(0,1-(k-f.bite+.75)*5):f.n===2?Math.max(0,1-(k-f.bite+.35)*5):0;y-=d*.07}
 else if(p==='pull'){sag=.0;x+=Math.sin(k*11)*.22*(f.out?0:1);z+=Math.cos(k*8)*.16*(f.out?0:1);y-=.12;if(f.out){const u=smooth(1.05,1.5,k);m.wL.getWorldPosition(fp),fp.y-=.07;x=f.x+(fp.x-f.x)*u;z=f.z+(fp.z-f.z)*u;y=tide(f.z)+(fp.y-.1-tide(f.z))*u+Math.sin(u*PI)*.55;trout.visible=true;trout.position.set(x,y-.12,z);trout.rotation.set(-1.35+Math.sin(k*38)*.35,k*5,Math.sin(k*31)*.5)}}
 else if(p==='hold'){m.wL.getWorldPosition(fp),fp.y-=.07;x=fp.x;y=fp.y-.1;z=fp.z;sag=.35;const fl=Math.exp(-k*2.2);trout.visible=true;trout.position.set(x,y-.13,z);trout.rotation.set(-1.45+Math.sin(k*34)*.4*fl,m.root.rotation.y,Math.sin(k*27)*.4*fl)}
 else if(p==='slack'){const u=smooth(0,.7,k);x+=(tip.x-x)*u;z+=(tip.z-z)*u;y+=(tip.y-.45-y)*u;sag=.4*(1-u)}
 float.visible=line.visible=true;float.position.set(x,y,z);float.rotation.set(p==='wait'?Math.sin(t*1.7)*.12:0,0,p==='wait'?Math.cos(t*1.3)*.12:0);const c=lg.attributes.position;for(let i=0;i<LN;i++){const u=i/(LN-1);c.setXYZ(i,tip.x+(x-tip.x)*u,Math.max(tip.y+(y+.13-tip.y)*u-Math.sin(u*PI)*sag,tide(f.z)+.02),tip.z+(z-tip.z)*u)}c.needsUpdate=true}
let stepped=0;
// what is underfoot
const floor=(x,z)=>{if(W.away(x))return W.room.tiled&&W.room.tiled()?'stone':'wood';if(W.onBridge(x,z)||W.ground(x,z)>W.height(x,z)+.1)return'wood';if(W.paved(x,z)>.45)return'stone';const r=W.stream(x,z),pool=Math.min(...W.POOLS.map(p=>W.shore(p,x,z)));if(r<3.5||pool<.25)return'water';if(r<4.6||pool<2.2)return'mud';if(W.pathDist(x,z)<1.35)return'dirt';
 if(x>176)return'dirt';const f=W.far(x,z);if(f>.3){const w=W.wild(x,z);if(w.bog>.5)return'mud';if(w.wood>.62)return'leaves'}for(const e of W.trees)if(Math.abs(e.x-x)<2.4&&Math.abs(e.z-z)<2.4)return'leaves';return'grass'};
// snow and rain lying on the ground, as a foot finds it
const sky=()=>{const w=W.room.on?{}:W.wx||{};return{snow:smooth(.12,.6,w.white||0),wet:Math.min(1,w.wet||0)}};
// called every frame, after the hero has been posed
function update(dt,t,m,act,moving,loud,shake){
 if(moving){const s=Math.sin(m.ph)>0;if(s!==stepped){stepped=s;if(loud){const p=m.root.position,f=floor(p.x,p.z);const v=m.mo?m.mo.v*m.root.scale.x:5;sfx.step(f,.5+.5*smooth(1,5.4,v)+.28*smooth(5.6,8,v),sky());if(f==='water'&&W.stream(p.x,p.z)<4.6)ring(p.x,p.z,.6);if(f==='dirt'&&R()<.5&&!(W.wx&&W.wx.wet>.3))puff(p.x,p.y+.08,p.z,.22);if(f==='mud'&&R()<.4)for(let i=0;i<3;i++)bit(dull,p.x,p.y+.05,p.z,{vx:(R()-.5)*1.4,vz:(R()-.5)*1.4,vy:.8+R(),s:[.025,.02,.025],c:0x3a3038,life:1.5})}}}
 if(act&&act.k==='fish'&&act.f)drawLine(act,m,dt,t);else float.visible=line.visible=trout.visible=false;
 bits(dt);topple(dt,shake);for(const d of dust){if(d.t>1.6)continue;d.t+=dt;const k=d.t/1.6;d.m.scale.setScalar(d.s*(.5+k*1.6));d.m.material.opacity=Math.max(0,.26*(1-k));d.m.position.y+=dt*.25}for(const r of rings){if(r.t>1.3)continue;r.t+=dt;const k=r.t/1.3;r.m.scale.setScalar(r.s*(.12+k*.95));r.m.material.opacity=Math.max(0,.75*(1-k))}
 for(const e of W.trees){if(e.shake>0){e.shake=Math.max(0,e.shake-dt*2.6);e.m.rotation.z=Math.sin(e.shake*22)*.022*e.shake}if(e.grow){e.grow=Math.min(1,e.grow+dt*.7);e.m.scale.setScalar(e.full*(.15+.85*smooth(0,1,e.grow)));if(e.grow>=1)e.grow=0}}}
return{update,girth,chop,chips,fell,mine,fish,regrow,floor,sky,falling,puff}};
