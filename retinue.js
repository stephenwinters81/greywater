// Riders on the road, and the guards who go with a ruler. The rule: whoever rules a town never travels with fewer than two guards.
// Three things live here: how a rider sits a horse and finds the way between towns (Riders), your own two guards, and the
// journeys of the other rulers, who ride over with two soldiers of theirs, talk, and ride home again (Retinue).
// Letters, and what is said when they arrive, are in envoys.js.
const Riders=(W,h)=>{ // h: hero, find, clear, route, pose, beast
const T=THREE,R=Math.random,{clamp,smooth}=W,dist=(a,b)=>Math.hypot(a.x-b.x,a.z-b.z),ang=(a,b)=>Math.atan2(b.x-a.x,b.z-a.z),wrap=a=>Math.atan2(Math.sin(a),Math.cos(a));
const FAR=120;// beyond this nobody can see them, so they need not go round every bush
const seat=new T.Vector3(),stable=[];
const open=(x,z,r=9)=>{for(let d=0;d<r;d+=.6)for(let a=0;a<6.3;a+=.6){const X=x+Math.sin(a)*d,Z=z+Math.cos(a)*d;if(W.free(X,Z))return{x:X,z:Z}}return{x,z}};
const COATS=[[0x7d4a28,0x23150f],[0x5e3220,0x2a1a14],[0x9a9690,0x55504a],[0xb08a58,0xe0d2b0],[0x3a302c,0x14100f]],CLOTH=[0x2f4a86,0x1f6a70,0xb8862c,0x8a2a30];
// horses are made when somebody first sees one, and handed on afterwards. o: whose colours the saddle cloth has. Saffra rides camels
function fetch(o){const camel=o===3,i=stable.findIndex(q=>q.o===o);if(i>=0)return stable.splice(i,1)[0];const[c,mane]=COATS[R()*COATS.length|0],m=camel?Models.camel({c:[0xa8824e,0xcfc0a4,0x8a6440][R()*3|0],camel:1,saddle:CLOTH[o]}):Models.horse({c,mane,harness:0,saddle:CLOTH[o]});m.root.visible=false;W.scene.add(m.root);return{o,m}}
function release(c){if(!c.horse)return;c.horse.m.root.visible=false;c.horse.m.st=null;stable.push(c.horse);c.horse=null}
// c: where the animal is, {x, z, face, v, o}. f: whoever sits on it, or nothing
function show(c,f,dt,o={}){const d=dist(c,h.hero()),on=d<110&&!o.hide;if(!on){if(c.horse){c.horse.m.root.visible=false;if(d>150)release(c)}if(f)f.m.root.visible=false;return}
 if(!c.horse)c.horse=fetch(c.o);const m=c.horse.m;m.root.visible=true;c.t=(c.t||R()*9)+dt;h.beast(m,c.x,c.z,c.face,dt,0,f?{turn:10}:{turn:4,lie:o.lie?1:0,down:!o.lie&&Math.sin(c.t*.3)>.1?1:0,wag:Math.max(0,Math.sin(c.t*.7))**8*Math.sin(c.t*15)*.4});
 if(!f)return;m.root.updateMatrixWorld(true);seat.set(0,m.seat||1.735,-.08).applyMatrix4(m.b.matrixWorld);f.up=.9;f.m.root.visible=true;h.pose(f.m,seat.x,seat.z,m.root.rotation.y,dt,{y:seat.y-.88,ride:2,turn:60,pace:smooth(6,11,c.v||0),pitch:m.b.rotation.x,air:null,land:0})}
const slow=(x,z)=>[[0,20,30],[34,430,30],[350,292,34],[78,254,26]].some(([a,b,r])=>Math.hypot(x-a,z-b)<r);
// one step of the way to a place. True once there. The roads are followed on a long trip, and near you they go round whatever stands in the way
function travel(c,to,v,dt,r=1){const p=h.hero(),d=dist(c,to);if(d<=r){c.v=0;c.way=null;return true}
 c.re=(c.re||0)-dt;if(!c.way||!c.way.length||dist(c.goal,to)>(d<40?1.5:14)&&c.re<=0){c.goal={x:to.x,z:to.z};c.re=d<40?.7:4;c.way=d<32?[{x:to.x,z:to.z}]:h.route(c,{x:to.x,z:to.z,r});c.leg=null}
 const seen=dist(c,p)<FAR;if(slow(c.x,c.z))v=Math.min(v,5.2);if(seen&&!W.free(c.x,c.z)){const q=open(c.x,c.z);c.x=q.x;c.z=q.z}
 c.v=(c.v||0)+clamp(v-(c.v||0),-9*dt,5*dt);let go=c.v*dt;while(go>0&&c.way.length){const q=c.way[0],last=c.way.length===1;
  if(seen&&c.leg!==q){c.leg=q;if(!h.clear(c.x,c.z,q.x,q.z)){if(!last&&!W.free(q.x,q.z)){c.way.shift();continue}const l=h.find(q.x,q.z,last?Math.max(r-.3,.2):1.2,c.x,c.z);if(!l.length){if(last)return d<r+5;c.way.shift();continue}c.way.splice(0,1,...l);c.leg=c.way[0];continue}}
  const e=dist(c,q);if(last&&dist(c,to)<=r)break;if(e<=go){c.x=q.x;c.z=q.z;go-=e;c.way.shift()}else{c.face=ang(c,q);c.x+=(q.x-c.x)/e*go;c.z+=(q.z-c.z)/e*go;go=0}}
 if(!c.way.length&&dist(c,to)>r+4)c.way=null;return dist(c,to)<=r+.3}
return{fetch,release,show,travel,open,dist,ang,wrap,FAR}};

