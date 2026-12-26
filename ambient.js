// The sounds of the valley going about its day. Everything is made in code, except the villagers' voices, which are recordings in voices.js, and the animals, in calls.js.
// Each sound has a place: it grows louder as you come near, and sits to the left or right of the picture.
// Ambient(live).update(dt, scene) is called once a frame. scene: {x, z, yaw, day, people, hens, sheep, dogs, cart, fires, mill, river, smith, busy}
const Ambient=live=>{ // live() gives the audio context, or null when sound is off
const R=Math.random,PI=Math.PI,clamp=(v,a,b)=>v<a?a:v>b?b:v,sm=(a,b,v)=>{v=clamp((v-a)/(b-a),0,1);return v*v*(3-2*v)},v=(x,d=.1)=>x*(1-d+R()*d*2);
let ctx,out,room,noise,beds,S={x:0,z:0,yaw:0,day:0};
function on(){const c=live();if(!c){if(ctx&&out)out.gain.setTargetAtTime(0,ctx.currentTime,.05);return null}if(c!==ctx){ctx=c;const n=c.sampleRate;noise=c.createBuffer(1,n*4,n);const d=noise.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=R()*2-1;
  const comp=c.createDynamicsCompressor();comp.threshold.value=-20;comp.ratio.value=3;comp.connect(c.fx||c.destination);out=c.createGain();out.gain.value=0;out.connect(comp);
  // a soft echo, as if from walls and hillsides
  const ir=c.createBuffer(2,n*1.6,n);for(let k=0;k<2;k++){const q=ir.getChannelData(k);let l=0;for(let i=0;i<q.length;i++){const t=i/n;l+=((R()*2-1)-l)*.35;q[i]=l*Math.exp(-t*4.2)*(t<.012?0:1)}}const cv=c.createConvolver();cv.buffer=ir;room=c.createGain();room.gain.value=.5;room.connect(cv);cv.connect(out);
  beds={};for(const[k,type,f,q]of[['wind','bandpass',320,.5],['leaves','highpass',2600,.4],['river','bandpass',620,.55],['brook','bandpass',2100,.8],['fire','lowpass',380,.6],['rain','bandpass',1500,.35],['patter','highpass',3800,.4],['wheels','lowpass',190,1.1]]){const s=c.createBufferSource(),b=c.createBiquadFilter(),g=c.createGain(),p=c.createStereoPanner();s.buffer=noise;s.loop=true;b.type=type;b.frequency.value=f;b.Q.value=q;g.gain.value=0;s.connect(b);b.connect(g);g.connect(p);p.connect(out);s.start(0,R()*3);beds[k]={g:g.gain,f:b.frequency,p:p.pan}}}
 out.gain.setTargetAtTime(1.6,c.currentTime,.4);return c}
const far=(x,z)=>Math.hypot(x-S.x,z-S.z),pan=(x,z)=>{const d=far(x,z)||1;return clamp(((x-S.x)*Math.cos(S.yaw)-(z-S.z)*Math.sin(S.yaw))/d*sm(.5,6,d)*.8,-1,1)};
const level=(k,g,x,z,t=.35)=>{const b=beds[k];b.g.setTargetAtTime(g,ctx.currentTime,t);if(x!==undefined)b.p.setTargetAtTime(pan(x,z),ctx.currentTime,t)};
// a place to put one sound: quieter, duller and more echoing with distance. Gives back a node, or null if it is out of earshot
function spot(x,z,vol,reach,dur=1){const d=far(x,z);if(d>reach)return null;const c=ctx,k=vol*Math.pow(1-d/reach,1.7),g=c.createGain(),f=c.createBiquadFilter(),p=c.createStereoPanner(),w=c.createGain();g.gain.value=k;f.type='lowpass';f.frequency.value=12000*Math.pow(1-d/reach*.93,1.5)+500;p.pan.value=pan(x,z);w.gain.value=.12+.5*d/reach;g.connect(f);f.connect(p);p.connect(out);f.connect(w);w.connect(room);setTimeout(()=>{try{p.disconnect();w.disconnect()}catch{}},(dur+1)*1000);return g}
function hiss(to,type,f,q,vol,dur,o={}){const t=ctx.currentTime+(o.at||0),n=ctx.createBufferSource(),b=ctx.createBiquadFilter(),g=ctx.createGain(),a=o.attack||.003;n.buffer=noise;n.loop=true;b.type=type;b.Q.value=q;b.frequency.setValueAtTime(f,t);if(o.to)b.frequency.exponentialRampToValueAtTime(o.to,t+dur);g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(vol,t+a);g.gain.exponentialRampToValueAtTime(.0001,t+a+dur);n.connect(b);b.connect(g);g.connect(to);n.start(t,R()*3);n.stop(t+a+dur+.03)}
function tone(to,f,vol,dur,o={}){const t=ctx.currentTime+(o.at||0),s=ctx.createOscillator(),g=ctx.createGain(),a=o.attack||.003;s.type=o.type||'sine';s.frequency.setValueAtTime(f,t);if(o.to)s.frequency.exponentialRampToValueAtTime(o.to,t+a+dur);g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(vol,t+a);g.gain.exponentialRampToValueAtTime(.0001,t+a+dur);s.connect(g);g.connect(to);s.start(t);s.stop(t+a+dur+.03)}

// ---- voices: whole spoken lines, one small recording each. Only somebody close by is heard, and only quietly
const clips=new Map();
async function clip(v,line){const k=v+line;if(!clips.has(k)){const b=typeof SPOKEN==='object'&&SPOKEN[v]&&SPOKEN[v][line];if(!b)return null;clips.set(k,ctx.decodeAudioData(Uint8Array.from(atob(b),c=>c.charCodeAt(0)).buffer).catch(()=>null));if(clips.size>40)clips.delete(clips.keys().next().value)}return clips.get(k)}
// plays a line where the speaker stands. Gives back how many seconds it lasts, or 0 when it is not heard
async function voice(e,line,HEAR=11){const c=on(),d=far(e.x,e.z);if(!c||d>HEAR||!CASTING[e.id])return 0;const[v,rate]=CASTING[e.id],b=await clip(v,line);if(!b||live()!==c)return 0;const s=c.createBufferSource(),g=c.createGain(),f=c.createBiquadFilter(),p=c.createStereoPanner(),w=c.createGain();s.buffer=b;s.playbackRate.value=rate||1;
 // the words stay clear: distance makes them softer, not duller
 g.gain.value=(HEAR>11?.75:.5)*Math.pow(1-d/HEAR,1.25);f.type='lowpass';f.frequency.value=9500-420*d;p.pan.value=pan(e.x,e.z)*.8;w.gain.value=.05+.012*d;s.connect(g);g.connect(f);f.connect(p);p.connect(out);f.connect(w);w.connect(room);s.start();s.onended=()=>{p.disconnect();w.disconnect()};return b.duration/(rate||1)}

// ---- creatures. Their voices are recordings of real animals, in calls.js. The made-up sounds below stand in until those have loaded
const heard=new Map(),lastOne={};
function call(to,k,rate=1,vol=1){const l=typeof CALLS==='object'&&CALLS[k];if(!l)return false;let i=R()*l.length|0;if(l.length>1&&i===lastOne[k])i=(i+1)%l.length;lastOne[k]=i;const key=k+i,c=ctx;if(!heard.has(key))heard.set(key,c.decodeAudioData(Uint8Array.from(atob(l[i]),q=>q.charCodeAt(0)).buffer).catch(()=>null));
 heard.get(key).then(b=>{if(!b||live()!==c)return;const s=c.createBufferSource(),g=c.createGain();s.buffer=b;s.playbackRate.value=rate*v(1,.05);g.gain.value=1.55*vol;s.connect(g);g.connect(to);s.start()});return true}
const C={
 baa(to,low=1){if(call(to,'baa',low,.75))return;const c=ctx,t=c.currentTime,L=v(.75,.25),s=c.createOscillator(),a=c.createBiquadFilter(),g=c.createGain(),l=c.createOscillator(),lg=c.createGain(),f=v(235,.12)*low;s.type='sawtooth';s.frequency.setValueAtTime(f*1.05,t);s.frequency.linearRampToValueAtTime(f*.86,t+L);l.frequency.value=v(9.5);lg.gain.value=.34;l.connect(lg);lg.connect(g.gain);a.type='bandpass';a.Q.value=1.6;a.frequency.setValueAtTime(600,t);a.frequency.linearRampToValueAtTime(1150,t+.16);a.frequency.linearRampToValueAtTime(820,t+L);g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(.6,t+.08);g.gain.linearRampToValueAtTime(.45,t+L*.8);g.gain.linearRampToValueAtTime(0,t+L);const e=c.createGain();e.gain.setValueAtTime(1,t);e.gain.setValueAtTime(1,t+L*.8);e.gain.linearRampToValueAtTime(0,t+L);s.connect(a);a.connect(g);g.connect(e);e.connect(to);for(const q of[s,l]){q.start(t);q.stop(t+L+.02)}},
 cluck(to){if(call(to,'cluck',1,.7))return;const n=2+R()*4|0;for(let i=0;i<n;i++){const at=i*v(.17,.3);tone(to,v(560),.3,.06,{at,type:'triangle',to:v(390)});hiss(to,'bandpass',1500,3,.12,.03,{at})}if(R()<.25)tone(to,520,.4,.3,{at:n*.17,type:'sawtooth',attack:.05,to:880})},
 bark(to,big=1){if(call(to,'bark',big>1?1/big:1.05,.75))return;const n=1+R()*3|0;for(let i=0;i<n;i++){const at=i*v(.24,.15);tone(to,330/big,.55,.1,{at,type:'sawtooth',attack:.012,to:170/big});hiss(to,'bandpass',900/big,1.2,.5,.09,{at,attack:.01,to:500})}},
 snort(to){if(call(to,'snort',1,.7))return;hiss(to,'bandpass',420,1.2,.7,.34,{attack:.05,to:180});for(let i=0;i<8;i++)hiss(to,'lowpass',500,1,.3,.02,{at:.08+i*.035})},
 whinny(to){if(call(to,'whinny',1,.75))return;const c=ctx,t=c.currentTime,L=1.25,s=c.createOscillator(),g=c.createGain(),b=c.createBiquadFilter(),l=c.createOscillator(),lg=c.createGain();s.type='sawtooth';s.frequency.setValueAtTime(620,t);s.frequency.linearRampToValueAtTime(1050,t+.2);s.frequency.exponentialRampToValueAtTime(330,t+L);l.frequency.setValueAtTime(15,t);l.frequency.linearRampToValueAtTime(8,t+L);lg.gain.value=70;l.connect(lg);lg.connect(s.frequency);b.type='bandpass';b.frequency.value=1300;b.Q.value=.8;g.gain.setValueAtTime(.0001,t);g.gain.linearRampToValueAtTime(.42,t+.1);g.gain.linearRampToValueAtTime(.24,t+.7);g.gain.linearRampToValueAtTime(.0001,t+L);s.connect(b);b.connect(g);g.connect(to);for(const q of[s,l]){q.start(t);q.stop(t+L+.02)}setTimeout(()=>{if(live()===ctx)C.snort(to)},1250)},
 hoof(to,stone){tone(to,v(stone?760:210,.08),stone?.34:.42,.05,{to:stone?430:90});hiss(to,'bandpass',v(stone?1900:480),stone?2.4:1,stone?.5:.6,.035);if(stone)tone(to,v(2600),.05,.05)},
 knock(to){tone(to,v(170,.25),.5,.07,{to:95});hiss(to,'bandpass',v(700,.3),2.5,.4,.035)},
 creak(to){const f=v(330,.25),n=7+R()*8|0;for(let i=0;i<n;i++)tone(to,f*(1+i*.03),.11,.045,{at:i*.05,type:'sawtooth',to:f*.8})},
 bird(to,k){if(k===0){const f=v(3100,.1);for(let i=0;i<3+R()*5;i++)tone(to,f*(i%2?1.18:1),.16,.06,{at:i*.11,attack:.012,to:f*(i%2?.92:1.3)})}else if(k===1){let at=0;for(let i=0;i<4+R()*4;i++){const f=v(2300,.22),d=v(.12,.4);tone(to,f,.15,d,{at,attack:.02,to:f*v(1,.3)});at+=d+.05+R()*.08}}else if(k===2){const f=v(4300,.06);for(let i=0;i<9;i++)tone(to,f,.08,.022,{at:i*.048,to:f*1.12})}else for(let i=0;i<2;i++)tone(to,v(610,.03),.2,.28,{at:i*.42,attack:.06,to:i?470:560})},
 cricket(to){const f=v(4350,.05);for(let j=0;j<3;j++)for(let i=0;i<4;i++)tone(to,f,.07,.015,{at:j*.21+i*.026,attack:.004})},
 owl(to){if(call(to,'owl',1,.6))return;for(const[at,d]of[[0,.18],[.5,.14],[.72,.14],[.95,.5]])tone(to,v(390,.02),.3,d,{at,attack:.05,to:345})},
 caw(to){if(call(to,'caw',1,.7))return;for(let i=0;i<2+R()*2;i++){tone(to,v(620),.25,.2,{at:i*.36,type:'sawtooth',attack:.03,to:470});hiss(to,'bandpass',1500,2,.4,.2,{at:i*.36,attack:.03})}},
 howl(to){if(call(to,'howl'))return;tone(to,300,.3,1.1,{attack:.7,to:480});tone(to,480,.26,1.6,{at:1.2,attack:.3,to:330})},
 pop(to){hiss(to,'bandpass',v(2300,.5),2.5,.6,.012);if(R()<.4)tone(to,v(420,.4),.25,.02)},
 clang(to){tone(to,v(1240,.02),.24,.5);tone(to,v(2010,.02),.15,.4);hiss(to,'bandpass',4200,1,.2,.02);tone(to,170,.4,.06,{to:90})},
 // steel on steel, a blow landing on somebody, and the alarm bell by the well
 clash(to){for(const f of[1870,2790,4130,5320])tone(to,v(f,.05),.16,v(.28,.3),{attack:.001});hiss(to,'bandpass',v(5200),1,.5,.05);tone(to,v(240),.4,.07,{to:110})},
 thump(to){hiss(to,'lowpass',v(900),.8,.8,.09,{to:200});tone(to,v(130),.6,.12,{to:52})},
 bell(to){for(const[f,g,d]of[[392,.3,2.4],[784,.16,1.7],[940,.14,1.3],[1176,.1,1],[2090,.06,.5]])tone(to,f,g,d,{attack:.002});hiss(to,'bandpass',2400,1.5,.2,.03)},
 drip(to){tone(to,v(900,.4),.14,.05,{to:v(1700,.3)})}};

// a cry from somewhere in particular, asked for by the game: growl, snarl, snap, yelp, howl, baa, neigh, bark
const LOUD={grunt:.55,squeal:.8,deer:.8,howl:.8,growl:.85,snarl:1,snap:.8,yelp:.8};
// a bow let go beside you, and an arrow going into wood
function shot(k,x,z){const to=on()&&spot(x,z,.7,45,2);if(to)call(to,k,1,.75)||hiss(to,'lowpass',900,1,.5,.06)}
function cry(k,x,z,low=1){if(!on())return;const to=spot(x,z,LOUD[k]||.6,k==='howl'||k==='jackal'?70:38,k==='howl'?8:4);if(!to)return;k==='howl'?C.howl(to):k==='baa'?C.baa(to):k==='neigh'?C.whinny(to):k==='bark'?C.bark(to):['grunt','squeal','deer'].includes(k)?call(to,k,low,.8):call(to,k,low)||(k==='jackal'?[0,.5,.85,1.1].forEach((at,i)=>{tone(to,v(620+i*70,.06),.2,.34,{at,attack:.05,to:v(980,.08)})}):k==='snap'?tone(to,180,.3,.05,{to:90}):C.bark(to,k==='yelp'?.6:1.5))}
// something outside, heard through the wall when you are indoors: softer, and only the low part of it
function yon(x,z,vol,reach,dur){if(!World.room.on)return spot(x,z,vol,reach,dur);const g=spot(x,z,vol*.6,reach,dur);if(!g)return g;const f=ctx.createBiquadFilter();f.type='lowpass';f.frequency.value=900;f.connect(g);return f}
let T={growl:.2,cock:4,bird:1,hen:2,sheep:3,dog:8,caw:6,night:3,howl:25,mill:1,pop:0,drip:1,horse:9,gust:0,smith:0,t:0},G=.5;const due=(k,dt,next)=>{T[k]-=dt;if(T[k]>0)return false;T[k]=next();return true},pickOne=l=>l[R()*l.length|0];
function update(dt,p){S=p;const c=on();if(!c)return;T.t+=dt;const t=T.t,day=p.day,town=1-sm(14,40,Math.min(Math.hypot(p.x,p.z-19),Math.hypot(p.x-33,p.z-430),Math.hypot(p.x-350,p.z-292)-8)),shut=World.room.on,sand=shut?!!p.sand:p.x>176;
 // wind in the leaves, stronger on the hill
 G=.5+.3*Math.sin(t*.21)+.2*Math.sin(t*.53+2);const high=shut?0:sm(1.5,7,p.high||0);const blown=sand?Desert.storm.now:0;level('wind',(.05+.07*G+high*.12+blown*.34)*(shut?.35:1),p.x,p.z,1);beds.wind.f.setTargetAtTime(240+200*G+high*120+blown*(260+260*G),c.currentTime,1);level('leaves',shut?0:sand?.004:.006+.016*G*(1-town*.5),p.x,p.z,1);
 const r=Math.abs(p.z-p.river),w=shut?0:Math.pow(1-clamp(r/24,0,1),2);level('river',.32*w,p.x,p.river);level('brook',.12*w*w,p.x,p.river);if(w>.3&&due('drip',dt,()=>.1+R()*.5)){const to=spot(p.x+(R()-.5)*8,p.river+(R()-.5)*3,.35,18,.2);to&&C.drip(to)}
 let f=null,fd=16;for(const e of p.fires){const d=far(e.x,e.z);if(d<fd){fd=d;f=e}}level('fire',f?.2*Math.pow(1-fd/16,2):0,f?f.x:p.x,f?f.z:p.z);if(f&&due('pop',dt,()=>.03+R()*R()*.5)){const to=spot(f.x,f.z,.7*(.3+R()),16,.2);to&&C.pop(to)}
 // the cart: rumble, loose boards, hooves
 const k=p.cart;if(k){const d=far(k.x,k.z),q=Math.pow(clamp(1-d/34,0,1),1.8)*clamp(k.v/1.4,0,1.5);level('wheels',(k.stone?.62:.42)*q*(1+.35*Math.sin(t*23)*Math.sin(t*9.1)),k.x,k.z,.06);beds.wheels.f.setTargetAtTime(k.stone?300:170,c.currentTime,.2);
  while(k.hooves.length){const h=k.hooves.pop(),to=spot(h.x,h.z,.85,38,.3);to&&C.hoof(to,h.stone)}if(k.v>.3){k.rock=(k.rock||0)-dt*k.v;if(k.rock<0){k.rock=.35+R()*1.3;const to=spot(k.x,k.z,.3,26,.6);to&&(R()<.3?C.creak(to):C.knock(to))}}
  if(due('horse',dt,()=>14+R()*22)){const to=spot(k.hx,k.hz,.4,36,2);to&&(R()<.3?C.whinny(to):C.snort(to))}}
 // wolves with their blood up never quite stop growling, and the more of them there are the thicker it gets
 {const w=(p.wolves||[]).filter(f=>far(f.x,f.z)<16);if(w.length&&due('growl',dt,()=>(1+R()*1.3)/Math.min(2.2,.6+w.length*.4))){const f=pickOne(w);cry('growl',f.x,f.z,v(.88,.12))}}
 if(p.hour>4.8&&p.hour<8.5&&p.hens.length&&due('cock',dt,()=>16+R()*26)){const h=p.hens[0],to=spot(h.x,h.z,.6,60,3);to&&call(to,'crow')}
 if(p.hens.length&&due('hen',dt,()=>1.2+R()*3)){const h=pickOne(p.hens),to=spot(h.x,h.z,.6,20,1);to&&C.cluck(to)}
 if(p.sheep.length&&due('sheep',dt,()=>1.8+R()*5)){const h=pickOne(p.sheep),to=spot(h.x,h.z,.5,40,1);to&&C.baa(to,h.s<.8?1.35:1)}
 if(due('dog',dt,()=>9+R()*16)){const h=pickOne(p.dogs),to=spot(h.x,h.z,.42,34,1);to&&C.bark(to,h.big)}
 const wx=World.wx||{rain:0,snow:0};level('rain',(shut?.035:.2)*wx.rain,p.x,p.z,.8);level('patter',(shut?.055:.05)*wx.rain*(.75+.25*Math.sin(t*1.7)),p.x,p.z,.8);
 if(day>.25&&wx.rain<.3&&wx.snow<.6&&due('bird',dt,()=>(.7+R()*3.2)/(.4+day))){const a=R()*6.3,d=7+R()*18,to=yon(p.x+Math.cos(a)*d,p.z+Math.sin(a)*d,.95,32,2);to&&C.bird(to,R()*4|0)}
 if(due('caw',dt,()=>14+R()*24)){const a=R()*6.3,to=yon(p.x+Math.cos(a)*16,p.z+Math.sin(a)*16,.4,34,1.5);to&&C.caw(to)}
 if(day<.5){if(wx.rain<.3&&wx.white<.4&&due('night',dt,()=>.35+R()*1.1+day*3)){const a=R()*6.3,d=4+R()*14,to=yon(p.x+Math.cos(a)*d,p.z+Math.sin(a)*d,.7*(1-town*.4),24,1);to&&C.cricket(to)}if(due('howl',dt,()=>38+R()*50)){const to=yon(p.x-14,p.z-24,.5,44,4);to&&(sand?shut||cry('jackal',p.x-14,p.z-24):R()<.4?C.howl(to):C.owl(to))}}
 if(due('mill',dt,()=>1.5+R()*1.4)){const to=spot(p.mill.x,p.mill.z,.5,30,1);to&&(R()<.6?C.creak(to):C.knock(to))}
 // the smith, heard from across the square
 if(p.smith&&far(p.smith.x,p.smith.z)>9&&p.smith.hit){const to=spot(p.smith.x,p.smith.z,.32,48,1);to&&C.clang(to)}}
return{update,C,voice,spot,on,cry,shot}};
