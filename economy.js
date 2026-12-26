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
 0:{make:{food:46,timber:9,stone:8,iron:16,cloth:4},use:{food:22,timber:14,stone:5,iron:5,cloth:6},craft:120,from:'stone',day:220},
 1:{make:{food:46,timber:0,stone:0,iron:0,cloth:18},use:{food:22,timber:12,stone:4,iron:8,cloth:6},craft:100,from:'timber',day:180},
 3:{make:{food:22,timber:0,stone:9,iron:0,cloth:34},use:{food:22,timber:8,stone:5,iron:8,cloth:6},craft:110,from:'iron',day:220}};
// how many seconds of work go into a day, when everybody is well and nothing is wrong. Found by counting. The cart's loads are by the trip
const SECS={0:{food:570,timber:195,cloth:155},1:{food:1030,cloth:440},3:{food:1250,stone:175,cloth:445}},LOADS=6;
// traders. day: coins they gain each morning. most: how many they gather
const PURSE={brannoc:[60,300],ysolde:[50,200],maren:[24,80],corin:[16,48],jory:[16,48],petra:[12,36],garrick:[30,150],greta:[12,40],rowan:[12,40],tilda:[10,30],hamish:[8,24],idris:[30,150],karima:[25,100],samira:[15,60],zahra:[12,40],farid:[8,24],yusuf:[6,18]};
const INNS={maren:0,greta:1,zahra:3},LIMIT=1e9,LEND=200,TERM=14,CREW=12;
const SHORT=25,PLENTY=60,band=v=>v<SHORT?0:v>=PLENTY?2:1,RATE=[1.3,1,.8],SAY=['short','enough','plenty'];
const untilMorning=()=>((6-h.hour()+24)%24||24)/24*DAY;
const fresh=()=>({pay:{w:2,d:0},day:0,next:DAY,t:Object.fromEntries(TOWNS.map(t=>[t,{s:Object.fromEntries(KEYS.map(k=>[k,LAND[t].make[k]>LAND[t].use[k]?55:40])),b:Object.fromEntries(KEYS.map(k=>[k,1])),p:LAND[t].day*2,need:{},due:0,out:0,cart:null,late:0,paid:-1,broke:-9}])),owe:{},lack2:{},w:Object.fromEntries(Object.keys(PURSE).map(id=>[id,PURSE[id][1]*.6|0])),tab:{},box:{},tally:[],loan:null,unpaid:0});
let n=fresh();
// ---- whose the coins are. coins.js counts them, and this says where they are kept
const E2=()=>h.estate().E,bag=()=>h.count('coins'),T4=[0,1,2,3];
const coins=Coins(W,{folk:()=>h.folk(),place:()=>place(),credit:(t,c)=>credit(t,c),debit:(t,c)=>debit(t,c)});
let stood=-1;function place(){const p=h.hero();if(!W.away(p.x)){stood=-1;for(const t of T4){const c=h.towns().TOWN[t];if(c&&Math.hypot(p.x-c.x,p.z-c.z)<75){stood=t;break}}}return stood}
// a town's purse. The player's town is 2. credit takes everything, and debit gives back what was really there
function credit(t,c,why){if(!(c>0))return 0;if(t===2){const e=h.estate();if(e.open())e.earn(c,why||'other');else{n.t[0].p+=c/2;n.t[1].p+=c/2}return c}town(t).p+=c;return c}
function debit(t,c,why){if(!(c>0))return 0;if(t===2){const e=h.estate();return e.open()?e.pay(c,why||'other'):0}const o=town(t),q=Math.min(c,Math.max(0,o.p));o.p-=q;return q}
const PW=()=>n.w,isT=f=>{const k=typeof f==='string'?f:f&&f.id;return k in PURSE?k:''};
const pocket=f=>{const k=isT(f);return k?n.w[k]:coins.has(f)},take=(f,c)=>{const k=isT(f);if(!k)return coins.take(f,c);const q=Math.min(Math.max(0,c),n.w[k]);n.w[k]-=q;return q},give=(f,c)=>{const k=isT(f);if(k)n.w[k]+=Math.max(0,c);else coins.give(f,c);return c};
// who lives on wages: everybody grown who has no shop, and is not paid by somebody else already
const HANDS=['oda','cass','dunn','evie'],grown=(f,t)=>(f.town||0)===t&&!f.child&&!f.kid&&!f.gone&&!f.hire&&!f.passing,people=t=>h.folk().filter(f=>grown(f,t)&&!isT(f)&&!f.hired),workers=t=>[...people(t),...(t===2?h.folk().filter(f=>f.hired&&!f.gone):[])].filter(f=>!f.levy&&!f.ruler&&!f.clerk&&!(t===2&&(HANDS.includes(f.id)||f.watch)));
// what a day's work is paid. A poor town pays less and a rich one more, and in the player's town it is always two
// the player's own town pays 2 to 5. It goes up one coin once the purse has held enough for UP days of the higher pay, five days running,
// and down one after five days with less than half that for what is paid now. So a large sum put in or taken out for a day changes nothing
const UP={3:20,4:40,5:80},SLOW=5;
function ownPay(){const w=workers(2).length,o=n.pay;if(!w)return;const p=h.estate().E.purse,up=o.w<5&&p>=UP[o.w+1]*(o.w+1)*w,down=o.w>2&&p<UP[o.w]*o.w*w/2;o.d=up?Math.max(0,o.d)+1:down?Math.min(0,o.d)-1:0;
 if(Math.abs(o.d)<SLOW)return;o.w+=up?1:-1;o.d=0;h.log(up?`Your town is doing well. A day’s work there pays ${P(o.w)} now.`:`Your town’s purse is running low. A day’s work there pays ${P(o.w)} now.`,up?'g':'b')}
