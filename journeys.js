// Journeys: pick a place from the saddle, and the horse takes you there by the roads.
// This file knows the places, the way between them, and the list on screen. game.js still does the riding: it follows
// the same path that a click on the ground gives, and this file keeps that path topped up a little way ahead.
const Journeys=(W,h)=>{ // h: horses, hero, find, clear, path (reads it), ride (sets it), house, camp, ready, log
const $=(t,p,o={})=>{const e=Object.assign(document.createElement(t),o);p.append(e);return e},far=(a,b)=>Math.hypot(a.x-b.x,a.z-b.z);
const CANTER=10.5,AHEAD=42;

// ---- places. r: how near is near enough
const HERE=[{name:'Greywater',note:'the south gate',x:-1.5,z:39,r:1.5,town:1},{name:'Thornmere',note:'the lakeside town',x:15.5,z:413,r:1.5,town:1},
 {name:'The river',note:'the bank by the bridge',x:-4.5,z:W.riverZ(-4.5)+5,r:2.5},{name:'The lake',note:'the jetty at Thornmere',x:16.5,z:439.5,r:2},
 {name:'The windmill',note:'on the hill',x:W.MILL.x-3.5,z:W.MILL.z+6,r:3},{name:'The pasture',note:'sheep and horses',x:W.PASTURE.x+2,z:W.PASTURE.z+10,r:3},{name:'The quarry',note:'stone and ore',x:W.QUARRY.x,z:W.QUARRY.z,r:4},
 {name:'Saffra',note:'the desert town by the great river',x:314.5,z:291,r:2,town:1},{name:'The great river',note:'the quay at Saffra',x:379.5,z:297,r:2.5}];
// what lies on the far side of the mountains is left off the list, apart from the towns
function places(){const east=h.hero().x>150,l=HERE.concat(Wilds.LANDMARKS.map(l=>({name:l.name[0].toUpperCase()+l.name.slice(1),wild:1,note:'in the wild country',x:l.x,z:l.z,r:l.r+2.5}))),a=h.house(),b=h.camp(),c=h.homebed();
 if(b)l.unshift({name:'Your camp',note:'',x:b.x,z:b.z,r:4});if(a&&!h.homeIs('house'))l.unshift({name:a.st<5?'Your house site':'Your house',note:'',x:a.x,z:a.z,r:6});l.unshift(h.own());if(c)l.unshift(c);return l.filter(q=>q.town||q.x>150===east||q.name.startsWith('Your'))}

// ---- the roads as a net of points a few metres apart, joined where one road meets another
let net=null;function roads(){if(net)return net;const N=[],key=new Map(),at=(x,z)=>{const k=Math.round(x*2)+','+Math.round(z*2);if(!key.has(k)){key.set(k,N.length);N.push({x,z,to:[]})}return key.get(k)},join=(a,b)=>{if(a===b)return;const d=far(N[a],N[b]);N[a].to.push([b,d]);N[b].to.push([a,d])};
 const ends=[];for(const p of W.PATHS){let last=null;p.forEach((q,i)=>{const r=p[i-1];if(r){const n=Math.max(1,Math.round(Math.hypot(q[0]-r[0],q[1]-r[1])/5));for(let j=1;j<=n;j++){const c=at(r[0]+(q[0]-r[0])*j/n,r[1]+(q[1]-r[1])*j/n);join(last,c);last=c}}else last=at(q[0],q[1]);if(!i||i===p.length-1)ends.push(last)})}
 for(const e of ends)N.forEach((q,i)=>{if(i!==e&&far(q,N[e])<3.2)join(e,i)});return net=N}
// the shortest way, where a metre across country counts for more than a metre of road. Gives the points to pass
function route(a,b){const N=roads(),off=1.7,cost=N.map(q=>far(a,q)*off),from=N.map(()=>-1),done=N.map(()=>false),H=[];let best=far(a,b)*off,end=-1;
 const push=(c,i)=>{let n=H.length;H.push(null);while(n){const p=(n-1)>>1;if(H[p][0]<c||H[p][0]===c&&H[p][1]<i)break;H[n]=H[p];n=p}H[n]=[c,i]},pop=()=>{const t=H[0],e=H.pop();if(H.length){let n=0;for(;;){let l=2*n+1;if(l>=H.length)break;if(l+1<H.length&&(H[l+1][0]<H[l][0]||H[l+1][0]===H[l][0]&&H[l+1][1]<H[l][1]))l++;if(e[0]<H[l][0]||e[0]===H[l][0]&&e[1]<H[l][1])break;H[n]=H[l];n=l}H[n]=e}return t};cost.forEach((c,i)=>{if(c<best)push(c,i)});
 while(H.length){const[c,i]=pop();if(done[i]||c!==cost[i])continue;if(c>=best)break;done[i]=true;const t=cost[i]+far(N[i],b)*off;if(t<best){best=t;end=i}for(const[j,d]of N[i].to)if(cost[i]+d<cost[j]){cost[j]=cost[i]+d;from[j]=i;push(cost[j],j)}}
 const o=[];for(let i=end;i>=0;i=from[i])o.unshift({x:N[i].x,z:N[i].z});
 // take the corners off, as a horse would
 const s=o.map((q,i)=>i&&i<o.length-1?{x:(o[i-1].x+q.x*2+o[i+1].x)/4,z:(o[i-1].z+q.z*2+o[i+1].z)/4}:q);s.push({x:b.x,z:b.z,r:b.r});return s}
const length=(a,l)=>{let d=0;for(const q of l){d+=far(a,q);a=q}return d};

// ---- on the way
let trip=null; // {to, way, path, t, still, tries, near, best}
function set(to){const p=h.hero();if(!h.horses.on)return;if(far(p,to)<=to.r+1.5)return h.log(`You are already at ${low(to.name)}.`);trip={to,way:route(p,to),path:[],still:0,tries:0,x:p.x,z:p.z};h.ride(trip.path);feed();if(!trip)return;h.log(`${h.horses.on.name} sets off for ${low(to.name)}. Hold Shift to gallop. Any direction key takes the reins back.`,'g')}
const low=n=>n.replace(/^(The|Your) /,(m,a)=>a.toLowerCase()+' ');
// put the next stretch of the way in front of the horse, round anything that stands on it
function feed(){const t=trip,p=t.path;let a=h.hero(),left=length(a,p);if(p.length)a=p[p.length-1];while(t.way.length&&left<AHEAD){const q=t.way.shift(),last=!t.way.length;
  if(!last&&!W.free(q.x,q.z))continue;const leg=!last&&h.clear(a.x,a.z,q.x,q.z)?[q]:h.find(q.x,q.z,last?Math.max(q.r-.8,.1):1.5,a.x,a.z);for(const c of leg){left+=far(a,c);p.push(a={x:c.x,z:c.z})}}}
function off(say){trip=null;if(say)h.log(say)}
function update(dt){const o=h.horses.on,p=h.hero();
 if(trip){const t=trip;
  if(!o)off();
  // anything else that moves you (a key, a click, a fight) puts another path in place of ours
  else if(h.path()!==t.path)off('You take the reins again.');
  else{feed();const d=far(p,t.to);
   if(!t.path.length||d<=t.to.r&&!t.way.length){h.ride([]);if(d<=t.to.r+4)off(`${o.name} brings you to ${low(t.to.name)}.`);else if(t.tries++<4){trip={...t,way:route(p,t.to),path:[]};h.ride(trip.path);feed()}else off(`${o.name} cannot find a way any nearer to ${low(t.to.name)}.`)}
   // held up by something: look for another way round, and in the end say so
   else if((t.still+=dt)>1.5){if(Math.hypot(p.x-t.x,p.z-t.z)<1.2){if(t.tries++<5){const l=t.path.splice(0);const q=l.find(q=>far(q,p)>7)||l[l.length-1];const at=l.indexOf(q);t.path.push(...h.find(q.x,q.z,.8,p.x,p.z),...l.slice(at+1))}else{h.ride([]);off(`${o.name} cannot get past here.`)}}else if(t.tries)t.tries-=.25;t.still=0;t.x=p.x;t.z=p.z}}}
 paint()}
// quieter among houses and people, and a good canter on the open road
const pace=()=>{const p=h.hero();return!trip?0:W.paved(p.x,p.z)>.2||Math.hypot(p.x,p.z-20)<24||Math.hypot(p.x-34,p.z-430)<26||Math.hypot(p.x-350,p.z-292)<30?5.5:CANTER};

// ---- the list
const css=$('style',document.head);css.textContent=`#ride{position:fixed;left:50%;bottom:20px;translate:-50% 0;z-index:4;min-height:44px;padding:6px 14px 6px 8px;font-size:17px;white-space:nowrap}#ride[hidden],.talking #ride,#roads[hidden],.talking #roads{display:none}#ride kbd,#roads kbd{display:inline-block;font:700 16px Alegreya,serif;background:var(--bone);color:#121618;min-width:26px;text-align:center;padding:2px 6px;margin-right:8px}
#roads{left:50%;bottom:76px;translate:-50% 0;z-index:5;width:min(430px,calc(100vw - 24px));max-height:min(520px,calc(100vh - 100px));display:flex;flex-direction:column;padding:14px}#roads h2{margin:0 0 10px;font-size:20px;color:#ffc58c}#roads div{overflow-y:auto;touch-action:pan-y;display:grid;gap:5px}#roads div button{display:grid;grid-template-columns:auto 1fr auto;align-items:center;min-height:44px;padding:5px 10px;text-align:left;background:var(--deep);border:1px solid #333c3e}#roads div button:hover{border-color:var(--ember);background:#4a4030}#roads b,#roads i{display:block;line-height:1.15}#roads i{font-style:normal;font-size:15px;color:var(--dim)}#roads u{text-decoration:none;font-size:15px;color:var(--dim);white-space:nowrap;padding-left:10px}
@media(max-width:760px){#ride{bottom:74px}#side:not(.shut)~#ride{bottom:312px}#roads{bottom:12px;max-height:calc(100vh - 24px);z-index:6}}`;
const hud=document.getElementById('hud'),chip=$('button',hud,{id:'ride',className:'p',hidden:true}),box=$('div',hud,{id:'roads',className:'p',hidden:true});box.setAttribute('role','dialog');box.setAttribute('aria-label','Ride to');$('h2',box,{textContent:'Ride to'});const rows=$('div',box);let list=[],was='';
function paint(){const on=!!h.horses.on&&h.ready();if(!on&&!box.hidden)close();const now=!on?'':trip?`Riding to ${low(trip.to.name)}, ${Math.round((length(h.hero(),trip.path)+length(trip.path[trip.path.length-1]||h.hero(),trip.way))/10)*10} m`:'Ride to a place';if(now===was)return;was=now;chip.hidden=!on;chip.textContent='';if(on){$('kbd',chip,{textContent:'G'});chip.append(now)}}
function open(){if(!h.horses.on)return h.log(h.horses.mine?`Get on ${h.horses.mine.name} first, then press G to choose where to ride. H whistles for them.`:'You need a horse or a camel for that. The keeper at a town stable sells them.');
 const p=h.hero(),d=new Map();list=places();list.home=list.find(q=>q.name==='Your home');for(const q of list)d.set(q,length(p,route(p,q)));const mine=q=>q===list.home?-1:q.name.startsWith('Your')?0:q.town?1:q.wild?3:2;list.sort((a,b)=>mine(a)-mine(b)||d.get(a)-d.get(b));rows.textContent='';
 const row=(k,name,note,right,go)=>{const b=$('button',rows);b.onclick=()=>{close();go()};$('kbd',b,{textContent:k});const m=$('span',b);$('b',m,{textContent:name});if(note)$('i',m,{textContent:note});$('u',b,{textContent:right})};
 if(trip)row('0','Stop here','','',()=>{h.ride([]);off('You draw rein.')});
 list.forEach((q,i)=>{const s=d.get(q)/CANTER;row(i<9?String(i+1):'·',q.name,q.note,far(p,q)<=q.r+1.5?'you are here':s<55?`about ${Math.max(5,Math.round(s/5)*5)} seconds`:`about ${s<80?'a minute':Math.round(s/30)/2+' minutes'}`,()=>set(q))});box.hidden=false;rows.scrollTop=0}
function close(){box.hidden=true}
chip.onclick=()=>box.hidden?open():close();
// the keys come here first while the list is open
addEventListener('keydown',e=>{if(!h.ready()||e.metaKey||e.ctrlKey||e.altKey||e.repeat)return;const n=e.key.length===1&&e.key>='0'&&e.key<='9'?+e.key:-1;if(e.code==='KeyG'){e.preventDefault();box.hidden?open():close()}else if(!box.hidden&&(n>=0||e.key==='Escape')){e.preventDefault();e.stopImmediatePropagation();if(n<0)return close();const b=[...rows.children].find(b=>b.firstChild.textContent===String(n));if(b)b.click()}},true);
return{update,pace,open,close,places,set,route,get on(){return trip&&trip.to}}};
