// The defences of each town. Where its wall runs, how much of it stands, its gates, and what the town puts aside for soldiers.
// The shapes are in ramparts.js, the room inside a gate tower in gatehouse.js. The builders in towns.js do the work: this file tells them
// which piece is next and what it needs. A gate stands open all day and all night. It is shut only when somebody is coming to do harm, and only
// if there is a whole wall for it to be a gate in. Nobody friendly is ever locked in or out.
// Towns: 0 Greywater, 1 Thornmere, 2 the player's own, 3 Saffra.
const Walls=(()=>{
const LEVY=[['Tobin Rask','m'],['Hester Vole','f'],['Corwin Pike','m'],['Maude Sterry','f'],['Eskil Brandt','m'],['Sigrid Moen','f'],['Halvor Rusk','m'],['Astrid Kell','f'],['Ned Tarrow','m'],['Phoebe Garth','f'],['Osric Lamb','m'],['Wynn Aldous','f'],['Zayd Qasim','m'],['Rania Farouk','f'],['Basil Nouri','m'],['Salma Idris','f'],['Jonas Fell','m'],['Marit Hale','f'],['Anders Roe','m'],['Elin Marsh','f'],['Colm Hester','m'],['Birgit Lowe','f'],['Rufus Dane','m'],['Tove Barrow','f']];
// everybody who comes after the first twenty-four: sixty more for each town. Number n belongs to town n % 4
{const V=[['Alder','Bertram','Cuthred','Edmer','Garrod','Hewel','Lambert','Oswald','Ranulf','Wystan'],['Aldith','Brida','Edlyn','Gisela','Hawis','Isolde','Mildred','Odile','Rosamund','Winifred'],['Ash','Barley','Croft','Dunn','Fenner','Gorse','Heath','Lark','Moss','Penn','Quarry','Rowe','Slade','Thorne','Wold']],S=[['Adil','Bilal','Faris','Hamid','Karim','Nadir','Omar','Rafiq','Tariq','Yusuf'],['Amal','Basma','Farah','Huda','Layla','Mariam','Noor','Rima','Samira','Yasmin'],['Abadi','Bakri','Darwish','Fayed','Ghanem','Haddad','Issa','Jaber','Khalil','Mansur','Najjar','Rahal','Saleh','Taha','Zaman']];
for(let i=0;i<240;i++){const t=i%4,k=i>>2,A=t===3?S:V,g=(k+t)%2;LEVY.push([`${A[g][(k*3+t*2+(k/10|0))%10]} ${A[2][(k*7+t*4)%15]}`,g?'f':'m'])}}
const homeOf=i=>i<24?i>>2:i%4;
const SAY=['They gave me a helmet and a bed. I had neither before.','The wall does most of the work. I just stand near it.','Two coins a day, and soup.','I can see the road from up there. It is mostly road.'];
const ASKED=['Yes? The gate is open, you know.','Good day. Mind the step in the gateway.','All quiet. I like it that way.'];
LEVY.forEach(([n,g],i)=>{const id='levy'+i;BIO[id]=`Took the ${['Greywater','Thornmere','','Saffra'][homeOf(i)]||'town’s'} watch’s pay not long ago, when the town put coins aside for more soldiers. New to the work, and proud of it.`;HELLO[id]=()=>ASKED[Math.random()*3|0];CASTING[id]=[g==='f'?['bf_emma','bf_isabella'][i&1]:['bm_lewis','bm_fable'][i>>1&1],.96+i%5*.02];VOICES[id]=[['airy','rounded','glassy','buttery'][i%4],g==='f'?1.05:.9,.9,i%6]});

return(W,h)=>{ // h: hero, folk, life, find, towns, econ, estate, barracks, nights, raids, seats, home, hour, log, panel, close, count, take, give, name, save, snd, puff, thud, through, trust, sfx
const PI=Math.PI,R=Math.random,{sin,cos,hypot,atan2,abs,min,max,round,floor,ceil}=Math,{scene,height,clamp}=W,{HALF,OFF,SIDE,STYLE}=Ramparts,T4=[0,1,2,3],NAME=t=>t===2?(h.estate().E.name||'Your town'):['Greywater','Thornmere','','Saffra'][t];
const dist=(a,b)=>hypot(a.x-b.x,a.z-b.z),near=(q,d)=>dist(q,h.hero())<d,r2=v=>round(v*100)/100,r1=v=>round(v*10)/10,realm=()=>typeof Realm==='undefined'?null:Realm,P=n=>`${n} coin${n===1?'':'s'}`;
const at=(o,x,z)=>{const c=cos(o.ry),s=sin(o.ry);return{x:o.x+x*c+z*s,z:o.z-x*s+z*c}};

// ---- where the walls run. Drawn by hand between water and water, always with the town on the right-hand side, then pushed out round whatever stands there
const LINE={0:[[[-52,3],[-51,14],[-57,24],[-62,35],[-62,47],[-54,57],[-41,62],[-25,66],[-9,68],[12,69],[30,68],[42,60],[50,50],[53,40],[52.5,31],[53,18],[53,4]],[[5,2.5],[3.6,6.4],[0,7.4],[-3.6,6.4],[-5,2.5]]],
 1:[[[8,454],[18,460],[40,463],[62,456],[74,436],[74,412],[60,398],[35,395],[14,393],[4,402],[-3,418]]],
 3:[[[374,246],[360,241],[350,238],[342,231],[331,229],[320,235],[314,247],[309,262],[304,276],[302,290],[304,306],[313,324],[326,338],[343,346],[362,346],[381,341]],[[378,299],[373.5,298],[372,293],[373.5,288],[378,287]]]};
const LONG=9;// about how many metres to a piece
const wet=(x,z)=>W.stream(x,z)<.4||W.POOLS.some(p=>W.shore(p,x,z)<-.7);
const lens=l=>{const a=[0];for(let i=1;i<l.length;i++)a.push(a[i-1]+hypot(l[i][0]-l[i-1][0],l[i][1]-l[i-1][1]));return a};
function even(l,step){const q=new THREE.CatmullRomCurve3(l.map(([x,z])=>new THREE.Vector3(x,0,z)),false,'centripetal'),n=max(1,round(q.getLength()/step));q.arcLengthDivisions=l.length*24;q.updateArcLengths();return q.getSpacedPoints(n).map(p=>[p.x,p.z])}
const inPoly=(l,x,z)=>{let on=false;for(let i=0,j=l.length-1;i<l.length;j=i++){const[a,b]=l[i],[c,d]=l[j];if((b>z)!==(d>z)&&x<(c-a)*(z-b)/(d-b)+a)on=!on}return on};
// the edge of the player's land, which can grow. The land itself says where it is, once it knows how
function edge(){const e=h.estate(),L=e.LAND;let l=null;try{const o=e.land&&e.land.outline&&e.land.outline(72,2.2);if(Array.isArray(o)&&o.length>8)l=o.map(p=>Array.isArray(p)?[p[0],p[1]]:[p.x,p.z])}catch(x){l=null}
 l||=Array.from({length:72},(_,i)=>{const a=i/72*2*PI;return[L.x-cos(a)*(L.r+2.2),L.z+sin(a)*(L.r+2.2)]});let s=0;l.forEach((p,i)=>{const q=l[(i+1)%l.length];s+=p[0]*q[1]-q[0]*p[1]});return s>0?l.reverse():l}
function inTheWay(t,far=90){const c=h.towns().TOWN[t],o=[...h.towns().sites().map(b=>({x:b.x,z:b.z,r:b.r+1.6})),...h.nights().homes.map(q=>({x:q.x,z:q.z,r:4.4})),...h.nights().homes.map(q=>({x:q.step.x,z:q.step.z,r:2.6})),...(h.barracks().PLOTS[t]||[]).map(p=>({x:p[0],z:p[1],r:10}))];
 for(const f of FOLK)if((f.town||0)===t&&f.jobs)for(const j of f.jobs)o.push({x:j[0],z:j[1],r:2.4});const s=h.seats&&h.seats(),p=s&&(s.PLOTS&&s.PLOTS[t]||s.at&&s.at(t));for(const q of p?Array.isArray(p)?p:[p]:[]){const x=q.x??q[0],z=q.z??q[1];if(Number.isFinite(x)&&Number.isFinite(z))o.push({x,z,r:(q.r||8)+2})}
 const wood=new Set([...W.trees,...Wilds.wood].map(q=>round(q.x*10)+','+round(q.z*10)));for(const[x,z,keep]of W.taken)if(!wood.has(round(x*10)+','+round(z*10)))o.push({x,z,r:max(1.2,keep-.4)});return o.filter(q=>hypot(q.x-c.x,q.z-c.z)<far)}
function bend(l,t,ob){const c=h.towns().TOWN[t],n=l.length;for(let k=0;k<50;k++){const poly=l.slice();let hit=0;for(let i=2;i<n-2;i++){const p=l[i],d=hypot(p[0]-c.x,p[1]-c.z)||1,ux=(p[0]-c.x)/d,uz=(p[1]-c.z)/d;let out=0;for(const o of ob){const q=hypot(p[0]-o.x,p[1]-o.z);if(q<o.r&&(o.in??=inPoly(poly,o.x,o.z)||q<2.5))out=max(out,o.r-q)}if(out>0){hit=1;l[i]=[p[0]+ux*min(1,out+.1),p[1]+uz*min(1,out+.1)]}}
  for(let i=1;i<n-1;i++)l[i]=[l[i][0]*.7+(l[i-1][0]+l[i+1][0])*.15,l[i][1]*.7+(l[i-1][1]+l[i+1][1])*.15];if(!hit&&k>4)break}return l}
// a line that ends in the water has to reach it
function reach(l,ends=[false,true]){for(const back of ends){if(back)l.reverse();const[a,b]=l,d=hypot(a[0]-b[0],a[1]-b[1])||1,ux=(a[0]-b[0])/d,uz=(a[1]-b[1])/d;let x=a[0],z=a[1],i=0;if(wet(x,z)){while(l.length>4&&wet(...l[1])&&wet(...l[2]))l.shift()}else{for(;i<16&&!wet(x,z);i++){x+=ux;z+=uz}if(i<16)l.unshift([x+ux,z+uz])}if(back)l.reverse()}return l}
// every road that crosses the line gets a gate, square to the road
function crossings(l,f=.7){const a=lens(l),o=[];for(const p of W.PATHS)for(let i=1;i<p.length;i++){const[px,pz]=p[i-1],[qx,qz]=p[i];for(let j=1;j<l.length;j++){const[ax,az]=l[j-1],[bx,bz]=l[j],rx=qx-px,rz=qz-pz,sx=bx-ax,sz=bz-az,D=rx*sz-rz*sx;if(abs(D)<1e-6)continue;const u=((ax-px)*sz-(az-pz)*sx)/D,v=((ax-px)*rz-(az-pz)*rx)/D;if(u<0||u>=1||v<0||v>=1)continue;const L=hypot(sx,sz),R_=hypot(rx,rz);let nx=-sz/L,nz=sx/L,e=(rx*nx+rz*nz)>0?1:-1,X=e*rx/R_*f+nx*(1-f),Z=e*rz/R_*f+nz*(1-f);const m=hypot(X,Z);o.push({s:a[j-1]+v*L,x:ax+sx*v,z:az+sz*v,nx:X/m,nz:Z/m})}}
 o.sort((p,q)=>p.s-q.s);for(let i=1;i<o.length;i++)if(o[i].s-o[i-1].s<13){const p=o[i-1],q=o[i];p.x=(p.x+q.x)/2;p.z=(p.z+q.z)/2;p.s=(p.s+q.s)/2;o.splice(i--,1)}return o}
const between=(o,x,z)=>hypot(o.x-x,o.z-z);
function plan(t){const c=h.towns().TOWN[t],ob=inTheWay(t),out=[],lines=t===2?[edge()]:LINE[t];lines.forEach((raw,loop)=>{const shut=t===2;let l;if(shut){
   // the player's land: a ring with no ends. It is opened at its first gate
   l=raw;const g=crossings([...l,l[0]],.4);let k=0;if(g.length){let m=1e9;l.forEach((p,i)=>{const d=between(g[0],...p);if(d<m){m=d;k=i}})}l=[...l.slice(k),...l.slice(0,k+1)]}
  else l=reach(loop?even(raw,1):bend(even(raw,2),t,ob));
  out.push(...split(l,loop,shut))});
 const gs=out.filter(p=>p.kind==='g'&&!p.loop),G=c.gate;if(gs.length)gs.reduce((a,b)=>between(a,...G)<between(b,...G)?a:b).main=1;return out}
// a line becomes gates where roads cross it, side doors, and lengths of wall between them
function split(l,loop,shut){const out=[];
  const a=lens(l),L=a[a.length-1];let g=crossings(l,shut?.4:.7).map(q=>({...q,kind:'g'}));if(shut){if(g.length>1&&g[0].s+L-g[g.length-1].s<13)g.pop();if(!g.length){const q=l[0],r=l[1],d=hypot(r[0]-q[0],r[1]-q[1]);g=[{s:0,x:q[0],z:q[1],nx:-(r[1]-q[1])/d,nz:(r[0]-q[0])/d,kind:'g'}]}}
  // on a long stretch without a gate, a small door for people on foot
  const extra=[],mid=s=>{const j=max(1,a.findIndex(v=>v>s)),p=l[j-1],q=l[j],d=hypot(q[0]-p[0],q[1]-p[1])||1;extra.push({s,x:(p[0]+q[0])/2,z:(p[1]+q[1])/2,nx:-(q[1]-p[1])/d,nz:(q[0]-p[0])/d,kind:'d'})};for(let i=0;i<g.length-(shut?0:1);i++){const s0=g[i].s,s1=i+1<g.length?g[i+1].s:g[0].s+L;if(s1-s0>72)mid(((s0+s1)/2)%L)}
  if(!shut&&g.length){if(g[0].s>100)mid(g[0].s/2);if(L-g[g.length-1].s>100)mid((L+g[g.length-1].s)/2)}
  g=[...g,...extra].sort((p,q)=>p.s-q.s);const off=q=>(q.kind==='g'?OFF+.5:SIDE+.3),edgeOf=(q,e,d=0)=>[q.x+e*q.nz*(off(q)+d),q.z-e*q.nx*(off(q)+d)];
  const run=(p,q)=>{const s0=p?p.s:-1,s1=q?q.s+(shut&&q.s<=s0?L:0):L+1,m=(o)=>o?off(o)+3.2:0,pts=[];if(p)pts.push(edgeOf(p,1),edgeOf(p,1,1.2));for(const w of shut?[0,L]:[0])l.forEach((v,i)=>{const s=a[i]+w;if(s>s0+m(p)&&s<s1-m(q)&&!(w&&!i))pts.push(v)});if(q)pts.push(edgeOf(q,-1,1.2),edgeOf(q,-1));if(pts.length<2)return;const f=even(pts,1.5),n=max(1,round((f.length-1)*1.5/LONG)),size=(f.length-1)/n;for(let i=0;i<n;i++){const part=f.slice(round(i*size),round((i+1)*size)+1);if(part.length>1&&!part.every(v=>wet(...v)))out.push({kind:'w',loop,pts:part.map(v=>v.map(r1))})}};
  if(!shut)run(null,g[0]);g.forEach((q,i)=>{out.push({kind:q.kind,loop,x:r2(q.x),z:r2(q.z),nx:r2(q.nx),nz:r2(q.nz)});run(q,i+1<g.length?g[i+1]:shut?g[0]:null)});return out}

// ---- what stands
// one town: pieces in order round the ring, and the chest: coins, iron, share (what the player sets aside each day), steel (who wears it), suits (steel handed back), hold (buy no more), arms (0 to 3, how many of them are in steel) and levies
const fresh=t=>({t,on:t===2?0:1,list:[],loops:0,old:[],spare:{},c:0,i:0,share:0,arms:0,steel:[],suits:0,hold:0,lev:[],who:{},grave:[],unpaid:0,owe:0,scare:0,day:-1,sig:'',ring:null,hole:null});
const D=T4.map(fresh);let queue=[],swing=0;
const last=p=>p.mend?1:2,full=p=>p.st>=2,NEEDS=p=>p.mend?[{log:6,stick:4}]:p.kind==='g'?Ramparts.GATE:p.kind==='d'?Ramparts.DOOR:Ramparts.NEED[STYLE[p.t]];
function dressed(p,t,i){p.t=t;p.i=i;p.st||=0;p.got||={};p.cells=[];p.due=[];if(p.kind==='w'){const n=p.pts.length,m=p.pts[n>>1],a=p.pts[max(0,(n>>1)-1)],b=p.pts[min(n-1,(n>>1)+1)],d=hypot(b[0]-a[0],b[1]-a[1])||1;p.x=m[0];p.z=m[1];p.nx=-(b[1]-a[1])/d;p.nz=(b[0]-a[0])/d}else{p.hp=p.max=most(t);p.shut=false;p.open=1}p.ry=atan2(p.nx,p.nz);p.y=height(p.x,p.z);return p}
const most=t=>240+60*D[t].arms;
// the cells of the map a piece takes up. A gate leaves its opening free unless it is shut
function mark(p,cells){const p0=h.hero(),here=W.cell(p0.x,p0.z);for(const k of cells){if(W.block[k]){if(!p.cells.includes(k))continue}else if(k===here||h.life().folk.some(f=>!f.hidden&&W.cell(f.x,f.z)===k)||h.raids().gang.some(b=>!b.dead&&!b.gone&&W.cell(b.x,b.z)===k)){if(!p.due.includes(k))p.due.push(k);continue}if(!p.cells.includes(k)){W.block[k]=1;p.cells.push(k)}}}
const band=(l,w)=>{const s=new Set();for(let i=1;i<l.length;i++){const[a,b]=l[i-1],[c,d]=l[i],n=ceil(hypot(c-a,d-b)/.25);for(let j=0;j<=n;j++){const x=a+(c-a)*j/n,z=b+(d-b)*j/n;for(let u=-1;u<=1;u++)for(let v=-1;v<=1;v++){const X=floor(x)+u+.5,Z=floor(z)+v+.5;if(hypot(X-x,Z-z)<w)s.add(W.cell(X,Z))}}}return[...s]};
const disc=(o,r)=>{const s=[];for(let u=-3;u<=3;u++)for(let v=-3;v<=3;v++){const X=floor(o.x)+u+.5,Z=floor(o.z)+v+.5;if(hypot(X-o.x,Z-o.z)<r)s.push(W.cell(X,Z))}return s};
const solid=p=>{if(p.kind==='w')return band(p.pts,STYLE[p.t]==='bank'?.95:.72);const o=p.kind==='g'?OFF:SIDE+.25;return[-1,1].flatMap(e=>disc(at(p,e*o,0),p.kind==='g'?1.3:.62))},mouth=p=>{const w=p.kind==='g'?HALF-.1:SIDE,a=at(p,-w,0),b=at(p,w,0),l=new Set(solid(p));return band([[a.x,a.z],[b.x,b.z]],.72).filter(k=>!l.has(k))};
function free(p,cells){for(const k of cells){const i=p.cells.indexOf(k);if(i>=0){W.block[k]=0;p.cells.splice(i,1)}const j=p.due.indexOf(k);if(j>=0)p.due.splice(j,1)}}
const bin=m=>m.traverse(q=>{if(q.isMesh)q.geometry.dispose()});
function lift(p){free(p,[...p.cells]);p.due=[];if(p.m){scene.remove(p.m);const i=W.culled.indexOf(p.m);if(i>=0)W.culled.splice(i,1);bin(p.m);p.m=null;p.leaf=null}if(p.site&&p.site.pile){scene.remove(p.site.pile);bin(p.site.pile);p.site.pile=null}queue=queue.filter(q=>q!==p)}
// trees on the line come down, and do not grow again while the wall is there
function fell(p){p.trees||=[...W.trees,...Wilds.wood].filter(q=>abs(q.x-p.x)<14&&abs(q.z-p.z)<14&&!q.dug&&(p.kind==='w'?p.pts.some(v=>hypot(v[0]-q.x,v[1]-q.z)<2):between(p,q.x,q.z)<5.4));for(const q of p.trees)if(!q.gone||q.gone<1e8){q.wildwood?Wilds.take(q,1e9):(q.gone=1e9,q.show(false))}}
function stand(p){if(!p.st)return;p.dirty=1;if(!queue.includes(p))queue.push(p);fell(p);free(p,[...p.cells]);mark(p,solid(p));if(p.shut)mark(p,mouth(p))}
// the model is made when somebody is near enough to see it, one piece at a time
function model(p){const o={x:p.x,y:p.y,z:p.z},g0=(x,z)=>{const q=at(p,x,z);return height(q.x,q.z)-p.y},style=STYLE[p.t],was=p.m;let m;if(p.kind==='w')m=Ramparts.section(style,p.pts,p.st,o,p.i);else m=p.kind==='g'?Ramparts.gate(style,p.st,g0,p.main):Ramparts.postern(style,p.st,g0);
 p.leaf=null;if(p.st>1&&p.kind!=='w'){const y=p.kind==='g'?max(g0(-HALF,0),g0(HALF,0),g0(0,0)):max(g0(-SIDE,0),g0(SIDE,0));p.leaf=(p.kind==='g'?[-1,1]:[-1]).map(e=>{const l=p.kind==='g'?Ramparts.leaf(style):Ramparts.leaf(style,SIDE*2-.06,2.4);l.position.set(e*(p.kind==='g'?HALF:SIDE),y,0);l.userData.e=e;m.add(l);return l});hang(p)}
 m.position.set(p.x,p.y,p.z);if(p.kind!=='w')m.rotation.y=p.ry;m.far=p.kind==='g'?170:140;scene.add(m);W.culled.push(m);if(was){scene.remove(was);const i=W.culled.indexOf(was);if(i>=0)W.culled.splice(i,1);bin(was)}p.m=m;p.dirty=0}
function hang(p){if(p.leaf)for(const l of p.leaf){const e=l.userData.e;if(p.mend){l.rotation.set(-PI/2+.06,e<0?0:PI,e*.25);l.position.z=-.6;l.position.y+=0}else{const a=p.open*1.75;l.position.z=0;l.rotation.set(0,e<0?a:PI-a,0)}}}

// ---- the plan is made once, when the town first needs it, and kept
const ready=t=>t!==2||h.estate().open()&&!!h.estate().E.own;
// the line as one shape. The ground in front of a bridge, between its own short walls and the water, is outside
const shapeOf=(d,loop)=>{const l=[];for(const p of d.list)if(p.loop===loop)p.kind==='w'?l.push(...p.pts):l.push([p.x,p.z]);return l},ringOf=d=>{const o=shapeOf(d,1);d.hole=o.length>2?o:null;return shapeOf(d,0)};
function draw(t){const d=D[t];d.list=plan(t).map((p,i)=>dressed(p,t,i));d.ring=ringOf(d);order(d);if(t===2)d.sig=sig()}
// which piece comes after which: from the main gate outwards, both ways at once. The far side of a bridge comes last
function order(d){const m=max(0,d.list.findIndex(p=>p.main)),n=d.list.filter(p=>!p.loop).length;for(const p of d.list){const q=abs(p.i-m);p.turn=p.loop?500+p.i:d.t===2?min(q,n-q):q}}
const sig=()=>edge().filter((_,i)=>i%6===0).map(p=>round(p[0])+','+round(p[1])).join(' ');
// before the game begins each of the old towns has already made a start: the main gate, and a length of wall on either side of it
function begun(t){const d=D[t];for(const p of d.list)if(p.turn<3){p.st=2;stand(p)}}
const left=t=>D[t].on&&D[t].list.some(p=>!full(p)||p.mend);
function next(t){const d=D[t];if(!d.on||!ready(t)||danger(t))return null;if(!d.list.length)draw(t);let b=null;for(const p of d.list)if(p.mend||!full(p)){const v=p.mend?-1:p.turn;if(!b||v<(b.mend?-1:b.turn))b=p}return b?{kind:KINDS[b.kind],piece:b}:null}
const KINDS={w:'wall',g:'gate',d:'postern'};
const clearSpot=(p,x,z)=>{for(let r=0;r<4;r+=.6)for(const s of[1,-1]){const q=at(p,x+s*r,z-r*.4);if(W.free(q.x,q.z))return q}return at(p,x,z)};
// the crew sees a piece of wall as it sees a barracks: something that knows what it lacks, and can be raised a stage
function begin(p,again){if(p.site&&p.site.mend===!!p.mend)return p.site;const inn=p.kind==='g'?[OFF+2.1,-1.6]:[0,-1.75],got=p.got||={};const b={kind:KINDS[p.kind],t:p.t,x:p.x,z:p.z,ry:p.ry+PI,piece:p,mend:!!p.mend,laid:1,get st(){return p.mend?0:p.st},get got(){return p.got},stages:NEEDS(p).map((need,i)=>({n:p.mend?'new leaves for the gate':p.kind==='g'?['the footing and scaffold','the towers and the gate'][i]:p.kind==='d'?['the posts','the lintel and the door'][i]:Ramparts.NAMES[STYLE[p.t]][i],need}))};
 const need=()=>(b.stages[b.st]||{}).need||{};b.site={need,lacks:()=>Object.entries(need()).map(([k,n])=>[k,n-(p.got[k]||0)]).filter(q=>q[1]>0),put(k,n){const q=need()[k]||0;p.got[k]=min(q,(p.got[k]||0)+n)},ready:()=>!b.site.lacks().length,raise(){p.got={};if(p.mend){p.mend=0;p.hp=p.max=most(p.t);b.stages.length=0}else p.st++;stand(p);return true},redo(){},stale:0,stand:i=>{const l=p.kind==='g'?[[OFF-.4,-1.8],[-OFF+.4,-1.8],[OFF+1.4,-1.7],[-OFF-1.4,-1.7]]:[[0,-1.6],[1.7,-1.7],[-1.7,-1.7],[3,-1.8]],q=clearSpot(p,...l[i%4]);return{...q,face:atan2(p.x-q.x,p.z-q.z)}}};
 b.pileAt=clearSpot(p,inn[0],p.kind==='g'?-2.6:-2.7);const d=D[p.t];if(!again)recycle(d,p);if(!p.mend)for(const[k,n]of b.site.lacks()){const q=min(n,d.spare[k]||0);if(q){p.got[k]=(p.got[k]||0)+q;d.spare[k]-=q}}p.site=b;d.now=p;return b}
// the player's land has grown: the old wall comes down a piece at a time, and what it was made of goes into the new one
function recycle(d,p){if(!d.old.length)return;const q=d.old.reduce((a,b)=>dist(a,p)<dist(b,p)?a:b);d.old.splice(d.old.indexOf(q),1);NEEDS(q).slice(0,q.st).forEach(n=>{for(const k in n)d.spare[k]=(d.spare[k]||0)+n[k]});lift(q)}
function done(b){const p=b.piece,d=D[p.t];p.site=null;d.now=null;const here=near(d.list[0]?p:p,120);if(b.mend){if(here)h.log(`The gate at ${NAME(p.t)} is mended.`,'g')}else if(!left(p.t)){while(d.old.length)recycle(d,p);h.log(`The wall round ${NAME(p.t)} is finished, all the way round.`,'g')}else if(p.kind==='g'&&here)h.log(`${NAME(p.t)} has a new gate on ${roadName(p)}.`,'g');tell(p.t)}
const roadName=p=>`the ${side(p)} road`,side=p=>{const a=atan2(p.nx,-p.nz)/PI*4;return['north','north-east','east','south-east','south','south-west','west','north-west'][(round(a)+8)%8]};
const resume=t=>{const p=D[t].now;return p&&(p.mend||!full(p))?begin(p,1):null};

// ---- gates
const gates=t=>D[t].list.filter(p=>p.kind!=='w'&&full(p)),whole=t=>D[t].on&&D[t].list.length>0&&D[t].list.every(p=>full(p)&&!p.mend);
const inside=(t,x,z)=>{const r=D[t].ring,o=D[t].hole;return!r||r.length<3||inPoly(r,x,z)&&!(o&&inPoly(o,x,z))};
const foes=()=>{const r=h.raids();return r.raid&&!r.raid.lair?r.gang.filter(b=>!b.dead&&!b.gone&&b.mode!=='yield'):[]};
// is somebody on the way to do this town harm?
function danger(t){const q=realm()&&Realm.war;if(q&&q.t===t&&(q.stage==='march'||q.stage==='fight'))return true;const r=h.raids().raid;if(!r||r.lair||r.war||!r.seen)return false;const c=h.towns().TOWN[t];return foes().some(b=>dist(b,c)<95&&b.mode!=='flee')&&T4.every(o=>o===t||h.towns().TOWN[o].off||dist(r.mark||r.from,h.towns().TOWN[o])>=dist(r.mark||r.from,c))}
function set(p,on){if(p.shut===on)return;p.shut=on;if(on)mark(p,mouth(p));else free(p,mouth(p));if(near(p,60)){h.thud(p);if(p.m)swing=1}}
function watch(t){const d=D[t];if(!d.list.length)return;const bad=danger(t);if(bad){d.scare=max(d.scare,3)}let on=bad&&whole(t);if(on&&!d.held)on=!foes().some(b=>inside(t,b.x,b.z));d.held=on;for(const p of gates(t)){if(p.mend)continue;set(p,on);if(!bad&&p.hp<p.max)p.hp=min(p.max,p.hp+2)}
 // anybody of the town caught on the wrong side is let in by the wicket, when nobody is watching
 if(on)for(const f of h.life().folk){if(f.hidden||f.path.length||(f.town||0)!==t||f.enemy||near(f,26)||inside(t,f.x,f.z))continue;const g=gates(t).find(g=>dist(g,f)<5);if(g&&!foes().some(b=>dist(b,g)<14)){const q=at(g,0,-2);f.x=q.x;f.z=q.z}}}
function strike(p,n){p=p&&p.piece||p;if(!p||p.kind==='w'||p.mend||!p.shut)return false;p.hp=max(0,p.hp-n);h.thud(p);h.puff(p.x,p.y+1.2,p.z,.2);if(p.hp<=0)breach(p);return true}
function breach(p){p.hp=0;p.mend=1;p.got={};p.site=null;p.shut=false;free(p,mouth(p));D[p.t].scare=6;if(p.leaf)hang(p);if(near(p,110))h.log(`The ${side(p)} gate of ${NAME(p.t)} is down.`,'r')}
const outside=(p,d=1.9)=>at(p,0,d),within=(p,d=1.9)=>at(p,0,-d);
// the shut gate between somebody and where they want to go, or null
function barred(a,b){for(const t of T4){const d=D[t];if(!d.held)continue;if(inside(t,a.x,a.z)||!inside(t,b.x,b.z))continue;const l=gates(t).filter(p=>p.shut&&!p.mend);if(!l.length)return null;const p=l.reduce((m,q)=>{const v=dist(q,a)+dist(q,b)*.5;return v<m[0]?[v,q]:m},[1e9,null])[1],o=outside(p);return{p,x:o.x,z:o.z,face:atan2(-p.nx,-p.nz)}}return null}
// a bandit at a shut gate: walks up to it and beats on it. True while there is a gate to beat on
function batter(b,to,dt,travel,show){const g=barred(b,to);if(!g){b.ram=0;return false}const n=b.slot_??=R()*3|0,s=at(g.p,(n-1)*1.1,1.7);if(!travel(b,W.free(s.x,s.z)?s:g,2.7,dt,.9)){show(b,dt);return true}b.face=g.face;b.ram=(b.ram||0)+dt;const k=b.ram%1.5;show(b,dt,'chop',{t:b.ram*1.05,free:false});if(k<dt)strike(g.p,5);return true}
// a shut wall stands between these two
const apart=(a,b)=>D.some(d=>d.held&&inside(d.t,a.x,a.z)!==inside(d.t,b.x,b.z));
const ways=t=>{const d=D[t];if(!d.list.some(p=>p.st))return null;const l=d.list.filter(p=>p.kind==='g').map(p=>{for(let r=16;r>5;r-=2){const q=at(p,0,r);if(W.free(q.x,q.z)&&!wet(q.x,q.z))return{x:q.x,z:q.z,name:side(p)}}return null}).filter(Boolean);return l.length?l:null};

// ---- the chest, and what comes out of it. Coins are carried from the inn or the till, by somebody you can meet on the way
const PAY=2,HIRE=[50,4],STEEL=80,TOP=8,MORE=3,SHARES=[0,5,10,20,40];
// a town keeps eight guards at most, and three more for every field added to it. ids: who may be taken on there
const IDS=t=>[0,1,2,3].map(i=>t*4+i).concat(t===2?[16,17,18,19,20,21,22,23]:[],Array.from({length:60},(_,k)=>24+k*4+t)),fields=()=>{const l=h.estate().land;return l&&l.own?l.own.length:0},most_=t=>TOP+(t===2?fields():h.expand().count(t))*MORE,room=t=>min(IDS(t).length-D[t].lev.length,most_(t)-men(t).length);
const barracks=t=>h.barracks().siteOf(t===2?{keep:1,own:1}:{town:t}),town=t=>h.towns().TOWN[t],house=t=>D[t].list.find(p=>p.main&&full(p));
// where the chest is kept: in the gatehouse once there is one, and until then in the barracks, or in the middle of the town
function chestAt(t){const g=house(t);if(g){const q=at(g,OFF,-2.1);return{x:q.x,z:q.z,r:.8,face:atan2(g.nx,g.nz),name:'the gatehouse'}}const b=barracks(t);return b?{x:b.door.x,z:b.door.z,r:.8,face:b.door.face+PI,name:'the barracks'}:{x:town(t).x+2,z:town(t).z+1,r:1.5,name:'the middle of the town'}}
const first=f=>f.name.replace(/^Old /,'').split(/[ ,]/)[0],anyone=t=>{const l=h.life().folk.filter(f=>(f.town||0)===t&&f.jobs&&h.econ().trips.free(f)&&!f.child);return l[R()*l.length|0]};
const give=(t,c,i)=>{const d=D[t];d.c=min(999,d.c+c);d.i=min(99,d.i+i)};
function morning(t){const d=D[t],e=h.econ();if(d.scare>0)d.scare--;if(t!==2&&bare(t))d.scare=max(d.scare,1);if(t===2)wage();else if(d.lev.length&&!yours(t)){const c=d.lev.length*PAY;if(d.c>=c){d.c-=c;spent(t,c,1);d.unpaid=0}else if(++d.unpaid>2){const n=d.lev[d.lev.length-1];d.unpaid=1;const f=levy(n);if(f&&near(f,60))h.log(`${called(t,n)} has not been paid for days, and has handed back the helmet.`,'r');quit(t,n)}}
 if(t===2){const c=yours(2)&&h.estate().open()?max(0,d.owe+bill(0)-d.c)+d.share:0;d.want=c?[c,0]:null}else{const o=e.n.t[t],p=o?o.p:0,day=e.LAND[t].day;let c=e.arms?e.arms(t,d.scare,d.c):p<day*.4?0:min(60,floor(p*(d.scare?.18:.08))),i=(e.n.day+t)%2===0&&o&&o.b.iron>0&&o.s.iron>30?4:0;d.want=c||i?[c,i]:null}if(t!==2)spend(t)}
// two coins a day for everybody who guards what is yours, for the day before. A town you have taken pays its own guards first, out of what it owes you and then
// out of its chest. The rest comes from your chest, and what the chest cannot pay is owed
const yours=t=>realm()?Realm.yours(t):t===2,dues=t=>{const w=h.war();return w&&w.n&&w.n.dues&&w.n.dues[t]||0},men=t=>soldiers(t).filter(f=>!f.hire);
function bill(pay){let c=yours(2)?men(2).length*PAY:0;for(const t of[0,1,3])if(yours(t)){let k=men(t).length*PAY;const a=min(k,floor(dues(t))),b=min(k-a,D[t].c);k-=a+b;c+=k;if(pay){if(a)h.war().n.dues[t]-=a;D[t].c-=b;spent(t,a+b,1)}}return c}
const spent=(t,c,pay)=>{const e=h.econ();if(c>0&&e.outfit)e.outfit(t,c,pay)};
function wage(){const d=D[2],day=bill(0),all=d.owe+bill(1);if(!all)return;const paid=min(all,d.c);d.c-=paid;spent(2,paid,1);d.owe=min(all-paid,day*10);if(d.owe<=day*2||!day)return;
 const n=d.lev.pop(),f=n===undefined?null:levy(n);if(f){const c=called(2,n);quit(2,n);h.log(`${c} has not been paid for days, and has handed back the helmet.`,'r')}else h.log(`Your soldiers are owed ${P(d.owe)}. Put coins in the defence chest, or see that there is money in ${purse().name}.`,'r')}
// where the town's money is: the till of the tavern, or wherever it has been moved to
const purse=()=>{const e=h.estate(),q=e.purseAt&&e.purseAt();return q||{x:e.DOOR.x,z:e.DOOR.z,name:'the till'}};
const wages=()=>{const d=D[2],l=T4.filter(yours);return{men:l.reduce((n,t)=>n+men(t).length,0),day:l.reduce((n,t)=>n+men(t).length*PAY,0),owed:d.owe,chest:d.c,share:d.share}};
// a town of its own mind takes on more soldiers. Steel for them is bought whenever there is enough: see armoury.js
function spend(t){const d=D[t],b=barracks(t),low=bare(t);if(realm()&&Realm.war&&Realm.war.t===t)return;if(low&&d.i<HIRE[1]&&d.c>=HIRE[0]+30){d.c-=30;d.i=HIRE[1];if(typeof spent==='function')spent(t,30,0)}/* no iron to be had: gear from the traders, at a price */if((b||low)&&room(t)>0&&d.c>=HIRE[0]+(low?0:d.lev.length*PAY*2)&&d.i>=HIRE[1]&&(low||d.lev.length<2||d.arms>0))return;/* recruits.js finds somebody */if(low)return;}
// a town that has lost guards fills the empty posts first, in ordinary times: up to as many as it always had, and even before it has a barracks
const POSTS=[7,8,0,5],bare=t=>men(t).length<POSTS[t];
// somebody has died. The number is not used again while there are others
function lose(f){const t=f.own?2:f.town||0,n=+f.id.slice(4);bury(t,n);D[t].lev=D[t].lev.filter(k=>k!==n);tell(t)}
// who: the villager who takes the helmet (recruits.js). Without one, a stranger from the list of names
const bury=(t,n)=>{const d=D[t],q=d.who[n];if(q){d.grave.push(q.id);if(d.grave.length>8)d.grave.shift();delete d.who[n]}},known=id=>D.some(d=>d.grave.includes(id)||Object.values(d.who).some(q=>q.id===id)),called=(t,n)=>D[t].who[n]?D[t].who[n].n:LEVY[n][0];
// how many posts want filling, and what is missing to fill one: words for the player, or nothing. The soldiers' pay comes before a recruit
function missing(t,want){const n=room(t);if(n<1||!D[t].list.length&&t!==2)return 0;if(t===2)return ready(2)&&yours(2)&&barracks(2)&&want!==null?max(0,min(n,want-men(2).length)):0;return bare(t)?min(n,POSTS[t]-men(t).length):barracks(t)&&(D[t].lev.length<2||D[t].arms>0)?n:0}
function scarce(t){const d=D[t],c=HIRE[0]+(t===2?d.owe+bill(0):bare(t)?0:d.lev.length*PAY*2)-d.c,i=HIRE[1]-d.i,l=[c>0&&P(ceil(c)),i>0&&`${i} iron bar${i>1?'s':''}`].filter(Boolean);return l.length?`The chest needs ${l.join(' and ')} more${t===2&&c>0&&bill(0)?', on top of their pay':''}.`:''}
function hire(t,who,spot){const d=D[t],l=IDS(t).filter(n=>!d.lev.includes(n)&&!levy(n)),n=l.find(n=>!h.fallen().has('levy'+n))??l[0];if(n===undefined||room(t)<1)return;h.fallen().forget('levy'+n);d.c-=HIRE[0];spent(t,HIRE[0],0);d.i-=HIRE[1];d.lev.push(n);if(who)d.who[n]=who;else delete d.who[n];const f=enlist(t,n,true,spot);if(!who&&(t===2||near(town(t),110)))h.log(`${LEVY[n][0]} has taken the watch’s pay in ${NAME(t)}.`,'g');tell(t);return f}
// ---- steel, one soldier at a time. The chest keeps back what it owes them and the next day's pay
const unclad=t=>men(t).filter(f=>!D[t].steel.includes(f.id)),inSteel=t=>men(t).length-unclad(t).length,geared=t=>{const n=inSteel(t),m=men(t).length;return!n?'none in steel':n===m?m>1?'all in steel':'in steel':`${n} in steel`};
const lacks=t=>max(0,STEEL+(t===2?D[2].owe+bill(0):D[t].lev.length*PAY)-D[t].c);
// the coins for one suit, out of the chest and over to whoever makes it
function pay(t,id){const d=D[t];if(d.c<STEEL)return false;d.c-=STEEL;id==='own'?h.estate().earn(STEEL,'craft'):spent(t,STEEL,0);return true}
function arm(t,f,o={}){const d=D[t];f=f||unclad(t)[0];if(!f||d.steel.includes(f.id))return false;if(!o.paid){if(d.suits<1)return false;d.suits--}d.steel.push(f.id);fit();grade(t);return true}
// a soldier who dies is buried in it. Whoever takes the post after them starts without
function lost(f){const t=f.own?2:f.town||0;h.arms().cancel(f);strip(t,k=>k===f.id)}
function strip(t,gone){const d=D[t],n=d.steel.length;d.steel=d.steel.filter(k=>!gone(k));if(d.steel.length!==n){fit();grade(t)}}
function grade(t){const d=D[t],m=men(t).length,g=m?floor(3*inSteel(t)/m+.001):0;if(g===d.arms||danger(t))return;const up=60*(g-d.arms);d.arms=g;for(const p of d.list)if(p.kind!=='w'){p.max=most(t);if(!p.mend)p.hp=clamp(p.hp+max(0,up),1,p.max)}tell(t)}
const PLATE={plate:0xc2ccd6,pads:0xb6c2cc,mail:0x8a959f,helm:0xcad5df},PLATE3={mirror:0xccd4d8,pads:0xb6c0c6,casque:0xccd4dc,gilt:0xd0a850};
function plated(f,on){if(on===!!f.look0)return;if(on){f.look0=f.look;f.look={...f.look,...(f.look.scales?PLATE3:PLATE)}}else{f.look=f.look0;f.look0=null}if(typeof Colours!=='undefined'&&Colours.refit)Colours.refit(f)}
const levy=n=>h.life().folk.find(f=>f.id==='levy'+n);
const MODEL=['merrin','tor','wat','jamal'],SKINS=[0xc89a7c,0x8a5e44,0xd8b098,0xa87858],HAIRS=[0x2a1c14,0x8a5a2a,0x5a3a22,0xc8a060];
const VOICE=new Map();// the words and voices of the list of names, put back when somebody else has the number
function speak(t,n){const id='levy'+n,q=D[t].who[n];if(!VOICE.has(id))VOICE.set(id,[BIO[id],CASTING[id],VOICES[id]]);const[b,c,v]=VOICE.get(id);BIO[id]=q?`Was a ${q.k||'neighbour'} in ${t===2?'this town':NAME(t)} until the watch asked for people. Gave up that work, sleeps in the barracks now, and is still getting used to the helmet.`:b;CASTING[id]=q&&CASTING[q.id]||c;VOICES[id]=q&&VOICES[q.id]||v}
function enlist(t,n,walk,spot){if(levy(n))return levy(n);const d=D[t],q=FOLK.find(f=>f.id===MODEL[t])||{look:{}},b=barracks(t),g=house(t),s=b?b.door:town(t),who=d.who[n],[name,sex]=who?[who.n,who.g]:LEVY[n],k=n%4,look={...q.look,skin:SKINS[(n*3+1)%4],hair:HAIRS[n%4],long:sex==='f'?1:0,beard:sex==='m'&&k&2?HAIRS[n%4]:0,beardL:.07,stern:0,jaw:.95+k*.08,nose:1};speak(t,n);if(who){for(const k of['beard','beardL','stubble','iris','style'])delete look[k];Object.assign(look,who.l)}
 const p={id:'levy'+n,name:`${name}, ${sex==='f'?'watchwoman':'watchman'}`,watch:1,levy:1,turn:n,held:q.held||'blade',off:q.off||'shield',s:who?who.s:.98+k*.02,look,idle:[SAY[n%4],SAY[(n+2)%4]],jobs:[[s.x,s.z,0,'stand']],...(t===2?{keep:1,own:1}:{town:t})},from=spot?{x:spot.x,z:spot.z}:walk&&g?outside(g,9):walk&&town(t).gate?{x:town(t).gate[0],z:town(t).gate[1]}:null,f=h.life().join(p,from&&W.free(from.x,from.z)?from:null);const r=h.raids();if(r.enlist)r.enlist(f);fit();return f}
// handed back the helmet
function quit(t,n){const q=D[t].who[n],f=levy(n),at=f&&{x:f.x,z:f.z};dismiss(t,n);delete D[t].who[n];if(q&&at&&at.x<900)h.recruits().back(t,q,at)}
function dismiss(t,n){const d=D[t],f=levy(n);d.lev=d.lev.filter(k=>k!==n);if(d.steel.includes('levy'+n)){d.steel=d.steel.filter(k=>k!=='levy'+n);d.suits++}if(f){f.watch=0;h.life().leave(f);const l=h.raids().watch,i=l.indexOf(f);if(i>=0)l.splice(i,1)}tell(t)}
// how well a soldier fights depends on whether they are in steel
function fit(){if(realm()&&Realm.war)return;for(const f of h.life().folk){if(!f.watch||!f.max)continue;const t=f.own?2:f.town||0,a=D[t].steel.includes(f.id)?3:0,was=f.gear||0;plated(f,a>0);
 // what steel is worth is settled in Arms. Without it, by the old top step of gear
 if(typeof Arms!=='undefined'&&Arms.equip){if(!f.steeled!==!a){f.steeled=a?1:0;Arms.equip(f,a?{body:'steel',head:'steel'}:{body:null,head:null})}continue}
 if(was===a)continue;f.gear=a;f.max+=8*(a-was);f.hp=f.max;f.hit+=a-was;f.skill+=.05*(a-was)}}
// somebody fetches the coins and takes them where they are kept
function fetch(t){const d=D[t];if(!d.want||d.carry)return;const f=anyone(t);if(!f)return;const[c,i]=d.want,trips=h.econ().trips,till=t===2?purse():null,inn=()=>{const q=till||trips.at({0:'maren',1:'greta',3:'zahra'}[t]);return q&&{x:q.x,z:q.z,r:1.6}},smith=()=>{const q=trips.at({0:'brannoc',1:'garrick',3:'idris'}[t]);return q&&{x:q.x,z:q.z,r:1.8}};d.want=null;const load=d.carry={t,f,c:0,i:0};
 f.path=[];f.wait=999;f.errand={kind:'chest',t,v:1.35,steps:[...(c?[{to:inn,act:'chat',secs:4,then(){load.c=draw_(t,c);W.held(f.m.hand,'basket')}}]:[]),...(i?[{to:smith,act:'chat',secs:4,then(){const o=h.econ().n.t[t];o.s.iron=max(5,o.s.iron-i*1.5);load.i=i;W.held(f.m.hand,'basket')}}]:[]),{to:()=>chestAt(t),act:'pick',secs:3,then(){land(t)}}]};if(!c&&!i){f.errand=null;d.carry=null}}
function draw_(t,c){if(t===2){const e=h.estate(),E=e.E,q=min(c,floor(E.purse));if(!e.pay){E.purse-=q;return q}const a=min(q,max(0,D[2].owe+bill(0)-D[2].c));return(a?e.pay(a,'guards'):0)+(q>a?e.pay(q-a,'defence'):0)}const o=h.econ().n.t[t],q=min(c,floor(o.p));h.econ().wage(t,q);return q}
function land(t){const d=D[t],l=d.carry;if(!l)return;d.carry=null;if(!l.c&&!l.i)return;give(t,l.c,l.i);if(near(l.f,50))h.log(`${first(l.f)} brings ${[l.c&&P(l.c),l.i&&`${l.i} iron bar${l.i>1?'s':''}`].filter(Boolean).join(' and ')} to ${chestAt(t).name}, for the defence of ${NAME(t)}.`,'b');if(t!==2)spend(t)}

// ---- telling the war what this town has
const level=t=>min(3,(whole(t)?1:0)+(men(t).length>=TOP?1:0)+(D[t].arms>=2?1:0));
const post=t=>{const l=gates(t).filter(p=>p.shut&&!p.mend);return l.map(p=>{if(!p.war){const o=outside(p);p.war={piece:p,get hp(){return p.hp},set hp(v){p.hp=max(0,v)},get max(){return p.max},x:o.x,z:o.z}}return p.war})};
function tell(t){if(realm())Realm.defend(t,{get level(){return level(t)},gates:()=>post(t),breach:g=>breach(g.piece||g)})}

// ---- every moment
let tick=0,slow=0,day=-1;
function update(dt){if(queue.length){let b=null,m=175;const p0=h.hero();if(!W.away(p0.x))for(const p of queue){const q=dist(p,p0);if(q<m){m=q;b=p}}if(b){queue.splice(queue.indexOf(b),1);model(b)}}
 if(swing){let any=0;for(const d of D)for(const p of d.list)if(p.leaf&&!p.mend){const to=p.shut?0:1;if(p.open!==to){p.open=clamp(p.open+(to?1:-1)*dt/1.3,0,1);hang(p);any=1}}swing=any}
 if((tick-=dt)>0)return;tick=.5;const p0=h.hero(),here=W.cell(p0.x,p0.z);
 for(const d of D)for(const p of d.list)if(p.due.length){const l=p.due;p.due=[];mark(p,l)}
 for(const t of T4)watch(t);if((slow-=.5)>0)return;slow=2;
 const n=h.econ().n.day;if(day<0)day=n;if(n!==day){day=n;for(const t of T4)if(ready(t))morning(t)}
 for(const t of T4){const d=D[t];if(!d.list.length&&t!==2){draw(t);begun(t);tell(t)}if(d.carry&&(!d.carry.f.errand||d.carry.f.errand.kind!=='chest')){// something stopped them on the way: what they had with them still gets there
   land(t)}const q=h.hour();if(d.want&&q>7.5&&q<17&&!danger(t))fetch(t);for(const p of d.list)if(p.trees&&p.trees.length)fell(p);grade(t)}
 if(D[2].on&&D[2].list.length)follow();fit()}
// the player's land may have changed shape: a new line, keeping whatever already stands on it
function follow(){const d=D[2],s=sig();if(!d.on||!ready(2)||s===d.sig||d.now)return false;const was=d.list;draw(2);for(const p of was){if(!p.st)continue;const q=d.list.find(q=>q.kind===p.kind&&!q.st&&dist(p,q)<.6&&(p.kind!=='w'||hypot(p.pts[0][0]-q.pts[0][0],p.pts[0][1]-q.pts[0][1])<.6));if(q){lift(p);q.st=p.st;stand(q)}else d.old.push(p)}h.log('Your land has a new edge. The crew will move the wall out to it, and use the old one to build the new.','b');h.save();return true}
// one of the other towns has bought a field (expand.js). Only the part of its wall in front of that field moves: the rest stays as it stands
function widen(t,own){const d=D[t],have=d.sig?d.sig.split(' '):[],f=own.find(f=>!have.includes(f.id));if(!f||!d.on||!d.list.length||d.now||danger(t))return false;
 const line=d.list.filter(p=>!p.loop),hit=q=>line.reduce((b,p,i)=>{const v=p.kind==='w'?between(p,...q):1e9;return v<b[0]?[v,i]:b},[1e9,-1])[1],i=f.from?hit(f.from):-1,j=f.to?hit(f.to):line.length;if(j-i<2)return false;
 const a=i<0?null:line[i].pts[line[i].pts.length-1],b=j<line.length?line[j].pts[0]:null;let l=bend(even([...(a?[a]:[]),...f.via,...(b?[b]:[])],2),t,inTheWay(t,125));l=reach(l,[...(a?[]:[false]),...(b?[]:[true])]);
 const add=split(l,0,false).map(p=>dressed(p,t,0)),gone=line.slice(i+1,j),G=h.towns().TOWN[t].gate;if(gone.some(p=>p.main)){const g=add.filter(p=>p.kind==='g');if(g.length)g.reduce((a,b)=>between(a,...G)<between(b,...G)?a:b).main=1}
 d.list=[...line.slice(0,i+1),...add,...line.slice(j),...d.list.filter(p=>p.loop)];d.list.forEach((p,k)=>p.i=k);d.ring=ringOf(d);order(d);d.sig=[...have,f.id].join(' ');for(const p of gone)if(p.st)d.old.push(p);
 // the way through to the new street is opened first
 for(const s of h.expand().streets(t))for(let k=1;k<s.length;k++){const[x,z]=s[k-1],[X,Z]=s[k],n=ceil(hypot(X-x,Z-z));for(let u=0;u<=n;u++)for(const p of d.old.filter(p=>p.kind==='w'&&p.pts.some(v=>hypot(v[0]-x-(X-x)*u/n,v[1]-z-(Z-z)*u/n)<1.6)))recycle(d,p)}
 tell(t);h.save();return true}
// hours slept through. Whoever was carrying has arrived, and each morning has been counted
function pass(sec){for(const t of T4)if(D[t].carry)land(t);const n=h.econ().n.day;if(day<0)day=n;while(day<n){day++;for(const t of T4)if(ready(t)){morning(t);const d=D[t];if(d.want){const[c,i]=d.want;d.want=null;const q=c?draw_(t,c):0;if(i){const o=h.econ().n.t[t];o.s.iron=max(5,o.s.iron-i*1.5)}give(t,q,i);if(t!==2)spend(t)}}}}

// ---- what the player sees and does
const count=t=>{const l=D[t].list;return[l.filter(p=>full(p)&&!p.mend).length,l.length]},soldiers=t=>h.life().folk.filter(f=>f.watch&&(f.own?2:f.town||0)===t);
const state=t=>{const[a,b]=count(t);return!D[t].on?'No wall':!b?'Being measured out':a===b?'A wall all the way round':`${a} of ${b} pieces of wall`};
const icon={wall:'house',coin:'coins',iron:'ironbar',man:'helm',arm:'steel',key:'key'};
function panel(t,back){const d=D[t],mine=t===2,c=h.count('coins'),b=h.count('ironbar'),crowd=men(t),full_=room(t)<1,again=()=>panel(t,back),pay=mine?men(2).length*PAY:0,bar=!!barracks(t),steel=unclad(t).length,lack=(x,y)=>d.c<x||d.i<y,cost=(x,y)=>`<em class="${d.c>=x?'ok':'no'}">${d.c}/${P(x)}</em> <em class="${d.i>=y?'ok':'no'}">${d.i}/${y} iron bars</em>`;
 const put=(k,n)=>{const q=min(n,h.count(k));if(q<1)return;h.take(k,q);k==='coins'?give(t,q,0):give(t,0,q);if(!mine){d.gift=(d.gift||0)+(k==='coins'?q:q*9);const v=floor(d.gift/20);d.gift-=v*20;if(v)h.trust(t,v)}h.sfx&&h.sfx();h.save();again()};
 h.panel(`The defence of ${NAME(t)}`,`${state(t)}. ${crowd.length} soldier${crowd.length===1?'':'s'}${crowd.length?`, ${geared(t)}`:''}. In the chest: ${P(d.c)} and ${d.i} iron bar${d.i===1?'':'s'}.${pay?` They cost ${P(pay)} a day between them.`:''}${mine&&d.owe?` They are owed ${P(d.owe)}.`:''}`,[
  ...(mine?[{icon:icon.wall,name:d.on?'The wall':'A wall round your town',info:d.on?left(2)?'Oda’s crew works on it whenever nothing else is on the list.':'Finished. If your land grows, the wall grows with it.':'A stone bank with a stake fence on top, and a gate wherever a road goes through. The crew fetches everything itself.',cost:'',off:d.on&&!left(2)||!h.estate().E.hired,label:!h.estate().E.hired?'Needs a builder':d.on?left(2)?'Stop work':'Done':'Build it',go(){d.on=d.on?0:1;if(d.on&&!d.list.length)draw(2);tell(2);h.save();again()}},
   {icon:icon.coin,name:'Put aside every day',info:`Somebody carries it over from ${purse().name} each morning, on top of the soldiers’ pay.`,cost:`<em>${d.share?`${P(d.share)} a day`:'Nothing'}</em>`,label:'Change',go(){d.share=SHARES[(SHARES.indexOf(d.share)+1)%SHARES.length];h.save();again()}}]:[]),
  {icon:icon.coin,name:mine?'Put in coins of your own':'Give coins',info:mine?'For soldiers and their gear.':'The town will remember it.',cost:`<em>${P(c)} on you</em>`,off:c<1,label:`Put in ${min(20,max(1,c))}`,go:()=>put('coins',20)},
  {icon:icon.iron,name:'Put in iron bars',info:'Every new soldier needs four, for a helmet and a blade.',cost:`<em>${b} on you</em>`,off:b<1,label:'Put in',go:()=>put('ironbar',4)},
  ...(mine&&bar?h.recruits().rows(again):[]),...(mine&&bar?[]:[{icon:icon.man,name:mine?'Take on a recruit':'More recruits',info:!bar&&mine?'They need a barracks to sleep in first.':`${crowd.length} of ${most_(t)} at most. ${mine?'':h.recruits().word(t)+' '}Each wants ${P(PAY)} a day.${mine&&fields()<2?` Every field you add to the town makes room for ${MORE} more.`:''}`,cost:full_?'':cost(...HIRE),off:!mine||!bar||full_||lack(...HIRE),label:mine?'Take on':'Their choice',go(){}}]),
  {icon:'plate',name:'Steel armour for the soldiers',info:!crowd.length?`${P(STEEL)} each, bought by itself once there is somebody to wear it.`:!steel?'Every one of them wears it.':d.hold?'You have told them to wait.':`${P(STEEL)} each. When the chest can spare it, the next soldier fetches it from the smith. ${h.arms().wait(t)}`,cost:crowd.length?`<em class="${steel?'no':'ok'}">${crowd.length-steel}/${crowd.length} in steel</em>`:'',off:!mine,label:mine?d.hold?'Carry on':'Hold off':'Their choice',go(){d.hold=d.hold?0:1;h.save();again()}},
  {icon:icon.key,name:back?'Back':'That is all',info:'',cost:'',label:back?'Back':'Close',go:()=>back?back():h.close()}])}
// ---- the quartermaster's report. Whoever speaks for the soldiers offers these: Godric Vale, and before there is a quartermaster, Edric at your barracks
const DRILL=[[.62,'hard to beat'],[.5,'well drilled'],[.4,'steady'],[0,'still learning']],hurt=f=>f.down>0||f.dead>0||f.max&&f.hp<f.max*.6,duty=f=>!hurt(f)&&!f.hidden&&!f.lead&&!['in','yard','to'].includes(f.rs);
const drill=l=>{const k=l.reduce((n,f)=>n+(f.skill||.4),0)/max(1,l.length);return DRILL.find(q=>k>=q[0])[1]},few=(n,a,b)=>n?`${n} ${n===1?a:b||a}`:'';
function report(back){const w=wages(),d=D[2],l=[2,0,1,3].filter(t=>yours(t)&&(t!==2||ready(2))),E=h.estate().E,cash=floor(E.purse||0),fund=d.c+cash,days=w.day?floor(max(0,fund-w.owed)/w.day):0,q=h.war(),told=q&&q.n&&q.n.told,again=()=>report(back),go=()=>panel(2,again),line=(icon,name,info,cost='')=>({icon,name,info,cost,label:''});
 const all=l.flatMap(men),away=all.filter(f=>f.lead).length,sick=all.filter(hurt).length,on=all.filter(duty).length,rest=all.length-away-sick-on;
 const foe=[0,1,3].filter(t=>!yours(t)).map(t=>[t,men(t).length]).sort((a,b)=>b[1]-a[1]),broken=l.flatMap(t=>D[t].list.filter(p=>p.mend)),
 say=!all.length?'You have no soldiers. Build a barracks and take some on.':told?`Get everybody home. ${NAME(told.by)} is marching on ${NAME(told.t)}.`:w.owed?`Pay them first. They are owed ${P(w.owed)}.`:days<4?`There is money for ${days<1?'less than a day':few(days,'day','days')}. See to that before anything else.`:broken.length?`Leave the crew to mend the gate at ${NAME(broken[0].t)} before anybody comes back to it.`:ready(2)&&!D[2].on?'Have Oda put a wall up. A few soldiers behind a wall are worth twice as many without.':foe[0]&&foe[0][1]>all.length?`${NAME(foe[0][0])} has more soldiers than we do. I would take on more.`:ready(2)&&unclad(2).length?`We have the numbers. ${few(unclad(2).length,'soldier has','soldiers have')} no steel yet, at ${P(STEEL)} each. ${d.hold?'You told us to wait with that.':h.arms().wait(2)}`:'We are in good order. I have nothing to ask for.';
 h.panel('The state of your soldiers',say,[
  line(icon.man,`${all.length} soldier${all.length===1?'':'s'}`,[few(on,'on duty'),few(rest,'resting'),few(sick,'hurt'),few(away,'with you')].filter(Boolean).join(', ')||'Nobody yet'),
  line(icon.coin,'What they cost',`${P(PAY)} each a day.${w.owed?` They are owed ${P(w.owed)}.`:''}`,`<em>${P(w.day)} a day</em>`),
  ...(ready(2)&&barracks(2)?[line(icon.man,'Recruits',h.recruits().word(2))]:[]),
  {...line(icon.coin,'What there is to pay them',`${P(d.c)} in the defence chest and ${P(cash)} in ${purse().name}.${w.day?` Enough for ${few(days,'day','days')||'less than a day'}, if nothing else is spent.`:''}`),...(ready(2)?{label:'Chest',go}:{})},
  ...l.map(t=>{const m=men(t);return line(icon.arm,NAME(t),m.length?`${m.length} of ${most_(t)} soldiers${t!==2&&m.length<most_(t)?`, so ${most_(t)-m.length} post${most_(t)-m.length>1?'s':''} empty`:''}, ${geared(t)}: ${Drill.tally(m)}. ${state(t)}.`:`No soldiers. ${state(t)}.`,t!==2&&dues(t)?`<em>Owes you ${P(floor(dues(t)))}</em>`:'')}),
  ...(broken.length?[line(icon.wall,'Gates down',broken.map(p=>`The ${side(p)} gate of ${NAME(p.t)}`).join('. ')+'. The crew mends gates before anything else.')]:[]),
  line(icon.key,'The others',foe.length?foe.map(([t,n])=>`${NAME(t)}: ${few(n,'soldier','soldiers')||'no soldiers'}${n?`, ${geared(t)}`:''}${whole(t)?', behind a whole wall':''}`).join('. ')+'.':'Every settlement is yours.'),
  {icon:icon.key,name:back?'Back':'That is all',info:'',cost:'',label:back?'Back':'Close',go:()=>back?back():h.close()}])}
const quarter=()=>[['How do we stand? Give me the report.',()=>report()],...(ready(2)?[...(barracks(2)&&yours(2)?h.recruits().offers():[]),['Show me the defence chest.',()=>panel(2)]]:[])],offers=id=>id==='edric'&&!h.life().folk.some(f=>f.id==='godric'&&!f.gone)?quarter():[];
const row=back=>({icon:'house',name:'Walls and soldiers',info:D[2].on?`${state(2)}. ${P(D[2].c)} in the defence chest.`:'A wall round your land, soldiers, and what you put aside for them.',cost:'',label:'Look',go:()=>panel(2,back)});
const page=()=>'<div class="town"><h3>Defence</h3>'+T4.filter(ready).map(t=>`<p><b>${NAME(t)}</b>: ${state(t).toLowerCase()}, ${soldiers(t).length} soldiers${men(t).length?`, ${geared(t)}`:''}. ${P(D[t].c)} put aside.</p>`).join('')+'</div>';
// things to walk up to: the door in the main gate's tower, and a gate that is shut
const list=[];function near_(){list.length=0;const p0=h.hero();for(const d of D)for(const p of d.list){if(p.kind==='w'||!full(p)||!near(p,14))continue;if(p.main){const q=at(p,OFF,-1.5),e=p.hall||={kind:'gatehouse',name:'the gatehouse',h:1.2,r:.8,reach:2,p};e.x=q.x;e.z=q.z;list.push(e)}if(p.shut&&!attacker(p.t)){const e=p.pass||={kind:'towngate',name:'the gate',h:1.4,r:1.2,reach:3,p};e.x=p.x;e.z=p.z;list.push(e)}}return list}
const attacker=t=>{const q=realm()&&Realm.war;return!!(q&&q.t===t&&q.by===2)};
const verb=e=>e.kind==='gatehouse'?'Go into':e.kind==='towngate'?'Slip through':'';
function use(e){const p=e.p;if(e.kind==='gatehouse')return h.through(()=>h.room().enter(p));const p0=h.hero(),out=(p0.x-p.x)*p.nx+(p0.z-p.z)*p.nz>0,q=out?within(p):outside(p);h.through(()=>({x:q.x,z:q.z,face:atan2(out?-p.nx:p.nx,out?-p.nz:p.nz)}))}
const doorOf=p=>{const q=at(p,OFF,-2);return{x:q.x,z:q.z,face:p.ry+PI}};
// from the top of the tower
const view=p=>{const l=foes(),t=p.t,n=l.filter(b=>dist(b,p)<130);if(n.length){const a=atan2(n[0].x-p.x,-(n[0].z-p.z))/PI*4;return`${n.length} armed ${n.length>1?'people':'person'} on the way, to the ${['north','north-east','east','south-east','south','south-west','west','north-west'][(round(a)+8)%8]}.`}const[a,b]=count(t);return`The road is clear. ${a===b?'The wall runs all the way round, and nothing is moving outside it.':`From up here you can see where the wall stops: ${a} pieces of ${b} are up.`}`};
const dots=()=>{const o=[];for(const d of D)for(const p of d.list)if(p.st&&near(p,60))p.kind==='w'?p.pts.forEach((v,i)=>i%2||o.push([v[0],v[1],0])):o.push([p.x,p.z,1]);return o};
// may something of this size stand here? Not on the line of a wall, whether or not it is built yet
const clear=(x,z,r=0)=>!D.some(d=>d.on&&d.list.some(p=>abs(p.x-x)<20&&abs(p.z-z)<20&&(p.kind==='w'?p.pts.some(v=>hypot(v[0]-x,v[1]-z)<r+1.4):between(p,x,z)<r+4.8)));

// ---- saving. Only the line, how far each piece has got, and the chest
// a stretch of wall is kept as its first point and then one letter for each step, in tenths of a metre
const LET=i=>String.fromCharCode(78+i),short=pts=>{let[x,z]=pts[0].map(v=>round(v*10)),s='';for(const p of pts.slice(1)){const a=round(p[0]*10),b=round(p[1]*10);if(abs(a-x)>38||abs(b-z)>38)return pts.flat();s+=LET(a-x)+LET(b-z);x=a;z=b}return[...pts[0],s]};
const long=l=>{if(typeof l[2]!=='string')return l;const o=[l[0],l[1]];let x=round(l[0]*10),z=round(l[1]*10);for(let i=0;i+1<l[2].length;i+=2){x+=l[2].charCodeAt(i)-78;z+=l[2].charCodeAt(i+1)-78;o.push(x/10,z/10)}return o};
const pack=p=>[p.kind,p.loop,p.st,p.kind==='w'?short(p.pts):[p.x,p.z,p.nx,p.nz],p.main?1:0,p.kind==='w'?0:round(p.hp),p.mend?1:0];
const unpack=a=>{if(!Array.isArray(a)||!Array.isArray(a[3]))return null;a=[...a];a[3]=long(a[3]);if(!a[3].every(Number.isFinite)||!'wgd'.includes(a[0]))return null;const p={kind:a[0],loop:a[1]|0,st:clamp(a[2]|0,0,2),main:a[4]?1:0,hp0:+a[5]||0,mend:a[6]?1:0};if(p.kind==='w'){if(a[3].length<4)return null;p.pts=[];for(let i=0;i+1<a[3].length;i+=2)p.pts.push([a[3][i],a[3][i+1]])}else[p.x,p.z,p.nx,p.nz]=a[3];return p};
const save=()=>D.map(d=>({on:d.on,l:d.list.map(pack),old:d.old.map(pack),now:d.now?[d.now.i,d.now.got]:0,c:d.c+(d.carry?d.carry.c:0),i:d.i+(d.carry?d.carry.i:0),share:d.share,arms:d.arms,steel:d.steel,suits:d.suits,hold:d.hold,lev:d.lev,who:d.who,grave:d.grave,unpaid:d.unpaid,owe:d.owe,scare:d.scare,spare:d.spare,sig:d.sig,want:d.want||0}));
const cards=o=>{const l={};if(o&&typeof o==='object')for(const k in o){const q=o[k];if(!LEVY[k]||!q||typeof q.n!=='string'||typeof q.id!=='string')continue;const s=v=>String(v||'').replace(/[<>&]/g,'').slice(0,40);l[k]={n:s(q.n),g:q.g==='f'?'f':'m',k:s(q.k),id:s(q.id),s:clamp(+q.s||1,.8,1.2),l:q.l&&typeof q.l==='object'?{...q.l}:{}}}return l};
function load(l){queue=[];day=-1;tick=slow=0;for(const t of T4){const d=D[t];for(const p of[...d.list,...d.old])lift(p);for(const n of d.lev)dismiss(t,n);Object.assign(D[t]=fresh(t))}
 for(const f of[...h.life().folk])if(f.levy)h.life().leave(f);for(const f of h.life().folk)if(f.gear){f.max-=8*f.gear;f.hit-=f.gear;f.skill-=.05*f.gear;f.gear=0}
 for(const f of h.life().folk){plated(f,false);if(f.steeled&&typeof Arms!=='undefined')Arms.equip(f,{body:null,head:null});f.steeled=0}
 if(Array.isArray(l))l.forEach((q,t)=>{const d=D[t];if(!d||!q||!Array.isArray(q.l))return;Object.assign(d,{on:q.on?1:0,c:max(0,q.c|0),i:max(0,q.i|0),share:SHARES.includes(q.share)?q.share:0,arms:clamp(q.arms|0,0,3),steel:Array.isArray(q.steel)?q.steel.filter(k=>typeof k==='string'):[],suits:clamp(q.suits|0,0,30),hold:q.hold?1:0,had:Array.isArray(q.steel)?0:clamp(q.arms|0,0,3),who:cards(q.who),grave:Array.isArray(q.grave)?q.grave.filter(k=>typeof k==='string').slice(-8):[],unpaid:q.unpaid|0,owe:max(0,q.owe|0),scare:q.scare|0,spare:q.spare&&typeof q.spare==='object'?{...q.spare}:{},sig:String(q.sig||''),want:Array.isArray(q.want)?q.want:null});
   d.list=q.l.map(unpack).filter(Boolean).map((p,i)=>dressed(p,t,i));d.old=(q.old||[]).map(unpack).filter(Boolean).map((p,i)=>dressed(p,t,900+i));for(const p of d.list)if(p.kind!=='w')p.hp=p.mend?0:clamp(p.hp0||p.max,1,p.max);d.ring=d.list.length?ringOf(d):null;order(d);for(const p of[...d.list,...d.old])stand(p);const w=Array.isArray(q.now)&&d.list[q.now[0]];if(w){d.now=w;w.got=q.now[1]&&typeof q.now[1]==='object'?{...q.now[1]}:{}}
   d.crew=(Array.isArray(q.lev)?q.lev:[]).filter(n=>IDS(t).includes(n))});for(const t of T4)tell(t)}
// the soldiers come back after the barracks and the towns are in place
function muster(){for(const d of D)if(d.crew){for(const n of d.crew){d.lev.push(n);enlist(d.t,n)}d.crew=null}for(const d of D){if(d.had)d.steel=men(d.t).slice(0,round(men(d.t).length*d.had/3)).map(f=>f.id);d.had=0;d.steel=d.steel.filter(k=>h.life().folk.some(f=>f.id===k))}h.barracks().resettle()}
return{missing,scarce,known,guards:t=>men(t).length,most:most_,HIRE,ready2:()=>ready(2),widen,anyone,D,plan,draw,begun,next,left,begin,done,resume,stand,lift,gates,whole,inside,danger,set,strike,breach,barred,apart,batter,ways,outside,within,line:t=>D[t].ring,soldiers,level,panel,row,page,near:near_,verb,use,update,pass,follow,clear,save,load,muster,dots,hire,lose,arm,pay,unclad,lacks,geared,grade,lost,strip,STEEL,morning,spend,fetch,doorOf,chestAt,state,count,view,wages,report,quarter,offers,get queue(){return queue},rest(){while(queue.length)model(queue.pop())}}}})();