const rate=t=>{if(t===2)return n.pay.w;const k=town(t).p/LAND[t].day;return k<.35?1:k<1.2?2:k<4?3:k<9?4:5};
// what the people of a town can put together, everybody in the measure of what they have
function gather(t,c){const l=people(t);let all=0;for(const f of l)all+=coins.has(f);if(!(all>0)||!(c>0))return 0;const k=Math.min(1,c/all);let q=0;for(const f of l)q+=coins.take(f,coins.has(f)*k);return q}
// the people first, and their town for those who have nothing
function fund(t,c){const q=gather(t,c);if(q<c-.01){town2(t).broke=n.day;return q+(t===2?0:debit(t,c-q))}return q}
const poor={broke:-9},town2=t=>t===2?poor:town(t);
const hungry=f=>n.day-town2(f.town||0).broke<2&&pocket(f)<1,unwaged=f=>{const t=f.town||0;return Math.floor((n.owe[f.id]||0)/rate(t))};
const share=(l,c)=>{if(!l.length)return 0;for(const f of l)coins.wage(f,c/l.length);return c};
for(const t of TOWNS)coins.pot('town'+t,()=>n.t[t].p+n.t[t].out,{to:c=>{n.t[t].p+=c}});
coins.pot('stalls',()=>Object.values(n.w).reduce((a,b)=>a+b,0));
coins.pot('box',()=>Object.values(n.box).reduce((a,b)=>a+b,0)+n.tally.reduce((a,b)=>a+b[1],0));
coins.pot('purse',()=>{const e=E2();return(e.purse||0)+(e.bar||0)});
// your own: in your pack, and in every chest and saddlebag. What you pay in a town stays in that town
const big=c=>{const t=place();if(t===2){if(c>=600||!h.estate().open()){n.t[0].p+=c/2;n.t[1].p+=c/2}else share(people(2),c)}};
coins.pot('you',()=>bag()+(h.stash?h.stash():0),{to:big});
// what is spent out of a soldiers' chest: pay for them, and arms from the smith
function outfit(t,c,pay){const l=h.folk().filter(f=>f.watch&&(f.own?2:f.town||0)===t&&!f.hire);if(pay===undefined?c<50&&l.length:pay&&l.length)share(l,c);else n.w[{0:'brannoc',1:'garrick',2:'brannoc',3:'idris'}[t]]+=c}
// the soldiers' chests, and what a conquered town has put aside for its lord
if(h.chest)for(const t of T4)coins.pot('chest'+t,()=>h.chest(t),{to:c=>outfit(t,c)});
if(h.others)coins.pot('others',()=>h.others());
// coins the player's town has paid out, by what they were for
function gone(c,why){if(why==='stuff')n.t[0].p+=c;else if(why==='treasurer')coins.wage('treasurer',c);else if(why==='stew')coins.give('tamsin',c);else if(why==='towns'){const o=typeof Realm==='undefined'?0:Realm.owner(2);n.t[o]&&(n.t[o].p+=c)}else if(why==='stolen'){const w=typeof Realm!=='undefined'&&Realm.war;if(w&&n.t[w.by])n.t[w.by].p+=c;else coins.lose(c)}}
const who=id=>h.folk().find(f=>f.id===id),townOf=id=>{const e=who(id);return e&&e.town===3?3:e&&e.town?1:0},town=t=>n.t[t]||n.t[1];
const factor=(t,k)=>{const q=Worth.SHELF[k]||(KEYS.includes(k)?k:'');return q?RATE[town(t).b[q]]:1};
// what somebody pays (way 1) or asks (way -1) for a thing today
const price=(id,k,c,way)=>h.work().deal(id,c*factor(townOf(id),k),way);
// goods put on a shelf, or taken off it, by what they are worth
function stock(t,k,c){const q=Worth.SHELF[k],o=town(t);if(q)o.s[q]=clamp(o.s[q]+c/WORTH[q]/1.3,5,100)}

// ---- the town's own money
const health=t=>clamp(town(t).p/LAND[t].day,.5,1);
function wage(t,c){debit(t,c)}
// your coins, spent with somebody. A trader keeps them. From anybody else they find their way to the town
function spent(id,c){if(!(c>0))return;if(id in PURSE)n.w[id]+=c;else{const e=who(id);credit(e&&e.town===2?2:townOf(id),c)}}
// after a poor week some of the work is not on offer: up to half of it, and not the same half every day
const slack=id=>{const t=townOf(id);if(town(t).p>=LAND[t].day*.4)return false;let a=n.day*7;for(const c of id)a=(a*31+c.charCodeAt(0))%9973;return a%2===0};
const fed=t=>t===2||!n.t[t]||n.t[t].b.food>0;

