// Dealings between rulers: peace, trade, tribute and gifts, settled face to face or by letters that a courier really carries.
// Every ruler has a courier who rides the roads with a sealed letter, waits for the answer, and brings it home. Nothing is agreed until the
// answer has arrived, and bandits can stop it on the way. Rulers write to each other just as they write to you.
// What has been agreed is kept by pacts.js. Riders, guards and rulers on a journey are in retinue.js.
const COURIERS={
 0:{id:'post0',name:'Garth Miller, courier',town:0,s:1,look:{top:0x5a4a38,sleeve:0x9a8c74,guard:0x54402e,leg:0x3a3230,hat:0x33302a,cloak:0x2f4a86,hair:0x5a3a24,stubble:1,skin:0xc49a7c},idle:['Rain, bandits, geese. The geese are the worst.','Somebody has to know the way.']},
 1:{id:'post1',name:'Runa Holm, courier',town:1,s:.99,look:{top:0x3f4f56,sleeve:0x9aa09a,guard:0x4a3c30,leg:0x33302c,cloak:0x1f6a70,hair:0xc8a468,long:1,style:'braid',skin:0xd0a68c},idle:['I have worn out two saddles and no patience at all.','South wind. Good for riding, bad for hats.']},
 2:{id:'post2',name:'Jonet Hale, courier',town:2,s:1,look:{top:0x6a4a34,sleeve:0xb0a488,guard:0x4a3628,leg:0x2f2e34,cloak:0xb8862c,hair:0x2a1c16,long:1,style:'tail',skin:0x9a6c50},idle:['Say where, and I am gone.','I never read them. People always ask.']},
 3:{id:'post3',name:'Daryush, courier',town:3,s:1.01,look:{coat:0x7a3a30,coat2:0xc09a50,baggy:0x4a3a30,sash:0x2f5a5a,turban:0xd0c4a8,hair:0x1c1614,beard:0x1c1614,beardL:.04,skin:0xa07048},idle:['The camel knows the road. I am only here for the conversation.','Dust in the letters, dust in the bread.']}};
{const any=(...l)=>()=>l[Math.random()*l.length|0];for(const o in COURIERS){const c=COURIERS[o];BIO[c.id]='Thirties, a courier who rides letters between the rulers of the towns. Good-humoured, hardy, never reads what is in the bag, knows every road.';HELLO[c.id]=any(...c.idle)}
 Object.assign(CASTING,{post0:['bm_george',1.02],post1:['bf_emma',1.02],post2:['bf_alice',1],post3:['bm_daniel',1.03]});Object.assign(VOICES,{post0:['rounded',.95,.8,2],post1:['airy',1,.8,3],post2:['glassy',1.02,.8,1],post3:['buttery',.95,.8,4]})}

