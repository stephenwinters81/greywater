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
// what each of them minds most. word: how much your promises weigh, might: how much your soldiers do, view: how much liking you does, coin: how many coins move them one step
const TEMPER={0:{word:1.7,might:.8,view:1,coin:8},1:{word:.8,might:1.6,view:.7,coin:12},3:{word:.8,might:.8,view:1,coin:4}};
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
const metal=(o,n)=>{if(o===YOU)h.chest(n);else{const t=seat(o),q=h.econ().n.t[t]||h.econ().n.t[o];if(q)q.s.iron=Math.max(0,Math.min(100,q.s.iron+n))}};
const lose=n=>{const e=h.econ();if(n>0&&e.lose)e.lose(n)};

// ---- a letter: {from, to, kind, sum, coins, fine (written by Ambrose), back (the answer: {yes, why, counter})}
// How two of them stand: what is said, asked and answered depends on it. The first that is true counts. pays: a pays b, paid: b pays a, sore: a fight not long ago
const sit=(a,b)=>Pacts.war(a,b)?'war':Pacts.allied(a,b)?'ally':Pacts.due(a,b)?'pays':Pacts.due(b,a)?'paid':Pacts.sore(a,b)?'sore':Pacts.peace(a,b)?'pledge':'none';
const mark=l=>{if(!l.on)l.on=sit(l.from,l.to);return l},was=l=>l.on||sit(l.from,l.to);// a letter keeps the situation it was written in, for its words
// What a can sensibly put to b today. The hall, the letters and the Relations tab all offer from this list, and nothing else
function may(a,b){const s=sit(a,b),war=s==='war',tied=s==='pays'||s==='paid',free=x=>Pacts.allyOf(x)===undefined,p=power(a)/power(b),calm=!war&&s!=='ally'&&!tied,o={};
 if(war)o.peace=o.terms=1;
 if(calm&&(!Pacts.peace(a,b)||Pacts.left(a,b)<2.5))o.pledge=1;
 if(!war&&!Pacts.sore(a,b)&&!Pacts.trading(a,b))o.trade=1;
 if(calm&&s!=='sore'&&free(a)&&free(b))o.ally=1;
 // nobody asks for tribute from somebody stronger, or from somebody they have promised to leave alone
 if((war||calm&&!Pacts.peace(a,b))&&p>.8)o.demand=1;
 // and nobody pays to be left alone who has nothing to be afraid of
 if((war||calm&&!Pacts.peace(a,b)&&(p<1||s==='sore'||Pacts.view(b,a)<-10))&&wealth(a)>=SUMS[0])o.offer=1;
 if(!war)o.gift=o.war=1;
 if(Realm.owner(b)===b&&b!==YOU&&!h.retinue().trip)o.invite=1;
 if(s==='ally')o.endally=1;else if(s==='pays')o.stop=1;else if(s==='paid')o.free=1;else if(!war&&Pacts.peace(a,b))o.end=1;
 if(Pacts.trading(a,b))o.endtrade=1;return o}
// Letters take a day on the road, and the world does not wait for them. Why a letter has nothing left to say by now, or nothing if it still holds
function moot(l){const{from:a,to:b,kind:k}=l,at=Pacts.war(a,b),t=h.war().n.told;
 if(k==='peace'||k==='terms')return at?'':'over';if(k==='war')return at?'war':'';if(k==='gift'||k==='news')return'';
 if(k==='help')return!Pacts.allied(a,b)?'ended':t&&t.t===l.t&&t.by===l.about||Realm.war&&Realm.war.t===l.t?'':'late';
 if(k==='warn')return Pacts.due(b,a)?'':'ended';if(k==='pay'||k==='deliver')return at?'war':'';if(k==='betray')return Pacts.bound(a,b)?'':'ended';
 if(k==='endally')return Pacts.allied(a,b)?'':'ended';if(k==='endtrade')return Pacts.trading(a,b)?'':'ended';if(k==='stop')return Pacts.due(a,b)?'':'ended';if(k==='free')return Pacts.due(b,a)?'':'ended';if(k==='end')return Pacts.peace(a,b)&&!Pacts.allied(a,b)?'':'ended';
 if(k==='invite'&&!at&&l.on==='war')return'over';
 if((k==='demand'||k==='offer')&&!at&&!Pacts.due(a,b)&&!Pacts.due(b,a)&&!Pacts.allied(a,b)&&Pacts.left(a,b)>=2.5)return'sworn';
 if(k==='demand'||k==='offer')return Pacts.due(a,b)||Pacts.due(b,a)?'has':Pacts.allied(a,b)?'ally':!at&&l.on==='war'?'over':at&&l.on&&l.on!=='war'?'war':'';
 // everything else belongs to a time without a war, but an invitation written in a war was meant for it
 if(at)return k==='invite'&&(!l.on||l.on==='war')?'':'war';if(k==='trade')return Pacts.trading(a,b)?'has':'';if(k==='pledge')return Pacts.allied(a,b)?'ally':Pacts.due(a,b)||Pacts.due(b,a)?'has':'';
 if(k==='ally')return Pacts.allied(a,b)?'ally':Pacts.allyOf(a)!==undefined||Pacts.allyOf(b)!==undefined?'taken':'';return''}
// the same, as somebody tells you
const STALE={over:x=>`You and ${x} are not at war any more.`,war:x=>`You and ${x} are at war now.`,ally:x=>`You and ${x} are allies already.`,sworn:x=>`You and ${x} have promised not to attack each other.`,has:x=>`You and ${x} have agreed on that already.`,taken:()=>'One of you has another ally by now.',ended:()=>'What it speaks of has ended already.',late:()=>'The danger it speaks of is over.'};
const stale=(m,o)=>STALE[m](LORD[o]);
const REPLY={pledge:1,ally:1,terms:1,help:1,peace:1,trade:1,demand:1,offer:1,visit:1,invite:1};// these ask for an answer
const plan=n=>`${coins(n)} every second day, ${['','once','twice','three times','four times'][Pacts.TIMES]}`;
const BODY={
 peace:()=>`Let us end this war. For ${Pacts.PEACE} days my soldiers stay on my side of the road, and yours on yours, and by then we may have lost the habit.`,
 pledge:l=>`${{sore:'There has been fighting between us, and neither of us is the better for it. Let it end there',pledge:'The promise between us has nearly run out. Let us make it again'}[was(l)]||'I have no quarrel with you, and I would like to keep it so'}. For ${Pacts.PEACE} days my soldiers do not march on you, and yours do not march on me.`,
 trade:()=>'My traders would like to come to your market, and yours are welcome at mine. Let us agree on it, so that they need not worry on the way.',
 demand:l=>was(l)==='war'?`Send me ${plan(l.sum)}, and this war is over. You will find that it costs you less than going on with it.`:`My soldiers have little to do, and you have few to stop them. Send me ${plan(l.sum)}, and they will stay at home.`,
 offer:l=>was(l)==='war'?`I would sooner pay than fight on. ${plan(l.sum)}, and in return this war is over.`:`I would sooner pay than fight. ${plan(l.sum)}, and in return you leave us in peace.`,
 gift:l=>`Here are ${coins(l.sum)}, with my regards. There is nothing you have to do for them.`,
 visit:()=>'Some things are better said than written. Say yes, and I will ride over and see you, with two guards and no more.',
 invite:l=>was(l)==='war'?'This war costs us both more than it is worth. Come and talk to me about ending it, with two guards and no more. Nobody of mine will lay a hand on you.':'Some things are better said than written. Come and see me, with two guards and no more. There will be a fire and something to eat.',
 end:()=>'I take back my promise not to attack you, and give you back yours. I tell you so openly, before anything happens.',
 stop:()=>'You have had the last of my coins. I will not pay you any longer, and I tell you so openly.',free:()=>'You need not pay me any longer. Keep your coins, and spend them on your own people.',
 endtrade:()=>'I am ending our agreement about trade. Your traders have had their last good day at my market.',
 betray:()=>'You and I had an agreement. I have thought better of it. Count your soldiers.',
 ally:()=>'Let us stand together. If anybody marches on you, my soldiers come to you. If anybody marches on me, I look to see yours. Neither of us needs to be afraid at night.',
 endally:()=>'I can no longer promise to come when you call, and I will not have you count on it. For a few days more my soldiers will not march on you. After that we are what we were before.',
 terms:l=>`Let us have peace. These are my terms. ${spell(l.terms)}`,
 deliver:l=>`${[l.coins?coins(l.coins):'',l.iron?bars(l.iron):''].filter(Boolean).join(' and ')||'Nothing, I am ashamed to say'}, as we agreed when we made peace.`,
 help:l=>`${LORD[l.about]} is marching on ${town(l.t)}, and will be there within half a day. You gave me your word that you would stand with me. I am asking you to keep it.`,
 war:()=>'There is nothing left to say between us but this. From today we are at war, and I tell you so in my own hand, so that nobody can say I came like a thief.',
 news:l=>`${lord(l.about)==='you'?`The ruler of ${lands(YOU)}`:lord(l.about)} had an agreement with me and broke it. Remember that the next time they make you a promise.`,
 warn:l=>`The ${coins(l.sum)} you owe me have not come. I will wait two days more. After that I take it that your word is worth nothing.`,
 pay:l=>`${coins(l.coins)}, as agreed.`};