// ---- every morning
function morning(){n.day++;tally();for(const t of TOWNS){const L=LAND[t],o=n.t[t],was={...o.b},here=near(t);
  // now and then something goes wrong: mould in the flour, moths in the wool
  if(R()<.1){const k=KEYS[R()*5|0];o.s[k]=Math.max(8,o.s[k]-30)}
  if(o.due){depart(t);arrive(t)}if((n.day+t)%2===0)o.due=1;payall(t);
  for(const k of KEYS)o.b[k]=band(o.s[k]);
  const f=health(t);for(const id in PURSE)if(townOf(id)===t){const[d0,most]=PURSE[id],d=INNS[id]===0||INNS[id]===1?d0*(.4+.6*ale().k):d0,over=n.w[id]-most;if(over>0){n.w[id]-=over;o.p+=over}else n.w[id]+=debit(t,Math.min(Math.round(d*f),-over))}
  accrue(t);
  if(here){const l=KEYS.filter(k=>o.b[k]===0&&was[k]>0);if(l.length)h.log(`${l.map((k,i)=>i?k:k[0].toUpperCase()+k.slice(1)).join(' and ')} ${l.length>1?'are':'is'} short in ${NAME[t]} today, so prices are up.`,'b')}}
 if(h.estate().open()){payall(2);ownPay();accrue(2)}
 coins.census();if(coins.wild<200)coins.lose(coins.abroad(15));debts();crew();h.ui()}
// ---- wages. What people have earned is added up each morning, and somebody goes round and pays them: see trips.js
function accrue(t){const w=rate(t);for(const f of workers(t)){const p=f.hired?f.hired.st==='work'?Hands.PAY:0:w;n.owe[f.id]=Math.min(p*6||1e3,(n.owe[f.id]||0)+p)}for(const k in n.owe)if(!(n.owe[k]>0)||!who(k))delete n.owe[k]}
const owed=t=>workers(t).filter(f=>n.owe[f.id]>0);
function payone(f){const t=f.hired?2:f.town||0,q=debit(t,n.owe[f.id]||0,'wages');n.owe[f.id]-=q;if(q>0)coins.wage(f,q);if(!(n.owe[f.id]>.01))delete n.owe[f.id];return q}
// whoever could not be found has it left at their door
let short2=-9;function payall(t){for(const f of owed(t))payone(f);if(t===2&&owed(2).length&&n.day-short2>1){short2=n.day;h.log(`There is not enough in ${h.estate().purseAt().name} to pay everybody in your town. They will wait a while, but not for ever.`,'r')}}

// ---- goods coming in and going out. Somebody has done each of these: see trips.js
const lift=(t,k,q)=>{const s=n.t[t].s;s[k]=clamp(s[k]+q,5,100)};
const made=(t,k,sec)=>{const w=SECS[t][k];if(w)lift(t,k,LAND[t].make[k]/w*sec)};
const load=()=>{const m=LAND[0].make;lift(0,'stone',m.stone/LOADS);lift(0,'iron',h.vein?h.vein(m.iron/LOADS):m.iron/LOADS);lift(0,'food',6/LOADS)};
const eats=(t,k)=>LAND[t].use[k]*(k==='timber'?h.burn(t):1)+(k==='food'?h.folk().reduce((n,f)=>n+((f.town||0)!==t?0:f.newcomer||f.levy||f.adult?1:f.kid?.5:0),0)*.8:0);
const hunger=dt=>{for(const t of TOWNS)for(const k of KEYS){const q=n.t[t].need;q[k]=Math.min(20,(q[k]||0)+eats(t,k)*dt/DAY)}};
const need=t=>{const q=n.t[t].need,k=KEYS.reduce((a,b)=>(q[b]||0)>(q[a]||0)?b:a);return q[k]>=4?k:''};
// what a household pays for one of each thing, before the day's prices
const PAY={food:1,timber:.6,stone:.4,iron:1,cloth:1.4},SELLER={0:{food:'maren',timber:'corin',stone:'brannoc',iron:'brannoc',cloth:'ysolde'},1:{food:'greta',timber:'hamish',stone:'garrick',iron:'garrick',cloth:'greta'},3:{food:'zahra',timber:'idris',stone:'idris',iron:'idris',cloth:'karima'}};
// whoever has put a little by buys something nice while they are there. Half of it was brought in from outside, and is paid for there
function treat(t,k,days){let c=0;for(const f of people(t))c+=coins.take(f,Math.max(0,coins.has(f)-25)*Math.min(.5,.035*days));if(c>0){n.w[SELLER[t][k]]+=c/2;coins.send(c/2)}}
function bought(t,k,q){const want=q;q=Math.min(q,Math.max(0,n.t[t].s[k]-5));if(k==='food')h.fed(t,want,q);if(!(q>0))return 0;lift(t,k,-q);n.w[SELLER[t][k]]+=fund(t,q*PAY[k]*RATE[n.t[t].b[k]]);treat(t,k,q/eats(t,k));return q}
const use=(t,k)=>{const q=n.t[t].need;bought(t,k,q[k]||0);q[k]=0};
// while you sleep the same work is done, and is added up afterwards
function drift(days){for(const t of TOWNS){const able=Slow.of(people(t));for(const k of KEYS){const q=LAND[t].make[k]*(.8+R()*.4)*(k==='food'?1:able)*days;lift(t,k,t===0&&k==='iron'&&h.vein?h.vein(q):q);bought(t,k,eats(t,k)*days)}sip(t,people(t).length*days)}}
const near=t=>{const p=h.hero(),c=h.towns().TOWN[t];return Math.hypot(p.x-c.x,p.z-c.z)<75};
// every second day somebody leads a packhorse out with what is spare, and comes home with coins, and whatever has run low
function depart(t){const L=LAND[t],o=n.t[t];let got=0;for(const k of KEYS){const q=o.s[k]-SPARE;if(q>0&&L.make[k]>L.use[k]){got+=q*WORTH[k];o.s[k]=SPARE}}if(L.craft&&o.s[L.from]>=15)got+=L.craft;o.due=0;
 // the lands outside pay what they can. Out of that, and the town's purse, one load of what is shortest is bought to bring home
 o.out=coins.abroad(Math.round(got*coins.trade()));const k=L.from&&o.s[L.from]<(L.from==='iron'?15:22)?L.from:KEYS.filter(k=>k!=='iron').reduce((a,b)=>o.s[b]<o.s[a]?b:a);o.cart=null;
 if(o.s[k]<(k===L.from?SPARE-15:FETCH)){const dear=WORTH[k]*(.6+.5*coins.trade()),q=Math.floor(Math.min(LOAD,(k===L.from?70:48)-o.s[k],(o.out+o.p)/dear));if(q>0){const c=q*dear,a=Math.min(c,o.out);o.out-=a;debit(t,c-a);coins.send(c);o.cart=[k,q]}}
 // a rich town sends for salt, lamp oil and good tools as well
 const lux=Math.max(0,o.p-L.day*5)*.12;if(lux>0)coins.send(debit(t,lux))}
