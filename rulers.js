// Who rules each town, and what goes on in the house they rule it from. Greywater has a lord, Thornmere a king and Saffra a shah; in the town
// of your own it is you. By day a ruler sits on the throne in the hall. When it is dry they step out now and then, look round the town and talk to people. In the evening the fire is lit
// for everybody: townspeople walk to the hall, sit down at the long tables, and go home to bed. The ruler sleeps in the bed behind the screen.
// How the houses look is in strongholds.js, and their insides are in longhalls.js. Who holds a town is kept by realm.js, and flags by colours.js;
// without those two everybody holds their own town and there are no flags.
// Rulers(W, h) gives seats. h: life, nights, towns, home, econ, find, pose, hero, hour, rain, talking, lying, cover, log, panel, snd, sfx, raided
const Rulers=(()=>{
const RULE=[
 {id:'aldwin',name:'Lord Aldwin',title:'lord',s:1.05,look:{top:0x4a2c4c,sleeve:0xb0a088,leg:0x2f2c38,cloak:0x33415c,trim:0xd0a850,crown:0xd0a850,hair:0x6a4a34,beard:0x6a4a34,beardL:.1,nose:1.15,iris:0x6a7a8a,skin:0xc89a7c},jobs:[[1.8,23.4,-2.6,'stand']],idle:['A lord is mostly somebody who is asked about fences.','If you see something that needs doing, say so. That is most of the job.','They gave me the chair. The chair is not comfortable.']},
 {id:'torvald',name:'King Torvald',title:'king',town:1,s:1.1,look:{top:0x2f5048,sleeve:0x8a7a60,leg:0x3a3230,cloak:0x4a3a30,fur:1,trim:0xc0a060,crown:0xb8c0c4,hair:0xb08a50,long:1,beard:0xb08a50,beardL:.26,jaw:1.2,iris:0x5a8a9a,skin:0xc89a80},jobs:[[34.6,433.4,2.6,'stand']],idle:['A king who cannot row has no business on this lake.','Sit where you like. Not there.','Every one of them would tell me if I was wrong. Loudly.']},
 {id:'kaveh',name:'Shah Kaveh',title:'shah',town:3,s:1.04,look:{robe:1,top:0x8a2c34,trim:0xd8b060,sash:0xc09a50,turban:0xd8ccb0,jewel:0x3f9a8a,plume:0xe8e0d0,cloak:0x4a2430,gold:1,beard:0x1c1614,beardL:.12,hair:0x1c1614,nose:1.2,skin:0xa8744e},jobs:[[352.4,296.8,-2.6,'stand']],idle:['Shade, water, and somebody to argue with. A town needs little else.','You may sit. Everybody may sit. It is far too warm to stand.','I am told I am generous. I am told it by people who want something.']}];
for(const f of RULE){f.ruler=1;f.gilt=f.look.crown}
// a band of metal with points, worn low on the brow
Bodies.more.push((o,{sew,H})=>{if(!o.crown)return;const k=new Models.Kit(true),T=THREE,n=9;k.add(Models.bend(new T.CylinderGeometry(.116,.112,.036,54,2,true),v=>{v.z=v.z*1.13-.01}),o.crown,0,.088,0,-.06).add(Models.bend(new T.CylinderGeometry(.111,.107,.036,54,2,true),v=>{v.z=v.z*1.13-.01}).scale(-1,1,1),Models.shade(o.crown,.6),0,.088,0,-.06);
 for(let i=0;i<n;i++){const a=i/n*2*Math.PI,q=i%3?.02:.036;k.add(Models.cone(.017,q*2,6),o.crown,Math.sin(a)*.115,.105+q,Math.cos(a)*.13-.01,-.06).add(Models.ball(.0085,8,6),i%3?o.crown:0xa03a4a,Math.sin(a)*.116,.112+q*2,Math.cos(a)*.131-.016-q*.12)}sew(k,Sculpt.M.metal,1,H)});
FOLK.push(...RULE);
// the sheriff of your own town, who comes to work once the meeting house stands. What the work is comes later
const SHERIFF={id:'sheriff',name:'Osbert Fane',town:2,s:1.03,desk:{t:2,room:'sheriff',hours:[8,17.4]},look:{top:0x3c4048,sleeve:0x9a8a70,leg:0x2c2a2e,coat:0x4a4238,belt:1,trim:0xb8862c,hair:0x4a3a30,beard:0x4a3a30,beardL:.04,nose:1.1,skin:0xb98a6c},idle:['Quiet. I like quiet. I wrote it down.','If you lose something, come and tell me. If you find something, the same.','Keys, keys, keys. One of these must open something.'],jobs:[[78,262,0,'stand']]};
const any=(...l)=>()=>l[Math.random()*l.length|0];
Object.assign(BIO,{sheriff:'Sheriff in the player’s own town. New to the work, calm, careful with words, writes everything down. Has an office in the meeting house, to the left of the door. Has little to do yet, and says so.',aldwin:'Lord of Greywater. Fifties, patient, a little tired, takes small complaints seriously. Holds court on the throne by day and eats with whoever turns up in the evening.',torvald:'King in Thornmere. Forties, big, loud, good-humoured, still goes out on the lake himself. Expects to be told when he is wrong.',kaveh:'Shah of Saffra. Forties, courteous, amused, fond of shade, tea and long conversations. Misses very little.'});
Object.assign(CASTING,{sheriff:['bm_fable',.94],aldwin:['bm_george',.93],torvald:['bm_lewis',.92],kaveh:['bm_daniel',.96]});
Object.assign(VOICES,{sheriff:['rounded',.92,.6,3],aldwin:['rounded',.86,.7,2],torvald:['rounded',.8,.95,1],kaveh:['buttery',.9,.85,4]});

return(W,h)=>{
const{X,Z,B,SEATS,OFFICE,THRONE,BED,CHEST,free,room}=Longhalls(W),PI=Math.PI,R=Math.random,{sin,cos}=Math,dist=(a,b)=>Math.hypot(a.x-b.x,a.z-b.z);
const towns=h.towns,own=h.estate,KINDS=own.KINDS,HALL=own.forts.HALL,T=[0,1,3],WHO=['aldwin','torvald','','kaveh'],folk=id=>h.life().folk.find(f=>f.id===id),ruler=t=>WHO[t]?folk(WHO[t])||null:null;
const holder=t=>typeof Realm!=='undefined'?Realm.owner(t):t,yours=t=>t===2||holder(t)===2,rules=t=>t!==2&&holder(t)===t;
const near=(p,d)=>dist(p,h.hero())<d,wrap=a=>Math.atan2(sin(a),cos(a));

// ---- where each stronghold would like to stand: [x, z, which way the front faces]. Tried first; if none of them is free any more, the builders look
const PLOTS=[[[-50,42,1.99],[-58,-12,1.07],[-12,92,2.98]],[[47,453,-2.63],[67,428,-1.51],[75,433,-1.64],[70,419,-1.27]],[],[[332,242,.35],[368,344,-2.81],[333,233,.28],[360,231,-.16]]];
function place(t){const k=HALL[t];for(const[x,z,ry]of PLOTS[t])if(!towns.fits(k,x,z,ry,{gap:1}))return{x,z,ry};return towns.plot(t,k)}
// for the builders: a ruler's house comes after the stable and the barracks, and before any more homes
const given=[0,0,0,0];
function next(s){const t=s.t;if(given[t]||s.list.some(b=>b.kind===HALL[t]))return null;const p=place(t);if(!p){given[t]=1;return null}return{kind:HALL[t],...p}}

// ---- the building, and the places in and around it
const last=b=>towns.last(b),of=t=>towns.S[t].list.find(b=>b.kind===HALL[t]),up=t=>{const b=of(t);return!!b&&b.st>=last(b)};
const CENTRE=[[1.8,23.4],[34.6,433.4],[78,262],[352.4,296.8]];
const point=(b,p,d=3)=>{const q=towns.at(b,p[0],p[1]);if(W.free(q.x,q.z))return q;for(let r=.4;r<d;r+=.4)for(let i=0;i<10;i++){const a=b.ry+i*.63,x=q.x+sin(a)*r,z=q.z+cos(a)*r;if(W.free(x,z))return{x,z}}return q};
const state=[0,1,2,3].map(t=>({t,key:'',home:null,flags:[],way:null,spot:null,by:null}));
function at(t){const b=of(t),s=state[t],r=ruler(t);if(!b||!s.spot)return t===2?null:{t,name:'',up:false,stage:0,x:CENTRE[t][0],z:CENTRE[t][1],ry:0,r:4,spot:{x:CENTRE[t][0],z:CENTRE[t][1],r:3.5},gate:null,door:null,seat:null,ruler:r,office:null};if(t===2&&!up(2))return null;
 const g=towns.at(b,...KINDS[b.kind].door);return{t,name:NAME[t],up:up(t),stage:b.st,x:b.x,z:b.z,ry:b.ry,r:KINDS[b.kind].r,spot:{...s.spot,r:3.5},gate:{x:g.x,z:g.z},door:{...s.way,face:b.ry},seat:s.by,ruler:r,office:up(t)?DESKS:null}}
// the two desks in the hall, in room coordinates: where whoever works there sits, and the box beside the desk
const DESKS={};for(const k in OFFICE){const o=OFFICE[k];DESKS[k]={x:X+o.x,z:Z+o.z,face:o.f,box:{x:X+o.box[0],z:Z+o.box[1]}}}
const NAME=['the lord’s hall','the king’s hall','your meeting house','the castle'];

// looked at twice a second: a stage finished, a game loaded, a town changed hands. Whatever hangs on that is put right here
function check(t){const b=of(t),s=state[t],done=up(t),key=b?`${b.x},${b.z},${b.st},${holder(t)},${b.m&&b.m.uuid}`:'-'+holder(t);if(key===s.key)return;s.key=key;s.home&&(!done||s.b!==b)&&unhome(s);s.b=b;
 if(typeof Colours!=='undefined')for(const f of s.flags.splice(0)){f.parent&&f.parent.remove(f);Colours.drop&&Colours.drop(f)}else s.flags.length=0;
 if(b){const K=KINDS[b.kind],c=towns.at(b,K.chair[0],K.chair[1]);s.way=point(b,K.way);s.spot=point(b,K.spot);s.by={...point(b,[K.chair[0]-.2,K.chair[1]+1.1]),face:wrap(b.ry+K.chair[2])};s.by.y=W.ground(s.by.x,s.by.z);
  if(done&&!s.home)s.home=h.nights.homes.find(q=>q.court===t)||h.nights.add({town:t,town_:1,court:t,x:b.x,z:b.z,ry:b.ry,out:K.way[1],step:s.way,label:NAME[t],who:[]});
  if(done&&typeof Colours!=='undefined'){for(const[x,y,z,w]of K.flags){const f=Colours.hang({town:t,w,h:w*2.1});f.position.set(x,y,z);b.m.add(f);s.flags.push(f)}const[x,z,y]=K.pole,p=towns.at(b,x,z);s.flags.push(Colours.pole(p.x,p.z,{town:t,h:y?2.6:5.4,w:1.5,y:y?b.y+y:undefined}))}}
 else s.way=s.spot=s.by=null;
 if(t===2)sheriff(s,done&&yours(2));post(t)}
function sheriff(s,on){let f=folk('sheriff');if(!on){if(f){if(f.guest)outdoors(f);const q=home(f);if(q)q.who.splice(q.who.indexOf(f.id),1);h.life().leave(f)}return}if(!f)f=h.life().join({...SHERIFF,desk:{...SHERIFF.desk}});const a=s.spot,b=point(s.b,[KINDS[s.b.kind].way[0]-2.6,KINDS[s.b.kind].way[1]+1.6]);f.jobs=[[a.x,a.z,s.b.ry,'stand'],[b.x,b.z,s.b.ry,'chat']];f.ji=0;if(!f.guest&&!f.bed){f.x=a.x;f.z=a.z;f.path=[]}if(s.home&&home(f)!==s.home)h.nights.move(f.id,s.home)}
function unhome(s){const q=s.home;s.home=null;for(const id of[...q.who]){const f=folk(id);if(f&&f.bed)f.bed=null;h.nights.move(id,towns.innOf(s.t))}h.nights.remove(q)}
// a ruler's day, and where they sleep. One who has lost the town keeps their name and a bed at the inn, and stands about like anybody else
function post(t){const f=ruler(t);if(!f)return;const s=state[t],o=CENTRE[t],in_=rules(t),spot=(x,z,face,...a)=>{for(let r=0;r<3;r+=.4)for(let i=0;i<(r?8:1);i++){const X=x+sin(i*.8)*r,Q=z+cos(i*.8)*r;if(W.free(X,Q))return[X,Q,face,...a]}return[x,z,face,...a]},l=[];
 if(s.b&&up(t)&&in_){const c=s.by;l.push([c.x,c.z,c.face,'stand']);l.push([s.spot.x,s.spot.z,s.b.ry,'stand'])}
 l.push(spot(o[0],o[1],-2.6,in_?'chat':'stand'),spot(o[0]-3.4,o[1]-2.6,1.2,in_?'stand':'chat'));f.jobs=l;f.ji=0;f.sat_=0;f.wait=4;if(!f.guest&&!f.bed&&!f.enemy&&!f.errand){f.path=[];if(!near(f,60)&&!near({x:l[0][0],z:l[0][1]},60)){f.x=l[0][0];f.z=l[0][1]}else f.path=h.find(l[0][0],l[0][1],.05,f.x,f.z)}
 crown(f,in_);const q=in_&&s.home||towns.innOf(t);if(h.nights.homeOf(f.id)!==q)h.nights.move(f.id,q)}
const crown=(f,on)=>{const c=RULE.find(r=>r.id===f.id).gilt;if(!c||!!f.look.crown===on||typeof Colours==='undefined'||!Colours.refit)return;if(on)f.look.crown=c;else delete f.look.crown;Colours.refit(f)};
// when a ruler belongs on the throne: whenever it is wet, all evening, and most of the day. Between times they are out in the town for a while
const COURT=[150,90],STROLL=[45,30],wet=t=>!!h.wet&&h.wet(t),bout=([a,b])=>a+R()*b;
function reigns(f,t){if(!up(t)||!rules(t)||h.raided(t)||f.enemy||f.errand||f.busy||h.nights.due(f))return false;const q=h.hour();return wet(t)||q>=HOURS[0]&&q<HOURS[1]||!(f.stroll>0)}
// already home because of the rain, as after loading a game: then on the throne, not behind the screen
function dry(f,t){if(f.bed&&f.bed.wet&&f.bed.st==='in'&&!f.guest&&home(f)===state[t].home){f.bed=null;invite(f,t,THRONE,true)}}
function court(){for(const t of T){const f=ruler(t);if(!f)continue;const mine=f.guest&&f.guest.of===me&&!f.guest.call;if(f.stroll>0)f.stroll-=.5;
 if(mine&&f.guest.st==='in'&&!wet(t)&&h.hour()<HOURS[0]-.4&&on!==t&&(f.reign=(f.reign??bout(COURT))-.5)<0&&f!==h.talking()){f.stroll=bout(STROLL);f.reign=bout(COURT)}
 if(reigns(f,t)){dry(f,t);if(ready(f)&&!(on===t&&self===THRONE))invite(f,t,THRONE)}else if(mine&&f.guest.st!=='out'&&f!==h.talking())leave1(f)}}
// ---- the evening. Somebody on their way there, inside, or on the way out carries f.guest, as they do at the tavern
const me={send(f){leave1(f)}},guests=t=>h.life().folk.filter(f=>f.guest&&f.guest.of===me&&(t===undefined||f.guest.t===t)),HOURS=[17.6,21.4],PLACES=8;
let on=null,self=null,tick=0,hall=null;const home=f=>h.nights.homeOf(f.id);
const open=t=>{const q=h.hour();return up(t)&&q>=HOURS[0]&&q<HOURS[1]&&!h.raided(t)&&!(typeof Realm!=='undefined'&&Realm.war&&Realm.war.t===t)};
// somebody with work in one of the offices: f.desk={t, room:'treasurer'|'sheriff', hours:[from, to]}
const works=f=>{const d=f.desk;if(!d||!up(d.t)||h.raided(d.t)||f.enemy||f.errand)return false;const[a,b]=d.hours||[8,17],q=h.hour();return q>=a&&q<b};
const ready=f=>!f.guest&&!f.bed&&!f.busy&&!f.away&&!f.ride&&!f.place&&!f.toil&&!f.crew&&!f.trip&&!f.gone&&!(f.down>0)&&!(f.flee>0)&&f!==h.talking();
function clerks(now){for(const f of h.life().folk){if(!f.desk||!OFFICE[f.desk.room])continue;if(works(f)){if(ready(f)&&!h.life().folk.some(o=>o!==f&&o.guest&&o.guest.of===me&&o.guest.t===f.desk.t&&o.guest.seat===OFFICE[f.desk.room]))invite(f,f.desk.t,OFFICE[f.desk.room],now)}else if(f.guest&&f.guest.of===me&&f.guest.seat.office&&f.guest.st!=='out'&&f!==h.talking())leave1(f)}}
const can=(f,t)=>!works(f)&&!f.child&&!f.watch&&!f.ruler&&!f.serve&&!f.keep&&!f.passing&&!f.pack&&(f.town||0)===t&&!f.away&&!f.ride&&!f.place&&!f.magic&&!f.busy&&!f.errand&&!f.enemy&&!f.trip&&!f.toil&&!f.crew&&!f.bed&&!f.guest&&!f.hidden&&!f.gone&&!(f.down>0)&&!(f.fall>0)&&!(f.flee>0)&&!h.nights.due(f)&&!h.busy(f)&&f!==h.talking();
const spare=t=>{const u=guests(t).map(f=>f.guest.seat);return SEATS.filter(s=>!u.includes(s)&&!(on===t&&self===s))};
function invite(f,t,seat,now){f.guest={of:me,t,st:'to',seat,n:0};f.sat_=0;f.sat=false;if(!seat.stand){W.held(f.m.hand);f.m.off&&f.off&&W.held(f.m.off)}if(now)indoors(f);else{const w=state[t].way;f.path=h.find(w.x,w.z,.3,f.x,f.z)}}
const behind=s=>s.throne?{x:X-.95,z:Z+s.z+.5}:{x:X+s.x-sin(s.f)*.5,z:Z+s.z-cos(s.f)*.5};
function indoors(f){const g=f.guest,s=g.seat;g.st='in';f.path=[];if(on===g.t){hall.scene.add(f.m.root);f.x=X+(R()-.5)*.6;f.z=Z+B-1;f.face=PI;f.sat=false;creak()}else{f.x=X+s.x;f.z=Z+s.z;f.sat=true}}
function outdoors(f){const w=state[f.guest.t].way||f;f.guest=null;f.sat=false;f.hidden=false;f.at=undefined;W.scene.add(f.m.root);f.x=w.x;f.z=w.z;const j=f.jobs&&(f.jobs[f.ji]||f.jobs[0]);if(f.errand)f.path=[];else if(j&&!f.enemy){f.path=h.find(j[0],j[1],.05,f.x,f.z);f.wait=6;W.held(f.m.hand,j[5]||f.held||undefined)}}
function leave1(f){const g=f.guest;if(!g||g.of!==me)return;if(g.st==='to'||on!==g.t){g.st==='to'?(f.guest=null,f.path=[]):outdoors(f);return}g.st='out';if(f.sat){f.sat=false;const b=behind(g.seat);f.x=b.x;f.z=b.z}if(!g.seat.stand)W.held(f.m.hand);f.path=h.find(X,Z+B-.8,.25,f.x,f.z)}
const creak=()=>{h.snd(120,.3,'sine',.04,62);h.snd(230,.09,'sawtooth',.01,190)};
// taking up arms: out of the hall or out of bed, and onto the doorstep
function arms(f){const w=state[f.town||0].way;if(f.guest&&f.guest.of===me){if(f.guest.st==='to')f.guest=null;else{outdoors(f);f.path=[]}}if(f.bed){if(f.bed.st==='in'&&w){f.x=w.x;f.z=w.z}W.scene.add(f.m.root);f.bed=null;f.hidden=false}f.sat_=0}
function visit(f,dt,talk){const t=f.town||0;
 if(f.enemy){arms(f);return false}
 const g=f.guest;if(!g||g.of!==me)return false;const p=h.hero();f.t+=dt;
 if(g.st==='to'){const w=state[g.t].way;if(!w||!up(g.t)){f.guest=null;return false}const far=dist(f,p);f.m.root.visible=far<80;const mv=!talk&&h.life().walk(f,dt,1.6);if(!f.path.length&&!talk){if(Math.hypot(f.x-w.x,f.z-w.z)<1.3||g.n++>3||far>80){if(far<12)creak();indoors(f);return true}f.path=h.find(w.x,w.z,.3,f.x,f.z)}if(far<80)h.pose(f.m,f.x,f.z,f.face,dt,{t:f.t,act:talk?'chat':'',look:far<4.5?p:null});return true}
 f.hidden=on!==g.t;if(f.hidden){f.path=[];f.m.root.visible=false;if(g.st==='out'){outdoors(f);return true}f.sat=true;f.x=X+g.seat.x;f.z=Z+g.seat.z;return true}
 if(f.m.root.parent!==hall.scene)hall.scene.add(f.m.root);f.m.root.visible=true;const s=g.seat;
 if(!f.sat&&!talk){if(f.path.length)h.life().walk(f,dt,1.3);else if(g.st==='out'){outdoors(f);return true}else if(Math.hypot(f.x-X-s.x,f.z-Z-s.z)>.2){const b=behind(s);f.path=[...h.find(b.x,b.z,.2,f.x,f.z),{x:X+s.x,z:Z+s.z}];if(g.n++>6){f.sat=true}}else f.sat=true}
 if(!f.sat){h.pose(f.m,f.x,f.z,f.face,dt,{t:f.t,act:talk?'chat':'',near:true});return true}
 sitting(f,s,dt,talk);return true}
function sitting(f,s,dt,talk){const p=h.hero();f.x=X+s.x;f.z=Z+s.z;f.face=s.f;f.sd??=R()*6;if(s.stand)return h.pose(f.m,f.x,f.z,f.face,dt,{act:talk?'chat':'stand',t:f.t,near:true,look:talk||near(f,4)?p:null});const eat=s.throne||s.office?false:(f.t*.045+f.sd)%1<.72,act=talk||!eat?'gab':'tipple',tool=act==='tipple'?'mug':'';if((f.m.tool?f.m.tool.userData.name:'')!==tool)W.held(f.m.hand,tool||undefined);h.pose(f.m,f.x,f.z,f.face,dt,{act,t:f.t,tt:f.t,sd:f.sd,up:s.throne?.02:0,go:-1,near:true,turn:9,look:talk||(s.throne||s.office)&&near(f,5)?p:null})}
// a ruler on a visit, and the two guards behind them. i: 0 the visitor, 1 and 2 the guards, -1 whoever rules here and receives them
const POSTS=[{x:3.3,z:-3.7,f:-PI/2,stand:1},{x:2.2,z:-3.9,f:-PI/2,stand:1}];
function receive(f,t,i,now){if(!up(t)||!state[t].way||f.guest||f.bed)return false;if(i<0&&(!ready(f)||!rules(t)||on===t&&self===THRONE))return false;
 const l=spare(t),s=i<0?THRONE:i?POSTS[i-1]:l.sort((a,b)=>Math.hypot(a.x-3.36,a.z+1.95)-Math.hypot(b.x-3.36,b.z+1.95))[0]||{x:0,z:-3.4,f:PI,stand:1};invite(f,t,s,now);f.guest.call=1;return true}
// out by the door, or all at once when there is no time for that
const dismiss=(f,now)=>{if(!f.guest||f.guest.of!==me)return;if(!now)return leave1(f);if(f.guest.st==='to'){f.guest=null;f.path=[]}else outdoors(f)};
// one of them comes or goes at a time
function tend(){clerks();for(let t=0;t<4;t++){const l=guests(t),o=open(t);if(o){
   if(l.filter(f=>!f.ruler&&!f.guest.seat.office).length<PLACES&&R()<.6){const c=h.life().folk.filter(f=>can(f,t)).sort(()=>R()-.5)[0],s=spare(t);if(c&&s.length)invite(c,t,s[R()*s.length|0])}}
  const late=l.find(f=>!f.guest.call&&!f.guest.seat.office&&!f.ruler&&f!==h.talking()&&f.guest.st!=='out'&&(!o||h.nights.due(f)||h.busy(f)||f.errand));if(late)leave1(late)}}
function empty(){for(const f of guests()){f.guest.st==='to'?f.guest=null:outdoors(f)}}
// everybody in their places at once: after loading and after a sleep
function settle(){empty();for(let t=0;t<4;t++){state[t].key='';check(t)}clerks(true);for(let t=0;t<4;t++){const r=ruler(t);if(r){r.stroll=0;if(reigns(r,t))dry(r,t);if(reigns(r,t)&&ready(r))invite(r,t,THRONE,true)}if(!open(t))continue;const l=h.life().folk.filter(f=>can(f,t)).sort(()=>R()-.5).slice(0,t===2?PLACES:6);for(const f of l){const s=spare(t);if(s.length)invite(f,t,s[R()*s.length|0],true)}}}

// ---- you, inside
const E=(kind,name,x,z,y,o={})=>({kind,name,x:X+x,z:Z+z,h:y,r:.9,...o});
const out=E('courtout','the street',0,B-.2,1.5),hearth=E('hearth','the fire',0,-.3,.6,{reach:2.4}),chest=E('courtchest','the chest',CHEST.x,CHEST.z+.25,.7),table=E('council','the long table',-2.54,2.1,.9,{reach:1.4}),bed=E('courtbed','the bed',BED.x+.45,BED.z,.8,{lie:{x:X+BED.x,z:Z+BED.z,ry:0,y:.58,half:.5,get cover(){return hall&&hall.quilt}}});
const SIT=[...SEATS,THRONE].map(s=>E(s.throne?'throne':'courtseat',s.throne?'the high seat':'at the table',s.x,s.z,.75,{reach:1.15,s:1,seat:s}));
const sleeper=()=>{const t=on,f=t===null?null:ruler(t);return f&&h.nights.asleep(f)&&home(f)===state[t].home?f:null};
const rows=()=>typeof Realm!=='undefined'&&Realm.rows?Realm.rows()||[]:[];
function list(){const taken=guests(on).filter(f=>f.sat).map(f=>f.guest.seat);return[out,hearth,chest,...(sleeper()?[]:[bed]),...(yours(on)&&rows().length?[table]:[]),...SIT.filter(e=>e.seat!==self&&!taken.includes(e.seat)),...things.flatMap(f=>f(on)||[]).map(e=>({h:.8,r:.9,...e,mine:1}))]}
// what other parts of the game keep in the hall: each is called with the town, and gives things to use, as {kind, name, verb, x, z, h, r, go()}
const things=[];
function enter(hero,t){on=t;self=null;hall=room(t);chest.name=yours(t)?'your chest':'the chest';bed.name=yours(t)?'your bed':'the bed';Object.assign(W.room,{on:true,scene:hall.scene,free,X,Z});hall.scene.add(hero.root);
 for(const f of guests(t))if(f.guest.st==='in'){hall.scene.add(f.m.root);f.sat=true;f.path=[]}hall.scene.updateMatrixWorld(true);return{x:X,z:Z+B-1.4,face:PI}}
function leave(hero){if(on===null)return null;const t=on,s=state[t];on=null;self=null;if(hall)hall.open=0;W.room.on=false;W.scene.add(hero.root);for(const f of guests(t)){if(f.guest.st==='out')outdoors(f);else if(f.guest.st==='in')f.m.root.visible=false}const r=ruler(t);if(r&&r.bed&&r.bed.st==='in'){W.scene.add(r.m.root);r.m.root.visible=false}hall=null;return{x:s.way.x,z:s.way.z,face:s.b.ry}}
function rise(){if(!self)return null;const s=self;self=null;return behind(s)}
const VERB={courtout:'Go out to',courtseat:'Sit',throne:'Sit in',courtbed:'Sleep in',courtchest:'Open',council:'Plan at'},verb=e=>e.mine?e.verb||'Use':VERB[e.kind];
function use(e){if(e.mine){e.go();return true}const r=ruler(on);switch(e.kind){case'courtout':h.go(null);return true;
 case'throne':if(!yours(on)){h.log(`That seat belongs to ${r.name}.`);return true}case'courtseat':self=e.seat;h.sit({x:X+e.seat.x,z:Z+e.seat.z,face:e.seat.f});return true;
 case'courtbed':if(!yours(on))h.log(`That is where ${r.name} sleeps.`);else h.panel('Your bed','A broad bed behind the screen, and the fire still warm down the hall.',[...h.home.rests(1,'You wake in your own hall. Somebody has already seen to the fire.'),...(on===2&&h.homeRow?h.homeRow('moot',()=>use(bed)):[])]);return true;
 case'courtchest':if(!yours(on)){h.log(`That chest belongs to ${r.name}.`);return true}h.sfx.door();hall.open=1;h.home.stores(10+on);return true;
 case'council':h.panel('The long table','What is to be done, and who is to do it.',[...rows(),{icon:'key',name:'Nothing now',info:'',cost:'',label:'Close',go:()=>h.close()}]);return true}}
let gone=0;function update(dt,light){for(const t of T){const f=ruler(t);if(f&&f.enemy&&(f.guest||f.bed||f.sat_))arms(f)}if((tick-=dt)<0){tick=.5;for(let t=0;t<4;t++)check(t);court();if((gone-=.5)<0){gone=3+R()*3;tend()}}
 if(on===null)return;hall.update(dt,light);const f=sleeper(),r=f||ruler(on),wet=!f&&r&&home(r)===state[on].home&&h.nights.within(r)?r:null;
 if(f){if(f.m.root.parent!==hall.scene){hall.scene.add(f.m.root);W.held(f.m.hand);f.m.off&&W.held(f.m.off)}f.m.root.visible=true;h.pose(f.m,X+BED.x,Z+BED.z,0,dt,{act:'abed',abed:h.lying(.58),t:h.hour()*50,near:true,turn:60,y:0})}
 // in out of the rain: they sit in the high seat until it stops
 else if(wet&&self!==THRONE){if(wet.m.root.parent!==hall.scene)hall.scene.add(wet.m.root);wet.hidden=false;wet.m.root.visible=true;wet.t+=dt;sitting(wet,THRONE,dt,h.talking()===wet)}
 h.cover(hall.quilt,f?1:0,.5,.58)}

// ---- what they say
const talk=t=>()=>{const r=RULE.find(q=>(q.town||0)===t),b=of(t);if(!rules(t))return any('You have the high seat now. See that you look after them.','I still live here. I still have opinions. Nobody has to listen to them any more.')();if(on===t)return any('Sit, eat, and tell me something I do not know.','There is a chair for everybody. That is what the tables are for.')();if(b&&!up(t))return`They are building me a house, over there. ${towns.progress(t)}`;return any(...r.idle)()};
WHO.forEach((id,t)=>{if(!id)return;HELLO[id]=talk(t);HELLO.sheriff=any('Quiet so far. I am writing that down as well.','The office is on the left as you come in. Mind the rail.','A desk, a set of keys and a hat. It is a start.');ASK.sheriff=[['What does a sheriff do here?',()=>'So far? I sharpen the quill and I count the staves. When there is trouble, people will know which door to knock on.'],['Where do you live?',()=>'I have a cot at the meeting house. Somebody should be there at night.']];const n=['Greywater','Thornmere','','Saffra'][t];ASK[id]=[['What does a '+RULE.find(q=>q.id===id).title+' do all day?',()=>rules(t)?'I listen. People come to the seat with whatever is wrong, and we talk until it is less wrong. In the evening we eat.':'Ask whoever sits up there. I sleep late now. I recommend it.'],['Where do you live?',()=>!rules(t)?'At the inn, like any other traveller. The bed is better, if I am honest.':up(t)?`In ${NAME[t]}. The door is open. Come in the evening, when the tables are full.`:'At the inn, until the builders are done with me.'],['Who looks after '+n+'?',()=>rules(t)?'Everybody does. I only get the chair.':'You will have to ask under the new flag.']]});
{for(const t of T){const f=ruler(t);if(f){check(t)}}}
if(typeof Realm!=='undefined'&&Realm.on)Realm.on(()=>{for(const s of state)s.key=''});
return{host:me,receive,dismiss,ROOM:{x:X,z:Z},things,at,ruler,next,visit,update,settle,empty,go:h.go,enter,leave,rise,use,verb,PLOTS,HALL,NAME,up,open,guests,
 // to be called when a game is loaded, once the towns are standing
 load(){given.fill(0);for(const s of state){s.home=null;s.key='';s.b=null}for(let t=0;t<4;t++){if(t!==2&&!of(t))towns.S[t].full=0;check(t)}},
 refresh(t){for(const s of state)if(t===undefined||s.t===t){s.key='';check(s.t)}},
 look:(c,all)=>{if(on!==null)hall.look(c,all)},get on(){return on!==null},get town(){return on},get list(){return on===null?[]:list()},get bed(){return bed},set open_(v){if(hall)hall.open=v},door:()=>state[on].way}}})();