const OPEN={0:['I hope this finds you well, and your fences standing.','I will be brief, since we are both busy.'],1:['I will keep it short. The courier is cold.','You know I would sooner say this out loud.'],2:['I hope this finds you in good health.','I write to you as one ruler to another.'],3:['Peace on your house, and shade over it.','May your wells be full.']};
const text=l=>`${l.open||(l.open=any(...OPEN[l.from]))} ${BODY[l.kind](l)}${l.from===YOU?'':` ${LORD[l.from]}, ${town(seat(l.from))}`}`;
const ABOUT={peace:'an offer to end the war',pledge:'a promise not to attack',stop:'the end of a tribute',free:'the end of a tribute',trade:'an offer to trade',demand:'a demand for tribute',offer:'an offer of tribute',gift:'a gift',visit:'a wish to visit',invite:'an invitation',end:'the end of a promise',endtrade:'the end of a trade agreement',betray:'a broken promise',ally:'an offer to stand together',endally:'the end of an alliance',terms:'terms for a peace',deliver:'what was agreed',help:'a call for help',war:'a declaration of war',news:'news',warn:'a warning',pay:'a payment'};

// a kind of letter that another file looks after: {label(o, ctx) the choice, or null, body(l), about, judge(l, face) {yes, why}, yes [lines], no {why: [lines]}, settled(l, r, face)}. Add it before a saved game is loaded
const MORE={};function kind(k,d){MORE[k]=d;REPLY[k]=1;BODY[k]=d.body;ABOUT[k]=d.about;YES[k]=d.yes}
// ---- terms for a peace. c: coins and i: bars of iron that the writer sends (or asks for, below nothing). g: towns the writer gives back, r: towns they want back, tr: trade as well
const bars=n=>`${n} bar${n===1?'':'s'} of iron`,NONE=()=>({c:0,i:0,g:[],r:[],tr:0}),flip=t=>({c:-t.c,i:-t.i,g:t.r,r:t.g,tr:t.tr});
const spell=t=>{const a=[],me=[t.c>0&&coins(t.c),t.i>0&&bars(t.i)].filter(Boolean).join(' and '),you=[t.c<0&&coins(-t.c),t.i<0&&bars(-t.i)].filter(Boolean).join(' and ');if(me)a.push(`I send you ${me}.`);if(you)a.push(`You send me ${you}.`);for(const q of t.g)a.push(`I give ${town(q)} back to you.`);for(const q of t.r)a.push(`You give ${town(q)} back to me.`);if(t.tr)a.push('Our towns trade with each other.');return a.join(' ')||'We both stop, and nobody owes anything.'};
// the iron a ruler can part with: your defence chest, or what lies in their smiths' stores
const iron=o=>o===YOU?h.chest():Math.max(0,Math.floor(Realm.held(o).reduce((s,t)=>s+(t===2?0:h.econ().n.t[t].s.iron-20),0)));
// can the one who is asked pay, and is the town still there to be given
const can=(t,o)=>-t.c<=wealth(o)*.6&&-t.i<=iron(o)&&t.r.every(q=>Realm.owner(q)===o);
const worth=(t,o,f)=>{const M=TEMPER[o],pay=(n,k)=>Math.sign(n)*Math.min(45,Math.abs(n)*(n<0?1.4:1)/k);return pay(t.c,M.coin)+pay(t.i*9,M.coin)+t.g.reduce((s,q)=>s+(q===o?70:25),0)-t.r.reduce((s,q)=>s+(Pacts.war(o,f)&&Pacts.war(o,f).w[f]>=2?28:48),0)+(t.tr?NATURE[o].trade*.8+3:0)};
// what they would sign instead: the smallest change that turns a no into a yes. s: how far off it was
function better(t0,s,o,f){let best=null;const base=s-worth(t0,o,f),own=f!==YOU?[]:Realm.owner(o)===f?[o]:[];for(const g of own.length?[t0.g,own]:[t0.g])for(const rr of t0.r.length?[t0.r,[]]:[[]])for(const c of[0,50,100,200,300]){const t={c:Math.max(t0.c,c),i:Math.max(0,t0.i),g,r:rr,tr:t0.tr};if(t.c>Math.max(50,wealth(f)))continue;if(base+worth(t,o,f)<4)continue;const cost=t.c+(g.length>t0.g.length?400:0)+(t0.r.length>rr.length?250:0);if(!best||cost<best.cost)best={t,cost}}return best&&JSON.stringify(best.t)!==JSON.stringify(t0)?best.t:null}
// both sides send what they owe, by courier
function seal(a,b,t){for(const[x,y,c,i]of[[a,b,t.c,t.i],[b,a,-t.c,-t.i]])if(c>0||i>0)send({from:x,to:y,kind:'deliver',sum:Math.max(0,c),bars:Math.max(0,i)});for(const[l,x,y]of[[t.g,a,b],[t.r,b,a]])for(const q of l)if(Realm.owner(q)===x&&(q!==2||y===YOU))Realm.take(q,y,'terms');if(t.tr)Pacts.make('trade',a,b)}
// ---- how a ruler makes up their mind. More than nothing means yes
function judge(l,face){const o=l.to,f=l.from,N=NATURE[o],M=TEMPER[o],v=Pacts.view(o,f)*M.view,w=(Pacts.word(o,f)-60)*M.word,p=power(f)/power(o),kind=face?10:l.fine?5:0;let s=0,why='view';
 // in a war everything that is said is about ending it. A long war and lost fights make a ruler ready to listen
 const at=Pacts.war(o,f),tired=at?Math.min(24,at.d*4)+(at.w[f]-at.w[o])*12-(at.d<1?50:12):0;
 const least=(...q)=>q.sort((a,b)=>a[0]-b[0])[0][1];
 const old=moot(l);if(old)return{yes:false,why:'view',moot:old};if(l.sure)return{yes:true};if(MORE[l.kind])return MORE[l.kind].judge(l,face);
 if(l.kind==='peace'||l.kind==='pledge'||l.kind==='terms'){const need=(p-.85)*30;const m=at?.25:.5,b=l.terms?worth(l.terms,o,f):0;s=10+v*m+w*.7+need*M.might+N.peace-N.bold*.5+kind+tired+b;why=least([v*m,'view'],[w*.7,'word'],[need*M.might,'weak'],[tired,'war'],[b,'terms'])}
 else if(l.kind==='ally'){const foe=Pacts.rulers().some(x=>Pacts.war(o,x)&&Pacts.war(f,x)),taken=Pacts.allyOf(o)!==undefined||Pacts.allyOf(f)!==undefined;s=-32+v*.8+w*.6+(p-.6)*14*M.might+(Pacts.peace(o,f)?8:0)+(Pacts.trade(o,f)?6:0)+(foe?20:0)+kind-(at||taken?200:0);why=taken?'taken':least([v*.8-10,'view'],[w*.6,'word'],[(p-.8)*14*M.might,'feeble'])}
 else if(l.kind==='trade'){s=12+v*.5+w*.4+N.trade+(Pacts.peace(o,f)?10:0)-(Pacts.sore(o,f)?40:0)-(at?99:0)+kind;why=least([v*.5,'view'],[w*.4,'word'])}
 else if(l.kind==='demand'){const need=(p-1.5)*45,cost=-40*clamp(l.sum/Math.max(20,wealth(o)),0,2);s=need*M.might+cost-v*.1+w*.2-N.bold+kind+tired;why=least([need,'weak'],[cost,'purse'],[w*.2,'word'])}
 else if(l.kind==='offer'){s=34+l.sum*2/M.coin+v*.35+w*.4-Math.max(0,1/p-2)*8+kind+tired*.5;why=least([v*.35,'view'],[w*.4,'word'])}
 else if(l.kind==='visit'||l.kind==='invite'){s=14+v*(at?.25:.6)+w*.4+kind-(!at&&Pacts.sore(o,f)?30:0)+(at?Math.max(0,tired):0);why=least([v*.6,'view'],[w*.4,'word']);if(l.kind==='invite'&&!h.retinue().can(o)){s=-99;why='busy'}}
 s+=R()*10-5;const r={yes:s>0,why};if(l.kind==='terms'){if(!can(l.terms,o))return{yes:false,why:'purse'};if(!r.yes){const t=better(l.terms,s,o,f);if(t)r.terms=t}return r}if(!r.yes&&(l.kind==='peace'||l.kind==='pledge')&&s>-28&&!Pacts.due(f,o))r.counter=p<.6?SUMS[1]:SUMS[0];return r}