// FETCH: below this the packhorse is sent to the lands outside. Between it and 42 the traders of the other towns have the first chance
const SPARE=58,LOAD=40,FETCH=32;
function arrive(t,quiet){const o=n.t[t],got=Math.round(o.out),c=o.cart;o.p+=o.out;o.out=0;o.last=got;o.cart=null;if(c)lift(t,c[0],c[1]);
 if(!quiet&&(got||c)&&near(t))h.log(`The packhorse is back in ${NAME[t]} with ${[got?P(got):'',c?`a load of ${c[0]}`:''].filter(Boolean).join(' and ')}.`,'b')}
// bandits who got away: coins if the packhorse was on its way home with them, and goods if it was not
function robbed(t,c){const o=n.t[t];if(!o||!c)return'';if(o.cart||o.out>60){const l=[],q=Math.floor(Math.min(o.out,c*30));if(q>0){o.out-=q;coins.lose(q);l.push(P(q))}if(o.cart){l.push(`the load of ${o.cart[0]}`);o.cart=null}return`${l.join(' and ')} from the packhorse`}
 const k=KEYS.reduce((a,b)=>o.s[b]*WORTH[b]>o.s[a]*WORTH[a]?b:a);o.s[k]=Math.max(5,o.s[k]-c*10);return`the town’s ${k}`}

// ---- drink. Every tavern in the valley shares the same drinkers, so each new one makes a mug cheaper everywhere. With too
// many, a mug sells for what it cost to brew and nobody makes anything. Saffra is over the pass and keeps its own custom
const FULL=12,FEW=5,BREW=.8;let ale_=null,aleT=-1;
function taverns(){const S=h.towns().S,l=[{t:0,name:'the inn at Greywater'},{t:1,name:'the inn at Thornmere'}];if(h.estate().open())l.push({t:2,name:'your tavern'});for(const s of S)if(s&&s.t!==3)for(const b of s.list)if(b.kind==='tavern'&&b.st>=h.towns().last(b))l.push({t:s.t,name:'another tavern'});return l}
function ale(){const now=n.day*1e3+Math.floor(n.next/60);if(ale_&&aleT===now)return ale_;aleT=now;const l=taverns().length,d=h.folk().filter(f=>f.town!==3&&!f.kid&&!f.child).length,each=d/l,k=clamp((each-FEW)/(FULL-FEW),0,1);return ale_={price:BREW+1.2*k,profit:1.2*k,k,taverns:l,drinkers:d}}
const mug=t=>t===3?2:ale().price,innOf=t=>Object.keys(INNS).find(i=>INNS[i]===t);
// what a mug brings in. What went into it comes from outside the valley, and is paid for there
function poured(t,c,k=1){const b=Math.min(c,BREW*k);coins.send(b);if(t===2)credit(2,c-b,'drink');else n.w[innOf(t)]+=c-b;return c}
// somebody drinks a mug in town t, and pays for it. Without the coins there is no mug. Without a name it is anybody there
function drank(t,f){const p=mug(t);if(typeof f==='string')f=who(f);if(f){if(pocket(f)<p+1)return false;take(f,p);poured(t,p);return true}return sip(t,1)>0}
// n mugs drunk by the people of a town between them, as many as they can pay for and still eat
function sip(t,q){let have=0;for(const f of people(t))have+=Math.max(0,coins.has(f)-2);const p=mug(t),c=Math.min(q,have*.5/p);if(!(c>0))return 0;poured(t,gather(t,c*p),c);return c}

