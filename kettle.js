// The pot of stew in your own meeting house. It is cooked at your tavern and carried over by whoever serves there, once in the morning and
// once at dusk, and tipped into the pot that hangs over the long fire. You ladle out a bowl and sit down with it. The town's purse pays for it:
// PRICE coins a day, however many bowls you eat, into the pocket of the tavern keeper who cooks it. No coin in the purse, no stew that day.
// The chair, the bowl and the spoon are those of roomsounds.js, and the hall is in rulers.js and longhalls.js.
// Kettle(W, h) gives kettle. h: see game.js
const Kettle=(()=>{
const PRICE=1,FULL=8,YOU=2,COOK='tamsin',ROUND=[['am',7,17],['pm',17,21]];// hours of the day
const X=1280,Z=1000,POT={x:0,y:.68,z:-.4},SPOT={x:.92,z:-.4,f:-Math.PI/2,stand:1};
const{Kit,bend,cyl,ball,lathe,HELD}=Models,T=THREE,{sin,cos,PI,min,max,abs,hypot}=Math,A=Motion.ACTS,mix=(a,b,k)=>a.map((v,i)=>v+(b[i]-v)*k),smooth=(a,b,x)=>{x=min(1,max(0,(x-a)/(b-a)));return x*x*(3-2*x)};
const broth=(x,y,z)=>new T.Color(0x8a4f28).multiplyScalar(.82+.3*abs(sin(x*37)*sin(z*33)));
// the small pot it is carried in, hanging from its handle
HELD.stewpot=(open)=>{const k=new Kit(true),c=0x34363c;k.add(lathe([[.02,-.44],[.1,-.43],[.145,-.35],[.135,-.24],[.15,-.225],[.138,-.22],[.12,-.25]],22),c).add(new T.TorusGeometry(.142,.008,6,18,PI),0x6a6e76,0,-.225,0);for(const e of[-1,1])k.add(ball(.018,8,6),c,e*.142,-.225,0);
 if(open)k.add(cyl(.125,.125,.01,20),0x241c1a,0,-.25,0);else k.add(lathe([[.14,-.222],[.1,-.195],[.02,-.182]],20),0x8a6440).add(ball(.02,8,6),0x5a4030,0,-.17,0);return k};
// tipping it out: the right hand holds the handle up, the left tilts the pot from below. x: seconds since it began
A.pourstew=(P,x)=>{const k=smooth(.3,1.2,x)*(1-smooth(3.4,4.1,x));P.hip=[0,-.03*k,.02];P.sp=[.06+.26*k,0,0];P.hd=[.3-.05*k,0,0];const a=mix([0,1,0],[0,-.12,.98],k);P.arm[1]={at:mix([.07,1.1,.44],[.03,1.3,.76],k),wide:.6};P.tool={a,e:[1,0,0]};P.arm[0]={at:mix([-.07,1.1,.44],[-.1,1.12,.42],k),wide:.6,curl:.4}};
// you, with a bowl at the table
A.supper=(P,x,o)=>A.sup(P,x,{...o,tt:x,sd:0});

return(W,h)=>{
const fresh=()=>({left:0,am:0,pm:0,paid:0,told:0,first:0});
let n=fresh(),was=null,job=null,cool=0,look=null,t=0,due=0;
const folk=()=>h.life().folk,who=id=>folk().find(f=>f.id===id),dist=(a,b)=>hypot(a.x-b.x,a.z-b.z),first=f=>f.name.split(/[ ,]/)[0];
const seats=()=>h.seats(),hall=()=>{const s=seats().at(YOU);return s&&s.up&&h.estate().open()&&(typeof Realm==='undefined'||Realm.owner(YOU)===YOU)?s:null},inside=()=>seats().town===YOU;
const coin=()=>n.paid||h.estate().E.purse>=PRICE,slot=q=>{const r=ROUND.find(([,a,b])=>q>=a&&q<b);return r&&!n[r[0]]?r[0]:''};
// the stew is in the pot, and whoever cooked it has their coin
function fill(s){if(!n.paid){if(h.estate().pay(PRICE,'stew')<PRICE)return false;n.paid=1}n[s]=1;n.left=FULL;return true}
const broke=()=>{if(n.told)return;n.told=1;h.log('There is not a coin in the town’s purse, so nobody has cooked stew for the hall.','r')};
// a new day begins at six
function hours(q){if(was!==null&&(was<6&&q>=6||q<was-12&&q>=6))Object.assign(n,{am:0,pm:0,paid:0,told:0});was=q}

// ---- carrying it over. leg: out (from wherever they are to the tavern door), to (on the way to the hall and into it), pour, off (out of the hall), back (to the tavern)
const well=f=>f&&!f.enemy&&!f.gone&&!(f.down>0)&&!(f.fall>0)&&!(f.flee>0),idle=f=>well(f)&&!f.bed&&!f.busy&&!f.errand&&!f.toil&&!f.trip&&!f.away&&!f.pack&&!f.lead&&!f.crew&&h.talking()!==f;
// due: seconds that the pot has been waiting. Tilly is asked first, then the cook, and after that anybody in town with time on their hands
function pick(){const l=who('tilly'),k=who(COOK);if(idle(l))return l;if((!l||due>50)&&idle(k))return k;return due>110?folk().filter(f=>seats().can(f,YOU)).sort((a,b)=>dist(a,door())-dist(b,door()))[0]:null}
const door=()=>h.estate().DOOR;
function start(q){const f=pick();if(!f)return;due=0;job={f,q,leg:'out',s:0,t:0,n:0};f.busy=1;f.errand={stew:1};f.path=[];const g=f.guest;if(g){if(g.st==='in'&&g.of&&g.of.send)g.of.send(f);else f.guest=null}}
function free(f){if(!f)return;f.busy=f.errand=undefined;f.path=[];W.held(f.m.hand);if(f.gone||f.down>0||f.guest||f.bed)return;const j=f.jobs&&(f.jobs[f.ji||0]||f.jobs[0]);if(j){W.held(f.m.hand,j[5]||f.held||undefined);f.path=h.find(j[0],j[1],.05,f.x,f.z);f.wait=5}}
function drop(){const f=job.f;job=null;cool=20;if(f.guest&&f.guest.stew)seats().dismiss(f,true);free(f)}
const carry=(f,open)=>{const a=f.m.tool&&f.m.tool.userData;if(!a||a.name!=='stewpot'||!!a.open!==!!open){W.held(f.m.hand,'stewpot',open?1:0);if(f.m.tool)f.m.tool.userData.open=!!open}};
const step=l=>{job.leg=l;job.s=0;job.n=0;job.f.path=[]};
// called for everybody in turn, before anything else has a say. True: they are looked after here. In the hall rulers.js walks them
function visit(f,dt,talk){if(!job||job.f!==f||f.guest||f.bed||!['out','back'].includes(job.leg))return false;const p=h.hero(),to=door(),d=dist(f,to),far=dist(f,p);f.hidden=false;f.t+=dt;f.m.root.visible=far<80;if(job.leg==='back')carry(f,true);
 if(!talk){if(d>1.3&&job.n<5){if(!f.path.length){f.path=h.find(to.x,to.z,.6,f.x,f.z);job.n++}if(!f.path.length||far>95){const k=min(1,2*dt/d);f.x+=(to.x-f.x)*k;f.z+=(to.z-f.z)*k;f.face=Math.atan2(to.x-f.x,to.z-f.z)}else h.life().walk(f,dt,1.6)}
  else if(job.leg==='back'){job=null;free(f);return true}
  else{carry(f);step('to');seats().invite(f,YOU,SPOT);f.guest.call=1;f.guest.stew=1;return true}}
 if(far<80)h.pose(f.m,f.x,f.z,f.face,dt,{t:f.t,act:talk?'chat':'',look:far<4.5?p:null});return true}
// at the pot. rulers.js asks for everybody who has reached their place in the hall you are in. True: done here
function sit(f,s,dt,talk){if(!f.guest||!f.guest.stew)return false;f.x=X+s.x;f.z=Z+s.z;f.face=s.f;h.pose(f.m,f.x,f.z,f.face,dt,{act:talk?'chat':job&&job.leg==='pour'?'pourstew':'stand',t:job&&job.leg==='pour'&&!talk?job.s:f.t,near:true,turn:9,look:talk?h.hero():null});return true}
function work(dt){const f=job.f,g=f.guest,s=hall();job.t+=dt;if(!s||!well(f)||h.raided(YOU)||job.t>420||!folk().includes(f))return drop();if(h.talking()===f)return;job.s+=dt;
 if(job.leg==='out'||job.leg==='back')return;if(!g||!g.stew){if(job.leg==='off')return step('back');return drop()}
 if(job.leg==='to'){if(g.st==='in'&&f.sat)step('pour');return}
 if(job.leg==='pour'){if(!job.done&&job.s>2.4){job.done=1;if(!fill(job.q)){broke();return drop()}if(inside()){h.sound();h.log(`${first(f)} has filled the pot with stew.`,'b')}else if(!n.first)h.log(`${first(f)} has brought a pot of stew over from the tavern. It hangs over the fire in your hall, and there is more every morning and at dusk.`,'g');n.first=1;h.save()}
  if(job.s>1.1)carry(f,true);if(job.s>4.4){step('off');seats().dismiss(f)}}}

// ---- the pot itself, and eating from it
const shown=t=>t===YOU&&!!hall();
const thing={kind:'stewpot',name:'the stew',verb:'Eat',x:X+POT.x,z:Z+POT.z,h:.95,r:.4,reach:1.6,go:eat};
function things(t){if(!shown(t))return[];thing.verb=n.left?'Eat':'Look into';thing.name=n.left?`the stew (${n.left} bowl${n.left===1?'':'s'} left)`:'the empty stew pot';return[thing]}
function eat(){if(!n.left)return h.log(!coin()?'The pot is empty, and there is not a coin in the town’s purse for more.':n.pm?'The pot is scraped clean. There will be more in the morning.':n.am?'The pot is empty. It is filled again at dusk.':'The pot is empty. Somebody will bring more from the tavern soon.');
 if(!h.hungry())return h.log('You are not hungry.');const p=h.hero(),l=seats().spare(YOU).sort((a,b)=>hypot(X+a.x-p.x,Z+a.z-p.z)-hypot(X+b.x-p.x,Z+b.z-p.z))[0];if(!l)return h.log('Every chair is taken. Wait until somebody has finished.');
 seats().use({kind:'courtseat',seat:l});h.act({k:'supper',own:'stew',sits:1,t:0,e:{x:X+l.x,z:Z+l.z}},'spoon')}
// your own time at the table. The bowl counts as eaten at the first mouthful
function eating(a,dt){a.t+=dt;if(!a.ate&&a.t>2.8){a.ate=1;if(n.left>0){n.left--;h.eat()}}if(a.t>12.6){const s=seats().self;s?h.sit(s):h.stop()}}

// what is seen of it: the stew at its level in the pot, a ladle, steam, and what runs out of the carrier's pot
const DOWN=new T.Vector3(0,-1,0),wide=y=>y<.22?.22+.07*(y-.06)/.16:.29-.06*(y-.22)/.15;
function build(scene){const g=new T.Group(),k=new Kit(true);k.add(cyl(1,1,.012,28),broth);for(let i=0;i<15;i++){const r=.2+.62*((i*.37)%1),a=i*2.4;k.add(ball(1,8,6),[0xc87a34,0xd8b878,0x7a3c20,0x7f9a4a][i%4],sin(a)*r,.008,cos(a)*r,0,a,0,.1,.022,.08)}const soup=k.mesh();
 const q=new Kit(true).add(cyl(.009,.011,.52,8),0x7a5a3a,0,.26,0).add(new T.TorusGeometry(.028,.007,6,12,PI*1.3),0x7a5a3a,.026,.52,0),ladle=q.mesh();ladle.position.set(POT.x-.05,POT.y+.16,POT.z-.02);ladle.rotation.set(.12,0,.42);
 const run=new Kit(true).add(cyl(.016,.03,1,10),0x8a4f28,0,-.5,0).mesh();run.visible=false;
 const c=document.createElement('canvas');c.width=c.height=32;const x=c.getContext('2d'),r=x.createRadialGradient(16,16,1,16,16,16);r.addColorStop(0,'rgba(255,255,255,.8)');r.addColorStop(1,'rgba(255,255,255,0)');x.fillStyle=r;x.fillRect(0,0,32,32);const map=new T.CanvasTexture(c),steam=[0,1,2,3].map(()=>{const s=new T.Sprite(new T.SpriteMaterial({map,color:0xe8dccb,transparent:true,opacity:0,depthWrite:false}));g.add(s);return s});
 g.add(soup,ladle,run);g.position.set(X,0,Z);scene.add(g);return{g,soup,ladle,run,steam,scene,at:-1}}
function draw(dt){const scene=seats().scene;if(!scene||!inside())return;if(!look||look.scene!==scene)look=build(scene);const on=shown(YOU),L=look;L.g.visible=on&&(n.left>0||!!job);if(!L.g.visible)return;t+=dt;const pour=job&&job.leg==='pour'?job.s:0;
 // it goes down a little with every bowl, and comes up again while somebody tips the pot
 const to=n.left/FULL;L.at=L.at<0?to:L.at+(to-L.at)*min(1,dt*2.2);const y=.1+.22*L.at,w=wide(y)-.012;L.soup.visible=L.ladle.visible=L.at>.02;L.soup.position.set(POT.x,POT.y+y,POT.z);L.soup.scale.set(w,1,w);
 const f=job&&job.f,pot=pour>1.2&&pour<3.5&&f.m.tool;L.run.visible=!!pot;if(pot){// from the lip that hangs lowest, down onto the stew
  pot.updateWorldMatrix(true,false);let lip=null;for(let i=0;i<8;i++){const v=new T.Vector3(.142*sin(i*PI/4),-.222,.142*cos(i*PI/4)).applyMatrix4(pot.matrixWorld);if(!lip||v.y<lip.y)lip=v}lip.x-=X;lip.z-=Z;const d=new T.Vector3(POT.x+.12,POT.y+y,POT.z).sub(lip),l=d.length();L.run.position.copy(lip);L.run.scale.set(1,l,1);L.run.quaternion.setFromUnitVectors(DOWN,d.divideScalar(l))}
 L.steam.forEach((s,i)=>{const k=(t*.32+i/4)%1;s.visible=L.at>.02;s.position.set(POT.x+.07*sin(i*2+t*.7),POT.y+.3+k*.75,POT.z+.07*cos(i*3+t*.5));s.scale.setScalar(.16+.3*k);s.material.opacity=.2*sin(k*PI)})}

function update(dt){const q=h.hour();hours(q);if(cool>0)cool-=dt;if(job)work(dt);else if(!(cool>0)&&(cool=1)){const s=hall()&&!h.raided(YOU)&&slot(q);if(!s)due=0;else if(!coin())broke();else{due++;start(s)}}
 if(n.left&&!seats().up(YOU))n.left=0;draw(dt)}
// hours slept away: the same rounds, one after the other
function pass(sec){if(job)drop();cool=2;const end=h.hour();let q=((end-sec/W.DAY*24)%24+24)%24;was=q;for(let k=sec;k>0;k-=10){q=(q+min(10,k)/W.DAY*24)%24;hours(q);const s=slot(q);if(s&&hall())coin()?fill(s):broke()}was=end}
return{visit,sit,things,eat,eating,shown,update,pass,PRICE,FULL,get n(){return n},get job(){return job},on:()=>!!hall(),
 save:()=>({left:n.left,am:n.am,pm:n.pm,paid:n.paid,told:n.told,first:n.first}),
 load(d){if(job){const f=job.f;job=null;f.busy=f.errand=undefined;f.path=[]}n=fresh();was=null;cool=3;due=0;if(look)look.at=-1;if(!d||typeof d!=='object')return;n.left=W.clamp(d.left|0,0,FULL);for(const k of['am','pm','paid','told','first'])n[k]=d[k]?1:0}}}})();