const NO={view:['I do not care for you enough to put my name to it.','We are not friends. Let us not act as if we were.'],foe:['After all that has happened? Not yet.','My soldiers would never forgive me. Not yet.'],strong:['Why would I stop now? I am winning.'],word:['I have heard what your promises are worth.','You have broken your word before. Keep it for a while, and ask me again.'],weak:['I have counted your soldiers. I see no reason to.','You are not in a position to ask me that.'],purse:['You ask for more than there is in the chest.','I could not pay that if I wanted to.'],war:['It is too soon for that. My soldiers have only just sharpened their swords.'],yours:['You wanted a war, and now it is a day old and you are tired of it? No.','You began this. You do not get to end it on the same day.'],terms:['You ask for too much, and you offer too little.','Read that again, and ask yourself if you would sign it.'],taken:['One ally is all that anybody can serve honestly.'],feeble:['And who would be helping whom? Come back with more soldiers.'],busy:['I cannot leave the town just now.','Not now. I cannot spare the guards for the road.']};
// the same answers, in words that fit the war or the calm they are given in
const OVER={peace:['Agreed. Let it end here, and for eight days nobody of mine comes near you.','Good. I would sooner count sheep than swords. The war is over.'],offer:['Sensible. Send the coins, and the war is over.','Agreed. As long as the coins come, my soldiers stay at home.'],demand:['Very well. You will have your coins, and I will have my soldiers back. I will not forget it.'],invite:['I will come, on your word that nobody touches us. Look out for three riders.']};
const refusal=(l,r)=>{const at=Pacts.war(l.from,l.to);if(!at)return r.why;if(r.why==='war')return at.w[l.to]>at.w[l.from]&&at.d>=1?'strong':at.by===l.from&&at.d<2?'yours':'war';return r.why==='view'?'foe':r.why};
const YES={pledge:['Agreed. Eight days, and I will keep every one of them.','Done. My soldiers have enough to do at home.'],ally:['Then your enemies are mine. Call, and we will come. See that you do the same.','Agreed. If anybody marches on you, they march on me as well.'],terms:['I can put my name to that. Let there be peace.','Agreed, all of it. My courier will bring what I owe.'],help:[''],peace:['Agreed. Let it end here.'],trade:['Agreed. My people have been asking for it.','Done. Let them come and go.'],demand:['Very well. You will have your coins. I will not forget it.','I will pay. Do not mistake that for liking you.'],offer:['Sensible. Send the coins, and nobody of mine will trouble you.','Agreed. As long as they come, my soldiers stay at home.'],visit:['Come, then. There will be a chair for you.'],invite:['I will come. Look out for three riders.']};
const answer=(l,r)=>r.yes?any(...(was(l)==='war'&&OVER[l.kind]||YES[l.kind])):any(...((MORE[l.kind]||{}).no||NO)[r.why]||NO[refusal(l,r)]||NO.view)+(r.counter?` Send me ${plan(r.counter)}, and ${was(l)==='war'?'the war is over':'nobody of mine will trouble you'}.`:'')+(r.terms?` This I would sign: ${spell(flip(r.terms))}`:'');

// ---- an answer has arrived, or was given face to face: now it holds
function settle(l,r,face){const{from:a,to:b,kind:k,sum}=l;/* the world has moved on while the courier was riding */if(r.moot||moot(l))return;if(MORE[k]){if(Pacts.alive(a)&&Pacts.alive(b))MORE[k].settled(l,r,face);return}
 if(!r.yes){if(r.talk||k==='help')return;if(k==='demand')Pacts.feel(b,a,-12,'demand'),Pacts.feel(a,b,-15,'refused');else if(k==='offer'||k==='peace'||k==='pledge'||k==='terms'||k==='ally')Pacts.feel(a,b,-6,'refused');else Pacts.feel(a,b,-3,'refused');return}
 if(k==='help')return;
 if(!Pacts.alive(a)||!Pacts.alive(b))return;
 // two of the others who end a war may still not become a third safe town: they only stop fighting
 if(k==='trade'&&Pacts.war(a,b))return;
 if(k==='peace'||k==='pledge'||k==='trade'){const w=k==='peace'&&Pacts.war(a,b);Pacts.make(w&&enough(a,b)?'truce':k,a,b);Pacts.feel(a,b,w?18:6,'agreed');Pacts.feel(b,a,w?18:6,'agreed')}
 else if(k==='ally'){if(Pacts.war(a,b)||Pacts.allyOf(a)!==undefined||Pacts.allyOf(b)!==undefined)return;Pacts.make('ally',a,b);Pacts.feel(a,b,12,'agreed');Pacts.feel(b,a,12,'agreed')}
 else if(k==='terms'){Pacts.make(Pacts.war(a,b)&&enough(a,b)?'truce':'peace',a,b);seal(a,b,l.terms);Pacts.feel(a,b,18,'agreed');Pacts.feel(b,a,18,'agreed');if(l.terms.c>0||l.terms.i>0)Pacts.feel(b,a,5,'terms');if(l.terms.c<0||l.terms.i<0)Pacts.feel(a,b,5,'terms')}
 else if(k==='demand'){Pacts.make('tribute',b,a,sum);Pacts.feel(b,a,-15,'demand');Pacts.feel(a,b,5,'tribute')}
 else if(k==='offer'){Pacts.make('tribute',a,b,sum);Pacts.feel(b,a,8,'tribute')}
 else if(k==='visit'&&a!==YOU)journey(a,b,l.why);
 else if(k==='invite')journey(b,a)}
// a letter that wants no answer has been read
function done(l){const{from:a,to:b,kind:k}=l;if(l.coins)into(b,l.coins);l.coins=0;if(l.iron)metal(b,l.iron);l.iron=0;if(moot(l)&&k!=='pay')return;
 if(k==='gift'){Pacts.note('gift',a,b,{s:l.sum});Pacts.feel(b,a,Math.min(30,8+l.sum/8),'gift')}else if(k==='war')Pacts.make('war',a,b);else if(k==='pay')Pacts.feel(b,a,2,'tribute');else if(k==='end')Pacts.end('peace',a,b);else if(k==='stop'||k==='free')Pacts.end('dues',a,b);else if(k==='endtrade')Pacts.end('trade',a,b);else if(k==='endally')Pacts.end('ally',a,b);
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
function send(l,wait){if(l.from===l.to||!Pacts.alive(l.from)||!Pacts.alive(l.to))return false;mark(l);if(wait){later.push([wait,l]);return true}C[l.from].queue.push(l);if(l.from!==YOU&&l.to===YOU)wrote=0;return true}
const camps=c=>h.camps().filter(q=>(q.x>176)===(c.x>176));
function setOff(c){const l=c.queue[0];if(!l)return;
 // it waited too long, and there is no sense in sending it now
 const old=moot(l);if(old&&!(l.kind==='pay'&&!Pacts.war(l.from,l.to))){c.queue.shift();if(l.from===YOU&&l.kind!=='pay')h.log(`${l.kind==='deliver'?'What you promised':'Your letter to'} ${LORD[l.to]} was never sent. ${stale(old,l.to)}`,'b');return}if(l.kind==='pay'){const n=l.from===YOU?l.sum:Math.min(l.sum,Math.floor(wealth(l.from)/3));
  // not enough to pay with: one warning, and after that the agreement is broken
  if((l.from===YOU?wealth(YOU):n)<l.sum*(l.from===YOU?1:.6)){c.queue.shift();return short(l)}l.coins=out(l.from,n);const q=Pacts.due(l.from,l.to);if(q){q.late=0;if(q.ends)Pacts.n.dues.splice(Pacts.n.dues.indexOf(q),1)}}
 else if(l.kind==='deliver'){l.coins=l.sum?out(l.from,Math.min(l.sum,Math.floor(wealth(l.from)))):0;l.iron=Math.min(l.bars||0,iron(l.from));if(l.iron)metal(l.from,-l.iron);if(l.coins<l.sum*.6||l.iron<(l.bars||0)*.6){Pacts.broke(l.from,l.to);if(l.from===YOU)h.log(`You could not send ${LORD[l.to]} what you promised. That counts as a broken word.`,'r')}}
 else if(l.kind==='gift'){const n=l.paid?l.sum:out(l.from,Math.min(l.sum,Math.floor(wealth(l.from)/3)));if(n<10){c.queue.shift();return}l.coins=l.sum=n}
 c.queue.shift();c.bag=l;c.st='go';c.way=null;c.t=0;c.off=0;const to=door(l.to),far=dist(c,to);c.trap=far>150&&R()<ROB[camps(c).length?1:0]+(l.coins?.05:0)?.35+R()*.3:0;c.far=far;
 if(l.from===YOU)h.log(`${first(c.f)} rides for ${town(seat(l.to))} with ${l.kind==='pay'?coins(l.coins)+' in tribute':l.kind==='deliver'?'what you promised':'your letter'}.`,'b')}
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
  if(c.t>WAIT){h.log(`The courier from ${town(seat(l.from))} could wait no longer, and has gone home without an answer.`,'r');const old=moot(l);if(!old)Pacts.feel(l.from,YOU,-3,'unheard');if(!REPLY[l.kind])done(l);else l.back=null;if(l.kind==='help'&&!old&&h.called)h.called(l,'');c.st='back';c.way=null;return}
  // you walked off: they come after you
  if(!p.talking&&dist(c,p)>16){c.st='go';c.way=null}return}
 if(c.st==='back'){const own=l&&l.from===YOU&&!l.shown&&(l.back||c.lost||c.off),to=own?p:post(c.o);if(own&&(p.fight||p.afloat)&&dist(c,p)<30){c.v=0;return}
  if(Q.travel(c,to,own&&dist(c,p)<90?13:PACE,dt,own?2.6:1.4))own?(c.st='tell',c.t=0,hail(c)):home(c);return}
 if(c.st==='tell'){if(c.t>WAIT){told(c);return}if(!p.talking&&dist(c,p)>16){c.st='back';c.way=null}return}
 if(c.st==='held')held(c,dt,quiet)}
