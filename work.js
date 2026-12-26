// Earning your keep: days of paid work done by your own hand, bills that fall due, and what each town thinks of you.
// Everything here is saved under s.work. The game hands in what it needs through h.
const Work=(W,h)=>{ // h: log, banner, say, count, take, give, xp, hero, hour, folk, npcs, walk, act, stop, tool, dress, sfx, puff, horse, stabled, unhire, ui, save, close
const{clamp,scene}=W,T=THREE,$=q=>document.querySelector(q),DAY=W.DAY,TOWN=['Greywater','Thornmere','','Saffra'],dist=(a,b)=>Math.hypot(a.x-b.x,a.z-b.z),townAt=p=>p.x>176?3:p.z>330?1:0,coins=n=>`${n} coin${n===1?'':'s'}`,short=n=>n.replace(/^Old /,'').split(/[ ,]/)[0];

// ---- the tasks. act: how the body moves. every: seconds from one stroke to the next. hit: the point of the movement that counts, 0 to 1. rate: how many movements to one second of the animation
const HOW={
hoe:{act:'hoe',tool:'hoe',every:2,hit:.88,rate:.42,n:7,on:'Press E as the hoe bites',good:'Clean and deep.',sound:s=>s.bench()},
sweep:{act:'sweep',tool:'broom',every:1.7,hit:.25,rate:2.1/(Math.PI*2),n:7,on:'Press E at the end of each sweep',good:'Not a leaf left.',sound:s=>s.cloth()},
hang:{act:'hang',tool:null,every:2.3,hit:.36,rate:.19,n:6,on:'Press E to fasten each one',good:'Tight and straight.',sound:s=>s.cloth()},
split:{act:'chop',tool:'axe',every:1.9,hit:.76,rate:.62,n:8,on:'Press E as the axe lands',good:'Split clean in two.',sound:s=>s.chop()},
smith:{act:'hammer',tool:'hammer',every:1.3,hit:.72,rate:1.05,n:9,on:'Press E as the hammer lands',good:'It rings true.',sound:s=>s.clang()},
nails:{act:'hammer',tool:'hammer',every:1.3,hit:.72,rate:1.05,n:9,on:'Press E as the hammer lands',good:'Right on the head.',sound:s=>s.knock()},
fork:{act:'fork',tool:'hoe',every:2,hit:.88,rate:.42,n:7,on:'Press E as you turn the hay',good:'A good heavy forkful.',sound:s=>s.bench()},
look:{act:'stand',secs:4,n:1}};

// ---- who has work. trust: how well the town must know you first. at: [x, z, the way you face]. of: stand near this instead, [x, z, how far off]. to: who the load is for
const JOBS={
edda:{how:'hoe',pay:10,verb:'Hoe',thing:'the vegetable rows',ask:'The rows want hoeing before the weeds get ideas. Two of them, down at the field by the south road, and mind the carrots.',done:'Look at that. You can see the soil breathe.',at:[[15,Field.row(1)+.71,Math.PI],[19,Field.row(3)+.71,Math.PI]]},
maren:{how:'sweep',pay:8,verb:'Sweep',thing:'the yard',ask:'The yard wants sweeping, love, and my back wants sitting down. Three patches of it.',done:'You could eat off that. Nobody will, but you could.',near:[[1.9,2.3],[-.6,3.1],[2.9,.4]]},
corin:{how:'split',pay:12,verb:'Split',thing:'firewood',ask:'There is a heap to split for the evening fires. Let the axe do the falling.',done:'That will see three houses warm. Thank you.',of:[[9.6,31.3,1.05]],n:12},
wenna:{how:'hang',pay:9,verb:'Hang up',thing:'the washing',ask:'Half the town is in that basket and none of it is dry. Hang it for me, will you?',done:'Straight as a street. You have done this before.',at:[[20.6,26.75,-2.45],[19.5,26,-2.45]]},
marrick:{how:'fork',pay:9,verb:'Turn',thing:'the hay',ask:'Hay wants turning, or it sulks and goes sour. Both sides of the cart.',done:'The horses will thank you. In their way.',of:[[4.1,12.4,1.75],[4.1,12.4,1.75]]},
petra:{carry:3,pay:10,load:'a warm loaf',ask:'Three loaves, three doors, and all of them before the crust goes soft. Will you take them round?',done:'All three? And none with a bite out of it. Here.'},
brannoc:{how:'smith',pay:17,trust:10,verb:'Draw out',thing:'the iron',ask:'Nails. Bars of iron into nails. Hit it when it is under the hammer, not after.',done:'Hm. I have paid worse men more.',of:[[6.3,16.6,.95]],n:14},
hild:{how:'look',pay:20,trust:15,night:1,verb:'Look out from',thing:'this post',ask:'Walk the round for me tonight. Four posts, a good look from each, and shout if you see a torch where there should not be one.',done:'All quiet? Good. That is how I like it.',at:[[1.2,1.4,3.1],[-18,16.8,-1.5],[-.6,32.6,0],[18.6,21,1.5]]},
ysolde:{carry:'greta',pay:24,trust:10,load:'a parcel of cloth',ask:'This cloth is for Greta, at the inn in Thornmere. It is a long road, and it pays like one.',done:''},
greta:{how:'sweep',pay:8,verb:'Sweep',thing:'the inn yard',ask:'Sand. Every day, sand. Three patches of it, if you have the arms.',done:'I can see the boards! I had forgotten the colour.',near:[[1.9,2.3],[-.6,3.1],[2.9,.4]]},
hamish:{how:'nails',pay:13,verb:'Nail',thing:'the planks',ask:'She needs planking, both sides. Drive them home, and swear quietly.',done:'She will float. That is high praise.',of:[[22,437.6,1.75],[22,437.6,1.75]]},
sunniva:{how:'hang',pay:9,verb:'Hang',thing:'the nets',ask:'The nets want hanging out to dry before they grow things. Mind the knots.',done:'Lovely. Not one of them in a heap.',at:[[17.9,447.75,-2.84],[19.1,447.4,-2.84]]},
odette:{how:'hoe',pay:10,verb:'Hoe',thing:'the cabbages',ask:'The cabbages are losing to the weeds. Even it up for me?',done:'The bees have noticed. They told me.',at:[[58.1,426.3,1.7],[58,423.9,1.7]]},
bram:{how:'hang',pay:9,verb:'Hang up',thing:'the fish',ask:'Fish to hang and only two hands on me. Both racks, tails up.',done:'Neat work. You will smell of it until spring, mind.',at:[[12.7,428,1.15],[11.9,423.9,1.3]]},
tilda:{carry:3,pay:10,load:'a smoked trout',ask:'Three orders, three smoked trout. Fast feet, please, there is a cat about.',done:'Did the cat get any? Then you have earned this.'},
garrick:{how:'smith',pay:17,trust:10,verb:'Draw out',thing:'the iron',ask:'Boat nails, a hundred or so. The rhythm is the job. Find it and it does itself.',done:'You have an ear for it. Good.',of:[[42.6,433.6,.95]],n:14},
ivo:{how:'look',pay:20,trust:15,night:1,verb:'Look out from',thing:'this post',ask:'Fancy a night round? Four posts, a good look from each. Mostly you will see owls.',done:'Nothing but owls? Perfect.',at:[[24.6,416,3.1],[47.6,428,1.5],[36,447,.2],[14.6,433.2,-1.6]]},...Saffra.JOBS};
// the night round is the captain's to give out, whoever that is
const ROUND=JOBS.hild,LAWMEN=Captains,TOWNS=[0,1,3];// standing is kept by town number; 2 is the player's own town, and has none
// what a town calls you, from worst to best
const KNOWN=[[-100,'Not welcome'],[-39,'Mistrusted'],[-9,'Stranger'],[10,'Known face'],[30,'Good neighbour'],[60,'Trusted']],title=t=>KNOWN.reduce((a,k)=>n.rep[t]>=k[0]?k:a)[1];
// did: how many jobs you have done for each person. cnt: how many today
const fresh=()=>({rep:[0,0,0,0],did:{},cnt:0,job:null,again:{},owe:{},let:{},next:DAY,hired:0});
let n=fresh(),on=null,spots=[],armed=0,tick=0;
const all=()=>[...h.npcs(),...h.folk()],who=id=>all().find(p=>p.id===id),townOf=id=>townIn((who(id)||{}).town),C=()=>h.chores(),
 // a job is the one somebody has always had, or one of those in chores.js: task is its name there
 def=(id,k)=>k?C().def(id,k):JOBS[id],job=()=>n.job&&def(n.job.id,n.job.task),way=j=>typeof j.how==='string'?HOW[j.how]:j.how,mark=(id,k)=>k?id+':'+k:id,works=id=>id in JOBS||id in Chores.TASKS;

// ---- standing. Good work and paid bills raise it slowly. Blows and unpaid bills lower it fast
function deed(t,v,why){const was=title(t);n.rep[t]=clamp(n.rep[t]+v,-100,100);const now=title(t);if(why)h.log(why,v<0?'r':'g');if(now!==was){if(v>0){h.log(`${TOWN[t]} now thinks of you as: ${now.toLowerCase()}.`,'g');h.banner(now,TOWN[t],2.4)}else h.log(`${TOWN[t]} now thinks of you as: ${now.toLowerCase()}.`,'r')}h.ui()}
// a price with somebody in that town. way 1: they pay you. way -1: you pay them
const deal=(id,c,way)=>{const k=(clamp(n.rep[townOf(id)],-60,80)+h.edge())/400;return Math.max(1,Math.round(c*(1+k*way)))};
const shut=id=>n.rep[townOf(id)]<=-40;
function struck(e,down){const p=h.hero();if(!e||(e.kind!=='npc'&&e.kind!=='folk'&&dist(e,{x:0,z:20})>60&&dist(e,{x:34,z:430})>50&&dist(e,Desert)>50))return;const person=e.kind==='npc'||e.kind==='folk',t=person?townIn(e.town):townAt(p);deed(t,person?down?-10:-2:-1,person&&down?`Word of that goes round ${TOWN[t]} quickly.`:'')}

// ---- bills. Each person you owe has a slate: what for, how much, and how long the oldest part has waited
const total=id=>n.owe[id]?Object.values(n.owe[id].l).reduce((a,b)=>a+b,0):0,DUE=3*DAY;
function owe(id,c,what){const o=n.owe[id]=n.owe[id]||{age:0,l:{}};o.l[what]=(o.l[what]||0)+c;h.ui()}
function settle(id){const c=total(id),had=h.count('coins'),pay=Math.min(c,had);if(!pay)return h.say('With what, exactly? Come back when your purse makes a noise.',[['Goodbye.',0]]);h.take('coins',pay);h.spent(id,pay);let left=pay;const o=n.owe[id];for(const k in o.l){const q=Math.min(left,o.l[k]);o.l[k]-=q;left-=q;if(!o.l[k])delete o.l[k]}
 const late=o.age>DUE;if(!Object.keys(o.l).length){delete n.owe[id];if(!late&&c>=4)deed(townOf(id),1);h.say(late?'Better late than not at all. We are straight.':'And we are straight. Thank you.',[['Goodbye.',0]])}else h.say(`That is ${coins(pay)} of it. There are ${total(id)} still to find.`,[['Goodbye.',0]]);h.save()}
// trusted people may put things on the slate, up to a point
const trusts=(id,c)=>n.rep[townOf(id)]>=30&&total(id)+c<=30;
// the week is up on a room you are renting. True: it is yours for another, and the rent goes on the slate
function rent(id){if(!n.let[id])return false;const o=n.owe[id];if(o&&o.l.rent){delete n.let[id];deed(townOf(id),-4);h.log(`${short(who(id).name)} has let your room to somebody else. You still owe ${coins(o.l.rent)} in rent.`,'r');return false}
 const c=deal(id,25,-1);owe(id,c,'rent');h.log(`Another week's rent is due to ${short(who(id).name)}: ${coins(c)}.`,'b');return true}
const FEED=2;
function newDay(){n.cnt=0;for(const id in n.owe){const o=n.owe[id],t=townOf(id),nm=short((who(id)||{name:id}).name);if(o.age>DUE)deed(t,total(id)<10?-1:-3,`Your bill with ${nm} is late, and people have noticed. You owe ${coins(total(id))}.`);else if(o.age>DUE-DAY)h.log(`You owe ${nm} ${coins(total(id))}. Pay by tomorrow.`,'b')}
 if(h.horse()&&!h.stabled()){if(!n.hired){n.hired=1;h.log(`Marrick sends feed for your animals at ${coins(FEED)} a day, on his slate. A stable of your own costs nothing.`,'b')}owe('marrick',FEED,'stabling')}
 for(const t of TOWNS)if(n.rep[t]<0)n.rep[t]=Math.min(0,n.rep[t]+1)}

// ---- taking a job
const gem=new T.OctahedronGeometry(.13),gold=new T.MeshBasicMaterial({color:0xffc766}),ringM=new T.MeshBasicMaterial({color:0xffc766,transparent:true,opacity:.75,depthWrite:false}),ringG=new T.RingGeometry(.42,.5,40).rotateX(-Math.PI/2);
const marks=Array.from({length:4},()=>{const g=new T.Group(),a=new T.Mesh(gem,gold),b=new T.Mesh(ringG,ringM);a.scale.y=1.5;g.add(a,b);g.visible=false;scene.add(g);return g});
// somewhere to stand, d metres from a thing, as far as can be from whoever is already there
function beside(x,z,d,i,k){const o=who(n.job.id);let best=null,bs=-1;for(let j=0;j<24;j++){const a=j/24*6.283,p={x:x+Math.sin(a)*d,z:z+Math.cos(a)*d};if(!W.free(p.x,p.z))continue;let v=o?dist(o,p):0;if(k)v=-Math.abs(Math.atan2(Math.sin(a-i*Math.PI-.6),Math.cos(a-i*Math.PI-.6)))+4;if(v>bs){bs=v;best={...p,f:a+Math.PI}}}return best}
function openNear(x,z){for(let r=0;r<4;r+=.4)for(let a=0;a<6.28;a+=.6){const X=x+Math.sin(a)*r,Z=z+Math.cos(a)*r;if(W.free(X,Z))return{x:X,z:Z}}return{x,z}}
const STEP={maren:{x:-5.6,z:18.4,ry:.7},greta:{x:40.1,z:418.3,ry:-.62},zahra:{x:361.6,z:274.2,ry:-.55}};
function lay(){spots=[];const q=n.job,j=job();if(!j||j.carry||j.bring)return;const boss=STEP[q.id]||who(q.id),H=way(j);const l=q.at&&q.at.length?q.at.map(([x,z,f])=>({x,z,f})):j.at?j.at.map(([x,z,f])=>({...openNear(x,z),f})):j.of?j.of.map(([x,z,d],i,a)=>beside(x,z,d,i,a.length>1)||{...openNear(x,z),f:0}):j.near.map(([x,z])=>({...openNear(boss.x+Math.cos(boss.ry)*x+Math.sin(boss.ry)*z,boss.z-Math.sin(boss.ry)*x+Math.cos(boss.ry)*z),f:boss.ry+Math.PI}));
 l.forEach((p,i)=>{if((q.did[i]||0)<1)spots.push({kind:'job',name:j.thing,...p,i,h:.5,reach:1.1,n:j.n||H.n})})}
// who a load is for. Anybody who has gone indoors is swapped for somebody who is still about
function askers(q,j){if(typeof j.carry==='string')return[j.carry];const t=townOf(q.id),l=h.folk().filter(f=>!f.child&&!f.watch&&!f.hidden&&townIn(f.town)===t&&f.id!==q.id);l.sort(()=>Math.random()-.5);return l.slice(0,j.carry).map(f=>f.id)}
function accept(id,k=''){const j=def(id,k);n.job={id,task:k,did:[],mark:0,k:0,to:null,born:Math.random()*1e6|0};if(j.live){const p=C().lay(id,j,townOf(id));if(!p){n.job=null;return h.say('Now that I look again, somebody has seen to it already. Ask me another time.',[['Goodbye.',0]])}Object.assign(n.job,p)}if(h.slack(id))n.job.kind=1;if(j.carry){n.job.to=askers(n.job,j);if(!n.job.to.length){n.job=null;return h.say('Everybody has gone in. Try me in the morning.',[['Goodbye.',0]])}}lay();h.dress();h.sfx.take();draw();h.save();
 h.log(j.carry?`You have ${j.load} for ${n.job.to.map(i=>short(who(i).name)).join(', ')}.`:j.bring?`Bring ${j.thing}. What you already have in your pack will do.`:j.find||j.stray?`Look ${C().clue(n.job.at[0],townOf(id))}. You will see a gold mark when you are close.`:'The places are marked with a gold ring, and on your map.','b')}
const left=()=>{const j=job();return j.carry?n.job.to.length:j.bring?h.count(j.bring[0])>=j.bring[1]?0:1:j.stray?C().led(n.job,who(n.job.id))?0:1:spots.length},grade=()=>n.job.k?n.job.mark/n.job.k:1,ready=()=>!!n.job&&!left();
// c: the coins, or none when the town has none and they pay with something else
function paid(id){const q=n.job,j=job(),g=j.carry||j.bring?1:grade(),t=townOf(id),k=q.kind?C().inKind(j,t):null,c=k?0:deal(id,Math.round(j.pay*(.65+.45*g)),1);C().finished(q,j,t);n.job=null;n.again[mark(id,q.task)]=DAY*.8;spots=[];if(k)h.give(k.k,k.n);else{h.give('coins',c);h.wage(t,c)}
 // the first few jobs of a day are what people talk about
 deed(t,(g>.8?5:g>.5?4:2)*(n.cnt>=6?.4:1)+h.bonus());n.cnt++;n.did[id]=(n.did[id]||0)+1;if(Object.values(C().all(id)).some(d=>d.after===n.did[id]))h.log(`${short(who(id).name)} is ready to trust you with bigger work.`,'g');h.done(j.how==='look'?'round':'job');h.sfx.take();draw();h.save();return{c,g,k,j}}
function quit(){const q=n.job;if(!q)return;const t=townOf(q.id);n.again[mark(q.id,q.task)]=DAY*.5;n.job=null;spots=[];deed(t,-2);h.dress();draw();h.save()}
const wants=e=>!!n.job&&!!n.job.to&&n.job.to.includes(e.id);
// true when the load was handed over, and there is nothing more to say just now
function hand(e){if(!wants(e))return false;const q=n.job,j=job();q.to=q.to.filter(i=>i!==e.id);h.sfx.cloth();e.met=1;h.speak(e,['Oh, lovely. Thank you.','For me? Set it down there.','Still warm! You are quick.','Good. I was about to come looking.'][Math.random()*4|0]);
 if(!q.to.length){h.dress();if(typeof j.carry==='string'){const{c}=paid(q.id);h.log(c?`${short(e.name)} pays you ${coins(c)} for the carrying.`:`${short(e.name)} has no coins, and gives you something for the carrying.`,'g');return true}h.log(`That was the last one. Go back to ${short(who(q.id).name)} for your pay.`,'b')}draw();h.save();return true}

// ---- things to say, for whoever you are talking to
const END=['Goodbye.',0];
function offers(id){const o=[],q=n.job,j=JOBS[id],e=who(id),t=townOf(id),again=()=>{};
 if(q&&q.id===id){if(ready())o.push(['The work is done.',()=>{const{c,g,k,j}=paid(id);h.say(`${j.done} ${g>.8?'':g>.5?'It will do nicely.':'A bit rough in places, but it is done.'} ${k?`Coins are short in town, so take this: ${k.say}`:c===1?'Here is your coin':`Here are ${c} coins`}.`.replace(/  +/g,' '),[...(open(id).length?[['Is there anything else?',()=>work(id)]]:[]),END])}]);else o.push(['I cannot finish the work.',()=>{quit();h.say('Ah well. Better to say so than to leave it lying.',[END])}])}
 if(total(id))o.push([`Pay what I owe (${coins(total(id))})`,()=>settle(id)]);
 if(n.let[id])o.push(['I am giving up the room.',()=>{delete n.let[id];h.say('Yours until the week is out, then. The spider will miss you.',[END])}]);
 if(id in LAWMEN&&n.rep[t]<-9){const c=Math.ceil(-n.rep[t]/2);o.push([`I want to make up for the trouble (${coins(c)})`,()=>{if(h.count('coins')<c)return h.say('Then earn it first, and come back.',[END]);h.take('coins',c);n.rep[t]=-5;h.ui();h.save();h.say('I will pass it on to whoever you owe it to. Do not make me do this twice.',[END])}])}
 if(works(id)&&!q&&(j||(e.town||0)!==2))o.push(['Have you any work for me?',()=>work(id)]);return o}
// what somebody has for you just now, in an order that changes as you do more for them
const isNight=()=>{const q=h.hour();return q>=19||q<4},hash=s=>{let a=7;for(const c of s)a=(a*31+c.charCodeAt(0))%99991;return a};
function known(id){const t=townOf(id),e=who(id),l=[];if(!e)return l;if(JOBS[id])l.push(['',JOBS[id]]);if((e.town||0)!==2)for(const k in C().all(id))l.push([k,C().def(id,k)]);return l.filter(([k,d])=>!(n.again[mark(id,k)]>0)&&!(d.after>(n.did[id]||0))).sort((a,b)=>(n.did[id]?0:(a[0]?1:0)-(b[0]?1:0))||hash(id+a[0]+(n.did[id]||0))-hash(id+b[0]+(n.did[id]||0)))}
const fits=(id,[k,d])=>n.rep[townOf(id)]>=(d.trust||-60)&&(d.night?isNight():!isNight()||typeof d.carry==='string'||!!d.bring);
const open=id=>known(id).filter(q=>fits(id,q)&&(!q[0]||C().can(id,q[1],townOf(id))));
function work(id,skip=0){const t=townOf(id),l=open(id),all=known(id);
 if(!all.length)return h.say('Not until tomorrow. You have done the lot.',[END]);
 if(!l.length){if(n.rep[t]<-60||all.every(([,d])=>n.rep[t]<(d.trust||-60)))return h.say(n.rep[t]<0?'Not with what people are saying about you.':'It is not a job for somebody I hardly know. Do some honest work around town first.',[END]);
  return h.say(isNight()?'At this hour? Come back in the daylight.':all.some(([,d])=>d.night)?'It is night work. Come and find me after dusk.':'Nothing just now. Ask me again later in the day.',[END])}
 const[k,j]=l[skip%l.length],slack=h.slack(id),pay=slack?`There are no coins in town for it, but I can give you ${C().inKind(j,t).say}.`:`There are about ${deal(id,Math.round(j.pay),1)} coins in it.`,had=j.bring&&h.count(j.bring[0])>=j.bring[1];
 h.say(`${j.ask} ${pay}`,[had?['I have that with me.',()=>{accept(id,k);const o=offers(id).find(o=>o[0]==='The work is done.');o?o[1]():0}]:['I will do it.',()=>accept(id,k)],...(l.length>1?[['Have you anything else?',()=>work(id,skip+1)]]:[]),['Not today.',0]])}

// ---- doing it. The body keeps an even rhythm, a ring closes with it, and E lands the stroke
// any other task done stroke by stroke: how, as in HOW, and what to do when it is finished
function toil(e,H,k,done){start(e,H,k);on.done=done}
function begin(e){const j=job();if(j)start(e,way(j),n.job.part&&n.job.part[0]===e.i?n.job.part[1]:0)}
function start(e,H,k){on={e,H,k,c:0,q:null,go:{x:e.x,z:e.z},slow:0,t:0};h.act({k:'',e,own:'job',t:0,go:1});h.tool(H.tool);if(!H.secs){$('#nail').hidden=false;$('#nail').classList.add('axe');text(H.on)}}
const text=t=>$('#nail p').textContent=t;
function end(){if(!on)return;on=null;$('#nail').hidden=true;$('#nail').classList.remove('axe')}
function blow(){const o=on;if(!o||o.go||o.H.secs||o.q!==null)return;const off=Math.abs(o.at-.8)*o.H.every;o.q=off<.12?1:off<.27?.65:.25;text(o.q===1?o.H.good:o.q>.5?'Good enough.':o.at<.8?'Too soon.':'Too late.')}
function doing(a,dt){const o=on;if(!o||!o.done&&!job())return h.stop();const{H,e}=o;
 if(o.go){o.slow+=dt;if(h.walk(o.go,dt)||o.slow>1.6){o.go=null;a.go=0;a.k=H.act;o.c=H.secs?0:(H.hit+.25)%1}else{ring();return}}
 h.face(e.f);if(H.secs){a.t+=dt;if((o.t+=dt)>H.secs)finish(o);return}
 const was=o.c;o.c+=dt/H.every;a.t=o.c/H.rate;o.at=((o.c-H.hit+.8)%1+1)%1;const phase=(was-H.hit)%1+((was-H.hit)%1<0?1:0),now=(o.c-H.hit)%1+((o.c-H.hit)%1<0?1:0);
 // the stroke lands, whether or not you timed it
 if(now<phase){H.sound(h.sfx);const p=h.hero();if(H.act!=='hang')h.puff(p.x+Math.sin(e.f)*.8,W.ground(p.x,p.z)+(H.act==='hammer'?.8:.1),p.z+Math.cos(e.f)*.8,.1)}
 // and is counted a moment later, so that a late press still finds it
 if(phase<.2&&now>=.2&&o.t>0){const q=o.q??.1;if(o.q===null)text('Missed the beat.');o.k+=o.done?Math.max(q,.3):1;o.q=null;if(o.done)o.done(false,o.k);else{n.job.mark+=q;n.job.k++;n.job.part=[e.i,o.k]}if(o.k>=e.n)return finish(o)}o.t+=dt;ring()}
function finish(o){if(o.done){h.stop();return o.done(true,o.k)}const q=n.job,j=job();q.did[o.e.i]=1;delete q.part;h.stop();if(j.live)C().done1(q,j,o.e.i);if(way(j).secs){q.mark++;q.k++;h.log(way(j).say||'You look out for a while. All quiet.')}h.xp(j.clear?j.clear[0]==='bush'?'Woodcutting':'Mining':({smith:'Smithing',split:'Woodcutting',nails:'Crafting',hang:'Crafting'})[j.how]||'Vitality',10);lay();if(j.stray)h.log(`Now lead it back to ${short(who(q.id).name)}. It keeps up if you do not run too far ahead.`,'b');else if(!spots.length)h.log(`That is all of it. Go back to ${short(who(q.id).name)} for your pay.`,'b');draw();h.save()}
function ring(){const o=on;if(!o||o.H.secs)return;const r=o.go?.8:Math.max(0,.8-o.at)/.8,c=$('#nail circle.ring');c.setAttribute('r',15+44*r);c.style.opacity=o.go||o.at>.93||o.q!==null?0:1;$('#nail i').style.width=o.k/o.e.n*100+'%'}

// ---- on the screen: what you are doing at the top, and where in the world
const css=document.createElement('style');css.textContent='.town h3{font:400 18px Metamorphous,serif;margin:0 0 4px;color:var(--ember)}.town{margin:0 0 14px}.town p{margin:0 0 5px}.town u{display:block;position:relative;height:9px;margin:4px 0 7px;background:var(--deep);border:1px solid #333c3e;text-decoration:none}.town i{position:absolute;top:0;bottom:0}.town .no{color:#ff9d8c}#quest{left:14px;top:calc(var(--below,214px) + 12px);translate:0;text-align:left;max-width:240px}#hint{top:calc(var(--below,214px) + 70px)}@media(max-width:760px){#quest{top:calc(var(--below,214px) + 78px);max-width:60vw}#hint{top:calc(var(--below,214px) + 134px)}#time{top:calc(var(--below,214px) + 12px)}}@media(max-height:520px) and (max-width:760px){#time{top:12px}}';document.head.append(css);
const task=document.createElement('div');task.id='quest';task.setAttribute('role','status');task.hidden=true;$('#hud').append(task);
let shown='';function draw(){const q=n.job,j=job();let t='';if(q){const nm=short(who(q.id).name);t=`<b>Work for ${nm}</b>${ready()?`Go back to ${nm} for your pay`:j.bring?`Bring ${j.thing} (${Math.min(h.count(j.bring[0]),j.bring[1])} of ${j.bring[1]})`:j.stray&&q.led?`Lead the sheep back to ${nm}`:j.find||j.stray?`Look for ${j.thing}, ${C().clue(q.at[0],townOf(q.id))}`:j.carry?`Take ${j.load} to ${q.to.map(i=>short(who(i).name)).join(', ')}`:`${j.verb} ${j.thing}: ${spots.length} ${spots.length===1?'place':'places'} left`}`}if(t!==shown){shown=t;task.innerHTML=t;task.hidden=!t}}
// everything that should be marked just now, nearest the point first
const goals=()=>{const q=n.job;if(!q)return[];return ready()?[h.seen(who(q.id))]:q.to?q.to.map(who).filter(Boolean).map(h.seen):job().stray&&q.led?[h.seen(who(q.id))]:job().find||job().stray?spots.filter(e=>dist(e,h.hero())<9):spots};
function page(){const free=(id,t)=>townOf(id)===t&&known(id).some(([k,d])=>n.rep[t]>=(d.trust||-60)&&(!k||C().can(id,d,t)));return TOWNS.map(t=>{const r=n.rep[t],owed=Object.keys(n.owe).filter(id=>townOf(id)===t),l=[...new Set([...Object.keys(JOBS),...Object.keys(Chores.TASKS)])].filter(id=>who(id)&&free(id,t)&&!(n.job&&n.job.id===id)),next=KNOWN.find(k=>k[0]>r);
 return`<div class="town"><h3>${TOWN[t]}</h3><p>${title(t)}${next?`. Next: ${next[1].toLowerCase()}`:''}</p><u role="meter" aria-label="Standing in ${TOWN[t]}" aria-valuemin="-100" aria-valuemax="100" aria-valuenow="${Math.round(r)}"><i style="${r<0?`right:50%;width:${-r/2}%;background:#c8503c`:`left:50%;width:${r/2}%;background:#d9a04a`}"></i><i style="left:50%;width:1px;background:#8a9294"></i></u>${owed.map(id=>`<p class="${n.owe[id].age>DUE?'no':''}">You owe ${short(who(id).name)} ${coins(total(id))} (${Object.keys(n.owe[id].l).join(', ')})${n.owe[id].age>DUE?', and it is late':''}.</p>`).join('')}<p>Has work: ${l.length?l.map(id=>short(who(id).name)+(known(id).every(([,d])=>d.night)?' (at night)':'')).join(', '):'nobody until tomorrow'}.</p>${h.shelves(t)}</div>`}).join('')+'<p style="margin:0">Work, helping the watch and paying on time raise your standing. Blows and late bills lower it. People who know you give better prices.</p>'}
// how far the stroke at one place has come, 0 to 1
const come=i=>{const q=n.job;return(q.did[i]||0)>=1?1:on&&!on.done&&on.e.i===i?on.k/on.e.n:q.part&&q.part[0]===i?q.part[1]/((spots.find(e=>e.i===i)||{}).n||9):0};
function update(dt,clock){pass(dt,true);C().update(dt,n.job,job(),spots,come);const g=goals(),p=h.hero();marks.forEach((m,i)=>{const e=on?null:g[i];m.visible=!!e&&!e.hidden&&dist(e,p)<70;if(!m.visible)return;const y=W.ground(e.x,e.z)+(e.up||0),spot=e.kind==='job';m.position.set(e.x,y,e.z);m.children[0].position.y=(spot?1.1:2.75*(e.s||1))+Math.sin(clock*2.4)*.07;m.children[0].rotation.y=clock*1.6;m.children[1].visible=spot;m.children[1].position.y=.05});
 if(armed>0&&(armed-=dt)<=0)h.dress();if((tick+=dt)>1){tick=0;const q=n.job;if(q&&q.to&&typeof job().carry==='number'){let ch=false;q.to=q.to.map(id=>{const e=who(id);if(e&&!e.hidden)return id;const s=askers(q,job()).find(i=>!q.to.includes(i));if(s)ch=true;return s||id});if(ch)h.log('Somebody has gone in for the night. Their neighbour will take it instead.')}draw()}}
// time goes by, also while you sleep
function pass(t){for(const k in n.again)if((n.again[k]-=t)<=0)delete n.again[k];for(const k in n.owe)n.owe[k].age+=t;n.next-=t;while(n.next<=0){n.next+=DAY;newDay()}}
// for the people you talk to
const seen=e=>{const t=townIn(e.town),q=n.job;return` In ${TOWN[t]} the stranger is ${{'Not welcome':'not welcome, after hurting people or leaving bills unpaid',Mistrusted:'mistrusted',Stranger:'still a stranger','Known face':'a known face who has done honest work','Good neighbour':'thought of as a good neighbour',Trusted:'trusted by nearly everybody'}[title(t)]}.${e.town===2?'':h.state(t)}${total(e.id)?` They owe you ${coins(total(e.id))}.`:''}${q&&q.id===e.id?` They are doing a job for you today: ${job().thing||'carrying '+job().load}.`:''}`};
return{def,open,known,update,pass,offers,begin,toil,work:doing,blow,end,deed,struck,deal,shut,owe,trusts,rent,settle,total,hand,wants,page,goals,seen,title,accept,ready,JOBS,TOWN,get on(){return on},get spots(){return spots},get n(){return n},get laden(){return!!(n.job&&n.job.to&&n.job.to.length)&&!(armed>0)},
 free(){armed=7},keep(id){n.let[id]=1},verb:()=>job()?job().verb:'Work at',
 save:()=>({did:n.did,cnt:n.cnt,rep:n.rep.map(v=>+v.toFixed(1)),job:n.job,again:Object.fromEntries(Object.entries(n.again).map(([k,v])=>[k,Math.round(v)])),owe:n.owe,let:n.let,next:Math.round(n.next),hired:n.hired}),
 // from: who led the watch of town t, to: who does now. With nothing at all: back to how the game began
 post(from,to,t){if(t===undefined||t===0)for(const k in JOBS)if(JOBS[k]===ROUND)delete JOBS[k];if(t===undefined){JOBS.hild=ROUND;return}if(t===0&&to)JOBS[to]=ROUND;if(from&&n.again[from]){if(to)n.again[to]=n.again[from];delete n.again[from]}if(from&&n.job&&n.job.id===from){if(to)n.job.id=to;else{n.job=null;spots=[];h.dress();draw()}}},
 load(d){end();n=fresh();armed=0;C().clear();if(d&&d.did)for(const k in d.did)if(works(k)&&d.did[k]>0)n.did[k]=Math.floor(+d.did[k]);if(d)n.cnt=Math.max(0,+d.cnt||0);if(d&&typeof d==='object'){if(Array.isArray(d.rep))n.rep=[0,1,2,3].map(i=>clamp(+d.rep[i]||0,-100,100));for(const k in d.again||{})if((JOBS[k]||k.includes(':')&&works(k.split(':')[0]))&&d.again[k]>0)n.again[k]=Math.min(+d.again[k],DAY);for(const k in d.owe||{}){const o=d.owe[k];if(who(k)&&o&&o.l){const l={};for(const w in o.l)if(o.l[w]>0)l[String(w).replace(/[^a-z]/g,'')]=Math.round(+o.l[w]);if(Object.keys(l).length)n.owe[k]={age:+o.age||0,l}}}for(const k of['maren','greta','zahra'])if(d.let&&d.let[k])n.let[k]=1;if(d.next>0)n.next=Math.min(+d.next,DAY);n.hired=d.hired?1:0;
  const q=d.job,j=q&&(q.task?Chores.TASKS[q.id]&&C().def(q.id,String(q.task)):JOBS[q.id]);if(j&&(!j.carry||Array.isArray(q.to))&&(!j.live||Array.isArray(q.at)&&q.at.length&&q.at.every(p=>Array.isArray(p)&&p.every(Number.isFinite))))n.job={id:q.id,task:q.task?String(q.task):'',born:+q.born||0,...(q.kind?{kind:1}:{}),...(j.live?{at:q.at,ref:Array.isArray(q.ref)?q.ref.map(String):[]}:{}),...(q.led?{led:1}:{}),...(Array.isArray(q.pos)&&q.pos.every(Number.isFinite)?{pos:q.pos}:{}),did:Array.isArray(q.did)?q.did:[],mark:+q.mark||0,k:+q.k||0,to:j.carry?q.to.filter(who):null,...(Array.isArray(q.part)?{part:q.part}:{})}}lay();draw()}}};
