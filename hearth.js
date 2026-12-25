// Firewood. When it is cold, homes burn wood. In Greywater, Thornmere and Saffra it comes off the timber shelf, so a cold spell takes more and a mild one
// less. In your own town there is a log pile near the tavern: people with nothing else to do cut wood for it, you can add your own logs, and each household
// carries home what it needs. A home without wood gets cold, and people from a cold home work a little slower until it is warm again. Nobody leaves for it.
// To take it all out again, set ON to false. The pile goes, and saves are not harmed. hunger.js does not need this file, but this needs hunger.js (Weak).
// Hearth(W, h). h: life, nights, estate, towns, econ, find, hour, hero, near (in the open air), yards (or nothing), talking, say2, log, panel, close, count, take, things, taken, raided, save, sound
const Hearth=(()=>{
const ON=true;
// ARM: logs in an armful. CUT: logs from one trip to the trees. LOW: below this they cut more. BURN: logs a home burns on an ordinary day. MEAN: how cold it is on average, by day and night and in all weathers
const ARM=3,CUT=4,CAP=60,LOW=24,BURN=1.3,INN=2.5,START=12,MEAN=[.484,.484,.484,.248],KEEP=[8,20,0,8],MOST=.3,COLD=.4,SPARE=6,YARD=30;
const LINES=['There is no wood in the house. I slept in my coat.','You can see your breath in our kitchen.','A log or two would make all the difference.'];
return(W,h)=>{
const DAY=W.DAY,T=THREE,R=Math.random,{clamp,smooth}=W,any=l=>l[R()*l.length|0],P2=[0,1,2,3],gap=(a,b)=>Math.hypot(a.x-b.x,a.z-b.z),first=f=>f.name.replace(/^Old /,'').split(/[ ,]/)[0];
const fresh=()=>({a:MEAN.slice(),c:[0,0,0,0],logs:START,at:null,home:{}});let n=fresh(),slow=0,said=35,told=-9,pile=null,cell=-1,drawn=-1;
const econ=()=>h.econ(),own=()=>h.estate(),open=()=>own().open(),today=()=>econ().n.day;

// ---- how cold it is, 0 to about 1.3. Weather.wx is the valley's own weather, wherever you are
const dark=q=>q<12?1-smooth(5.5,9,q):smooth(17,20.5,q);
const cold=(t,q=h.hour())=>{const w=Weather.wx;return t===3?.04+.4*dark(q):.1+.4*dark(q)+.4*w.snow+.3*w.white+.2*w.rain+.1*w.fog};
const allDay=t=>{let a=0;for(let i=0;i<12;i++)a+=cold(t,i*2);return a/12};
// what the old towns burn, next to an ordinary day: half of it is for cooking, and half follows the cold. When there is little left, the rest is kept for work
const short=t=>econ().n.t[t].s.timber<KEEP[t],burn=t=>!ON||t===2?1:short(t)?.5:.5+.5*n.a[t]/MEAN[t];

// ---- the homes of your own town, and the wood in each
const homes=()=>open()?h.nights.homes.filter(q=>q.town===2&&q.who.length):[],key=q=>Math.round(q.x)+','+Math.round(q.z),need=q=>BURN*(q.inn?INN:1);
const folk=id=>h.life().folk.find(f=>f.id===id);
function fires(d,k){for(const q of homes()){const e=n.home[key(q)]||={w:2,c:0},use=need(q)*k/MEAN[2]*d;e.w-=use;const out=e.w<=0;if(out)e.w=0;e.c=out&&k>COLD?Math.min(1,e.c+d/.3):Math.max(0,e.c-d/.12)}
 const l=new Set(homes().map(key));for(const k in n.home)if(!l.has(k))delete n.home[k]}
function chill(d,k){for(const t of[0,1,3])n.c[t]=short(t)&&(k?k[t]:cold(t))>COLD?Math.min(1,n.c[t]+d/.3):Math.max(0,n.c[t]-d/.12)}
function show(){const mine={};for(const q of homes()){const e=n.home[key(q)];if(e&&e.c>0)for(const id of q.who)mine[id]=e.c}
 for(const f of h.life().folk){const c=f.child||f.watch||f.ruler||f.passing?0:(f.town||0)===2?mine[f.id]||0:n.c[f.town||0];f.chilled=c*MOST;f.m.weak=Weak(f)}}

// ---- the pile itself, between two posts. It is drawn again when enough logs have come or gone to see it
const spot={kind:'woodpile',name:'the log pile',x:0,z:-900,h:.7,r:1,reach:2.4};
function clear(){if(pile){W.scene.remove(pile);pile.traverse(o=>{if(o.isMesh)o.geometry.dispose()});pile=null}if(cell>=0){W.block[cell]=0;cell=-1}const i=h.things.indexOf(spot);if(i>=0)h.things.splice(i,1);drawn=-1}
const good=(x,z)=>[[0,0],[1,0],[-1,0],[0,1],[0,-1]].every(([a,b])=>W.free(x+a,z+b))&&W.paved(x,z)<.2&&W.pathDist(x,z)>1.1&&!own().beyond(x,z,1.5)&&!h.taken(x,z,1.6);
function place(){const d=own().DOOR;if(n.at&&good(...n.at))return true;n.at=null;for(let r=4.5;r<16&&!n.at;r+=.8)for(let a=0;a<6.28;a+=.4){const x=Math.floor(d.x+Math.sin(d.face+1.4+a)*r)+.5,z=Math.floor(d.z+Math.cos(d.face+1.4+a)*r)+.5;if(good(x,z)&&h.find(d.x,d.z,1.2,x,z).length){n.at=[x,z];break}}return!!n.at}
function draw(){if(!open()||!n.at)return;const c=Math.min(21,Math.ceil(n.logs/2));if(c===drawn)return;drawn=c;if(pile){W.scene.remove(pile);pile.traverse(o=>{if(o.isMesh)o.geometry.dispose()})}
 const{Kit,cyl,shade,C}=Models,k=new Kit(true),hash=(a,b)=>{const v=Math.sin(a*127.1+b*311.7)*43758.5453;return v-Math.floor(v)};for(const e of[-1,1])k.add(cyl(.05,.065,1.35,8),shade(C.wood,1.3),e*.82,.55,0,.02*e,0,-.04*e);
 for(let i=0;i<c;i++){const row=i/7|0,x=((i%7)-3)*.215+(row&1?.06:-.04),y=.11+row*.19,z=(hash(i,1)-.5)*.12,r=.09+hash(i,2)*.018;k.add(cyl(r,r*1.06,1.05,9),shade(0x6a4b38,.8+hash(i,3)*.4),x,y,z,Math.PI/2,0,hash(i,4)*3).add(cyl(r*.8,r*.8,1.062,9),shade(0xb98f62,.9+hash(i,5)*.25),x,y,z,Math.PI/2)}
 pile=k.mesh();pile.position.set(n.at[0],W.height(...n.at),n.at[1]);pile.rotation.y=own().DOOR.face+.3;W.scene.add(pile)}
function stand(){if(pile||!open()||!place())return;cell=W.cell(...n.at);W.block[cell]=1;Object.assign(spot,{x:n.at[0],z:n.at[1]});h.things.push(spot);draw()}
const add=q=>{n.logs=clamp(n.logs+q,0,CAP);draw()};

// ---- who fetches it. A trip is an errand like those in trips.js, which walks it and tidies up after it
const idle=f=>!(f.child||f.kid||f.watch||f.ride||f.place||f.keep||f.serve||f.errand||f.guest||f.bed||f.toil||f.away||f.pack||f.crew||f.hidden||f.lead||f.down>0||f.flee>0||f.trip||f.visit||f.busy||f.taxed||f.dodge||f.passing||f.ruler)&&h.talking()!==f;
const hands=any_=>h.life().folk.filter(f=>f.town===2&&idle(f)&&(any_||!econ().trips.maker(f)&&econ().trips.free(f)));
const out=k=>h.life().folk.some(f=>f.errand&&f.errand.kind===k),go=(f,kind,steps)=>{f.errand={kind,v:1.4,steps};f.path=[];f.wait=999};
const by=()=>({x:n.at[0],z:n.at[1],r:1.5});
function tree(){const[x,z]=n.at,l=[];for(const t of Wilds.wood)if(!t.gone&&!t.held&&Math.abs(t.x-x)<60&&Math.abs(t.z-z)<60)l.push(t);return l.sort((a,b)=>gap(a,{x,z})-gap(b,{x,z})).slice(0,12)}
// with a timber yard in town (yards.js, not needed here) the wood comes from its log stacks, as long as the builders have plenty left
const yard=()=>{const y=h.yards&&h.yards();return y&&y.has(2)&&y.count(2,'log')>YARD?y:null};
function fetch(f,y){const p=h.towns.at(y.built(2),-1,.6);let c=0;go(f,'wood',[{to:()=>({x:p.x,z:p.z,r:.7}),act:'pick',tool:'',secs:4,then(){const y=yard();c=y?y.take(2,'log',CUT):0;W.held(f.m.hand,c?'timber':undefined)}},{to:by,act:'pick',secs:4,then(){add(c)}},{to:by,act:'stand',tool:'',secs:.5}]);return true}
function cutter(f){const y=yard();if(y)return fetch(f,y);const l=tree();if(!l.length)return false;const t=l[R()*l.length|0];go(f,'wood',[{to:()=>({x:t.x,z:t.z,r:1.4}),act:'chop',tool:'axe',secs:22},{to:by,act:'pick',tool:'timber',secs:4,then(){add(CUT)}},{to:by,act:'stand',tool:'',secs:.5}]);return true}
function pays(f){if(econ().pocket(f)>=SPARE+1){const c=econ().take(f,1);econ().credit(2,c,'wood')}}
function carry(q){const f=q.who.map(folk).find(f=>f&&f.town===2&&idle(f)&&econ().trips.free(f))||q.who.map(folk).find(f=>f&&f.town===2&&idle(f));if(!f)return false;let c=0;
 go(f,'logs',[{to:by,act:'pick',tool:'',secs:4,then(){c=Math.min(ARM*(q.inn?2:1),Math.floor(n.logs));if(c){add(-c);pays(f)}W.held(f.m.hand,c?'timber':undefined)}},{to:()=>({x:q.step.x,z:q.step.z,r:.5}),act:'pick',secs:2,then(){const e=n.home[key(q)]||={w:0,c:0};e.w+=c}}]);return true}
function rounds(){const q=h.hour();if(!pile||q<7||q>18||h.raided(2)||Weather.wx.rain>.6)return;
 if(n.logs>=1&&!out('logs')){const l=homes().map(q=>({q,d:wood_(q)/need(q)})).filter(e=>e.d<1.4).sort((a,b)=>a.d-b.d);for(const e of l)if(carry(e.q))break}
 if(n.logs<LOW&&!out('wood')&&q<16.5){const l=hands(false);if(l.length)cutter(any(l));else if(n.logs<6){const k=hands(true);if(k.length)cutter(any(k))}}}
const wood_=q=>(n.home[key(q)]||{w:2}).w;

// ---- you, at the pile
function use(){const have=h.count('log'),room=Math.floor(CAP-n.logs),l=homes(),c=l.filter(q=>(n.home[key(q)]||{c:0}).c>.2).length,put=q=>({icon:'log',name:q===have||q===room?`Add ${q} log${q===1?'':'s'}, as many as you can`:`Add ${q} logs`,info:'',cost:'',label:'Add',go:()=>{h.take('log',q);add(q);h.sound();h.save();use()}}),most=Math.min(have,room);
 h.panel('The log pile',`${Math.floor(n.logs)} of ${CAP} logs. Your people burn about ${Math.max(1,Math.round(l.reduce((a,q)=>a+need(q),0)*n.a[2]/MEAN[2]))} a day in this weather, and fetch them from here. ${c?`${c===1?'One home has':`${c} homes have`} no wood and ${c===1?'is':'are'} cold.`:'Every home is warm.'}`,[...[4,12].filter(q=>q<most).map(put),...(most>0?[put(most)]:[{icon:'log',name:room<1?'The pile is full':'You have no logs with you',info:room<1?'':'Fell a tree, and bring them here.',cost:'',off:true,label:'Add',go(){}}]),{icon:'key',name:'That is all',info:'',cost:'',label:'Close',go:()=>h.close()}])}

// ---- by the clock
function talk(d){if((said-=d)>0)return;said=30+R()*30;if(h.talking()||!h.near())return;const p=h.hero(),l=h.life().folk.filter(f=>f.chilled>.15&&gap(f,p)<13&&!f.hidden&&!f.bed&&!f.guest);if(l.length)h.say2(any(l),any(LINES))}
function warn(){if(!open()||today()-told<1)return;const c=homes().filter(q=>(n.home[key(q)]||{c:0}).c>.6).length;if(c){told=today();h.log(`${c===1?'A home':`${c} homes`} in ${own().E.name} ${c===1?'has':'have'} run out of firewood. Logs can be added to the pile near the tavern.`,'r')}}
function update(dt){if(!ON)return;if((slow+=dt)<1)return;const d=slow;slow=0;for(const t of P2)n.a[t]+=(cold(t)-n.a[t])*Math.min(1,d/(DAY*.5));if(open()){stand();fires(d/DAY,cold(2));rounds()}else if(pile)clear();chill(d/DAY);show();talk(d);warn()}
// while you sleep the same is done, and added up: wood is cut by day, carried home, and burnt
function pass(sec){if(!ON)return;const k=P2.map(allDay),q=h.hour();for(const t of P2)n.a[t]+=(k[t]-n.a[t])*Math.min(1,sec/DAY);
 if(open()){stand();if(pile)for(let s=1800/24;s<=sec;s+=1800/24){const u=((q-(sec-s)/75)%24+24)%24;fires(1/24,k[2]);if(u<7||u>18)continue;if(n.logs<LOW&&R()<.6&&h.life().folk.some(f=>f.town===2&&!f.child&&!f.passing&&!f.serve&&!econ().trips.maker(f))){const y=yard();n.logs+=y?y.take(2,'log',CUT):CUT}
  for(const e of homes())if(wood_(e)/need(e)<1.4&&n.logs>=1){const c=Math.min(ARM*(e.inn?2:1),Math.floor(n.logs)),f=e.who.map(folk).find(Boolean);n.logs-=c;n.home[key(e)].w+=c;if(f)pays(f)}}add(0)}
 chill(sec/DAY,k);show()}
const page=()=>{if(!ON)return'';const l=[0,1,3].filter(t=>n.c[t]>.3).map(t=>h.towns.TOWN[t].name),c=homes().filter(q=>(n.home[key(q)]||{c:0}).c>.2).length;return`<div class="town"><h3>Firewood</h3>${open()&&pile?`<p>${Math.floor(n.logs)} logs on your town’s pile. ${c?`${c===1?'One home is':`${c} homes are`} cold for want of wood.`:'Every home is warm.'}</p>`:''}<p>${l.length?`Homes are cold in ${l.join(' and ')}, where timber has run low.`:'The other towns have enough wood to burn.'}</p></div>`};
const r2=v=>Math.round(v*100)/100;
return{ON,cold,allDay,burn,use,page,update,pass,homes,rounds,spot,MEAN,get n(){return n},
 save:()=>ON?{a:n.a.map(r2),c:n.c.map(r2),logs:r2(n.logs),at:n.at,home:Object.fromEntries(Object.entries(n.home).map(([k,e])=>[k,[r2(e.w),r2(e.c)]]))}:undefined,
 load(d){clear();n=fresh();slow=0;told=-9;const num=(v,a,b,e)=>Number.isFinite(v)?clamp(v,a,b):e;if(ON&&d&&typeof d==='object'){if(Array.isArray(d.a))n.a=P2.map(t=>num(d.a[t],0,1.5,MEAN[t]));if(Array.isArray(d.c))n.c=P2.map(t=>num(d.c[t],0,1,0));n.logs=num(d.logs,0,CAP,START);if(Array.isArray(d.at)&&d.at.slice(0,2).every(Number.isFinite))n.at=d.at.slice(0,2);for(const k in d.home||{}){const e=d.home[k];if(Array.isArray(e))n.home[k]={w:num(e[0],0,99,0),c:num(e[1],0,1,0)}}}show()}}}})();