// ---- markets. Anybody may shop at any of them, but only if they need to: their town has to be less than well fed, and they
// have not been yet today. What they buy they carry home, so it is on their own town's shelf afterwards
const wants=f=>{if(!f||f.child||f.shopped===n.day)return 0;const o=n.t[f.town||0];if(!o)return 0;const b=o.b.food;let a=n.day*13;for(const c of f.id)a=(a*31+c.charCodeAt(0))%9973;return b===0?3:b===2?0:a%3===0?2:0};
const markets=()=>h.estate().markets().map(m=>({...m,buy(f,q,by){const c=m.sell(q,p=>by?debit(f.town||0,p):fund(f.town||0,p));if(f){f.shopped=n.day;if(c&&n.t[f.town||0]){const o=n.t[f.town||0];lift(f.town||0,'food',c);o.need.food=Math.max(0,(o.need.food||0)-c)}}return c}}));

// ---- what traders on the road buy and sell: see merchants.js. A town keeps back what its own people need
const CRAFT={smithy:'iron',pottery:'stone',carpentry:'timber',weaver:'cloth',leather:'cloth',candles:'timber'},FOODS={veg:'vegetables',bread:'bread'};
const mouths=()=>people(2).length,spare2=()=>Math.max(6,mouths()*.8);
function cargo(t){if(t!==2){const o=n.t[t];return KEYS.map(k=>({k,q:Math.floor(o.s[k]-(k==='food'?Math.max(48,eats(t,k)*1.8):48)),worth:Math.round(WORTH[k]*RATE[o.b[k]]*90)/100})).filter(e=>e.q>0)}
 const e=h.estate(),S=e.E.stock,o=[];if(!e.open())return o;const left=S.veg+S.bread-spare2();for(const k of['veg','bread']){const q=Math.floor(Math.min(S[k],left*S[k]/(S.veg+S.bread||1)));if(q>0)o.push({k:'food',q,worth:2,n:FOODS[k],ref:k})}
 for(const k of Workshops.LIST){if(!e.built(k).length)continue;const q=Math.floor(e.craft.of(k).goods-1);if(q>0)o.push({k:CRAFT[k]||'cloth',q,worth:Workshops.SHOP[k].price,n:Workshops.SHOP[k].good[1],ref:'shop:'+k})}if(h.mines)o.push(...h.mines().wares());return o}
function goods2(e,q){const E=h.estate(),k=e&&e.ref||'veg';if(k.startsWith('mine:'))return h.mines().move(k.slice(5),q);if(k.startsWith('shop:')){const w=E.craft.of(k.slice(5)),c=q<0?Math.max(-w.goods,q):q;w.goods+=c;E.craft.show();return Math.abs(c)}const S=E.E.stock,c=q<0?Math.max(-S[k],q):Math.min(q,Math.max(0,E.CAP[k]-S[k]));S[k]+=c;return Math.abs(c)}
// taken off the shelf, and what it costs. Whoever takes it pays with credit(t,cost)
function loadup(t,k,q,e){const l=cargo(t).find(c=>c.k===k&&(!e||c.ref===e.ref));if(!l)return{q:0,cost:0};q=Math.min(Math.floor(q),l.q);if(q<1)return{q:0,cost:0};if(t===2)q=goods2(l,-q);else lift(t,k,-q);return{q,cost:Math.round(q*l.worth*100)/100}}
function stow(t,k,q,e){if(!(q>0))return 0;if(t===2)return goods2(e||{ref:'veg'},q);lift(t,k,q);return q}
// what a town is short of, worst first
function lack(t){if(t===2){if(!h.estate().open())return[];const S=h.estate().E.stock,q=Math.ceil(mouths()*1.2-S.veg-S.bread),o=[];if(q>0&&h.estate().markets().length+h.estate().built('market').length)o.push({k:'food',q});for(const k in n.lack2)if(n.lack2[k]>=1)o.push({k,q:Math.floor(n.lack2[k])});return o}const o=n.t[t];return KEYS.filter(k=>o.s[k]<42).sort((a,b)=>o.s[a]-o.s[b]).map(k=>({k,q:Math.ceil(60-o.s[k])}))}
const dear=(t,k)=>WORTH[k]*1.25*(t===2?1:RATE[band(n.t[t].s[k])]);
// what a town can spend at a trader's tent and still pay its people. Only for food that has run short does it go lower. In the player's
// town the purse only ever buys food: anything else is up to whoever has the coins for it
const free=(t,k)=>t===2?(k==='food'?h.estate().E.purse:0):Math.max(0,n.t[t].p-LAND[t].day*(k!=='food'?2:n.t[t].b.food===0?.3:1));
// a villager at a trader's tent, or any household that can afford it. The goods go home to their town. Back comes what was paid
function buy(f,t,k,q){const l=lack(t).find(e=>e.k===k);if(!l)return 0;const p=dear(t,k);q=Math.min(Math.floor(q),l.q);if(q<1)return 0;let c=q*p,got=gather(t,Math.min(c,people(t).reduce((a,f)=>a+Math.max(0,coins.has(f)-6),0)));if(got<c)got+=debit(t,Math.min(c-got,free(t,k)),'stuff');const can=Math.floor(got/p+1e-6);if(can<1){if(got)for(const f of people(t).slice(0,1))coins.give(f,got);return 0}const back=got-can*p;if(back>0){const f=people(t)[0];f?coins.give(f,back):credit(t,back)}
 if(t!==2)lift(t,k,can);else if(k==='food'){const a=goods2({ref:'veg'},Math.ceil(can/2));goods2({ref:'bread'},can-a)}else n.lack2[k]=Math.max(0,n.lack2[k]-can);return can*p}
