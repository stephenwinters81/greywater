// Money, goods and prices. Towns make things, a packhorse takes what is spare to the world outside and brings back coins, and those
// coins pay for work and fill the traders' purses. Nobody has more to spend than they hold. The inns keep coins safe,
// pay out tallies from other inns, and lend a little of the town's money to people the town trusts.
// Everything here is saved under s.econ. The rules were agreed as a document first: "Greywater economy rules".

// ---- what things are worth. Set once, before anybody trades
const Worth=(()=>{
const SMITHS=['brannoc','garrick','idris'],ARMS={brannoc:['short','iron','steel','falchion','long','folded','great','argent','helm','shield','mail','greathelm','targe','plate']};
ARMS.garrick=ARMS.brannoc;ARMS.idris=['jambiya','scimitar','shamshir','kilij','saif','watered','greatscim','moon','casque','dhal','scale','crowned','dhal2','mirror'];
Object.assign(TRADE.garrick.buy,{ironbar:10,steelbar:17});
// what is needed to make a thing, at the price this smith pays for it, and a quarter more for the work
const usual={log:4,pelt:8,coal:4,silverbar:22,ironbar:9,steelbar:16};
for(const id of SMITHS)if(TRADE[id]){const b=TRADE[id].buy;for(const k of ARMS[id]){const r=RECIPES.anvil.list.find(r=>r.make===k);if(r&&ITEMS[k])b[k]=Math.round(1.25*Object.entries(r.need).reduce((a,[m,n])=>a+(b[m]||usual[m]||4)*n,0))}}
// nobody may buy a cooked trout and sell it again next door for more
TRADE.ysolde.sell.cooked=9;TRADE.tilda.sell.cooked=10;TRADE.greta.sell.cooked=10;if(TRADE.farid){TRADE.farid.sell.cooked=10;TRADE.zahra.buy.cooked=6}
// which shelf a thing belongs on. Herbs, honey and magic have none, and keep one price
const SHELF={};for(const k of['trout','cooked','veg','bread','roast','chop','venison','pork','flatbread','dates','fig','melon'])SHELF[k]='food';
SHELF.log='timber';for(const k of['pelt','hide','bristle','cloak','furcloak','headscarf','dustcloak','desertrobe','turban'])SHELF[k]='cloth';
for(const k of['ore','coal','ironbar','steelbar',...ARMS.brannoc,...ARMS.idris])SHELF[k]='iron';
return{SHELF}})();