const Retinue=(W,h)=>{ // h: riders, life, seats, war, raids, rank, horses, towns, hero, find, clear, slide, pose, rules, log, banner, say2, arrived, home, holds, route
const Q=h.riders,{dist,ang,open}=Q,PI=Math.PI,R=Math.random,DAY=W.DAY,TWO=2,folk=()=>h.life().folk,first=f=>f.name.replace(/^Old /,'').split(/[ ,]/)[0];
const fit=f=>!h.mines().posted(f)&&!(f.down>0)&&!f.gone&&!f.enemy&&!f.busy&&!f.lead&&!f.errand&&!f.rout&&!(f.leave>0),soldiers=t=>h.war().soldiers(t);
// those who are awake first, then the ones who have to be called out of bed. The captains of the watch stay with their towns
const CAPTAIN=Captains,pick=(t,k)=>soldiers(t).filter(f=>fit(f)&&!(f.id in CAPTAIN)&&!(f.own&&f.hidden&&f.rs!=='in')).sort((a,b)=>(a.hidden||a.rs?1:0)-(b.hidden||b.rs?1:0)).slice(0,k);
const walkHome=f=>{const j=f.jobs&&(f.jobs[f.ji||0]||f.jobs[0]);f.way=null;f.path=[];if(!j)return;if(dist(f,{x:j[0],z:j[1]})>30)f.rout={home:1,n:0,wait:.3,v:2.4,back:[j[0],j[1]]};else f.path=h.find(j[0],j[1],.05,f.x,f.z)};

// ---- your own two. They fall in as you leave a town of yours, stay with you, fight for you, and go back to their posts when you are home
const mine=[];let lent=0,left=null,tick=0,told=-1e9,clock=0;
const within=t=>{const c=h.towns.TOWN[t];return c&&dist(h.hero(),c)<(t===2?(c.out||29)+7:50)};
function join(f,i){f.lead=i;f.escort=1;f.leave=0;f.path=[];f.way=null;f.rout=null;f.mt=null;mine.push(f)}
function drop(f,go=true){const i=mine.indexOf(f);if(i>=0)mine.splice(i,1);f.escort=0;f.up=0;if(f.mt){Q.release(f.mt);f.mt=null}if(go&&!f.gone){f.lead=0;walkHome(f)}}
function muster(){const p=h.hero(),w=h.war().now;
 for(const f of[...mine])if(f.gone||f.slain||!folk().includes(f)||f.enemy)drop(f,false);else if(w&&w.party&&w.party.includes(f))drop(f,false);else if(h.mines().posted(f)){drop(f,false);f.lead=0}// the raid has them now, and will see them home
 if(!p.playing&&!p.talking)return;if(!h.rules()){for(const f of[...mine])drop(f);left=null;return}
 const here=Realm.held(2).find(t=>within(t));if(p.away)return;
 if(here!==undefined){left=here;lent=0;for(const f of[...mine])if((f.own?2:f.town||0)===here&&!f.busy)drop(f);return}
 const with_=mine.length+(w&&w.by===2&&w.stage!=='muster'&&w.party?w.party.length:0)+h.rank().party.length;if(with_>=TWO-lent)return;
 const l=Realm.held(2).sort((a,b)=>(b===left)-(a===left)||dist(h.towns.TOWN[a],p)-dist(h.towns.TOWN[b],p)),got=[];
 for(const t of l){for(const f of pick(t,TWO-lent-with_-got.length))if(!(w&&w.t===t)){join(f,mine.some(o=>o.lead===1)?2:1);got.push(f)}if(with_+got.length>=TWO-lent)break}
 if(clock-told>60){if(got.length){told=clock;h.log(`${got.map(first).join(' and ')} ${got.length>1?'come':'comes'} with you. A ruler does not travel alone.`,'b')}else if(!mine.length){told=clock+DAY*.3;h.log('You have no guards to spare, so you travel alone. Hire some, and two of them will come with you.','r')}}}
const danger=f=>!(f.lead&&h.raids().aside())&&h.raids().gang.some(b=>!b.dead&&!b.gone&&dist(b,f)<24);
// true: looked after here. On foot raids.js does it, as for anybody who marches with you
function escort(f,dt){const p=h.hero();let c=f.mt;
 if(c&&!c.on){if(dist(c,p)>75||p.away&&dist(c,f)>60){Q.release(c);f.mt=c=null}else if(!(p.riding&&!f.busy&&dist(c,f)<40))Q.show(c,null,dt)}
 if(f.busy||f.down>0){if(c)c.on=0;f.up=0;return false}
 if(!p.riding||danger(f)){if(c&&c.on){if(danger(f)||dist(c,p)<6.5||!p.riding&&dist(c,p)<12&&h.clear(c.x,c.z,p.x,p.z)){c.on=0;c.v=0;f.up=0;const q=open(c.x+Math.cos(c.face)*1.1,c.z-Math.sin(c.face)*1.1,4);f.x=q.x;f.z=q.z;f.face=c.face;f.m.mo=null;return false}ride(f,c,p,dt);return true}return false}
 // you are in the saddle, so they want to be as well: on the horse they left here, or on one fetched while nobody is looking
 if(c&&!c.on){if(dist(c,f)<1.7||dist(f,p)>30){c.on=1;c.v=0;f.way=null}else{Q.show(c,null,dt);h.raids().travel(f,c,5.4,dt,1.5);h.raids().show(f,dt);return true}}
 if(!c){if(dist(f,p)<24)return false;f.mt=c={x:f.x,z:f.z,face:f.face,v:0,o:f.own?2:Realm.owner(f.town||0),on:1}}
 ride(f,c,p,dt);return true}
function ride(f,c,p,dt){const side=f.lead%2?1.5:-1.5,back=3.4,q={x:p.x-Math.sin(p.face)*back+Math.cos(p.face)*side,z:p.z-Math.cos(p.face)*back-Math.sin(p.face)*side},to=W.free(q.x,q.z)?q:p,d=dist(c,to);
 if(dist(c,p)>58){for(let k=0;k<24;k++){const a=p.face+PI+(R()-.5)*1.5,x=p.x+Math.sin(a)*26,z=p.z+Math.cos(a)*26;if(W.free(x,z)&&h.clear(x,z,p.x,p.z)){c.x=x;c.z=z;c.way=null;c.v=8;if(c.horse)c.horse.m.st=null;break}}}
 const v=d<.7?0:Math.min(17,d>14?17:Math.hypot(p.vx,p.vz)+(d-.7)*1.1);
 if(v>.2){const e=Q.wrap(ang(c,to)-c.face);c.v=(c.v||0)+W.clamp(v-(c.v||0),-14*dt,9*dt);if(d<16&&h.clear(c.x,c.z,to.x,to.z)){c.way=null;c.face+=W.clamp(e,-4*dt,4*dt);const s=Math.min(c.v*dt,d);if(!h.slide(c,Math.sin(ang(c,to))*s,Math.cos(ang(c,to))*s))c.v*=.8}
  else{c.rw=(c.rw||0)-dt;if(!c.way||!c.way.length||c.rw<=0){c.way=h.find(to.x,to.z,1.4,c.x,c.z);c.rw=.9}let go=c.v*dt;while(go>0&&c.way.length){const w=c.way[0],l=dist(c,w);if(l<=go){c.x=w.x;c.z=w.z;go-=l;c.way.shift()}else{c.face=ang(c,w);c.x+=(w.x-c.x)/l*go;c.z+=(w.z-c.z)/l*go;go=0}}}}
 else{c.v=Math.max(0,(c.v||0)-10*dt);c.face+=W.clamp(Q.wrap(p.face-c.face),-2*dt,2*dt)}
 f.x=c.x;f.z=c.z;f.face=c.face;f.path=[];f.way=null;Q.show(c,f,dt)}

// ---- another ruler sets out. trip: {o: who, host: whom they visit, t: in which town, why: the matter they bring, st, party: ruler and guards, c: the leading horse, left: seconds of patience}
let trip=null;const ruler=o=>h.seats()&&h.seats().ruler(o),SPOTS=[[0,0],[1.9,-1.2],[-1.9,-1.2],[3.4,-2.2],[-3.4,-2.2]];
const door=t=>{const s=h.seats()&&h.seats().at(t);if(s&&s.up&&s.spot)return{x:s.spot.x,z:s.spot.z,face:s.ry};const c=h.towns.TOWN[t];return{...open(c.x,c.z),face:0}};
const can=o=>{const f=ruler(o);return!trip&&o!==2&&!!f&&Realm.owner(o)===o&&!(f.down>0)&&!f.enemy&&!f.errand&&!h.war().now&&!(h.war().n.told&&(h.war().n.told.t===o||h.war().n.told.by===o))&&pick(o,TWO).length===TWO};
function set(o,host,t,why,men=TWO){if(!can(o))return false;const f=ruler(o);begin({o,host,t,why,st:'gather',left:60},[f,...pick(o,Math.max(TWO,men))]);return true}
function begin(q,party){trip=q;q.party=party;const s=door(q.o);q.c=q.c||{x:s.x,z:s.z,face:s.face,v:0};q.trail=[];q.mounts=party.map(()=>({x:q.c.x,z:q.c.z,face:0,v:0,o:q.o}));
 for(const f of party){if(f.guest&&f.guest.of&&f.guest.of.send)f.guest.of.send(f);f.errand={envoy:1};f.path=[];f.way=null}}
// while they are inside a hall, rulers.js looks after them there
const indoors=f=>!!f.guest&&!!f.guest.call,hall=t=>!!h.seats()&&h.seats().up(t);
// whoever received them may leave the high seat again
function freed(q){const f=q.host===2?null:ruler(q.host);if(f&&f.guest&&f.guest.call)f.guest.call=0}
function rise(q){q.st='out';q.left=40;freed(q)}
function over(){if(!trip)return;const q=trip;trip=null;for(const c of q.mounts)Q.release(c);freed(q);for(const f of q.party)if(!f.gone&&indoors(f))h.seats().dismiss(f,true);for(const f of q.party){if(f.gone||f.slain)continue;f.errand=null;f.up=0;f.trip_=0;walkHome(f)}}
// where each of them is, behind the one in front, two by two
function place(q,i){if(!i)return q.c;const l=q.trail,k=Math.min(l.length-1,6*Math.ceil(i/2)),a=l[Math.max(0,k)]||q.c,b=l[Math.max(0,k-2)]||q.c,face=k>1?ang(a,b):q.c.face,s=i%2?1:-1,x=a.x+Math.cos(face)*s,z=a.z-Math.sin(face)*s;return{x:W.free(x,z)?x:a.x,z:W.free(x,z)?z:a.z,face}}
function onward(q,to,dt){const guards=q.party.slice(1);if(guards.some(f=>f.busy)||q.party.some(f=>f.down>0)){q.c.v=0;return false}const c=q.c,at=Q.travel(c,to,7.2,dt,2.2),e=q.trail[0];if(!e||dist(e,c)>.55){q.trail.unshift({x:c.x,z:c.z});if(q.trail.length>14)q.trail.pop()}return at}
function journey(dt){const q=trip;if(!q)return;const w=h.war().now,p=h.hero(),r=q.party[0];
 // their own town is attacked, or lost, or an old guard has gone: the visit is off
 if(r.gone||r.enemy||q.party.some(f=>f.slain)||Realm.owner(q.o)!==q.o||w&&(w.t===q.o)){const f=q.party,s=door(q.o),seen=dist(q.c,p)<90;over();if(!seen)for(const g of f)if(!g.enemy&&!g.gone&&!g.slain&&!g.rout_){g.rout=null;const o=open(s.x,s.z);g.x=o.x;g.z=o.z;walkHome(g)}return}
 if(q.st!=='back'&&q.st!=='out'&&(Realm.owner(q.t)!==q.host||w&&w.t===q.t)&&q.st!=='gather'){q.off=1;q.st==='stay'?rise(q):q.st='back'}
 if(q.st==='gather'){q.left-=dt;const s=door(q.o),near=dist(s,p)<90;let all=true;for(const f of q.party){if(f.guest||f.bed||f.busy){all=false;continue}if(dist(f,s)>3.4)near?all=false:(f.x=s.x,f.z=s.z)}if(q.left<-60)return over();if(all||q.left<0&&q.party.every(f=>!f.guest&&!f.bed&&!f.busy)){q.st='go';q.c.x=s.x;q.c.z=s.z;h.left(q)}return}
 if(q.st==='go'){if(onward(q,door(q.t),dt)){q.st='stay';q.left=q.host===2?DAY*.45:55+R()*40;q.spot=door(q.t);q.met=0;for(const f of q.party){f.m.mo=null}h.arrived(q)}return}
 // they stay until you tell them that all is settled, or until they have waited long enough
 if(q.st==='stay'){q.left-=dt;if(q.host!==2&&hall(q.t)){const f=ruler(q.host);if(f&&f.guest){if(f.guest.of===h.seats().host&&f.guest.t===q.t)f.guest.call=1}else if(f&&!f.errand)h.seats().receive(f,q.t,-1,dist(f,p)>90)}
  if(!p.talking&&(q.left<=0||q.done)){h.leaving(q);rise(q)}return}
 // out of the hall and onto the horses
 if(q.st==='out'){q.left-=dt;const seen=dist(q.spot||q.c,p)<90;if(seen&&q.left>0&&!q.party.every(f=>f.aboard))return;
  for(const f of q.party){if(indoors(f))h.seats().dismiss(f,true);f.aboard=0}const m=q.mounts[0];q.c.x=m.x;q.c.z=m.z;q.c.face=m.face;q.c.v=0;q.c.way=null;q.trail=[];q.st='back';return}
 if(q.st==='back'&&onward(q,door(q.o),dt))over()}
// one of a travelling party. True: looked after here
function member(f,dt,talk){const q=trip,i=q.party.indexOf(f),p=h.hero(),near=dist(f,p)<90;if(i<0){f.errand=null;return false}
 if(f.enemy)return false;if(i&&q.st!=='gather'&&!indoors(f)&&dist(q.c,p)<Q.FAR){if(f.busy||danger(f)){f.up=0;Q.show(q.mounts[i],null,dt);if(f.duty(f,dt,talk))return true}}
 if(q.st==='gather'){if(f.guest||f.bed)return false;const s=door(q.o);f.hidden=false;if(dist(f,s)>3.2){h.raids().travel(f,s,1.9+(i?1:0),dt,2.6)}else f.face=ang(f,s);f.m.root.visible=near;f.t+=dt;if(near)h.pose(f.m,f.x,f.z,f.face,dt,{t:f.t,act:talk?'chat':''});return true}
 const m=q.mounts[i];
 if(q.st==='stay'||q.st==='out'){f.up=0;f.trip_=1;const s=q.spot||(q.spot=door(q.t));
  // down from the saddle. The animal goes and stands to one side
  if(!m.tied){m.tied=open(s.x+Math.cos(s.face)*(5+i*1.7)+Math.sin(s.face)*2.5,s.z-Math.sin(s.face)*(5+i*1.7)+Math.cos(s.face)*2.5);const g=open(m.x+Math.cos(m.face)*1.1,m.z-Math.sin(m.face)*1.1,4);f.x=g.x;f.z=g.z;f.m.mo=null;f.path=[];f.aboard=0;if(!near){m.x=m.tied.x;m.z=m.tied.z}}
  if(!(q.st==='out'&&f.aboard)){const k=m.tied,d=dist(m,k);if(d>.1){const e=Math.min(d,2.4*dt);m.face=ang(m,k);m.x+=(k.x-m.x)/d*e;m.z+=(k.z-m.z)/d*e}else m.face+=Q.wrap(s.face-m.face)*Math.min(1,dt*3);Q.show(m,null,dt)}
  if(q.st==='out'){if(indoors(f)){if(f.guest.st!=='out')h.seats().dismiss(f);if(indoors(f))return false}
   f.hidden=false;if(f.aboard||talk){f.aboard?Q.show(m,f,dt):h.pose(f.m,f.x,f.z,f.face,dt,{act:'chat'});return true}
   if(dist(f,m)<1.8||!near){f.aboard=1;f.path=[];f.way=null;f.x=m.x;f.z=m.z;Q.show(m,f,dt);return true}h.raids().travel(f,m,i?2.4:2,dt,1.5);h.raids().show(f,dt);return true}
  // into the hall, where the visitor takes a chair and the guards stand by. Without a hall they wait in the open
  if(hall(q.t)&&(indoors(f)||h.seats().receive(f,q.t,i,!near||!!q.in)))return false;
  f.hidden=false;const[a,b]=SPOTS[i],face=i?s.face:host(q)||s.face,x=s.x+Math.cos(s.face)*a+Math.sin(s.face)*b,z=s.z-Math.sin(s.face)*a+Math.cos(s.face)*b,to=W.free(x,z)?{x,z}:open(x,z);f.m.root.visible=near;
  if(dist(f,to)>.6&&near&&!talk){h.raids().travel(f,to,1.7,dt,.4);h.raids().show(f,dt);return true}
  if(!near){f.x=to.x;f.z=to.z}f.face=talk?ang(f,p):face;f.t+=dt;if(near)h.pose(f.m,f.x,f.z,f.face,dt,{t:f.t,act:talk||!i&&q.host!==2?'chat':'stand',look:dist(f,p)<5?p:null});return true}
 f.hidden=false;f.trip_=1;
 const a=place(q,i);m.tied=0;if(talk){Q.show(m,f,dt);return true}m.v=q.c.v;const d=dist(m,a);if(i&&d<9){const s=Math.min(1,dt*(.8+q.c.v));m.x+=(a.x-m.x)*s;m.z+=(a.z-m.z)*s;if(q.c.v>.4)m.face=a.face}else{m.x=a.x;m.z=a.z;m.face=a.face}f.x=m.x;f.z=m.z;f.face=m.face;f.path=[];Q.show(m,f,dt);return true}
// towards whoever they came to see, if that person is standing about outside
function host(q){const f=q.host===2?h.hero():ruler(q.host);return f&&!f.hidden&&!f.guest&&!f.away&&dist(f,q.spot)<14?ang(q.spot,f):null}

return{mine,within,muster,drop,lend(){lent=Math.min(TWO,lent+1)},
 // life.js asks for everybody. Only escorts and travelling parties are looked after here
 visit(f,dt,talk){if(f.escort)return talk?false:escort(f,dt);if(f.errand&&f.errand.envoy)return trip?member(f,dt,talk):(f.errand=null,false);return false},
 update(dt){clock+=dt;if((tick-=dt)<0){tick=.7;muster()}journey(dt)},
 set,can,over,get trip(){return trip},guards:()=>mine.slice(),door,
 // hours slept away: whoever is on the road gets where they were going
 pass(t){let k=Math.min(t,1500);while(trip&&k>0){k-=1;journey(1)}},
 save:()=>trip&&trip.st!=='gather'?{o:trip.o,host:trip.host,t:trip.t,why:trip.why||null,st:trip.st==='out'?'back':trip.st,met:trip.met?1:0,x:Math.round(trip.c.x),z:Math.round(trip.c.z),left:Math.round(trip.left),n:trip.party.length-1,...(trip.fete?{fete:1}:{})}:null,
 load(d){for(const f of[...mine]){drop(f,false);f.lead=0}mine.length=0;for(const f of folk())if(f.escort||f.errand&&f.errand.envoy){f.escort=0;f.lead=0;f.errand=null;f.up=0}if(trip)for(const c of trip.mounts)Q.release(c);trip=null;left=null;lent=0;told=-1e9;
  if(d&&[0,1,3].includes(d.o)&&[0,1,2,3].includes(d.host)&&[0,1,2,3].includes(d.t)&&['go','stay','back'].includes(d.st)&&can(d.o)){const q={o:d.o,host:d.host,t:d.t,why:d.why&&typeof d.why==='object'?d.why:null,st:d.st,left:W.clamp(+d.left||30,1,DAY),met:d.met?1:0,in:1,c:{x:+d.x||0,z:+d.z||0,face:0,v:0}};if(d.fete)q.fete=1;begin(q,[ruler(d.o),...pick(d.o,W.clamp(d.n|0,TWO,4))]);q.st=d.st;if(d.st==='stay')q.spot=door(d.t);for(const f of q.party)if(f.bed){f.bed=null;f.hidden=false;W.scene.add(f.m.root)}}}}};