// home again: the ruler who wrote it reads the answer
function home(c){const l=c.bag;c.bag=null;c.st='home';c.at='';c.v=0;if(!l){c.lost=0;return}
 if(c.lost){if(l.kind==='pay')again(l);else if(l.from!==YOU&&REPLY[l.kind]&&R()<.6)send({...l,back:undefined,coins:0},DAY*.2)}
 else if(l.back&&l.from!==YOU&&(l.back.moot||moot(l))){if(l.to===YOU&&l.back.yes)h.log(`Your answer has reached ${LORD[l.from]}, too late to change anything. ${stale(moot(l)||l.back.moot,l.from)}`,'b')}
 else if(l.back&&l.from!==YOU){const fought=Pacts.war(l.from,l.to);settle(l,l.back);if(l.to!==YOU&&l.back.yes&&(l.kind==='pledge'||l.kind==='peace'&&!(fought&&!Pacts.peace(l.from,l.to))||l.kind==='terms'&&Pacts.peace(l.from,l.to)||l.kind==='demand'||l.kind==='offer')&&h.rules())h.log(l.kind==='pledge'?`Travellers say that ${LORD[l.from]} and ${LORD[l.to]} have promised not to attack each other.`:l.kind==='peace'||l.kind==='terms'?`Travellers say that ${LORD[l.from]} and ${LORD[l.to]} have made peace.`:`Travellers say that ${LORD[l.kind==='demand'?l.to:l.from]} is paying tribute to ${LORD[l.kind==='demand'?l.from:l.to]}.`,'b')
  else if(l.to===YOU&&l.back.yes&&l.kind!=='visit')h.log(`Your answer has reached ${LORD[l.from]}. ${l.kind==='peace'||l.kind==='terms'?'The war is over':l.kind==='pledge'?'You have promised not to attack each other':l.kind==='ally'?'You stand together now':l.kind==='trade'?'Your towns trade with each other':'It is agreed'}.`,'g')}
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
function taken(c){const l=c.bag;c.st='back';c.way=null;c.camp=null;c.lost=1;c.trap=0;if(l){l.iron=0;lose(l.coins||0);l.gone=l.coins;l.coins=0;l.back=null}if(near(c,160)&&!h.hero().away)h.log('The bandits are off with the courier’s bag.','r')}
function saved(c){const l=c.bag;c.camp=null;c.trap=0;c.st='go';c.way=null;said(c,'I thought that was the end of me. Thank you!');if(l&&l.from!==YOU){Pacts.feel(l.from,YOU,10,'rescue');if(l.to!==YOU)Pacts.feel(l.to,YOU,5,'rescue');h.log(`You have saved the courier of ${LORD[l.from]}, who will hear of it.`,'g')}else h.log('Your courier is safe, and rides on.','g')}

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
 // old news by the time it was read
 const old=moot(l);if(old){const s=text(l);if(REPLY[l.kind])l.back=null;else done(l);c.st='back';c.way=null;h.save();h.ui();return h.say(`“${s}” That was written before things changed. ${stale(old,l.from)}`,[['Then there is nothing to answer.',()=>{h.close()}]])}
 if(!REPLY[l.kind]){const s=text(l),n=l.coins;done(l);c.st='back';c.way=null;h.save();h.ui();return h.say(`“${s}”`,[[n?`Thank you. The coins go into the purse.`:'I have read it.',()=>{h.close()}]])}
 const reply=yes=>()=>{l.back={yes};c.st='back';c.way=null;h.save();h.say(yes?'I will tell them you agree. It holds as soon as I am home.':'I will tell them. In kinder words, perhaps.',[END])};
 const Y={peace:['Tell them the war is over.','Tell them we fight on.'],pledge:['Tell them they have my promise.','Tell them I promise nothing.'],terms:['Tell them I accept their terms.','Tell them I refuse their terms.'],demand:['Tell them I will pay.','Tell them they get nothing.'],offer:['Tell them I will take the coins.','Tell them I do not want their coins.'],trade:['Tell them their traders are welcome.','Tell them we do not need their traders.'],ally:['Tell them we stand together.','Tell them I cannot promise that.'],visit:['Tell them to come.','Tell them not to come.']}[l.kind]||['Tell them yes.','Tell them no.'],o=[...(l.kind==='demand'&&wealth(YOU)<l.sum?[]:[[Y[0],reply(true)]]),[Y[1],reply(false)]];
 if(l.kind==='help'){const say=(w,t)=>()=>{l.back={yes:w!=='no'};c.st='back';c.way=null;h.called(l,w);h.save();h.say(t,[END])},n=h.spare();h.called(l,'');return h.say(`“${text(l)}”`,[['Tell them I will come myself.',say('come',`Then ride hard. ${cap(town(l.t))} is waiting for you.`)],...(n?[[`Tell them I am sending ${n===1?'a guard':n+' of my guards'}.`,say('send','I will tell them to look out for your colours.')]]:[]),['Tell them I cannot help this time.',say('no','I will tell them. They will not like it, but it is better than silence.')],['Wait here while I think.',0]])}
 if(l.kind==='terms')o.push(['Write back with other terms.',()=>{l.back={yes:false,talk:1};c.st='back';c.way=null;draft(l.from,{by:'post2'},flip(l.terms))}]);
 if(l.kind==='demand')o.push(['I will come and talk about it myself.',()=>{l.back=null;c.st='back';c.way=null;h.say('I will say you are coming. Do not leave it too long.',[END])}]);
 h.say(`“${text(l)}”`,[...o,['Wait here while I think.',0]])}
// your own courier has come back
const cap=s=>s[0].toUpperCase()+s.slice(1);
function told(c){const l=c.bag,r=l&&l.back;if(!l){c.st='home';return''}l.shown=1;let s;
 if(c.lost){s=`I was robbed on the road. ${l.gone?`They took the ${coins(l.gone)}.`:'They took your letter.'} I am sorry.${l.kind==='pay'?' We will have to send it again.':''}`;if(l.kind==='pay')again(l)}
 else if(c.off)s=`There is nobody left in ${town(seat(l.to))} to give it to. Somebody else rules there now.`;
 else if(moot(l)||r&&r.moot){s=`I have the answer from ${LORD[l.to]}, but it is worth nothing now. ${stale(moot(l)||r.moot,l.to)}`;l.back=null}
 else{settle(l,r);s=`${LORD[l.to]} writes: “${answer(l,r)}”`}
 c.lost=0;c.off=0;c.bag=null;c.st='back';c.way=null;h.save();h.ui();return s}
function report(c){const l=c.bag,r=l.back,s=told(c),o=[];if(l.back&&r.counter&&wealth(YOU)>=r.counter)o.push([`Tell them I will pay ${r.counter} coins every second day.`,()=>{send({from:YOU,to:l.to,kind:'offer',sum:r.counter,sure:1});h.say('Back on the road, then.',[END])}]);if(l.back&&r.terms)o.push(...reply(l.to,r.terms,{by:'post2'}));h.say(s,[...o,END])}
// their own terms, for you to take or to change. t is written from your side
const reply=(o,t,ctx)=>[['Those terms are fair. Agreed.',()=>{if(ctx.face){settle({from:YOU,to:o,kind:'terms',terms:t},{yes:true},true);h.save();h.ui();return h.say(any(...YES.terms),ends(o))}send({from:YOU,to:o,kind:'terms',terms:t,sure:1});h.save();h.say('Back on the road, then.',[END])}],['Let me change something.',()=>draft(o,ctx,t)]];

