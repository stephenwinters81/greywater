// Who does what in the player's own town. There are always more places of work than people, so nobody is tied to one of them for ever: whoever has
// nothing left to do goes where the town is shortest, and comes back when there is work again. The player says what comes first. People from the
// other towns can be hired by the day for the mines and the timber yard. They walk here, sleep in a camp and take no room in the town.
// What a farmer, a miner or a yard hand actually does is in estate.js, workshops.js, mines.js and yards.js. This file only says who.
// Hands(W, h). h: life, estate, econ, mines, yards (or null), merchants, family, towns, find, route, taken, pose, lying, hero, hour, busy, talking, rep, say, log, panel, close, name, save
const Hands=(()=>{
// PAY: coins a day for somebody from another town. MOST: how many of them at once
const PAY=5,MOST=6;
const GROUPS={food:['Food','bread'],build:['Timber and stone','log'],iron:['Iron and coal','ore'],craft:['Crafts and trade','coins']};
const OF={farm:'food',bakery:'food',butcher:'food',timber:'build',clear:'build'},PLACE={clear:'clearing the land',farm:'the farm',bakery:'the bakery',market:'the market',timber:'the timber yard'};
const make=(W,h)=>{
const {min,max,floor,round,hypot,random:R}=Math,DAY=W.DAY,HOUR=DAY/24,WEIGHT=[4,2.4,1.5,1];
const folk=id=>h.life().folk.find(f=>f.id===id),X=()=>h.estate(),who=()=>X().E.who,want=id=>who().find(w=>w[0]===id),gap=(a,b)=>hypot(a.x-b.x,a.z-b.z),near=(q,d)=>gap(q,h.hero())<d,first=f=>f.name.replace(/^Old /,'').split(/[ ,]/)[0],open=()=>X().open(),clamp=W.clamp,END=['Goodbye.',0],Cap=s=>s[0].toUpperCase()+s.slice(1),many=(n,a,b=a+'s')=>`${n} ${n===1?a:b}`;
// on: people move by themselves. main: the work each calls their own. fixed: told to do that and nothing else. rest: told to leave their work, until this day.
// since: when they began what they do now. moves: people on their way from one to another. hired: {id, key, st, ate, thin}
let old=0,on=1,order=Object.keys(GROUPS),main={},fixed=new Set(),rest=new Map(),since={},moves=[],hired=[],now=0,own=0;
const today=()=>h.econ().n.day,Y=()=>h.yards(),camps=()=>h.mines().camps.filter(c=>c.t===2),lode=c=>h.mines().LODES[c.l],keyOf=c=>'mine:'+lode(c).id,campOf=k=>camps().find(c=>keyOf(c)===k);

// ---- every place of work in the town: how many it wants, who is there, and how badly the town needs what it makes, from 0 to 1
function shop(k){const c=X().craft;if(k==='butcher')return clamp(1-c.cuts()/8,.05,1);const w=c.of(k),S=c.SHOP[k];if(!w||!S)return .4;if(w.goods>S.cap-(k==='candles'?3:1))return .03;
 // a smith with no ore and nowhere to get any is no use at the forge
 if(k==='smithy'&&w.raw<1&&h.mines().shortOf())return .05;return .35+.65*(1-w.goods/S.cap)}
function short(k){const e=X(),S=e.E.stock,few=h.econ().food(2)<1;if(k==='farm'){const c=e.land.most('veg');return S.veg>c-6?.05:max(few?.9:.2,1-S.veg/c)}if(k==='bakery'){const c=e.land.most('bread');return S.bread>c-4?.05:max(few?.9:.2,1-S.bread/c)}
 if(k==='market')return S.veg+S.bread<1?.1:.4;if(k==='clear')return h.clearing().short();if(k==='timber')return Y()?clamp(+Y().short()||0,0,1):.4;return shop(k)}
function pitShort(c){const m=h.mines(),o=m.lodes[c.l],y=m.yard;if(c.dig!=='stone'&&(c.dig==='ore'?o.spent:o.coal<1))return 0;if(c.st<1)return .8;if(c.heap[c.dig]>=22||y[c.dig]>=58)return .05;
 if(c.dig==='ore'&&X().built('smithy').length&&X().craft.of('smithy').raw+y.ore<2)return 1;return clamp(1-y[c.dig]/30,.1,1)}
function posts(){const e=X(),l=[];for(const k in e.trades){const n=e.built(k).length*(e.KINDS[k]&&e.KINDS[k].hands||1);if(!n)continue;const y=k==='timber'&&Y()&&Y().posts().find(p=>p.key===k);l.push({key:k,k,group:OF[k]||'craft',name:PLACE[k]||e.trades[k][1],job:e.trades[k][0],want:y?y.want:n,who:[...new Set([...(y?y.who:[]),...e.workers(k)])],short:short(k),hire:k==='timber'&&!!Y()})}
 for(const c of camps())l.push({key:keyOf(c),c,group:c.dig==='stone'?'build':'iron',name:`the mine at ${lode(c).name}`,job:'miner',want:3,who:[...c.who],short:pitShort(c),far:1,hire:true});
 for(const m of moves){const p=l.find(p=>p.key===m.to);if(p&&!p.who.includes(m.id))p.who.push(m.id);for(const q of l)if(q!==p)q.who=q.who.filter(i=>i!==m.id)}
 for(const p of l)p.v=WEIGHT[order.indexOf(p.group)]*(.12+p.short);return l}
const at=(id,l=posts())=>l.find(p=>p.who.includes(id))||null;
// what one more person there is worth, and what is lost when one leaves
const more=p=>p.v*.8**p.who.length,less=p=>p.v*.8**max(0,p.who.length-1);

// ---- who may be moved. Hired staff, traders on the road, soldiers and anybody the player has told to stay put are left alone
const settled=f=>f&&!f.gone&&f.town===2&&f.kind==='folk'&&!f.child&&!f.passing&&!f.pack&&!f.away&&!f.watch&&!f.staff&&!f.ruler&&!f.law&&!f.desk&&!f.clerk&&!h.merchants().holder(f.id),
 loose=f=>!!(on&&settled(f)&&want(f.id)&&!fixed.has(f.id)&&!moves.some(m=>m.id===f.id));
const resting=id=>rest.has(id)&&rest.get(id)>=today();
const awake=f=>!f.bed&&!f.guest&&!f.hidden&&!(f.down>0)&&!(f.flee>0)&&!(f.fall>0)&&h.talking()!==f;
// somebody always stays at home for the errands: shopping, the firewood, the wages
const keep=()=>who().length>=6?1:0;
function think(night){if(!on||!open())return false;const q=h.hour();if(!night&&(q<6.3||q>16.5)||moves.length>1)return false;const l=posts(),pool=who().map(w=>folk(w[0])).filter(loose),none=pool.filter(f=>!at(f.id,l)&&!resting(f.id)&&(night||awake(f)));
 const empty=l.filter(p=>p.who.length<p.want&&p.short>.08&&!(p.far&&!night&&q>13.5)).sort((a,b)=>more(b)-more(a));
 for(const p of empty){const like=f=>(main[f.id]===p.key?0:main[f.id]?500:200)+(near(p.c||f,1e9)?gap(f,p.c||f):0);
  if(none.length>(p.group==='food'&&!p.who.length?0:keep())){go(none.sort((a,b)=>like(a)-like(b))[0],p,night);return true}
  // nobody is free, so somebody whose own work can wait
  let best=null,bv=1e9;for(const f of pool){const o=at(f.id,l);if(!o||o===p||!night&&!awake(f)||now-(since[f.id]??-1e9)<HOUR*(o.far?22:3))continue;const v=less(o)*(main[f.id]===o.key?1.6:1.35)*(main[f.id]===p.key?.75:1);if(v<more(p)&&v<bv){bv=v;best=f}}
  if(best){go(best,p,night);return true}}
 return false}
function go(f,p,night){const l=at(f.id);if(near(f,45)&&!night)h.log(l?`${first(f)} leaves ${l.name} for now, and goes to help at ${p.name}.`:`${first(f)} goes to work at ${p.name}.`,'b');moves.push({id:f.id,to:p.key,t:0});if(night)for(let i=0;i<4;i++)step(1,true)}

// ---- from one place to the other. They finish what they have in their hands first
function leave(f,p){if(p.c)h.mines().dismiss(p.c,f.id);else if(p.k==='timber'&&Y())Y().dismiss('timber',f.id);else if(!f.toil&&!f.haul)X().dismiss(f)}
function enter(f,k){const c=k.startsWith('mine:')&&campOf(k);since[f.id]=now;if(c){if(c.who.length<3&&!c.who.includes(f.id))c.who.push(f.id)}else if(X().trades[k]&&X().openings().includes(k)){own=1;try{X().employ(f,k)}finally{own=0}}main[f.id]||=k;h.save()}
const raw=id=>{const w=want(id),c=camps().find(c=>c.who.includes(id));if(c)return{c};if(w&&w[1])return{k:Object.keys(X().trades).find(k=>X().trades[k][0]===w[1])};return null};
function step(s,night){moves=moves.filter(m=>{const f=folk(m.id);m.t+=s;if(!settled(f)||!want(m.id)||m.t>HOUR*10)return false;const p=raw(m.id);if(p){if(night&&f.toil){f.toil=null}leave(f,p);return true}if(f.pit||f.yd||f.cl||f.haul||f.toil)return true;enter(f,m.to);return false})}

// ---- what the player says goes. chosen: somebody was given work by name. told: they were sent to a mine or on the road. idle: told to leave their work
function chosen(f,k){if(own||f.hired)return;main[f.id]=k;fixed.delete(f.id);rest.delete(f.id);since[f.id]=now;moves=moves.filter(m=>m.id!==f.id)}
function told(f,k){moves=moves.filter(m=>m.id!==f.id);rest.delete(f.id);const w=want(f.id),c=camps().find(c=>c.who.includes(f.id));if(w&&w[1])X().dismiss(f);if(c&&keyOf(c)!==k)h.mines().dismiss(c,f.id);if(k){main[f.id]=k;fixed.add(f.id)}since[f.id]=now}
function idle(f){moves=moves.filter(m=>m.id!==f.id);delete main[f.id];fixed.delete(f.id);rest.set(f.id,today()+1)}

// ---- people from the other towns, by the day. Real people, who are missed at home for as long as they are here
const hostile=t=>typeof Pacts!=='undefined'&&Pacts.hostile(typeof Realm==='undefined'?t:Realm.owner(t),2),SOME=['wil','gil','nan','osric','colm','linnet'],TOWN=t=>h.towns().TOWN[t];
const could=f=>f.kind==='folk'&&[0,1,3].includes(f.town||0)&&!f.gone&&!f.child&&!f.kid&&!f.hired&&!f.watch&&!f.passing&&!f.asks&&!f.off_&&!f.staff&&!f.keep&&!f.serve&&!f.ruler&&!f.enemy&&!f.levy&&!f.law&&!f.clerk&&(f.newcomer||SOME.includes(f.id))&&!hostile(f.town||0)&&h.rep(f.town||0)>=0&&h.family().with(f).length<2&&!f.ride&&!f.place&&!f.crew&&!f.lead&&!f.pack&&!f.away&&!f.haul&&!f.pit&&!f.yd&&!h.busy(f);
const spotOf=k=>{const c=campOf(k);if(c)return c;const b=X().built('timber')[0];return b||X().DOOR};
const ready=k=>{const p=spotOf(k);return h.life().folk.filter(could).sort((a,b)=>gap(a,p)-gap(b,p))};
function hire(k){const p=posts().find(p=>p.key===k),f=ready(k)[0];if(!p||!p.hire||p.who.length>=p.want||hired.length>=MOST||!f||X().E.purse<PAY)return null;h.econ().payone(f);const o={id:f.id,key:k,st:'come',ate:today(),thin:0};f.hired=o;hired.push(o);since[f.id]=now;if(p.c)p.c.who.push(f.id);
 h.log(`${first(f)} from ${TOWN(f.town||0).name} is coming to work at ${p.name}, for ${PAY} coins a day.`,'g');h.save();return f}
// the road, a stretch at a time: see trips.js
function walk(f,to,then){const l=h.route({x:f.x,z:f.z},{x:to.x,z:to.z});f.errand={kind:'hired',v:1.5,steps:[...l.map(p=>({x:p.x,z:p.z,r:1.6})),{x:to.x,z:to.z,r:.8,secs:.5,then}]};f.path=[];f.wait=999}
function sendHome(id,why){const o=hired.find(o=>o.id===id),f=folk(id);if(!o||o.st==='home')return;if(!f){hired=hired.filter(q=>q!==o);return}o.st='home';o.t=0;const c=campOf(o.key);if(c&&c.who.includes(id))h.mines().dismiss(c,id);else if(Y()&&o.key==='timber')Y().dismiss('timber',id);if(why)h.log(`${first(f)} is going home to ${TOWN(f.town||0).name}${why}.`,'r');h.save()}
function part(o,f){h.econ().payone(f);delete h.econ().n.owe[f.id];f.hired=null;hired=hired.filter(q=>q!==o);const j=f.jobs[f.ji=0];f.busy=0;walk(f,{x:j[0],z:j[1]},()=>{})}
// one meal a day, out of their own pocket, from the stalls
function meal(f,n=1){let got=0;for(let i=0;i<n;i++){const S=X().E.stock,k=S.veg>S.bread?'veg':'bread';if(!X().sell(k,p=>h.econ().take(f,p)))break;got++}return got}
function look(o,s,night){const f=folk(o.id);if(!f||f.gone||f.watch){hired=hired.filter(q=>q!==o);if(f)f.hired=null;return}
 // they liked it here, and stayed
 if(f.town===2){f.hired=null;hired=hired.filter(q=>q!==o);since[f.id]=now;main[f.id]=o.key;if(o.key==='timber'&&Y()&&!raw(f.id)){Y().dismiss('timber',f.id);moves.push({id:f.id,to:o.key,t:0})}return}
 if(o.st==='home'){if((o.t+=s)>4&&!f.pit&&!f.yd)part(o,f);return}
 const p=posts().find(p=>p.key===o.key);if(!p)return sendHome(o.id,', because the work here is gone');if(hostile(f.town||0))return sendHome(o.id,', because there is bad blood between our towns');
 if((h.econ().n.owe[o.id]||0)>=PAY*3)return sendHome(o.id,', because nobody has paid them');
 if(p.c){if(!p.c.who.includes(o.id))return sendHome(o.id);if(o.st==='come'&&f.pit&&f.pit.st!=='go')o.st='work'}// they finish what they are doing at home, and then set out
 else if(o.st==='come'){if(!o.go){if(h.econ().trips.free(f)&&f.x<900){o.go=1;walk(f,beside(tentAt()),()=>{o.st='work'})}}else if(!f.errand||!f.errand.steps){if(night){const b=beside(tentAt());f.x=b.x;f.z=b.z;o.st='work'}else o.go=0}}
 else if(!p.who.includes(o.id)&&!f.errand?.steps){f.errand=null;Y().send('timber',f)}
 // the cart brings the miners' food back with it. Yard hands walk to the stalls themselves
 const due=today()-o.ate,q=h.hour();if(due>0&&o.st==='work'){let n=-1;if(night)n=meal(f,1);else if(p.c){const d=folk(p.c.cart.by);if(d&&d.pit&&(d.pit.st==='yard'||d.pit.st==='drop'))n=meal(f,min(3,due))}else if(q>17.6&&q<17.95&&!f.yd&&!f.errand?.steps){const m=X().built('market')[0];if(m){const e=W.free(m.x,m.z+3)?{x:m.x,z:m.z+3}:beside(m,3);o.ate=today();walk(f,e,()=>{o.thin=meal(f)?0:o.thin+1})}else n=0}
  if(n>=0){o.ate=today();o.thin=n?0:o.thin+1}else if(due>3){o.ate=today();o.thin++}}
 if(o.thin>2)sendHome(o.id,', because there is nothing to eat here')}

// ---- their camp by the town, for those who do not sleep at a mine: a tent and a fire on open ground near the yard
let tent=null;const T=THREE;
const beside=(p,r=2.6)=>{for(let k=0;k<5;k++)for(let a=0;a<6.3;a+=.6){const x=p.x+Math.sin(a+(p.ry||0))*(r+k*.6),z=p.z+Math.cos(a+(p.ry||0))*(r+k*.6);if(W.free(x,z))return{x,z}}return{x:p.x,z:p.z}};
const world=(o,x,z)=>({x:o.x+x*Math.cos(o.ry)+z*Math.sin(o.ry),z:o.z-x*Math.sin(o.ry)+z*Math.cos(o.ry)});
function tentAt(){if(tent)return tent;const b=spotOf('timber');for(let d=7;d<44;d+=1.5)for(let a=0;a<6.28;a+=.35){const x=b.x+Math.sin(a)*d,z=b.z+Math.cos(a)*d;if(W.pathDist(x,z)<3.5||W.stream(x,z)<6||h.taken(x,z,3.6)||X().land.kept(x,z,3))continue;let ok=1,lo=99,hi=-99;for(let i=-3;i<=3&&ok;i++)for(let j=-3;j<=3&&ok;j++){if(!W.free(x+i,z+j))ok=0;const y=W.height(x+i,z+j);lo=min(lo,y);hi=max(hi,y)}if(!ok||hi-lo>1.4)continue;return tent={x,z,ry:Math.atan2(b.x-x,b.z-z),cells:[],g:null}}const p=beside(b,9);return tent={...p,ry:0,cells:[],g:null}}
const camping=()=>hired.some(o=>o.key==='timber'&&o.st!=='home');
function pitch(){const p=tentAt();if(p.g)return;const {Kit,cyl,stoneG,shade,C}=Models,g=p.g=new T.Group(),set=(m,x,z)=>{const q=world(p,x,z);m.position.set(q.x,W.height(q.x,q.z),q.z);m.rotation.y=p.ry;g.add(m)};set(Camps.leanTo(0x7a6a58,3),0,-1.6);const k=new Kit(true);for(let i=0;i<9;i++)k.add(stoneG(.17),shade(C.stone,.8+(i%4)*.1),Math.sin(i*.7)*.5,.03,Math.cos(i*.7)*.5,0,i);for(let i=0;i<4;i++)k.add(cyl(.04,.06,.7,7),0x2c1f1e,Math.cos(i*1.6)*.14,.17,Math.sin(i*1.6)*.14,Math.PI/2-.55,-i*1.6+Math.PI/2,0);set(k.mesh(),0,1.5);W.scene.add(g);
 const u=h.hero();for(const[x,z]of[[-1.2,-1.9],[0,-1.9],[1.2,-1.9],[0,1.5]]){const q=world(p,x,z),c=W.cell(q.x,q.z);if(!W.block[c]&&c!==W.cell(u.x,u.z)){W.block[c]=1;p.cells.push(c)}}const q=world(p,0,1.5),n=W.flames.length;W.flame(q.x,W.height(q.x,q.z)+.13,q.z,.8);p.fire=W.flames[n]}
function strike(){const p=tent;tent=null;if(!p||!p.g)return;W.scene.remove(p.g);p.g.traverse(o=>{if(o.isMesh)o.geometry.dispose()});for(const c of p.cells)W.block[c]=0;const f=p.fire;if(f){f.g&&W.scene.remove(f.g);f.halo&&W.scene.remove(f.halo);const i=W.flames.indexOf(f);if(i>=0)W.flames.splice(i,1)}}
function show(){if(!camping()){if(tent&&(!tent.g||!near(tent,60)))strike();return}const p=tentAt();if(!p.g&&near(p,110))pitch();if(p.g){const v=near(p,110),q=h.hour(),f=p.fire;p.g.visible=v;if(f){f.on=v&&(q>17||q<7.5);if(f.g)f.g.visible=f.on;if(f.halo)f.halo.visible=f.on}}}
// called for each person in turn. True: a hired hand from another town with nothing to do just now, by the fire or asleep in the tent
function visit(f,dt,talk){const o=f.hired;if(!o||o.key!=='timber'||o.st==='come'||f.pit||f.yd||f.errand&&f.errand.steps||f.down>0||f.flee>0)return false;const p=tentAt(),i=hired.filter(q=>q.key==='timber').indexOf(o),q=h.hour(),see=near(f,80),night=q<6||q>20.8;f.errand='hired';f.t+=dt;f.hidden=false;f.m.root.visible=see;const pose=(act,x)=>{if(see)h.pose(f.m,f.x,f.z,f.face,dt,{t:f.t,act,...x})};if(talk){f.face=Math.atan2(h.hero().x-f.x,h.hero().z-f.z);pose('chat',{look:h.hero()});return true}
 const seat=world(p,i%2?1.3:-1.3,i>1?2.6:1.6),bed=world(p,[-.75,.75,0][i%3],-2.2),door=world(p,0,.1),to=night?door:seat;
 if(night&&f.abed_){f.x=bed.x;f.z=bed.z;f.face=p.ry;if(see&&f.m.soon())h.pose(f.m,f.x,f.z,f.face,dt,{act:'abed',abed:h.lying(.15),t:f.t,near:true,turn:60,y:W.ground(bed.x,bed.z)});return true}if(f.abed_){f.abed_=0;f.x=door.x;f.z=door.z;f.path=[]}
 if(gap(f,to)>1){if(!see){f.x=to.x;f.z=to.z}else{if(!f.path.length)f.path=h.find(to.x,to.z,.5,f.x,f.z);if(f.path.length){h.life().walk(f,dt,1.35);pose('');return true}f.x=to.x;f.z=to.z}}
 f.path=[];if(night){f.abed_=1;return true}const c=world(p,0,1.5);f.face=Math.atan2(c.x-f.x,c.z-f.z);pose('stand');return true}

// ---- every second, and while the player sleeps
let tick=0,wait=20;function update(dt){if((tick+=dt)<1)return;const s=tick;tick=0;now+=s;if(!open())return;if(old){old=0;for(const c of camps())for(const id of c.who){main[id]=keyOf(c);fixed.add(id)}}for(const o of[...hired])look(o,s);show();step(s);if((wait-=s)<0){wait=18;think()}}
// after a night's sleep people begin where they are needed
function pass(sec){now+=sec;if(!open())return;for(const o of[...hired])look(o,sec,true);for(const id of Object.keys(main))if(!folk(id))delete main[id];step(1,true);for(let i=0;i<6&&think(true);i++);wait=20}

// ---- what the player hears and sets
const free=()=>posts().reduce((n,p)=>n+max(0,p.want-p.who.length),0),unposted=l=>who().map(w=>folk(w[0])).filter(f=>settled(f)&&!at(f.id,l));
const says=(p)=>`${Cap(p.name)}: ${p.who.length} of ${p.want}`;
const helps=f=>{const p=at(f.id),m=main[f.id];return p&&m&&m!==p.key?posts().find(q=>q.key===m):null};
function set(k,d=-1){const i=order.indexOf(k),j=i+d;if(i<0||j<0||j>=order.length)return;[order[i],order[j]]=[order[j],order[i]];wait=2;h.save()}
const bye={icon:'key',name:'That is all',info:'',cost:'',label:'Close',go:()=>h.close()},back=f=>({icon:'key',name:'Back',info:'',cost:'',label:'Back',go:f});
function panel(from){const again=()=>panel(from),l=posts(),n=l.reduce((n,p)=>n+p.want,0),e=free(),u=unposted(l).length;
 h.panel('Who does what',`${many(n,'place')} of work, and ${e?`${e} of them ${e===1?'is':'are'} empty`:'all of them are filled'}. ${u?`${many(u,'person','people')} ${u===1?'has':'have'} no work of their own.`:'Everybody has work.'} ${on?'People go where the town is shortest, and what stands first here comes first.':'People keep the work you gave them, whatever happens.'}`,[
  ...order.map((k,i)=>{const p=l.filter(p=>p.group===k);return{icon:GROUPS[k][1],name:`${i+1}. ${GROUPS[k][0]}`,info:p.length?p.map(says).join('. ')+'.':'Nothing here yet.',cost:'',off:!i,label:i?'Move up':'First',go(){set(k);again()}}}),
  {icon:'house',name:'People help each other out',info:on?'Whoever has nothing left to do goes to help somewhere else, and comes back later.':'Nobody changes work unless you say so.',cost:'',label:on?'Switch off':'Switch on',go(){on=on?0:1;moves=[];h.save();again()}},
  {icon:'coins',name:'Day labourers',info:`People from the other towns who dig or cut timber for you. ${hired.length?`${hired.length} here now.`:'None here now.'}`,cost:`<em>${PAY} coins a day each</em>`,label:'Choose',go:()=>labour(again)},from?back(from):bye])}
function labour(from){const again=()=>labour(from),l=posts().filter(p=>p.hire),rows=[];
 for(const p of l){const r=ready(p.key).length,room=p.want-p.who.length,why=room<1?'Every place there is filled.':hired.length>=MOST?`${MOST} labourers are as many as Oda can keep an eye on.`:!r?'Nobody in the other towns is free just now.':X().E.purse<PAY?'There is no money to pay them.':`${p.who.length} of ${p.want} places filled. ${many(r,'person','people')} could come.`;rows.push({icon:p.c?'pick':'log',name:Cap(p.name),info:why,cost:`<em class="${X().E.purse>=PAY?'ok':'no'}">${PAY} coins a day</em>`,off:room<1||hired.length>=MOST||!r||X().E.purse<PAY,label:'Hire one',go(){hire(p.key);again()}})}
 for(const o of hired){const f=folk(o.id);if(f)rows.push({icon:'house',name:first(f),info:`From ${TOWN(f.town||0).name}. ${o.st==='come'?'On the road here.':o.st==='home'?'Going home.':`Works at ${(posts().find(p=>p.key===o.key)||{name:'nothing'}).name}.`}`,cost:'',off:o.st==='home',label:'Send home',go(){sendHome(o.id);again()}})}
 h.panel('Day labourers',l.length?'They walk here, sleep in a camp and take no room in your town. They are paid from the town’s purse, buy their food at your market, and go home when they are not paid or not fed. While they are here, their own town has to do without them.':'They dig in mines and work in timber yards. You have neither yet.',[...rows,back(from||(()=>panel()))])}
const row=from=>({icon:'pick',name:'Who does what',info:`What the town works on first, and labourers from outside. ${free()?`${many(free(),'place')} of work ${free()===1?'is':'are'} empty.`:'Every place of work is filled.'}`,cost:'',label:'Choose',go:()=>panel(from)});
function offers(id){if(!open())return[];const f=folk(id);if(!f)return[];if(id==='oda')return X().E.hired?[['Who should be working on what?',()=>panel()]]:[];
 if(f.hired)return f.hired.st==='home'?[]:[['How are you finding the work?',()=>h.say(f.hired.st==='come'?`I have not started yet. ${PAY} coins a day, they said.`:f.hired.thin?'Hungry work, and nothing on the stalls to buy. I will not stay long like this.':`${PAY} coins a day and a tent. I have had worse. ${TOWN(f.town||0).name} will have to manage without me for a while.`,[END])],['Thank you, that is all. You can go home.',()=>{sendHome(id);h.say('Then I will pack my things. You know where to find me.',[END])}]];
 const p=want(id)&&settled(f)&&at(id);if(!p||!on)return[];
 return[fixed.has(id)?['You can help elsewhere too, when there is need.',()=>{fixed.delete(id);h.save();h.say('Good. I like a change now and then.',[END])}]:[`Stay at ${p.name}, and do nothing else.`,()=>{fixed.add(id);main[id]=p.key;h.save();h.say('Then nobody will get me away from here.',[END])}],...(helps(f)?[['Is this not somebody else’s work?',()=>h.say(`It was quiet at ${helps(f).name}, and they were short of people here. I will go back when I am needed.`,[END])]]:[])]}
function page(){if(!open())return'';const l=posts();if(!l.length)return'';const line=p=>`${Cap(p.name)}: ${p.who.length?p.who.map(folk).filter(Boolean).map(f=>first(f)+(f.hired?' (labourer)':'')).join(', '):'nobody'}${p.who.length<p.want?`, room for ${p.want-p.who.length} more`:''}`;
 return`<div class="town"><h3>Who does what</h3>${order.map(k=>[k,l.filter(p=>p.group===k)]).filter(q=>q[1].length).map(([k,q])=>`<p><b>${GROUPS[k][0]}</b><br>${q.map(line).join('<br>')}</p>`).join('')}<p>${on?'People go where the town is shortest. Ask Oda to change what comes first.':'People keep the work you gave them.'}</p></div>`}

// ---- saving
const save=()=>({on,order:[...order],main:{...main},fixed:[...fixed],rest:[...rest],hired:hired.map(o=>[o.id,o.key,o.st,o.ate,o.thin])});
// before the mines are loaded, because a miner from another town is only let in if they are known to be hired
function load(d){strike();for(const f of h.life().folk)if(f.hired!==undefined){if(f.hired&&f.errand){f.errand=null;f.path=[]}f.hired=undefined;f.abed_=0}d=d&&typeof d==='object'?d:{};on=d.on===0?0:1;const g=Object.keys(GROUPS),o=(Array.isArray(d.order)?d.order:[]).filter((k,i,a)=>g.includes(k)&&a.indexOf(k)===i);order=[...o,...g.filter(k=>!o.includes(k))];
 const str=l=>(Array.isArray(l)?l:[]).filter(i=>typeof i==='string');main={};for(const k in d.main||{})if(typeof d.main[k]==='string')main[k]=d.main[k];fixed=new Set(str(d.fixed));rest=new Map((Array.isArray(d.rest)?d.rest:[]).filter(q=>Array.isArray(q)&&Number.isFinite(q[1])));since={};moves=[];now=0;wait=20;hired=[];old=d.order?0:1;
 // from before this was here: whatever people do now is their own work, and miners were sent by name
 if(!d.order){for(const[id,j]of who()){const k=j&&Object.keys(X().trades).find(k=>X().trades[k][0]===j);if(k)main[id]=k}}
 if(open())for(const q of Array.isArray(d.hired)?d.hired:[]){if(!Array.isArray(q)||hired.length>=MOST)continue;const f=folk(q[0]);if(!f||f.town===2||f.child||f.watch||hired.some(o=>o.id===f.id)||typeof q[1]!=='string')continue;const o={id:f.id,key:q[1],st:['come','work','home'].includes(q[2])?q[2]:'work',ate:Number.isFinite(q[3])?q[3]:0,thin:clamp(q[4]|0,0,3),t:0};if(o.st==='home')continue;f.hired=o;hired.push(o);if(o.key==='timber'){const b=beside(tentAt());f.x=b.x;f.z=b.z;f.path=[];o.st='work'}}}
return{PAY,MOST,posts,at,think,step,update,pass,visit,chosen,told,idle,loose,hire,sendHome,ready,panel,labour,row,offers,page,save,load,set,helps,
 // for others: is this person working somewhere that is not in the estate's own list, and how many places like that are empty
 busy:id=>camps().some(c=>c.who.includes(id))||moves.some(m=>m.id===id),wanted:()=>posts().reduce((n,p)=>n+(p.c&&p.short>.2?max(0,2-p.who.length):0),0),
 get on(){return!!on},set on(v){on=v?1:0},get order(){return order},get hired(){return hired},get moves(){return moves},get main(){return main},get fixed(){return fixed},get tent(){return tent}}};
return Object.assign(make,{PAY,MOST})})();