// what a town puts aside for its soldiers today. A rich town puts aside much more, and a rich neighbour is a strong one
const arms=(t,scare,chest)=>{const p=town(t).p,d=LAND[t].day;return p<d||chest>320?0:Math.floor(Math.min(!scare&&h.saving&&h.saving(t)?30:400,(p-d)*(scare?.2:.1)+Math.max(0,p-3*d)*.2))};

// ---- figures for the rest of the game. All of these only read
const makers=()=>{const e=h.estate();return[...e.built('farm'),...e.built('bakery'),...Workshops.LIST.flatMap(k=>e.built(k))]};
// a day is counted from six in the morning. What each farm and bakery made stands on the building itself, and is saved here
const tally=()=>{for(const b of makers()){b.last=b.made||0;b.made=0}};
const sum=k=>{const e=h.estate(),q=l=>l.reduce((a,b)=>a+(b[k]||0),0);return{veg:q(e.built('farm')),bread:q(e.built('bakery'))}};
const box=()=>held();
// workers and wage: the building crew are the only people the player pays, and only while something is going up
function ledger(){const e=h.estate(),E=e.E;if(!e.open())return null;const on=building(),l=workers(2).length;return{till:Math.floor(E.purse),box:held(),food:sum('last'),today:sum('made'),stock:{veg:Math.floor(E.stock.veg),bread:Math.floor(E.stock.bread)},workers:l,wage:rate(2),building:on,crew:CREW,unpaid:!!n.unpaid}}
// how many days the food in a town would last the people there now
function food(t){if(t===2){const E=h.estate().E,m=h.folk().filter(f=>f.town===2).length;return m?(E.stock.veg+E.stock.bread+h.estate().craft.cuts())/m:0}const o=n.t[t];return o?Math.max(0,o.s.food-5)/eats(t,'food'):0}
// how many more people the town could find paid work for. Less than nothing: it cannot pay those it has
function work(t){if(t===2){const e=h.estate();if(!e.open())return 0;const idle=e.E.who.filter(w=>!w[1]&&/^new/.test(w[0])&&!h.hands().busy(w[0])).length;return Math.max(-1,e.openings().length+h.hands().wanted()+Math.min(8,Math.floor(e.E.purse/60))-idle)}const o=n.t[t];return o?Math.round(clamp((o.p/LAND[t].day-.5)*4,-2,4)):0}

// ---- your own building crew. The till pays first, and then you
const building=()=>{const E=h.estate().E;return!!(E.own&&E.hired&&E.hands&&h.towns().S[2].now)};
const where=()=>h.estate().purseAt().where==='hall'?'the town’s purse':'the till';
function crew(){if(!building()){n.unpaid=0;return}const E=h.estate().E,a=Math.min(CREW,Math.floor(E.purse)),b=CREW-a;if(h.count('coins')<b){if(!n.unpaid)h.log(`There was no money to pay your builders. They have put down their tools until there is ${P(CREW)} in ${where()} or in your pocket.`,'r');n.unpaid=1;return}
 h.estate().pay(a,'crew');if(b)h.take('coins',b);share(HANDS.map(who).filter(Boolean),CREW);if(b)h.log(`You pay your builders ${P(b)} for the day${a?`, and the rest comes out of ${where()}`:''}.`,'b');else if(n.unpaid)h.log('Your builders have been paid. They are back at work.','g');n.unpaid=0}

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
 if(n.loan){if(n.loan.t===t)o.push([`Pay back the town (${P(n.loan.left)} owing)`,()=>{const q=Math.min(n.loan.left,h.count('coins'));if(!q)return h.say('With what, exactly?',[other,END]);h.take('coins',q);n.t[t].p+=q;n.loan.left-=q;if(n.loan.left)h.say(`${P(q)} off it. ${P(n.loan.left)} to go.`,[other,END]);else{const late=n.loan.age>TERM;n.loan=null;if(!late)h.work().deed(t,2);h.say(late?'Paid at last. The town will remember that it was paid, and that it was late.':'Paid, and on time. The town will not forget it.',[other,END])}h.save()}])}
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
function fall(){const c=Math.min(50,Math.floor(h.count('coins')*.1));if(c){h.take('coins',c);coins.lose(c)}return c}
// what is found on bandits, and in their chests, is what somebody lost
const loot=c=>{let q=Math.floor(coins.loot(c));if(q<c*.4)q+=Math.floor(coins.abroad(Math.ceil(c*.4)-q));return q}

