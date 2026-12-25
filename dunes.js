// Who else is out in the desert: Musa's goats in their pen, a camel train that walks the roads between Saffra, the pass and the oasis in the north,
// and a band of riders who patrol the dunes by day and come after anybody they can see. The black tents they rest in are pitched by camps.js,
// and once they are down off their camels they fight as every bandit does, in raids.js.
const Dunes=(W,h)=>{ // h: hero, folk, beast, pose, slide, clear, raids, camps, log, banner, say, cry, day, hidden
const T=THREE,R=Math.random,PI=Math.PI,{clamp,smooth}=W,S=Sands,near=(a,b)=>Math.hypot(a.x-b.x,a.z-b.z),ang=(a,b)=>Math.atan2(b.x-a.x,b.z-a.z),wrap=a=>Math.atan2(Math.sin(a),Math.cos(a)),DAY=W.DAY;
const show=(m,on)=>{m.root.visible=on};

// ---- goats. They crop at nothing much, wander, and get out from under your feet
const P=Desert.PEN,goats=[];const flock=()=>{const C=[0x4a3a30,0xb8a68c,0x7a5238,0x2e2826,0xc8bca4,0x8a6a4a];for(let i=0;i<6;i++){const kid=i>4,m=Models.deer({goat:1,s:kid?.34:.5+R()*.05,c:C[i],pale:[0x8a7a68,0xe0d8c8,0xb09070,0x5a4a40,0xe8e0d0,0xb09a78][i]});W.scene.add(m.root);const a=i*1.05,r=1.4+(i%3)*.8;goats.push({m,kid,s:kid?.7:1,x:P.x+Math.sin(a)*r,z:P.z+Math.cos(a)*r,face:R()*6,t:R()*9,go:0,wait:R()*5,dn:0,bleat:3+R()*14})}};
function herd(dt){const e=h.hero(),d=near(e,P);if(d>75){for(const g of goats)show(g.m,false);return}if(!goats.length)flock();const night=h.day()<.12;for(const g of goats){show(g.m,true);g.t+=dt;g.wait-=dt;let v=0;const q=near(e,g),shy=q<1.6;
 if(shy){g.face=ang(e,g);g.go=.4}else if(!night&&g.wait<0){g.wait=3+R()*7;g.go=.8+R()*1.8;g.face+=(R()-.5)*2.6}
 if(g.go>0){g.go-=dt;v=shy?2:.65;const x=g.x+Math.sin(g.face)*v*dt,z=g.z+Math.cos(g.face)*v*dt,ok=Math.hypot(x-P.x,z-P.z)<P.r-.9&&W.free(x,z)&&goats.every(o=>o===g||Math.hypot(o.x-x,o.z-z)>.75||Math.hypot(o.x-x,o.z-z)>near(o,g));if(ok){g.x=x;g.z=z}else{v=0;g.go=0;g.face=ang(g,P)+(R()-.5)*1.6;g.wait=.4+R()}}
 if((g.bleat-=dt)<0){g.bleat=9+R()*24;if(!night)h.cry('baa',g.x,g.z,g.kid?1.6:1.2)}
 h.beast(g.m,g.x,g.z,g.face,dt,0,{turn:shy?7:2.5,lie:night?1:0,down:!v&&!night&&Math.sin(g.t*.4+g.s*30)>.1?1:0,wag:Math.max(0,Math.sin(g.t*.9))**6*Math.sin(g.t*18)*.6})}}

// ---- the camel train. The leader walks from place to place, and each camel treads where the one in front trod
const LEGS=[[[326,293.6],[300,290],[266,285],[232,280.5],[206,284.5],[199,281.5],[212,280],[232,277.5],[266,282],[300,287.6],[326,288.6]],[[336,280],[345,263],[348.5,236],[345,206],[333,189],[325,192.5],[334,198],[342.5,212],[346,240],[342,262],[334,280],[327,288]]];
const REST={x:309,z:292.5},train={x:REST.x,z:REST.z,face:PI/2,leg:0,i:0,rest:20+R()*30,trail:[],camels:[],v:0},GAP=[2.7,5.7,8.7];const boss=h.folk.find(f=>f.id==='salah');
function load(k,i){const wool=[0x7a3a30,0x34506a,0x8a6a2e][i],m=new Models.Kit(true),{shade,bend,box,lathe,cyl,ball}=Models;m.uv=.7;// bales, jars and rolled rugs, slung on both sides
 for(const e of[-1,1]){m.add(bend(new T.SphereGeometry(1,18,14),v=>{const q=(a,n)=>Math.sign(a)*Math.pow(Math.abs(a),n);v.set(q(v.x,.7)*.17,q(v.y,.6)*.27,q(v.z,.6)*.36)}),(x,y,z)=>new T.Color(shade(0x9a8058,1)).multiplyScalar(.8+.25*Math.abs(Math.sin(z*22))),e*.44,1.42,-.12);for(const z of[-.3,.08])m.add(box(.03,.6,.03),0x3a2a1e,e*.6,1.42,z);
  m.add(bend(cyl(.09,.09,.95,16,6),v=>{v.x*=1+.04*Math.sin(v.y*20)}),(x,y,z)=>new T.Color(Math.floor((z+2)*9)&1?wool:0xb8a27c),e*.36,1.78,-.12,PI/2,0,0)}
 if(i===1)for(const e of[-1,1])m.add(lathe([[.02,0],[.1,.04],[.14,.16],[.11,.28],[.05,.34],[.07,.38]],16),0x9a5a3a,e*.5,1.02,.32);k.b.add(m.mesh())}
function rig(){train.camels=[[0xb08a58,0x7a3a30],[0x8a6440,0x34506a],[0xcbb78e,0x8a6a2e]].map(([c,b],i)=>{const m=Models.camel({c,camel:1,saddle:b,s:.95+R()*.08});load(m,i);W.scene.add(m.root);show(m,false);return{m,x:REST.x-GAP[i],z:REST.z,face:PI/2,lie:1}});train.trail=[];for(let i=0;i<48;i++)train.trail.push([REST.x-i*.25,REST.z])}
function caravan(f,dt,t,talk){const T0=train,e=h.hero(),night=h.day()<.16,leg=LEGS[T0.leg],home=T0.i===0,stopped=talk||Desert.storm.now>.5||T0.rest>0||near(e,f)<1.1;let v=0;
 if(!talk&&!(Desert.storm.now>.5)&&T0.rest>0&&!(night&&home))T0.rest-=dt;
 if(!stopped){const q=leg[T0.i],d=Math.hypot(q[0]-T0.x,q[1]-T0.z);v=1.55;if(d<.6){if(++T0.i>=leg.length){T0.i=0;T0.leg=(T0.leg+1)%LEGS.length;T0.rest=60+R()*70}else if(T0.i===(leg.length>>1))T0.rest=16+R()*14}else{const a=Math.atan2(q[0]-T0.x,q[1]-T0.z);T0.face+=clamp(wrap(a-T0.face),-dt*1.6,dt*1.6);T0.x+=Math.sin(T0.face)*v*dt;T0.z+=Math.cos(T0.face)*v*dt;const l=T0.trail[0];if(Math.hypot(l[0]-T0.x,l[1]-T0.z)>.25){T0.trail.unshift([T0.x,T0.z]);if(T0.trail.length>48)T0.trail.pop()}}}
 f.x=T0.x;f.z=T0.z;f.face=talk?ang(f,e):T0.face;f.path&&(f.path.length=0);const d=near(e,T0),on=d<90;show(f.m,d<80);if(on&&!T0.camels.length)rig();if(d<80)h.pose(f.m,f.x,f.z,f.face,dt,{act:talk?'chat':stopped&&T0.rest>4?'stand':'',t});
 string(dt,t,on,v,night)}
// the camels, each in the steps of the one in front. Lying down for the night, or for a long rest
function string(dt,t,on,v,night){const T0=train;T0.camels.forEach((c,i)=>{show(c.m,on);if(!on)return;const l=T0.trail,k=Math.min(l.length-2,GAP[i]/.25-Math.hypot(l[0][0]-T0.x,l[0][1]-T0.z)/.25),j=Math.max(0,Math.floor(k)),u=k-j,a=l[j],b=l[j+1],n=l[Math.max(0,j-3)];c.x=a[0]+(b[0]-a[0])*u;c.z=a[1]+(b[1]-a[1])*u;const to=Math.atan2(n[0]-b[0],n[1]-b[1]);h.beast(c.m,c.x,c.z,to,dt,0,{turn:3,lie:!v&&(night||T0.rest>12)?1:0,down:0,wag:Math.max(0,Math.sin(t*.7+i))**8*Math.sin(t*14)*.4})})}
// home and unhurried: only then does the caravan master go in to bed (nights.js). The camels stay where they lie
let dozing=0;const line=()=>{Object.assign(train,{i:0,x:REST.x,z:REST.z,face:PI/2,trail:[]});for(let i=0;i<48;i++)train.trail.push([REST.x-i*.25,REST.z])};
if(boss){boss.rig={get x(){return train.x},get z(){return train.z},get parked(){return train.i===0&&train.rest>0},park(){if(!this.parked)line();train.rest=Math.max(train.rest,20)},rest(dt){dozing+=dt;const on=near(h.hero(),train)<90;if(on&&!train.camels.length)rig();string(dt,dozing,on,0,true)}};boss.ride=caravan;boss.x=REST.x;boss.z=REST.z;boss.m.root.position.set(REST.x,0,REST.z)}

// ---- the riders. They go round one of these loops, well clear of the town. In sight of you they charge, and get down to fight
const LOOPS=[[[288,328],[292,362],[318,398],[346,424],[352,396],[322,358]],[[290,246],[286,214],[306,180],[344,160],[362,186],[322,224]],[[448,306],[486,322],[496,366],[466,408],[438,384],[432,340]],[[436,250],[446,206],[470,176],[502,206],[498,256],[468,276]]];
const SEE=40,band={n:3,x:0,z:-900,mode:'gone',wait:40+R()*50,loop:0,i:0,cold:0,t:0,mounts:[]};const seat=new T.Vector3();
const open=(x,z)=>{for(let r=0;r<7;r+=.6)for(let a=0;a<6.3;a+=.7){const X=x+Math.sin(a)*r,Z=z+Math.cos(a)*r;if(W.free(X,Z))return{x:X,z:Z}}return null};
function mounts(){band.mounts=[[0x4a382c,0x3a1c1a],[0x8a6844,0x2a2622],[0x6a4c34,0x3a2a1e]].map(([c,b])=>{const m=Models.camel({c,camel:1,dark:0x1c1410,saddle:b,trim:0x6a5a44});W.scene.add(m.root);show(m,false);return{m,x:0,z:0,face:0,v:0}})}
const vanish=()=>{for(const c of band.mounts)show(c.m,false);band.mode='gone'};
// out of sight, on the side of the river where you are
function appear(p){const east=p.x>S.nile(p.z),l=LOOPS.map((_,i)=>i).filter(i=>i>1===east),k=l[R()*l.length|0],L=LOOPS[k],i=L.map((_,i)=>i).filter(i=>Math.hypot(L[i][0]-p.x,L[i][1]-p.z)>70).sort(()=>R()-.5)[0];if(i===undefined)return false;const q=open(...L[i]);if(!q||h.camps().some(c=>near(c,q)<45))return false;
 if(!band.mounts.length)mounts();band.loop=k;band.i=(i+1)%L.length;band.x=q.x;band.z=q.z;band.mode='ride';band.cold=0;const a=Math.atan2(L[band.i][0]-q.x,L[band.i][1]-q.z);band.mounts.forEach((c,j)=>{Object.assign(c,{x:q.x-Math.sin(a)*j*3,z:q.z-Math.cos(a)*j*3,face:a,v:0,lie:0});c.m.st=null});return true}
function drive(c,a,v,dt){const e=wrap(a-c.face);c.face+=clamp(e,-dt*2.2,dt*2.2);c.v+=clamp(v*(Math.abs(e)>1?.4:1)-c.v,-9*dt,5*dt);const s=c.v*dt;if(!h.slide(c,Math.sin(c.face)*s,Math.cos(c.face)*s)){c.face+=(c.turn||=R()<.5?-1:1)*dt*3;c.v*=.9}}
function place(c,b,dt){h.beast(c.m,c.x,c.z,c.face,dt,0,{turn:16,near:true});show(c.m,true);if(!b)return;c.m.root.updateMatrixWorld(true);seat.set(0,c.m.seat||1.735,-.11).applyMatrix4(c.m.b.matrixWorld);show(b.m,true);h.pose(b.m,seat.x,seat.z,c.m.root.rotation.y,dt,{near:true,y:seat.y-.88,ride:2,turn:60,pace:smooth(6,11,c.v),pitch:c.m.b.rotation.x,air:null,land:0})}
function riders(dt){const p=h.hero(),raids=h.raids(),B=band,out=p.x>S.EDGE&&!W.away(p.x);B.cold-=dt;
 if(B.mode==='gone'){if(B.n<=0||h.day()<.35||!out)return;if((B.wait-=dt)<=0)B.wait=appear(p)?0:12;return}
 if(B.mode==='down'){const C=B.camp,r=raids.raid,ours=r&&r.lair===C;B.mounts.forEach((c,i)=>{if(near(c,p)>95)return show(c.m,false);show(c.m,true);h.beast(c.m,c.x,c.z,c.face,dt,0,{turn:3,lie:1})});
  if(ours){B.n=r.over?0:C.n;return}B.n=C.n;if(B.n<=0){if(near(C,p)>60){vanish();B.n=3;B.wait=DAY*(1.2+R()*1.3)}return}B.mode='ride';B.cold=45;return}
 // somebody else's fight is on, or it is dark, or you have gone home: they ride off when you cannot see it happen
 const lead=B.mounts[0],d=near(lead,p);if((raids.raid&&!B.fight||h.day()<.22||!out)&&d>60||d>230){for(const b of raids.pool)if(!raids.gang.includes(b))show(b.m,false);vanish();B.wait=60+R()*80;return}
 const crew=raids.pool.slice(0,B.n);if(crew.length<B.n||raids.raid){for(const c of B.mounts)show(c.m,false);return}
 const far=Math.hypot(p.x-S.TOWN.x,p.z-S.TOWN.z)>56,sees=p.playing&&out&&far&&d<SEE*(1-.55*Desert.storm.now)&&!h.hidden()&&(d<20||h.clear(lead.x,lead.z,p.x,p.z));
 if(B.mode==='ride'&&sees&&B.cold<=0){B.mode='charge';B.t=0;h.banner('Riders','Bandits on camels',2.8);h.log('Riders! Bandits on camels, and they have seen you. Ride for it, or make a stand.','r');h.say(crew[0],'There! Get them!')}
 if(B.mode==='charge'){B.t+=dt;if(!p.playing||d>72||B.t>26||!far){B.mode='ride';B.cold=50;h.log(p.playing?'The riders turn back into the dunes.':'The riders lose interest.','g')}
  else if(d<12.5){const spots=[];const C={x:lead.x,z:lead.z,ry:lead.face,n:B.n,band:1,seats:[]};crew.forEach((b,i)=>{const c=B.mounts[i],a=c.face+(i%2?1:-1)*PI/2,q=open(c.x+Math.sin(a)*1.5+Math.sin(c.face)*1.2,c.z+Math.cos(a)*1.5+Math.cos(c.face)*1.2)||{x:c.x,z:c.z};spots.push(q)});B.camp=C;B.mode='down';for(const c of B.mounts)c.v=0;raids.ambush(C,spots);return}}
 const L=LOOPS[B.loop];let to=L[B.i];if(B.mode==='ride'&&Math.hypot(to[0]-lead.x,to[1]-lead.z)<7){B.i=(B.i+1)%L.length;to=L[B.i]}
 B.mounts.forEach((c,i)=>{const b=crew[i];if(!b&&B.mode==='ride'&&i>=B.n){show(c.m,false);return}
  if(B.mode==='charge'){const side=(i-1)*3.2,a=ang(c,p),x=p.x+Math.cos(a)*side,z=p.z-Math.sin(a)*side;drive(c,Math.atan2(x-c.x,z-c.z),d<20?7.5:10.4,dt)}
  else if(!i)drive(c,Math.atan2(to[0]-c.x,to[1]-c.z),3.1,dt);else{const a=B.mounts[0],s=(i%2?1:-1)*1.7,k=i*2.7,x=a.x-Math.sin(a.face)*k+Math.cos(a.face)*s,z=a.z-Math.cos(a.face)*k-Math.sin(a.face)*s,q=Math.hypot(x-c.x,z-c.z);drive(c,q<1?a.face:Math.atan2(x-c.x,z-c.z),q<.6?a.v*.8:clamp(2.6+q*.7,0,8),dt)}
  if(near(c,p)<125)place(c,b,dt);else{show(c.m,false);if(b)show(b.m,false)}});B.x=lead.x;B.z=lead.z}

return{band,crew:()=>band.mode==='ride'||band.mode==='charge'?h.raids().pool.slice(0,band.n).map((b,i)=>({m:b.m,x:band.mounts[i].x,z:band.mounts[i].z})):[],train,goats,LOOPS,appear:()=>appear(h.hero()),
 // true while the riders are close enough to be looked at: raids.js leaves its people to them
 riding:()=>(band.mode==='ride'||band.mode==='charge')&&near(band,h.hero())<125,
 update(dt){const p=h.hero();if(p.x<150||W.away(p.x)){if(goats.length&&goats[0].m.root.visible)for(const g of goats)show(g.m,false);if(band.mode!=='gone'&&!W.away(p.x)&&!h.raids().raid)vanish();return}herd(dt);riders(dt)},
 save:()=>({band:[band.n>0&&band.mode!=='gone'?3:band.n,Math.round(band.wait)]}),
 load(d){const l=d&&Array.isArray(d.band)?d.band:[];vanish();band.n=3;band.wait=l[1]>0?clamp(+l[1],20,DAY*3):40+R()*50;band.cold=0;Object.assign(train,{leg:0,rest:15+R()*20});line()},
 pass(t){band.wait-=t;if(band.mode!=='gone'&&band.mode!=='down')vanish()}}};