const Envoys=(W,h)=>{ // h: see game.js. Whatever is made after this file is reached through a function
const RULERS={0:'aldwin',1:'torvald',3:'kaveh'},DAY=W.DAY,R=Math.random,YOU=2,END=['Goodbye.',0],{clamp}=W,any=(...l)=>l[R()*l.length|0],coins=c=>`${c.toLocaleString('en-AU')} coin${c===1?'':'s'}`;
const Q=Riders(W,{hero:h.hero,find:h.find,clear:h.clear,route:h.route,pose:h.pose,beast:h.beast}),{dist,ang,open}=Q;
// ---- the numbers. FEE: what Ambrose asks for a letter. SUMS: a small and a large payment. ROB: how likely a courier is to be stopped, with and without a camp about. HELD: seconds a robbery lasts. WAIT: how long a courier waits for your answer
const FEE=10,SUMS=[30,80],GIFTS=[50,150],ROB=[.05,.16],HELD=80,WAIT=DAY*.4,PACE=8.6,BRIBE=40;
const LORD={0:'Lord Aldwin',1:'King Torvald',3:'Shah Kaveh'},NATURE={0:{peace:8,trade:4,bold:0},1:{peace:-4,trade:0,bold:10},3:{peace:0,trade:12,bold:2}};
const town=t=>t===YOU?h.estate().open()&&h.estate().E.name||'your town':Realm.NAMES[t],lord=o=>o===YOU?'you':LORD[o],first=f=>f.name.split(/[ ,]/)[0];
// the town a ruler is to be found in: their own, or the first of those they hold
const seat=o=>o===YOU?(Realm.yours(2)&&h.estate().open()?2:Realm.held(2).find(t=>t!==2)??2):Realm.owner(o)===o?o:Realm.held(o)[0]??o;
const lands=o=>{const l=Realm.held(o).filter(t=>t!==2||o!==YOU||h.estate().open()).map(town);return l.length>1?l.slice(0,-1).join(', ')+' and '+l.at(-1):l[0]||town(o)};
const power=o=>Realm.held(o).reduce((s,t)=>{const d=Realm.defenceOf(t);return s+Math.max(1,h.war().soldiers(t).filter(f=>!f.gone).length)*(1+.15*(d&&d.level||0))},0)||1;
let later=[],think=DAY*.35,wrote=0,day=DAY,ready=false,clock=0,note=0;// later: letters to be sent in a while, [seconds, letter]

// ---- coins. They come out of a town's purse when a courier leaves, and go into another when one arrives. On the way they are in the bag
const purse=t=>t===2?Math.floor(h.estate().E.purse):Math.floor(((h.econ().n.t||{})[t]||{}).p||0),wealth=o=>Realm.held(o).reduce((s,t)=>s+purse(t),0);
function out(o,n){let got=0;const e=h.econ(),E=h.estate();for(const t of[...Realm.held(o)].sort((a,b)=>(b===seat(o))-(a===seat(o)))){const q=Math.min(n-got,purse(t));if(q<=0)continue;got+=t===2?E.pay?E.pay(q,'tribute'):(E.E.purse-=q,q):e.debit?e.debit(t,q):(e.n.t[t].p-=q,q)}return Math.round(got)}
function into(o,n){if(!(n>0))return;const t=seat(o),e=h.econ(),E=h.estate();if(t===2)E.earn?E.earn(n,'tribute'):E.E.purse+=n;else if(e.credit)e.credit(t,n);else e.n.t[t].p+=n}
const lose=n=>{const e=h.econ();if(n>0&&e.lose)e.lose(n)};

// ---- a letter: {from, to, kind, sum, coins, fine (written by Ambrose), back (the answer: {yes, why, counter})}
const REPLY={peace:1,trade:1,demand:1,offer:1,visit:1,invite:1};// these ask for an answer
const plan=n=>`${coins(n)} every second day, ${['','once','twice','three times','four times'][Pacts.TIMES]}`;
const BODY={
 peace:()=>`Let there be peace between us for ${Pacts.PEACE} days. My soldiers stay on my side of the road, and yours on yours.`,
 trade:()=>'My traders would like to come to your market, and yours are welcome at mine. Let us agree on it, so that they need not worry on the way.',
 demand:l=>`My soldiers have little to do, and you have few to stop them. Send me ${plan(l.sum)}, and they will stay at home.`,
 offer:l=>`I would sooner pay than fight. ${plan(l.sum)}, and in return you leave us in peace.`,
 gift:l=>`Here are ${coins(l.sum)}, with my regards. There is nothing you have to do for them.`,
 visit:()=>'Some things are better said than written. Say yes, and I will ride over and see you, with two guards and no more.',
 invite:()=>'Some things are better said than written. Come and see me, with two guards and no more. There will be a fire and something to eat.',
 end:()=>'I do not want to keep the peace between us any longer. I tell you so openly, before anything happens, and break no promise by it.',
 endtrade:()=>'I am ending our agreement about trade. Your traders have had their last good day at my market.',
 betray:()=>'You and I had an agreement. I have thought better of it. Count your soldiers.',
 news:l=>`${lord(l.about)==='you'?`The ruler of ${lands(YOU)}`:lord(l.about)} had an agreement with me and broke it. Remember that the next time they make you a promise.`,
 warn:l=>`The ${coins(l.sum)} you owe me have not come. I will wait two days more. After that I take it that your word is worth nothing.`,
 pay:l=>`${coins(l.coins)}, as agreed.`};
const OPEN={0:['I hope this finds you well, and your fences standing.','I will be brief, since we are both busy.'],1:['I will keep it short. The courier is cold.','You know I would sooner say this out loud.'],2:['I hope this finds you in good health.','I write to you as one ruler to another.'],3:['Peace on your house, and shade over it.','May your wells be full.']};
const text=l=>`${l.open||(l.open=any(...OPEN[l.from]))} ${BODY[l.kind](l)}${l.from===YOU?'':` ${LORD[l.from]}, ${town(seat(l.from))}`}`;
const ABOUT={peace:'an offer of peace',trade:'an offer to trade',demand:'a demand for tribute',offer:'an offer of tribute',gift:'a gift',visit:'a wish to visit',invite:'an invitation',end:'the end of a peace',endtrade:'the end of a trade agreement',betray:'a broken promise',news:'news',warn:'a warning',pay:'a payment'};

// ---- how a ruler makes up their mind. More than nothing means yes
function judge(l,face){const o=l.to,f=l.from,N=NATURE[o],v=Pacts.view(o,f),w=Pacts.word(o,f)-60,p=power(f)/power(o),kind=face?10:l.fine?5:0;let s=0,why='view';
 const least=(...q)=>q.sort((a,b)=>a[0]-b[0])[0][1];
 if(l.sure)return{yes:true};
 if(l.kind==='peace'){const need=(p-.85)*30;s=10+v*.5+w*.7+need+N.peace-N.bold*.5+kind;why=least([v*.5,'view'],[w*.7,'word'],[need,'weak'])}
 else if(l.kind==='trade'){s=12+v*.5+w*.4+N.trade+(Pacts.peace(o,f)?10:0)-(Pacts.sore(o,f)?40:0)+kind;why=least([v*.5,'view'],[w*.4,'word'])}
 else if(l.kind==='demand'){const need=(p-1.5)*45,cost=-40*clamp(l.sum/Math.max(20,wealth(o)),0,2);s=need+cost-v*.1+w*.2-N.bold+kind;why=least([need,'weak'],[cost,'purse'],[w*.2,'word'])}
 else if(l.kind==='offer'){s=34+l.sum/4+v*.35+w*.4-Math.max(0,1/p-2)*8+kind;why=least([v*.35,'view'],[w*.4,'word'])}
 else if(l.kind==='visit'||l.kind==='invite'){s=14+v*.6+w*.4+kind-(Pacts.sore(o,f)?30:0);why=least([v*.6,'view'],[w*.4,'word']);if(l.kind==='invite'&&!h.retinue().can(o)){s=-99;why='busy'}}
 s+=R()*10-5;const r={yes:s>0,why};if(!r.yes&&l.kind==='peace'&&s>-28&&!Pacts.due(f,o))r.counter=p<.6?SUMS[1]:SUMS[0];return r}
const NO={view:['I do not care for you enough to put my name to it.','We are not friends. Let us not write as if we were.'],word:['I have heard what your promises are worth.','You have broken your word before. Keep it for a while, and ask me again.'],weak:['I have counted your soldiers. I see no reason to.','You are not in a position to ask me that.'],purse:['You ask for more than there is in the chest.','I could not pay that if I wanted to.'],busy:['I cannot leave the town just now.','Not now. I cannot spare the guards for the road.']};
const YES={peace:['Agreed. Eight days, and I will keep every one of them.','Good. I would sooner count sheep than swords.'],trade:['Agreed. My people have been asking for it.','Done. Let them come and go.'],demand:['Very well. You will have your coins. I will not forget it.','I will pay. Do not mistake that for liking you.'],offer:['Sensible. Send the coins, and nobody of mine will trouble you.','Agreed. As long as they come, there is peace.'],visit:['Come, then. There will be a chair for you.'],invite:['I will come. Look out for three riders.']};
const answer=(l,r)=>r.yes?any(...YES[l.kind]):any(...NO[r.why]||NO.view)+(r.counter?` Send me ${plan(r.counter)}, and we can talk about peace.`:'');

// ---- an answer has arrived, or was given face to face: now it holds
function settle(l,r,face){const{from:a,to:b,kind:k,sum}=l;
 if(!r.yes){if(k==='demand')Pacts.feel(b,a,-12),Pacts.feel(a,b,-15);else if(k==='offer'||k==='peace')Pacts.feel(a,b,-6);else Pacts.feel(a,b,-3);return}
 // the world has moved on while the courier was riding
 if(!Pacts.alive(a)||!Pacts.alive(b))return;
 if(k==='peace'||k==='trade'){Pacts.make(k,a,b);Pacts.feel(a,b,6);Pacts.feel(b,a,6)}
 else if(k==='demand'){Pacts.make('tribute',b,a,sum);Pacts.feel(b,a,-15);Pacts.feel(a,b,5)}
 else if(k==='offer'){Pacts.make('tribute',a,b,sum);Pacts.feel(b,a,8)}
 else if(k==='visit'&&a!==YOU)journey(a,b,l.why);
 else if(k==='invite')journey(b,a)}
// a letter that wants no answer has been read
function done(l){const{from:a,to:b,kind:k}=l;if(l.coins)into(b,l.coins);l.coins=0;
 if(k==='gift')Pacts.feel(b,a,Math.min(30,8+l.sum/8));else if(k==='pay')Pacts.feel(b,a,2);else if(k==='end')Pacts.end('peace',a,b);else if(k==='endtrade')Pacts.end('trade',a,b);
 else if(k==='betray'){if(Pacts.bound(a,b))Pacts.broke(a,b)}else if(k==='news')Pacts.hear(b,l.about)}
function journey(o,host,why,k=0){const t=seat(host);if(!Pacts.alive(o)||!Pacts.alive(host))return;const q=h.hour();if(q>7&&q<14&&h.retinue().set(o,host,t,why))return;if(k<12)later.push([DAY*.12,{go:[o,host,why,k+1]}])}

// ---- couriers. C: {o, f (the person), st, x, z, face, v, bag: the letter being carried, queue}
const C=[0,1,2,3].map(o=>({o,f:null,st:'home',x:0,z:0,face:0,v:0,bag:null,queue:[],t:0}));
const post=o=>{const t=seat(o),s=h.seats()&&h.seats().at(t),c=h.towns().TOWN[t],a=s&&s.up&&s.spot||c,ry=s&&s.up?s.ry:0;return open(a.x+Math.cos(ry)*6.5+Math.sin(ry)*2,a.z-Math.sin(ry)*6.5+Math.cos(ry)*2)};
const door=o=>{const q=h.retinue().door(seat(o));return open(q.x+Math.cos(q.face)*2.4,q.z-Math.sin(q.face)*2.4,5)};
function staff(){for(const c of C){const on=Pacts.alive(c.o);if(c.f&&c.f.gone)c.f=null;
 if(!on){if(c.f&&(c.st==='home'||!near(c,90))){if(c.bag&&c.bag.coins)lose(c.bag.coins);c.bag=null;c.queue=[];c.st='home';h.life().leave(c.f);c.f=null;Q.release(c)}continue}
 if(!c.f){const p=post(c.o),o=COURIERS[c.o],look=typeof Colours!=='undefined'&&Colours.dress?Colours.dress(o.look,c.o):o.look;const f=c.f=h.life().join({...o,look,town:seat(c.o),courier:1,passing:1,clerk:1,ride:(...a)=>ride(c,...a),jobs:[[p.x,p.z,0,'stand']]});if(c.st==='home'){c.x=p.x;c.z=p.z;c.at=''}f.x=c.x;f.z=c.z}
 c.f.town=seat(c.o)}}
const near=(c,d)=>dist(c,h.hero())<d;
function send(l,wait){if(l.from===l.to||!Pacts.alive(l.from)||!Pacts.alive(l.to))return false;if(wait){later.push([wait,l]);return true}C[l.from].queue.push(l);if(l.from!==YOU&&l.to===YOU)wrote=0;return true}
const camps=c=>h.camps().filter(q=>(q.x>176)===(c.x>176));
function setOff(c){const l=c.queue[0];if(!l)return;if(l.kind==='pay'){const n=l.from===YOU?l.sum:Math.min(l.sum,Math.floor(wealth(l.from)/3));
  // not enough to pay with: one warning, and after that the agreement is broken
  if((l.from===YOU?wealth(YOU):n)<l.sum*(l.from===YOU?1:.6)){c.queue.shift();return short(l)}l.coins=out(l.from,n);const q=Pacts.due(l.from,l.to);if(q){q.late=0;if(q.ends)Pacts.n.dues.splice(Pacts.n.dues.indexOf(q),1)}}
 else if(l.kind==='gift'){const n=l.paid?l.sum:out(l.from,Math.min(l.sum,Math.floor(wealth(l.from)/3)));if(n<10){c.queue.shift();return}l.coins=l.sum=n}
 c.queue.shift();c.bag=l;c.st='go';c.way=null;c.t=0;c.off=0;const to=door(l.to),far=dist(c,to);c.trap=far>150&&R()<ROB[camps(c).length?1:0]+(l.coins?.05:0)?.35+R()*.3:0;c.far=far;
 if(l.from===YOU)h.log(`${first(c.f)} rides for ${town(seat(l.to))} with ${l.kind==='pay'?coins(l.coins)+' in tribute':'your letter'}.`,'b')}
// a payment could not be made
function short(l){const q=Pacts.due(l.from,l.to);if(!q)return;if(q.late){Pacts.broke(l.from,l.to);if(l.from===YOU)h.log(`${LORD[l.to]} has had no coins from you twice now. The agreement is broken, and others will hear of it.`,'r');return}
 q.late=1;q.left++;q.ends=0;q.next=DAY*2;if(l.from===YOU)h.log(`There is not enough in the purse to pay ${LORD[l.to]} ${coins(l.sum)}. Have it there in two days, or your word is broken.`,'r');send({from:l.to,to:l.from,kind:'warn',sum:l.sum})}
const said=(c,s)=>{if(near(c,22))h.say2(c.f,s)};
// where the hero can be handed something. Indoors it is the doorstep
const you=()=>h.hero();
function drive(c,dt,quiet){const l=c.bag,p=you();c.t+=dt;
 if(c.st==='home'){if(c.queue.length&&c.f&&!(Realm.war&&Realm.war.t===seat(c.o)))setOff(c);return}
 if(c.st==='go'){const own=l.to===YOU,to=own?p:door(l.to);
  if(c.trap&&c.far-dist(c,to)>c.far*c.trap&&clearOf(c)){c.trap=0;return stopped(c,quiet)}
  if(!Pacts.alive(l.to)){c.st='back';c.off=1;return}
  if(own&&(p.fight||p.afloat)&&dist(c,p)<30){c.v=0;return}
  if(Q.travel(c,to,own&&dist(c,p)<90?13:PACE,dt,own?2.6:1.6)){c.st='wait';c.t=0;c.foot=0;if(own)hail(c);else{c.back=REPLY[l.kind]?judge(l):null}}return}
 if(c.st==='wait'){if(l.to!==YOU){if(c.t>18){if(REPLY[l.kind]){l.back=c.back||judge(l);said(c,'I have the answer. Good day.')}else done(l);c.st='back';c.way=null}return}
  if(c.t>WAIT){h.log(`The courier from ${town(seat(l.from))} could wait no longer, and has gone home without an answer.`,'r');Pacts.feel(l.from,YOU,-3);if(!REPLY[l.kind])done(l);else l.back=null;c.st='back';c.way=null;return}
  // you walked off: they come after you
  if(!p.talking&&dist(c,p)>16){c.st='go';c.way=null}return}
 if(c.st==='back'){const own=l&&l.from===YOU&&!l.shown&&(l.back||c.lost||c.off),to=own?p:post(c.o);if(own&&(p.fight||p.afloat)&&dist(c,p)<30){c.v=0;return}
  if(Q.travel(c,to,own&&dist(c,p)<90?13:PACE,dt,own?2.6:1.4))own?(c.st='tell',c.t=0,hail(c)):home(c);return}
 if(c.st==='tell'){if(c.t>WAIT){told(c);return}if(!p.talking&&dist(c,p)>16){c.st='back';c.way=null}return}
 if(c.st==='held')held(c,dt,quiet)}
// home again: the ruler who wrote it reads the answer
function home(c){const l=c.bag;c.bag=null;c.st='home';c.at='';c.v=0;if(!l){c.lost=0;return}
 if(c.lost){if(l.kind==='pay')again(l);else if(l.from!==YOU&&REPLY[l.kind]&&R()<.6)send({...l,back:undefined,coins:0},DAY*.2)}
 else if(l.back&&l.from!==YOU){settle(l,l.back);if(l.to!==YOU&&l.back.yes&&(l.kind==='peace'||l.kind==='demand'||l.kind==='offer')&&h.rules())h.log(l.kind==='peace'?`Travellers say that ${LORD[l.from]} and ${LORD[l.to]} have made peace.`:`Travellers say that ${LORD[l.kind==='demand'?l.to:l.from]} is paying tribute to ${LORD[l.kind==='demand'?l.from:l.to]}.`,'b')
  else if(l.to===YOU&&l.back.yes&&l.kind!=='visit')h.log(`Your answer has reached ${LORD[l.from]}. ${l.kind==='peace'?'There is peace between you':l.kind==='trade'?'Your towns trade with each other':'It is agreed'}.`,'g')}
 c.lost=0;c.off=0}
const again=l=>send({from:l.from,to:l.to,kind:'pay',sum:l.sum},DAY*.4);// stolen on the road. Nobody is blamed for that, and it is sent once more

// ---- bandits on the road
const clearOf=c=>[0,1,2,3].every(t=>{const q=h.towns().TOWN[t];return!q||q.off||dist(c,q)>68});
function stopped(c,quiet){const r=h.raids();if(quiet||!near(c,150)||r.raid||r.pool.length<3||h.hero().away||(c.x>176)!==(h.hero().x>176))return taken(c);
 const q=open(c.x,c.z);c.x=q.x;c.z=q.z;c.st='held';c.t=0;c.v=0;c.camp=null;h.log(`Somebody is shouting for help on the road, ${way(c)} of you. A courier has been stopped by bandits.`,'r');said(c,'Help! Over here!')}
const way=c=>['south','south-east','east','north-east','north','north-west','west','south-west'][Math.round(Math.atan2(c.x-h.hero().x,c.z-h.hero().z)/(Math.PI/4)+8)%8];
function held(c,dt,quiet){const r=h.raids();if(quiet)return taken(c);
 if(!c.camp){if(near(c,55)&&!r.raid&&h.hero().playing){const spots=[0,1,2].map(i=>open(c.x+Math.sin(i*2.1+.4)*2.3,c.z+Math.cos(i*2.1+.4)*2.3));c.camp={x:c.x,z:c.z,ry:0,n:3,road:1,band:1,seats:[]};r.ambush(c.camp,spots)}else if(c.t>HELD)taken(c);return}
 const on=r.raid&&r.raid.lair===c.camp;if(c.camp.n<=0||on&&r.raid.over)return saved(c);
 // you ran for it, or never came close enough
 if(!on)return taken(c)}
function taken(c){const l=c.bag;c.st='back';c.way=null;c.camp=null;c.lost=1;c.trap=0;if(l){lose(l.coins||0);l.gone=l.coins;l.coins=0;l.back=null}if(near(c,160)&&!h.hero().away)h.log('The bandits are off with the courier’s bag.','r')}
function saved(c){const l=c.bag;c.camp=null;c.trap=0;c.st='go';c.way=null;said(c,'I thought that was the end of me. Thank you!');if(l&&l.from!==YOU){Pacts.feel(l.from,YOU,10);if(l.to!==YOU)Pacts.feel(l.to,YOU,5);h.log(`You have saved the courier of ${LORD[l.from]}, who will hear of it.`,'g')}else h.log('Your courier is safe, and rides on.','g')}

// ---- one courier in the world: riding, standing by the horse, or asleep
function ride(c,f,dt,t,talk){const p=h.hero(),on=(c.st==='go'||c.st==='back'),d=dist(c,p);f.path.length=0;
 if(c.st==='home'){const q=h.hour(),night=q<5.4||q>21.6;if(!c.at){const w=post(c.o);if(dist(c,w)>4&&d<80){Q.travel(c,w,2,dt,1);f.x=c.x;f.z=c.z;f.hidden=false;Q.show(c,f,dt);return}c.at=1;c.x=w.x;c.z=w.z;c.face=h.retinue().door(seat(c.o)).face+Math.PI/2}
  f.hidden=night&&!talk;Q.show(c,null,dt,{lie:night});const a=stand(c);f.x=a.x;f.z=a.z;f.up=0;return figure(f,dt,talk,d)}
 f.hidden=false;if(on&&!talk){f.x=c.x;f.z=c.z;f.face=c.face;Q.show(c,f,dt);return}
 Q.show(c,null,dt);if(!c.foot){c.foot=1;f.m.mo=null}const a=stand(c);f.x=a.x;f.z=a.z;f.up=0;f.face=Q.ang(f,p);figure(f,dt,talk,d)}
const stand=c=>{if(!c.by||c.by.x0!==c.x||c.by.z0!==c.z){const x=c.x+Math.cos(c.face)*1.15,z=c.z-Math.sin(c.face)*1.15;c.by={...(W.free(x,z)?{x,z}:open(x,z,4)),x0:c.x,z0:c.z}}return c.by};
function figure(f,dt,talk,d){f.m.root.visible=d<80&&!f.hidden;f.t+=dt;if(!f.m.root.visible)return;const p=h.hero();if(talk||d<6)f.face=ang(f,p);h.pose(f.m,f.x,f.z,f.face,dt,{t:f.t,act:talk?'chat':'stand',look:d<5?p:null})}
function hail(c){const l=c.bag,again=c.told===l;c.told=l;c.foot=0;if(again)return said(c,'Wait! The letter!');if(l.to===YOU){said(c,'A letter for you!');h.chime();h.log(`A courier from ${LORD[l.from]} has a letter for you. Press E beside ${first(c.f)} to read it.`,'b')}else{said(c,'There you are!');h.chime();h.log(`${first(c.f)}, your courier, is back${l.back?' with an answer':''}. Press E to hear it.`,'b')}}

// ---- reading. h.say shows a line and the replies to choose from
function read(c){const l=c.bag;if(!l)return h.say('It seems I have nothing for you after all.',[END]);l.read=1;
 if(!REPLY[l.kind]){const s=text(l),n=l.coins;done(l);c.st='back';c.way=null;h.save();h.ui();return h.say(`“${s}”`,[[n?`Thank you. The coins go into the purse.`:'I have read it.',()=>{h.close()}]])}
 const reply=yes=>()=>{l.back={yes};c.st='back';c.way=null;h.save();h.say(yes?'I will tell them you agree. It holds as soon as I am home.':'I will tell them. In kinder words, perhaps.',[END])};
 const o=[['Tell them yes.',reply(true)],['Tell them no.',reply(false)]];
 if(l.kind==='demand')o.push(['I will come and talk about it myself.',()=>{l.back=null;c.st='back';c.way=null;h.say('I will say you are coming. Do not leave it too long.',[END])}]);
 h.say(`“${text(l)}”`,[...o,['Wait here while I think.',0]])}
// your own courier has come back
function told(c){const l=c.bag,r=l&&l.back;if(!l){c.st='home';return''}l.shown=1;let s;
 if(c.lost){s=`I was robbed on the road. ${l.gone?`They took the ${coins(l.gone)}.`:'They took your letter.'} I am sorry.${l.kind==='pay'?' We will have to send it again.':''}`;if(l.kind==='pay')again(l)}
 else if(c.off)s=`There is nobody left in ${town(seat(l.to))} to give it to. Somebody else rules there now.`;
 else{settle(l,r);s=`${LORD[l.to]} writes: “${answer(l,r)}”`}
 c.lost=0;c.off=0;c.bag=null;c.st='back';c.way=null;h.save();h.ui();return s}
function report(c){const l=c.bag,r=l.back,s=told(c),o=[];if(r&&r.counter)o.push([`Tell them I will pay ${r.counter} coins every second day.`,()=>{send({from:YOU,to:l.to,kind:'offer',sum:r.counter,sure:1});h.say('Back on the road, then.',[END])}]);h.say(s,[...o,END])}

// ---- what you can put to another ruler. ctx: {face:true} in front of them, or {by: who writes it down}
const STAND=v=>v>35?'thinks well of you':v>10?'is friendly enough':v>-10?'has no strong feelings about you':v>-40?'does not much like you':'cannot stand you';
function matters(o,ctx){const back=()=>table(o,ctx),put=(kind,sum=0)=>()=>propose({from:YOU,to:o,kind,sum},ctx,back),l=[];
 if(!Pacts.peace(YOU,o))l.push(['Let us have peace.',put('peace')]);else if(Pacts.left(YOU,o)<2.5&&!Pacts.due(YOU,o)&&!Pacts.due(o,YOU))l.push(['Let us renew the peace.',put('peace')]);
 if(!Pacts.trade(YOU,o))l.push(['Let our towns trade with each other.',put('trade')]);
 if(!Pacts.due(o,YOU)&&!Pacts.due(YOU,o)){l.push(['Pay me tribute.',()=>h.say('How much would you ask for?',[...SUMS.map(n=>[`${plan(n)}.`,put('demand',n)]),['Something else.',back]])]);if(!Pacts.peace(YOU,o))l.push(['I will pay you to leave us alone.',()=>h.say('How much would you offer?',[...SUMS.map(n=>[`${plan(n)}.`,put('offer',n)]),['Something else.',back]])])}
 l.push(['I have a gift for you.',()=>h.say('How many coins? They come out of your own pack.',[...GIFTS.map(n=>[`${coins(n)}.`,()=>{if(h.count('coins')<n)return h.say('You do not have that many with you.',[['Something else.',back],END]);propose({from:YOU,to:o,kind:'gift',sum:n,paid:1},ctx,back)}]),['Something else.',back]])]);
 if(!ctx.face&&o!==YOU&&Realm.owner(o)===o)l.push(['Come and visit me.',put('invite')]);
 if(Pacts.peace(YOU,o)&&!Pacts.due(YOU,o))l.push(['I am ending the peace between us.',put('end')]);if(Pacts.trade(YOU,o))l.push(['I am ending our trade agreement.',put('endtrade')]);return l}
function table(o,ctx){const p=power(YOU)/power(o),s=ctx.face?any('Go on, then. One ruler to another.','I am listening. So are the walls, so be brief.','Speak plainly. It saves time.'):`What shall I write to ${LORD[o]}? People say ${LORD[o]} ${STAND(Pacts.view(o,YOU))}, and that ${p>1.3?'you have the stronger soldiers':p<.75?'their soldiers are stronger than yours':'your soldiers are about as many as theirs'}.`;
 h.say(s,[...matters(o,ctx),...(ctx.face&&guest(o)?ends(o).slice(0,1):[]),['Never mind.',()=>ctx.face?h.say('As you like.',ends(o)):h.say('Then the ink stays in the pot.',[END])]])}
function propose(l,ctx,back){if(ctx.face){if(l.kind==='gift'){h.take('coins',l.sum);l.coins=l.sum;done(l);h.save();return h.say('That is kind of you. I shall remember it.',[['Something else.',back],...ends(l.to)])}
  if(!REPLY[l.kind]){done(l);h.save();h.ui();return h.say(l.kind==='end'?'Said to my face, at least. So be it.':'A pity. My traders will be sorry.',[['Something else.',back],...ends(l.to)])}
  const key=l.kind+l.sum,m=asked[l.to]||(asked[l.to]={});if(m[key]>clock)return h.say('You have had my answer to that. Ask me again another day.',[['Something else.',back],...ends(l.to)]);
  const r=judge(l,true);settle(l,r,true);if(!r.yes)m[key]=clock+DAY*.5;h.save();h.ui();const o=[];if(r.counter)o.push([`Agreed. ${plan(r.counter)}.`,()=>{settle({from:YOU,to:l.to,kind:'offer',sum:r.counter},{yes:true});h.save();h.ui();h.say(any(...YES.offer),ends(l.to))}]);return h.say(answer(l,r),[...o,['Something else.',back],...ends(l.to)])}
 const fee=ctx.by==='quill'?FEE:0;l.fine=ctx.by==='quill'?1:0;const need=fee+(l.kind==='gift'?l.sum:0);
 h.say(`“${text(l)}” ${fee?`Shall I seal it? That is ${coins(fee)}.`:'Shall I send it?'}`,[['Send it.',()=>{if(h.count('coins')<need)return h.say(`That comes to ${coins(need)}, and you are short.`,[END]);if(need)h.take('coins',need);if(fee){const e=h.econ(),f=h.life().folk.find(f=>f.id==='quill');e.give&&f?e.give(f,fee):e.spent('quill',fee)}const c=C[YOU],off=c.st!=='home'||c.queue.length;send(l);h.save();h.say(off?`Sealed. ${first(c.f||COURIERS[2])} is out on the road, and will take it next.`:`Sealed. ${first(c.f||COURIERS[2])} is getting on the horse. You will have your answer when they are back.`,[END])}],['Write something else.',back],END])}
let asked={};
// a ruler who has come to see you. They stay until they are told that everything is settled, and then ride home
const guest=o=>{const q=h.retinue().trip;return q&&q.o===o&&q.host===YOU&&q.st==='stay'&&!q.done?q:null};
function settled(o){const q=guest(o);if(!q)return h.say('Good day to you.',[END]);const go=t=>{q.done=1;q.met=q.why?0:1;h.save();h.say(t,[END])};
 if(q.why)return h.say('Already? You have not heard what I came for.',[['Then tell me.',()=>{q.met=1;visitor(o,q)}],['Another time. Ride home safely.',()=>go('A long ride for a short welcome. As you like.')]]);go(any('Then I will not keep the horses waiting. Good day to you.','Good. My own hall will be wondering where I am. Until next time.'))}
const ends=o=>guest(o)?[['We are done here. You can head home, and ride safely.',()=>settled(o)],END]:[END];
// what a courier says first
for(const c of C){const id=COURIERS[c.o].id,plain=HELLO[id];HELLO[id]=()=>{const l=c.bag;return c.st==='tell'?'There you are. I have been looking all over for you.':l&&c.st==='wait'&&l.to===YOU?`A letter for you, from ${LORD[l.from]}. ${REPLY[l.kind]?'I am to wait for an answer.':'No answer needed, they said.'}`:l&&c.st==='go'?'Walk with me if you must, but I cannot stop for long.':plain()}}
for(const o in RULERS){const id=RULERS[o],plain=HELLO[id];HELLO[id]=()=>{const q=guest(+o);return!q?plain():q.why?any('There you are. It was a long ride, and I came to talk to you.','I have been warming my hands. Shall we get to it?'):any('Was there anything else, or are we done?','You keep a warm house. Is there more to settle?')}}
const others=()=>Pacts.rulers().filter(o=>o!==YOU),rulerOf=id=>({aldwin:0,torvald:1,kaveh:3})[id];
const write=by=>()=>h.say(by==='quill'?`I write what people mean, not what they say. ${coins(FEE)} a letter, and your courier does the riding. Who is it for?`:'I can put it on paper. It will not be pretty: Ambrose has the hand for that. Who is it for?',[...others().map(o=>[`${LORD[o]}, who rules ${lands(o)}.`,()=>table(o,{by})]),END]);
// what somebody has to say about all this, added to whatever else they offer
function offers(id){const c=C.find(c=>c.f&&c.f.id===id);if(c){const l=c.bag;if(!l||c.st==='home')return c.o===YOU?[['I have a letter for you to take.',write('post2')]]:[];
  if(c.st==='wait'&&l.to===YOU)return[['Let me read it.',()=>read(c)]];if(c.st==='tell')return[['What did they say?',()=>report(c)]];
  if(l.from!==YOU&&l.to!==YOU&&!l.nosy)return[['Who is that letter for?',()=>h.say(`For ${LORD[l.to]}, from ${LORD[l.from]}. It is sealed, before you ask.`,[[`${coins(BRIBE)} says the seal is loose.`,()=>bribe(l)],['Ride safely.',0]])]];return[]}
 const o=rulerOf(id);if(o!==undefined&&Pacts.alive(o)&&Realm.owner(o)===o&&h.rules()){const q=guest(o),at=!!q;return[[at&&q.why?'What brings you here?':'Let us talk, one ruler to another.',()=>{if(at)q.met=1;at&&q.why?visitor(o,q):table(o,{face:true})}],...(at?ends(o).slice(0,1):[])]}
 if(h.rules()&&others().length&&(id==='quill'||id==='godric'))return[[id==='quill'?'I need a letter written to another ruler.':'I want to send word to another ruler.',write(id)]];return[]}
function bribe(l){if(h.count('coins')<BRIBE)return h.say('And your purse is empty, by the look of it.',[END]);l.nosy=1;if(R()<.4){Pacts.feel(l.from,YOU,-6);return h.say('Keep your coins. I will have to tell them that you asked.',[END])}
 h.take('coins',BRIBE);const f=C[l.from].f,e=h.econ();e.give&&f?e.give(f,BRIBE):e.spent(f?f.id:'',BRIBE);h.say(`Would you look at that, it came open. “${text(l)}”`,[['I never saw it.',0]])}
// a ruler has come to see you about something
function visitor(o,q){const l={from:o,to:YOU,...q.why};q.why=null;const yes=()=>{settle(l,{yes:true},true);h.save();h.ui();h.say(any('Good. It was worth the ride.','Then we understand each other.'),[['Something else.',()=>table(o,{face:true})],...ends(o)])},no=()=>{settle(l,{yes:false},true);h.save();h.say('A pity. Well. The road is no shorter for it.',[['Something else.',()=>table(o,{face:true})],...ends(o)])};
 h.say(BODY[l.kind](l),[['Agreed.',yes],['No.',no],['Let us talk about something else.',()=>table(o,{face:true})]])}

// ---- what the other rulers want, a little at a time. l: a letter, or nothing
// two of the others may have an understanding, but never all of them: somebody has to stay dangerous
const enough=(a,b)=>a!==YOU&&b!==YOU&&others().some(x=>x!==a&&x!==b&&(Pacts.peace(a,x)||Pacts.peace(b,x)));
function want(o,to){const v=Pacts.view(o,to),p=power(o)/power(to),peace=Pacts.peace(o,to),tied=Pacts.due(o,to)||Pacts.due(to,o),L=(kind,sum=0)=>({from:o,to,kind,sum}),b=NATURE[o].bold/100;
 if(peace&&!tied&&v<-60&&p>1.3&&R()<.3)return L('betray');
 if(peace&&!tied&&v<-45&&p>1.1)return L('end');
 if(peace&&!tied&&Pacts.left(o,to)<1.6&&v>8&&R()<.6)return L('peace');
 if(!peace&&!tied&&p>1.5-b&&v<12&&R()<.6)return L('demand',p>2.2?SUMS[1]:SUMS[0]);
 if(!peace&&!tied&&p<.7&&R()<.7)return v<-15?L('offer',SUMS[0]):enough(o,to)?null:L('peace');
 if(!Pacts.trade(o,to)&&v>-5&&!Pacts.sore(o,to))return L('trade');
 if(!peace&&v>-10&&R()<.35&&!enough(o,to))return L('peace');
 if(v>22&&R()<.55&&h.retinue().can(o))return{...L('visit'),why:peace||enough(o,to)?null:{kind:'peace',sum:0}};
 if(v>15&&wealth(o)>250)return L('gift',SUMS[0]);return null}
function council(){think=DAY*(.3+R()*.35);wrote++;const l=others(),o=l[R()*l.length|0];if(o===undefined||C[o].st!=='home'||C[o].queue.length)return;const q=Pacts.rulers().filter(x=>x!==o);
 // you hear from somebody about once a day, not more
 let to=wrote>=3&&q.includes(YOU)?YOU:q.filter(x=>x!==YOU)[R()*q.filter(x=>x!==YOU).length|0];if(to===undefined&&wrote>=2)to=q[0];if(to===undefined)return;const w=want(o,to);if(w)send(w)}
Pacts.on(e=>{if(!ready)return;
 if(e.kind==='broke'){for(const x of Pacts.rulers())if(x!==e.a&&x!==e.b)send({from:e.b,to:x,kind:'news',about:e.a},20);if(e.a===YOU)h.log(`You have broken your word to ${LORD[e.b]}. Their courier will see that the others hear of it.`,'r')}
 if(e.kind==='lapsed'&&(e.a===YOU||e.b===YOU)&&h.rules())h.log(`The peace between you and ${LORD[e.a===YOU?e.b:e.a]} has run out.`,'b');h.ui()});

// ---- the Town tab
function page(){if(!h.rules())return'';const l=others().map(o=>{const s=[];if(Pacts.peace(YOU,o))s.push(`peace for ${Math.max(1,Math.round(Pacts.left(YOU,o)))} more day${Math.round(Pacts.left(YOU,o))>1?'s':''}`);if(Pacts.trade(YOU,o))s.push('trade');const a=Pacts.due(YOU,o),b=Pacts.due(o,YOU);if(a)s.push(`you pay ${coins(a.sum)} every second day, ${a.left} more time${a.left>1?'s':''}`);if(b)s.push(`pays you ${coins(b.sum)} every second day, ${b.left} more time${b.left>1?'s':''}`);return`<p><b>${LORD[o]}</b> ${STAND(Pacts.view(o,YOU))}. ${s.length?s.join(', ').replace(/^./,q=>q.toUpperCase()):'Nothing agreed'}.</p>`});if(!l.length)return'';
 const c=C[YOU],b=c.bag,g=h.retinue().mine;return`<div class="town"><h3>Other rulers</h3>${l.join('')}${b&&c.st!=='home'?`<p>${first(c.f||COURIERS[2])} is on the road with ${b.kind==='pay'?'a payment':'your letter'} ${c.st==='go'||c.st==='wait'?`to ${LORD[b.to]}`:'on the way back'}.</p>`:''}${g.length?`<p>${g.map(first).join(' and ')} ${g.length>1?'are':'is'} with you.</p>`:''}<p>Quill Ambrose at your tavern writes letters. Godric and your courier can take word as well.</p></div>`}
function marks(){const o=[];for(const c of C){if(c.st==='held')o.push({x:c.x,z:c.z,name:'A courier in trouble',c:'#ff7a2a'});else if(c.bag&&((c.bag.to===YOU&&(c.st==='go'||c.st==='wait'))||c.st==='tell'||c.o===YOU&&c.st==='back'))o.push({x:c.x,z:c.z,name:c.o===YOU?'Your courier':`Courier from ${LORD[c.bag.from]}`,c:'#e8d9a8'})}const q=h.retinue().trip;if(q&&q.host===YOU&&(q.st==='go'||q.st==='stay'))o.push({x:q.c.x,z:q.c.z,name:LORD[q.o],c:'#e8d9a8'});return o}

// ---- time
let slow=0;function clockwork(dt,quiet){Pacts.pass(dt);
 for(const q of[...Pacts.n.dues]){if(q.ends||(q.next-=dt)>0)continue;q.next=Pacts.EVERY*DAY;q.left--;send({from:q.from,to:q.to,kind:'pay',sum:q.sum});if(q.left<=0)q.ends=1}
 for(const q of[...later])if((q[0]-=dt)<=0){later.splice(later.indexOf(q),1);q[1].go?journey(...q[1].go):send(q[1])}
 const t=h.hour();if((think-=dt)<=0&&t>6.5&&t<19)council()}
const link=()=>{Pacts.link({DAY,player:()=>h.rules()});const e=h.econ();if(e.pot)e.pot('couriers',()=>C.reduce((s,c)=>s+(c.bag&&c.bag.coins||0)+c.queue.reduce((a,l)=>a+(l.kind==='gift'&&l.paid&&!l.coins?l.sum:0),0),0)+later.reduce((s,q)=>s+(q[1].paid&&!q[1].coins?q[1].sum:0),0))};
function update(dt){if(!ready){ready=true;link()}clock+=dt;if((slow-=dt)<0){slow=1;staff()}clockwork(dt);for(const c of C)if(c.f)drive(c,dt)}
// hours slept away. Couriers ride through them, and one who has found you waits until you are up
function pass(t){if(!ready)return;let k=Math.min(t,DAY);staff();const step=2;while(k>0){const d=Math.min(step,k);k-=d;clock+=d;clockwork(d,true);for(const c of C)if(c.f&&!(c.st==='wait'&&c.bag.to===YOU)&&c.st!=='tell')drive(c,d,true)}}
const slim=l=>l&&{from:l.from,to:l.to,kind:l.kind,sum:l.sum||0,coins:l.coins||0,...(l.fine?{fine:1}:{}),...(l.paid?{paid:1}:{}),...(l.sure?{sure:1}:{}),...(l.about!==undefined?{about:l.about}:{}),...(l.why?{why:l.why}:{}),...(l.back?{back:l.back}:{}),...(l.shown?{shown:1}:{}),...(l.gone?{gone:l.gone}:{})};
const good=l=>{if(!l||![0,1,2,3].includes(l.from)||![0,1,2,3].includes(l.to)||l.from===l.to||!BODY[l.kind]||l.kind==='news'&&![0,1,2,3].includes(l.about))return null;const q=slim(l);q.sum=clamp(q.sum|0,0,1000);q.coins=clamp(q.coins|0,0,1000);if(q.back&&typeof q.back!=='object')delete q.back;return q};
function load(d,settled){for(const c of C){if(c.f)h.life().leave(c.f);Q.release(c);Object.assign(c,{f:null,st:'home',bag:null,queue:[],t:0,v:0,way:null,at:'',trap:0,camp:null,lost:0,off:0})}later=[];think=DAY*.35;wrote=0;asked={};const o=d&&typeof d==='object'?d:{};Pacts.load(o.pacts);ready=true;link();if(o.think>0)think=Math.min(+o.think,DAY);if(o.wrote>0)wrote=Math.min(o.wrote|0,9);
 if(Array.isArray(o.post))o.post.slice(0,4).forEach((q,i)=>{if(!q)return;const c=C[i],l=good(q.bag);c.queue=(Array.isArray(q.queue)?q.queue:[]).map(good).filter(Boolean).slice(0,8);if(l&&['go','wait','back','tell'].includes(q.st)){c.bag=l;c.st=q.st==='wait'?'go':q.st==='tell'?'back':q.st;c.x=+q.x||0;c.z=+q.z||0;c.lost=q.lost?1:0;c.off=q.off?1:0;c.far=1e9}});
 if(Array.isArray(o.later))for(const[t,l]of o.later.slice(0,12).filter(Array.isArray)){if(l&&Array.isArray(l.go)&&[0,1,3].includes(l.go[0])&&[0,1,2,3].includes(l.go[1]))later.push([clamp(+t||60,1,DAY),{go:l.go}]);else{const q=good(l);if(q)later.push([clamp(+t||60,1,DAY),q])}}staff();h.retinue().load(o.trip)}
// how far down the list of what E would do: whoever has something for you comes first, your own guards last
const press=f=>f.escort?1.6:C.some(c=>c.f===f&&(c.st==='tell'||c.st==='wait'&&c.bag.to===YOU))||(q=>q&&q.host===YOU&&q.st==='stay'&&f.id===q.party[0].id&&!q.met)(h.retinue().trip)?-1.6:.3;
const save=()=>({pacts:Pacts.save(),think:Math.round(think),wrote,post:C.map(c=>({st:c.st==='held'?'go':c.st,x:Math.round(c.x),z:Math.round(c.z),bag:slim(c.bag),queue:c.queue.map(slim),...(c.lost?{lost:1}:{}),...(c.off?{off:1}:{})})),later:later.map(([t,l])=>[Math.round(t),l.go?l:slim(l)]),trip:h.retinue().save()});
// a ruler on a journey has arrived, or is leaving again: called by retinue.js
function arrived(q){if(q.host===YOU){h.banner(LORD[q.o],'has come to see you',4);h.chime();h.log(`${LORD[q.o]} is waiting ${h.seats().up(q.t)?`in ${h.seats().NAME[q.t]}${q.t===2?'':' in '+town(q.t)}`:'in '+town(q.t)}, with two guards, and would like to talk to you.`,'b')}
 else if(Pacts.alive(q.host)){Pacts.feel(q.o,q.host,8);Pacts.feel(q.host,q.o,8);const w=want(q.o,q.host);if(w&&REPLY[w.kind]&&w.kind!=='visit'&&w.kind!=='demand')settle(w,judge(w,true),true)}}
const leaving=q=>{if(q.host===YOU){h.log(`${LORD[q.o]} is riding home.${q.met?'':q.done?' They did not get to say what they came for.':' You never came to talk.'}`,q.met?'b':'r');Pacts.feel(q.o,YOU,q.met?6:q.done?-4:-8)}};
const left=q=>{if(q.host===YOU)h.log(`${LORD[q.o]} has set out to see you, with two guards.`,'b')};
return{press,riders:Q,C,offers,page,marks,update,pass,save,load,send,judge,settle,power,wealth,want,council,arrived,leaving,left,table,link,text,get later(){return later},set think(v){think=v},door,post}};
