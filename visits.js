// An evening out. Each afternoon the grown villagers of the other towns make up their minds: stay in, drink where they always drink, or
// walk over to a tavern the player has built. Whoever comes really walks there by the road, takes a seat like anybody else (tavern.js looks
// after them while they are inside), and walks home again before bed. There is one lot of drinkers for the whole country, shared out
// between the open taverns, so a new one draws people away from the others.
// Markets draw people in the same way, by day: whoever needs something walks to an open market, buys it at the stall and carries it home.
// Who needs what, and what a sale does, is for economy.js to say. A market that nobody needs stays quiet.
// Visits(W, h). h: life, nights, towns, hall (the tavern they go to), open, name, inn, find, clear, route, pose, hero, hour, rain, rep, raided, busy, log, econ, drank, till
const Visits=(W,h)=>{
const R=Math.random,HOUR=W.DAY/24,PACE=1.5,MOST=8,TO=2,far=(a,b)=>Math.hypot(a.x-b.x,a.z-b.z),near=(q,d)=>far(q,h.hero())<d,folk=id=>h.life().folk.find(f=>f.id===id),town=f=>f.town||0,name=f=>f.name.replace(/^Old /,'').split(/[ ,]/)[0];
// hours past midnight count on from 24, so that an evening is one stretch
const late=(q=h.hour())=>q<4?q+24:q;
// the plan for today, or null if nobody has decided yet. Each entry: {id, set, arr, go, n: mugs they mean to have, p: mugs paid for, done}
let plan=null,told=false;
const length=(a,l)=>{let d=0;for(const q of l){d+=far(a,q);a=q}return d};
const home=f=>{const q=h.nights.homeOf(f.id);return q?q.step:{x:f.jobs[0][0],z:f.jobs[0][1]}};

// ---- who might go. Children, guards, and whoever has a post somebody else would have to fill stay where they are
const able=f=>f.kind==='folk'&&!f.child&&!f.watch&&!f.staff&&!f.serve&&!f.keep&&!f.place&&!f.ride&&!f.magic&&!f.passing&&!f.gone&&town(f)!==TO&&!!h.nights.homeOf(f.id);
const idle=f=>!f.guest&&!f.bed&&!f.away&&!f.pack&&!f.errand&&!f.busy&&!(f.down>0)&&!(f.fall>0)&&!(f.flee>0)&&!h.busy(f)&&!h.raided(town(f));
// the open taverns, and how many hours' walk each is from a town
const taps=()=>[...h.towns.TOWN.map((o,t)=>({t,x:o.x,z:o.z})).filter(o=>o.t!==TO),...(h.open()?[{t:TO,x:h.hall.DOOR.x,z:h.hall.DOOR.z,ours:1}]:[])];
const walk=(t,o)=>t===o.t?0:(length({x:h.towns.TOWN[t].gate[0],z:h.towns.TOWN[t].gate[1]},h.route({x:h.towns.TOWN[t].gate[0],z:h.towns.TOWN[t].gate[1]},{x:o.x,z:o.z,r:1}))+30)/PACE/HOUR;
// everybody in a town has the same choice. The share of its drinkers that goes to each tavern: the nearer, the more
function shares(t,l=taps()){const w=l.map(o=>{const d=walk(t,o);return{o,d,w:Math.exp(-d/2.2)*(o.ours?1+Math.min(100,Math.max(0,h.rep(t)))/100:o.t===t?1:0)}}),sum=w.reduce((n,q)=>n+q.w,0);return w.map(q=>({...q,part:q.w/sum}))}
function decide(q){plan=[];told=false;if(!h.open())return;const out=h.rain()?.3:.5;for(const t of h.towns.TOWN.keys()){if(t===TO)continue;const to=shares(t).find(s=>s.o.ours),l=h.life().folk.filter(f=>town(f)===t&&able(f)&&R()<out*to.part);let mate=null;
  for(const f of l){h.nights.due(f);const bed=f.hrs?f.hrs[0]:22,last=bed+1.2-to.d;let arr=Math.max(12.1+to.d,Math.min(last-1.6,16.4+R()*2.2)),go=Math.min(last,arr+1.8+R()*1.5);
   // two who leave at about the same time go together
   if(mate&&go-mate.arr>.8&&R()<.7){arr=mate.arr+.03;go=Math.min(go,mate.go+.05);mate=null}else mate={arr,go};
   if(go-arr>.8)plan.push({id:f.id,set:arr-to.d,arr,go,n:R()<.5?1:2,p:0})}}
 plan.sort(()=>R()-.5);plan.length=Math.min(plan.length,MOST);if(q!==undefined)for(const e of plan)if(q>e.set+1)e.done=1}
function drink(e,f){if(e.p>=e.n)return;e.p++;if(!h.drank(TO,e.id))h.till(2)}

// ---- on the road. A trip: {e: its entry, st: 'out', 'here' or 'back', way: the points still to pass, path: the next few of them}
function start(f,e,st){const d=e.shop||h.hall.DOOR,to=st==='back'?home(f):d;f.trip={e,st,way:h.route({x:f.x,z:f.z},{x:to.x,z:to.z,r:.4}),path:[],t:0,n:0,stop:st==='out'};f.path=f.trip.path;f.hidden=false;f.sat=false;W.held(f.m.hand)}
// far from the player they are only a point that moves along the road; close by they walk round what is in the way
function onward(f,T,dt){if(!near(f,95)){T.path=f.path=[];let s=(f.v2||=PACE*(.94+R()*.12))*dt;while(T.way.length&&s>0){const q=T.way[0],d=far(f,q);if(d<=s){f.x=q.x;f.z=q.z;s-=d;T.way.shift()}else{f.face=Math.atan2(q.x-f.x,q.z-f.z);f.x+=(q.x-f.x)/d*s;f.z+=(q.z-f.z)/d*s;s=0}}return T.way.length>0}
 if(!W.free(f.x,f.z)&&T.way.length&&!T.path.length&&!near(f,40)){const q=T.way.shift();f.x=q.x;f.z=q.z}
 if(f.path!==T.path||!T.path.length){while(T.way.length>1&&(!W.free(T.way[0].x,T.way[0].z)||far(f,T.way[0])<1))T.way.shift();if(!T.way.length)return false;const q=T.way.shift();T.path=f.path=h.clear(f.x,f.z,q.x,q.z)?[{x:q.x,z:q.z}]:h.find(q.x,q.z,T.way.length?1.2:.4,f.x,f.z)}
 h.life().walk(f,dt,f.v2||=PACE*(.94+R()*.12));
 // stood in front of something for a while: look for another way round it
 if((T.t+=dt)>3){T.t=0;if(T.at&&far(f,T.at)<.6&&T.path.length){const q=T.path[T.path.length-1];T.n++;if(T.n>4&&!near(f,14)){f.x=q.x;f.z=q.z;T.path=f.path=[]}else T.path=f.path=h.find(q.x,q.z,.6,f.x,f.z)}else T.n=0;T.at={x:f.x,z:f.z}}
 return T.way.length>0||T.path.length>0}
// back at their own door, with the rest of the evening to themselves
function over(f){f.trip.e.done=1;f.trip=null;f.path=[];f.at=undefined;if(h.nights.due(f))return;const j=f.jobs[f.ji||0]||f.jobs[0];W.held(f.m.hand,j[5]||f.held||undefined);f.path=h.find(j[0],j[1],.05,f.x,f.z);f.wait=5}
// called for each person in turn by life.js, before anything else has a say. True: they are being looked after here
function visit(f,dt,talk){const T=f.trip;if(!T)return false;
 // talked into staying for good: they are there already
 if(town(f)===TO){T.e.done=1;f.trip=null;f.pack=0;if(!f.guest){const j=f.jobs[0];f.path=h.find(j[0],j[1],.05,f.x,f.z)}return false}
 if(f.guest)return false;
 if(T.st==='here'){T.e.go=Math.min(T.e.go,late());start(f,T.e,'back')}
 const t=f.trip,m=t.stall,on=talk||onward(f,t,dt),see=near(f,80);f.t+=dt;if(!on&&m&&!t.held){t.held=1;f.face=m.face;W.held(f.m.hand,m.tool||undefined)}f.m.root.visible=see;if(see)h.pose(f.m,f.x,f.z,f.face,dt,{t:f.t,act:talk?'chat':on?'':m?m.act:'',look:near(f,4.5)?h.hero():null});
 // at the stall: they take their time, pay, and carry it off. Whoever came for the tavern goes on there
 if(!on&&m){if((t.at2=(t.at2||0)+dt)<m.secs)return true;const q=market(t.e.shop?t.e.shop.t:TO),n=q?q.buy(f,wants(f)):0;t.stall=null;if(t.e.shop){start(f,t.e,'back');if(n)W.held(f.m.hand,'basket')}else{W.held(f.m.hand);t.way=[{x:h.hall.DOOR.x,z:h.hall.DOOR.z}];t.path=f.path=[]}return true}
 if(!on&&t.stop){t.stop=false;const q=wants(f)>0&&market(t.e.shop?t.e.shop.t:TO),s=q&&q.spot();if(s){t.stall=s;t.way=[{x:s.x,z:s.z}];t.path=f.path=[];return true}}
 if(!on&&t.st==='out'&&t.e.shop){start(f,t.e,'back');return true}
 if(!on){if(t.st==='back')over(f);else if(h.open()&&h.hall.welcome(f)){t.st='here';t.t=0;t.e.arr=late();f.guest.stay=1e4;if(!told&&near(f,60)){told=true;h.log(`${name(f)} has walked over from ${h.towns.TOWN[town(f)].name} for a drink at your tavern.`,'g')}}
  else{t.e.go=t.e.arr=late();start(f,t.e,'back')}}
 return true}

// ---- the markets. One person at a time makes up their mind, and only a few are out shopping at once
const markets=()=>{const e=h.econ();return e&&e.markets?e.markets():[]},market=t=>markets().find(m=>m.t===t),wants=f=>{const e=h.econ();return h.need?h.need(f):e&&e.wants?e.wants(f):0},shopping=()=>trips().filter(f=>f.trip.e.shop);
function errand(q){if(h.need||q<7||q>15.5||shopping().length>=3)return;const l=markets();if(!l.length)return;const c=h.life().folk.filter(f=>able(f)&&!f.trip&&idle(f)&&h.talking()!==f&&wants(f)>0&&!(plan&&plan.some(e=>e.id===f.id&&!e.done)));if(!c.length)return;const f=c[R()*c.length|0];
 // the nearer the market and the greater the need, the likelier they are to go. Nobody sets out for one that would be shut by then
 const o=l.map(m=>({m,d:walk(town(f),m)})).filter(o=>q+o.d<17).map(o=>({...o,w:Math.exp(-o.d/2.2)*wants(f)})),sum=o.reduce((n,o)=>n+o.w,0);let k=R()*(sum+.5);for(const{m,w}of o)if((k-=w)<0){const s=m.spot();if(s)start(f,{id:f.id,shop:{t:m.t,x:s.x,z:s.z}},'out');return}}

// ---- the hours
let slow=0,think=5;function update(dt){for(const f of h.life().folk){const T=f.trip;if(T&&T.st==='here'&&f.guest&&f.guest.st==='in'){T.t+=dt;if(T.e.p<T.e.n&&T.t>8+T.e.p*85)drink(T.e,f)}}
 if((slow-=dt)>0)return;slow=1;const q=late();if(--think<0){think=8+R()*12|0;errand(q)}if(q<12){plan=null;return}if(!plan)decide(q);if(!h.open())return;
 for(const e of plan){if(e.done||q<e.set)continue;const f=folk(e.id);if(!f||!able(f)){e.done=1;continue}if(f.trip)continue;if(q>e.set+1){e.done=1;continue}if(h.talking()===f)continue;
  // finishing a drink at their own inn first
  if(f.guest){if(f.guest.st==='in'&&f.guest.of!==h.hall&&!h.busy(f))f.guest.of.send(f)}else if(idle(f))start(f,e,'out')}}
// time that goes by while you sleep. They come and go and pay as they would have
function pass(sec){const now=h.hour();for(let s=0;s<sec+HOUR/4;s+=HOUR/4){const q=late((((now-Math.max(0,sec-s)/HOUR)%24)+24)%24);if(q<12)plan=null;else{if(!plan)decide(q);if(h.open())for(const e of plan)if(!e.done&&q>=e.arr)while(e.p<e.n)drink(e)}}}
// everybody where they ought to be at this hour: after loading and after a sleep. Once people are in their beds, and before the taverns fill
let seats=[];function settle(){seats=[];for(const f of h.life().folk)if(f.trip){f.trip=null;f.path=[];W.scene.add(f.m.root);if(!f.bed){f.hidden=false;const j=f.jobs[f.ji||0]||f.jobs[0];f.x=j[0];f.z=j[1];W.held(f.m.hand,j[4]||f.held||undefined)}}
 const q=late();if(q<12)plan=null;if(!plan||!h.open())return;for(const e of plan){if(e.done||q<e.set)continue;const f=folk(e.id);if(!f||!able(f)||f.bed||!idle(f)){e.done=1;continue}const d=e.arr-e.set;
  if(q<e.arr||q>=e.go){const st=q<e.arr?'out':'back',k=st==='out'?(q-e.set)/d:(q-e.go)/d;if(k>=1){e.done=1;continue}const p=st==='out'?home(f):h.hall.DOOR;f.x=p.x;f.z=p.z;start(f,e,st);const T=f.trip;let s=length(f,T.way)*k;while(T.way.length>1&&s>0){const c=T.way.shift();s-=far(f,c);f.x=c.x;f.z=c.z}}
  else{f.trip={e,st:'here',way:[],path:[],t:20+R()*60,n:0};seats.push(f)}}}
// those who are inside already, given their chairs. After the taverns have been filled with the people who live there
function seat(){for(const f of seats){if(h.hall.welcome(f,true)){f.guest.stay=1e4;f.sat=true}else{f.trip.e.done=1;f.x=h.hall.DOOR.x;f.z=h.hall.DOOR.z;start(f,f.trip.e,'back')}}seats=[]}

// ---- for the rest of the game
const trips=()=>h.life().folk.filter(f=>f.trip),guests=()=>trips().filter(f=>!f.trip.e.shop),here=()=>guests().filter(f=>f.guest).length,coming=()=>guests().filter(f=>f.trip.st==='out').length+seats.length;
const LINES={out:[['Where are you off to?',f=>`To ${h.name()}. They say there is a tavern there now, and I have seen all the chairs in ours.`],['Where are you off to?',f=>`Down the road to ${h.name()}, for a drink. I will be home before anybody misses me.`]],here:[['What brings you here?',f=>`A long walk and a dry throat. ${h.towns.TOWN[town(f)].name} will still be there when I get back.`],['What brings you here?',()=>'I wanted to see what you had built. It is warm, and nobody has asked me to fix anything. I may come again.']],shop:[['Out shopping?',f=>f.trip.st==='back'?`Been and done. Now I only have to carry it back to ${h.towns.TOWN[town(f)].name}.`:'The shelf at home is nearly bare, so I am going where the food is. It is a walk, but so is being hungry.']],back:[['On your way home?',f=>`Back to ${h.towns.TOWN[town(f)].name}, yes. A good evening, that. My feet will tell me about it tomorrow.`]]};
function offers(id){const f=folk(id);if(!f||!f.trip)return[];const l=LINES[f.trip.e.shop?'shop':f.trip.st],[ask,line]=l[id.length%l.length];return[[ask,()=>h.say(line(f),[['Good to see you.',0]])]]}
function page(){if(!h.open())return'';const a=here(),b=coming(),c=shopping().filter(f=>f.trip.e.shop.t===TO).length;return`<div class="town"><p>${a||b?`From other towns this evening: ${[a?`${a} in your tavern`:'',b?`${b} on the road`:''].filter(Boolean).join(', ')}.`:'Nobody from the other towns is visiting your tavern at the moment. They set out in the afternoon.'}${c?` ${c} out shopping at your market.`:''}</p></div>`}
const r2=v=>Math.round(v*100)/100;
return{shopping,visit,update,pass,settle,seat,offers,page,here,coming,shares,decide,
 // which town's tavern somebody counts for: the one they are sitting in, none while they are on the road, and otherwise their own
 from:f=>f.trip?f.guest?TO:-1:town(f),
 // how many people of a town are drinking somewhere else tonight, so that their own inn is that much emptier
 gone:t=>guests().filter(f=>town(f)===t).length,
 due:f=>f.trip?late()>=f.trip.e.go:h.nights.due(f),
 save:()=>plan?plan.map(e=>[e.id,r2(e.set),r2(e.arr),r2(e.go),e.n,e.p,e.done?1:0]):0,
 load(d){plan=Array.isArray(d)?d.filter(a=>Array.isArray(a)&&typeof a[0]==='string'&&a.slice(1,6).every(Number.isFinite)).slice(0,MOST).map(([id,set,arr,go,n,p,done])=>({id,set,arr,go,n:Math.min(2,n),p,done})):null;told=true},
 get plan(){return plan}}};
