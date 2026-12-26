// The money of your own town: where it is kept, who carries it, the book of what came in and went out, and the treasurer.
// It is one number, E.purse. It lies in the tavern till until the meeting house stands under your own flag, and in the meeting house after that. From then on
// takings wait in the till (E.bar) until somebody walks over with them: Tilly in the morning, or the treasurer twice a day. Till and purse together hold LIMIT.
// Everybody who pays the town, or is paid by it, goes through earn() and pay(), with a word from WHY to say what it was for. Coins that
// change without that are found by watch() and stand in the book as "other", so the book always agrees with the purse.
// Treasury(W, h): h is what estate.js gets, and also E, L, open, folk, mine, come, door, name, coins, near, begin, rest, LAND, LIMIT
const Treasury=(()=>{
const WHY={drink:'drink',market:'the market',craft:'the workshops',own:'your own coins',towns:'other towns you hold',tribute:'tribute and gifts',dues:'whoever holds your town',stolen:'thieves and raiders',crew:'the builders',stew:'stew for the hall',guards:'the guards',tax:'taxes',defence:'defences',stuff:'materials',wood:'firewood',treasurer:'the treasurer',fines:'fines',wages:'wages',tax:'taxes',trade:'your traders',sales:'the sales tax',box:'sent to your strongbox',other:'other things'};
const FEE=200,WAGE=4,DAYS=7,ROUND=[[7,8.6],[16.2,17]],DESK={t:2,room:'treasurer',hours:[8.6,16.2]},SPARE=[0,300,600,1000];
const WHO={id:'treasurer',name:'Hester Pennick, treasurer',settler:1,staff:0,passing:1,clerk:1,look:{top:0x3a4a62,sleeve:0xc8c0ac,skirt:0x2f3038,trim:0xb8964a,hair:0x6a625c,long:1,style:'bun',nose:1.15,skin:0xc89a7c,iris:0x5a6a4a},idle:['Eleven, twelve, and one for the candles.','Money likes to be counted. It behaves better.','Somebody has written a seven like a one.']};
BIO.treasurer='Fifties, exact, dry, honest to the last coin. Kept the books of a wool merchant for twenty years. Looks after the purse of the newcomer’s own town, and likes a page that adds up.';
CASTING.treasurer=['bf_emma',.97];VOICES.treasurer=['glassy',.92,.7,2];
ASK.treasurer=[['Where did you learn to count?','In a wool merchant’s back room. Twenty years of fleeces. He could not add, and he knew it, which made him a good master.'],['Has anybody tried to rob you?','Once. I told him what he would get for it, after costs. He went home.']];
return(W,h)=>{
const R=Math.random,{clamp}=W,END=['Goodbye.',0],E=()=>h.E(),L=()=>h.L(),LIMIT=h.LIMIT,P=h.coins,F=Math.floor;
let x={taxes:()=>null,seats:()=>null,econ:()=>null,walls:()=>null,war:()=>null};// the parts of the game made after this one, or not there at all
const fresh=()=>({at:'till',on:0,keep:0,owed:0,sent:0,day:-1,now:{i:{},o:{}},past:[],lost:0,told:0,run:{}});
let B=fresh(),seen=null,slow=2,ready=0;
const who=()=>h.folk('treasurer'),part=f=>{try{return f()||null}catch(e){return null}};
// ---- where it is kept
const hall=()=>{const s=part(x.seats),q=s&&part(()=>s.at(2));return q&&q.up&&(typeof Realm==='undefined'||Realm.owner(2)===2)?q:null};
const spot=q=>{for(let r=0;r<3;r+=.4)for(let i=0;i<(r?8:1);i++){const X=q.x+Math.sin(i*.8)*r,Z=q.z+Math.cos(i*.8)*r;if(W.free(X,Z))return{x:X,z:Z}}return{x:q.x,z:q.z}};
const hallDoor=()=>{const q=hall();return q?{...spot(q.door),face:(q.door.face??q.ry)+Math.PI}:null},tillDoor=()=>({x:h.door.x,z:h.door.z,face:h.door.face+Math.PI});
const purseAt=()=>{const d=B.at==='hall'&&hallDoor();return d?{...d,name:'the meeting house',where:'hall'}:{...tillDoor(),name:'the till',where:'till'}};
const bar=()=>E().bar||0,total=()=>E().purse+bar(),room=()=>Math.max(0,LIMIT-total());

// ---- the book. One page a day, from six in the morning, and a week of old pages
const today=()=>{const e=part(x.econ);return e&&e.n?e.n.day:0},sums=o=>Object.values(o).reduce((a,b)=>a+b,0);
function turn(){const d=today();if(B.day<0){B.day=d;return}if(d<B.day){B.day=d;return}while(B.day<d){B.past.unshift(B.now);B.past.length=Math.min(B.past.length,DAYS);B.now={i:{},o:{}};B.day++;if(d-B.day>DAYS)B.day=d;morning()}}
function note(k,n){if(!n)return;const o=n>0?B.now.i:B.now.o;k=WHY[k]?k:'other';o[k]=(o[k]||0)+Math.abs(n)}
// coins somebody moved without a word
function watch(){const p=total();if(seen!==null&&Math.abs(p-seen)>.001)note('other',p-seen);seen=p}
function earn(n,why){if(!(n>0))return 0;turn();watch();const q=Math.min(n,room());if(q<n)B.lost+=n-q;if(B.at==='hall'&&why!=='own'&&why!=='towns'&&why!=='tax')E().bar=bar()+q;else E().purse+=q;note(why,q);seen=total();return q}
function pay(n,why){if(!(n>0))return 0;turn();watch();const q=Math.min(n,Math.max(0,E().purse));E().purse-=q;const e=part(x.econ);if(e&&e.gone)e.gone(q,why);note(why,-q);seen=total();return q}
// whoever holds your town takes n a day at most, and never more than the town earned the day before, so the coins you had saved stay yours
function dues(n){turn();const p=B.past[0];return p?pay(Math.min(n,sums(p.i)-(p.i.own||0)-(p.i.towns||0)),'dues'):0}
function morning(){B.run={};if(!B.on)return;B.owed=Math.min(WAGE*DAYS,B.owed+WAGE);const q=Math.min(B.owed,F(E().purse));if(q)B.owed-=payNow(q)}
function payNow(q){watch();E().purse-=q;const e=part(x.econ);if(e&&e.gone)e.gone(q,'treasurer');note('treasurer',-q);seen=total();return q}

// ---- carrying it. Nothing is in the meeting house until somebody has walked there with it
const bring=()=>{E().purse+=bar();E().bar=0;seen=total()};
function settled(){const first=B.at!=='hall';B.at='hall';bring();if(first){h.banner('The town’s purse','is kept in the meeting house now',4);h.log(`The town’s money is in the meeting house. ${P(F(E().purse))} in all.`,'g');h.save()}}
function back(){B.at='till';bring();h.log('The town’s chest is back in the tavern, with every coin still in it.','b')}
const fit=f=>f&&!f.toil&&!f.bed&&!f.pack&&!f.away&&!(f.down>0)&&!(f.flee>0)&&!(f.fall>0)&&!f.enemy&&!f.errand;
// the treasurer first. At a desk or a table she is asked to get up, and walks out by the door before anything else happens
let up=0;function rise(f){if(!f.guest)return true;f.desk=null;if(up++<1&&f.guest.of&&f.guest.of.send)f.guest.of.send(f);return false}
function carrier(){const f=B.on&&who();if(fit(f)){if(rise(f)){up=0;return f}if(up<30)return null}
 return[h.folk('tilly'),h.folk('tamsin')].find(f=>fit(f)&&!(f.guest&&f.guest.of&&f.guest.of.on))}
function step(o){const g=f=>{const q=f.guest;if(q){f.guest=null;W.scene.add(f.m.root);f.x=h.door.x;f.z=h.door.z;f.face=h.door.face;f.hidden=false;f.at=undefined;f.sat=false}};const f=o.f;f.desk=null;g(f);f.path=[];f.toil=o.list}
function fetch(){const d=hallDoor(),f=d&&carrier();if(!f)return false;const q=tillDoor();step({f,list:[{...q,act:'pick',secs:3,tool:'basket'},{...d,act:'pick',secs:3,tool:'basket',then:()=>{if(hall())settled()}}]});return true}
// what is over goes to your own strongbox at the inn in Greywater. It leaves by the road, on foot, and so does whoever carries it
// places on the road to Greywater. She goes on past the first of them that you cannot see, and is back there some time later
const WAY=[[-2,208],[-2,150],[2,100],[-9,68]];const road=()=>{const p=h.hero(),q=WAY.find(q=>Math.hypot(q[0]-p.x,q[1]-p.z)>82);if(!q)return null;const s=spot({x:q[0],z:q[1]});return[s.x,s.z]};
function send(){const f=who(),d=hallDoor(),g=road(),n=F(E().purse-B.keep),e=part(x.econ);if(!f||!d||!g||!e||n<20||!fit(f)||!rise(f))return false;up=0;
 step({f,list:[{...d,act:'pick',secs:3,tool:'basket',then:()=>{const q=pay(Math.max(0,F(E().purse-B.keep)),'box');B.sent+=q}},{x:g[0],z:g[1],face:0,act:'stand',secs:1,tool:'basket',gone:110,then:land},{...d,act:'stand',secs:1}]});return true}
function land(){const n=F(B.sent),e=part(x.econ);if(!n||!e)return;B.sent=0;e.n.box.maren=(e.n.box.maren||0)+n;h.log(`${P(n)} from the town went into your strongbox at the inn in Greywater.`,'g');h.save()}

// ---- by the clock
const wages=()=>{const e=part(x.econ),l=e&&part(()=>e.ledger()),w=part(x.walls),g=w&&w.wages?part(()=>w.wages()):null,o=[];if(l&&l.workers)o.push([`${l.workers} builders`,l.crew]);if(g&&g.day>0)o.push([`${g.men} soldier${g.men===1?'':'s'}`,g.day]);if(g&&g.share>0)o.push(['put aside for defence',g.share]);if(B.on)o.push(['the treasurer',WAGE]);const k=part(x.kettle);if(k&&k.on())o.push(['stew for the hall',k.PRICE]);return{l:o,day:o.reduce((a,q)=>a+q[1],0),owed:B.owed+(g&&g.owed||0),chest:g?g.chest:null}};
const last=()=>{const w=wages().day;return w?F(total()/w):Infinity};
function warn(){if(!B.on||B.told===B.day)return;const n=last(),s=n<2?`Hester says the purse covers ${n<1?'less than a day':'one day'} of wages.`:room()<LIMIT*.08?`Hester says the purse is nearly full: ${P(F(total()))}. Anything over ${P(LIMIT)} is lost.`:'';if(s){B.told=B.day;h.log(s,n<2?'r':'b')}}
function update(dt){if(!h.open())return;if(!ready){ready=1;slow=2;seen=total()}if((slow-=dt)>0)return;slow=1;turn();watch();
 const q=hall(),t=L().hour(),f=who();things(part(x.seats));if(!q&&B.at==='hall')back();
 if(B.sent&&!(f&&f.toil))land();
 if(q&&!f)turnUp();if(!q&&f&&!B.on)L().life().leave(f);
 if(q&&t>=7&&t<17){if(B.at==='till')fetch();else if(bar()>=1)ROUND.slice(0,B.on?2:1).some(([a,b],i)=>t>=a&&t<b&&!B.run[i]&&fetch()&&(B.run[i]=1));if(B.on&&B.keep&&t>=7&&t<13&&(B.run[0]||bar()<1)&&!B.run.s&&E().purse>=B.keep+20&&send())B.run.s=1}
 if(f){const w=B.on&&q&&q.office&&!f.toil&&t>=DESK.hours[0]&&t<DESK.hours[1];if(!w)f.desk=null;else if(!f.desk&&!f.errand)f.desk=DESK}warn()}
// while you sleep: the same rounds, added up
function pass(sec){if(!h.open())return;watch();const q=hall();if(!q&&B.at==='hall')back();if(B.sent)land();if(q&&sec>W.DAY/6){if(B.at==='till')settled();else bring();if(B.on&&B.keep&&E().purse>=B.keep+20){B.sent+=pay(F(E().purse-B.keep),'box');land()}}turn()}

// ---- the treasurer. Somebody comes asking once there is a purse to look after
function jobs(f){const q=hall(),d=q?hallDoor():tillDoor(),a=(q?q.ry:h.door.face),s=(r,u,fc,act,...o)=>{const p=spot({x:d.x+Math.sin(a+u)*r,z:d.z+Math.cos(a+u)*r});return[p.x,p.z,a+fc,act,...o]};f.jobs=[s(1.1,1.2,.2,'stand'),s(1.6,-1.1,.5,'chat'),s(.7,.6,-.4,'stand')];f.ji=0}
function join(at){const f=h.come({...WHO,passing:B.on?0:1},at);jobs(f);if(at){const j=f.jobs[0];f.path=L().find(j[0],j[1],.3,f.x,f.z)}return f}
function turnUp(){if(B.at!=='hall')return;join(h.gate());if(!B.on)h.log('Somebody with ink on her fingers is asking for you at the meeting house. She looks after money, she says.','b')}
function hire(){h.take('coins',FEE);B.on=1;B.owed=0;const f=who();if(f)f.passing=0;h.banner('Hester Pennick','keeps the town’s purse',4);h.save()}
function dismiss(){B.on=0;B.keep=0;B.owed=0;const f=who();if(f){f.passing=1}h.save()}

// ---- what is said
const say=(...a)=>h.say(...a),again=['Something else.',()=>TALK.treasurer()];
const list=o=>Object.entries(o).map(([k,v])=>[k,Math.round(v)]).filter(q=>q[1]>0).sort((a,b)=>b[1]-a[1]).map(([k,v])=>`${WHY[k]} ${v.toLocaleString('en-AU')}`).join(', ');
const and=l=>l.length>1?l.slice(0,-1).join(', ')+' and '+l[l.length-1]:l[0]||'';
function report(){const y=B.past[0],p=F(E().purse),w=wages(),n=last(),i=y?Math.round(sums(y.i)):0,o=y?Math.round(sums(y.o)):0,big=y&&Object.entries(y.o).sort((a,b)=>b[1]-a[1])[0];
 return`${P(p)} in the purse${bar()>=1?`, and ${F(bar())} more at the tavern`:''}. ${y?`Yesterday ${i?P(i):'nothing'} came in and ${o?P(o):'nothing'} went out${big&&o?`, most of it ${big[0]==='dues'||big[0]==='stolen'?'to':'on'} ${WHY[big[0]]}`:''}.`:'I have not seen a whole day yet, so ask me again tomorrow.'} ${w.day?`What has to be paid comes to ${P(w.day)} a day${n<100?`, so what is here lasts ${n<1?'less than a day':P(n).replace(/coin/,'day')}`:''}.`:''}`}
function advice(){const w=wages(),n=last(),d=B.past,i=d.reduce((a,q)=>a+sums(q.i),0)/(d.length||1),o=d.reduce((a,q)=>a+sums(q.o),0)/(d.length||1);
 if(B.owed>=WAGE*3)return'You owe me for some days now. I mention it once.';if(w.owed>B.owed)return'There are wages owing. Put some coins in before anybody lays down a spear.';if(n<3)return'Put some coins in, or stop building for a while. The purse is nearly dry.';
 if(room()<LIMIT*.15)return B.keep?'The purse is filling faster than I can walk.':'The purse is nearly full, and what does not fit is lost. Take some out, or let me carry it to your strongbox.';
 if(d.length>2&&o>i+1)return`More goes out than comes in, about ${P(Math.round(o-i))} a day. It is no trouble yet, and it will be.`;if(d.length>2&&i>o+1)return`We are ahead by about ${P(Math.round(i-o))} a day. Leave it alone and it grows.`;return'Nothing to worry about. I looked twice.'}
const css=document.createElement('style');css.textContent='.row button:empty{display:none}.week{display:flex;gap:10px;align-items:flex-end;height:58px;margin:6px 0 2px}.week span{display:grid!important;grid-template-columns:9px 9px;grid-template-rows:42px auto;gap:0 2px;align-items:end;justify-items:stretch;font-size:13px;line-height:1.1}.week i,.row .week i{display:block;position:static;width:auto;min-height:1px;height:var(--h);background:#8fbf7a}.week i+i,.row .week i+i{background:#d9874a}.week small{grid-column:1/3;text-align:center;font-size:13px}';document.head.append(css);
function week(){const l=[...B.past].reverse(),m=Math.max(1,...l.flatMap(d=>[sums(d.i),sums(d.o)]));return`<div class="week" role="img" aria-label="Coins in and out, day by day">${l.map((d,i)=>`<span><i style="--h:${Math.round(sums(d.i)/m*40)}px"></i><i style="--h:${Math.round(sums(d.o)/m*40)}px"></i><small>${l.length-i}</small></span>`).join('')}</div>`}
function book(){const p=F(E().purse),y=B.past[0],w=wages(),n=last(),d=B.past,tot=k=>{const o={};for(const q of d)for(const j in q[k])o[j]=(o[j]||0)+q[k][j];return o},I=tot('i'),O=tot('o'),row=(icon,name,info,cost='')=>({icon,name,info,cost,label:'',go(){}}),plus=v=>`<em class="ok">+${Math.round(v).toLocaleString('en-AU')}</em>`,less=v=>`<em class="no">−${Math.round(v).toLocaleString('en-AU')}</em>`;
 const e=part(x.econ),war=part(x.war),due=war&&war.n&&war.n.dues?Object.entries(war.n.dues).filter(([t,v])=>v>0&&(typeof Realm==='undefined'||Realm.yours(+t))):[],mine=e?e.held():0;
 h.panel(`The book of ${E().name}`,`${advice()}${B.lost>=1?` ${P(F(B.lost))} had to be turned away since we began, because there was no room.`:''}`,[
  row('coins','In the purse',`In the meeting house, all of it yours.${bar()>=1?` ${P(F(bar()))} at the tavern, to be fetched.`:''}`,`<em>${P(p)}</em>`),
  row('key','To pay each day',w.l.length?`${and(w.l.map(([a,b])=>`${a} ${b}`))}.${w.owed?` ${P(w.owed)} still owing.`:''}${w.chest!==null?` The defence chest holds ${P(F(w.chest||0))}.`:''}`:'Nobody is paid from the purse just now.',w.day?`<em class="${n<3?'no':'ok'}">${n<1?'less than a day':n>365?'more than a year':`${n} day${n===1?'':'s'}`} in hand</em>`:''),
  ...((part(x.taxes)||{row:()=>[]}).row(book)),
  y?row('coins','Yesterday',`In: ${list(y.i)||'nothing'}.<br>Out: ${list(y.o)||'nothing'}.`,plus(sums(y.i))+' '+less(sums(y.o))):row('coins','Yesterday','No whole day in the book yet.'),
  ...(d.length>1?[row('coins',`The last ${d.length} days`,`In: ${list(I)||'nothing'}.<br>Out: ${list(O)||'nothing'}.${week()}Green came in, orange went out. The number says how many days ago.`,plus(sums(I))+' '+less(sums(O)))]:[]),
  row('coins','Today, so far',`In: ${list(B.now.i)||'nothing'}.<br>Out: ${list(B.now.o)||'nothing'}.`,plus(sums(B.now.i))+' '+less(sums(B.now.o))),
  ...(mine||B.keep||due.length?[row('house','Your own',[mine?`${P(mine)} in your strongbox at the inns`:'',B.keep?`anything over ${P(B.keep)} is carried there from the purse`:'',...due.map(([t,v])=>`${L().towns.TOWN[t].name} owes you ${P(F(v))}`)].filter(Boolean).map((s,i)=>i?s:s[0].toUpperCase()+s.slice(1)).join('. ')+'.')]:[]),
  {icon:'key',name:'Close the book',info:'',cost:'',label:'Close',go:()=>h.close()}])}
// your own hand in it. Used at the chest, and by asking the treasurer
const steps=(m,l)=>[...l.filter(q=>q<m)];
function put(then){const m=Math.min(h.count('coins'),F(room()+.999));if(m<1)return say(h.count('coins')?`It is full. ${P(LIMIT)} is all it holds.`:'With what? Your pockets are empty.',[then,END]);const go=q=>()=>{const n=Math.min(q,h.count('coins'),Math.ceil(room()));h.take('coins',n);earn(n,'own');h.save();say(`In it goes. ${P(F(E().purse))} in the purse.`,[then,END])};say(`How much? There is room for ${P(F(room()+.999))}.`,[...steps(m,[10,50,200]).map(q=>[`Put in ${P(q)}.`,go(q)]),[`Put in ${m<h.count('coins')?'as much as fits':'all I have'} (${P(m)}).`,go(m)],then,END])}
function draw(then){const m=F(E().purse);if(m<1)return say('There is nothing in it to take.',[then,END]);const go=q=>()=>{const n=Math.min(q,F(E().purse));if(!h.give('coins',n))return say('You have nowhere to put it. Make some room in that pack.',[then,END]);pay(n,'own');h.save();const l=last();say(`${P(n)}, and I have written it down. ${P(F(E().purse))} left${l<3?', which will not pay the wages for long':''}.`,[then,END])};say(`It is your town. How much? There are ${P(m)}.`,[...steps(m,[50,200,500]).map(q=>[`Take ${P(q)}.`,go(q)]),[`Take all of it (${P(m)}).`,go(m)],then,END])}
function order(){say(B.keep?`Just now I keep ${P(B.keep)} here and walk the rest to your strongbox at the inn in Greywater.`:'Everything stays in the purse just now. If you like, I keep a set sum here and walk the rest to your strongbox at the inn in Greywater. The purse only holds so much, and the box holds all you give it.',[...SPARE.filter(k=>k!==B.keep).map(k=>[k?`Keep ${P(k)} here, and take the rest to my strongbox.`:'Leave everything in the purse.',()=>{B.keep=k;h.save();say(k?'First thing in the morning, then, whenever there is something over. I know the road.':'As you like. It stays where it is.',[again,END])}]),again,END])}
// the chest itself, for when nobody is there to ask
const chest={kind:'purse',name:'the town’s chest',x:0,z:0,h:1,r:.8,reach:2};
function near(){if(B.at!=='hall')return[];const q=hall();if(!q)return[];if(q.chest)Object.assign(chest,q.chest);else{const d=hallDoor(),a=d.face;chest.x=d.x+Math.sin(a)*.6+Math.cos(a)*1.3;chest.z=d.z+Math.cos(a)*.6-Math.sin(a)*1.3}return q.office||!h.near(chest,14)?[]:[chest]}
// the strongbox by the treasurer's desk, once the meeting house has offices
let told=0;function things(s){if(told||!s||!s.things)return;told=1;s.things.push(t=>{const q=t===2&&B.at==='hall'&&hall(),o=q&&q.office&&q.office.treasurer;return o&&o.box?[{kind:'purse',name:'the town’s strongbox',verb:'Open',x:o.box.x,z:o.box.z,h:.7,r:.9,go:lid}]:[]})}
function lid(){const c=h.count('coins'),p=F(E().purse),f=F(room()+.999),row=(name,info,off,label,go)=>({icon:'coins',name,info,cost:'',off,label,go}),into=n=>()=>{n=Math.min(n,h.count('coins'),Math.ceil(room()));if(n>0){h.take('coins',n);earn(n,'own');h.save()}lid()},out=n=>()=>{n=Math.min(n,F(E().purse));if(n>0&&h.give('coins',n)){pay(n,'own');h.save()}else if(n>0)h.log('Your pack is full.');lid()};
 h.panel('The town’s purse',`${P(p)}. Wages and materials are paid out of it.${bar()>=1?` ${P(F(bar()))} more at the tavern, to be fetched.`:''}`,[...[50,200].map(n=>row(`Put in ${P(n)}`,'',c<n||f<n,'Put in',into(n))),row('Put in all you have',`You carry ${P(c)}.`,c<1||f<1,'Put in',into(1e9)),...[50,200].map(n=>row(`Take out ${P(n)}`,'',p<n,'Take',out(n))),row('Take out all of it',p&&wages().day?'There will be nothing left for wages.':'',p<1,'Take',out(1e9)),...(B.on?[{icon:'key',name:'The book',info:'What came in, what went out, and what for.',cost:'',label:'Read',go:book}]:[]),{icon:'key',name:'Close the lid',info:'',cost:'',label:'Close',go:()=>h.close()}])}
HELLO.treasurer=()=>B.on?'Mind the ink.':'You are the one with the purse.';
TALK.treasurer=()=>{if(!B.on)return say('I heard there is a town here with a purse, and nobody counting it. I keep books. I fetch the takings, I pay who has to be paid, and I tell you what it all adds up to. Two hundred to start, and four coins a day after that, out of the purse.',[[`You are hired. (${P(FEE)})`,()=>{if(h.count('coins')<FEE)return say('Then you need me more than I thought. Come back when you have it.',[END]);hire();say('Good. Show me the worst of it. I have already read what is chalked up behind the bar.',[['How do we stand?',()=>say(report(),[['Show me the book.',book],again,END])],END])}],['What would you do all day?',()=>say('Walk to the tavern and back with the takings, twice. Write down every coin, with a reason beside it. Then you ask me how things stand, and I know.',[again,END])],['Not yet.',0]]);
 say(B.owed>=WAGE*3?'Good day. I have not been paid, and I have written that down as well.':'Good day. What do you want to know?',[['How do we stand?',()=>say(report(),[['Show me the book.',book],['Any advice?',()=>say(advice(),[again,END])],again,END])],['Show me the book.',book],...((part(x.taxes)||{talk:()=>[]}).talk(again)),...(h.count('coins')>0?[['Put some of my coins in the purse.',()=>put(again)]]:[]),...(E().purse>=1?[['I need some money from the purse.',()=>draw(again)]]:[]),['What do you do with money to spare?',order],['I will not need you any longer.',()=>say('Then I close the book here. Are you sure? Somebody else will have to do the walking.',[['Yes. Thank you for your work.',()=>{dismiss();say('It added up. That is all I ask of a place. I will be about, if you change your mind.',[END])}],['No, stay.',()=>say('I had not packed.',[again,END])],END])],END])};
// what Tamsin says once the money is over there
const tamsin=()=>B.at!=='hall'?null:`The town’s money is in the meeting house now. ${bar()>=1?`I have ${P(F(bar()))} here from today. ${B.on?'Hester':'Tilly'} takes it across.`:'There is nothing here but small change.'}`;
return{near,use:lid,get sent(){return B.sent},WHY,LIMIT,earn,pay,dues,purseAt,hall,room,total,bar,wages,report,advice,book,put,draw,tamsin,hire,dismiss,join,jobs,who,update,pass,turn,fetch,send,
 get at(){return B.at},get book_(){return B},get on(){return!!B.on},link(o){x={...x,...o}},people:()=>B.on||B.at==='hall'?join():null,
 busy:f=>f.id==='treasurer'&&!!B.on&&L().hour()>=7&&L().hour()<17.5,
 save:()=>({at:B.at,on:B.on,keep:B.keep,owed:B.owed,sent:B.sent,bar:Math.round(bar()*100)/100,day:B.day,now:tidy(B.now),past:B.past.map(tidy),lost:Math.round(B.lost)}),
 load(d){B=fresh();ready=0;seen=null;E().bar=0;if(!d||typeof d!=='object')return;const n=(v,a,b,q)=>Number.isFinite(+v)&&v!==null?clamp(+v,a,b):q,page=p=>{const q={i:{},o:{}};for(const s of['i','o'])for(const k in p&&p[s]||{})if(WHY[k]&&+p[s][k]>0)q[s][k]=Math.min(1e6,+p[s][k]);return q};B.at=d.at==='hall'?'hall':'till';B.on=d.on?1:0;B.keep=SPARE.includes(d.keep)?d.keep:0;B.owed=n(d.owed,0,WAGE*DAYS,0);B.sent=n(d.sent,0,LIMIT,0);E().bar=n(d.bar,0,Math.max(0,LIMIT-E().purse),0);B.day=n(d.day,-1,1e6,-1)|0;B.now=page(d.now);B.past=(Array.isArray(d.past)?d.past:[]).slice(0,DAYS).map(page);B.lost=n(d.lost,0,1e7,0)}};
}})();
function tidy(p){const q={i:{},o:{}};for(const s of['i','o'])for(const k in p[s])q[s][k]=Math.round(p[s][k]*10)/10;return q}
