// What hunger, tiredness, cold and thirst look like. needs.js and heat.js keep the numbers; this file makes them impossible to miss:
// a warning at the top of the screen that says what to do, a body that shows it, and, through your own eyes, what you would see and feel.
// g is how bad each one is: 0 well, 1 wants seeing to, 2 badly. e is the same, eased, from 0 to 1. Nothing here is saved.
const Plight=(W,h)=>{ // h: needs, thirst, hero, eyes, playing, talking, asleep, act, aim, cut, air, riding, boat, crouch, shift, danger, inside, bag, eq, meal, ac, sfx, body, signs
const T=THREE,{clamp,smooth}=W,R=Math.random,PI=Math.PI,TAU=PI*2,sin=Math.sin,mix=(a,b,k)=>a+(b-a)*k,$=q=>document.querySelector(q);
const calm=matchMedia('(prefers-reduced-motion:reduce)');
const LIST=['food','water','warm','rest'],K=h.needs.KIND;
const g={food:0,water:0,warm:0,rest:0},e={...g};
const AT={food:K.food.at,rest:K.rest.at,warm:K.warm.at,water:[32,10]},have=k=>k==='water'?h.thirst.n.water:h.needs.n[k];
const grade=k=>{const[a,b]=AT[k],v=have(k),was=g[k];return v<b||was===2&&v<b+6?2:v<a||was&&v<a+6?1:0};

// ---- how it slows you. Badly off, you can only walk; Shift still gets a jog out of you while your stamina lasts.
// With somebody after you, fear does the rest, so none of this decides a fight
const SLOW={food:[1,.92,.43],water:[1,.92,.45],warm:[1,.95,.82],rest:[1,.9,.41]};
function pace(){if(h.riding()||h.boat())return 1;let v=1;for(const k of LIST)v=Math.min(v,SLOW[k][g[k]]);if(v<.5&&h.shift())v=.56;if(h.danger())return Math.max(v,.9);
 if(ges&&ges.k==='cramp')v*=1-.4*bump(ges.t/ges.d);return h.crouch()?Math.max(v,.8):v}

// ---- things the body does by itself now and then: a yawn, a nodding head, a cramp, a hand across the brow
const LONG={yawn:3.6,nod:2.7,cramp:3,wipe:2.2};let ges=null,fw=0,clock=0;const next={yawn:4,nod:9,cramp:3,wipe:5};
const bump=t=>Math.pow(Math.max(0,sin(PI*clamp(t,0,1))),.7);
const free=()=>!h.act()&&!h.aim()&&!h.cut()&&!h.air()&&!h.riding()&&!h.boat()&&!h.asleep();
function begin(k){ges={k,t:0,d:LONG[k]};if(k==='yawn')voice('yawn',.5);if(k==='cramp')voice('growl',.75)}
function gestures(dt,ok){if(ges){ges.t+=dt;if(ges.t>=ges.d||!ok)ges=null;return}if(!ok||h.talking())return;const v=(h.hero().mo||{}).v||0;
 const due=(k,on,every)=>{if(!on){next[k]=Math.min(next[k],every*.35);return false}if((next[k]-=dt)>0||ges)return false;next[k]=every*(.75+R()*.5);begin(k);return true};
 due('cramp',g.food===2,13);due('yawn',g.rest>0,g.rest===2?13:26);due('nod',g.rest===2&&v<.3,8);due('wipe',g.water>0&&v<3.2,g.water===2?11:20)}

// ---- the body. motion.js calls this for the hero after it has worked out the pose and before the joints follow. Places are [right, up, forward], as there
const q1=new T.Quaternion(),q2=new T.Quaternion(),e1=new T.Euler(),v1=new T.Vector3(),v2=new T.Vector3(),S=new T.Vector3(),cp=new T.Vector3();
// a place on the body, given as it is on somebody standing straight, moved to where the back has taken it
function chest(P){q1.setFromEuler(e1.set(...P.hr,'YXZ'));cp.set(0,.05,0).applyQuaternion(q1).add(v1.set(-P.hip[0],.95+P.hip[1],P.hip[2]));q2.setFromEuler(e1.set(...P.sp,'YXZ'));q1.multiply(q2)}
const on=a=>{v1.set(-a[0],a[1]-1,a[2]).applyQuaternion(q1).add(cp);return[-v1.x,v1.y,v1.z]};
// where a hanging hand is now, so that it can be taken from there to somewhere else
function hand(a,i){if(!Array.isArray(a))return a.at;const x=i?-1:1;S.set(x*.19,.4,0);q2.setFromEuler(e1.set(-a[0],-x*a[3],x*a[1],'YXZ'));v2.set(0,-.25,0).applyAxisAngle(v1.set(1,0,0),-a[2]).add(v1.set(0,-.275,0)).applyQuaternion(q2);const l=v2.length();v2.multiplyScalar((l+.06)/l).add(S);return on([-v2.x,v2.y+1,v2.z])}
function reach(P,i,to,w,wide=.5,curl=.3){if(w<.01)return;const a=hand(P.arm[i],i),b=on(to);P.arm[i]={at:a.map((v,n)=>mix(v,b[n],w)),wide:mix(.45,wide,w),curl:mix(.15,curl,w)}}
let shake=0;const jig=(f,s)=>sin(clock*f+s)*.62+sin(clock*f*1.37+s*2.3)*.38;
function pose(P,m,o,a){const v=o.v,run=smooth(2.1,3.7,v),go=smooth(.2,1,v),still=1-go,own=!!a.own,c=e.warm,r=e.rest,f=e.food,p=e.water,all=Math.max(c,r,f,p);if(all<.01)return;
 const ride=a.ride===2,w=fw,t=ges?ges.t/ges.d:0,is=k=>ges&&ges.k===k,tool=a.busyR&&!!m.tool,shield=a.busyL;
 // the back and the head
 const slump=ride?1:w;P.sp[0]+=slump*(1-.45*run)*(.15*c+.17*r+.2*f+.1*p);P.hd[0]+=slump*(1-.5*run)*(.08*c+.26*r+.1*f+.14*p);P.hip[1]-=w*(.028*c*still+.018*r+.03*f);P.hip[2]-=w*.03*f;
 P.sp[0]+=w*p*.022*sin(clock*5.2);if(still>0){P.hip[0]+=w*r*still*.018*sin(clock*.83);P.sp[2]+=w*r*still*.03*sin(clock*.83+.5)}
 // the feet: they hardly leave the ground, and the weight rolls from one to the other
 const drag=w*Math.max(r,f*.75,p*.7)*(1-run)*go;if(drag>0&&!ride){for(const q of P.f){q[1]*=1-.72*drag;q[3]*=1-.5*drag;q[4]+=.08*drag}const s=sin(TAU*(o.ph-.05));P.hip[0]-=.02*drag*s;P.sp[2]+=.05*drag*s}
 for(const q of P.arm)if(Array.isArray(q)&&!ride){const k=w*Math.max(r,p*.7);q[0]*=1-.35*k;q[2]*=1-.35*k*(1-run);
  // running in the cold, fists held in against the chest
  if(run>0){const n=w*c*run;q[1]*=1-.6*n;q[2]+=.3*n;q[3]+=.3*n}}
 let ny=0;
 if(is('nod')){const d=smooth(0,.62,t),j=smooth(.62,.7,t),b=1-smooth(.74,1,t);ny=d*(1-j);P.hd[0]+=w*(.62*ny-.2*j*b);P.sp[0]+=w*(.14*ny-.1*j*b)}
 let cr=0;if(is('cramp')){cr=bump(t)*w;P.sp[0]+=.42*cr;P.hr[0]+=.14*cr;P.hip[1]-=.09*cr;P.hip[2]-=.06*cr;P.hd[0]+=.3*cr}
 let ya=0;if(is('yawn')){ya=smooth(.02,.3,t)*(1-smooth(.68,.95,t))*w;P.hd[0]-=(.36+.26*r)*ya;P.sp[0]-=(.12+.17*r)*ya;for(const q of P.arm)if(Array.isArray(q))q[1]+=.1*ya}
 if(!ride&&w>.01){chest(P);
  // cold: arms wrapped round, a hand rubbing each arm. Seen from inside, the hands come up to be rubbed together
  const hug=w*smooth(.2,.6,c)*(1-run)*(1-.7*Math.max(ya,cr)),rub=.03*sin(clock*8.5)*smooth(-.1,.4,sin(clock*.55));
  if(hug>.01){const up=own?smooth(.1,.45,sin(clock*.62)):0,rb=.022*sin(clock*13);
   if(!shield)reach(P,0,[mix(.12,-.035,up),mix(1.24+rub,1.58+rb,up),mix(.2,.56,up)],hug,.95,.5);if(!tool)reach(P,1,[mix(-.12,.035,up),mix(1.17-rub,1.58-rb,up),mix(.235,.56,up)],hug,.95,.5)}
  // hunger: a hand pressed to the stomach, and both when it cramps
  const hold=w*Math.max(smooth(.2,.6,f)*(1-hug)*(1-ya),cr);if(!shield)reach(P,0,[-.01,1.075,.185],hold,.9,.2);if(!tool)reach(P,1,[.05,1.03,.185],w*Math.max(smooth(.75,1,f)*still*(1-hug),cr),.9,.2);
  if(is('yawn')){const n=w*smooth(.06,.3,t)*(1-smooth(.74,.97,t)),i=shield&&!tool?1:0;if(!(shield&&tool))reach(P,i,own?[i?.05:-.05,1.57,.36]:[i?.03:-.03,1.635+.03*r,.16],n,.75,.5)}
  if(is('wipe')){const n=bump(t)*w,x=mix(-.1,.14,smooth(.25,.75,t)),i=shield&&!tool?1:0;if(!(shield&&tool))reach(P,i,[i?-x:x,own?1.6:1.775,own?.47:.165],n,1.1,.6)}}
 // shivering comes in fits. It gets into everything, whatever else the body is doing
 shake=c>.01?c*c*(.3+.7*smooth(-.35,.35,sin(clock*1.15)+.4*sin(clock*2.7))):0;if(shake>.005){P.sp[2]+=.016*shake*jig(57,0);P.sp[1]+=.014*shake*jig(63,1);P.sp[0]+=.01*shake*jig(52,2);P.hd[1]+=.035*shake*jig(61,3);P.hd[0]+=.02*shake*jig(55,4);P.hip[0]+=.003*shake*jig(59,5);
  for(let i=0;i<2;i++){const q=P.arm[i];if(Array.isArray(q)){q[0]+=.04*shake*jig(60,i+6);q[2]+=.05*shake*jig(56,i+8)}else if(!q.dir)P.arm[i]={...q,at:q.at.map((x,n)=>x+.006*shake*jig(56+n*3,i*3+n))}}}}

// ---- breath on cold air
const puffs=[];let mist=null,breathT=0,setPuff=0;const v3=new T.Vector3();
function puff(){if(!mist){const c=document.createElement('canvas');c.width=c.height=64;const x=c.getContext('2d'),l=x.createRadialGradient(32,32,0,32,32,32);l.addColorStop(0,'#ffffffb0');l.addColorStop(.5,'#ffffff40');l.addColorStop(1,'#ffffff00');x.fillStyle=l;x.fillRect(0,0,64,64);mist=new T.CanvasTexture(c)}
 let q=puffs.find(q=>q.t>=1);if(!q){if(puffs.length>=8)return;q={m:new T.Sprite(new T.SpriteMaterial({map:mist,color:0xdfeaf0,transparent:true,opacity:0,depthWrite:false})),t:1};W.scene.add(q.m);puffs.push(q)}
 const m=h.hero(),a=m.root.rotation.y,own=h.eyes.full;m.head.updateWorldMatrix(true,false);v3.setFromMatrixPosition(m.head.matrixWorld);q.t=0;q.x=v3.x+sin(a)*(own?.5:.17);q.z=v3.z+Math.cos(a)*(own?.5:.17);q.y=v3.y+(own?-.06:.07);q.vx=sin(a)*.42+(R()-.5)*.1;q.vz=Math.cos(a)*.42+(R()-.5)*.1;q.m.visible=true}
function breath(dt){const cold=g.warm&&!h.inside()&&!h.asleep();if(cold&&(breathT-=dt)<0){breathT=g.warm===2?.9+R()*.5:1.9+R()*.6;puff();setPuff=.14}
 if(setPuff>0&&(setPuff-=dt)<=0&&cold)puff();
 for(const q of puffs)if(q.t<1){q.t+=dt/1.5;const k=Math.min(1,q.t),d=1-k*.6;q.x+=q.vx*dt*d;q.z+=q.vz*dt*d;q.y+=.1*dt;q.m.position.set(q.x,q.y,q.z);q.m.scale.setScalar(.08+.34*Math.sqrt(k));q.m.material.opacity=.5*smooth(0,.12,k)*(1-smooth(.25,1,k));if(k>=1)q.m.visible=false}}

// ---- sounds: recordings in signs.js, fetched the first time any of this is needed. All of them go through the effects volume, so they stop with the pause
const made=new Map(),last={};let asked=false;
function fetchThem(){if(asked)return;asked=true;const s=document.createElement('script');s.src=h.signs;document.head.append(s)}
function voice(k,vol=1){const c=h.ac(),l=typeof SIGNS==='object'&&SIGNS[k];if(!c||!l)return;let i=R()*l.length|0;if(i===last[k])i=(i+1)%l.length;last[k]=i;const id=k+i;if(!made.has(id))made.set(id,c.decodeAudioData(Uint8Array.from(atob(l[i]),q=>q.charCodeAt(0)).buffer).catch(()=>null));
 made.get(id).then(b=>{if(!b||h.ac()!==c)return;const s=c.createBufferSource(),v=c.createGain();s.buffer=b;s.playbackRate.value=.97+R()*.06;v.gain.value=vol;s.connect(v);v.connect(c.fx||c.destination);s.start()})}
let shiverT=1,pantT=3,foot=0;
function noises(dt){if(g.warm&&(shiverT-=dt)<0){shiverT=g.warm===2?6+R()*5:16+R()*9;voice('shiver',g.warm===2?.5:.32)}if(g.water===2&&(pantT-=dt)<0){pantT=9+R()*7;voice('pant',.3)}
 // the scrape of a foot that is not picked up
 const o=h.hero().mo,r=Math.max(e.rest,e.food*.7,e.water*.6);if(o&&r>.4&&o.v>.4&&o.v<3.4&&free()){const s=Math.floor(o.ph*2+.35);if(s!==foot){foot=s;h.sfx.hiss('bandpass',780+R()*300,.8,.05*r,.2,{attack:.09,to:460})}}}

// ---- the edges of the screen, and the eyelids
const el=(t,o={},...kids)=>{const x=Object.assign(document.createElement(t),o);x.append(...kids);return x};
document.head.append(el('style',{textContent:`#frost,#weary,#pang,#lids{position:fixed;inset:0;pointer-events:none;width:100%;height:100%;opacity:0}#chill{display:none}
#weary{box-shadow:inset 0 0 190px 70px #05060c}#pang{box-shadow:inset 0 0 170px 34px #6d1710}#lids{opacity:1;overflow:hidden}#lids i{position:absolute;left:-12%;right:-12%;height:62%;background:#07060a;border-radius:50%/26%;box-shadow:0 0 46px 26px #07060a;visibility:hidden}#lids i:first-child{bottom:100%}#lids i:last-child{top:100%}
#plight{position:fixed;left:234px;right:246px;top:12px;display:flex;flex-wrap:wrap;justify-content:center;gap:8px;pointer-events:none;z-index:2}.talking #plight{display:none}
#plight button{--c:#ffcf86;display:flex;align-items:center;gap:12px;text-align:left;max-width:430px;padding:8px 16px 9px 11px;background:#15110cf2;border:2px solid var(--c);box-shadow:inset 0 0 0 3px #0a0806,0 6px 22px #000b;pointer-events:auto;animation:plight .45s cubic-bezier(.2,1.5,.5,1)}
#plight button[hidden]{display:none}#plight svg{width:42px;height:42px;flex:none;fill:var(--c);color:var(--c)}#plight b{display:block;font:400 23px/1.1 Metamorphous,Georgia,serif;color:var(--c)}#plight span span{display:block;margin-top:3px;font-size:18px;line-height:1.2;color:#f3ead8}
#plight .bad{--c:#ff8066;background:#2b0f0bf5}#plight .warm{--c:#a5dcf5}#plight .warm.bad{--c:#a9e4ff;background:#0d2230f5}#plight .bad svg{animation:throb 1.1s infinite}
#plight .small{padding:4px 12px 4px 8px;gap:8px}#plight .small svg{width:26px;height:26px}#plight .small b{font-size:17px}#plight .small span span{display:none}
#life .need.low,#life .need.bad{--g:#6b4a1c;animation:plea 2.2s infinite;box-shadow:0 0 0 3px var(--g0,#0000)}#life .need.bad{--g:#8a2a1c;animation-duration:1.1s}#life #need-warm.low,#life #need-warm.bad{--g:#24566e}
@keyframes plea{0%,100%{background:#0000;box-shadow:0 0 0 3px #0000}50%{background:var(--g);box-shadow:0 0 0 3px var(--g)}}@keyframes throb{0%,100%{scale:1}40%{scale:1.16}}@keyframes plight{from{opacity:0;scale:.8}}
@media(max-height:640px) and (min-width:761px){#plight{top:106px}}@media(max-height:520px){#plight{right:292px;top:100px}#plight svg{width:32px;height:32px}#plight b{font-size:19px}#plight span span{font-size:16px}}
@media(max-width:760px){#plight{left:12px;right:12px;top:300px;justify-content:flex-start}#plight button{max-width:min(330px,100%)}#plight b{font-size:20px}#plight span span{font-size:16px}}
@media(prefers-reduced-motion:reduce){#plight button,#plight .bad svg,#life .need.low,#life .need.bad{animation:none}#life .need.low,#life .need.bad{background:var(--g);box-shadow:0 0 0 3px var(--g)}}`}));
const frost=el('canvas',{id:'frost'}),weary=el('div',{id:'weary'}),pang=el('div',{id:'pang'}),upper=el('i'),lower=el('i'),lids=el('div',{id:'lids'},upper,lower);$('#hud').prepend(frost,weary,pang,lids);let iced=false;
// feathers of ice growing in from the edges
function ice(){iced=true;const X=960,Y=540;frost.width=X;frost.height=Y;const c=frost.getContext('2d');c.lineCap='round';
 const arm=(x,y,a,l,w)=>{if(l<5)return;const n=Math.ceil(l/9);for(let i=0;i<n;i++){const k=i/n,x2=x+Math.cos(a)*9,y2=y+sin(a)*9;c.strokeStyle=`rgba(226,243,252,${(.5*(1-k)+.08).toFixed(2)})`;c.lineWidth=w*(1-k*.7);c.beginPath();c.moveTo(x,y);c.lineTo(x2,y2);c.stroke();if(i%2&&w>.7)for(const s of[-1,1])arm(x2,y2,a+s*1.05,l*(1-k)*.42*(.6+R()*.6),w*.55);x=x2;y=y2;a+=(R()-.5)*.13}};
 const side=(n,f)=>{for(let i=0;i<n;i++){const[x,y,a]=f((i+R())/n);arm(x,y,a+(R()-.5)*.9,(38+R()*R()*150)*(1+.5*Math.abs(((i+.5)/n-.5)*2)),1.7)}};
 side(26,k=>[k*X,0,PI/2]);side(26,k=>[k*X,Y,-PI/2]);side(16,k=>[0,k*Y,0]);side(16,k=>[X,k*Y,PI]);
 for(const[x0,y0,x1,y1]of[[0,0,0,110],[0,Y,0,Y-110],[0,0,130,0],[X,0,X-130,0]]){const l=c.createLinearGradient(x0,y0,x1,y1);l.addColorStop(0,'rgba(200,228,242,.62)');l.addColorStop(.4,'rgba(190,220,238,.2)');l.addColorStop(1,'rgba(190,220,238,0)');c.fillStyle=l;c.fillRect(0,0,X,Y)}}
const put=(d,v)=>{v=v<.005?0:Math.round(v*100)/100;if(d.o!==v){d.o=v;d.style.opacity=v}};
let blinkT=5,blink=0,shut=0;
function edges(dt){const own=h.eyes.full,off=h.asleep()||!h.playing()?0:1;if(e.warm>.02&&!iced)ice();
 put(frost,off*(e.warm*.5+.5*smooth(.7,1,e.warm)));put(weary,off*e.rest*(own?.62:.5));put(pang,off*(e.food*.42+(ges&&ges.k==='cramp'?.5*bump(ges.t/ges.d):0)+smooth(.8,1,e.food)*.1*sin(clock*3)));
 // heavy eyelids, only when you are looking out through them
 if(blink>0)blink-=dt;else if((blinkT-=dt)<0&&g.rest){blinkT=g.rest===2?3+R()*3.5:7+R()*6;blink=g.rest===2?1.5:.9}
 let k=0;if(own&&off&&e.rest>.02){const L=g.rest===2?1.5:.9,b=blink>0?sin(PI*clamp(1-blink/L,0,1)):0;k=e.rest*.12+b*(g.rest===2?.86:.5);if(ges){const t=ges.t/ges.d;if(ges.k==='yawn')k=Math.max(k,.55*bump(t));if(ges.k==='nod')k=Math.max(k,smooth(.05,.55,t)*(1-smooth(.62,.68,t)))}if(h.aim()||h.act()||h.danger())k=Math.min(k,.15)}
 shut+=(k-shut)*(1-Math.exp(-dt*14));const y=shut<.004?0:Math.round(shut*1000)/10;if(lids.y!==y){lids.y=y;upper.style.visibility=lower.style.visibility=y?'visible':'hidden';upper.style.transform=`translateY(${y*.86}%)`;lower.style.transform=`translateY(${-y*.86}%)`}}
// the view itself trembles, sinks and jerks up again. Not while you are aiming, and not for people who have asked for less movement
function camera(cam,dt,own){if(!own||calm.matches||h.aim()||h.asleep())return;const s=shake;let x=0,z=0;if(s>.005){x+=.0028*s*jig(57,1);z+=.004*s*jig(51,2)}x+=e.rest*.012*sin(clock*.7);z+=e.rest*.014*sin(clock*.47)+e.water*.01*sin(clock*.9);
 if(ges&&fw>.01){const t=ges.t/ges.d;if(ges.k==='nod')x-=fw*.34*(smooth(0,.62,t)-1.18*smooth(.62,.7,t)+.18*smooth(.74,1,t));if(ges.k==='yawn')x+=fw*.13*smooth(.02,.3,t)*(1-smooth(.68,.95,t));if(ges.k==='cramp')x-=fw*.5*bump(t)}
 cam.rotateX(x);cam.rotateZ(z)}

// ---- the warning. Large when it starts and once in a while after that. While things are bad a small one stays until you have done something about it
const WORD={food:K.food.word,rest:K.rest.word,warm:K.warm.word,water:['Thirsty','Parched']},ICON={food:K.food.icon,rest:K.rest.icon,warm:K.warm.icon,water:'<path d="M16 3q10 12 10 18a10 9 0 0 1-20 0q0-6 10-18z"/>'};
const HURRY=' Hold Shift to hurry.';
const ADVICE={
 food(){const k=h.meal();return(k?`Press F to eat the ${ITEMS[k].n.toLowerCase()}.`:'You have no food. Buy some, or a hot supper from an innkeeper.')+(k||g.food<2?'':HURRY)},
 rest(){const b=h.homebed();return(b?`Sleep at home (${b.name}), at your camp, or rent a bed at an inn.`:'Sleep at your camp, or rent a bed at an inn.')+(g.rest===2?HURRY:'')},
 warm(){const eq=h.eq(),k=h.bag().map(b=>b[0]).filter(k=>ITEMS[k]&&ITEMS[k].warm&&ITEMS[k].warm>((ITEMS[eq[ITEMS[k].slot]]||{}).warm||0)).sort((a,b)=>ITEMS[b].warm-ITEMS[a].warm)[0];return k?`Put on the ${ITEMS[k].n.toLowerCase()} from your pack, and get to a fire.`:(W.wx.rain>.3||W.wx.snow>.3)?'Get out of the weather, or warm up by a fire.':'Get to a fire or go indoors.'},
 water(){return h.thirst.n.sips>0&&h.thirst.thirsty()?'Press F to drink from your waterskin.':'Drink at the river, an oasis or the pool in the square.'+(g.water===2?HURRY:'')}};
const box=el('div',{id:'plight'}),live=el('div',{});live.setAttribute('role','status');live.style.cssText='position:absolute;width:1px;height:1px;overflow:hidden;clip-path:inset(50%)';$('#hud').append(box,live);const plate={};
for(const k of LIST){const b=el('button',{hidden:true,innerHTML:`<svg viewBox="0 0 32 32" aria-hidden="true">${ICON[k]}</svg><span><b></b><span></span></span>`});b.dataset.need=k;b.onclick=()=>{$('#need-'+k).click();$('#view').focus({preventScroll:true})};box.append(b);plate[k]={b,big:0,again:0,key:''}}
function warn(k,worse){const p=plate[k];p.big=g[k]===2?9:7;p.again=75;if(worse){const bad=g[k]===2;h.sfx.tone(bad?147:196,.2,.7,{attack:.02,to:bad?139:192});h.sfx.tone(bad?110:147,.22,1,{at:.24,attack:.02,to:bad?98:145});if(k==='food'&&!ges)voice('growl',.7);if(k==='warm')voice('shiver',.5);p.key='';p.b.style.animation='none';void p.b.offsetWidth;p.b.style.animation='';live.textContent=`${WORD[k][g[k]-1]}. ${ADVICE[k]()}`}}
let lookT=0;
function plates(dt){for(const k of LIST){const p=plate[k];if(p.big>0)p.big-=dt;if(g[k]===2&&(p.again-=dt)<0)warn(k)}if((lookT-=dt)>0)return;lookT=.25;
 // one large plate at a time: the worst, and of those the newest
 const main=LIST.filter(k=>g[k]&&plate[k].big>0).sort((a,b)=>g[b]-g[a]||plate[b].big-plate[a].big)[0];
 for(const k of LIST){const p=plate[k],show=g[k]&&(g[k]===2||p.big>0)&&!h.asleep(),big=k===main,word=show?WORD[k][g[k]-1]:'',tip=show?ADVICE[k]():'',key=show?[g[k],big,tip].join('|'):'';if(key===p.key)continue;p.key=key;p.b.hidden=!show;if(!show)continue;p.b.className=k+(g[k]===2?' bad':'')+(big?'':' small');p.b.querySelector('b').textContent=word;p.b.querySelector('span span').textContent=tip;p.b.title=p.b.ariaLabel=`${word}. ${tip}`}
 // on a narrow screen it goes under the windows on the left, however tall those are
 const y=innerWidth<=760?Math.round(Math.max($('#time').getBoundingClientRect().bottom,$('#life').getBoundingClientRect().bottom)+8)+'px':'';if(box.y!==y){box.y=y;box.style.top=y}}

function update(dt){clock+=dt;if(!h.playing())return;let any=false;for(const k of LIST){const was=g[k],n=g[k]=grade(k);if(n>was)warn(k,true);if(n)any=true;const[a,b]=AT[k],to=n===2?1:n?.45+.25*clamp((a-have(k))/(a-b),0,1):0;e[k]+=(to-e[k])*(1-Math.exp(-dt*1.6));if(!n&&e[k]<.004)e[k]=0}
 if(any)fetchThem();const ok=free();fw+=((ok?1:0)-fw)*(1-Math.exp(-dt*6));gestures(dt,ok);if(!h.asleep()&&!h.talking())noises(dt);breath(dt);edges(dt);plates(dt)}
// another game, or another day: start from how things are now, without every warning going off at once
function reset(){ges=null;fw=0;for(const k of LIST){g[k]=0;g[k]=grade(k);e[k]=g[k]===2?1:g[k]?.5:0;const p=plate[k];p.big=g[k]===2?9:0;p.again=75;p.key='?'}for(const q of puffs){q.t=1;q.m.visible=false}lookT=0;live.textContent=''}
// what game.js multiplies the walking speed by goes on top of what injuries and a heavy pack already do
{const was=h.body.pace;h.body.pace=()=>was()*pace()}
return{update,pose,camera,reset,pace,begin,get g(){return g},get e(){return e},get ges(){return ges},plate}};
