// More land for the towns that are not yours. Greywater, Thornmere and Saffra can each buy two fields beside their walls, at the price you pay
// for yours. The ruler decides; somebody of the town fetches the coins, carries them out to the sign and pays there. Then the town's own crew
// opens the old wall, builds a new stretch of it round the field, clears the trees out of it and puts up houses along a new street.
// Nothing here makes a building or a wall: towns.js and walls.js do, and ask this file what belongs to a town.
// Expand(W, h). h: towns, walls, econ, ruler(t), hour, hero, folk, find, uproot, raided, log, panel, close, save
const Expand=(()=>{
const PRICE=Land.PRICE,PEOPLE=6,TOWNS=[0,1,3],NAME=['Greywater','Thornmere','','Saffra'];
// how many days of a town's usual spending must be left in its purse after it has paid, and how many days it waits before it buys again
const SPARE=.5,WAIT=8;
// from, to: where the new wall leaves the old one and meets it again; null is the water. via: where it runs between them, with the town on its
// right-hand side, as in walls.js. at: the sign. street: laid when the field is bought. Rows are only ever added at the end
const FIELDS={0:[
  {id:'south',name:'the south field',from:[3,69],to:[30,68],via:[[-1,82],[0,95],[11,104],[25,99],[33,85]],at:[11,75],street:[[-3.5,61],[6,64.5],[11.5,72],[13.5,84],[13,94]]},
  {id:'east',name:'the east field',from:[44,58],to:null,via:[[58,61],[73,54],[83,40],[82,22],[77,10],[74,3]],at:[58.5,29.5],street:[[57,35],[63,26],[67.5,14]]}],
 1:[
  {id:'north',name:'the north field',from:[50,397],to:[14,393],via:[[54,383],[53,369],[40,360],[23,363],[12,376]],at:[27,388],street:[[17,410],[23,398],[30,384],[37,371]]},
  {id:'east',name:'the east field',from:[62,456],to:[64,401],via:[[78,453],[89,441],[94,424],[92,407],[81,397]],at:[78.5,424],street:[[45,425],[60,424],[74,421],[87,418]]}],
 3:[
  {id:'south',name:'the south field',from:[320,331],to:null,via:[[319,349],[324,366],[336,380],[354,389],[372,386],[381,379]],at:[346,352],street:[[341,361],[355,364],[367,370]]},
  {id:'north',name:'the north field',from:null,to:[327,231],via:[[377,222],[367,207],[350,201],[337,209],[330,220]],at:[350,232],street:null}]};
for(const t of TOWNS)for(const f of FIELDS[t]){f.t=t;f.poly=[...(f.from?[f.from]:[]),...f.via,...(f.to?[f.to]:[]),...(f.from&&f.to?[]:[{0:[53,4],3:f.from?[381,341]:[374,246]}[t]])]}
const inPoly=(l,x,z)=>{let on=false;for(let i=0,j=l.length-1;i<l.length;j=i++){const[a,b]=l[i],[c,d]=l[j];if((b>z)!==(d>z)&&x<(c-a)*(z-b)/(d-b)+a)on=!on}return on};
const gap=(l,x,z)=>{let m=1e9;for(let i=0;i<l.length;i++){const[a,b]=l[i],[c,d]=l[(i+1)%l.length],k=(c-a)**2+(d-b)**2,u=Math.max(0,Math.min(1,((x-a)*(c-a)+(z-b)*(d-b))/k));m=Math.min(m,Math.hypot(a+(c-a)*u-x,b+(d-b)*u-z))}return m};
const ALL=TOWNS.flatMap(t=>FIELDS[t]);

const make=(W,h)=>{
const{height}=W,{Kit,bend,box,cyl,shade,C,stoneG}=Models,sin=Math.sin,cos=Math.cos,R=Math.random,P=n=>`${Math.floor(n).toLocaleString('en-AU')} coin${Math.floor(n)===1?'':'s'}`;
// own: the fields each town has, in the order they were bought. paid: the day of the last one. carry: coins on their way to a sign
const fresh=()=>({own:[],paid:-99,carry:null,cut:{}});let S=[0,1,2,3].map(fresh),day=-1,tick=0,signs=[],stakes=[];
const own=t=>S[t]?S[t].own:[],count=t=>own(t).length,left=t=>(FIELDS[t]||[]).filter(f=>!own(t).includes(f)),has=(t,x,z)=>own(t).some(f=>inPoly(f.poly,x,z)),towns=()=>h.towns(),near=(q,d)=>Math.hypot(q.x-h.hero().x,q.z-h.hero().z)<d;
const limit=t=>towns().LIMIT+PEOPLE*count(t),purse=t=>h.econ().n.t[t].p,need=t=>PRICE+SPARE*h.econ().LAND[t].day,rules=t=>typeof Realm==='undefined'||Realm.owner(t)===t;
const boss=t=>{const f=h.ruler(t);return f?f.name.split(',')[0]:NAME[t]};

// ---- when a ruler buys. The reasons against it are what the sign says
const crowded=t=>{const s=towns().S[t];return!!s.full||s.new.length+(s.left||0)>=limit(t)-1};
function wait(t){const w=h.walls();if(!rules(t))return`${NAME[t]} has a new master, and its ruler buys no land for now.`;if(h.raided(t)||w.danger(t))return'Nobody buys land with an enemy at the gate.';
 if(count(t)&&w.left(t))return'The last field has to have its wall first.';if(!crowded(t))return`There is still room inside the walls. ${boss(t)} will buy it when the town is full.`;if(!h.econ().fed(t))return'There is not enough food for more people yet.';
 if(purse(t)<need(t))return`${NAME[t]} has ${P(purse(t))}. ${boss(t)} will buy it once there are ${P(need(t))}, so that the town can still pay its way afterwards.`;return h.econ().n.day-S[t].paid<WAIT?'They are still paying for the last one.':''}
// a town that wants a field puts its coins by for it: until then its soldiers get their pay, but no new gear and no new recruits (economy.js)
const saving=t=>left(t).length>0&&rules(t)&&crowded(t)&&!(count(t)&&h.walls().left(t));
function morning(t){// old stumps in a field are dug out a few at a time
 let n=0;for(const q of[...W.trees])if(q.gone&&!q.dug&&n<4&&has(t,q.x,q.z)&&!near(q,60)){clear(t,q);n++}
 const e=h.econ();if(e.coins&&left(t).length&&!S[t].carry&&!wait(t))send(t,left(t)[0])}
// somebody goes to the inn, where the town's purse is, and carries the price out to the sign
function send(t,f){const id={0:'maren',1:'greta',3:'zahra'}[t],p=h.walls().anyone(t);if(!p)return false;const c=S[t].carry={f,p,c:0};p.path=[];p.wait=999;
 p.errand={kind:'land',t,v:1.35,steps:[{to:()=>{const q=h.econ().trips.at(id);return q&&{x:q.x,z:q.z,r:1.6}},act:'chat',secs:4,then(){draw(c,t);if(c.c)W.held(p.m.hand,'basket')}},{to:()=>({x:f.at[0],z:f.at[1],r:1.3}),act:'pick',secs:5,then(){if(S[t].carry===c)pay(t)}}]};return true}
function draw(c,t){if(c.c)return;if(purse(t)<PRICE)return;c.c=h.econ().debit(t,PRICE)}
// the coins have reached the sign, and the land is theirs
function pay(t){const c=S[t].carry;if(!c)return;S[t].carry=null;const e=h.econ();if(c.c<PRICE-.01){if(c.c)e.credit(t,c.c);return}e.coins.send(c.c);S[t].paid=e.n.day;take(t,c.f)}
function take(t,f){if(own(t).includes(f))return;own(t).push(f);lay(f);show();towns().S[t].full=0;for(const q of W.trees)if(q.gone&&!q.dug&&inPoly(f.poly,q.x,q.z)&&!near(q,45))clear(t,q);
 h.log(`${boss(t)} has bought ${f.name} for ${NAME[t]}, for ${P(PRICE)}. The crew will move the wall out round it and build there.`,'b');h.save()}
// a tree or a stump in one of their fields comes out, roots and all. Nothing grows there again
function clear(t,q){if(q.dug||!has(t,q.x,q.z))return;h.uproot(q);const s=towns().S[t];if(s.new.length<limit(t))s.full=0}

// ---- what is seen: a sign on each field that is for sale, a new street, and stakes where the wall is going to be
function sign(f){const k=new Kit(true);k.add(bend(cyl(.06,.09,2.3,8,6),v=>{v.x+=.04*sin(v.y*3)}),C.wood,0,.95,0).add(bend(box(1.15,.6,.06,8,3,1),v=>{v.y+=.03*sin(v.x*3)}),shade(C.plank,1.25),0,1.6,.07);for(const[y,w]of[[1.75,.8],[1.62,.62],[1.48,.72]])k.add(box(w,.03,.01),0x2a1a14,0,y,.108);k.add(stoneG(.2),shade(C.stone,1),.2,0,.1).add(stoneG(.16,2),shade(C.stone,1.1),-.18,0,-.06);
 const m=k.mesh(),[x,z]=f.at,o=towns().TOWN[f.t];m.position.set(x,height(x,z),z);m.rotation.y=Math.atan2(o.x-x,o.z-z);m.far=120;W.scene.add(m);W.culled.push(m);const c=W.cell(x,z),was=W.block[c];W.block[c]=1;return{m,c,was,e:{kind:'landsale',field:f,name:`the sign for ${f.name}`,x,z,h:1.3,r:.9,reach:2.2}}}
function pegs(f){const k=new Kit(true),l=[...(f.from?[f.from]:[]),...f.via,...(f.to?[f.to]:[])],o=towns().TOWN[f.t];let n=0,x0=f.via[2][0],z0=f.via[2][1],y0=height(x0,z0);for(let i=1;i<l.length;i++){const[a,b]=l[i-1],[c,d]=l[i],q=Math.round(Math.hypot(c-a,d-b)/4);for(let j=0;j<q;j++){let x=a+(c-a)*j/q,z=b+(d-b)*j/q;const u=Math.hypot(x-o.x,z-o.z);x-=(x-o.x)/u*2.2;z-=(z-o.z)/u*2.2;if(!W.free(x,z)||W.pathDist(x,z)<2||W.stream(x,z)<3)continue;n++;k.add(bend(cyl(.045,.075,1.15,7,3),v=>{v.x+=.03*sin(v.y*4+n)}),shade(C.wood,1.35),x-x0,height(x,z)-y0+.42,z-z0,0,n).add(cyl(.068,.072,.16,9),0xd8ccb0,x-x0,height(x,z)-y0+.84,z-z0)}}
 if(!n)return null;const m=k.mesh();m.position.set(x0,y0,z0);m.far=140;W.scene.add(m);W.culled.push(m);return{m,f}}
const drop=m=>{W.scene.remove(m);const i=W.culled.indexOf(m);if(i>=0)W.culled.splice(i,1);m.traverse(q=>{if(q.isMesh)q.geometry.dispose()})};
const moving=t=>count(t)>0&&(h.walls().left(t)||!(' '+h.walls().D[t].sig+' ').includes(` ${own(t)[count(t)-1].id} `));
function show(){for(const s of signs){drop(s.m);W.block[s.c]=s.was}for(const s of stakes)drop(s.m);signs=ALL.filter(f=>!own(f.t).includes(f)).map(sign);stakes=TOWNS.filter(moving).map(t=>pegs(own(t)[count(t)-1])).filter(Boolean)}
// a street stops short of anything that was built in its way before the field was bought. cut: how many of its points that costs
const streets=new Map();
function lay(f){if(!f.street||streets.has(f))return;const cut=S[f.t].cut,known=cut[f.id]!==undefined;let l=f.street.slice(cut[f.id]||0);const s=known?[]:towns().sites().filter(b=>b.r<12);while(l.length>1&&s.some(b=>{const[[a,c],[d,e]]=l,k=(d-a)**2+(e-c)**2,u=Math.max(0,Math.min(1,((b.x-a)*(d-a)+(b.z-c)*(e-c))/k));return Math.hypot(a+(d-a)*u-b.x,c+(e-c)*u-b.z)<b.r}))l.shift();cut[f.id]=f.street.length-l.length;if(l.length>1){streets.set(f,l);W.ways.add(l)}}
// what the sign says
function read(e){const f=e.field,t=f.t,n=S[t].carry&&S[t].carry.f===f,first=left(t)[0]===f;h.panel(f.name[0].toUpperCase()+f.name.slice(1),`Land for sale to ${NAME[t]}, for ${P(PRICE)}. Room for ${PEOPLE} more people and three more guards.`,[{icon:'coins',name:rules(t)?boss(t):NAME[t],info:n?'The coins are on their way here.':first?wait(t)||'It will be bought in the morning.':`${left(t)[0].name[0].toUpperCase()+left(t)[0].name.slice(1)} comes first.`,cost:'',off:true,label:'Not yours to buy'},{icon:'key',name:'Walk on',info:'',cost:'',label:'Close',go:()=>h.close()}])}

function update(dt){if((tick-=dt)>0)return;tick=2;const e=h.econ(),n=e.n.day;if(day<0)day=n;
 for(const t of TOWNS){const s=S[t],c=s.carry;if(c&&(!c.p||c.p.gone||!c.p.errand||c.p.errand.kind!=='land')){if(c.c)pay(t);else s.carry=null}// stopped on the way: coins already drawn still get there
  if(count(t))h.walls().widen(t,own(t))}
 if(stakes.length&&stakes.some(s=>!moving(s.f.t)))show();
 if(n!==day&&h.hour()>=8&&h.hour()<15){day=n;for(const t of TOWNS)morning(t)}}
// hours slept through: whoever was carrying has arrived, and each morning has been counted
function pass(){const e=h.econ(),n=e.n.day,end=t=>{const c=S[t].carry;if(!c)return;draw(c,t);if(c.p&&c.p.errand&&c.p.errand.kind==='land'){c.p.errand=null;c.p.wait=1;W.held(c.p.m.hand)}pay(t)};for(const t of TOWNS)end(t);if(day<0)day=n;while(day<n){day++;for(const t of TOWNS){morning(t);end(t)}}for(const t of TOWNS)if(count(t))h.walls().widen(t,own(t))}
return{saving,update,pass,own,count,left,has,limit,wait,need,send,take,clear,read,show,near:()=>signs.map(s=>s.e),people:t=>PEOPLE*count(t),held:()=>S.reduce((n,s)=>n+(s.carry?s.carry.c:0),0),
 streets:t=>own(t).map(f=>streets.get(f)).filter(Boolean),
 // called by towns.js once the roads and the buildings of a saved game are back
 lay(){streets.clear();for(const t of TOWNS)for(const f of own(t))lay(f)},
 save:()=>S.map(s=>[s.own.map(f=>f.id),s.paid,s.carry&&s.carry.c?s.carry.f.id:0,s.cut]),
 load(d){S=[0,1,2,3].map(fresh);day=-1;tick=0;streets.clear();if(Array.isArray(d))d.forEach((q,t)=>{if(!FIELDS[t]||!Array.isArray(q)||!Array.isArray(q[0]))return;const pick=id=>FIELDS[t].find(f=>f.id===id);S[t].own=[...new Set(q[0].map(pick).filter(Boolean))];if(Number.isFinite(q[1]))S[t].paid=q[1];for(const f of S[t].own)if(q[3]&&q[3][f.id]>0)S[t].cut[f.id]=Math.min(9,q[3][f.id]|0);else if(q[3]&&f.id in q[3])S[t].cut[f.id]=0;const f=pick(q[2]);if(f&&!S[t].own.includes(f))S[t].carry={f,p:null,c:PRICE}})}}};
// for others. far: a camp keeps off every field, bought or not. on: is this spot on a town's new land in a saved game? Gives the town's name
return Object.assign(make,{FIELDS,PRICE,PEOPLE,far:(x,z,d)=>ALL.every(f=>!inPoly(f.poly,x,z)&&gap(f.poly,x,z)>d),on:(d,x,z)=>{if(!Array.isArray(d))return'';const f=ALL.find(f=>Array.isArray(d[f.t])&&Array.isArray(d[f.t][0])&&d[f.t][0].includes(f.id)&&inPoly(f.poly,x,z));return f?NAME[f.t]:''}})})();
