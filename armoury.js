// What the smiths make and sell: weapons, armour and tools, set out on a rack beside the anvil, and steel for the soldiers of each town.
// A smith only sells what has been made, and making it uses up the town's iron. The coins stay with the smith, or go to the town's purse
// if it is your own smithy. When the defence chest can spare it, a soldier takes the coins to the smith and comes back in steel.
// Whose turn it is and what the chest can spare is in walls.js. Smiths: brannoc (0), garrick (1), idris (3), and 'own', the smithy in your town (2).
const Armoury=(()=>{
const T=THREE,PI=Math.PI,{Kit,cyl,box,ball,bend,lathe,shade,C,HELD}=Models;
// MARK: what a smith asks, over what one would pay you for the same thing. PACE: coins' worth of work in an hour. LOW: iron a smith keeps back for the town
const MARK=1.6,PACE=20,LOW=20,SUIT=5,OWN=3,TOOL={axe:15,pick:15,rod:10},HOME={brannoc:[0,7.35,17],garrick:[1,43.65,434],idris:[3,357.75,311.1]},IDS=['brannoc','garrick','own','idris'];
const SLOT=['weapon','shield','head','body'],PLACE=['Greywater','Thornmere','','Saffra'];
for(const id in HOME)BIO[id]+=' Sells swords, shields, helms, armour, axes and pickaxes from the rack by the anvil, and makes the steel for the town’s soldiers.';

// ---- the rack. Fronts to +z, 1.9 wide. Swords hang point down, armour sits on the right, tools lean at the left
function frame(){const k=new Kit(true),w=shade(C.wood,1.5);for(const e of[-1,1])k.add(bend(cyl(.045,.06,1.75,9,6),v=>{v.x+=.03*Math.sin(v.y*3+e)}),w,e*.9,.8,0).add(cyl(.035,.045,.7,7),w,e*.9,.08,.02,PI/2).add(ball(.06,10,8),w,e*.9,1.69,0);for(const y of[1.5,.42])k.add(bend(cyl(.035,.035,1.85,8,10),v=>{v.x+=.012*Math.sin(v.y*5)}),w,0,y,0,0,0,PI/2);k.add(box(1.85,.05,.36),shade(C.plank,1.15),0,.2,.02);for(let i=0;i<6;i++)k.add(cyl(.011,.011,.12,6),0x5d6670,-.72+i*.17,1.5,.06,PI/2);return k.mesh()}
const TINT={helm:0x5c666e,greathelm:0x86929c,casque:0x6a747c,crowned:0x8c969e,mail:0x4e5860,plate:0x7c8892,scale:0x5c646a,mirror:0x848e96};
function piece(k){const i=ITEMS[k],g=new T.Group(),q=new Kit(true),put=m=>{g.add(m instanceof Kit?m.mesh(Models.metal):m);return g};
 if(TOOL[k]){const m=k==='rod'?HELD.rod(true):HELD[k]();return put(m.mesh?m.mesh():m)}
 if(i.slot==='weapon')return put(i.shape?HELD.sword(i.shape,i.col,0x9a8045):HELD.blade(i.col||0xa9b3ba,0x9a8045));
 if(i.slot==='shield')return put(i.face&&HELD.round?HELD.round(...i.face):HELD.shield(k==='targe'?0x76828c:0x5a2428));
 const c=TINT[k]||0x98a4ac;if(i.slot==='head')return put(q.add(bend(new T.SphereGeometry(.125,24,14,0,PI*2,0,PI*.56),v=>{v.y*=1.15;v.z*=1.12}),c,0,0,0).add(new T.TorusGeometry(.126,.011,7,28),shade(c,1.2),0,-.02,0,PI/2).add(box(.022,.11,.014),shade(c,1.15),0,-.06,.14).add(i.east?new T.ConeGeometry(.02,.12,10):ball(.018,8,6),shade(c,1.25),0,.17,0));
 // a coat of mail or plates on a post
 return put(q.add(bend(lathe([[.13,-.3],[.17,-.26],[.145,-.06],[.17,.1],[.185,.2],[.13,.28],[.06,.31]],30),v=>{v.x*=1.12;v.z*=.74}),(x,y)=>new T.Color(c).multiplyScalar(k==='plate'?1:.8+.25*Math.abs(Math.sin(y*70)*Math.cos(x*60))),0,0,0).add(ball(.075,14,10),shade(c,.95),-.2,.2,0).add(ball(.075,14,10),shade(c,.95),.2,.2,0).add(new T.TorusGeometry(.15,.012,7,28),0x5a4030,0,-.07,0,PI/2,0,0,1.05,.74,1))}
// how the things in stock are set out on it
function lay(G,l){const w=l.filter(k=>ITEMS[k].slot==='weapon').slice(0,6),a=l.filter(k=>['head','body'].includes(ITEMS[k].slot)).slice(0,4),s=l.filter(k=>ITEMS[k].slot==='shield').slice(0,1),t=l.filter(k=>TOOL[k]).slice(0,3),add=(k,x,y,z,rx=0,ry=0,rz=0)=>{const m=piece(k);m.position.set(x,y,z);m.rotation.set(rx,ry,rz);G.add(m)};
 w.forEach((k,i)=>{const b=ITEMS[k].two?1.62:1.46;add(k,-.72+i*.17,b,.1,.04,PI/2-.35,PI)});s.forEach(k=>add(k,.62,1.17,.07,0,PI/2));a.forEach((k,i)=>add(k,[.42,.75,.18,.6][i],ITEMS[k].slot==='body'?.55:.36,i>1?.1:.02,0,-.1+i*.1));t.forEach((k,i)=>add(k,-1.02-i*.1,.32,.12+i*.1,-.12,.4*i,.1))}

return(W,h)=>{ // h: hero, hour, who, folk, find, walls, econ, estate, work, roads, raided, hold, count, take, give, info, name, panel, close, log, say, save, sfx, clang
const{floor,max,min,round,hypot}=Math,DAY=W.DAY,P=n=>`${n.toLocaleString('en-AU')} coin${n===1?'':'s'}`,dist=(a,b)=>hypot(a.x-b.x,a.z-b.z),near=(q,d)=>dist(q,h.hero())<d,first=f=>f.name.replace(/^Old /,'').split(/[ ,]/)[0];
const buys=id=>TRADE[id==='own'?'brannoc':id].buy,worth=(id,k)=>TOOL[k]||buys(id)[k],armsOf=id=>Object.keys(buys(id)).filter(k=>ITEMS[k]&&SLOT.includes(ITEMS[k].slot)&&!ITEMS[k].bow),list=id=>id==='own'?armsOf(id):[...Object.keys(TOOL),...armsOf(id)];
const most=(id,k)=>TOOL[k]||worth(id,k)<50?2:1,ready=id=>({s:Object.fromEntries(list(id).map(k=>[k,id==='own'?0:TOOL[k]?2:worth(id,k)<70||k==='plate'||k==='mirror'?1:0])),w:0,suits:0,n:0,day:-1});
let S=Object.fromEntries(IDS.map(id=>[id,ready(id)]));
const townOf=id=>id==='own'?2:HOME[id][0],craft=()=>h.estate().craft,shop=()=>h.estate().open()&&h.estate().built('smithy')[0]||null,keeper=()=>shop()&&craft().keeper('smithy');
// your own soldiers go to your own smithy once somebody works there, and until then up the road to Brannoc
const smithOf=t=>t===2?keeper()?'own':'brannoc':['brannoc','garrick','','idris'][t];
const iron=id=>h.econ().n.t[townOf(id)].s.iron;

// ---- prices. Never less than any smith would give you for the same thing today, or there would be coins in walking it from one to the other
const floor_=k=>max(0,...Object.keys(HOME).filter(o=>TRADE[o].buy[k]).map(o=>h.econ().price(o,k,TRADE[o].buy[k],1)+1));
const price=(id,k)=>{const c=TOOL[k]||round(worth(id,k)*MARK);return round(max(TOOL[k]?1:floor_(k),id==='own'?c:TOOL[k]?h.work().deal(id,c,-1):h.econ().price(id,k,c,-1))*(W.renown?W.renown.mark(id,k):1))};

// ---- making things: whatever there is least of, and the cheapest first
const next=id=>{const q=S[id];return list(id).filter(k=>q.s[k]<most(id,k)).sort((a,b)=>q.s[a]/most(id,a)-q.s[b]/most(id,b)||worth(id,a)-worth(id,b))[0]};
function labour(id,hours){const q=S[id];let k;q.w=min(q.w+hours,24);while((k=next(id))&&q.w>=worth(id,k)/PACE){const use=TOOL[k]?.6:worth(id,k)/10;if(iron(id)<LOW+use){q.w=min(q.w,worth(id,k)/PACE);return}q.w-=worth(id,k)/PACE;h.econ().lift(townOf(id),'iron',-use);q.s[k]++}if(!k)q.w=0}
// your own blacksmith asks what to make once there are tools enough: steel for a soldier before anything else, and at most three things for the rack in a day
const metal=k=>{const r=RECIPES.anvil.list.find(r=>r.make===k);return r?Object.entries(r.need).reduce((n,[m,c])=>n+(/bar$/.test(m)?c:0),0):3},today=()=>h.econ().n.day;
function order(w,full,spare=1){const q=S.own;if(q.day!==today()){q.day=today();q.n=0}if(q.suits<min(spare,h.walls().unclad(2).length-h.walls().D[2].suits))return{suit:1,raw:SUIT};if(!full||q.n>=OWN)return null;const k=next('own');return k?{k,raw:metal(k)}:null}
function made(o,w){const q=S.own;if(w.raw<o.raw)return;w.raw-=o.raw;if(o.suit)q.suits++;else{q.s[o.k]=min(most('own',o.k),q.s[o.k]+1);q.n++}}

// ---- where the racks stand. A clear bit of ground beside the smith, facing the way people come from
const racks={};
function spot(x,z){let b=null,m=1e9;for(let r=2;r<6;r+=.5)for(let i=0;i<24;i++){const a=i/24*2*PI,X=x+Math.sin(a)*r,Z=z+Math.cos(a)*r;if(W.paved(X,Z)>.25||W.stream(X,Z)<1)continue;for(const ry of[0,PI/2,PI,-PI/2]){const c=Math.cos(ry),s=Math.sin(ry),p=(u,v)=>[X+u*c+v*s,Z-u*s+v*c];if(![[-1.4,0],[-.7,0],[0,0],[.7,0],[1.4,0],[-1,-.8],[0,-.8],[1,-.8],[-1,.9],[0,.9],[1,.9],[0,1.8]].every(q=>W.free(...p(...q))))continue;const f=p(0,3),q=r+hypot(f[0]-x,f[1]-z)*.15+W.pathDist(...f)*.3;if(q<m){m=q;b={x:X,z:Z,ry}}}}return b}
function build(id){let o;if(id==='own'){const b=shop();if(!b)return;const w=craft().x.world(b,1.6,2.75);o={x:w.x,z:w.z,ry:b.ry,b}}else o=spot(HOME[id][1],HOME[id][2]);if(!o){racks[id]={none:1};return}
 const G=new T.Group();G.add(frame());G.position.set(o.x,W.height(o.x,o.z),o.z);G.rotation.y=o.ry;W.scene.add(G);const cells=[];for(const u of[-.8,-.3,.3,.8]){const c=W.cell(o.x+u*Math.cos(o.ry),o.z-u*Math.sin(o.ry)),p=h.hero();if(!W.block[c]&&c!==W.cell(p.x,p.z)){W.block[c]=1;cells.push(c)}}
 if(id!=='own')W.taken.push([o.x,o.z,1.6]);racks[id]={...o,G,cells,sig:'',e:{kind:'rack',id,name:id==='own'?'the smithy’s rack':`${first(h.who(id)||{name:'the smith'})}’s rack`,x:o.x,z:o.z,h:1.3,r:1.1,reach:2.2}}}
const bin=g=>g.traverse(m=>{if(m.isMesh)m.geometry.dispose()});
function away(id){const r=racks[id];if(!r)return;delete racks[id];if(r.G){W.scene.remove(r.G);bin(r.G);for(const c of r.cells)W.block[c]=0}}
function dress(id){const r=racks[id];if(!r||!r.G||!near(r,60))return;const l=list(id).filter(k=>S[id].s[k]>0).sort((a,b)=>worth(id,b)-worth(id,a)),sig=l.join();if(sig===r.sig)return;r.sig=sig;if(r.goods){r.G.remove(r.goods);bin(r.goods)}r.goods=new T.Group();lay(r.goods,l);r.goods.traverse(m=>{if(m.isMesh)m.castShadow=true});r.G.add(r.goods);r.G.updateMatrixWorld(true)}

// ---- buying
const there=id=>{if(id==='own')return true;const f=h.who(id);return!!f&&!f.hidden&&!f.bed&&f.x<900&&hypot(f.x-HOME[id][1],f.z-HOME[id][2])<8};
const own=id=>id==='own'?'Your smithy':h.who(id)?first(h.who(id)):'The smith';
function look(id){if(!there(id))return h.log('There is nobody here to sell you anything. Come back when the smith is at work.');if(id!=='own'&&h.work().shut(id))return h.log(`${own(id)} will not sell you anything until you have settled with the watch.`,'r');panel(id)}
function panel(id){const q=S[id],c=h.count('coins'),k0=next(id),l=list(id).filter(k=>q.s[k]>0).sort((a,b)=>SLOT.indexOf(ITEMS[a].slot)-SLOT.indexOf(ITEMS[b].slot)||worth(id,a)-worth(id,b));
 const dry=id!=='own'&&iron(id)<LOW+2,why=!k0?'The rack is full.':dry?`There is no iron to spare in ${PLACE[townOf(id)]}, so nothing new is being made.`:id==='own'?keeper()?`${first(keeper())} makes more when there are tools enough on the counter.`:'It wants a blacksmith.':`Next off the anvil: ${ITEMS[k0].n.toLowerCase()}.`;
 h.panel(id==='own'?'Arms from your smithy':`${own(id)}’s arms and tools`,`${l.length?'':'The rack is empty just now. '}${why} ${id==='own'?'What you pay goes to the town.':'Prices follow how much iron the town has.'}`,[...l.map(k=>{const p=price(id,k);return{icon:k,name:W.renown?W.renown.label(id,k):h.name(k),info:h.info(k)+(q.s[k]>1?`${h.info(k)?', ':''}${q.s[k]} of them`:''),cost:`<em class="${c>=p?'ok':'no'}">${P(p)}</em>`,off:c<p,label:'Buy',go:()=>buy(id,k)}}),{icon:'key',name:'That is all',info:'',cost:'',label:'Close',go:()=>h.close()}])}
function buy(id,k){const q=S[id],p=price(id,k);if(q.s[k]<1||h.count('coins')<p)return panel(id);if(!h.give(k,1)){h.log('Your pack is full. Make some room first.','r');return panel(id)}h.take('coins',p);if(W.renown)W.renown.got(id,k);if(id==='own')h.estate().earn(p,'craft');else h.econ().spent(id,p);q.s[k]--;h.sfx();dress(id);h.save();panel(id)}
const offers=id=>HOME[id]&&!h.work().shut(id)?[['Show me what you have made.',()=>panel(id)]]:[];
const row=()=>{const n=Object.values(S.own.s).reduce((a,b)=>a+b,0);return{icon:'steel',name:'Arms and armour',info:n?`${n} thing${n>1?'s':''} on the rack.`:'Made here when there are tools enough. Nothing on the rack yet.',cost:'',label:'Look',go:()=>panel('own')}};

// ---- steel for the soldiers: from the chest to the smith with the coins, and back to their round
const runs=[null,null,null,null];
const can=f=>!(f.errand||f.slain||f.busy||f.lead||f.escort||f.rs||f.hidden||f.bed||f.guest||f.toil||f.law||f.gone||f.down>0||f.flee>0||f.fall>0||f.x>900||f.hp<f.max*.6)&&!h.hold(f);
const war=()=>typeof Realm!=='undefined'&&!!Realm.war,ours=t=>t!==2||h.estate().open()&&(typeof Realm==='undefined'||Realm.yours(2));
// why nobody is on the way to the smith. Empty when somebody could go
function why(t){const w=h.walls(),d=w.D[t],id=smithOf(t);if(!w.unclad(t).length)return'all';if(d.hold)return'hold';if(d.suits>0)return'';if(w.lacks(t)>0)return'coins';if(id==='own'?S.own.suits<1:iron(id)<LOW+SUIT)return id==='own'?'making':'iron';return''}
function wait(t){const w=h.walls(),k=why(t),id=smithOf(t),r=runs[t];return r?`${first(r.f)} has gone for it now.`:k==='coins'?`The chest needs ${P(Math.ceil(w.lacks(t)))} more, on top of their pay.`:k==='iron'?`${own(id)} is waiting for iron.`:k==='making'?'Your blacksmith is making it.':id==='own'?'Your own smithy makes it, so the coins stay in the town.':`${own(id)} makes it.`}
function start(t){const w=h.walls(),f=w.unclad(t).filter(can).sort((a,b)=>dist(a,w.chestAt(t))-dist(b,w.chestAt(t)))[0];if(!f)return;const id=smithOf(t),free=w.D[t].suits>0,run=runs[t]={t,f,id,paid:0},far=t!==townOf(id);
 const at=()=>{if(id==='own'){const b=shop();return b?{...craft().x.world(b,.5,3.3),r:.6}:null}const p=h.econ().trips.at(id);return p&&{x:p.x,z:p.z,r:1.7}},road=back=>{if(!far||free)return[];const a=w.chestAt(t),b={x:HOME[id][1],z:HOME[id][2]},l=h.roads(back?b:a,back?a:b);return l.slice(0,-1).map(q=>({x:q.x,z:q.z,r:1.8}))};
 const chest=()=>w.chestAt(t),wear=()=>{if(!run.paid)return;run.paid=0;w.arm(t,f,{paid:1});tell(run)};
 f.path=[];f.wait=999;f.errand={kind:'steel',t,v:1.6,steps:free?[{to:chest,act:'pick',secs:5,then(){w.arm(t,f);tell(run)}}]:[{to:chest,act:'pick',secs:3,tool:'basket'},...road(false),{to:at,act:'chat',secs:4,then(){if(!pay(run))f.errand.steps.length=0}},{to:at,act:'stand',secs:8,tool:'',start(){h.clang(f)},then:wear},...road(true)]}}
// the coins change hands at the anvil. Nothing is bought if they are no longer there, or the iron is not
function pay(r){const w=h.walls();if(why(r.t)||!w.pay(r.t,r.id))return false;if(r.id==='own')S.own.suits--;else h.econ().lift(townOf(r.id),'iron',-SUIT);r.paid=1;return true}
function tell(r){const p=PLACE[r.t]||h.estate().E.name||'your town';if(r.t===2||near(r.f,45))h.log(`${first(r.f)} of ${p} is in steel now.`,'g')}
// called away in the middle of it: what has been paid for is worn, and what has not stays in the chest
function drop(t,quiet){const r=runs[t];if(!r)return;runs[t]=null;const f=r.f;if(r.paid&&!f.slain){r.paid=0;h.walls().arm(t,f,{paid:1})}if(f.errand&&f.errand.kind==='steel'){f.errand=null;f.path=[];f.wait=3;W.held(f.m.hand,f.held||undefined);if(quiet){const j=f.jobs&&f.jobs[f.ji||0];if(j){f.x=j[0];f.z=j[1]}}}}
// whoever was on the way to the smith is dead. What they had paid for goes with them
function cancel(f){for(let t=0;t<4;t++)if(runs[t]&&runs[t].f===f)runs[t]=null;if(f.errand&&f.errand.kind==='steel')f.errand=null}
let tick=0,build_=0;
function update(dt){if((tick+=dt)<.5)return;const s=tick;tick=0;const q=h.hour();
 if((build_-=s)<0){build_=2;for(const id of IDS){if(id==='own'){const r=racks.own,b=shop();if(r&&r.b!==b)away('own');if(b&&!racks.own)build('own')}else if(!racks[id])build(id);dress(id)}
  {const l=new Map(h.folk().map(f=>[f.id,f])),w=war(),gone=k=>{const f=l.get(k);return f?!!f.slain:!w};for(let t=0;t<4;t++)if(h.walls().D[t].steel.some(gone))h.walls().strip(t,gone)}}
 if(q>7&&q<18)for(const id in HOME)if(there(id))labour(id,s/DAY*24);
 for(let t=0;t<4;t++){const r=runs[t];if(r){const e=r.f.errand;if(!e||e.kind!=='steel'||r.f.gone){if(r.paid)drop(t);runs[t]=null}else if(war()||h.walls().danger(t)||h.raided(t)||r.f.down>0)drop(t);continue}
  if(q<8||q>16||war()||!ours(t)||h.walls().danger(t)||h.raided(t)||why(t))continue;const id=smithOf(t);if(id!=='own'&&!h.walls().D[t].suits&&(!there(id)||h.raided(townOf(id))||t!==townOf(id)&&typeof Pacts!=='undefined'&&Pacts.hostile(2,Realm.owner(townOf(id)))))continue;start(t)}}
// hours slept through: the smiths have worked, and whoever could be paid for has been to see them
function pass(sec){for(let t=0;t<4;t++)drop(t,1);const d=sec/DAY;if(d<.1)return;for(const id in HOME)labour(id,d*11);for(let t=0;t<4;t++)if(ours(t)&&!war())for(let i=0;i<Math.ceil(d*6)&&!why(t);i++){const w=h.walls(),free=w.D[t].suits>0,r={t,id:smithOf(t)};if(!free&&!pay(r))break;if(!w.arm(t,null,free?{}:{paid:1}))break}}
// your own smithy at night, an hour at a time. True: that hour went into arms
function night(w,full){const o=order(w,full,3);if(!o)return false;if(w.raw<o.raw){if(h.mines)return h.mines().night(w);if(h.estate().E.purse<4)return false;h.estate().pay(4,'stuff');w.raw+=4;return true}made(o,w);return true}
const near_=()=>Object.values(racks).filter(r=>r.e&&near(r,14)).map(r=>r.e);
return{panel,look,offers,row,near:near_,verb:e=>e.kind==='rack'?'Look over':'',use:e=>look(e.id),update,pass,order,made,night,wait,why,smithOf,price,next,labour,racks,runs,start,drop,cancel,list,get S(){return S},
 save:()=>Object.fromEntries(IDS.map(id=>{const q=S[id];return[id,{s:Object.fromEntries(Object.entries(q.s).filter(e=>e[1]>0)),w:+q.w.toFixed(2),suits:q.suits,n:q.n,day:q.day}]})),
 load(d){for(let t=0;t<4;t++)runs[t]=null;for(const f of h.folk())if(f.errand&&f.errand.kind==='steel'){f.errand=null;f.path=[]}away('own');S=Object.fromEntries(IDS.map(id=>[id,ready(id)]));if(!d||typeof d!=='object')return;const n=(v,b)=>Number.isFinite(+v)?min(b,max(0,+v)):0;
  for(const id of IDS){const q=d[id],o=S[id];if(!q||!q.s||typeof q.s!=='object')continue;for(const k in o.s)o.s[k]=floor(n(q.s[k],most(id,k)));o.w=n(q.w,24);o.suits=floor(n(q.suits,3));o.n=floor(n(q.n,OWN));o.day=Number.isFinite(+q.day)?+q.day:-1}}}}})();
