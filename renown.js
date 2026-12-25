// What each town is known for. A ruler picks one craft for their town, and you pick for the towns you hold. The people who work at it get better by
// working, so a name takes days to make, and a town that changes its mind begins again at the bottom.
// What a town is good at, it really makes better: a good axe bites deeper, a good bow hits harder and a good sword cuts deeper. People of other towns
// walk a long way for such things (see shoppers.js). Two towns with the same craft are rivals: the weaker one turns to something else, sells for
// less for a while, or starts to look at the other one's smithy.
// Renown(W, h). h: econ, estate, armoury, merchants, who, hour, hero, towns, price, fine (reads or sets how good your own things are), count, give, take, name, panel, close, say, log, save
const Renown=(()=>{
// k: the shelf it is made from. shop: where it is made in your own town. price: what a villager pays for an ordinary one. for you: what it does in your hands
const CRAFT={swords:{n:'swords',k:'iron',shop:'smithy',one:'a good knife',price:7,icon:'steel',you:'Swords and other blades sold there cut deeper.'},
 tools:{n:'tools',k:'iron',shop:'smithy',one:'a tool',price:5,icon:'axe',you:'Axes and pickaxes sold there work faster and find more.'},
 bows:{n:'bows',k:'timber',shop:'carpentry',one:'a bow',price:6,icon:'bow',you:'Bows sold there hit harder.'},
 cloth:{n:'cloth',k:'cloth',shop:'weaver',one:'a length of cloth',price:4,icon:'cloak',you:'Villagers come for it. It is no better in a fight.'},
 pots:{n:'pots',k:'stone',shop:'pottery',one:'a pot',price:3,icon:'claypot',you:'Villagers come for them. They are no better in a fight.'}};
const KEYS=Object.keys(CRAFT),LEVEL=['plain','good','fine','masterly'],STEP=[20,50,85],AI=[0,1,3];
// PACE: how much a name grows in a day of ordinary work. ITEM: how much for each thing made in your own workshop. MARK: how much more one step of quality costs
const PACE=5,ITEM=2,MARK=.2,CHEAP=.75,LOWEST=20;
// hands that are there already: a boatbuilder at the lake, and a smith in the desert who makes blades nobody else makes
const HANDS={0:{tools:1.6},1:{bows:3},3:{swords:3.2}};
const MAKER={0:{iron:'brannoc',timber:'corin',cloth:'ysolde',stone:'brannoc'},1:{iron:'garrick',timber:'hamish',cloth:'sunniva',stone:'garrick'},3:{iron:'idris',timber:'idris',cloth:'karima',stone:'idris'}};
return(W,h)=>{
const R=Math.random,DAY=W.DAY,T4=[0,1,2,3],END=['Goodbye.',0],P=n=>`${n.toLocaleString('en-AU')} coin${n===1?'':'s'}`,any=l=>l[R()*l.length|0],econ=()=>h.econ(),today=()=>econ().n.day,name=t=>t===2?h.estate().E.name:h.towns.TOWN[t].name;
const yours=t=>t===2?h.estate().open()&&(typeof Realm==='undefined'||Realm.yours(2)):typeof Realm!=='undefined'&&Realm.yours(t),free=t=>typeof Realm==='undefined'||Realm.free(t);
// c: the craft. q: how good a name, 0 to 100. since: the day they began. war: days spent beside a stronger rival. low: they sell for less until that day
// eye: {t, d} the town they envy, and until which day. sold: how much of each craft people from elsewhere have bought here lately
const blank=()=>({c:null,q:0,since:-99,near:0,low:-1,eye:null,sold:{}});
let S=T4.map(blank),day=-1,seen=null,begun=false;
const level=t=>{const q=S[t].q;return S[t].c?STEP.filter(n=>q>=n).length:0},levelOf=(t,c)=>S[t].c===c?level(t):0;
const cheap=t=>S[t].low>=today()?CHEAP:1;
// what a villager pays for one
const price=t=>{const c=CRAFT[S[t].c];return c?Math.max(1,Math.round(c.price*(1+MARK*level(t))*cheap(t))):0};

// ---- choosing. The land counts most, then the hands that are there, what has sold well, and who is known for it already
function lean(t){const L=econ().LAND[t];return KEYS.map(c=>{const C=CRAFT[c],m=L?L.make[C.k]/(L.use[C.k]||1):1;let w=.25+Math.min(4,m);w*=(HANDS[t]||{})[c]||1;w*=1+Math.min(1,(S[t].sold[c]||0)/12);for(const o of T4)if(o!==t&&S[o].c===c)w*=.12;return{c,w}})}
function pick(t,not){const l=lean(t).filter(o=>![].concat(not).includes(o.c));let k=R()*l.reduce((n,o)=>n+o.w,0);return(l.find(o=>(k-=o.w)<0)||l[0]).c}
function set(t,c,q=0){S[t]={...blank(),sold:S[t].sold,c,q,since:today()}}
// a new game, or one from before there was any of this: the old towns have had a craft for years
function begin(){begun=true;for(const t of AI)if(!S[t].c)set(t,pick(t,AI.map(o=>S[o].c)),24+R()*22);day=today()}
const NEWS='Word on the road: ';
function review(t){const o=S[t];for(const c in o.sold)o.sold[c]=+(o.sold[c]*.9).toFixed(2);if(t===2||!free(t)||!o.c)return;if(o.eye&&o.eye.d<today())o.eye=null;
 const r=T4.filter(q=>q!==t&&S[q].c===o.c&&S[q].q>o.q+8).sort((a,b)=>S[b].q-S[a].q)[0];if(r===undefined){o.near=0;return}
 if(++o.near<4||o.low>=today()||o.eye)return;o.near=-3;const k=R(),n=CRAFT[o.c].n;
 if(k<.4&&today()-o.since>8){set(t,pick(t,o.c));h.log(`${NEWS}${name(t)} has given up on ${n}, because the ones from ${name(r)} are better. They are learning to make ${CRAFT[S[t].c].n} now.`,'b')}
 else if(k<.75){o.low=today()+6;h.log(`${NEWS}${name(t)} is selling its ${n} cheaply, to win people back from ${name(r)}.`,'b')}
 else{o.eye={t:r,d:today()+8};h.log(`${NEWS}${name(t)} envies the ${n} from ${name(r)}, and some there say it would be easier to take them.`,r===2||yours(r)?'r':'b')}}
// how much likelier one holder is to march on a town, asked by warfare.js
const covet=(by,t)=>AI.some(o=>S[o].eye&&S[o].eye.t===t&&(typeof Realm==='undefined'||Realm.owner(o)===by))?3:1;
// they came for the smith's stock, and they take it
if(typeof Realm!=='undefined')Realm.on(e=>{if(e.how!=='raid'||e.now===2||covet(e.now,e.t)<2)return;for(const o of AI)if(S[o].eye&&S[o].eye.t===e.t)S[o].eye=null;const c=CRAFT[S[e.t].c];if(!c)return;
 if(e.t===2){const k=h.estate().craft,w=k.of(c.shop);if(w)w.goods=0;k.show()}else econ().lift(e.t,c.k,-25);h.log(`They have carried off the ${c.n} that were for sale in ${name(e.t)}.`,'r')});

// ---- getting better at it, which only happens while somebody works at it
const maker=(t,c=S[t].c)=>c?t===2?h.estate().craft.keeper(CRAFT[c].shop):h.who(MAKER[t][CRAFT[c].k]):null;
const shelf=(t,c)=>econ().n.t[t].s[CRAFT[c].k];
function grow(t,n){const o=S[t],was=level(t);o.q=Math.min(100,o.q+n);if(level(t)>was&&yours(t))h.log(`${name(t)} is getting a name for its ${CRAFT[o.c].n}. They are ${LEVEL[level(t)]} now.`,'g')}
const well=f=>f&&!f.gone&&!(f.down>0||f.flee>0);
// things made in your own workshops, seen as they are put on the counter
function mine(){const c=S[2].c;if(!c||!yours(2)){seen=null;return}const k=CRAFT[c].shop,b=h.estate().built(k)[0],a=h.armoury(),n=(b&&b.all||0)+(k==='smithy'&&a?Object.values(a.S.own.s).reduce((x,y)=>x+y,0):0);if(seen&&seen.c===c&&n>seen.n)grow(2,(n-seen.n)*ITEM);seen={c,n}}
let slow=0;function update(dt){if((slow-=dt)>0)return;const s=1-slow;slow=1;if(!econ().coins.ready)return;if(!begun)begin();while(day<today()){day++;for(const t of T4)review(t)}mine();const q=h.hour();if(q<8||q>17)return;
 for(const t of AI)if(S[t].c&&shelf(t,S[t].c)>=LOWEST&&well(maker(t)))grow(t,PACE*s/DAY*24/9)}
function pass(sec){if(!begun)return;const q=h.hour();let n=0;for(let s=0;s<sec;s+=DAY/48){const k=((q-(sec-s)/DAY*24)%24+24)%24;if(k>=8&&k<17)n++}for(const t of AI)if(S[t].c&&shelf(t,S[t].c)>=LOWEST)grow(t,PACE*n/18);while(day<today()){day++;for(const t of T4)review(t)}mine()}

// ---- what it means for the things you buy. The smiths' racks ask here (armoury.js), and so does your own carpenter's counter (workshops.js)
const TOWN={brannoc:0,garrick:1,own:2,idris:3},FINE=['','Good','Fine','Masterwork'];
const quality=(t,k)=>{const i=ITEMS[k],c=S[t].c;if(!i||!c)return 0;return(c==='swords'&&i.slot==='weapon'&&!i.bow)||(c==='tools'&&(k==='axe'||k==='pick'))||(c==='bows'&&i.bow)?level(t):0};
const of=(id,k)=>quality(id in TOWN?TOWN[id]:id,k),mark=(id,k)=>1+.25*of(id,k),label=(id,k)=>{const q=of(id,k);return q?`${FINE[q]} ${h.name(k).toLowerCase()}`:h.name(k)};
function got(id,k){const q=of(id,k);if(q>h.fine(k))h.fine(k,q)}
W.renown={mark,label,got};
// bows are sold by whoever works the timber, in a town that is known for them
const BOW=26,bowPrice=(t,id)=>Math.max(1,Math.round(h.price(id,'bow',BOW*(1+.25*level(t)),-1)));
function bows(t,id){const p=bowPrice(t,id),c=h.count('coins'),q=level(t),better=h.count('bow')&&h.fine('bow')>=q;
 h.panel(`Bows from ${name(t)}`,`They are ${LEVEL[q]} here. ${better?'The one you have is as good.':q?`Each arrow hits about ${q*10} per cent harder.`:'Come back when they have had more practice.'}`,[{icon:'bow',name:label(t,'bow'),info:'Kills at a distance, two hands',cost:`<em class="${c>=p?'ok':'no'}">${P(p)}</em>`,off:c<p||better,label:'Buy',go:()=>{if(h.count('coins')<p)return;
  if(h.count('bow')){h.take('coins',p);got(t,'bow')}else{if(!h.give('bow',1))return h.log('Your pack is full. Make some room first.','r');h.take('coins',p);got(t,'bow')}econ().spent(id,p);econ().lift(t,'timber',-1);h.save();bows(t,id)}},{icon:'key',name:'That is all',info:'',cost:'',label:'Close',go:()=>h.close()}])}
function offers(id){const t=AI.find(t=>S[t].c==='bows'&&MAKER[t].timber===id),o=[];if(t!==undefined)o.push(['Show me the bows you make here.',()=>bows(t,id)]);
 const m=AI.find(t=>S[t].c&&MAKER[t][CRAFT[S[t].c].k]===id);if(m!==undefined)o.push([`What is ${name(m)} known for?`,()=>h.say(told(m),[END])]);return o}
const told=t=>{const o=S[t],q=level(t),n=CRAFT[o.c].n;return`${n[0].toUpperCase()+n.slice(1)}. ${['We have only just begun, so do not look too closely.','They are good, and we get a little better every day.','People walk here from other towns for them, and I do not blame them.','Nobody makes them better. I say that quietly, because the others are listening.'][q]}${cheap(t)<1?' And they are cheap this week.':''}`};

// ---- your choice, at the long table in your meeting house
const has=(t,c)=>t!==2||h.estate().built(CRAFT[c].shop).length>0;
function panel(t=2){const o=S[t],l=T4.filter(yours);if(!l.includes(t)){if(!l.length)return h.close();t=l[0];return panel(t)}
 h.panel(`What ${name(t)} is known for`,o.c?`${CRAFT[o.c].n[0].toUpperCase()+CRAFT[o.c].n.slice(1)}, and they are ${LEVEL[level(t)]}. ${next(t)} If you choose something else, you start again from nothing.`:'Nothing yet. Choose one craft. It gets better as your people work at it, and people from other towns will come for it.',[
  ...KEYS.map(c=>{const C=CRAFT[c],on=o.c===c,r=T4.filter(q=>q!==t&&S[q].c===c).map(q=>`${name(q)} makes ${LEVEL[level(q)]} ones`),ok=has(t,c);return{icon:C.icon,name:C.n[0].toUpperCase()+C.n.slice(1),info:`${ok?C.you:`This needs ${h.estate().craft.SHOP[C.shop].what} first.`}${r.length?` ${r.join(', and ')}.`:''}`,cost:on?`<em class="ok">${LEVEL[level(t)]}</em>`:'',off:on||!ok,label:on?'Chosen':'Choose',go:()=>o.c&&o.q>=5?sure(t,c):choose(t,c)}}),
  ...l.filter(q=>q!==t).map(q=>({icon:'house',name:name(q),info:line(q),cost:'',label:'Look',go:()=>panel(q)})),{icon:'key',name:'That will do',info:'',cost:'',label:'Close',go:()=>h.close()}])}
function sure(t,c){const o=S[t];h.panel(`From ${CRAFT[o.c].n} to ${CRAFT[c].n}?`,`${name(t)} makes ${LEVEL[level(t)]} ${CRAFT[o.c].n} now. That name will be lost, and you begin again from nothing.`,[{icon:CRAFT[c].icon,name:`Yes, ${CRAFT[c].n} from now on`,info:'',cost:'',label:'Change',go:()=>choose(t,c)},{icon:'key',name:`No, stay with ${CRAFT[o.c].n}`,info:'',cost:'',label:'Back',go:()=>panel(t)}])}
function choose(t,c){if(!yours(t)||!CRAFT[c]||!has(t,c))return false;if(S[t].c!==c){set(t,c);seen=null;h.log(`${name(t)} is to be known for its ${CRAFT[c].n}.`,'g');h.save()}panel(t);return true}
const next=t=>{const q=level(t);return q>2?'Nobody could ask for better.':`${Math.round((S[t].q-(STEP[q-1]||0))/(STEP[q]-(STEP[q-1]||0))*100)} per cent of the way to ${LEVEL[q+1]}.`};
const line=t=>S[t].c?`${LEVEL[level(t)][0].toUpperCase()+LEVEL[level(t)].slice(1)} ${CRAFT[S[t].c].n}${cheap(t)<1?', selling cheaply':''}.`:'Nothing yet.';
if(typeof Realm!=='undefined'){const was=Realm.rows;Realm.rows=()=>{const l=(was&&was())||[],t=T4.filter(yours);return t.length?[...l,{icon:'axe',name:'What we are known for',info:t.map(q=>t.length>1?`${name(q)}: ${line(q)}`:line(q)).join(' '),cost:'',label:'Choose',go:()=>panel(t[0])}]:l}}
const page=()=>begun?`<div class="town"><h3>What each town is known for</h3>${T4.filter(t=>t!==2||h.estate().open()).map(t=>`<p><b>${name(t)}</b>: ${line(t)}${t===2&&yours(2)&&!S[2].c?' You choose at the long table in your meeting house.':''}</p>`).join('')}</div>`:'';
const heard=t=>begun&&S[t]&&S[t].c?` ${name(t)} is known for its ${CRAFT[S[t].c].n}, and they are ${LEVEL[level(t)]}.`:'';

const num=(v,a,b,d)=>Number.isFinite(+v)&&v!==null?Math.min(b,Math.max(a,+v)):d;
return{CRAFT,KEYS,LEVEL,MAKER,LOWEST,level,levelOf,price,maker,covet,set,pick,lean,review,panel,choose,offers,page,seen:heard,update,pass,quality,bows,line,get S(){return S},
 craft:t=>S[t].c,sold(t,n=1){const o=S[t];if(o.c)o.sold[o.c]=(o.sold[o.c]||0)+n},
 save:()=>begun?S.map(o=>({c:o.c,q:+o.q.toFixed(2),since:o.since,near:o.near,low:o.low,eye:o.eye,sold:o.sold})):0,
 load(d){S=T4.map(blank);begun=false;seen=null;slow=0;if(!Array.isArray(d)||!econ())return;S=T4.map(t=>{const o=blank(),q=d[t];if(!q||!CRAFT[q.c])return o;o.c=q.c;o.q=num(q.q,0,100,0);o.since=num(q.since,-99,1e6,-99);o.near=num(q.near,-9,99,0);o.low=num(q.low,-1,1e6,-1);if(q.eye&&T4.includes(q.eye.t))o.eye={t:q.eye.t,d:num(q.eye.d,0,1e6,0)};for(const c of KEYS)if(q.sold&&q.sold[c]>0)o.sold[c]=num(q.sold[c],0,1e3,0);return o});
  begin()}}}})();
