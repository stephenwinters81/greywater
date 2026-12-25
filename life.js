// Everyday life in Greywater: who works where, what their hands are doing, children at play, dogs and hens.
// The people themselves, their jobs and their words are in FOLK, in story.js. No quest rules live here.
const Life=(W,h)=>{ // h: dist, find, slide, pose, say2, snd, hero() -> {x,z}
const T=THREE,R=Math.random,PI=Math.PI,{Kit,box,cyl}=Models;
// the people of the desert are half a map away when a game begins, so they are modelled bit by bit after it has loaded
const afar=[];
const body=p=>{const m=W.person({...Colours.enlist(p),s:p.s||1,child:p.child,later:p.later||p.town===3});if(p.town===3)afar.push(m);W.scene.add(m.root);return m};
const folk=FOLK.map((p,i)=>{const j=p.jobs[0],m=body(p),f={...p,kind:'folk',h:1.2*(p.s||1),r:.75,m,x:j[0],z:j[1],face:j[2]||0,ji:0,path:[],wait:3+R()*8,t:R()*9,v:p.child?2.9+i%3*.15:1.25+R()*.2};take(f,j);if(p.off)W.held(m.off,p.off);return f});
function take(f,j){W.held(f.m.hand,j[4]||f.held||undefined)}
const dog=(name,s,c,collar,x,z,o)=>{const m=W.wolf(s,c,collar);W.scene.add(m.root);return{kind:'pet',name,h:.6*s/.7,r:.8,m,x,z,face:0,path:[],wait:2,t:R()*9,v:3.2,...o}};
const dogs=[dog('Bramble the dog',.62,0x8a5a38,0xa03a3a,2,24,{with:'pip'}),dog('Moss the watch dog',.8,0x5d5a58,0x3f6a8a,-8,18,{with:'hild'}),dog('Barnacle the dog',.66,0x4a4440,0xc08a3a,33,433,{with:'wren'}),dog('Old Biscuit',.55,0xc2a47c,0x4a7a4a,-3.2,25,{home:[-3,25.1]})];
const hens=Array.from({length:7},(_,i)=>{const m=W.hen([0xb9a08c,0x8a5a3e,0xd8d0c4,0x5a4640][i%4]),x=-13.8+i*.4,z=31+i%3*.6;W.scene.add(m.root);m.root.scale.setScalar(1.15);return{m,x,z,face:R()*6,t:R()*9,wait:R()*4,go:0}});
// children choose a game, run to it together, then start another
const SPOTS=[[.4,20.3],[-6.2,23.4],[.6,26.5],[5,21.8],[.5,13.6],[-3.2,30.6],[10.5,20.6],[.3,9.5],[-10.8,17.6],[2.2,33]],SPOTS2=[[33,430],[30,424.6],[36.4,424],[29,436.6],[20.5,431.5],[41,428.5],[33.6,437],[22,422.5]],SPOTS3=[[350,296.4],[345.6,292],[354.6,292.6],[350,287.4],[346.4,300.6],[354.6,300],[341.6,289],[352.6,282.6]];
const games=[[0,SPOTS],[1,SPOTS2],[3,SPOTS3]].map(([k,l],i)=>({l,kids:folk.filter(f=>f.child&&(f.town||0)===k),t:2+i*3,n:0,t_:k}));
const wx=()=>W.wx||{rain:0,snow:0},DRY=[[-4.6,20.4],[39,419.6],[359,273]];
const go=(f,x,z)=>{f.path=h.find(x,z,.05,f.x,f.z)};
function walk(f,dt,v=f.v){if(!f.m.beast)v*=(1+.3*wx().rain)*(1-.3*Weak(f));const p=f.path[0];if(!p)return false;const dx=p.x-f.x,dz=p.z-f.z,d=Math.hypot(dx,dz),e=h.hero(),q=Math.hypot(e.x-f.x,e.z-f.z);if(d<Math.max(.12,v*dt)){f.path.shift();return true}f.face=Math.atan2(dx,dz);
 if(q<.85&&(e.x-f.x)*dx+(e.z-f.z)*dz>0){f.hold=(f.hold||0)+dt;if(f.hold<2.5)return false}else f.hold=0; // let the hero pass
 const s=Math.min(d,v*dt);f.x+=dx/d*s;f.z+=dz/d*s;return true}
let sayT=5,barkT=6,chatN=R()*20|0;
const spark=W.halo(6.3,W.ground(6.3,16.6)+.9,16.6,1.5,0xffb050,0);
let struck=false;function hits(k,x,z){const e=h.hero(),d=Math.hypot(e.x-x,e.z-z);if(k==='hammer')struck=true;if(d>(k==='hammer'?9:22))return;const v=.05*(1-d/22);k==='hammer'?h.snd(1250+R()*120,.16,'triangle',v,900):h.snd(170,.1,'triangle',v*1.6,70)}
function update(dt,t,busy,playing){const e=h.hero();quiet=!!busy||!playing;
 // when it rains the children run for the inn door and wait there. Snow, on the other hand, is the best thing that has ever happened
 const rain=wx().rain>.35;for(const game of games){if(rain!==!!game.dry){game.dry=rain;if(rain){const[a,b]=game.at||DRY[games.indexOf(game)];game.kids.forEach((k,i)=>{k.delay=i*.3;k.to=[a+Math.cos(i*2.1)*.7,b+Math.sin(i*2.1)*.5]})}else game.t=1}if(!rain&&(game.t-=dt*(1+wx().snow*.6))<0){game.n=(game.n+1+(R()*(game.l.length-2)|0))%game.l.length;game.t=8+R()*7;const[a,b]=game.l[game.n];game.kids.forEach((k,i)=>{k.delay=i*.45;k.to=[a+Math.cos(i*2.1)*1.1,b+Math.sin(i*2.1)*1.1]})}}
 for(const f of folk){if(f.down>0||f.fall>0){h.lie(f,dt);continue}if(f.flee>0){f.flee-=dt;f.path=[];const q=f.fear&&!f.fear.dead?f.fear:e,a=Math.atan2(f.x-q.x,f.z-q.z);f.face=a;const v=3.7*dt;if(!h.slide(f,Math.sin(a)*v,Math.cos(a)*v))h.slide(f,Math.sin(a+1.3)*v,Math.cos(a+1.3)*v);if(f.flee<=0)f.fear=null;h.pose(f.m,f.x,f.z,f.face,dt,{t:f.t});if(f.flee<=0&&f.jobs&&f.jobs[f.ji]&&!f.child){const j=f.jobs[f.ji];go(f,j[0],j[1])}continue}if(h.visit(f,dt,busy===f))continue;if(f.duty&&playing&&f.duty(f,dt,busy===f))continue;if(f.ride){f.m.root.visible=h.dist(f,e)<80;f.ride(f,dt,t,busy===f);continue}if(f.place){const p=f.place();f.hidden=!p;if(!p){f.m.root.visible=false;continue}if(f.at!==p+''){const was=f.at;f.at=p+'';f.jobs=[p];f.ji=0;if(was)go(f,p[0],p[1]);else{f.x=p[0];f.z=p[1]}take(f,p)}}const far=h.dist(f,e),talk=busy===f;f.m.root.visible=far<80;let mv=false,did;
  if(f.child){if(f.to&&(f.delay-=dt)<0){go(f,...f.to);f.to=null}if(!talk)mv=walk(f,dt)}
  else if(!talk){if(f.path.length){mv=walk(f,dt);if(!f.path.length){take(f,f.jobs[f.ji]);f.wait=f.beat?1.5+R()*3.5:9+R()*12}}else if(f.jobs.length>1&&(f.wait-=dt)<0){f.ji=f.beat?f.beat():(f.ji+1)%f.jobs.length;const j=f.jobs[f.ji];W.held(f.m.hand,j[5]||f.held||undefined);go(f,j[0],j[1]);f.wait=4}}
  if(far>80)continue;const j=f.jobs[f.ji]||[],still=!mv&&!f.path.length;if(still&&!talk&&!f.child)f.face=j[2]||0;
  f.t+=dt;did=h.pose(f.m,f.x,f.z,f.face,dt,{act:still?talk&&j[3]!=='natter'?'chat':f.child?rain?'stand':'play':j[3]:'',t:f.t,look:far<4.5&&playing?e:null});
  if(did&&!f.did&&playing)hits('chop',f.x,f.z);f.did=did}
 for(const d of dogs){if(d.down>0){d.down-=dt;h.beast(d.m,d.x,d.z,d.face,dt,0,{lie:1});continue}if(d.flee>0){d.flee-=dt;d.path=[];const a=Math.atan2(d.x-e.x,d.z-e.z);d.face=a;h.slide(d,Math.sin(a)*4*dt,Math.cos(a)*4*dt);h.beast(d.m,d.x,d.z,d.face,dt,0,{flinch:.4});continue}const g=d.with&&folk.find(f=>f.id===(d.with==='hild'?captainOf(0):d.with)),m=d.m;m.root.visible=h.dist(d,e)<80;let mv=false;if(g){const q=h.dist(d,g);d.wait-=dt;if(q>2.1&&d.wait<0){go(d,g.x-Math.sin(g.face)*1.2,g.z-Math.cos(g.face)*1.2);d.wait=.7}mv=walk(d,dt,q>4?3.6:1.7)}
  else if((d.wait-=dt)<0&&!d.path.length){d.wait=9+R()*14;const a=R()*6.3;{const H=rain?[-5.2,19.6]:d.home||[-8,18];go(d,H[0]+Math.cos(a)*(rain?.5:1.6),H[1]+Math.sin(a)*(rain?.5:1.6))}}else mv=walk(d,dt,1.1);
  if(d.happy>0)d.happy-=dt;const wag=Math.sin(t*(d.happy>0?22:11)+m.ph)*(d.happy>0?.8:mv?.2:.42);
  // the old dog lies down, the others sit when whoever they follow has stopped for a while
  d.idle=mv?0:(d.idle||0)+dt;h.beast(m,d.x,d.z,d.face,dt,0,{lie:d.home&&d.idle>1.5?1:0,sit:!d.home&&d.idle>3.5?1:0,wag})}
 for(const c of hens){if(h.dist(c,e)>45)continue;c.t+=dt;c.wait-=dt;const q=h.dist(c,e);if(q<1.7&&playing){c.face=Math.atan2(c.x-e.x,c.z-e.z)+Math.sin(c.t*7)*.6;c.go=.5;c.run=1}else if((rain||wx().snow>.5)&&Math.hypot(c.x+12.6,c.z-31.6)>.95){c.face=Math.atan2(-12.6-c.x,31.6-c.z)+Math.sin(c.t*3+c.x)*.25;c.go=.3;c.run=1;c.wait=2+R()*5}else if((rain||wx().snow>.5)){c.go=0}else if(c.wait<0){c.wait=1.5+R()*4;const a=Math.hypot(c.x+12.6,c.z-31.6)>2.6?Math.atan2(-12.6-c.x,31.6-c.z):R()*6.3;c.face=a;c.go=.4+R()*.8;c.run=0}
  let mv=false;if(c.go>0){c.go-=dt;const v=(c.run?2.6:.55)*dt;mv=h.slide(c,Math.sin(c.face)*v,Math.cos(c.face)*v)}const r=c.m.root;r.position.set(c.x,W.ground(c.x,c.z),c.z);let a=c.face-r.rotation.y;r.rotation.y+=Math.atan2(Math.sin(a),Math.cos(a))*Math.min(1,dt*8);
  // step by step: each foot stays put while the body passes over it, and the head waits, then catches up
  c.v=(c.v||0)+((mv?(c.run?2.6:.55):0)-(c.v||0))*Math.min(1,dt*10);const go=W.smooth(.05,.35,c.v),len=c.run?.34:.17;c.ph=((c.ph||0)+c.v*dt/len)%1;c.m.legs.forEach((l,n)=>{const p=(c.ph+n*.5)%1,on=.58,st=p<on,u=st?p/on:(p-on)/(1-on),z=len*on*(st?.5-u:-.5+W.smooth(0,1,u)),up=st?0:Math.sin(u*Math.PI);l.up.rotation.x=-Math.atan2(z,.15)*go-up*.5*go;l.low.rotation.x=up*1.25*go});
  const bob=c.ph*2%1,thrust=bob<.3?bob/.3:1-(bob-.3)/.7,pk=c.pk=(c.pk||0)+((go<.2&&Math.sin(c.t*.9)>-.1?1:0)-(c.pk||0))*Math.min(1,dt*5);c.m.b.rotation.x=pk*.45+(c.run?.12:0)*go;c.m.b.position.y=go*.008*Math.sin(c.ph*Math.PI*4);c.m.head.rotation.x=pk*(1.25+.35*Math.max(0,Math.sin(c.t*11)))+go*.1;c.m.head.position.z=.1+go*(.045*thrust-.015)+pk*.03;c.m.head.position.y=.26-pk*.05}
 if(playing&&!busy){sayT-=dt;if(sayT<0&&!telling){sayT=13+R()*13;const n=[...folk,...h.others()].filter(f=>!f.hidden&&!f.beast&&h.dist(f,e)<11);if(n.length){let f=n[R()*n.length|0];if(f===lastSaid&&n.length>1)f=n[(n.indexOf(f)+1)%n.length];lastSaid=f;const own=folk.includes(f)&&!f.child,o=own&&n.find(q=>q!==f&&folk.includes(q)&&!q.child&&h.dist(q,f)<6.5);if(o&&R()<.6)tell((c=>c[chatN=(chatN+1+(R()*4|0))%c.length])(f.town===3?TEATALK:CHATS).map((t,i)=>[i%2?o:f,t]));else tell([[f,f.idle[R()*f.idle.length|0]]])}}}}
// a line, then the answer once it has been said. The words also stand over the speaker's head
let telling=false,lastSaid=null,quiet=false;async function tell(lines){telling=true;try{for(const[f,t]of lines){if(quiet)break;h.say2(f,t);const L=await h.voice(f,t);await new Promise(r=>Pause.after(r,L?L*1000+280+R()*350:2300))}}finally{telling=false}}
// the smith strikes, and the iron answers
let forge={x:6.3,z:16.6};
function strike(m,on,playing,x=6.3,z=16.6){if(x!==forge.x){forge={x,z};spark.position.set(x,W.ground(x,z)+.9,z)}spark.material.opacity=on?.85:Math.max(0,spark.material.opacity-.05);if(on&&!m.on&&playing)hits('hammer',x,z);m.on=on}
// somebody comes to live here, or goes away for good
const join=(p,at)=>{const j=p.jobs[0],m=body(p),f={...p,kind:'folk',h:1.2*(p.s||1),r:.75,m,x:at?at.x:j[0],z:at?at.z:j[1],face:j[2]||0,ji:0,path:[],wait:3+R()*8,t:R()*9,v:1.25+R()*.2};take(f,j);if(p.off)W.held(m.off,p.off);if(at)go(f,j[0],j[1]);folk.push(f);return f},leave=f=>{for(const g of games)if(g.kids.includes(f))g.kids.splice(g.kids.indexOf(f),1);const i=folk.indexOf(f);if(i>=0)folk.splice(i,1);f.m.root.parent&&f.m.root.parent.remove(f.m.root);f.gone=1};
return{games,afar,folk,dogs,hens,update,walk,strike,join,leave,get forge(){return forge},get struck(){const x=struck;struck=false;return x}}};
