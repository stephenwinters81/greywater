// What you hear inside a building: the fire, feet on the boards, boards that creak, people drinking and eating, and chairs being moved.
// The recordings are in roomclips.js, which loads after the game has started; until then rooms sound as they did before.
// Every sound comes from somebody you can see doing it. game.js hands every pose of every person to seen(), and what they do decides what is heard:
// a foot coming down, a mug at the lips, a mug set back on the table. There is no murmur of talk on purpose: the owner does not want mumbling.
// RoomSounds(W,h). h: ambient, sfx, hero() {x, z, yaw, playing}, me (the hero's figure), busy() while a conversation is open, tiled() when the floor is
// stone, mug() while you sit with a full mug: {t: the clock its sips go by}
const RoomSounds=(W,h)=>{
const R=Math.random,TAU=Math.PI*2,clamp=(v,a,b)=>v<a?a:v>b?b:v,on=()=>W.room.on&&h.hero().playing;W.room.tiled=()=>h.tiled();
// how loud each kind is, how far it carries in metres, and how much of it there may be: at rest a room allows about one table sound a second
// LOUD is all of it together, set so that a full tavern sits about six decibels under its own band
const LOUD=4.4,KIND={fire:{v:.4},step:{v:.105,far:11},stone:{v:.11,far:11},creak:{v:.13,far:10},sip:{v:.15,far:7,cost:1},gulp:{v:.17,far:7,cost:1},mug:{v:.20,far:8.5,cost:.7},clink:{v:.12,far:9,cost:.8},spoon:{v:.10,far:7,cost:.8},bite:{v:.11,far:5.5,cost:1.2},chair:{v:.13,far:9,cost:1},ahh:{v:.09,far:5},log:{v:.2,far:14}};
// acts that are meals or drinks. every: seconds in one round, at: how far through it the sound comes, of: one of these. Add to it from anywhere
const meals={supper:{every:4.2,at:.64,of:['spoon','bite','sip']}};
let ctx=null,out,hall,wet,clips=new Map();const last={},log=[];

// ---- playing. The room has a short echo of its own: small rooms are dry, halls ring a little
const list=k=>typeof ROOMCLIPS==='object'&&ROOMCLIPS[k]||k==='stone'&&typeof TREADS==='object'&&TREADS.stone;
const ready=()=>typeof ROOMCLIPS==='object';
function desk(){const c=h.ambient.on();if(!c)return null;if(c===ctx)return c;ctx=c;clips=new Map();fire=null;out=c.createGain();out.gain.value=LOUD;level=1;{const q=c.createDynamicsCompressor();q.threshold.value=-18;q.ratio.value=5;q.attack.value=.002;q.release.value=.18;out.connect(q);q.connect(c.fx||c.destination)}
 const n=c.sampleRate,ir=c.createBuffer(2,n*.55|0,n);for(let k=0;k<2;k++){const q=ir.getChannelData(k);let l=0;for(let i=0;i<q.length;i++){const t=i/n;l+=((R()*2-1)-l)*(.75-.6*Math.min(1,t*3));q[i]=t<.006?0:l*Math.exp(-t*11)}}
 hall=c.createConvolver();hall.buffer=ir;wet=c.createGain();wet.gain.value=.5;hall.connect(wet);wet.connect(out);return c}
function load(k,i){const c=ctx,key=k+i;if(!clips.has(key))clips.set(key,c.decodeAudioData(Uint8Array.from(atob(list(k)[i]),q=>q.charCodeAt(0)).buffer).catch(()=>null));return clips.get(key)}
const place=(x,z)=>{const p=h.hero(),dx=x-p.x,dz=z-p.z,d=Math.hypot(dx,dz);return{d,pan:d<.05?0:clamp((dx*Math.cos(p.yaw)-dz*Math.sin(p.yaw))/d,-1,1)*Math.min(1,d/4)*.7}};
// one sound at a place. o: vol, rate, at (seconds from now), n (which recording), must. False when it is not heard
let heat=0;
function play(k,x,z,o={}){const K=KIND[k],l=K&&on()&&list(k);if(!l||!l.length)return false;const{d,pan}=place(x,z);if(d>K.far)return false;
 if(K.cost){if(!o.must&&R()<(heat-.8)/2)return false;heat+=K.cost}
 const c=desk();if(!c)return false;let i=o.n!==undefined?o.n%l.length:R()*l.length|0;if(o.n===undefined&&l.length>1&&i===last[k])i=(i+1)%l.length;last[k]=i;
 const t=c.currentTime+(o.at||0),near=1-d/K.far,v=K.v*(o.vol||1)*Math.pow(near,1.35)*(.88+R()*.24);
 load(k,i).then(b=>{if(!b||ctx!==c)return;const s=c.createBufferSource(),g=c.createGain(),f=c.createBiquadFilter(),p=c.createStereoPanner(),w=c.createGain();s.buffer=b;s.playbackRate.value=(o.rate||1)*(o.n!==undefined?1:.96+R()*.08);g.gain.value=v;f.type='lowpass';f.frequency.value=2600+9000*near;p.pan.value=pan;w.gain.value=.25+.5*(1-near);
  s.connect(g);g.connect(f);f.connect(p);p.connect(out);f.connect(w);w.connect(hall);s.start(Math.max(t,c.currentTime));s.onended=()=>{p.disconnect();w.disconnect()}});
 if(log.push(k)>400)log.shift();return true}

// ---- the fire. One long recording that runs round without a seam, with a log settling now and then
let fire=null,near=null,look=0,settle=8,level=0;
// which fire it is: those the rooms put in W.fires, and the long fire in the ruling houses
const HALL={x:1280,z:999.7},hearth=()=>{const r=W.room;if(r.X===HALL.x)return HALL;let b=null,bd=11;for(const f of W.fires)if(W.away(f.x)){const d=Math.hypot(f.x-r.X,f.z-r.Z);if(d<bd){bd=d;b=f}}return b};
function burn(dt){const c=desk();if(!c){if(ctx&&level){level=0;out.gain.setTargetAtTime(0,ctx.currentTime,.05)}return}if((look-=dt)<0){look=.5;near=on()?hearth():null}
 if(near&&!fire&&list('fire')){const f=fire={c,g:c.createGain(),p:c.createStereoPanner(),f:c.createBiquadFilter()};f.g.gain.value=0;f.f.type='lowpass';f.f.frequency.value=9000;f.g.connect(f.f);f.f.connect(f.p);f.p.connect(out);load('fire',0).then(b=>{if(!b||fire!==f)return;const s=c.createBufferSource(),e=ROOMCLIPS.loop;s.buffer=b;s.loop=true;s.loopStart=e[0];s.loopEnd=e[1];s.connect(f.g);s.start(0,e[0]+R()*(e[1]-e[0]-.1));f.s=s})}
 if(!fire)return;if(!near){fire.g.gain.setTargetAtTime(0,c.currentTime,.12);fire.idle=(fire.idle||0)+dt;if(fire.idle>4){try{fire.s&&fire.s.stop()}catch{}fire.p.disconnect();fire=null}return}
 fire.idle=0;const{d,pan}=place(near.x,near.z);
 // warm and close at the hearth, still there at the far wall
 fire.g.gain.setTargetAtTime(KIND.fire.v*(.2+.8/(1+Math.pow(d/2.6,2))),c.currentTime,.25);fire.f.frequency.setTargetAtTime(3200+7000/(1+d*d/9),c.currentTime,.25);fire.p.pan.setTargetAtTime(pan*.75,c.currentTime,.12);
 if((settle-=dt)<0&&list('log')){settle=14+R()*26;play('log',near.x,near.z)}}

// ---- people. Each figure is remembered by what it was doing a moment ago
const was=new WeakMap(),wood=()=>!h.tiled();let creaked=0;
// some boards creak and most do not, and it is always the same ones, so you learn where they are
const board=(x,z)=>{const a=Math.floor(x*1.7),b=Math.floor(z*.9),v=Math.sin(a*127.1+b*311.7)*43758.5453;return v-Math.floor(v)};
function foot(m,o,x,z,v,hero){const small=m.root.scale.y<.85,k=wood()?'step':'stone',push=clamp(.55+v*.28,.6,1.25);
 if(!hero)play(k,x,z,{vol:push*(small?.55:1),rate:small?1.22:o.gait});
 if(!wood()||creaked>0||small)return;const b=board(x,z);if(b<.085||R()<.012){creaked=.7+R()*1.1;play('creak',x,z,{n:b*999|0,rate:.92+b*1.6,vol:(hero?.8:1)*push,at:.03})}}
const SAT=/^(tipple|listen|parley|gab|cards|dicing|pieces|sit|hone|ledger|sup)$/;
// m: the figure, a: what it was posed with (motion.js)
function seen(m,x,z,a){if(m.bowl||a.act==='sup'||a.act==='supper')bowl(m,a);if(!on()||!ready()||!m.root.visible||!m.mo)return;const p=h.hero();if(Math.abs(x-p.x)>16||Math.abs(z-p.z)>22)return;const hero=m===h.me;let o=was.get(m);if(!o||o.x===undefined||Math.hypot(o.x-x,o.z-z)>1.6){o={x,z,act:a.act||'',side:Math.sin(m.mo.ph*TAU)>0,gait:.94+R()*.12,c:-1};was.set(m,o);return}
 const v=m.mo.v*m.root.scale.x,side=Math.sin(m.mo.ph*TAU)>0,act=a.act||'';
 if(side!==o.side){o.side=side;if(v>.3&&!a.air&&!a.ride)foot(m,o,x,z,v,hero)}
 // sitting down and getting up
 const sat=SAT.test(act),sat0=SAT.test(o.act);if(!hero&&sat!==sat0&&wood()&&act!=='chat'&&o.act!=='chat')play('chair',x,z,{vol:sat?1:.8});
 // round and round: c is how far through a sip, a mouthful or a mug put on the table they are. Each rule matches what the arm does in tavern.js
 let c=-1;const mark=q=>o.c>=0&&act===o.act&&c>=q&&(o.c<q||o.c>c+.5),glass=h.tiled(),mug=k=>play('mug',x,z,{vol:k,rate:glass?1.5:1});
 if(act==='tipple'||act==='listen'||hero&&act==='seat'&&h.mug()){const q=hero?h.mug():a;c=((hero?q.t:a.tt)*.11+(hero?1:a.sd))%1;const me=hero?{must:true,vol:1.1}:{};
  if(mark(.73)&&(hero||R()<.75))play(R()<(glass?.8:.45)?'sip':'gulp',x,z,{...me,rate:o.gait});if(mark(.8)&&R()<(hero?.8:.4))play('gulp',x,z,{...me,rate:o.gait,vol:.8});if(mark(.9)&&(hero||R()<.6))mug(hero?1:.8);if(hero&&mark(.95)&&R()<.25)play('ahh',x,z)}
 else if(act==='serve'){c=(a.t%3.4)/3.4;if(mark(.3))mug(1);if(mark(.42)&&R()<.4)play('clink',x,z)}
 else if(act==='offer'){c=(a.t%4.2)/4.2;if(mark(.3))play('clink',x,z,{rate:1.25})}
 else if(act==='sup'){c=mouthful(a);if(mark(.14)&&R()<.6)play('spoon',x,z,{vol:.8});if(mark(.64)&&R()<.5)play(R()<.75?'bite':'sip',x,z,{rate:o.gait})}
 else if(meals[act]){const q=meals[act];c=((a.t||0)/q.every+(o.gait*37%1))%1;if(mark(q.at)&&R()<.8)play(q.of[R()*q.of.length|0],x,z,{rate:o.gait})}
 o.c=c;o.act=act;o.x=x;o.z=z}

// ---- a bowl of stew. sups(f,s): is this guest eating just now, rather than drinking? Most do at noon and in the evening
const sups=(f,s)=>{if(!ready()||s&&s.t==='fire')return false;const q=h.hour(),n=Math.floor(q/1.5);let k=n*131+7;for(const c of f.id)k=k*31+c.charCodeAt(0)>>>0;return k%100<(q>11.5&&q<14.5||q>17&&q<21.5?60:18)};
const mouthful=a=>((a.tt||0)/4.2+(a.sd||0))%1;
function bowl(m,a){const on=a.act==='sup'||a.act==='supper';if(!on){m.bowl.visible=false;return}if(!m.bowl){const{Kit,lathe}=Models,k=new Kit(true);k.add(lathe([[.03,0],[.075,.02],[.1,.065],[.094,.068],[.07,.03]],20),0x8a6440).add(new THREE.CircleGeometry(.088,20).rotateX(-Math.PI/2),0x8a4a26,0,.052,0);for(let i=0;i<4;i++)k.add(new THREE.SphereGeometry(.015,8,6),[0xc87a3a,0x8a9a4a,0xd8c08a,0x6a3a24][i],Math.sin(i*1.9)*.045,.054,Math.cos(i*1.9)*.045);m.root.add(m.bowl=k.mesh())}
 const s=m.root.scale.y;m.bowl.visible=true;m.bowl.position.set(0,(.8+(a.up||0))/s,.5)}
Models.HELD.spoon=()=>{const{Kit,cyl,ball}=Models;return new Kit(true).add(cyl(.006,.008,.15,7),0xa07a4c,0,.055,0).add(ball(1,12,8).scale(.021,.03,.009),0xa07a4c,0,.15,0)};
// the spoon goes down into the bowl, comes up level, and is held at the mouth a moment
{const A=Motion.ACTS,{smooth}=Models,mix=(a,b,k)=>a.map((v,i)=>v+(b[i]-v)*k),bump=(a,b,c,d,x)=>smooth(a,b,x)*(1-smooth(c,d,x));
 A.sup=(P,x,o)=>{A.gab(P,x,o);const c=mouthful(o),u=o.up||0,k=bump(.38,.58,.7,.86,c),dip=bump(.02,.12,.24,.36,c),at=mix([.14,.93-.035*dip,.42+.03*dip],[.1,1.1,.25],k),a=mix([-.55,-.6,.35],[-.75,.12,-.45],k);
  P.arm[0]={at:[-.13,.85+u,.44],wide:.5,curl:.35};P.arm[1]={at:[at[0],at[1]+u,at[2]],dir:a,wide:.6+.15*k};P.tool={a,e:mix([.3,.1,.9],[.2,.95,0],k)};P.sp=[.2-.04*k,0,0];P.hd=[.3-.16*k,.1*Math.sin(x*.4+(o.sd||0))*(1-k),0]}}

// ---- your own mouthfuls, wherever you are
const own=(k,n,gap)=>{if(!list(k))return false;const p=h.hero(),c=desk();if(!c)return false;for(let i=0;i<n;i++)load(k,R()*list(k).length|0).then(b=>{if(!b||ctx!==c)return;const s=c.createBufferSource(),g=c.createGain();s.buffer=b;s.playbackRate.value=.95+R()*.1;g.gain.value=KIND[k].v*1.5*(1-i*.12);s.connect(g);g.connect(out);s.start(c.currentTime+i*gap)});return true};
{const eat=h.sfx.eat,drink=h.sfx.drink;h.sfx.eat=()=>own('bite',2,.42)||eat();h.sfx.drink=()=>own('gulp',2,.55)||drink()}

// ---- every frame. While you talk to somebody the room steps back
let queue=null,wait=false;
function update(dt){heat=Math.max(0,heat-dt);creaked-=dt;if(!ready())return;if(!on()&&!fire)return;burn(dt);if(!ctx||!h.ambient.on())return;const v=h.busy()?.55:1;if(v!==level){level=v;out.gain.setTargetAtTime(v*LOUD,ctx.currentTime,.25)}
 // made ready one at a time, so that the first evening in a tavern does not stutter
 queue??=Object.keys(KIND).filter(k=>list(k)).flatMap(k=>list(k).map((_,i)=>[k,i]));if(queue.length&&!wait&&desk()){wait=true;load(...queue.pop()).then(()=>{wait=false})}}
return{seen,sups,update,play,meals,KIND,stone:()=>h.tiled(),log,ready,hearth,get fire(){return fire},get out(){return out},get heat(){return heat},get burning(){return on()&&ready()&&!!hearth()}}};
