// The land clearer: work that anybody in the player's town can be given. They go round the land that is yours and take away what lies about on it:
// boulders, bushes, fallen branches, and the stumps of felled trees. A boulder is broken into stones and a bush cut into branches where it stands. What
// comes of it lies there on the ground until it has been carried, an armful at a time, to the timber yard, or to a pile by the tavern while there is no
// yard or no room in it. Trees that are standing are left alone. What is gone stays gone, and the ground can be walked and built on.
// How a person walks, holds things and is seen comes from yards.js.
// Clearing(W, h). h: life, estate, yards, razing, hour, hero, raided, uproot, puff, crack, log, say, save
const Clearing=(()=>{
const T=THREE,{sin,cos,PI,random:R,min,max,floor,round,hypot}=Math,{Kit,cyl,shade,stoneG}=Models,OWN=2,JOB='land clearer';
const hash=(n,k)=>{const v=sin(n*127.1+k*311.7)*43758.5453;return v-floor(v)};
const ASK='The land wants clearing. There are bushes and boulders all over it.',HAIL='Bushes and boulders? Good. They do not argue, and in the evening you can see what you have done.';

const make=(W,h)=>{
// ARM: what one person can carry. WORDS: what each thing is called
const KEYS=['log','stick','stone'],ARM={stone:5,stick:9,log:2},PILE='the clearing',TILE=35,WORDS={stone:['boulder','boulders'],bush:['bush','bushes'],litter:['fallen branch','fallen branches'],stump:['stump','stumps']},UNIT={log:['log','logs'],stick:['branch','branches'],stone:['stone','stones']};
const far=(a,b)=>hypot(a.x-b.x,a.z-b.z),near=(q,d)=>far(q,h.hero())<d,X=()=>h.estate(),Y=()=>h.yards(),folk=id=>h.life().folk.find(f=>f.id===id),first=f=>f.name.replace(/^Old /,'').split(/[ ,]/)[0],END=['Goodbye.',0];
const and=l=>l.length>1?l.slice(0,-1).join(', ')+' and '+l[l.length-1]:l[0]||'',sum=m=>KEYS.reduce((n,k)=>n+(m[k]||0),0),say=(m,w=UNIT)=>and(Object.keys(w).filter(k=>m[k]>0).map(k=>`${m[k]} ${w[k][m[k]>1?1:0]}`));
// what each thing gives. A boulder the size of a person gives a dozen stones or more, a small one three or four
const YIELD={stone:q=>({stone:round(1+5*q.s+q.s*q.s)}),bush:q=>({stick:round(2+2*q.s)}),litter:()=>({stick:3}),stump:()=>({log:1,stick:2})};
const SECS={stone:q=>12+13*q.s,bush:()=>9,litter:()=>4,stump:()=>18};

// ---- what is lying about on the land. heaps: what has been cut or broken, and not been carried yet
let heaps=[],bad=new Map(),clock=0,seen=null,seenAt=-1e9,lifted=[],cut=[];
const mineAt=q=>!X().beyond(q.x,q.z,0);
function look(){const o=[],add=(kind,q,s)=>{if(!mineAt(q)||q.clr||(bad.get(q)||0)>clock)return;o.push({kind,q,x:q.x,z:q.z,s})};
 for(const q of Wilds.stones)if(q.x<150&&q.z>200&&q.z<310&&!used(q))add('stone',q,q.s);
 for(let i=2;i<6;i++)for(let j=8;j<11;j++)for(const q of Wilds.shrubs(i,j))if(!q.off&&!W.ways.bareAt(q.x,q.z))add(q.k,q,q.s);
 for(const q of W.trees)if(q.gone>0&&!q.dug&&!q.held)add('stump',q,1);return o}
// somebody else is breaking stone there
const used=q=>h.life().folk.some(f=>f.yd&&f.yd.src===q||f.crew&&f.crew.src&&f.crew.src.rock===q);
const left=()=>{if(!seen||clock-seenAt>4){seen=X().open()?look():[];seenAt=clock}return seen},stale=()=>{seenAt=-1e9};
const all=()=>left().length+heaps.length;
// where it goes, and how much of it there is room for
const hall=()=>X().E.hall,pile=()=>h.razing().piles().find(p=>p.of===PILE&&sum(Object.fromEntries(p.mat))),base=()=>Y().built(OWN)||hall();
const room=k=>Y().has(OWN)?max(0,floor(Y().CAP[k]-Y().Y[OWN].n[k])):0;
function goal(m){if(KEYS.some(k=>m[k]>0&&room(k)>0)){const k=m.stone>0?'stone':m.log>0?'log':'stick';return Y().tools.spot(OWN,k)}const p=pile(),o=hall();const q=p||h.razing().room({x:o.x,z:o.z,ry:o.ry},5.5);return{...Y().tools.beside(q,1.5,q),to:q}}
function stash(m){const rest={};let any=0,n=0;for(const k of KEYS)if(m[k]>0){const q=Y().put(OWN,k,m[k]);n+=q;if(m[k]>q){rest[k]=m[k]-q;any=1}}if(any){const o=hall();h.razing().leave({x:o.x,z:o.z,ry:o.ry,near:5.5},rest,PILE)}return n}
// the thing itself is gone. What it was made of is handed back
function clear(o){const q=o.q,m=YIELD[o.kind](q);if(o.kind==='stone'){Wilds.lift(q);lifted.push(q)}else if(o.kind==='stump')h.uproot(q);else{Wilds.cut(q);cut.push(q)}stale();return m}

function drawHeap(p){if(p.g){W.scene.remove(p.g);p.g.traverse(q=>{if(q.isMesh)q.geometry.dispose()});p.g=null}if(!sum(p.m)||!near(p,90))return;const k=new Kit(true),y0=W.height(p.x,p.z),g=(x,z)=>W.height(p.x+x,p.z+z)-y0;
 for(let i=0;i<min(20,p.m.stone);i++){const ring=i<11?0:i<17?1:2,a=i*2.4,r=(ring?.3-.14*ring:.24+.26*hash(i,1)),x=sin(a)*r,z=cos(a)*r;k.add(stoneG(.13+.05*hash(i,2),i%9),shade(0x8d8096,.75+hash(i,7)*.4),x,g(x,z)+.07+ring*.15,z,0,i)}
 for(let i=0;i<min(14,p.m.stick);i++){const x=(hash(i,5)-.5)*.5,z=(hash(i,6)-.5)*.3;k.add(cyl(.01,.018,.8+hash(i,3)*.4,5),shade(0x6a5040,.8+hash(i,4)*.4),x,g(x,z)+.04+(i/5|0)*.045,z,PI/2,(hash(i,8)-.5)*.9)}
 for(let i=0;i<min(4,p.m.log);i++)k.add(cyl(.12,.15,.6,10),shade(0x6a4b38,.9),.5+i*.28,g(.5+i*.28,0)+.12,0,PI/2);
 p.g=k.mesh();p.g.position.set(p.x,y0,p.z);W.scene.add(p.g)}
function heap(x,z,m){const p={x,z,m:{log:0,stick:0,stone:0},g:null};for(const k of KEYS)p.m[k]=floor(m[k]||0);if(!sum(p.m))return null;heaps.push(p);drawHeap(p);return p}
function lose(p){p.m={log:0,stick:0,stone:0};drawHeap(p);heaps=heaps.filter(q=>q!==p)}

// ---- who does it. The post is there while there is something to do, and there are two when there is a lot of it
const hands=()=>X().open()?X().workers('clear').map(folk).filter(Boolean):[];
const sites=()=>{if(!X().open()||!hall())return[];const n=all(),w=X().workers('clear').length;return n>24?[hall(),hall()]:n>(w?0:2)?[hall()]:[]};
const short=()=>.1+.2*min(1,all()/12);
const time=()=>{const q=h.hour();return q>=6.9&&q<16.6};
function choose(f,d=1e9){let best=null,bs=1e9;const b=base(),score=o=>far(o,f)+.6*far(o,b);
 for(const p of heaps){if(p.by||(bad.get(p)||0)>clock||far(p,f)>d)continue;const v=score(p)-25;if(v<bs){bs=v;best={kind:'heap',q:p,x:p.x,z:p.z}}}
 for(const o of left()){if(o.q.clr||o.kind!=='stump'&&o.q.off||o.kind==='stump'&&!(o.q.gone>0)||far(o,f)>d)continue;const v=score(o)-(o.kind==='stone'||o.kind==='stump'?f.woody?45:10:0);if(v<bs){bs=v;best=o}}return best}
const armful=m=>m.stone>=ARM.stone||m.stick>=ARM.stick-2||m.log>=ARM.log;

// ---- the work, as a list of things to do one after another. q.load is what they have on them
function lift(q,p){// from the heap into their arms. Stone and wood are not carried together
 const m=q.load,stone=p.m.stone>0&&!m.stick&&!m.log;for(const k of stone?['stone']:['log','stick']){const n=p.m[k]+m[k]<=ARM[k]+2?p.m[k]:min(p.m[k],max(0,ARM[k]-m[k]));if(n>0){p.m[k]-=n;m[k]+=n}}p.by=0;sum(p.m)?drawHeap(p):lose(p)}
function steps(f,q,o){const T=Y().tools,p=o.q,reach=o.kind==='stone'?.75*p.s+.65:o.kind==='heap'?.75:o.kind==='bush'?1:.9,at=T.beside(o,reach,f),l=[];let h1=o.kind==='heap'?p:null;
 if(o.kind!=='heap'){const secs=SECS[o.kind](p),hit=o.kind!=='litter',n0=Wilds;l.push({at,r:.5,look:o,act:{stone:'rock',bush:'chop',litter:'pick',stump:'rock'}[o.kind],tool:{stone:'pick',bush:'axe',stump:'pick'}[o.kind],secs,every:hit?.95:0,
   hit(u){T.knock(f,o,.06);if(near(f,30))h.puff(o.x,W.height(o.x,o.z)+.35,o.z,.09);if(o.kind==='stone')n0.chip(p,u>.72?.55:u>.4?.8:1)},
   then(){p.clr=0;const m=clear(o);if(near(f,35)){h.crack(o);for(let i=0;i<4;i++)h.puff(o.x+(R()-.5)*.8,W.height(o.x,o.z)+.3,o.z+(R()-.5)*.8,.2)}h1=heap(o.x,o.z,m);if(h1)h1.by=f.id;q.src=h1;if(o.kind==='stone'&&near(f,45))h.log(`${first(f)} has broken up a boulder. That is ${say(m)}.`,'b')}})}
 l.push({get at(){return h1?T.beside(h1,.7,f):at},r:.6,get look(){return h1||o},act:'pick',secs:2.5,then(){if(h1)lift(q,h1);q.src=null;arms(f,q)}});return l}
const arms=(f,q)=>{const m=q.load,t=Y().tools;m.stone?t.held(f,'rocks'):m.log||m.stick?t.held(f,'timber',!m.log):t.held(f)};
function home(f,q){const g=goal(q.load);return[{at:g,r:.6,look:g.to||g,act:'pick',secs:2.5,then(){const m={...q.load},n=stash(m);f.woody=!m.stone;q.load={log:0,stick:0,stone:0};Y().tools.held(f);if(near(f,24))h.log(`${first(f)} brings ${say(m)} ${n===sum(m)?'to the timber yard':'to the pile by the tavern'}.`,'b');h.save()}}]}
function claim(f,q,o){q.src=o.q;o.kind==='heap'?o.q.by=f.id:o.q.clr=1;q.l=steps(f,q,o);q.i=0;q.on=q.there=0}
function begin(f){const o=choose(f);if(!o)return false;f.cl={load:{log:0,stick:0,stone:0},t:0,n:0,src:null};claim(f,f.cl,o);f.busy=1;f.errand='clear';f.hidden=false;f.sat=false;f.wait=999;f.path=[];Y().tools.held(f);return true}
// whatever happens, nothing is lost: what they carry is put down where they stand
function drop(f){const q=f.cl;if(!q)return;if(q.src){q.src.clr=0;if(q.src.by)q.src.by=0;if(q.src.m0)Wilds.chip(q.src,1)}f.cl=null;f.busy=0;f.errand=null;f.path=[];f.wait=3;Y().tools.held(f);if(sum(q.load))heap(f.x,f.z,q.load);if(f.gone||f.down>0||f.guest||f.bed)return;const j=f.jobs&&(f.jobs[f.ji||0]||f.jobs[0]);if(j)f.path=h.find(j[0],j[1],.05,f.x,f.z)}
// woody: the last load was wood, so a boulder comes first if there is one. That way both get done
// what comes next: another bush close by while there is room in their arms, then home with it
function next(f,q){const m=q.load,ours=X().workers('clear').includes(f.id)&&time();if(sum(m)){if(ours&&!m.stone&&!armful(m)){const o=choose(f,13);if(o&&o.kind!=='stone'&&!(o.kind==='heap'&&o.q.m.stone)){claim(f,q,o);return true}}q.l=home(f,q);q.i=0;q.on=q.there=0;return true}
 const o=ours&&choose(f);if(!o){drop(f);return true}claim(f,q,o);return true}
function run(f,dt,talk){const q=f.cl,t=Y().tools;if(h.raided(OWN)&&far(f,X().LAND)<80){drop(f);return false}if(talk){t.face(f,h.hero());t.look(f,dt,'chat',{look:h.hero()});return true}
 const s=q.l[q.i];if(!s)return next(f,q);
 if(!q.on){q.on=1;q.t=q.n=q.b=0;q.path=null;q.p=s.at;q.stuck=0;if(s.tool&&!sum(q.load))t.held(f,s.tool)}
 if(!q.there){const g=t.go(f,q,q.p,s,dt);if(g<0){// there is no way to it: something else, and this one again another day
    if(q.src){bad.set(q.src,clock+W.DAY);q.src.clr=0;q.src.by=0;q.src=null;stale();q.l=[];return true}f.x=q.p.x;f.z=q.p.z}
  else if(!g){t.look(f,dt,'',{free:1,look:near(f,4.5)?h.hero():null});return true}q.there=1;q.t=0;t.face(f,s.look);if(s.tool)t.held(f,s.tool)}
 t.look(f,dt,s.act);q.t+=dt;if(s.every){const was=floor(q.b);q.b+=dt/s.every;if(floor(q.b)!==was)s.hit(q.t/s.secs)}if(q.t<s.secs)return true;
 s.then();if(!f.cl)return true;q.there=q.on=0;q.i++;return true}
const visit=(f,dt,talk)=>f.cl?run(f,dt,talk):false;

// ---- every frame, and now and then
let tick=0;function update(dt){clock+=dt;if((tick-=dt)>0)return;tick=1;if(!X().open()||!hall())return;
 for(const p of heaps)if(!!p.g!==near(p,88))drawHeap(p);
 const l=hands();if(!l.length)return;if(!all()){for(const f of l)if(!f.cl){X().dismiss(f);h.log(`Your land is clear. ${first(f)} is looking for other work.`,'g')}return}
 if(time()&&!h.raided(OWN))for(const f of l)if(!f.cl&&Y().tools.free(f)&&(f.rc=(f.rc||0)-1)<0&&!begin(f))f.rc=20}
// while you sleep they go on, at the pace of somebody who has to walk there and back
function pass(sec){if(!X().open()||!hall())return;for(const f of h.life().folk)if(f.cl)drop(f);const day=W.DAY/24,q=h.hour();let on=0;for(let i=0;i<sec;i+=30){const k=((q-(sec-i)/day)%24+24)%24;if(k>=6.9&&k<17)on+=30}
 const l=hands();if(!l.length)return;let n=on*l.length;const b=base();for(let i=0;i<200&&n>0;i++){stale();const o=choose(b);if(!o)break;const m=o.kind==='heap'?{...o.q.m}:YIELD[o.kind](o.q),c=(o.kind==='heap'?0:SECS[o.kind](o.q))+max(1,Math.ceil(m.stone/ARM.stone||0),(m.stick||0)/ARM.stick)*(far(o,b)*2/1.45+8);if(n<c&&R()>n/c)break;n-=c;if(o.kind==='heap')lose(o.q);else clear(o);stash(m)}stale()}

// ---- what can be asked, and the line on the Town tab
function count(){const c={};for(const o of left())c[o.kind]=(c[o.kind]||0)+1;return c}
function offers(id){const f=folk(id);if(!f||!X().workers('clear').includes(id))return[];return[['How much is left to clear?',()=>{const s=say(count(),WORDS);h.say(s?`I still see ${s}.${heaps.length?' And some of what I have cut has to be carried yet.':''}`:'Nothing. You could roll an egg from one end to the other.',[END])}]]}
const page=()=>{if(!X().open())return'';const c=count(),s=say(c,WORDS),l=hands();return s||heaps.length?`<div class="town"><h3>Clearing the land</h3><p>Still on your land: ${s||'only what has to be carried away'}. ${l.length?`${and(l.map(first))} ${l.length>1?'are':'is'} clearing it.`:'Ask one of your people to clear it.'} Stone and branches go to ${Y().has(OWN)?'the timber yard':'a pile by the tavern until you have a timber yard'}.</p></div>`:''};

// ---- saving. What somebody has in their arms counts as lying where they are
const r1=v=>round(v*10)/10,key=q=>[round(q.x*10),round(q.z*10)];
const save=()=>({s:lifted.map(key),b:cut.map(q=>q.id),h:[...heaps.map(p=>[r1(p.x),r1(p.z),...KEYS.map(k=>p.m[k])]),...h.life().folk.filter(f=>f.cl&&sum(f.cl.load)).map(f=>[r1(f.x),r1(f.z),...KEYS.map(k=>f.cl.load[k])])]});
// goes before the buildings are set up again, because the ground a boulder stood on may have a house on it now
function load(d){for(const f of h.life().folk)if(f.cl){const q=f.cl;if(q.src){q.src.clr=0;q.src.by=0;if(q.src.m0)Wilds.chip(q.src,1)}f.cl=null;f.busy=0;f.errand=null;f.path=[];Y().tools.held(f)}for(const p of[...heaps])lose(p);heaps=[];bad.clear();stale();d=d&&typeof d==='object'?d:{};
 const S=new Set((Array.isArray(d.s)?d.s:[]).map(String)),B=new Set((Array.isArray(d.b)?d.b:[]).map(String));
 lifted=lifted.filter(q=>S.has(String(key(q)))||(Wilds.lay2(q),false));for(const q of[...Wilds.stones])if(S.has(String(key(q)))){Wilds.lift(q);lifted.push(q)}
 cut=cut.filter(q=>B.has(q.id)||(Wilds.regrow(q),false));for(const id of B){const[i,j,n]=id.split('.').map(Number);if(!(i>=0&&i<30&&j>=0&&j<30))continue;const q=Wilds.shrubs(i,j).find(q=>q.id===id);if(q&&!q.off){Wilds.cut(q);cut.push(q)}}
 for(const p of Array.isArray(d.h)?d.h:[])if(Array.isArray(p)&&Number.isFinite(p[0])&&Number.isFinite(p[1]))heap(p[0],p[1],Object.fromEntries(KEYS.map((k,i)=>[k,W.clamp(+p[i+2]||0,0,60)])))}
// for somebody else who takes one away: a job for the player, say. It stays gone like the others
const remove=(kind,q)=>clear({kind,q});
return{remove,visit,update,pass,save,load,sites,short,offers,page,left,count,choose,begin,drop,all,get heaps(){return heaps},get lifted(){return lifted},busy:f=>!!f.cl}};
return Object.assign(make,{JOB,ASK,HAIL})})();