// ---- on the Town tab
const css=document.createElement('style');css.textContent='.whose{margin:4px 0 8px;padding:0;list-style:none}.whose li{display:grid;grid-template-columns:minmax(0,1.3fr) minmax(0,1fr) 58px;gap:8px;align-items:center;min-height:24px;font-size:15px;color:#b9c0ba}.whose b{height:7px;background:var(--deep);border:1px solid #333c3e}.whose b i{position:static;display:block;height:100%;background:#d9bb62}.whose em{font-style:normal;text-align:right;color:#f0c766}.shelves{display:grid;grid-template-columns:repeat(5,1fr);gap:6px;margin:4px 0 8px;padding:0;list-style:none}.shelves li{font-size:14px;line-height:1.2;color:#b9c0ba}.shelves b{display:block;height:6px;margin:0 0 3px;background:var(--deep);border:1px solid #333c3e}.shelves b i{position:static;display:block;height:100%;background:var(--c)}.shelves span{display:block;color:var(--c)}';document.head.append(css);
function shelves(t){const o=n.t[t];if(!o)return'';const f=o.p/LAND[t].day;return`<ul class="shelves" aria-label="Goods in ${NAME[t]}">${KEYS.map(k=>`<li style="--c:${['#e8836e','#d9a04a','#8fbf7a'][o.b[k]]}"><b><i style="width:${Math.round(o.s[k])}%"></i></b>${k[0].toUpperCase()+k.slice(1)}<span>${SAY[o.b[k]]}</span></li>`).join('')}</ul><p>${P(Math.floor(o.p))} in the purse. A day’s work pays ${rate(t)}. ${f<.4?'The town is hard up. There is less work, wages are low, and traders have less to spend.':f<1?'The town is getting by.':'The town is doing well.'}</p>`}
function page(){const l=[];for(const id in n.box)l.push(`${P(n.box[id])} in the strongbox with ${name(id)}, in ${NAME[INNS[id]]}`);for(const[id,q]of n.tally)l.push(`A tally for ${P(q)}, cut by ${name(id)}`);for(const id in n.tab)l.push(`${name(id)} owes you ${P(n.tab[id])}`);
 if(n.loan)l.push(`<span class="${n.loan.age>TERM?'no':''}">You owe ${NAME[n.loan.t]} ${P(n.loan.left)}, ${n.loan.age>TERM?'and it is late':`due in ${TERM-n.loan.age} day${TERM-n.loan.age===1?'':'s'}`}</span>`);if(h.estate().open()&&ale().k<1)l.push(ale().k>0?`${ale().taverns} taverns share the valley’s drinkers, so drink is cheap and yours makes less`:'<span class="no">There are too many taverns for the people here. None of them makes money on drink</span>');if(n.unpaid)l.push('<span class="no">Your builders are waiting to be paid</span>');
 return(l.length?`<div class="town"><h3>Your money</h3>${l.map(q=>`<p>${q}.</p>`).join('')}</div>`:'')+world()}