// ---- what you can put to another ruler. ctx: {face:true} in front of them, or {by: who writes it down}
const STAND=v=>v>35?'thinks well of you':v>10?'is friendly enough':v>-10?'has no strong feelings about you':v>-40?'does not much like you':'cannot stand you';
// what each of them is called when you say it, in the situation you are in
const SAY={peace:()=>'Let us end this war.',terms:()=>'Let us talk about terms for a peace.',pledge:s=>s==='sore'?'Let there be no more fighting between us.':s==='pledge'?'Let us renew our promise not to attack each other.':'Let us promise not to attack each other.',
 demand:s=>s==='war'?'Pay me tribute, and the war is over.':'Pay me tribute, and I will leave you alone.',offer:s=>s==='war'?'I will pay you to end this war.':'I will pay you to leave us alone.',invite:s=>s==='war'?'Come and talk to me about ending this war.':'Come and visit me.',trade:()=>'Let our towns trade with each other.',ally:()=>'Let us be allies.',gift:()=>'I have a gift for you.',
 endally:()=>'I can no longer be your ally.',end:()=>'I take back my promise not to attack you.',stop:()=>'I will not pay you tribute any longer.',free:()=>'You need not pay me tribute any longer.',endtrade:()=>'I am ending our trade agreement.',war:()=>'This means war between us.'};
function matters(o,ctx){const back=()=>table(o,ctx),put=(kind,sum=0)=>()=>propose({from:YOU,to:o,kind,sum},ctx,back),l=[],m=may(YOU,o),s=sit(YOU,o),many=(q,sums,kind)=>()=>h.say(q,[...sums.map(n=>[`${plan(n)}.`,put(kind,n)]),['Something else.',back]]),add=(k,f)=>{if(m[k]&&(ctx.face||!waiting(o,k)))l.push([SAY[k](s),f||put(k)])};
 add('peace');add('terms',()=>draft(o,ctx,NONE()));add('pledge');add('trade');add('ally');add('demand',many('How much would you ask for?',SUMS,'demand'));add('offer',many('How much would you offer?',SUMS.filter(n=>wealth(YOU)>=n),'offer'));
 const rich=GIFTS.filter(n=>h.count('coins')>=n);if(rich.length)add('gift',()=>h.say('How many coins? They come out of your own pack.',[...rich.map(n=>[`${coins(n)}.`,()=>propose({from:YOU,to:o,kind:'gift',sum:n,paid:1},ctx,back)]),['Something else.',back]]));
 if(!ctx.face)add('invite');if(s!=='war')for(const k in MORE){const t=MORE[k].label(o,ctx);if(t&&(ctx.face||!waiting(o,k)))l.push([t,put(k)])}
 add('endally');add('end');add('stop');add('free');add('endtrade');
 add('war',()=>h.say(ctx.face?`Weigh that word before you say it. ${costs(o)}`:`War is a heavy word to put on paper. ${costs(o)}`,[['It is war.',put('war')],['Something else.',back]]));return l}
// what a war would cost, said before it is declared
const costs=o=>{const a=[];if(Pacts.allied(YOU,o))a.push('the alliance');else if(Pacts.peace(YOU,o)&&!Pacts.due(YOU,o)&&!Pacts.due(o,YOU))a.push('the promise not to attack');if(Pacts.trading(YOU,o))a.push('the trade');if(Pacts.due(YOU,o)||Pacts.due(o,YOU))a.push('the tribute');const x=others().filter(x=>x!==o&&(Pacts.peace(x,o)||Pacts.trade(x,o))),many=a.length>1;
 return`${a.length?`It ends ${many?a.slice(0,-1).join(', ')+' and '+a.at(-1):a[0]} between you${Pacts.bound(YOU,o)?', and others will trust your word less':''}. `:''}${LORD[o]} will be far quicker to march on you, and it lasts until you both agree to peace.${x.length?` ${x.map(q=>LORD[q]).join(' and ')} will not like it either.`:''} ${reason(YOU,o)?`You have a reason that the others will accept: ${reason(YOU,o)}.`:'You have no reason that the others would accept, and they will hold it against you.'}`};
// a good reason for a to make war on b, in words
const CAUSE={broke:(a,b)=>`${b} broke a promise to ${a}`,raid:(a,b)=>`${b} attacked ${a} not long ago`,robbed:(a,b)=>`${b} robbed the people of ${a}`,claim:(a,b)=>`${b} ${b==='you'?'hold':'holds'} a town that belongs to ${a}`,ally:(a,b)=>`${b} made war on an ally of ${a}`,bully:(a,b)=>`${b} started a war for no good reason`};
const reason=(a,b)=>{const l=Pacts.cause(a,b);return l.length?CAUSE[l[0]](a===YOU?'you':LORD[a],b===YOU?'you':LORD[b]):''};
// how a ruler listens to you, and what whoever writes your letters reminds you of. pays: they pay you
const LISTEN={none:['Go on, then. One ruler to another.','I am listening. So are the walls, so be brief.','Speak plainly. It saves time.'],war:['We are at war, you and I. So choose your words with care.','I have soldiers in the field because of you. What is it that you want?'],ally:['Go on. Between allies nothing has to be wrapped up nicely.','Say it. If it is trouble, it is trouble for both of us.'],
 pays:['You have my coins already. What else can there be?','If this is about the tribute, it is on its way.'],paid:['As long as your coins come I have time for you. Go on.','You pay on time, so I will listen on time.'],sore:['There has been fighting between us, and I have not forgotten it. Go on.','The last time our people met it was with swords. Let us try words, then.'],pledge:['There is a promise between us, so sit down. What is it?','Neither of us is going to be marched on today. That makes talking easier.']};
const TELLS={none:'You have promised each other nothing so far.',war:'You are at war with them.',ally:'They are your ally.',pays:'They pay you tribute.',paid:'You pay them tribute.',sore:'There was fighting between you not long ago.',pledge:'You have promised not to attack each other.'};
function table(o,ctx){const p=power(YOU)/power(o),q=sit(o,YOU),s=ctx.face?any(...LISTEN[q]||LISTEN.none):`What shall I write to ${LORD[o]}? ${TELLS[q]} People say ${LORD[o]} ${STAND(Pacts.view(o,YOU))}, and that ${p>1.3?'you have the stronger soldiers':p<.75?'their soldiers are stronger than yours':'your soldiers are about as many as theirs'}.`;
 h.say(s,[...matters(o,ctx),...(ctx.face&&guest(o)?ends(o).slice(0,1):[]),['Never mind.',()=>ctx.face?h.say('As you like.',ends(o)):h.say('Then the ink stays in the pot.',[END])]])}
function propose(l,ctx,back){mark(l);if(ctx.face){if(l.kind==='gift'){h.take('coins',l.sum);l.coins=l.sum;done(l);h.save();return h.say('That is kind of you. I shall remember it.',[['Something else.',back],...ends(l.to)])}
  if(!REPLY[l.kind]){done(l);h.save();h.ui();return h.say(l.kind==='war'?any('Then get out of my hall while I still remember my manners.','So be it. You had the courage to say it to my face. My soldiers will not be gentler for it.'):l.kind==='end'||l.kind==='endally'?'Said to my face, at least. So be it.':l.kind==='stop'?'Then I hope that your soldiers are worth what you are saving.':l.kind==='free'?'I did not expect that. Thank you. I mean it.':'A pity. My traders will be sorry.',[['Something else.',back],...ends(l.to)])}
  const key=l.kind+l.sum+(l.terms?JSON.stringify(l.terms):''),m=asked[l.to]||(asked[l.to]={});if(m[key]>clock)return h.say('You have had my answer to that. Ask me again another day.',[['Something else.',back],...ends(l.to)]);
  const r=judge(l,true);settle(l,r,true);if(!r.yes)m[key]=clock+DAY*.5;h.save();h.ui();const o=[];if(r.terms)o.push(...reply(l.to,r.terms,ctx));if(r.counter&&wealth(YOU)>=r.counter)o.push([`Agreed. ${plan(r.counter)}.`,()=>{settle({from:YOU,to:l.to,kind:'offer',sum:r.counter},{yes:true});h.save();h.ui();h.say(any(...YES.offer),ends(l.to))}]);return h.say(answer(l,r),[...o,['Something else.',back],...ends(l.to)])}
 const fee=ctx.by==='quill'?FEE:0;l.fine=ctx.by==='quill'?1:0;const need=fee+(l.kind==='gift'?l.sum:0);
 h.say(`“${text(l)}” ${fee?`Shall I seal it? That is ${coins(fee)}.`:'Shall I send it?'}`,[['Send it.',()=>{if(h.count('coins')<need)return h.say(`That comes to ${coins(need)}, and you are short.`,[END]);if(need)h.take('coins',need);if(fee){const e=h.econ(),f=h.life().folk.find(f=>f.id==='quill');e.give&&f?e.give(f,fee):e.spent('quill',fee)}const c=C[YOU],off=c.st!=='home'||c.queue.length;send(l);h.save();h.say(off?`Sealed. ${first(c.f||COURIERS[2])} is out on the road, and will take it next.`:`Sealed. ${first(c.f||COURIERS[2])} is getting on the horse. You will have your answer when they are back.`,[END])}],['Write something else.',back],END])}
