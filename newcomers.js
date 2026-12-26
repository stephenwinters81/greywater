// People looking for a place to live. All day long somebody comes up the road on foot to one town or another and asks three things: is there
// a bed, is there food, and is there work? They stay only if there are all three. In your own town they ask you; anywhere else they ask
// somebody who lives there. When the food or the work runs out for long enough, people pack a basket and leave the way they came.
// Newcomers(W, h). h: life, npcs, nights, towns, estate, econ (or null), find, pose, hero, hour, say2, say, log, near (in the open air), talking, raided, save
const Newcomers=(W,h)=>{
const {sin,cos,PI,random:R}=Math,DAY=W.DAY,HOUR=DAY/24,HALL=8,FED=1,HUNGRY=.25;// FED, HUNGRY: days of food in store that bring people in, and that make them think of leaving
const coming=[],going=[];// people asking, and people on their way out
const T=[0,1,2,3].map(()=>({next:20+R()*70,hunger:0,idle:0,told:null})),last=[];
// where they come from: points on the roads, out of sight of the middle of the town
const ROADS=[[[-56,138],[-20,96],[84,76],[-86,26]],[[4,330],[20,334],[62,341]],[[-2,208],[30,322],[122,279],[2,216]],[[250,283],[456,262],[334,187],[330,370]]];
const hero=()=>h.hero(),gap=(a,b)=>Math.hypot(a.x-b.x,a.z-b.z),near=(q,d)=>gap(q,hero())<d,first=f=>f.name.split(/[ ,]/)[0],folk=id=>h.life().folk.find(f=>f.id===id);
const any=l=>l[R()*l.length|0],day=()=>{const q=h.hour();return q>=6.6&&q<16.6},town=t=>h.towns.TOWN[t],on=t=>!town(t).off,own=()=>h.estate(),live=()=>own().live().filter(f=>!f.passing);

// ---- the three questions
const space=t=>h.towns.S[t].list.filter(b=>b.kind==='house'&&b.st>=h.towns.last(b)&&(!b.home||b.home.who.length<2));
function beds(t){if(t===2)return Math.max(0,Math.min(own().MOST-live().length,space(2).reduce((n,b)=>n+2-(b.home?b.home.who.length:0),0)+Math.max(0,HALL-own().lodgers().length)));
 const s=h.towns.S[t];return Math.max(0,Math.min(h.towns.limit(t)-s.new.length-(s.left||0)-h.family().adults(t),space(t).reduce((n,b)=>n+2-(b.home?b.home.who.length:0),0)))}
// days of food in store, as the economy counts it. In your town the tavern's kitchen feeds the first eight, and after that it is up to the stalls
function food(t){const e=h.econ();if(t===2){const n=live().length,s=own().E.stock;return n<=HALL?2:e&&e.food?e.food(2):(s.veg+s.bread)/n}return e&&e.food?e.food(t):2}
// in your town: the farm, the bakery and the market, and one craft for every three people there to buy from it
const idlers=()=>own().E.who.filter(w=>!w[1]&&folk(w[0])&&!folk(w[0]).passing&&!h.hands().busy(w[0])),crafts=()=>Math.floor(live().length/3)-idlers().length;
function work(t){const e=h.econ();if(t===2)return own().openings().length+h.hands().wanted()+crafts();if(e&&e.work)return e.work(t);return h.towns.limit(t)-h.towns.S[t].new.length}
const look=t=>({bed:beds(t)>0,food:food(t)>=FED,work:work(t)>=1}),good=a=>a.bed&&a.food&&a.work;

// ---- somebody sets out
const spare=t=>{const N=h.towns.NEW,used=n=>h.towns.S.some(s=>s.new.includes(n))||folk('new'+n);const l=N.map((_,n)=>n).filter(n=>(t===3)===!!N[n][2]&&!used(n)&&!h.recruits().known('new'+n)),fresh=l.filter(n=>!last.includes(n));return any(fresh.length?fresh:l)};
const road=(t,from)=>{const l=ROADS[t].map(([x,z])=>({x,z})).filter(p=>gap(p,hero())>88);if(!l.length)return null;return from?l.sort((a,b)=>gap(a,from)-gap(b,from))[0]:any(l)};
const ROADTALK=['It is further than it looks on a map.','My boots were new when I started.','I only want somewhere to put this down.'];
function set(t){const p=road(t),n=spare(t);if(!p||n===undefined)return false;last.push(n);if(last.length>8)last.shift();const m=h.towns.maker(n,t),from=h.find(p.x,p.z,3,town(t).x,town(t).z).pop()||p;
 if(gap(from,p)>12)return false;const f=h.life().join({...m,town:t===2?0:t,later:1,jobs:[[from.x,from.z,0,'stand']]},from);
 Object.assign(f,{home_:n,asks:t,errand:'settle',busy:1,wait:999,path:[],idle0:f.idle,idle:ROADTALK,ask:{t,st:'in',s:0,n:0}});W.held(f.m.hand,'basket');coming.push(f);TALK[f.id]=()=>hear(f);BIO0(f);return f}
const kept=new Map();function BIO0(f){if(!kept.has(f.id))kept.set(f.id,BIO[f.id]);BIO[f.id]=`A ${f.name.split(', ')[1]} who is looking for a new place to live, and has just walked a long way with everything they own in a basket. Wants three things: a bed, enough to eat, and work. Does not live here, and has not been promised anything. Only the person they came to ask can decide.`}
function plain(f){delete TALK[f.id];if(kept.has(f.id))BIO[f.id]=kept.get(f.id);if(f.idle0)f.idle=f.idle0;f.asks=f.ask=f.errand=f.idle0=f.busy=undefined;f.wait=3+R()*5;W.held(f.m.hand)}
function drop(f){for(const l of[coming,going]){const i=l.indexOf(f);if(i>=0)l.splice(i,1)}}
function gone(f){local(f,false);drop(f);plain(f);h.life().leave(f);f.m.root.traverse(o=>{if(o.isMesh)o.geometry.dispose()})}

// ---- they are let in
function settle(f,t,k){local(f,false);drop(f);plain(f);T[t].next=60+R()*80;if(t===2)own().welcome(f,k);else{f.town=t;const l=space(t).sort((a,b)=>(b.home?b.home.who.length:0)-(a.home?a.home.who.length:0));h.towns.adopt(h.towns.S[t],l[0],f)}
 const j=f.jobs[f.ji=0];f.path=h.find(j[0],j[1],.05,f.x,f.z);if(near(f,130))h.log(`${first(f)} is moving to ${town(t).name}.`,'g');h.save()}
function away(f,t){drop(f);f.errand='settle';f.busy=1;f.wait=999;f.off_={t,s:0,to:null,n:0};f.toil=null;f.path=[];W.held(f.m.hand,'basket');going.push(f)}
// the watch takes them instead (recruits.js)
function toWatch(f,t){local(f,false);drop(f);plain(f);T[t].next=60+R()*80;return f}
// a guard who has handed back the helmet looks for a room again, and leaves if there is none
function again(n,t,at){if(folk('new'+n)||h.towns.S.some(s=>s.new.includes(n)))return null;const f=h.life().join({...h.towns.maker(n,t),town:t===2?0:t,later:1,jobs:[[at.x,at.z,0,'stand']]},at);f.home_=n;if(beds(t)>0)settle(f,t);else away(f,t);return f}
const refuse=f=>{const t=f.asks;local(f,false);f.ask=null;T[t].next=70+R()*110;away(f,t)};

// ---- what is said, in the towns that are not yours
const ASKING=['Good day. Is there a bed here, and food, and work?','Room for one more? I need a bed, food and work.','I need a bed, food and work. Is there any here?'];
function answer(t,a){if(good(a))return any(['Yes to all three. Stay!','A bed, food and work. Welcome!','All three. Put your basket down.']);
 const l=[['bed','a bed'],['food','food'],['work','work']],yes=l.filter(q=>a[q[0]]).map(q=>q[1]),no=l.filter(q=>!a[q[0]]).map(q=>q[1].replace('a ',''));
 return no.length===3?'None of the three. I am sorry.':`We have ${yes.join(' and ')}, but no ${no.join(' and no ')}.`}
const THANKS=['Then I am home. Thank you.','Best thing I have heard all week.','Thank you. I will be no trouble.'],SORRY=['I will try the next town, then.','Thank you for telling me straight.','Well. It was a nice walk.'];
// whoever is at their post in the open air and has a minute
const POSTS=[['tobin','ysolde','oswin'],['greta','garrick','tilda','rowan'],[],['idris','samira','yusuf','karima','zahra']];
const free=n=>n&&!n.bed&&!n.hidden&&!n.asked&&n.x<900&&!(n.down>0||n.fall>0||n.sore>0||n.flee>0)&&!(n.path&&n.path.length)&&h.talking()!==n;
const host=t=>any(h.npcs().filter(n=>POSTS[t].includes(n.id)&&free(n)));
function local(f,yes){const a=f.ask,n=a&&a.who;if(!n)return;if(yes){if(!n.asked){n.asked={w:n.work};n.work='chat'}}else if(n.asked){n.work=n.asked.w;n.asked=null}if(!yes)a.who=null}

// ---- walking, and standing about
function show(f,dt,act,o){f.t+=dt;const see=near(f,80);f.m.root.visible=see;if(see)h.pose(f.m,f.x,f.z,f.face,dt,{t:f.t,act,...o})}
// 1 there, 0 on the way, -1 cannot get there
function walk(f,a,p,r,dt,v){if(!a.to||gap(a.to,p)>1.2){a.to={x:p.x,z:p.z};a.n=0;f.path=h.find(p.x,p.z,r,f.x,f.z)}if(f.path.length){h.life().walk(f,dt,v);show(f,dt,'');return 0}if(gap(f,p)<r+1)return 1;if(a.n++<4){f.path=h.find(p.x,p.z,r,f.x,f.z);return f.path.length?0:-1}return-1}
const turn=(f,p)=>{f.face=Math.atan2(p.x-f.x,p.z-f.z)};
const porch=()=>{const d=own().DOOR,a=d.face+.9;return{x:d.x+sin(a)*2.6,z:d.z+cos(a)*2.6}};
const here=()=>h.near()&&!own().beyond(hero().x,hero().z,-25);// you are on your own land, and out of doors

function asking(f,dt,talk){const a=f.ask,t=a.t;a.s+=dt;if(talk){a.met=1;show(f,dt,'chat',{look:hero()});return}
 if(h.raided(t)||h.hour()>18.4||h.hour()<6||a.s>620){if(t===2&&a.told&&near(f,130))h.log(`${first(f)} could not wait any longer, and has gone.`);return refuse(f)}
 if(t===2){const p=hero(),you=here();
  if(!you){if(walk(f,a,porch(),.6,dt,1.4)){turn(f,{x:own().LAND.x,z:own().LAND.z});f.face=own().DOOR.face;show(f,dt,'stand')}return}
  // they come over to you, and then keep near without treading on your heels
  if(a.near?gap(f,p)>6:gap(f,p)>2.3){a.near=0;if(walk(f,a,p,1.7,dt,1.5)<0)show(f,dt,'stand');return}
  if(!a.near){a.near=1;a.to=null;f.path=[]}turn(f,p);if(!a.told){a.told=1;h.say2(f,'Excuse me. Is this your town?');h.log(`${first(f)} has walked here to ask if there is room. Press E to talk.`,'b')}show(f,dt,'chat',{look:p});return}
 if(!a.who){if(a.st==='in'&&gap(f,town(t))>30){walk(f,a,town(t),9,dt,1.45);return}const n=host(t);if(!n){a.st='in';if(walk(f,a,town(t),9,dt,1.45))show(f,dt,'stand');return}a.who=n;a.st='to';a.at={x:n.x,z:n.z}}
 const n=a.who;if(a.st==='to'){if(!free(n)||gap(n,a.at)>1){a.who=null;return}const q={x:n.x+sin(n.ry)*1.5,z:n.z+cos(n.ry)*1.5},w=walk(f,a,W.free(q.x,q.z)?q:n,W.free(q.x,q.z)?.1:1.5,dt,1.4);if(w<0)a.who=null;if(w>0){a.st='talk';a.c=0;a.i=0;local(f,true)}return}
 // question, answer, thanks
 turn(f,n);a.c-=dt;const h3=near(f,26)&&!h.talking();if(n.down>0||n.sore>0||n.bed)return refuse(f);
 if(a.c<=0){a.c=3.9;const i=a.i++;if(i===0){if(h3)h.say2(f,any(ASKING))}else if(i===1){a.is=look(t);if(h3)h.say2(n,answer(t,a.is))}else if(i===2){if(h3)h.say2(f,any(good(a.is)?THANKS:SORRY))}else return good(a.is)&&good(look(t))?settle(f,t):h.recruits().enrol(f,t)||refuse(f)}
 show(f,dt,a.i===2?'stand':'chat',{look:n})}

// ---- in your town: the answer is yours
const JOB={farm:'The farm needs somebody.',bakery:'The bakery needs somebody.',market:'The market needs somebody behind the stalls.',timber:Yards.ASK,clear:Clearing.ASK};
const watch=(f,l)=>{if(h.recruits().open(2))l.push(['The watch has a bed for you, soup, and two coins a day.',()=>{h.recruits().enrol(f,2,1);h.say('I have carried this basket for four days. I can carry a spear. Where do I go?',[['To the defence chest. They will give you a helmet.',0]])}]);return l};
function hear(f){const a=look(2),bye=[['Goodbye.',0]],E=own().E,craft=f.name.split(', ')[1];if(!f.ask||f.ask.t!==2)return h.say(f.off_?'I am on my way. Good day to you.':'I am new here. I am looking for somebody to ask about a bed, food and work.',bye);
 const no=()=>{h.say(any(['Thank you for being honest. I will try the next town.','I understand. I may ask again when there is more here.']),bye);refuse(f)};
 const q=`I am looking for a place to live, and people speak well of ${E.name}. Is there a bed for me, food to eat, and work?`;
 if(good(a)){const yes=k=>()=>{if(!good(look(2)))return hear(f);h.taxes().ask(f,()=>{const l=space(2).length;settle(f,2,k);h.say(l?'A door of my own! I will put my basket down before you change your mind.':'A room over the tavern will do very well. Thank you. You will not be sorry.',bye)},()=>refuse(f))},l=[...new Set(own().openings())].map(k=>[JOB[k]||own().craft.SHOP[k].ask,yes(k)]);if(crafts()>0)l.push([`Yes. We could use a ${craft}.`,yes()]);watch(f,l);return h.say(q,[...l,['Not now, I am sorry.',no]])}
 const miss=[!a.bed&&'a free bed',!a.food&&'enough food in store',!a.work&&'any work going'].filter(Boolean);h.say(`${q} I had a look round on my way in, and I did not see ${miss.join(', or ')}.`,[...watch(f,[]),['You are right. Not yet.',no],['Wait here a little. I will see what I can do.',0]])}

// ---- leaving for good. Hired hands, keepers and the families who were always here stay whatever happens
const idle=f=>f&&!f.trip&&!f.bed&&!f.guest&&!f.errand&&!f.away&&!f.pack&&!f.toil&&!f.hidden&&!(f.down>0||f.flee>0||f.fall>0)&&h.talking()!==f;
const loose=t=>(t===2?own().E.who.map(w=>folk(w[0])).filter(f=>f&&!f.passing):h.towns.S[t].new.map(n=>folk('new'+n)).filter(Boolean)).filter(f=>h.family().loose(f));
function restless(t,why){const g=h.hunger();if(why==='food'&&g.ON){const l=loose(t);return g.leave(t,l)>1&&day()&&g.worst(l.filter(f=>h.family().with(f).every(idle)))||g.worst(l)}if(t===2){const E=own().E,l=E.who.map(w=>[w,folk(w[0])]).filter(q=>q[1]&&!q[1].passing&&h.family().loose(q[1])).reverse();return(l.find(q=>!q[0][1])||(why!=='work'?l[0]:null)||[])[1]}return h.towns.S[t].new.map(n=>folk('new'+n)).filter(f=>f&&h.family().loose(f)).pop()||null}
// a married couple goes together, and takes the children along
function part(f,t){const l=h.family().with(f);for(const e of l)part1(e,t);for(const e of l)h.family().forget(e.id)}
function part1(f,t){const move=t===2?own().farewell(f):0;h.towns.forget(f.id);if(move===2)return;// a traveller who had stopped here simply stops calling it home
 h.nights.drop(f.id);if(move){f.back=move;h.nights.back(f.id)}else TALK[f.id]=()=>hear(f);away(f,move?move.t:t)}
function leaving(f,dt,talk){const a=f.off_;if(talk){show(f,dt,'chat',{look:hero()});return}a.s+=dt;
 // one of the old townspeople goes home; anybody else goes on down the road
 if(f.back){const j=f.back.j,far=!near(f,95)&&!near({x:j[0],z:j[1]},95);if(a.s>8&&far||walk(f,a,{x:j[0],z:j[1]},.4,dt,1.45)||a.s>400){drop(f);f.off_=f.back=f.errand=f.busy=undefined;f.wait=4;f.path=[];if(far){f.x=j[0];f.z=j[1]}W.held(f.m.hand)}return}
 if(!near(f,86)&&a.s>5)return gone(f);a.go||=road(a.t,f)||{x:ROADS[a.t][0][0],z:ROADS[a.t][0][1]};const w=walk(f,a,a.go,3,dt,1.45);if(w){a.go=null;a.to=null;if(a.s>500)return gone(f);show(f,dt,'stand')}}
const WHY={food:['There is not enough to eat here. I am sorry.','I cannot live on air. I am going where there is bread.'],tax:['I work, and the ledger eats it. I am going.','You can tax an empty house now. Goodbye.'],work:['There is nothing for me to do here. I am off.','No work, no wages. I will try somewhere else.']};
function mood(t,dt){const q=T[t],l=food(t)<HUNGRY,i=work(t)<0;const g=h.hunger();q.hunger=g.ON?[0,DAY,DAY*2][g.leave(t,loose(t))]:l?q.hunger+dt:Math.max(0,q.hunger-dt*3);q.idle=i?q.idle+dt:Math.max(0,q.idle-dt*3);const tax=h.taxes().leave(t),why=q.hunger>=DAY?'food':q.idle>=DAY?'work':tax?'tax':'',f=why&&restless(t,why);if(!f){q.told=null;return}
 if(!q.told||q.told[0]!==f.id){q.told=[f.id,why];if(t===2&&gap(hero(),own().LAND)<130||t!==2&&near(f,30))h.log(`${first(f)} is thinking of leaving ${town(t).name}. ${why==='tax'?'The tax is too high.':why==='food'?'There is not enough food.':'There is no work for them.'}`,'r')}
 if(Math.max(q.hunger,q.idle)<DAY*2&&!(why==='tax'&&tax>1)||!day()||!h.family().with(f).every(idle)||h.towns.busy(f)&&t!==2||h.raided(t))return;
 q.told=null;if(why==='tax')h.taxes().left(t);if(why==='food'&&g.ON)g.left(t);q.hunger=Math.min(q.hunger,DAY*1.4);q.idle=Math.min(q.idle,DAY*1.4);if(near(f,26))h.say2(f,any(WHY[why]));part(f,t);if(near(f,130))h.log(`${first(f)} has left ${town(t).name}, because ${why==='tax'?'the tax was too high':why==='food'?'there was not enough food':'there was no work'}.`,'r');h.save()}

// ---- every frame, and for each person in turn before anything else has a say (life.js). True: they are being looked after here
let tick=0;function update(dt){tick+=dt;if(tick<1)return;const d=tick;tick=0;for(let t=0;t<4;t++){if(!on(t)||t===2&&!own().open())continue;mood(t,d);const q=T[t];if(coming.some(f=>f.asks===t))continue;if((q.next-=d*h.taxes().pull(t))<0&&day()&&!h.raided(t)){q.next=20;set(t)}}}
function visit(f,dt,talk){if(f.ask){if(f.town===2||f.pack){local(f,false);drop(f);plain(f);return false}// you talked them into your own town instead
  asking(f,dt,talk);return true}if(f.off_){leaving(f,dt,talk);return true}return false}
// while you sleep the days go by: whoever would have asked has asked, and is there in the morning or is not
function pass(sec){const q=h.hour(),n=[0,0,0,0];let on_=0;for(let i=0;i<sec;i+=30){const k=((q-(sec-i)/HOUR)%24+24)%24;if(k>=6.6&&k<16.6)on_+=30}
 for(const f of[...going])if(f.back){f.x=f.back.j[0];f.z=f.back.j[1];f.path=[];drop(f);f.off_=f.back=f.errand=f.busy=undefined;f.wait=4;W.held(f.m.hand)}else gone(f);for(const f of[...coming])gone(f);
 for(let t=0;t<4;t++){if(!on(t)||t===2&&!own().open())continue;const o=T[t];if(food(t)<HUNGRY)o.hunger=Math.max(o.hunger,Math.min(DAY,o.hunger+sec));if(work(t)<0)o.idle=Math.max(o.idle,Math.min(DAY,o.idle+sec));o.next=12+R()*50;if(t===2)continue;
  for(let k=on_;k>240;k-=300){if(!good(look(t)))break;const i=spare(t);if(i===undefined)break;h.towns.arrive(h.towns.S[t],space(t)[0],i,false)}}}
const word=t=>{const b=beds(t),w=work(t),a=food(t);return`${b?`${b} ${b>1?'beds':'bed'} free`:'no bed free'}, ${a>=FED?'enough food':a<HUNGRY?'hardly any food':'food is short'}, ${w>=1?'work going':'no work going'}`};
const page=()=>`<div class="town"><h3>Room for newcomers</h3>${[0,1,3,2].filter(t=>on(t)&&(t!==2||own().open())).map(t=>`<p><b>${town(t).name}</b>: ${word(t)}. ${good(look(t))?'People who ask can stay.':'People who ask are turned away.'}${T[t].told&&folk(T[t].told[0])?` ${first(folk(T[t].told[0]))} is thinking of leaving.`:''}</p>`).join('')}</div>`;
const save=()=>T.map(q=>[Math.round(q.hunger),Math.round(q.idle)]);
// loading has already cleared the people themselves away: here the lists are emptied and everybody's own words put back
function load(d){for(const f of[...coming,...going]){local(f,false);if(f.back){W.held(f.m.hand);f.x=f.back.j[0];f.z=f.back.j[1];f.path=[];f.off_=f.back=f.errand=f.busy=undefined}else{plain(f);f.off_=undefined;if(!f.gone)h.life().leave(f)}}coming.length=going.length=last.length=0;T.forEach((q,t)=>{const a=Array.isArray(d)&&Array.isArray(d[t])?d[t]:[];q.hunger=Math.max(0,+a[0]||0);q.idle=Math.max(0,+a[1]||0);q.told=null;q.next=(t===0?25:20)+R()*70})}
return{toWatch,again,away,update,visit,pass,page,save,load,beds,food,work,look,set,T,coming,going,part,settle,refuse}};
