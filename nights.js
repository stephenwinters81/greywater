// Where everybody lives, and when they go to bed. As it gets late people leave what they are doing and walk home; in the morning they
// come out again. The guards of the watch stay up. Any home can be walked into: they all share one room, made the first time you go in,
// with the people of that house in their beds if they are asleep.
// The same walk home serves when it rains (shelter.js says who and when): then they are up and about in the room, and f.bed.wet is set.
// Nights(W, h). h: shelter, life, npcs, cart, find, pose, hero, hour, snd, lying, cover, talking, inn (the inn's doorstep), room (an Indoors of its own)
const Nights=(W,h)=>{
const T=THREE,{Kit,bend,box,cyl,ball,shade,cloth,C}=Models,PI=Math.PI,sin=Math.sin,cos=Math.cos;
// ---- the houses. x, z: the middle of the house; ry: the way its door faces; out: how far the doorstep is from the middle; off: how far along the front
const homes=[],byId=new Map();
function step(o){for(let d=o.out;d<o.out+3;d+=.2)for(const a of[0,.25,-.25,.5,-.5]){const x=o.x+cos(o.ry)*o.off+sin(o.ry+a)*d,z=o.z-sin(o.ry)*o.off+cos(o.ry+a)*d;if(W.free(x,z))return{x,z}}return{x:o.x+sin(o.ry)*o.out,z:o.z+cos(o.ry)*o.out}}
function add(o){const q={off:0,town:0,who:[],...o};q.step=o.step||step(q);q.door={kind:'homein',name:'the house',x:q.step.x-sin(q.ry)*.55,z:q.step.z-cos(q.ry)*.55,h:1.3,r:.7,reach:1.7,home:q};homes.push(q);for(const id of q.who)byId.set(id,q);label(q);return q}
const name=id=>{const e=person(id);return e?e.name.split(/[ ,]/).find(w=>w!=='Old'):''},person=id=>h.life().folk.find(f=>f.id===id)||h.npcs().find(n=>n.id===id);
function label(q){const l=q.who.map(name).filter(Boolean);q.door.name=q.label||(l.length?`${l.length>1?l.slice(0,-1).join(', ')+' and '+l[l.length-1]:l[0]}'${/s$/.test(l[l.length-1])?'':'s'} house`:'the empty house')}
// somebody moves house
function move(id,q){const was=byId.get(id);if(was){was.who=was.who.filter(k=>k!==id);label(was)}q.who.push(id);byId.set(id,q);label(q)}
const pod=(x,z,ry,r,who)=>({x,z,ry,out:r+.75,who});
const long=(x,z,ry,w,off,who)=>({x,z,ry,out:w+.6,off,town:1,who});
const INN={label:'the inn',inn:1,x:-9.5,z:12.5,ry:.55,out:3,step:h.inn};
[{...INN,who:['ysolde','harl','nan','gil','sorrel','perrin','dilly','maren','rolf']},pod(-13,24.5,1.35,2.1,['edda','nell','aldous']),pod(13,26.5,-1.2,2.3,['brannoc','osric']),pod(-4.4,33.2,2.8,1.8,['wenna','pip','petra']),pod(6,34.6,-2.7,1.7,['bettany','rafe','linnet']),pod(22.5,14.6,-.4,2,['oswin','tobin','jory']),pod(-24.6,8.6,.5,2.2,['corin','marrick','wil']),pod(-43.5,8,.9,2.2,['hesk']),
 {...long(43,415.5,-.62,2.9,-.8,['greta','ingrid']),label:'the Upturned Keel'},long(22,411.5,.42,1.75,.4,['una','tilda','wren']),long(53,425,-1.45,1.75,.4,['garrick']),long(51,438.5,-2.25,1.75,.4,['bram','teo','sunniva']),long(38,447,2.95,1.75,.4,['rowan','odette']),long(23.5,446,2.35,1.75,.4,['colm']),long(61,412,-1.0,1.75,.4,['hamish']),
 // Saffra: blocks with a doorstep in the middle of the front
 ...[[363,267.5,-.55,3.9,['zahra','tariq','khalil','nasir'],'the tea house'],[340.6,266,.95,3.2,['samira','dunya']],[330,271.5,.85,3.1,['nura']],[325,281.5,1.25,3.1,['musa','salah']],[322.5,301.6,2.0,3.2,['idris','sami']],[328,312.5,2.35,3.1,['bashir','layla']],[338.4,319.5,1.9,3.1,['yusuf','hakim']],[356.2,323.6,-1.75,3.1,['omar','farid','karima']]].map(([x,z,ry,out,who,label])=>({x,z,ry,out,town:3,who:who.filter(id=>id!=='khalil'&&id!=='nasir'),...(label?{label}:{})}))].forEach(add);

// ---- the hours each of them keeps. Past midnight counts on from 24. Nobody but the watch and whoever keeps a bar is up much after it:
// the last drinkers go at twelve, and whoever serves them goes up once the tables are cleared
const SERVE=[24.3,6.5];
const LATE={harl:[24,8.2],nan:[24.1,8],salah:[21.5,5.6],gil:[23.6,7.6],perrin:[23.2,6.4],sorrel:[22.6,6],petra:[20.6,4.6],linnet:[20.6,4.6],rowan:[23,5.6],greta:[24,5.4],zahra:[24,5.6],bashir:[22.6,7.4]};
const hash=s=>{let k=7;for(const c of s)k=(k*31+c.charCodeAt(0))%997;return k/997};
function hours(f){if(f.hrs)return f.hrs;const k=hash(f.id);return f.hrs=LATE[f.id]||(f.serve===1&&SERVE)||(f.child?[19.2+k*.7,6.9+k*.8]:[21+k*1.5,5.3+(k*7%1)*1.3])}
const due=f=>{const[a,b]=hours(f),q=h.hour(),e=q<12?q+24:q;return e>=a&&e<b+24};
// in bed, or in out of the wet
const wet=f=>!f.serve&&h.shelter.wants(f,home(f)),stay=f=>due(f)||wet(f),within=f=>!!(f&&f.bed&&f.bed.st==='in'),abed=f=>within(f)&&!f.bed.wet;
function mood(f){const w=!due(f)&&wet(f);if(w!==!!f.bed.wet&&(w||due(f))){f.bed.wet=w;f.bed.set=0}}
// who is left out of it: the watch, wizards, whoever keeps the inn's bar, and anybody busy with something that will not wait
const BAR={maren:1,dilly:1},bound=f=>f.watch||f.keep||f.magic||BAR[f.id]&&f.serve!==1||f.place||f.busy||f.gone,home=f=>byId.get(f.id);
let inside=null,t=0;const room=h.room,X=room.X,Z=room.Z;

function indoors(f){f.bed.st='in';f.bed.set=0;f.bed.late=inside===home(f);f.path=[];const q=home(f).step;f.x=q.x;f.z=q.z;f.hidden=true;f.m.root.visible=false}
function out(f){const q=home(f);f.bed=null;f.hidden=false;f.x=q.step.x;f.z=q.step.z;f.face=q.ry;W.scene.add(f.m.root);f.at=undefined}
const near=(f,d)=>{const p=h.hero();return Math.hypot(f.x-p.x,f.z-p.z)<d};
const creak=()=>{h.snd(120,.3,'sine',.035,62);h.snd(230,.09,'sawtooth',.009,190)};
// on the way home, and then in bed. True once they have to be left alone
function homeward(f,dt,talk){const b=f.bed,q=home(f).step;if(b.st==='to'){const mv=!talk&&h.life().walk(f,dt,f.child?b.wet?2.7:2.2:b.wet?1.9:1.45);b.t+=dt;if(!f.path.length&&!talk){if(Math.hypot(f.x-q.x,f.z-q.z)<1.4||b.n++>3||!near(f,80)){if(near(f,14))creak();indoors(f);return}f.path=h.find(q.x,q.z,.3,f.x,f.z)}
  const see=near(f,80);f.m.root.visible=see;f.t+=dt;if(see)h.pose(f.m,f.x,f.z,f.face,dt,{t:f.t,act:talk?'chat':'',look:near(f,4.5)?h.hero():null});return}
 // indoors. You see them only if you are in there with them
 if(b.wet)return upright(f,dt,talk);
 const i=inside===home(f)?inside.who.filter(id=>abed(person(id))).indexOf(f.id):-1;f.hidden=i<0||i>=BEDS.length;if(f.hidden){f.m.root.visible=false;f.x=q.x;f.z=q.z;return}
 const c=BEDS[i];if(f.m.root.parent!==room.scene){room.scene.add(f.m.root);W.held(f.m.hand);W.held(f.m.off)}f.m.root.visible=true;f.t+=dt;const s=c.s||1;f.x=X+c.x;f.z=Z+c.z;f.face=c.ry;h.pose(f.m,f.x,f.z,c.ry,dt,{act:'abed',abed:h.lying(c.y),t:f.t+i*2,near:true,turn:60,y:0})}
// waiting for the rain to stop: grown people take the stools, then stand by the fire or on the rug. Children stand close to the hearth
const STOOLS=[2.6,-1].map(a=>({x:2.35+sin(a)*.98,z:-.9+cos(a)*.98,f:a+PI,seat:1})),UP=[...STOOLS,{x:.75,z:-1.95,f:PI+.25,act:'stand'},{x:-.7,z:.75,f:2.6,act:'stand'}],LOW=[{x:-.55,z:-1.35,f:PI-.3,act:'stand'},{x:.15,z:-1.15,f:PI,act:'stand'},{x:-1.05,z:-.65,f:2.5,act:'stand'}];
function upright(f,dt,talk){const b=f.bed,q=home(f),mine=q.who.filter(id=>{const e=person(id);return e&&!!e.child===!!f.child}),s=inside===q?(f.child?LOW:UP)[mine.indexOf(f.id)]:null;f.hidden=!s;if(!s){f.m.root.visible=false;f.path=[];f.x=q.step.x;f.z=q.step.z;return}
 const x=X+s.x,z=Z+s.z;if(!b.set||f.m.root.parent!==room.scene){b.set=1;room.scene.add(f.m.root);W.held(f.m.hand);W.held(f.m.off);f.path=[];b.at=0;if(b.late){f.x=X;f.z=Z+3.1;f.face=PI}else{f.x=x;f.z=z;b.at=1}b.late=0}
 f.m.root.visible=true;f.t+=dt;const go=b.off?{x:X,z:Z+3.1}:{x,z};
 if(!talk&&(b.off||!b.at)){b.at=0;if(!f.path.length)f.path=[...h.find(go.x,go.z,.3,f.x,f.z),go];h.life().walk(f,dt,1.3);b.n=(b.n||0)+dt;if(Math.hypot(f.x-go.x,f.z-go.z)<.15||b.n>9){b.n=0;f.path=[];if(b.off)b.gone=1;else{b.at=1;f.x=x;f.z=z}}else return h.pose(f.m,f.x,f.z,f.face,dt,{t:f.t,near:true})}
 if(b.at)f.face=s.f;const p=h.hero();h.pose(f.m,f.x,f.z,f.face,dt,{act:b.at&&s.seat?talk||mine.slice(0,2).every(id=>{const e=person(id);return within(e)&&e.bed.wet&&e.bed.at})&&mine.length>1?'gab':'sit':talk?'chat':b.at?s.act:'stand',t:f.t,tt:f.t,sd:f.sd??=Math.random()*6,up:0,go:-1,near:true,turn:9,look:talk||near(f,2.5)?p:null})}
// may they go out again? If you are in the room with them they walk to the door first
function parted(f){const b=f.bed;if(inside!==home(f)||f.hidden)return true;if(!b.wet)return!near(f,1.1);b.off=1;return!!b.gone}
// back to work from wherever they are
function resume(f){const j=f.jobs&&f.jobs[f.ji||0];if(j&&!f.child){f.path=h.find(j[0],j[1],.05,f.x,f.z);W.held(f.m.hand,j[5]||f.held||undefined);f.wait=6}}
// what somebody drives: the cart, or a string of camels (dunes.js). It has to be home before they can turn in
const rig=f=>f.rig||h.cart();
// the folk of the town, called for each of them in turn by life.js. True: they are being looked after here
function visit(f,dt,talk){if(f.guest)return false;if(!f.bed){if(!home(f)||bound(f)||f.down>0||f.flee>0||talk||!stay(f))return false;
  if(f.ride){const p=rig(f);if(!p.parked)return false;if(!f.rig){f.x=p.x+cos(p.root.rotation.y)*1.5;f.z=p.z-sin(p.root.rotation.y)*1.5}f.up=0}
  f.bed={st:'to',t:0,n:0,wet:!due(f)};f.path=[];W.held(f.m.hand);if(home(f).inn&&Math.hypot(f.x-h.inn.x,f.z-h.inn.z)<1.6){indoors(f);return true}}
 else if(f.bed.st==='to'&&f.bed.wet&&!talk&&!stay(f)){f.bed=null;resume(f);return false}
 else if(f.bed.st==='in'&&!talk&&!stay(f)&&parted(f)){out(f);if(near(f,14))creak();if(f.ride)f.bed={st:'back',n:0};else{resume(f);return false}}
 if(f.bed.st!=='back')stay(f)?(f.bed.off=0,mood(f)):0;
 if(f.bed&&f.bed.st==='back'){const p=rig(f);f.t+=dt;if(!f.path.length){if(Math.hypot(f.x-p.x,f.z-p.z)<(f.rig?.4:2.6)||f.bed.n++>3||!near(f,80)){f.bed=null;return false}f.path=h.find(p.x,p.z,f.rig?.2:1.7,f.x,f.z)}h.life().walk(f,dt,1.5);f.m.root.visible=near(f,80);h.pose(f.m,f.x,f.z,f.face,dt,{t:f.t})}
 else homeward(f,dt,talk);if(f.ride)rig(f).rest(dt);return true}
// the people who stand at their own post all day, called for each of them in turn by game.js
function post(n,dt,talk){if(!home(n)||bound(n))return false;n.at0||={x:n.x,z:n.z,ry:n.ry};n.path||=[];n.t||=0;const v=n.at0;
 if(!n.bed){if(talk||!stay(n))return false;n.bed={st:'to',t:0,n:0,wet:!due(n)};n.gear=n.held;W.held(n.m.hand);W.held(n.m.off)}
 else if(n.bed.st==='to'&&n.bed.wet&&!talk&&!stay(n)){n.path=[];n.bed={st:'back',n:0}}
 else if(n.bed.st==='in'&&!talk&&!stay(n)&&(n.bed.wet?parted(n):!(inside===home(n)&&inside))){out(n);n.bed={st:'back',n:0}}
 if(n.bed.st!=='back'&&stay(n)){n.bed.off=0;mood(n)}
 if(n.bed.st==='back'){n.t+=dt;const l=Math.hypot(n.x-v.x,n.z-v.z);if(!n.path.length){if(l<.15||n.bed.n++>3||!near(n,104)){post0(n);return false}n.path=l<1.8?[{x:v.x,z:v.z}]:h.find(v.x,v.z,1.2,n.x,n.z)}if(!talk)h.life().walk(n,dt,1.4);n.m.root.visible=near(n,104);h.pose(n.m,n.x,n.z,n.face,dt,{t:n.t,act:talk?'chat':''});return true}
 homeward(n,dt,talk);return true}
function post0(n){n.bed=null;n.hidden=false;n.path=[];const v=n.at0;W.scene.add(n.m.root);n.x=v.x;n.z=v.z;n.ry=n.face=v.ry;if(n.held)W.held(n.m.hand,n.held,n.arg)}

// everybody where they ought to be, at once: at the start, after loading and after a sleep
function settle(){h.shelter.settle();for(const f of[...h.life().folk,...h.npcs()]){if(!home(f)||bound(f)||f.guest)continue;const post=f.kind==='npc';if(due(f)||wet(f)&&(post||!h.shelter.leans(f,home(f)))){if(post){f.at0||={x:f.x,z:f.z,ry:f.ry};f.t||=0}f.bed={st:'in',t:0,n:0,wet:!due(f)};W.held(f.m.hand);if(f.rig)f.rig.park();indoors(f)}else if(f.bed){if(post)post0(f);else{const j=f.jobs&&f.jobs[f.ji||0];out(f);if(j&&!f.child){f.x=j[0];f.z=j[1];f.path=[]}if(!f.child&&j)W.held(f.m.hand,j[4]||f.held||undefined)}}}}

// ---- the room. Two cots go up beside the one good bed
const BEDS=[{x:-2.75,z:-1.1,ry:0,y:.58},{x:-2.35,z:2.3,ry:-.78,y:.36},{x:2.35,z:2.45,ry:.76,y:.36}];let made=false;const cots=[];
function build(){made=true;for(const b of BEDS.slice(1)){const k=new Kit(true),c=new Kit(true);k.uv=.6;c.uv=.9;for(const x of[-.4,.4]){k.add(cyl(.035,.035,1.95,8),shade(C.wood,1.4),x,.24,0,PI/2);for(const z of[-.9,.9])k.add(cyl(.03,.04,.34,7),shade(C.wood,1.5),x,.16,z).add(ball(.045,8,6),shade(C.wood,1.7),x,.35,z)}k.add(box(.74,.03,1.8),shade(C.plank,1),0,.23,0);
  c.add(bend(box(.76,.12,1.86,6,2,10),v=>{v.y+=.015*sin(v.x*9)*sin(v.z*6)}),0xcfc4a8,0,.3,0).add(bend(ball(1,16,10),v=>v.set(v.x*.28,v.y*.07,v.z*.16)),0xe9e2d0,0,.4,-.74);
  const g=new T.Group();g.add(k.mesh(),c.mesh(cloth));
  // the blanket: flat on an empty cot, raised over somebody lying in it
  const q=(full)=>{const m=new Kit(true);m.add(bend(new T.PlaneGeometry(1.06,1.28,22,20).rotateX(-PI/2),v=>{const e=Math.max(0,Math.abs(v.x)-.38);v.y=-e*1.4+.018*sin(v.x*11+v.z*5)+(full?Math.exp(-((v.x/.27)**4))*(.17-.05*v.z):0);if(e)v.x=Math.sign(v.x)*(.38+e*.25)}),(x,y,z)=>new T.Color([0x6a4a5a,0x4f6a72,0x8a7044][Math.floor((z+1)*5)%3]).multiplyScalar(.82+.2*Math.abs(sin(x*60)*sin(z*60))),0,.375,.27);const o=m.mesh(cloth);o.castShadow=false;return o};
  const a=q(false),e=q(true);g.add(a,e);g.position.set(X+b.x,0,Z+b.z);g.rotation.y=b.ry;room.scene.add(g);cots.push({g,a,e})}}
const blocked=(x,z)=>inside&&cots.some((c,i)=>{if(!c.g.visible)return false;const b=BEDS[i+1],dx=x-X-b.x,dz=z-Z-b.z,u=dx*cos(b.ry)-dz*sin(b.ry),v=dx*sin(b.ry)+dz*cos(b.ry);return Math.abs(u)<.62&&Math.abs(v)<1.15});
const doorOut={kind:'homeout',name:'the street',x:X,z:Z+4,h:1.5,r:.9},hearth={kind:'hearth',name:'the hearth',x:X,z:Z-3.1,h:1.1,r:.9};
function enter(hero,q){const p=room.enter(hero);if(!made)build();inside=q;const f=W.room.free;if(!room.own){room.own=f;}W.room.free=(x,z)=>room.own(x,z)&&!blocked(x,z);cots.forEach((c,i)=>c.g.visible=q.who.length>i+1);t=0;update(0,1);return p}
function leave(hero){const q=inside;inside=null;for(const id of q.who){const f=person(id);if(f&&f.bed&&f.bed.st==='in'){W.scene.add(f.m.root);f.x=q.step.x;f.z=q.step.z;f.path=[];f.bed.set=0;f.hidden=true;f.m.root.visible=false}}room.leave(hero);return q}
function update(dt,light){if(!inside)return;t+=dt;room.update(dt,light);const l=inside.who.filter(id=>abed(person(id)));cots.forEach((c,i)=>{c.e.visible=l.length>i+1;c.a.visible=!c.e.visible});if(room.quilt)h.cover(room.quilt,l.length?1:0,.5,.58)}
// back to how it was when the game was made
const first=homes.map(q=>[q,[...q.who]]);function reset(){homes.length=0;byId.clear();for(const[q,l]of first){q.who=[...l];homes.push(q);for(const id of l)byId.set(id,q);label(q)}}
function remove(q){const i=homes.indexOf(q);if(i>=0)homes.splice(i,1);for(const id of q.who)byId.delete(id)}
// somebody gives up their bed, and one of the old townspeople gets their old one back
function drop(id){const q=byId.get(id);if(q){q.who=q.who.filter(k=>k!==id);byId.delete(id);label(q)}}
const back=id=>{const o=first.find(([,l])=>l.includes(id));if(o)move(id,o[0])};
const asleep=f=>!!abed(f);
const verb=e=>({homein:'Go into',homeout:'Go out to'})[e.kind];
return{reset,remove,drop,back,BAR,homes,add,move,label,visit,post,settle,enter,leave,update,due:f=>!!home(f)&&!bound(f)&&due(f),asleep,within,verb,person,homeOf:id=>byId.get(id),near:()=>inside?[]:homes.filter(q=>!q.inn).map(q=>q.door).filter(d=>near(d,14)),get list(){return[doorOut,hearth]},get on(){return inside},look:(c,all)=>{if(inside)room.look(c,all)},
 // as far as the rest of the country is concerned, somebody asleep is at their own front door
 seen:e=>within(e)&&!inside?{kind:'job',name:e.name,x:home(e).door.x,z:home(e).door.z,h:1.4}:e}};