// putting terms together, one thing at a time
function draft(o,ctx,t){t={...t,g:[...t.g],r:[...t.r]};const again=()=>draft(o,ctx,t),set=(k,v)=>()=>{t[k]=v;again()},pick=(say_,k,l,word)=>()=>h.say(say_,[...l.filter(v=>v<0||(k==='c'?wealth(YOU):iron(YOU))>=v).map(v=>[v?`${v>0?'I send':'They send'} ${word(Math.abs(v))}.`:'Leave it out.',set(k,v)])]);
 const own=[0,1,3].filter(q=>Realm.owner(q)===YOU&&q===o),theirs=[0,1,2,3].filter(q=>Realm.owner(q)===o&&q!==o&&(q===2||q===YOU)),o_=[];
 o_.push([t.c?'Change the coins.':'Add coins.',pick('How many coins? Yours come out of your town’s purse.','c',[50,100,200,-50,-100,-200,0],coins)]);
 o_.push([t.i?'Change the iron.':'Add iron.',pick('How much iron? Yours comes out of the defence chest.','i',[5,10,-5,-10,0],bars)]);
 for(const q of own)o_.push([t.g.includes(q)?`Keep ${town(q)} after all.`:`Give ${town(q)} back.`,set('g',t.g.includes(q)?[]:[q])]);for(const q of theirs)o_.push([t.r.includes(q)?`Leave ${town(q)} out of it.`:`Ask for ${town(q)} back.`,set('r',t.r.includes(q)?t.r.filter(x=>x!==q):[...t.r,q])]);
 o_.push([t.tr?'Leave trade out of it.':'Add trade between our towns.',set('tr',t.tr?0:1)]);
 h.say(`${ctx.face?'And what are your terms? So far I hear this:':'So far it says:'} “${spell(t)}”`,[[ctx.face?'Those are my terms.':'That is what it should say.',()=>propose({from:YOU,to:o,kind:'terms',sum:0,terms:t},ctx,()=>table(o,ctx))],...o_,['Never mind the terms.',()=>table(o,ctx)]])}
let asked={};
// a ruler who has come to see you. They stay until they are told that everything is settled, and then ride home
const guest=o=>{const q=h.retinue().trip;return q&&q.o===o&&q.host===YOU&&q.st==='stay'&&!q.done?q:null};
function settled(o){const q=guest(o);if(!q)return h.say('Good day to you.',[END]);const go=t=>{q.done=1;q.met=q.why?0:1;h.save();h.say(t,[END])};
 if(q.why)return h.say('Already? You have not heard what I came for.',[['Then tell me.',()=>{q.met=1;visitor(o,q)}],['Another time. Ride home safely.',()=>go('A long ride for a short welcome. As you like.')]]);go(any('Then I will not keep the horses waiting. Good day to you.','Good. My own hall will be wondering where I am. Until next time.'))}
const ends=o=>guest(o)?[['We are done here. You can head home, and ride safely.',()=>settled(o)],END]:[END];
// what a courier says first
for(const c of C){const id=COURIERS[c.o].id,plain=HELLO[id];HELLO[id]=()=>{const l=c.bag;return c.st==='tell'?'There you are. I have been looking all over for you.':l&&c.st==='wait'&&l.to===YOU?`A letter for you, from ${LORD[l.from]}. ${moot(l)?'It has been overtaken by events, I think.':REPLY[l.kind]?'I am to wait for an answer.':'No answer needed, they said.'}`:l&&c.st==='go'?'Walk with me if you must, but I cannot stop for long.':plain()};HELLO[id].firm=()=>c.bag&&c.st!=='home'}
// and what a ruler says first, at home. Nobody at war with you, or allied to you, greets you like a stranger
const MEET={war:['You have some nerve to stand there, with a war on between us.','We are at war. Say what you came to say, and then go.'],ally:['A friend of this house. Come in, come in.','My ally. I am always glad to see your colours on the road, and not somebody else’s.'],pays:['Your coins are on the road, if you came to count them.','What do you want now? I pay you, do I not?'],paid:['You have been paying what you promised. I have noticed.'],sore:['It is a strange time for a visit. The swords have hardly been cleaned.','The dust has not settled yet, and here you are.'],pledge:['Nobody is marching on anybody. I could get used to that.']};
let mean=0;// the last greeting was about how things stand, and titles.js leaves it as it is
const greet=(o,plain)=>{mean=0;if(!h.rules()||!Pacts.alive(o)||Realm.owner(o)!==o)return plain();const s=sit(o,YOU),l=MEET[s];const say=l&&(s==='war'||s==='sore'||R()<.6)?any(...l):s==='none'&&Pacts.view(o,YOU)<-40&&R()<.6?any('You. I had hoped it was somebody else.','I did not ask you to come. But here you are.'):'';mean=say?1:0;return say||plain()};
// somebody who types a question of their own gets an answer from a ruler who knows how things stand
const KNOWS={war:'You are at war with the newcomer, who rules a town as you do.',ally:'The newcomer, who rules a town as you do, is your ally.',pays:'You pay the newcomer tribute, and you do not like it.',paid:'The newcomer pays you tribute.',sore:'Your soldiers and the newcomer’s have fought not long ago.',pledge:'You and the newcomer have promised not to attack each other for some days.',none:'You and the newcomer, who rules a town as you do, are not at war, and have promised each other nothing.'};
for(const o in RULERS){const id=RULERS[o],bio=BIO[id];Object.defineProperty(BIO,id,{configurable:true,enumerable:true,get(){try{if(!h.rules()||!Pacts.alive(+o))return bio;const x=Pacts.rulers().filter(q=>q!==+o&&q!==YOU);return`${bio} ${KNOWS[sit(+o,YOU)]}${Pacts.trade(+o,YOU)?' Your towns trade with each other.':''} You think of the newcomer like this: ${STAND(Pacts.view(+o,YOU))}.${x.map(q=>Pacts.war(+o,q)?` You are at war with ${LORD[q]}.`:Pacts.allied(+o,q)?` ${LORD[q]} is your ally.`:'').join('')} Speak in a way that fits this, and agree to nothing: agreements are made with the choices on the screen.`}catch(e){return bio}}})}
for(const o in RULERS){const id=RULERS[o],plain=HELLO[id];HELLO[id]=()=>{const q=guest(+o);if(q)mean=1;return!q?greet(+o,plain):Pacts.war(+o,YOU)?'I rode here on your word that nobody would touch us. Let us make use of that.':q.why?any('There you are. It was a long ride, and I came to talk to you.','I have been warming my hands. Shall we get to it?'):any('Was there anything else, or are we done?','You keep a warm house. Is there more to settle?')};HELLO[id].firm=()=>mean}
const others=()=>Pacts.rulers().filter(o=>o!==YOU),rulerOf=id=>({aldwin:0,torvald:1,kaveh:3})[id];
const write=by=>()=>h.say(by==='quill'?`I write what people mean, not what they say. ${coins(FEE)} a letter, and your courier does the riding. Who is it for?`:'I can put it on paper. It will not be pretty: Ambrose has the hand for that. Who is it for?',[...others().map(o=>[`${LORD[o]}, who rules ${lands(o)}.`,()=>table(o,{by})]),END]);
// what somebody has to say about all this, added to whatever else they offer
function offers(id){const c=C.find(c=>c.f&&c.f.id===id);if(c){const l=c.bag;if(!l||c.st==='home')return c.o===YOU?[['I have a letter for you to take.',write('post2')]]:[];
  if(c.st==='wait'&&l.to===YOU)return[['Let me read it.',()=>read(c)]];if(c.st==='tell')return[['What did they say?',()=>report(c)]];
  if(l.from!==YOU&&l.to!==YOU&&!l.nosy)return[['Who is that letter for?',()=>h.say(`For ${LORD[l.to]}, from ${LORD[l.from]}. It is sealed, before you ask.`,[[`${coins(BRIBE)} says the seal is loose.`,()=>bribe(l)],['Ride safely.',0]])]];return[]}
 const o=rulerOf(id);if(o!==undefined&&Pacts.alive(o)&&Realm.owner(o)===o&&h.rules()){const q=guest(o),at=!!q;return[[at&&q.why?'What brings you here?':'Let us talk, one ruler to another.',()=>{if(at)q.met=1;at&&q.why?visitor(o,q):table(o,{face:true})}],...(at?ends(o).slice(0,1):[])]}
 if(h.rules()&&others().length&&(id==='quill'||id==='godric'))return[[id==='quill'?'I need a letter written to another ruler.':'I want to send word to another ruler.',write(id)]];return[]}