// where every coin in the world is
function where_(){const f=Math.round,v=k=>Object.values(k).reduce((a,b)=>a+b,0),e=E2(),own=h.estate().open(),mine=bag()+(h.stash?h.stash():0)+held(),q=[['You',mine]];if(own)q.push([h.estate().E.name.replace(/[<>&"]/g,''),(e.purse||0)+(e.bar||0)]);for(const t of TOWNS)q.push([NAME[t],n.t[t].p+n.t[t].out]);q.push(['Villagers and traders',v(coins.pk)+v(n.w)],['The lands outside',coins.out],['Bandits, or lost on the road',coins.wild]);const r=coins.total-q.reduce((a,b)=>a+b[1],0);if(r>=1)q.push(['Soldiers’ chests and on the road',r]);return q}
function world(){if(!coins.ready)return'';const q=where_(),m=Math.max(...q.map(a=>a[1]),1);return`<div class="town"><h3>The coins of the world</h3><p>There are ${coins.total.toLocaleString('en-AU',{maximumFractionDigits:0})}, and there will never be more. This is who has them.</p><ul class="whose">${q.map(([a,b])=>`<li><span>${a}</span><b><i style="width:${Math.max(0,b/m*100).toFixed(1)}%"></i></b><em>${Math.round(b).toLocaleString('en-AU')}</em></li>`).join('')}</ul></div>`}
// for the people you talk to
const seen=t=>{const o=n.t[t];if(!o)return'';const a=KEYS.filter(k=>o.b[k]===0),b=KEYS.filter(k=>o.b[k]===2);return a.length||b.length?` In the town just now ${[a.length&&a.join(' and ')+(a.length>1?' are':' is')+' short and dear',b.length&&b.join(' and ')+(b.length>1?' are':' is')+' plentiful and cheap'].filter(Boolean).join(', and ')}. This is ordinary, and nobody is worried.`:''};

let tick=0;
const trips=Trips(W,{folk:h.life().folk,npcs:h.npcs,hero:h.hero,hour:h.hour,find:h.find,walk:(...a)=>h.life().walk(...a),pose:h.pose,beast:h.beast,towns:h.towns,estate:h.estate,cart:h.cart,raided:h.raided,taken:h.taken,log:h.log,homeOf:h.homeOf,busy:h.busy,
 made,load,use,need,depart,arrive,drank,owed,payone,payall,purse:()=>h.estate().purseAt(),open:()=>h.estate().open()&&(typeof Realm==='undefined'||Realm.yours(2)),paid:(t,c)=>wage(t,c),today:()=>n.day,market:t=>n.t[t].b.food<2?markets()[0]:null,few:t=>n.t[t].b.food?3:6,due:t=>n.t[t].due,sent:t=>{n.t[t].due=0}});
const clock=t=>{n.next-=t;let i=0;while(n.next<=0&&i++<60){n.next+=DAY;morning()}};
function pass(t){if(!(t>0))return;for(const t of TOWNS)if(n.t[t].out)arrive(t,1);trips.settle();coins.settle();for(let s=t;s>0;s-=DAY){const d=Math.min(s,DAY);wanting(d);drift(d/DAY);clock(d)}const q=h.hour();for(const t of TOWNS)if(n.t[t].due&&q>13){depart(t);arrive(t,1)}coins.settle()}
// the people of the player's town come to want iron, cloth and timber too
function wanting(dt){if(h.estate().open())for(const[k,v]of[['iron',.015],['cloth',.025],['timber',.02]])n.lack2[k]=Math.min(8,(n.lack2[k]||0)+mouths()*v*dt/DAY)}
let beat=0;function update(dt){clock(dt);hunger(dt);trips.update(dt);if((beat+=dt)>.5){wanting(beat);beat=0;coins.settle()}if(n.unpaid&&(tick+=dt)>5){tick=0;crew()}}
const num=(v,a,b,d)=>Number.isFinite(+v)&&v!==null?clamp(+v,a,b):d;
return{coins,settle:()=>coins.settle(),pot:coins.pot,lose:coins.lose,loot,pocket,take,give,earned:coins.earned,credit,debit,hungry,unwaged,cargo,loadup,stow,lack,buy,lift,arms,outfit,gone,fund,sip,rate,workers,people,owed,payone,payall,where:where_,ledger,box,food,work,trips,wants,markets,visit:trips.visit,made,drift,depart,arrive,need,use,SECS,ale,taverns,drank,update,pass,morning,price,factor,wage,spent,slack,fed,robbed,fall,offers,shelves,page,seen,stock,held,unpaid:t=>t===2&&!!n.unpaid,PURSE,LAND,KEYS,get n(){return n},
 save:()=>({day:n.day,next:Math.round(n.next),t:Object.fromEntries(TOWNS.map(t=>[t,{s:KEYS.map(k=>+n.t[t].s[k].toFixed(1)),b:KEYS.map(k=>n.t[t].b[k]),p:+n.t[t].p.toFixed(2),due:n.t[t].due,out:+n.t[t].out.toFixed(2),...(n.t[t].cart?{cart:n.t[t].cart}:{})}])),coins:coins.save(),owe:n.owe,lack2:n.lack2,pay:n.pay,w:Object.fromEntries(Object.entries(n.w).map(([k,v])=>[k,+v.toFixed(2)])),tab:n.tab,box:n.box,tally:n.tally,loan:n.loan,unpaid:n.unpaid,crop:makers().map(b=>[b.made||0,b.last||0])}),
 load(d){trips.settle();n=fresh();n.next=untilMorning();poor.broke=-9;short2=-9;coins.load(d&&d.coins);if(!d||typeof d!=='object')return;if(d.pay&&typeof d.pay==='object')n.pay={w:num(d.pay.w,2,5,2)|0,d:num(d.pay.d,-4,4,0)|0};for(const k in d.owe||{})if(+d.owe[k]>0)n.owe[k]=Math.min(60,+d.owe[k]);for(const k in d.lack2||{})if(KEYS.includes(k))n.lack2[k]=num(d.lack2[k],0,8,0);n.day=num(d.day,0,1e6,0)|0;if(d.next>0)n.next=Math.min(+d.next,DAY);
  for(const t of TOWNS){const q=d.t&&d.t[t],o=n.t[t];if(!q)continue;KEYS.forEach((k,i)=>{o.s[k]=num(q.s&&q.s[i],5,100,o.s[k]);o.b[k]=num(q.b&&q.b[i],0,2,1)|0});o.p=num(q.p,0,LIMIT,o.p);o.due=q.due?1:0;o.out=num(q.out,0,1e6,0);if(Array.isArray(q.cart)&&KEYS.includes(q.cart[0]))o.cart=[q.cart[0],num(q.cart[1],0,LOAD,0)];if(o.out||o.cart)arrive(t,1)}
  for(const id in PURSE)n.w[id]=num(d.w&&d.w[id],0,1e6,n.w[id]);for(const id in d.tab||{})if(id in PURSE&&d.tab[id]>0)n.tab[id]=Math.round(+d.tab[id]);for(const id in d.box||{})if(id in INNS&&d.box[id]>0)n.box[id]=Math.round(+d.box[id]);
  if(Array.isArray(d.tally))n.tally=d.tally.filter(q=>Array.isArray(q)&&q[0]in INNS&&q[1]>0).map(q=>[q[0],Math.round(+q[1])]);if(d.loan&&n.t[d.loan.t]&&d.loan.left>0)n.loan={t:+d.loan.t,left:Math.round(+d.loan.left),age:d.loan.age|0};n.unpaid=d.unpaid?1:0;if(Array.isArray(d.crop))makers().forEach((b,i)=>{const q=d.crop[i];if(Array.isArray(q)){b.made=num(q[0],0,999,0);b.last=num(q[1],0,999,0)}})}}};