const Economy=(W,h)=>{ // h: log, count, take, give, say, work, folk, hour, estate, towns, hero, thanks, hello, ui, save
const DAY=W.DAY,TOWNS=[0,1,3],NAME=['Greywater','Thornmere','','Saffra'],R=Math.random,{clamp}=W,END=['Goodbye.',0],P=n=>`${n.toLocaleString('en-AU')} coin${n===1?'':'s'}`,name=id=>{const e=h.folk().find(f=>f.id===id);return e?e.name.replace(/^Old /,'').split(/[ ,]/)[0]:id};
const KEYS=['food','timber','stone','iron','cloth'],WORTH={food:3,timber:3,stone:1,iron:6,cloth:5};
// make: what a shelf gains on an ordinary day from people at their work. use: what the households fetch away in baskets.
// craft: coins from things made for sale outside, as long as there is something to make them from. day: what a day is worth, near enough
const LAND={
 0:{make:{food:46,timber:9,stone:8,iron:19,cloth:20},use:{food:22,timber:14,stone:5,iron:5,cloth:6},craft:0,day:220},
 1:{make:{food:46,timber:0,stone:0,iron:0,cloth:18},use:{food:22,timber:12,stone:4,iron:8,cloth:6},craft:100,from:'timber',day:180},
 3:{make:{food:40,timber:0,stone:9,iron:0,cloth:24},use:{food:22,timber:8,stone:5,iron:8,cloth:6},craft:110,from:'iron',day:220}};
// how many seconds of work go into a day, when everybody is well and nothing is wrong. Found by counting. The cart's loads are by the trip
const SECS={0:{food:570,timber:195,cloth:155},1:{food:1030,cloth:440},3:{food:1250,stone:175,cloth:445}},LOADS=6;
// traders. day: coins they gain each morning. most: how many they gather
const PURSE={brannoc:[30,150],ysolde:[25,100],maren:[12,40],corin:[8,24],jory:[8,24],petra:[6,18],garrick:[30,150],greta:[12,40],rowan:[12,40],tilda:[10,30],hamish:[8,24],idris:[30,150],karima:[25,100],samira:[15,60],zahra:[12,40],farid:[8,24],yusuf:[6,18]};
const INNS={maren:0,greta:1,zahra:3},LIMIT=700,LEND=200,TERM=14,CREW=12;
const SHORT=25,PLENTY=60,band=v=>v<SHORT?0:v>=PLENTY?2:1,RATE=[1.3,1,.8],SAY=['short','enough','plenty'];
const untilMorning=()=>((6-h.hour()+24)%24||24)/24*DAY;
const fresh=()=>({day:0,next:DAY,t:Object.fromEntries(TOWNS.map(t=>[t,{s:Object.fromEntries(KEYS.map(k=>[k,LAND[t].make[k]>LAND[t].use[k]?55:40])),b:Object.fromEntries(KEYS.map(k=>[k,1])),p:LAND[t].day*2,need:{},due:0,out:0}])),w:Object.fromEntries(Object.keys(PURSE).map(id=>[id,PURSE[id][1]*.6|0])),tab:{},box:{},tally:[],loan:null,unpaid:0});
let n=fresh();
const who=id=>h.folk().find(f=>f.id===id),townOf=id=>{const e=who(id);return e&&e.town===3?3:e&&e.town?1:0},town=t=>n.t[t]||n.t[1];
const factor=(t,k)=>{const q=Worth.SHELF[k]||(KEYS.includes(k)?k:'');return q?RATE[town(t).b[q]]:1};
// what somebody pays (way 1) or asks (way -1) for a thing today
const price=(id,k,c,way)=>h.work().deal(id,c*factor(townOf(id),k),way);
// goods put on a shelf, or taken off it, by what they are worth
function stock(t,k,c){const q=Worth.SHELF[k],o=town(t);if(q)o.s[q]=clamp(o.s[q]+c/WORTH[q]/1.3,5,100)}

// ---- the town's own money
const health=t=>clamp(town(t).p/LAND[t].day,.5,1);
function wage(t,c){const o=town(t);o.p=Math.max(0,o.p-c)}
// your coins, spent with somebody. A trader keeps them. From anybody else they find their way to the town
function spent(id,c){if(!(c>0))return;if(id in PURSE)n.w[id]+=c;else{const o=town(townOf(id));o.p=Math.min(LIMIT,o.p+c)}}
// after a poor week some of the work is not on offer: up to half of it, and not the same half every day
const slack=id=>{const t=townOf(id);if(town(t).p>=LAND[t].day*.4)return false;let a=n.day*7;for(const c of id)a=(a*31+c.charCodeAt(0))%9973;return a%2===0};
const fed=t=>t===2||!n.t[t]||n.t[t].b.food>0;

// ---- every morning
function morning(){n.day++;tally();for(const t of TOWNS){const L=LAND[t],o=n.t[t],was={...o.b},here=near(t);
  // now and then something goes wrong: mould in the flour, moths in the wool
  if(R()<.1){const k=KEYS[R()*5|0];o.s[k]=Math.max(8,o.s[k]-30)}
  if(o.due){depart(t);arrive(t)}if((n.day+t)%2===0)o.due=1;
  for(const k of KEYS)o.b[k]=band(o.s[k]);
  const f=health(t);for(const id in PURSE)if(townOf(id)===t){const[d0,most]=PURSE[id],d=INNS[id]===0||INNS[id]===1?d0*(.4+.6*ale().k):d0,c=Math.min(Math.round(d*f),Math.max(0,most-n.w[id]));n.w[id]+=c;o.p=Math.max(0,o.p-c)}
  if(here){const l=KEYS.filter(k=>o.b[k]===0&&was[k]>0);if(l.length)h.log(`${l.map((k,i)=>i?k:k[0].toUpperCase()+k.slice(1)).join(' and ')} ${l.length>1?'are':'is'} short in ${NAME[t]} today, so prices are up.`,'b')}}
 debts();crew();h.ui()}
// ---- goods coming in and going out. Somebody has done each of these: see trips.js
const lift=(t,k,q)=>{const s=n.t[t].s;s[k]=clamp(s[k]+q,5,100)};
const made=(t,k,sec)=>{const w=SECS[t][k];if(w)lift(t,k,LAND[t].make[k]/w*sec)};
const load=()=>{const m=LAND[0].make;lift(0,'stone',m.stone/LOADS);lift(0,'iron',m.iron/LOADS);lift(0,'food',6/LOADS)};
const eats=(t,k)=>LAND[t].use[k]+(k==='food'?h.folk().reduce((n,f)=>n+((f.town||0)!==t?0:f.newcomer||f.levy||f.adult?1:f.kid?.5:0),0)*.8:0);
const hunger=dt=>{for(const t of TOWNS)for(const k of KEYS){const q=n.t[t].need;q[k]=Math.min(20,(q[k]||0)+eats(t,k)*dt/DAY)}};
const need=t=>{const q=n.t[t].need,k=KEYS.reduce((a,b)=>(q[b]||0)>(q[a]||0)?b:a);return q[k]>=4?k:''};
const use=(t,k)=>{const q=n.t[t].need;lift(t,k,-(q[k]||0));q[k]=0};
// while you sleep the same work is done, and is added up afterwards
function drift(days){for(const t of TOWNS)for(const k of KEYS)lift(t,k,(LAND[t].make[k]*(.8+R()*.4)-eats(t,k))*days)}
const near=t=>{const p=h.hero(),c=h.towns().TOWN[t];return Math.hypot(p.x-c.x,p.z-c.z)<75};
// every second day somebody leads a packhorse out with what is spare, and comes home with coins, and whatever has run low
function depart(t){const L=LAND[t],o=n.t[t];let got=0;for(const k of KEYS){const q=o.s[k]-50;if(q>0&&L.make[k]>L.use[k]){got+=q*WORTH[k];o.s[k]=50}}if(L.craft&&o.s[L.from]>=15)got+=L.craft;o.due=0;o.out=Math.round(got)}
function arrive(t,quiet){const o=n.t[t],got=o.out;o.out=0;o.p+=got;o.last=got;
 for(const k of KEYS)if(o.s[k]<30){const q=40-o.s[k],c=q*WORTH[k];const can=c<=o.p?q:Math.max(o.p/WORTH[k],0);o.s[k]=Math.max(o.s[k]+can,15);o.p=Math.max(0,o.p-c)}
 o.p=Math.min(LIMIT,o.p);if(!quiet&&got&&near(t))h.log(`The packhorse is back in ${NAME[t]} with ${P(got)} for what the town made.`,'b')}
// bandits who got away: coins if the packhorse was on its way home with them, and goods if it was not
function robbed(t,c){const o=n.t[t];if(!o||!c)return'';if(o.out>60){const q=Math.min(o.out,c*30);o.out-=q;return`${P(q)} from the packhorse`}
 const k=KEYS.reduce((a,b)=>o.s[b]*WORTH[b]>o.s[a]*WORTH[a]?b:a);o.s[k]=Math.max(5,o.s[k]-c*10);return`the town’s ${k}`}

// ---- drink. Every tavern in the valley shares the same drinkers, so each new one makes a mug cheaper everywhere. With too
// many, a mug sells for what it cost to brew and nobody makes anything. Saffra is over the pass and keeps its own custom
const FULL=12,FEW=5,BREW=.8;let ale_=null,aleT=-1;
function taverns(){const S=h.towns().S,l=[{t:0,name:'the inn at Greywater'},{t:1,name:'the inn at Thornmere'}];if(h.estate().open())l.push({t:2,name:'your tavern'});for(const s of S)if(s&&s.t!==3)for(const b of s.list)if(b.kind==='tavern'&&b.st>=h.towns().last(b))l.push({t:s.t,name:'another tavern'});return l}
function ale(){const now=n.day*1e3+Math.floor(n.next/60);if(ale_&&aleT===now)return ale_;aleT=now;const l=taverns().length,d=h.folk().filter(f=>f.town!==3&&!f.kid&&!f.child).length,each=d/l,k=clamp((each-FEW)/(FULL-FEW),0,1);return ale_={price:BREW+1.2*k,profit:1.2*k,k,taverns:l,drinkers:d}}
const drank=t=>{const c=t===3?1.2:ale().profit;if(t===2)h.estate().earn(c,'drink');else{const id=Object.keys(INNS).find(i=>INNS[i]===t);if(id)n.w[id]+=c}};

// ---- markets. Anybody may shop at any of them, but only if they need to: their town has to be less than well fed, and they
// have not been yet today. What they buy they carry home, so it is on their own town's shelf afterwards
const wants=f=>{if(!f||f.child||f.shopped===n.day)return 0;const o=n.t[f.town||0];if(!o)return 0;const b=o.b.food;let a=n.day*13;for(const c of f.id)a=(a*31+c.charCodeAt(0))%9973;return b===0?3:b===2?0:a%3===0?2:0};
const markets=()=>h.estate().markets().map(m=>({...m,buy(f,q){const c=m.sell(q);if(f){f.shopped=n.day;if(c&&n.t[f.town||0]){const o=n.t[f.town||0];lift(f.town||0,'food',c);o.need.food=Math.max(0,(o.need.food||0)-c)}}return c}}));

// ---- figures for the rest of the game. All of these only read
const makers=()=>{const e=h.estate();return[...e.built('farm'),...e.built('bakery'),...Workshops.LIST.flatMap(k=>e.built(k))]};
// a day is counted from six in the morning. What each farm and bakery made stands on the building itself, and is saved here
const tally=()=>{for(const b of makers()){b.last=b.made||0;b.made=0}};
const sum=k=>{const e=h.estate(),q=l=>l.reduce((a,b)=>a+(b[k]||0),0);return{veg:q(e.built('farm')),bread:q(e.built('bakery'))}};
const box=()=>held();
// workers and wage: the building crew are the only people the player pays, and only while something is going up
function ledger(){const e=h.estate(),E=e.E;if(!e.open())return null;const on=building();return{till:Math.floor(E.purse),box:held(),food:sum('last'),today:sum('made'),stock:{veg:Math.floor(E.stock.veg),bread:Math.floor(E.stock.bread)},workers:on?3:0,wage:CREW/3,crew:CREW,unpaid:!!n.unpaid}}
// how many days the food in a town would last the people there now
function food(t){if(t===2){const E=h.estate().E,m=h.folk().filter(f=>f.town===2).length;return m?(E.stock.veg+E.stock.bread+h.estate().craft.cuts())/m:0}const o=n.t[t];return o?Math.max(0,o.s.food-5)/eats(t,'food'):0}
// how many more people the town could find paid work for. Less than nothing: it cannot pay those it has
function work(t){if(t===2){const e=h.estate();if(!e.open())return 0;const idle=e.E.who.filter(w=>!w[1]&&/^new/.test(w[0])).length;return Math.max(-1,e.openings().length+Math.floor(e.E.purse/60)-idle)}const o=n.t[t];return o?Math.round(clamp((o.p/LAND[t].day-.5)*4,-2,4)):0}

// ---- your own building crew. The till pays first, and then you
const building=()=>{const E=h.estate().E;return!!(E.own&&E.hired&&E.hands&&h.towns().S[2].now)};
const where=()=>h.estate().purseAt().where==='hall'?'the town’s purse':'the till';
function crew(){if(!building()){n.unpaid=0;return}const E=h.estate().E,a=Math.min(CREW,Math.floor(E.purse)),b=CREW-a;if(h.count('coins')<b){if(!n.unpaid)h.log(`There was no money to pay your builders. They have put down their tools until there is ${P(CREW)} in ${where()} or in your pocket.`,'r');n.unpaid=1;return}
 h.estate().pay(a,'crew');if(b)h.take('coins',b);if(b)h.log(`You pay your builders ${P(b)} for the day${a?`, and the rest comes out of ${where()}`:''}.`,'b');else if(n.unpaid)h.log('Your builders have been paid. They are back at work.','g');n.unpaid=0}

// ---- buying and selling
function trader(id){TALK[id]=()=>{if(h.work().shut(id))return h.say('I have nothing to sell you, and nothing to say to you. Speak to the watch first.',[['Goodbye.',0]]);
 const t=TRADE[id],to=townOf(id),o=[],again=TALK[id],more=['What else do you trade?',again];let dry=0;
 for(const[k,m]of Object.entries(t.buy)){const c=h.count(k)-(h.worn(k)?1:0),p=price(id,k,m,1);if(c<1)continue;const q=Math.min(c,Math.floor(n.w[id]/p)),it=ITEMS[k].n.toLowerCase();
  if(q>0)o.push([`Sell ${q<c?`${q} of your ${c}`:c} ${it} (${P(p)} each)`,()=>{h.take(k,q);h.give('coins',q*p);n.w[id]-=q*p;stock(to,k,q*p);h.save();h.say(THANKS[id]||'Thank you. That will do nicely.',[more,END])}]);
  // a thing worth more than they have in hand: some now, the rest as it comes in
  else if(p>PURSE[id][1]*.25&&n.w[id]>=5&&!n.tab[id]){const now=Math.floor(n.w[id]);o.push([`Sell ${it} (${P(now)} now, ${p-now} later)`,()=>{h.take(k,1);h.give('coins',now);n.w[id]-=now;n.tab[id]=p-now;stock(to,k,p);h.save();h.say(`That is worth more than I have in the box. ${P(now)} today, and I owe you ${p-now}. Come back for it.`,[more,END])}])}
  else dry=1}
 for(const[k,m]of Object.entries(t.sell))if(ITEMS[k].heal||!h.count(k)){const p=price(id,k,m,-1),full=['Your pack is full to bursting.',[END]],b=[`Buy ${ITEMS[k].n.toLowerCase()} (${P(p)})`,()=>{if(h.count('coins')<p)return h.say(`That is ${P(p)}, and you are short.`,h.work().trusts(id,p)?[['Put it on my slate.',()=>{if(!h.give(k))return h.say(...full);stock(to,k,-p);h.work().owe(id,p,'goods');h.say('Done. I know you are good for it.',[END])}],END]:[END]);if(!h.give(k))return h.say(...full);h.take('coins',p);spent(id,p);stock(to,k,-p);h.save();h.say('There you are.',ITEMS[k].heal?[b,END]:[END])}];o.push(b)}
 if(dry)o.push(['Can you buy the rest of what I have?',()=>h.say(n.tab[id]?`Not while I still owe you ${P(n.tab[id])}. Let me put that right first.`:'I would if I could. I have spent what I had for buying. Try me in the morning, or try somebody else.',[more,END])]);
 h.say(h.hello(id),[...o,END])}}
for(const id in TRADE)if(id in PURSE)trader(id);

// ---- the strongbox at the inn, tallies, and the town's loans
const held=()=>Object.values(n.box).reduce((a,b)=>a+b,0),cut=c=>Math.ceil(c*.02);
function amounts(max,verb,go){const l=[...new Set([10,50,200,1000].filter(q=>q<max))].slice(-3);return[...l,max].map(q=>[q===max?`${verb} all of it (${P(q)})`:`${verb} ${P(q)}`,()=>go(q)])}
function bank(id){const back=()=>bank(id),t=INNS[id],have=n.box[id]||0,c=h.count('coins'),o=[],other=['Something else.',back];
 if(c>0)o.push(['Leave some coins.',()=>h.say('How much? I count it twice, and you watch me do it.',[...amounts(c,'Leave',q=>{h.take('coins',q);n.box[id]=(n.box[id]||0)+q;h.save();h.say(`${P(n.box[id])} of yours in the box. Nobody touches it but you and me.`,[other,END])}),other])]);
 if(have>0){o.push(['Take some coins out.',()=>h.say('It is your money. How much?',[...amounts(have,'Take',q=>{if(!h.give('coins',q))return h.say('You have nowhere to put it. Make some room in that pack.',[END]);n.box[id]-=q;if(!n.box[id])delete n.box[id];h.save();h.say('There. Count it, I shall not be offended.',[other,END])}),other])]);
  o.push(['Cut me a tally for another inn.',()=>h.say('I notch the sum on a stick and split it. You carry half, and any innkeeper will pay you on it, less two in the hundred. No bandit can spend a stick.',[...amounts(have,'A tally for',q=>{n.box[id]-=q;if(!n.box[id])delete n.box[id];n.tally.push([id,q]);h.save();h.say(`One tally for ${P(q)}. Do not put it on the fire.`,[other,END])}),other])])}
 n.tally.slice(0,3).forEach(q=>{const mine=q[0]===id,v=mine?q[1]:q[1]-cut(q[1]);o.push([`Pay me on this tally (${P(v)}${mine?'':`, after ${cut(q[1])} for the carrying`})`,()=>{if(!h.give('coins',v))return h.say('You have nowhere to put it. Make some room in that pack.',[END]);n.tally.splice(n.tally.indexOf(q),1);h.save();h.say('The halves match. Here is your money.',[other,END])}])});
 if(n.loan){if(n.loan.t===t)o.push([`Pay back the town (${P(n.loan.left)} owing)`,()=>{const q=Math.min(n.loan.left,h.count('coins'));if(!q)return h.say('With what, exactly?',[other,END]);h.take('coins',q);n.t[t].p=Math.min(LIMIT,n.t[t].p+q);n.loan.left-=q;if(n.loan.left)h.say(`${P(q)} off it. ${P(n.loan.left)} to go.`,[other,END]);else{const late=n.loan.age>TERM;n.loan=null;if(!late)h.work().deed(t,2);h.say(late?'Paid at last. The town will remember that it was paid, and that it was late.':'Paid, and on time. The town will not forget it.',[other,END])}h.save()}])}
 else o.push(['Would the town lend me some money?',()=>lend(id,t,other)]);
 h.say(have?`You have ${P(have)} in the strongbox here.`:'There is a strongbox under the bar, with a lock older than I am. Leaving coins in it costs nothing.',[...o,END])}
function lend(id,t,other){if(h.work().n.rep[t]<60)return h.say('It is the town’s money, so it is the town that has to trust you. Not yet. Keep doing right by people.',[other,END]);
 const most=Math.min(LEND,Math.floor(n.t[t].p/10)*10);if(most<50)return h.say('The town has nothing to spare this week. Ask again when the packhorse has been.',[other,END]);
 h.say(`Up to ${P(most)}. You pay back a tenth more than you took, within ${TERM} days. Be late, and people will think less of you every morning until it is paid.`,[...[50,100,200].filter(q=>q<=most).map(q=>[`Borrow ${q} and pay back ${Math.round(q*1.1)}`,()=>{if(!h.give('coins',q))return h.say('You have nowhere to put it. Make some room in that pack.',[END]);n.t[t].p-=q;n.loan={t,left:Math.round(q*1.1),age:0};h.save();h.ui();h.say('There you are. Spend it on something that earns.',[other,END])}]),other])}
function debts(){const l=n.loan;if(!l)return;l.age++;if(l.age>TERM)h.work().deed(l.t,-3,`Your loan from ${NAME[l.t]} is late, and people have noticed. You owe ${P(l.left)}.`);else if(l.age>=TERM-2)h.log(`Your loan from ${NAME[l.t]} is due ${l.age===TERM?'today':l.age===TERM-1?'tomorrow':'in two days'}: ${P(l.left)}. Pay it at the inn.`,'b')}
// said along with everything else a person has to offer
function offers(id){const o=[],due=n.tab[id];if(due){const c=Math.min(due,Math.floor(n.w[id]||0));o.push([`You still owe me ${P(due)}.`,()=>{if(!c)return h.say('I do, and the box is empty. Come by in the morning.',[END]);h.give('coins',c);n.w[id]-=c;n.tab[id]-=c;if(!n.tab[id])delete n.tab[id];h.save();h.say(n.tab[id]?`Here are ${c} of them. ${P(n.tab[id])} to come.`:`Here are ${c}, and we are straight.`,[END])}])}
 if(id in INNS&&!h.work().shut(id))o.push(['I want to see about money.',()=>bank(id)]);return o}
// a fall in the wild: some of what you were carrying is gone
function fall(){const c=Math.min(50,Math.floor(h.count('coins')*.1));if(c)h.take('coins',c);return c}

// ---- on the Town tab
const css=document.createElement('style');css.textContent='.shelves{display:grid;grid-template-columns:repeat(5,1fr);gap:6px;margin:4px 0 8px;padding:0;list-style:none}.shelves li{font-size:14px;line-height:1.2;color:#b9c0ba}.shelves b{display:block;height:6px;margin:0 0 3px;background:var(--deep);border:1px solid #333c3e}.shelves b i{position:static;display:block;height:100%;background:var(--c)}.shelves span{display:block;color:var(--c)}';document.head.append(css);
function shelves(t){const o=n.t[t];if(!o)return'';const f=o.p/LAND[t].day;return`<ul class="shelves" aria-label="Goods in ${NAME[t]}">${KEYS.map(k=>`<li style="--c:${['#e8836e','#d9a04a','#8fbf7a'][o.b[k]]}"><b><i style="width:${Math.round(o.s[k])}%"></i></b>${k[0].toUpperCase()+k.slice(1)}<span>${SAY[o.b[k]]}</span></li>`).join('')}</ul><p>${f<.4?'The town is hard up. There is less work, and traders have less to spend.':f<1?'The town is getting by.':'The town is doing well.'}</p>`}
function page(){const l=[];for(const id in n.box)l.push(`${P(n.box[id])} in the strongbox with ${name(id)}, in ${NAME[INNS[id]]}`);for(const[id,q]of n.tally)l.push(`A tally for ${P(q)}, cut by ${name(id)}`);for(const id in n.tab)l.push(`${name(id)} owes you ${P(n.tab[id])}`);
 if(n.loan)l.push(`<span class="${n.loan.age>TERM?'no':''}">You owe ${NAME[n.loan.t]} ${P(n.loan.left)}, ${n.loan.age>TERM?'and it is late':`due in ${TERM-n.loan.age} day${TERM-n.loan.age===1?'':'s'}`}</span>`);if(h.estate().open()&&ale().k<1)l.push(ale().k>0?`${ale().taverns} taverns share the valley’s drinkers, so drink is cheap and yours makes less`:'<span class="no">There are too many taverns for the people here. None of them makes money on drink</span>');if(n.unpaid)l.push('<span class="no">Your builders are waiting to be paid</span>');
 return l.length?`<div class="town"><h3>Your money</h3>${l.map(q=>`<p>${q}.</p>`).join('')}</div>`:''}
// for the people you talk to
const seen=t=>{const o=n.t[t];if(!o)return'';const a=KEYS.filter(k=>o.b[k]===0),b=KEYS.filter(k=>o.b[k]===2);return a.length||b.length?` In the town just now ${[a.length&&a.join(' and ')+(a.length>1?' are':' is')+' short and dear',b.length&&b.join(' and ')+(b.length>1?' are':' is')+' plentiful and cheap'].filter(Boolean).join(', and ')}. This is ordinary, and nobody is worried.`:''};

let tick=0;
const trips=Trips(W,{folk:h.life().folk,npcs:h.npcs,hero:h.hero,hour:h.hour,find:h.find,walk:(...a)=>h.life().walk(...a),pose:h.pose,beast:h.beast,towns:h.towns,estate:h.estate,cart:h.cart,raided:h.raided,taken:h.taken,log:h.log,homeOf:h.homeOf,busy:h.busy,
 made,load,use,need,depart,arrive,drank,paid:(t,c)=>wage(t,c),today:()=>n.day,market:t=>n.t[t].b.food<2?markets()[0]:null,few:t=>n.t[t].b.food?3:6,due:t=>n.t[t].due,sent:t=>{n.t[t].due=0}});
const clock=t=>{n.next-=t;let i=0;while(n.next<=0&&i++<60){n.next+=DAY;morning()}};
function pass(t){if(!(t>0))return;for(const t of TOWNS)if(n.t[t].out)arrive(t,1);trips.settle();drift(t/DAY);clock(t);const q=h.hour();for(const t of TOWNS)if(n.t[t].due&&q>13){depart(t);arrive(t,1)}}
function update(dt){clock(dt);hunger(dt);trips.update(dt);if(n.unpaid&&(tick+=dt)>5){tick=0;crew()}}
const num=(v,a,b,d)=>Number.isFinite(+v)&&v!==null?clamp(+v,a,b):d;
return{ledger,box,food,work,trips,wants,markets,visit:trips.visit,made,drift,depart,arrive,need,use,SECS,ale,taverns,drank,update,pass,morning,price,factor,wage,spent,slack,fed,robbed,fall,offers,shelves,page,seen,stock,held,unpaid:t=>t===2&&!!n.unpaid,PURSE,LAND,KEYS,get n(){return n},
 save:()=>({day:n.day,next:Math.round(n.next),t:Object.fromEntries(TOWNS.map(t=>[t,{s:KEYS.map(k=>+n.t[t].s[k].toFixed(1)),b:KEYS.map(k=>n.t[t].b[k]),p:Math.round(n.t[t].p),due:n.t[t].due,out:n.t[t].out}])),w:Object.fromEntries(Object.entries(n.w).map(([k,v])=>[k,Math.round(v)])),tab:n.tab,box:n.box,tally:n.tally,loan:n.loan,unpaid:n.unpaid,crop:makers().map(b=>[b.made||0,b.last||0])}),
 load(d){trips.settle();n=fresh();n.next=untilMorning();if(!d||typeof d!=='object')return;n.day=num(d.day,0,1e6,0)|0;if(d.next>0)n.next=Math.min(+d.next,DAY);
  for(const t of TOWNS){const q=d.t&&d.t[t],o=n.t[t];if(!q)continue;KEYS.forEach((k,i)=>{o.s[k]=num(q.s&&q.s[i],5,100,o.s[k]);o.b[k]=num(q.b&&q.b[i],0,2,1)|0});o.p=num(q.p,0,LIMIT,o.p);o.due=q.due?1:0;o.out=num(q.out,0,2000,0);if(o.out)arrive(t,1)}
  for(const id in PURSE)n.w[id]=num(d.w&&d.w[id],0,1e6,n.w[id]);for(const id in d.tab||{})if(id in PURSE&&d.tab[id]>0)n.tab[id]=Math.round(+d.tab[id]);for(const id in d.box||{})if(id in INNS&&d.box[id]>0)n.box[id]=Math.round(+d.box[id]);
  if(Array.isArray(d.tally))n.tally=d.tally.filter(q=>Array.isArray(q)&&q[0]in INNS&&q[1]>0).map(q=>[q[0],Math.round(+q[1])]);if(d.loan&&n.t[d.loan.t]&&d.loan.left>0)n.loan={t:+d.loan.t,left:Math.round(+d.loan.left),age:d.loan.age|0};n.unpaid=d.unpaid?1:0;if(Array.isArray(d.crop))makers().forEach((b,i)=>{const q=d.crop[i];if(Array.isArray(q)){b.made=num(q[0],0,999,0);b.last=num(q[1],0,999,0)}})}}};