function bribe(l){if(h.count('coins')<BRIBE)return h.say('And your purse is empty, by the look of it.',[END]);l.nosy=1;if(R()<.4){Pacts.feel(l.from,YOU,-6,'nosy');return h.say('Keep your coins. I will have to tell them that you asked.',[END])}
 h.take('coins',BRIBE);const f=C[l.from].f,e=h.econ();e.give&&f?e.give(f,BRIBE):e.spent(f?f.id:'',BRIBE);h.say(`Would you look at that, it came open. “${text(l)}”`,[['I never saw it.',0]])}
// a ruler has come to see you about something
function visitor(o,q){const l={from:o,to:YOU,...q.why};q.why=null;const old=moot(l);if(old)return h.say(`I had a speech ready for the whole ride, and now there is no need for it. ${stale(old,o).replace(LORD[o],'I').replace('of you','of us')} Still, I am here.`,[['Then let us talk about something else.',()=>table(o,{face:true})],...ends(o)]);const yes=()=>{settle(l,{yes:true},true);h.save();h.ui();h.say(any('Good. It was worth the ride.','Then we understand each other.'),[['Something else.',()=>table(o,{face:true})],...ends(o)])},no=()=>{settle(l,{yes:false},true);h.save();h.say('A pity. Well. The road is no shorter for it.',[['Something else.',()=>table(o,{face:true})],...ends(o)])};
 h.say(BODY[l.kind](l),[['Agreed.',yes],['No.',no],['Let us talk about something else.',()=>table(o,{face:true})]])}

// ---- what the other rulers want, a little at a time. l: a letter, or nothing
// two of the others may have an understanding, but never all of them: somebody has to stay dangerous
const enough=(a,b)=>a!==YOU&&b!==YOU&&others().some(x=>x!==a&&x!==b&&(Pacts.peace(a,x)||Pacts.peace(b,x)));
function want(o,to){const v=Pacts.view(o,to),p=power(o)/power(to),peace=Pacts.peace(o,to),tied=Pacts.due(o,to)||Pacts.due(to,o),L=(kind,sum=0)=>({from:o,to,kind,sum}),b=NATURE[o].bold/100;
 const at=Pacts.war(o,to);if(at){const lost=at.w[to]-at.w[o];const T=q=>({...L('terms'),terms:{...NONE(),...q}}),back=Realm.owner(o)===to&&o!==to?[o]:[];if(at.d>1&&R()<at.d*.08+lost*.25+(p<.7?.3:0)){const c=lost>0||p<.7?Math.min(p<.6?200:100,Math.floor(wealth(o)*.4/50)*50):0;return c||back.length||R()<.5?T({c:back.length?Math.max(c,50):c,r:back}):L('peace')}return at.d>1&&(p>1.5||lost<-1)&&R()<.3?T({c:-(p>2.2?200:100),r:back}):null}
 // friends who trust each other stand together, and one ally is enough for anybody
 const none=Pacts.allyOf(o)===undefined&&Pacts.allyOf(to)===undefined;if(peace&&!tied&&none&&v>30&&Pacts.word(o,to)>=58&&!enough(o,to)&&R()<.5)return L('ally');
 if(Pacts.allied(o,to)){if(v<0&&R()<.6)return L('endally');return v>15&&wealth(o)>300&&R()<.3?L('gift',SUMS[0]):null}
 // somebody who goes about starting wars for nothing makes the others stand up to them
 if(!peace&&!tied&&p>.6&&Pacts.blamed(to)&&R()<.35&&!Pacts.rulers().some(x=>Pacts.war(o,x))&&Pacts.rulers().some(y=>y!==o&&Pacts.war(to,y)&&Pacts.view(o,y)>v+10))return L('war');
 // hatred and a strong army make a war. Never two at once
 if(!peace&&!tied&&v<-50+b*60+(Pacts.cause(o,to).length?12:0)&&p>.95&&R()<.45&&!Pacts.rulers().some(x=>Pacts.war(o,x)))return L('war');
 if(peace&&!tied&&v<-60&&p>1.3&&R()<.3)return L('betray');
 if(peace&&!tied&&v<-45&&p>1.1)return L('end');
 if(peace&&!tied&&Pacts.left(o,to)<1.6&&v>8&&R()<.6)return L('pledge');
 if(!peace&&!tied&&p>1.5-b&&v<12&&R()<.6)return L('demand',p>2.2?SUMS[1]:SUMS[0]);
 if(!peace&&!tied&&p<.7&&R()<.7)return v<-15?L('offer',SUMS[0]):enough(o,to)?null:L('pledge');
 if(!Pacts.trading(o,to)&&v>-5&&!Pacts.sore(o,to))return L('trade');
 if(!peace&&v>-10&&R()<.35&&!enough(o,to))return L('pledge');
 if(v>22&&R()<.55&&h.retinue().can(o))return{...L('visit'),why:peace||tied||enough(o,to)?null:{kind:'pledge',sum:0}};
 if(v>15&&wealth(o)>250)return L('gift',SUMS[0]);return null}
function council(){think=DAY*(.3+R()*.35);wrote++;const l=others(),o=l[R()*l.length|0];if(o===undefined||C[o].st!=='home'||C[o].queue.length)return;const q=Pacts.rulers().filter(x=>x!==o);
 // you hear from somebody about once a day, not more
 let to=wrote>=3&&q.includes(YOU)?YOU:q.filter(x=>x!==YOU)[R()*q.filter(x=>x!==YOU).length|0];if(to===undefined&&wrote>=2)to=q[0];if(to===undefined)return;const w=want(o,to);if(w)send(w)}
Pacts.on(e=>{if(!ready)return;
 if(e.kind==='ally'){if(e.a===YOU||e.b===YOU){const x=e.a===YOU?e.b:e.a;h.banner('Allies',`You and ${LORD[x]} stand together`,4);h.chime();h.log(`${LORD[x]} is your ally. They send guards when you are attacked, and expect the same from you.`,'g')}else if(h.rules())h.log(`Travellers say that ${LORD[e.a]} and ${LORD[e.b]} have become allies.`,'b')}
 if(e.kind==='war'){const me=e.a===YOU?e.b:e.b===YOU?e.a:null;if(me!==null){h.banner(`War with ${LORD[me]}`,e.a===YOU?'You have declared it':'They have declared it',4.5);h.chime();h.log(e.a===YOU?`You are at war with ${LORD[me]}. It lasts until you both agree to peace.`:`${LORD[me]} is at war with you. Fill your guard posts, or start peace talks from the Relations tab.`,'r')}else if(h.rules())h.log(`Travellers say that ${LORD[e.a]} has declared war on ${LORD[e.b]}${reason(e.a,e.b)?`, because ${reason(e.a,e.b)}`:', for no good reason'}.`,'b')}
 if(e.kind==='truce'&&h.rules())h.log(`Travellers say that the war between ${LORD[e.a]} and ${LORD[e.b]} is over. They have not made friends.`,'b');
 if(e.kind==='broke'){for(const x of Pacts.rulers())if(x!==e.a&&x!==e.b)send({from:e.b,to:x,kind:'news',about:e.a},20);if(e.a===YOU)h.log(`You have broken your word to ${LORD[e.b]}. Their courier will see that the others hear of it.`,'r')}
 if(e.kind==='lapsed'&&(e.a===YOU||e.b===YOU)&&h.rules())h.log(`The promise between you and ${LORD[e.a===YOU?e.b:e.a]} not to attack each other has run out.`,'b');h.ui()});

// ---- for the Relations tab. A letter you write yourself, for your own courier to take
const waiting=(o,kind)=>[C[YOU].bag,...C[YOU].queue].some(l=>l&&!l.shown&&l.from===YOU&&l.to===o&&(!kind||l.kind===kind));
function dispatch(o,kind,sum=0,terms){if(!h.rules()||!Pacts.alive(o)||o===YOU||waiting(o,kind)||!may(YOU,o)[kind])return false;const c=C[YOU],off=c.st!=='home'||c.queue.length;if(!send({from:YOU,to:o,kind,sum,...(terms?{terms}:{})}))return false;
 h.log(off?`${first(c.f||COURIERS[2])} is out on the road, and will take your letter to ${LORD[o]} next.`:`You write to ${LORD[o]}, and ${first(c.f||COURIERS[2])} gets on the horse.`,'b');h.save();h.ui();return true}
function road(){const c=C[YOU],b=c.bag,g=h.retinue().mine;return`${b&&c.st!=='home'?`${first(c.f||COURIERS[2])} is on the road with ${b.kind==='pay'?'a payment':'your letter'} ${c.st==='go'||c.st==='wait'?`to ${LORD[b.to]}`:'on the way back'}. `:''}${g.length?`${g.map(first).join(' and ')} ${g.length>1?'are':'is'} with you.`:''}`}
function marks(){const o=[];for(const c of C){if(c.st==='held')o.push({x:c.x,z:c.z,name:'A courier in trouble',c:'#ff7a2a'});else if(c.bag&&((c.bag.to===YOU&&(c.st==='go'||c.st==='wait'))||c.st==='tell'||c.o===YOU&&c.st==='back'))o.push({x:c.x,z:c.z,name:c.o===YOU?'Your courier':`Courier from ${LORD[c.bag.from]}`,c:'#e8d9a8'})}const q=h.retinue().trip;if(q&&q.host===YOU&&(q.st==='go'||q.st==='stay'))o.push({x:q.c.x,z:q.c.z,name:LORD[q.o],c:'#e8d9a8'});return o}

