// Hunting. Deer graze the open country and wild boar root about in the woods, in small groups that listen, look up, and run.
// Also the hunting bow: drawing it, the flight of an arrow, and what is left to take from an animal once it is down.
// game.js owns the pack, the hero and the panels, and passes them in as h.
const Hunt=(W,h)=>{ // h: hero(), beast, log, give, take, count, xp, lvl, cry, thud, sfx, puff, hurt, gore, others, strike, camps, save, el
const{T,scene,height,ground,free,clamp,smooth}=W,{Kit,cyl,cone,ball,box,bend,shade}=Models,R=Math.random,PI=Math.PI;
const dist=(a,b)=>Math.hypot(a.x-b.x,a.z-b.z),turnTo=(a,b)=>Math.atan2(Math.sin(a-b),Math.cos(a-b)),pick=l=>l[R()*l.length|0];

// ---- the animals. ear: how keen they are. flee: how fast they run. fight: how likely a hurt one is to turn and charge
const KIND={
 hind:{name:'Hind',body:'The hind',mk:()=>Models.deer({s:.92+R()*.12}),hp:13,h:1,r:.62,ear:1.1,walk:1.1,flee:9.6,call:'deer',xp:24,loot:{venison:2,hide:1}},
 stag:{name:'Stag',body:'The stag',mk:()=>Models.deer({stag:1,s:.96+R()*.1}),hp:20,h:1.15,r:.68,ear:1,walk:1.1,flee:9.2,call:'deer',xp:36,loot:{venison:3,hide:2}},
 sow:{name:'Wild pig',body:'The wild pig',mk:()=>Models.boar({s:.86+R()*.1,tusks:0,c:0x4a3b30}),hp:16,h:.6,r:.55,ear:.75,walk:.9,flee:7.4,call:'squeal',xp:24,fight:.25,acc:.55,hit:4,loot:{pork:2,bristle:1}},
 boar:{name:'Wild boar',body:'The boar',mk:()=>Models.boar({s:1.08+R()*.12}),hp:26,h:.75,r:.62,ear:.7,walk:.9,flee:7.6,call:'squeal',xp:42,fight:.8,acc:.7,hit:6,loot:{pork:3,bristle:2}},
 gazelle:{name:'Gazelle',body:'The gazelle',mk:()=>Models.deer({gaz:1,s:.72+R()*.08}),hp:11,h:.8,r:.55,ear:1.2,walk:1.1,flee:10.6,call:'deer',xp:26,loot:{venison:2,hide:1},left:'the gazelle'},
 jackal:{name:'Jackal',body:'The jackal',mk:()=>Models.wolf(.66+R()*.06,0xa07c50),hp:13,h:.5,r:.5,ear:.9,walk:1.2,flee:8.4,call:'yelp',xp:26,fight:.3,acc:.5,hit:3,loot:{pelt:1},left:'the jackal'}};
const herds=[],down=[];let wait=.5,seq=0,making=[];
// shapes to have ready before the first herd appears
const warm=['hind','stag','boar'].map(t=>ms=>Sculpt.step(()=>{const m=KIND[t].mk();m.mesh.geometry.dispose()},ms));let held=0;
const TOWNS=[[0,20,62],[34,428,60],[350,292,62]],open=(x,z)=>free(x,z)&&free(x+.8,z)&&free(x-.8,z)&&free(x,z+.8)&&free(x,z-.8);
const roomy=(x,z)=>W.rim(x,z)<-16&&open(x,z)&&W.pathDist(x,z)>5&&Expand.far(x,z,4)&&!TOWNS.some(([a,b,r])=>Math.hypot(x-a,z-b)<r)&&!h.camps().some(c=>Math.hypot(c.x-x,c.z-z)<34);
// a new group, somewhere out of sight but not out of reach
function settle(kind,at){const p=h.hero();let s=at;for(let i=0;i<60&&!s;i++){const a=R()*6.28,d=48+R()*45,x=p.x+Math.sin(a)*d,z=p.z+Math.cos(a)*d;if(!roomy(x,z)||herds.some(q=>dist(q,{x,z})<42))continue;const w=W.wild(x,z);if(x>176!==p.x>176||x>176&&W.stream(x,z)<8)continue;if(x<176)if(kind==='pig'?w.wood<.25&&w.bog<.3:w.wood>.75)continue;s={x,z}}if(!s)return null;
 const q={id:++seq,fresh:!at,kind,x:s.x,z:s.z,wait:20+R()*40,list:[],call:4+R()*14},l=kind==='gazelle'?Array(3+(R()*3|0)).fill('gazelle'):kind==='jackal'?Array(2+(R()*2|0)).fill('jackal'):kind==='pig'?['boar',...Array(1+(R()*3|0)).fill('sow')]:[...(R()<.7?['stag']:[]),...Array(2+(R()*3|0)).fill('hind')];
 const make=t=>{const k=KIND[t];let x=q.x,z=q.z;for(let i=0;i<20;i++){const a=R()*6.28,d=1.5+R()*5;x=q.x+Math.sin(a)*d;z=q.z+Math.cos(a)*d;if(open(x,z))break}const m=k.mk();scene.add(m.root);m.root.rotation.y=R()*6;const e={kind:'game',type:t,...k,k,max:k.hp,m,x,z,wx:x,wz:z,face:m.root.rotation.y,wait:R()*6,herd:q,graze:R()<.6?1:0,know:0,run:0,flinch:0,v:0};m.root.position.set(x,height(x,z),z);q.list.push(e)};if(at)l.forEach(make);else making.push(...l.map(t=>()=>herds.includes(q)&&make(t)));herds.push(q);return q}
function drop(e){scene.remove(e.m.root);e.m.mesh&&e.m.mesh.geometry.dispose();if(e.m.mesh&&e.m.mesh.skeleton&&e.m.mesh.skeleton.dispose)e.m.mesh.skeleton.dispose()}
function disband(q){for(const e of q.list)drop(e);herds.splice(herds.indexOf(q),1)}

// how far off the hero can be noticed: by how they move, the weather, and whether the animal is facing them
function carries(p){const w=W.wx,v=p.v;return(p.ride?24:v>6.6?30:v>3?17:v>.4?p.low?6.5:12:p.low?4.5:9)*(1-.28*w.rain)*(1-.3*w.fog)*(1-.15*w.snow)*(p.hush||1)}
// off they go, and everyone with them
function bolt(q,from,loud=1){let first=true;for(const e of q.list){if(e.charge>0)continue;if(!(e.run>0)){e.lag=.05+R()*.45*(e.know>.5?.4:1);if(first&&loud){first=false;h.cry(e.call,e.x,e.z)}}e.run=5+R()*2.5;e.fear={x:from.x,z:from.z};e.know=1}}
// rage: how long a wounded one keeps coming. blows: how many it lands before it has had enough
function charge(e,quiet){const p=h.hero();e.charge=Math.max(3.4,dist(e,p)/5+1.5);e.run=0;e.struck=false;e.paw=.75;h.cry('grunt',e.x,e.z,.8);if(!h.told&&!quiet)h.log('It turns on you! Step aside as it comes.','r');h.told=true}

// ---- one animal, one moment
function live(e,q,dt,p,near){e.rage=p.playing&&e.rage>0&&dist(e,p)<48?e.rage-dt:0;const d=dist(e,p),step=(a,v)=>{const l=[0,.5,-.5,1,-1,1.6,-1.6];for(const o of l){const b=a+o*(e.side||1),x=e.x+Math.sin(b)*.9,z=e.z+Math.cos(b)*.9;if(free(x,z)&&W.rim(x,z)<-8){e.x+=Math.sin(b)*v*dt;e.z+=Math.cos(b)*v*dt;e.face=b;return true}}e.side=-(e.side||1);return false};
 e.flinch=Math.max(0,e.flinch-dt*2.4);let grazing=0,look=null,low=0,lunge=0;const lame=e.hp<e.max*.5?.72:1;
 if(e.charge>0){e.charge-=dt;const a=Math.atan2(p.x-e.x,p.z-e.z);if(e.paw>0){e.paw-=dt;e.face=a;low=.6;look=p;e.aim=a}else{const off=turnTo(a,e.aim);if(!e.struck)e.aim+=clamp(off,-1.5*dt,1.5*dt);if(!(e.struck&&d<1.1)&&!step(e.aim,8.2*lame))e.charge=0;e.face=e.aim;low=.35;
   if(!e.struck&&d<1.25){e.struck=true;lunge=.4;e.charge=Math.min(e.charge,.7);h.cry('grunt',e.x,e.z);h.gore(e);if(e.rage>0&&--e.blows<=0)e.rage=0}else if(Math.abs(off)>1.7&&d>2)e.struck=true;if(e.struck&&e.charge>.7)e.charge=.7}
  if(e.charge<=0&&e.rage>0){// round it comes again
   e.charge=Math.max(3.4,d/5+1.5);e.paw=e.struck&&d<4?1.1:.5;e.struck=false;h.cry('grunt',e.x,e.z,.7)}
  else if(e.charge<=0){e.run=4;e.fear={x:p.x,z:p.z}}}
 else if(e.run>0){if(e.lag>0){e.lag-=dt;look=e.fear}else{e.run-=dt;let a=Math.atan2(e.x-e.fear.x,e.z-e.fear.z);
   // they keep together as they go
   let cx=0,cz=0,n=0;for(const o of q.list)if(o!==e){cx+=o.x;cz+=o.z;n++}if(n){cx=cx/n-e.x;cz=cz/n-e.z;const l=Math.hypot(cx,cz);if(l>3.5)a+=clamp(turnTo(Math.atan2(cx,cz),a),-.5,.5);else if(l<1.6&&l>.01)a-=clamp(turnTo(Math.atan2(cx,cz),a),-.4,.4)*.6}
   a+=.25*Math.sin(e.run*1.7+e.wx);e.v+=(e.flee*lame-e.v)*Math.min(1,dt*3.5);step(a,e.v);if(d<16&&e.run<1.5)e.run=1.5;if(e.run<=0){e.v=0;q.x=e.x;q.z=e.z;e.wx=e.x;e.wz=e.z;e.wait=1+R()*2;e.know=.45}}}
 else{
  // ears and eyes. The nearer and louder you are, the sooner it knows
  if(near&&p.playing){const see=Math.abs(turnTo(Math.atan2(p.x-e.x,p.z-e.z),e.face))<1.9?1:.62,far=carries(p)*e.ear*see*(e.graze?.88:1);if(d<far)e.know=Math.min(1,e.know+dt*(p.low?.22+1.9*(1-d/far):.5+3.4*(1-d/far)));else e.know=Math.max(0,e.know-dt*.13);if(e.know>=1&&d<far){if(e.fight&&d<4.5&&R()<e.fight*.5)charge(e);bolt(q,p)}}else e.know=Math.max(0,e.know-dt*.13);
  const wary=e.know>.35;if(wary){look=p;e.wait=Math.max(e.wait,.8);e.graze=0;if(e.know>.6)for(const o of q.list)if(o.know<.38)o.know=.38}
  else{e.wait-=dt;const off=Math.hypot(e.wx-e.x,e.wz-e.z);if(off>.4){const a=Math.atan2(e.wx-e.x,e.wz-e.z);if(!step(a,e.k.walk))e.wx=e.x,e.wz=e.z;e.graze=0}
   else{if(e.wait<0){e.wait=4+R()*8;if(R()<.55){const a=R()*6.28,l=1.5+R()*5,x=q.x+Math.sin(a)*l,z=q.z+Math.cos(a)*l;if(open(x,z)){e.wx=x;e.wz=z}}else e.graze=R()<.78?1:0}grazing=e.graze}}
  if(e.hp<e.max&&!wary)e.hp=Math.min(e.max,e.hp+dt*.12)}
 for(const o of q.list)if(o!==e){const a=e.x-o.x,b=e.z-o.z,l=Math.hypot(a,b);if(l<1.1&&l>.01&&free(e.x+a/l*dt,e.z+b/l*dt)){e.x+=a/l*dt*1.4;e.z+=b/l*dt*1.4}}
 e.m.root.visible=d<120;if(d<95)h.beast(e.m,e.x,e.z,e.face,dt,lunge,{down:grazing,look,low,flinch:e.flinch,turn:e.run>0||e.charge>0?9:4});else e.m.root.position.set(e.x,height(e.x,e.z),e.z)}

// a blow or an arrow. An arrow in the head kills whatever it hits. Anywhere else it only wounds: never fatal the first time, and the animal is slower after it.
// A wounded deer runs. A wounded boar comes after you, and keeps coming
function hit(e,n,opt={}){if(e.dead)return;const p=h.hero(),head=opt.part==='head';if(head)n=e.hp;const left=e.hp-n;if(opt.arrow&&!head){e.hp=opt.u>.6?Math.min(left,e.max*.48):left;if(!e.wounds)e.hp=Math.max(1,e.hp);e.wounds=(e.wounds||0)+1}else e.hp=left;e.flinch=1;h.hurt(e,Math.max(1,Math.round(n)));h.puff(e.x,ground(e.x,e.z)+e.h,e.z,.2);
 if(e.hp<=0){e.dead=1;e.fall=0;e.tip=R()<.5?-1:1;const q=e.herd;q.list.splice(q.list.indexOf(e),1);e.kind='carcass';e.name=e.k.left||(e.type==='boar'||e.type==='sow'?'the boar':'the deer');e.loot={...e.k.loot};if(e.arrows)e.loot.arrow=e.arrows;e.left=W.DAY;down.push(e);h.cry(e.call,e.x,e.z,.9);h.xp('Hunting',e.xp);h.log(head?`A head shot. ${e.body} drops where it stands.`:`${e.body} goes down.`,'g');bolt(q,p,0);if(!q.list.length)herds.splice(herds.indexOf(q),1);return}
 h.xp('Hunting',3);const mad=e.charge>0;if(e.fight){e.rage=e.type==='boar'?24:12;e.blows=e.type==='boar'?2:1;if(!mad){charge(e,1);h.log(`${e.body} is wounded, and it is coming for you.`,'r')}bolt(e.herd,p)}
 else{bolt(e.herd,p);e.lag=0;e.run+=3;h.log(`${e.body} is wounded and runs. It is slower now, so go after it.`)}}
// an arrow that comes down close by is noticed
function startle(x,z){for(const q of herds){const d=Math.min(...q.list.map(e=>Math.hypot(e.x-x,e.z-z)));if(d<6)bolt(q,h.hero());else if(d<14)for(const e of q.list)e.know=Math.max(e.know,.6)}}

// ---- taking what it gives
function dress(e){let got=false;if(!e.neat){e.neat=1;if(h.hero().neat)for(const k in e.loot)if(k!=='arrow')e.loot[k]++}for(const k in e.loot){if(!h.give(k,e.loot[k]))return got;delete e.loot[k];got=true}h.xp('Hunting',8);const i=down.indexOf(e);if(i>=0)down.splice(i,1);e.gone=1;drop(e);h.save();return true}

// ---- arrows
const shaft=(()=>{const k=new Kit(true);k.add(cyl(.0065,.0065,.74,6),0x9a7d58,0,0,0,PI/2).add(cone(.014,.06,5),0x7f8a90,0,0,.395,PI/2);for(let i=0;i<3;i++){const a=i*2.094;k.add(box(.004,.034,.12),i?0xd9d2c0:0x9c3a2c,Math.sin(a)*.02,Math.cos(a)*.02,-.3,0,0,-a)}return k})();
const arrows=[],SPEED=44,DROP=6;
// from: where the bow is. dir: {a, el: the way it points, spread: how far astray it may go}. The sight in aim.js allows for the same speed and drop
function loose(from,dir,u,skill){const v=16+(SPEED-16)*u,m=shaft.mesh(),a=dir.a+(R()+R()-1)*dir.spread,el=dir.el+(R()+R()-1)*dir.spread*.6,c=Math.cos(el);m.position.set(from.x,from.y,from.z);scene.add(m);
 const o={m,x:from.x,y:from.y,z:from.z,vx:Math.sin(a)*c*v,vy:Math.sin(el)*v,vz:Math.cos(a)*c*v,t:0,u,skill,far:0};arrows.push(o);if(arrows.length>40)lose(arrows.find(q=>q.stuck)||arrows[0]);point(o);return o}
const at=new T.Vector3();function point(o){at.set(o.x+o.vx,o.y+o.vy,o.z+o.vz);o.m.position.set(o.x,o.y,o.z);o.m.lookAt(at)}
function lose(o){scene.remove(o.m);if(o.m.parent)o.m.parent.remove(o.m);o.m.traverse(q=>q.isMesh&&q.geometry.dispose());arrows.splice(arrows.indexOf(o),1)}
function fly(o,dt){o.t+=dt;if(o.stuck){const p=h.hero();if(!o.lodged&&dist(o,p)<1.3&&p.playing&&h.give('arrow',1,true))return lose(o);if(o.t>240)lose(o);return}
 const n=Math.ceil(Math.hypot(o.vx,o.vz)*dt/.3)||1,s=dt/n;for(let i=0;i<n;i++){const x0=o.x,y0=o.y,z0=o.z;o.vy-=DROP*s;o.x+=o.vx*s;o.y+=o.vy*s;o.z+=o.vz*s;const g=ground(o.x,o.z);
  o.far+=Math.hypot(o.x-x0,o.z-z0);for(const e of[...herds.flatMap(q=>q.list),...h.others()]){if(Math.hypot(e.x-o.x,e.z-o.z)>2.1)continue;let part='body';
   if(Zones.isBeast(e)){const z=Zones.along(e,x0,y0,z0,o.x,o.y,o.z,.001*o.far);if(!z)continue;part=z.part;o.x=z.x;o.y=z.y;o.z=z.z}else if(Math.hypot(e.x-o.x,e.z-o.z)>.5||o.y<ground(e.x,e.z)||o.y>ground(e.x,e.z)+1.9)continue;
   const dmg=Math.round((3+8*o.u)*(1+.04*o.skill)*(1+.1*(h.fine?h.fine('bow'):0))*(.85+R()*.3));h.thud(e.x,e.z);
   if(e.kind==='game'){point(o);const b=part==='head'?e.m.head:e.m.b;scene.remove(o.m);b.attach(o.m);if(R()<.7)e.arrows=(e.arrows||0)+1;arrows.splice(arrows.indexOf(o),1);hit(e,dmg,{arrow:true,part,u:o.u})}else{lose(o);h.strike(e,part==='head'?Math.max(dmg,e.hp):dmg,part)}return}
  const wet=W.inRiver(o.x,o.z)&&!W.onBridge(o.x,o.z)||W.POOLS.some(p=>W.shore(p,o.x,o.z)<0);
  if(o.y<=g+.02){if(wet)return lose(o);o.y=g+.03;stick(o);return}
  if(!wet&&o.t>.06&&!free(o.x,o.z)&&!W.jumpable(o.x,o.z)&&o.y<g+3){stick(o);return}if(o.t>4)return lose(o)}point(o)}
function stick(o){point(o);startle(o.x,o.z);o.stuck=true;o.t=0;h.knock(o.x,o.z)}

// ---- the bow itself. It is not held like a tool: it is set in the left hand each moment, and the string follows the right
const bow=new T.Group();let arms,string=[],nock;
{const k=new Kit(true),w=0x6a4428;for(const e of[-1,1])k.add(bend(cyl(.0085,.017,.66,8,16),v=>{const t=(v.y*e+.33)/.66;v.z+=.11*t*t*(1-1.35*t*t*.5)-.0;v.z-=.2*t*t*t}),(x,y,z)=>new T.Color(w).multiplyScalar(.75+.4*Math.abs(Math.sin(y*22+x*50))),0,e*.375,0,0,0,e>0?0:0);k.add(cyl(.021,.021,.15,10),0x3a2418,0,0,0);for(const e of[-1,1])k.add(cyl(.012,.0125,.03,8),0xc9a45c,0,e*.68,-.075);arms=k.mesh();bow.add(arms);
 const m=new T.MeshBasicMaterial({color:0xd8cfba});for(let i=0;i<2;i++){const s=new T.Mesh(new T.CylinderGeometry(.0028,.0028,1,4),m);bow.add(s);string.push(s)}nock=shaft.mesh();bow.add(nock);bow.traverse(o=>o.castShadow=true)}
const quiver=new T.Group();{const k=new Kit(true);k.add(bend(cyl(.062,.05,.5,14,4),v=>{v.z*=.8}),0x5a3a26,0,0,0).add(new T.TorusGeometry(.061,.009,6,18).rotateX(PI/2),0xc9a45c,0,.24,0,0,0,0,1,1,.8);for(let i=0;i<7;i++){const a=i*2.4,x=Math.sin(a)*.012*Math.sqrt(i)*1.6,z=Math.cos(a)*.012*Math.sqrt(i)*1.3;k.add(cyl(.005,.005,.2,5),0x9a7d58,x,.3,z);for(let j=0;j<3;j++)k.add(box(.003,.09,.03),j?0xd9d2c0:0x9c3a2c,x+Math.sin(j*2.09)*.013,.36,z+Math.cos(j*2.09)*.013,0,j*2.09,0)}quiver.add(k.mesh())}
const TIP=[new T.Vector3(0,.68,-.09),new T.Vector3(0,-.68,-.09)],up=new T.Vector3(0,1,0),v1=new T.Vector3(),v2=new T.Vector3(),qa=new T.Quaternion(),qb=new T.Quaternion(),eu=new T.Euler();
// m: the hero. u: how far drawn. on: whether an arrow is on the string. a: the way it points, el: how high
function carry(m,show,u,on,a,el){if(!show){if(bow.parent)scene.remove(bow);if(quiver.parent)quiver.parent.remove(quiver);return}
 if(bow.parent!==scene)scene.add(bow);if(quiver.parent!==m.spine){m.spine.add(quiver);quiver.position.set(-.1,.36,-.2);quiver.rotation.set(-.12,.2,-.5)}
 m.root.updateMatrixWorld(true);const k=on?1:0,hand=m.off.getWorldPosition(v1);bow.position.copy(hand);bow.position.x+=Math.sin(m.root.rotation.y)*.05*k;bow.position.z+=Math.cos(m.root.rotation.y)*.05*k;bow.visible=m.root.visible;quiver.visible=true;
 eu.set(-el,a,0,'YXZ');qa.setFromEuler(eu);eu.set(1.15,m.root.rotation.y,-.12,'YXZ');qb.setFromEuler(eu);carry.k=(carry.k||0)+(k-(carry.k||0))*.22;bow.quaternion.copy(qb).slerp(qa,carry.k);
 const dr=.09+.5*u;arms.scale.set(1,1-.07*u,1+.95*u);for(let i=0;i<2;i++){const p=v2.copy(TIP[i]);p.y*=1-.07*u;p.z*=1+.95*u;const s=string[i],len=Math.hypot(p.y,p.z+dr);s.scale.y=len;s.position.set(0,p.y/2,(p.z-dr)/2);s.quaternion.setFromUnitVectors(up,v2.set(0,p.y/len,(p.z+dr)/len))}
 nock.visible=!!on;nock.position.set(-.012,.012,-dr+.37)}

function update(dt,t){const p=h.hero();if(making.length)making.shift()();
 if(p.playing){wait-=dt;if(wait<=0&&h.busy()&&held++<40)wait=1;if(wait<=0){wait=6+R()*8;const l=herds.filter(q=>dist(q,p)<130);if(l.length<3){const pigs=l.filter(q=>q.kind==='pig').length;settle(p.x>176?l.some(q=>q.kind==='jackal')||R()<.55?'gazelle':'jackal':pigs<1&&(l.length>1||R()<.4)?'pig':'deer')}}}
 for(const q of[...herds]){const d=dist(q,p);if(d>165&&!q.list.some(e=>dist(e,p)<150)){disband(q);continue}
  q.wait-=dt;if(q.wait<0&&!q.list.some(e=>e.run>0||e.know>.3)){q.wait=35+R()*50;for(let i=0;i<12;i++){const a=R()*6.28,l=8+R()*12,x=q.x+Math.sin(a)*l,z=q.z+Math.cos(a)*l;if(roomy(x,z)){q.x=x;q.z=z;for(const e of q.list)e.wait=R()*5}break}}
  if(d<34&&p.playing&&(q.call-=dt)<0){q.call=q.kind==='pig'?2+R()*6:16+R()*30;const e=pick(q.list);if(e&&!(e.run>0))h.cry(q.kind==='pig'?'grunt':'deer',e.x,e.z,q.kind==='pig'?1:.92)}
  const near=d<70;for(const e of[...q.list])live(e,q,dt,p,near)}
 for(const e of[...down]){e.left-=dt;if(e.fall<1){e.fall=Math.min(1,e.fall+dt*1.9);const k=smooth(0,1,e.fall),r=e.m.root;r.rotation.z=k*1.5*e.tip;r.position.y=ground(e.x,e.z)+(e.type==='boar'||e.type==='sow'?.17:.12)*k}if(e.left>W.DAY-8)W.limp(e.m,dt);if(e.left<0||dist(e,p)>170){down.splice(down.indexOf(e),1);drop(e)}}
 for(const o of[...arrows])fly(o,dt)}
return{warm,making,herds,down,arrows,update,settle,disband,hit,loose,carry,skin:dress,bolt,carries,KIND,
 // everything a sword or an arrow can be meant for
 list:()=>herds.flatMap(q=>q.list),near:()=>down,
 clear(){for(const q of[...herds])disband(q);for(const e of[...down])drop(e);down.length=0;for(const o of[...arrows])lose(o);making.length=0;wait=.5}}};
