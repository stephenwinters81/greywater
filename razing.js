// Taking buildings down again. Your own house you take apart by hand. In your own town Oda's crew does it, a stage at a time, the way they build.
// Nothing is lost: half of the material is stacked where the building stood, with a chest beside it for whatever was kept inside, and both stay until you
// have emptied them. The crew uses the timber and stone in the pile first for the next thing it builds.
// Razing(W, h). h: s (the saved game), home, estate, towns, nights, folk, hero, inside, chest, give, name, panel, close, log, save, act, on (what the hero is doing or walking to), stop, pick, puff, thud, knock, xp, unkeep
const Razing=(W,h)=>{
const T=THREE,{Kit,box,cyl,ball,bend,stoneG,shade,C}=Models,{sin,cos,PI}=Math,R=Math.random,hash=(n,k)=>{const v=sin(n*127.1+k*311.7)*43758.5453;return v-Math.floor(v)},dist=(a,b)=>Math.hypot(a.x-b.x,a.z-b.z);
const E=()=>h.estate().E,list=()=>h.towns().S[2].list,mine=()=>typeof Realm==='undefined'||Realm.owner(2)===2,folk=id=>h.folk().find(f=>f.id===id),first=f=>f.name.replace(/^Old /,'').split(/[ ,]/)[0];
const and=l=>l.length>1?l.slice(0,-1).join(', ')+' and '+l[l.length-1]:l[0]||'',cap=t=>t[0].toUpperCase()+t.slice(1),WORD={log:['log','logs'],stick:['branch','branches'],stone:['stone','stones'],ironbar:['iron bar','iron bars']};
const said=m=>and(Object.keys(m).filter(k=>m[k]>0).map(k=>`${m[k]} ${WORD[k]?WORD[k][m[k]>1?1:0]:h.name(k)}`)),half=(need,to={})=>{for(const k in need)if(need[k]>>1)to[k]=(to[k]||0)+(need[k]>>1);return to};
const what=b=>h.towns().what(b.kind).replace(/^an? (new )?/,'the '),stages=b=>h.towns().stagesOf(b),title=b=>b.home&&b.kind==='house'?b.home.door.name:what(b);

// ---- what is left on the ground: {x, z, ry, of, mat, box}. mat is timber and stone, box is what was kept inside. Both are lists of [item, number]
const piles=()=>{const s=h.s();if(!Array.isArray(s.salvage))s.salvage=[];return s.salvage},drawn=new Map(),okay=l=>Array.isArray(l)?l.filter(q=>Array.isArray(q)&&ITEMS[q[0]]&&q[1]>0).map(q=>[q[0],Math.floor(q[1])]):[];
let seen=null;const add=(l,k,n)=>{n=Math.floor(n);if(!(n>0)||!ITEMS[k])return;const q=l.find(q=>q[0]===k);q?q[1]+=n:l.push([k,n])},bin=m=>m.traverse(q=>{if(q.isMesh)q.geometry.dispose()});
const open=(x,z)=>W.free(x,z)&&W.free(x+.6,z)&&W.free(x-.6,z)&&W.free(x,z+.6)&&W.free(x,z-.6);
function clearing(o,from){for(let r=from;r<from+14;r+=.6)for(let i=0;i<16;i++){const a=(o.ry||0)+1.2+i*.393*(i%2?1:-1),x=o.x+sin(a)*r,z=o.z+cos(a)*r;if(open(x,z)&&W.pathDist(x,z)>1)return{x,z}}return{x:o.x,z:o.z}}
// the pile that belongs to a building, and what goes on it
function pile(o,of){let p=piles().find(p=>p.of===of&&Math.hypot(p.x-o.x,p.z-o.z)<11);if(p)return p;const r2=v=>Math.round(v*100)/100,q=clearing(o,o.near||4.4);p={x:r2(q.x),z:r2(q.z),ry:r2(o.ry||0),of,mat:[],box:[]};piles().push(p);return p}
function leave(o,mat,of,things){const p=pile(o,of);for(const k in mat||{})add(p.mat,k,mat[k]);for(const[k,n]of things||[])add(p.box,k,n);draw(p);return p}
function wipe(p){const d=drawn.get(p);if(d){W.scene.remove(d.m);bin(d.m);drawn.delete(p)}}
function draw(p){wipe(p);if(!p.mat.length&&!p.box.length){const i=piles().indexOf(p);if(i>=0)piles().splice(i,1);return}
 const k=new Kit(true),n=i=>(p.mat.find(q=>q[0]===i)||[0,0])[1],c=cos(p.ry),s=sin(p.ry),at=(x,z)=>({x:p.x+x*c+z*s,z:p.z-x*s+z*c}),y0=W.height(p.x,p.z),g=(x,z)=>{const q=at(x,z);return W.height(q.x,q.z)-y0};
 for(let i=0;i<Math.min(15,n('log'));i++){const row=i<5?0:i<9?1:i<12?2:3,a=[0,5,9,12][row],w=[5,4,3,3][row],x=(i-a-(w-1)/2)*.21,y=g(x,0)+.1+row*.175;k.add(cyl(.09,.1,1.7,9),shade(0x6a4b38,.85+hash(i,3)*.3),x,y,0,PI/2).add(cyl(.075,.075,1.712,9),0xb98f62,x,y,0,PI/2)}
 for(let i=0;i<Math.min(18,n('stone'));i++){const x=1.15+(hash(i,1)-.5)*.7,z=(hash(i,2)-.5)*.8;k.add(stoneG(.14,i%9),shade(0x8d8096,.75+hash(i,7)*.4),x,g(x,z)+.08+(i/7|0)*.15,z)}
 for(let i=0;i<Math.min(18,n('stick'));i++){const x=-1.05+(hash(i,5)-.5)*.4,z=(hash(i,6)-.5)*.2;k.add(cyl(.012,.018,1.1,5),shade(0x6a5040,.8+hash(i,4)*.4),x,g(x,z)+.05+(i/6|0)*.05,z,PI/2,(hash(i,8)-.5)*.5)}
 if(p.box.length){const X=0,Z=1.45,y=g(X,Z);k.add(box(.95,.46,.56),shade(C.plank,1),X,y+.27,Z).add(new T.CylinderGeometry(.29,.29,.95,14,1,false,0,PI),shade(C.plank,.85),X,y+.5,Z,0,0,PI/2);for(const e of[-.34,.34])k.add(box(.07,.48,.6),0x4a4d58,X+e,y+.27,Z).add(new T.TorusGeometry(.3,.02,5,14,PI),0x4a4d58,X+e,y+.5,Z,0,PI/2);k.add(box(.12,.15,.04),0xc09a4a,X,y+.46,Z+.3)}
 const m=k.mesh();m.position.set(p.x,y0,p.z);m.rotation.y=p.ry;W.scene.add(m);const b=at(0,1.45);drawn.set(p,{m,e:[...(p.mat.length?[{kind:'salvage',name:`what is left of ${p.of}`,x:p.x,z:p.z,h:.5,r:1.1,reach:2.3,p}]:[]),...(p.box.length?[{kind:'keepsakes',name:`the chest from ${p.of}`,x:b.x,z:b.z,h:.6,r:.6,reach:2,p}]:[])]})}
function redraw(){for(const p of[...drawn.keys()])wipe(p);const s=h.s();s.salvage=(Array.isArray(s.salvage)?s.salvage:[]).filter(p=>p&&Number.isFinite(p.x)&&Number.isFinite(p.z)).map(p=>({x:p.x,z:p.z,ry:+p.ry||0,of:String(p.of||'a building').replace(/[<>&"]/g,''),mat:okay(p.mat),box:okay(p.box)}));seen=s.salvage;for(const p of[...seen])draw(p)}
function look(p,box){h.chest({title:cap(box?`the chest from ${p.of}`:`what is left of ${p.of}`),text:box?'Everything that was kept inside. It stays here until you have fetched it.':'Good timber and stone. It stays here until somebody uses it.',theirs:box?'In the chest':'In the pile',box:box?p.box:p.mat});h.busy(p)}
// the crew fetches from a pile before it fells another tree. left is the part of it that towns.js counts down
const LOAD={log:4,stick:6,stone:4},hold=new Map();
function store(s,k){if(s.t!==2)return null;const o=h.towns().TOWN[2];for(const p of piles()){const n=()=>(p.mat.find(q=>q[0]===k)||[0,0])[1];if(n()<LOAD[k]||dist(p,o)>o.out+12||s.bad&&s.bad.has(p))continue;let l=hold.get(p);if(!l){l={by:null};for(const i in LOAD)Object.defineProperty(l,i,{get:()=>(p.mat.find(q=>q[0]===i)||[0,0])[1],set(v){const q=p.mat.find(q=>q[0]===i);if(!q)return;q[1]=Math.max(0,v);if(!q[1])p.mat.splice(p.mat.indexOf(q),1);draw(p)}});hold.set(p,l)}if(!l.by)return{t:p,left:l}}return null}

// ---- your own house
let wreck=null;const total=(st,got,S)=>{const m={};for(let i=0;i<st;i++)half(S[i].need,m);for(const k in got)if(got[k]>0)m[k]=(m[k]||0)+got[k];return m};
const room=()=>h.estate().open()&&mine();
function askHouse(){const o=h.home().house;if(!o)return;const S=h.home().STAGES,box=h.home().chest,m=total(o.st,o.got,S),n=box.length,name=o.st>4?'your house':'your house site',no={icon:'key',name:'No, leave it standing',info:'',cost:'',label:'Keep it',go:()=>h.close()};
 const yes=(name,info,send)=>({icon:'stick',name,info,cost:'',label:'Take down',go:()=>{h.close();wreck={kind:'razing',razing:1,name:'your house',x:o.x,z:o.z,h:1.2,r:2.6,reach:4.3,send};if(!o.st)return down();h.pick(wreck)}});
 h.panel(`Take down ${name}?`,`${said(m)?`You get back ${said(m)}: whatever is stacked here, and half of what is built. It will be piled up beside the spot.`:'Nothing has been built here yet.'}${o.st?' You do the work yourself. Walk away and it stops, and you can go on later or build it up again.':''}`,
  n?[...(room()?[yes('Yes, and send my chest to my room',`Everything in it goes to the chest in your room at ${String(E().name)}`,1)]:[]),yes('Yes, and leave my chest here','It stands beside the pile until you have emptied it',0),no]:[yes('Yes, take it down','You can mark out another whenever you like',0),no])}
// one stage less. What was in the house comes out before the first blow
function empty(){const box=h.home().chest;if(!box.length)return;const l=box.splice(0);if(wreck.send&&room()){for(const[k,n]of l)add(h.home().loft,k,n);h.log(`Your chest is on its way to your room at ${E().name}.`,'g')}else{leave(spot(),null,'your house',l);h.log('You carry your chest out and set it down beside the house.','b')}}
const spot=()=>{const o=h.home().house;return{x:o.x,z:o.z,ry:o.ry,near:4.6}};
function down(){const H=h.home(),o=H.house;if(!o)return;empty();const at=spot(),m={...o.got};if(o.st)half(H.STAGES[o.st-1].need,m);if(Object.values(m).some(n=>n>0))leave(at,m,'your house');const st=o.st-1;H.lower(st);
 if(st>0){h.save();return false}h.unkeep();wreck=null;h.log(Object.keys(m).length||piles().some(p=>p.of==='your house')?'The house is down. What can be used again is stacked beside the spot.':'You pull up the pegs.','g');h.save();return true}
const TIME=6,BEAT=.95;
function work(a,dt){const e=a.e,o=h.home().house;if(!o||e!==wreck||h.inside())return h.stop();a.t+=dt;const u=a.t%BEAT/BEAT,was=(a.t-dt)%BEAT/BEAT;a.c=u<.45?.3+u*.2:u<.65?.4+(u-.45)*2.8:.95-(u-.65)*1.8;
 if(was<.62&&u>=.62){h.knock();h.puff(o.x+(R()-.5)*3,W.height(o.x,o.z)+.5+R()*1.4,o.z+(R()-.5)*3,.22)}
 if((e.t=(e.t||0)+dt)<TIME)return;e.t=0;const st=o.st;h.thud();for(let i=0;i<9;i++)h.puff(o.x+(R()-.5)*5,W.height(o.x,o.z)+.4,o.z+(R()-.5)*5,.4);const end=down();h.xp('Crafting',5);if(end)h.stop();else h.log(`${h.home().STAGES[st-1].n} taken down.`,'b')}
// the row on the Camp tab
const houseRow=()=>{const o=h.home().house,far=o&&dist(o,h.hero())>14||h.inside();return{info:`${o.st>4?'':`Stage ${o.st+1} of 5. `}It is marked on your map.${far?' Go there if you want to take it down.':''}`,off:!!far,label:far?'Built':'Take down',go:askHouse}};

// ---- the buildings of your town
const done=b=>b.st>=stages(b).length,free=b=>h.towns().homeAt(b).who.filter(id=>{const f=folk(id);return!f||!f.child}).length;
// where the people of a house would go: together into an empty house, or to the tavern
const refuge=b=>list().find(o=>o!==b&&o.kind==='house'&&!o.down&&done(o)&&!free(o)&&!h.towns().homeAt(o).who.length);
const COMPASS=['south','south-east','east','north-east','north','north-west','west','south-west'],way=b=>{const p=h.hero(),d=dist(b,p);return d<6?'Right beside you':`${Math.round(d)} steps to the ${COMPASS[Math.round(((Math.atan2(b.x-p.x,b.z-p.z)/PI*4)+8)%8)%8]}`};
function holds(b){const l=[],e=E();
 if(b.kind==='moot'&&h.home().coffers)for(const q of h.home().coffers[2])l.push([...q]);
 if(done(b)&&!b.down){if(b.kind==='market'&&h.estate().built('market').length<2)for(const k of['veg','bread'])add(l,k,e.stock[k]);
  if(b.kind==='farm'){const c=e.crops[h.estate().built('farm').indexOf(b)];if(c)add(l,'veg',c.filter(v=>v>=1).length*6)}
  const w=e.wares&&e.wares[b.kind],S=h.estate().craft.SHOP[b.kind];if(w&&w.c)for(const k in w.c)add(l,{pork:'boar'}[k]&&!ITEMS[k]?'boar':k,w.c[k]);else if(w&&S){const g=Object.keys(S.sells||{})[0];if(g)add(l,g,w.goods);const r=Object.keys((S.raw||[])[1]||{})[0];if(r)add(l,r,w.raw)}}
 return l}
function keeper(b){const k=h.estate().built(b.kind),i=k.indexOf(b),n=h.estate().workers(b.kind);return i<0||n.length<k.length?null:folk(n[Math.min(i,n.length-1)])}
function ask(b,back){const S=stages(b),e=E(),who=(b.home?b.home.who:[]).map(folk).filter(Boolean),to=refuge(b),w=keeper(b),l=holds(b),m=total(b.st,b.got,S),t=[];
 t.push(`Oda’s crew does the work. ${said(m)?`${said(m)} can be used again, and will be stacked beside the spot. The crew takes from that pile first for whatever it builds next.`:''}`);
 if(who.length)t.push(`${and(who.map(first))} ${who.length>1?'live':'lives'} here and will move ${to?'into the empty house':'to the tavern until there is a house for them'}.${!to&&e.auto&&b.kind==='house'?' Oda is choosing where houses go, so she will soon put up another. You can change that in the plan.':''}`);
 if(w)t.push(`${first(w)} works here, and will have nothing to do until you find them something.`);if(b.kind==='moot')t.push('The town’s money goes back to the till at the tavern, and the sheriff leaves.');
 const yes=(name,info,send)=>({icon:'stick',name,info,cost:'',label:'Take down',go:()=>{mark(b,send);h.close()}});
 h.panel(cap(`take down ${title(b)}?`),t.join(' '),[...(l.length?[yes('Yes, and send what is inside to my room',`It goes to the chest in your room at the tavern: ${and(l.slice(0,4).map(([k,n])=>`${h.name(k)} × ${n}`))}${l.length>4?' and more':''}`,1),yes('Yes, and leave what is inside by the pile','In a chest, until you have emptied it',0)]:[yes('Yes, take it down',done(b)?'You can stop them until the work has begun':'It is not finished, so nobody loses anything by it',0)]),{icon:'key',name:'No, leave it standing',info:'',cost:'',label:'Keep it',go:back||(()=>h.close())}])}
function rouse(f,b){if(f.bed){const q=b.home.step;if(f.bed.st==='in'){f.x=q.x;f.z=q.z}W.scene.add(f.m.root);f.bed=null;f.hidden=false;f.at=undefined;f.path=[]}}
// everything that hangs on the building is settled before the first nail is drawn
function mark(b,send){if(b.down||!list().includes(b))return false;const e=E(),est=h.estate(),l=holds(b),to=refuge(b),w=keeper(b),i=est.built(b.kind).indexOf(b);
 if(b.kind==='moot'&&h.home().coffers)h.home().coffers[2].splice(0);if(done(b)){if(b.kind==='market'&&est.built('market').length<2)e.stock.veg=e.stock.bread=0;if(b.kind==='farm'&&i>=0)e.crops.splice(i,1);
  const q=e.wares&&e.wares[b.kind];if(q){if(q.c)for(const k in q.c)q.c[k]=0;for(const k of['raw','goods','due'])if(k in q)q[k]=0}}
 if(send)for(const[k,n]of l)add(h.home().loft,k,n);const left={};for(const k in b.got)if(b.got[k]>0)left[k]=b.got[k];b.got={};if(b.kind==='timber'&&done(b))h.yards().empty(b.t,left);if(!send&&l.length||Object.keys(left).length)leave(place(b),left,what(b),send?null:l);
 if(b.home&&b.kind==='house'){const q=b.home,dest=to?h.towns().homeAt(to):e.home;for(const id of[...q.who]){const f=folk(id);if(f)rouse(f,b);h.nights().move(id,dest)}h.nights().remove(q);b.home=null}
 b.down=1;if(w)est.dismiss(w);est.ready();h.towns().stand(b);sign();h.log(`Oda will take down ${what(b)}${h.towns().S[2].now&&h.towns().S[2].now!==b?' once the crew has finished what it is doing':''}.`,'g');if(!b.st)h.towns().lower(h.towns().S[2],b);h.save();return true}
const place=b=>({x:b.x,z:b.z,ry:b.ry,near:h.towns().SIZE[b.kind].r+1.5});
// leaving it up after all. If some of it is gone already they build it up again
function spare(b){if(!b.down)return;b.down=0;const S=h.towns().S[2];if(done(b)){if(S.now===b)S.now=null;if(b.kind==='house')h.towns().homeAt(b);h.log(`${cap(what(b))} stays.`,'g')}else h.log(`The crew will build ${what(b)} up again.`,'g');h.towns().stand(b);h.estate().ready();sign();h.save()}
const due=()=>list().find(b=>b.down)||null;
// called by towns.js each time a stage has come off. st is the number of the stage that is gone
function off(b,st,quiet){const m=half(stages(b)[st].need);for(const k in b.got)if(b.got[k]>0)m[k]=(m[k]||0)+b.got[k];if(Object.keys(m).length)leave(place(b),m,what(b));if(b.st<1){sign();if(!quiet||dist(b,h.hero())<130)h.log(`${cap(what(b))} is down, and the ground is clear.`,'g')}}
// the list, from the plan
function pick(back){const p=h.hero(),l=list().filter(b=>!b.none&&!b.site&&!b.piece).sort((a,b)=>dist(a,p)-dist(b,p));
 h.panel('What should come down?','The nearest is at the top. The crew takes it apart and stacks what can be used again. The tavern stays: it has your room, the till, and beds for whoever has no house.',[...l.map(b=>{const S=stages(b);return{icon:b.kind==='house'?'house':(h.estate().KINDS[b.kind]||{}).icon||'house',name:cap(title(b)),info:`${way(b)}. ${b.down?done(b)?'Waiting to come down.':'Coming down now.':done(b)?'':`Unfinished, stage ${b.st+1} of ${S.length}.`}`,cost:'',label:b.down?done(b)?'Leave it up':'Build it up':'Take down',go:()=>{if(b.down){spare(b);pick(back)}else ask(b,()=>pick(back))}}}),{icon:'key',name:'Back to the plan',info:'',cost:'',label:'Back',go:back}])}
const rows=back=>!E().hired||!mine()||!list().length?[]:[{icon:'stick',name:'Take something down',info:'Choose a building. The crew clears it away and stacks what can be used again.',cost:'',off:!!h.inside(),label:h.inside()?'Go outside':'Choose',go:()=>pick(back)}];
// for the plan, the Town tab and Oda: how it is going
const now=b=>({icon:'stick',name:`Now: taking down ${what(b)}`,info:done(b)?'About to begin':`${b.st} of ${stages(b).length} stages still standing`,cost:'',label:'Build it up',go:()=>{spare(b);h.close()}}),tell=b=>`We are taking down ${what(b)}. ${done(b)?'We have only just begun.':`${b.st} ${b.st>1?'stages':'stage'} to go.`} What is any good goes on the pile.`;
function works(b){h.panel(cap(`taking down ${what(b)}`),tell(b).replace(/^We are[^.]*\. /,'').replace('We have','They have'),[{...now(b),name:'Leave it standing after all',info:done(b)?'Nothing has been taken off yet':'They put back what they have taken off, with new timber and stone',label:'Stop'},{icon:'key',name:'Let them get on with it',info:'',cost:'',label:'Close',go:()=>h.close()}])}

// a red rag on a pole in front of whatever is to come down
const rags=new Map();function sign(){const l=h.estate().open()?list().filter(b=>b.down&&b.st>0):[];for(const[b,m]of rags)if(!l.includes(b)){W.scene.remove(m);bin(m);rags.delete(b)}for(const b of l)if(!rags.has(b)){const k=new Kit(true),r=h.towns().SIZE[b.kind].r+.5,x=b.x+sin(b.ry+.55)*r,z=b.z+cos(b.ry+.55)*r;k.add(bend(cyl(.03,.045,2.1,7,5),v=>{v.x+=.03*sin(v.y*3)}),shade(C.wood,1.5),0,.9,0).add(bend(new T.BoxGeometry(.62,.36,.015,10,4,1),v=>{v.z+=.06*sin(v.x*9);v.y-=.12*(v.x+.31)**2}),0xa8322a,.33,1.72,0);const m=k.mesh();m.position.set(x,W.height(x,z),z);m.rotation.y=b.ry;W.scene.add(m);rags.set(b,m)}}

let slow=0;function update(dt){if(seen!==h.s().salvage||!seen)redraw();if(wreck&&h.on()!==wreck)wreck=null;if((slow-=dt)>0)return;slow=1.5;sign();for(const p of piles())if(!W.free(p.x,p.z)){const q=clearing(p,1.2);p.x=Math.round(q.x*100)/100;p.z=Math.round(q.z*100)/100;draw(p)}}
// after the two-sided menu has been used, what is left is drawn again
let using=null;const busy=p=>{using=p};function tidy(){if(using){const p=using;using=null;if(piles().includes(p))draw(p)}}
return{room:clearing,update,tidy,busy,store,leave,due,off,rows,now,tell,works,pick,ask,mark,spare,houseRow,askHouse,work,piles,look,wreck:()=>wreck?[wreck]:[],get wrecking(){return wreck},
 near:()=>{const p=h.hero(),l=[];for(const d of drawn.values())if(dist(d.m.position,p)<20)l.push(...d.e);return l},
 verb:e=>({salvage:'Look through',keepsakes:'Open',razing:'Take down'})[e.kind],
 use(e){if(e.kind==='razing')return h.act({k:'build',e,t:0,c:.3});look(e.p,e.kind==='keepsakes')}}};