// ---- time
let slow=0;function clockwork(dt,quiet){Pacts.pass(dt);
 for(const q of[...Pacts.n.dues]){if(q.ends||(q.next-=dt)>0)continue;q.next=Pacts.EVERY*DAY;q.left--;send({from:q.from,to:q.to,kind:'pay',sum:q.sum});if(q.left<=0)q.ends=1}
 for(const q of[...later])if((q[0]-=dt)<=0){later.splice(later.indexOf(q),1);q[1].go?journey(...q[1].go):send(q[1])}
 const t=h.hour();if((think-=dt)<=0&&t>6.5&&t<19)council()}
const link=()=>{Pacts.link({DAY,player:()=>h.rules(),power});const e=h.econ();if(e.pot)e.pot('couriers',()=>C.reduce((s,c)=>s+(c.bag&&c.bag.coins||0)+c.queue.reduce((a,l)=>a+(l.kind==='gift'&&l.paid&&!l.coins?l.sum:0),0),0)+later.reduce((s,q)=>s+(q[1].paid&&!q[1].coins?q[1].sum:0),0))};
function update(dt){if(!ready){ready=true;link()}clock+=dt;if((slow-=dt)<0){slow=1;staff()}clockwork(dt);for(const c of C)if(c.f)drive(c,dt)}
// hours slept away. Couriers ride through them, and one who has found you waits until you are up
function pass(t){if(!ready)return;let k=Math.min(t,DAY);staff();const step=2;while(k>0){const d=Math.min(step,k);k-=d;clock+=d;clockwork(d,true);for(const c of C)if(c.f&&!(c.st==='wait'&&c.bag.to===YOU)&&c.st!=='tell')drive(c,d,true)}}
const slim=l=>l&&{from:l.from,to:l.to,kind:l.kind,sum:l.sum||0,coins:l.coins||0,...(l.on?{on:l.on}:{}),...(l.fine?{fine:1}:{}),...(l.paid?{paid:1}:{}),...(l.sure?{sure:1}:{}),...(l.about!==undefined?{about:l.about}:{}),...(l.why?{why:l.why}:{}),...(l.terms?{terms:l.terms}:{}),...(l.bars?{bars:l.bars}:{}),...(l.iron?{iron:l.iron}:{}),...(l.t!==undefined?{t:l.t}:{}),...(l.back?{back:l.back}:{}),...(l.shown?{shown:1}:{}),...(l.gone?{gone:l.gone}:{})};
const good=l=>{if(!l||![0,1,2,3].includes(l.from)||![0,1,2,3].includes(l.to)||l.from===l.to||!BODY[l.kind]||l.kind==='news'&&![0,1,2,3].includes(l.about))return null;const q=slim(l);if(!TELLS[q.on])delete q.on;/* in older games this was one and the same */if(q.kind==='peace'&&!q.on&&!Pacts.war(q.from,q.to))q.kind='pledge';q.sum=clamp(q.sum|0,0,1000);q.coins=clamp(q.coins|0,0,1000);if(q.back&&typeof q.back!=='object')delete q.back;if(l.kind==='terms'){q.terms=tidy(l.terms);if(!q.terms)return null}if(q.back&&q.back.terms){q.back={...q.back,terms:tidy(q.back.terms)};if(!q.back.terms)delete q.back.terms}q.bars=clamp(q.bars|0,0,50);q.iron=clamp(q.iron|0,0,50);if(l.kind==='help'&&(![0,1,2,3].includes(l.t)||![0,1,3].includes(l.about)))return null;return q};
const tidy=t=>{if(!t||typeof t!=='object')return null;const l=a=>Array.isArray(a)?a.filter(q=>[0,1,2,3].includes(q)).slice(0,3):[];return{c:clamp(t.c|0,-500,500),i:clamp(t.i|0,-50,50),g:l(t.g),r:l(t.r),tr:t.tr?1:0}};
function load(d,settled){for(const c of C){if(c.f)h.life().leave(c.f);Q.release(c);Object.assign(c,{f:null,st:'home',bag:null,queue:[],t:0,v:0,way:null,at:'',trap:0,camp:null,lost:0,off:0})}later=[];think=DAY*.35;wrote=0;asked={};const o=d&&typeof d==='object'?d:{};Pacts.load(o.pacts);ready=true;link();if(o.think>0)think=Math.min(+o.think,DAY);if(o.wrote>0)wrote=Math.min(o.wrote|0,9);
 if(Array.isArray(o.post))o.post.slice(0,4).forEach((q,i)=>{if(!q)return;const c=C[i],l=good(q.bag);c.queue=(Array.isArray(q.queue)?q.queue:[]).map(good).filter(Boolean).slice(0,8);if(l&&['go','wait','back','tell'].includes(q.st)){c.bag=l;c.st=q.st==='wait'?'go':q.st==='tell'?'back':q.st;c.x=+q.x||0;c.z=+q.z||0;c.lost=q.lost?1:0;c.off=q.off?1:0;c.far=1e9}});
 if(Array.isArray(o.later))for(const[t,l]of o.later.slice(0,12).filter(Array.isArray)){if(l&&Array.isArray(l.go)&&l.go[2]&&l.go[2].kind==='peace'&&!Pacts.war(l.go[0],l.go[1]))l.go[2].kind='pledge';if(l&&Array.isArray(l.go)&&[0,1,3].includes(l.go[0])&&[0,1,2,3].includes(l.go[1]))later.push([clamp(+t||60,1,DAY),{go:l.go}]);else{const q=good(l);if(q)later.push([clamp(+t||60,1,DAY),q])}}staff();const tr=o.trip;h.retinue().load(tr&&tr.why&&tr.why.kind==='peace'&&!Pacts.war(tr.o,tr.host)?{...tr,why:{...tr.why,kind:'pledge'}}:tr)}
// how far down the list of what E would do: whoever has something for you comes first, your own guards last
const press=f=>f.escort?1.6:C.some(c=>c.f===f&&(c.st==='tell'||c.st==='wait'&&c.bag.to===YOU))||(q=>q&&q.host===YOU&&q.st==='stay'&&f.id===q.party[0].id&&!q.met)(h.retinue().trip)?-1.6:.3;
const save=()=>({pacts:Pacts.save(),think:Math.round(think),wrote,post:C.map(c=>({st:c.st==='held'?'go':c.st,x:Math.round(c.x),z:Math.round(c.z),bag:slim(c.bag),queue:c.queue.map(slim),...(c.lost?{lost:1}:{}),...(c.off?{off:1}:{})})),later:later.map(([t,l])=>[Math.round(t),l.go?l:slim(l)]),trip:h.retinue().save()});
// a ruler on a journey has arrived, or is leaving again: called by retinue.js
function arrived(q){if(q.host===YOU){h.banner(LORD[q.o],'has come to see you',4);h.chime();h.log(`${LORD[q.o]} is waiting ${h.seats().up(q.t)?`in ${h.seats().NAME[q.t]}${q.t===2?'':' in '+town(q.t)}`:'in '+town(q.t)}, with two guards, and would like to talk to you.`,'b')}
 else if(Pacts.alive(q.host)){Pacts.note('visit',q.o,q.host);Pacts.feel(q.o,q.host,8,'visit');Pacts.feel(q.host,q.o,8,'visit');const w=want(q.o,q.host);if(w&&REPLY[w.kind]&&w.kind!=='visit'&&w.kind!=='demand')settle(w,judge(w,true),true)}}
const leaving=q=>{if(q.host===YOU){h.log(`${LORD[q.o]} is riding home.${q.met?'':q.done?' They did not get to say what they came for.':' You never came to talk.'}`,q.met?'b':'r');if(q.met)Pacts.note('visit',q.o,YOU);Pacts.feel(q.o,YOU,q.met?6:q.done?-4:-8,q.met?'visit':'slight')}};
const left=q=>{if(q.host===YOU)h.log(`${LORD[q.o]} has set out to see you, with two guards.`,'b')};
return{sit,may,moot,matters,REPLY,said:(l,r)=>answer(l,r),seat,reason,spell,flip,NONE,iron,TEMPER,kind,press,riders:Q,C,offers,marks,LORD,STAND,town,lands,others,costs,dispatch,waiting,road,plan,SUMS,update,pass,save,load,send,judge,settle,power,wealth,want,council,arrived,leaving,left,table,link,text,get later(){return later},set think(v){think=v},door,post}};
