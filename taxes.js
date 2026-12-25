// Taxes. In every town you hold you set a rate, and once a day, in the afternoon, somebody walks from person to person and collects it: your
// treasurer in your own town, and one of the guards in a town you have taken. Everybody pays out of their own pocket, from what they have earned
// since the last time, and never more than they have. Nothing is made here: coins go from a pocket to the collector's bag, and from there to the
// town's purse, or to what a taken town keeps for you.
// Low taxes bring people in. High ones make them grumble, then hide or refuse, and in the end leave. How sore a town is moves slowly, both ways.
// Taxes(W, h). h: life, npcs, nights, towns, estate, econ (or null), war, find, pose, hero, hour, say2, say, log, panel, close, near (in the open air),
//   talking, raided, save. The economy has to know people's pockets (econ.pocket); without that there are no taxes at all.
const Taxes=(()=>{
const RATES=[{n:'None',a:'nothing',r:0,sore:0,pull:1.6,d:'People come from further off when they hear of it.'},
 {n:'Light',a:'a tenth',r:.1,sore:8,pull:1.25,d:'Hardly anybody minds.'},
 {n:'Fair',a:'a fifth',r:.2,sore:28,pull:1,d:'They pay, and talk about something else.'},
 {n:'Heavy',a:'a third',r:1/3,sore:82,pull:.55,d:'They grumble at first. After some days a few will hide or refuse, and then some will leave.'},
 {n:'Crushing',a:'half',r:.5,sore:100,pull:.25,d:'It fills the purse quickly, and it empties the houses.'}];
// how sore a town gets a day, and how fast it forgives. HELD: how much more a taken town minds. From GRUMBLE on they say so, from HIDE on some will not pay, from GO on they think of leaving
const UP=22,DOWN=30,HELD=16,GRUMBLE=36,HIDE=48,GO=72,GO2=62,FROM=13,TO=15.4,LATE=17.4,START=1,KEEP=200;
const MIND=['content','a little put out','unhappy about the tax','angry about the tax'];
const PAID=[['There you are. Every bit of it.','That is my share. Buy something useful with it.','Is it that time already? Here.'],['Here. I was going to buy boots with that.','Again? Here, then.','It was less last year. It was nothing last year.'],['Take it. You take everything else.','That was supper.','Count it. Then look at what is left.']];
const FREE=['Not a coin to spare today, I am afraid.','You are welcome to what is in there. It is a button.'],NO=['No. Not today, and not at that rate.','Tell them they can come and ask me for it.','I have paid enough. Good day.'],SPARED='Get yourself something to eat first. I will write you down as nothing owed.';
const GRUMBLES=[['Another round with the ledger, I suppose.','I earn it, and then I watch it walk away.','It is not the tax. It is how much of it there is.'],['A person could live better down the road.','I hid mine in the flour. Do not tell anybody.','My cousin pays half of what we pay. Half!']];
const ASKS=['Good day. It is the tax.','Tax day. I will not keep you.','I have you down here. It will not take long.'];
return(W,h)=>{
const DAY=W.DAY,HOUR=DAY/24,R=Math.random,{clamp}=W,any=l=>l[R()*l.length|0],T4=[0,1,2,3],END=['Goodbye.',0],P=n=>`${n.toLocaleString('en-AU')} coin${n===1?'':'s'}`;
const gap=(a,b)=>Math.hypot(a.x-b.x,a.z-b.z),near=(q,d)=>gap(q,h.hero())<d,first=f=>f.name.replace(/^Old /,'').split(/[ ,]/)[0],everybody=()=>[...h.life().folk,...h.npcs()],folk=id=>everybody().find(f=>f.id===id);
const econ=()=>{const e=h.econ();return e&&e.pocket&&e.take&&e.earned?e:null},own=()=>h.estate(),name=t=>t===2?own().E.name:h.towns.TOWN[t].name;
const yours=t=>t===2?own().open()&&(typeof Realm==='undefined'||Realm.yours(2)):typeof Realm!=='undefined'&&Realm.yours(t),on=t=>!!econ()&&yours(t);
const fresh=()=>({rate:[START,START,0,START],sore:[0,0,0,0],go:[0,0,0,0],done:[-2,-2,-2,-2],mark:{},book:[null,null,null,null],inc:[0,0,0,0],was:[0,0,0,0],bag:[0,0,0,0]});
let n=fresh(),slow=0,said=30;const round=[null,null,null,null];// the walks going on now
const today=()=>{const e=h.econ();return e&&e.n?e.n.day:0},rate=t=>on(t)?n.rate[t]:0;

// ---- who pays, and how much. People on wages pay on their wages. A trader has none, and pays on what the money box has gained
const collector=f=>f.id==='treasurer'||!!f.watch||!!f.ruler||f.id==='sheriff',town=f=>f.town||0;
const pays=f=>!!f&&!f.child&&!f.gone&&!f.passing&&!f.ask&&!f.off_&&!f.enemy&&!f.hire&&!collector(f)&&!f.magic;
const payers=t=>everybody().filter(f=>town(f)===t&&pays(f));
const boxed=f=>{const e=econ();return!!(e.PURSE&&f.id in e.PURSE)},score=f=>{const e=econ();return boxed(f)?e.pocket(f):e.earned(f)};
const gained=f=>{const v=score(f),m=n.mark[f.id];if(m===undefined){n.mark[f.id]=v;return 0}if(v<m){n.mark[f.id]=v;return 0}return v-m};
const due=(f,t)=>Math.floor(gained(f)*RATES[rate(t)].r+1e-6);
const hash=s=>{let a=today()*13+7;for(const c of s)a=(a*31+c.charCodeAt(0))%9973;return a/9973};
// the same people for a whole day, so that nobody changes their mind between two steps
const unwilling=(f,t)=>hash(f.id)<clamp((n.sore[t]-HIDE)/75,0,.6),hides=f=>hash(f.id+'!')<.6;
// takes it out of the pocket. q.short: they had less than they owed, and the rest is let go
function take(f,t){const e=econ(),d=due(f,t),room=t===2?1e9:Math.max(0,KEEP-h.war().n.dues[t]-n.bag[t]),want=Math.floor(Math.min(d,room,e.pocket(f))+1e-6);if(!(want>0)){if(d>0&&room>=1)n.mark[f.id]=score(f);return 0}const got=e.take(f,want);n.bag[t]+=got;n.mark[f.id]=score(f);return got}
// one person asked. 1 paid, 0 nothing to give, -1 would not, 2 let off because they cannot even buy food
function pays_(q,o){const e=econ(),t=o.t;o.seen++;if(e.hungry&&e.hungry(q)){o.poor++;n.mark[q.id]=score(q);return 2}if(unwilling(q,t)){o.no.push(q.id);return-1}const c=take(q,t);o.got+=c;if(!c)o.poor++;return c?1:0}
function hand(t){if(!on(t))return hand0(t),0;const c=n.bag[t];n.bag[t]=0;if(!c)return 0;if(t===2)own().earn(c,'tax');else h.war().n.dues[t]+=c;return c}

// ---- one round. o: {t, f: who collects, list: who is still to be seen, st, who, got, seen, no, poor, s}
const busy=f=>f.bed||f.guest||f.away||f.pack||f.toil||f.errand||f.busy||f.lead||f.rout||f.enemy||f.hire||f.ask||f.off_||f.hidden||f.rs||f.down>0||f.fall>0||f.flee>0||f.fear||h.talking()===f;
const war=t=>h.raided(t)||typeof Realm!=='undefined'&&!!Realm.war&&(Realm.war.t===t||Realm.war.by===2);
const who=t=>t===2?(own().treasury&&own().treasury.on?folk('treasurer'):null):h.life().folk.find(f=>f.watch&&town(f)===t&&!busy(f));
function begin(t){const f=who(t);if(!f||f.toil||f.errand||f.bed||f.down>0||f.flee>0||h.talking()===f)return false;
 // she is at her desk or having a meal: she comes out first
 if(f.guest){f.desk=null;if(f.guest.of&&f.guest.of.send)f.guest.of.send(f);return false}if(busy(f))return false;
 const list=payers(t).filter(q=>due(q,t)>0);n.done[t]=today();if(!list.length)return false;
 f.desk=null;f.busy=1;f.errand='tax';f.path=[];f.wait=999;W.held(f.m.hand,'basket');round[t]={t,f,list,st:'pick',who:null,got:0,seen:0,no:[],poor:0,s:0,n:0};return true}
function release(f){if(!f)return;if(f.errand==='tax')f.hidden=false;f.busy=f.errand=undefined;f.path=[];W.held(f.m.hand);if(f.gone||f.down>0||f.flee>0)return;const j=f.jobs&&(f.jobs[f.ji||0]||f.jobs[0]);if(j){W.held(f.m.hand,j[5]||f.held||undefined);f.path=h.find(j[0],j[1],.05,f.x,f.z);f.wait=5}}
// somebody is being spoken to: they stand still. An npc at a stall only looks up
function hold(q,o){q.taxed=o;if(q.kind==='npc'&&!q.asked){q.asked={w:q.work};q.work='chat'}}
function free(q){if(!q)return;q.taxed=null;if(q.kind==='npc'&&q.asked){q.work=q.asked.w;q.asked=null}}
function unhide(q){const a=q.dodge;if(!a)return;q.dodge=null;if(a.in){q.hidden=false;q.x=a.x;q.z=a.z}q.path=[];if(q.down>0||q.flee>0||q.child)return;const j=q.jobs&&(q.jobs[q.ji||0]||q.jobs[0]);if(j)q.path=h.find(j[0],j[1],.05,q.x,q.z)}
function finish(o,quiet){const{t,f}=o;round[t]=null;free(o.who);for(const q of everybody())if(q.dodge&&q.dodge.t===t)unhide(q);release(f);
 const c=hand(t);page0(t,o.got,o.seen,o.no,o.poor);if(!quiet&&c&&(t===2?near(own().LAND,90):near(h.towns.TOWN[t],90)))h.log(t===2?`${first(f)} has brought in the tax: ${P(c)}.`:`${first(f)} has collected the tax in ${name(t)}: ${P(c)}, to be fetched from any guard.`,'g');h.save()}
function page0(t,got,seen,no,poor){n.book[t]={day:today(),got,seen,no:no.length,who:no.slice(0,3),poor}}
const open=(q,t)=>!q.bed&&!q.hidden&&!q.guest&&!q.away&&!q.pack&&!q.lead&&!q.rout&&!q.dodge&&!(q.down>0||q.fall>0||q.flee>0||q.sore>0)&&!(typeof q.errand==='string'&&q.errand!=='carpentry')&&!q.asked&&q.x<900&&h.talking()!==q&&gap(q,t===2?own().LAND:h.towns.TOWN[t])<62;
const turn=(f,p)=>{f.face=Math.atan2(p.x-f.x,p.z-f.z)},hear=f=>near(f,24)&&h.near()&&!h.talking();
function show(f,dt,act,o){f.t=(f.t||0)+dt;const see=near(f,80);f.m.root.visible=see;if(see)h.pose(f.m,f.x,f.z,f.face,dt,{t:f.t,act,...o})}
// 1 there, 0 on the way, -1 cannot get there
function walk(f,o,p,r,dt,v){if(!o.to||gap(o.to,p)>1.4){o.to={x:p.x,z:p.z};o.n=0;f.path=h.find(p.x,p.z,r,f.x,f.z)}if(f.path.length){h.life().walk(f,dt,v);show(f,dt,'');return gap(f,p)<=r+.1?1:0}if(gap(f,p)<r+1)return 1;if(o.n++<3){f.path=h.find(p.x,p.z,r,f.x,f.z);return f.path.length?0:-1}return-1}
// in the tavern or behind its bar, and where its door is
const within=q=>!q.bed&&!q.dodge&&!!(q.guest&&q.guest.st==='in'||q.hidden&&!q.away&&!q.rs),porch=t=>{if(t===2){const d=own().DOOR;return{x:d.x,z:d.z}}const q=h.nights.homes.find(q=>q.inn&&q.step&&gap(q.step,h.towns.TOWN[t])<70);return q?{x:q.step.x,z:q.step.z}:null};
const spot=q=>{if(q.kind!=='npc')return q;const p={x:q.x+Math.sin(q.ry)*1.5,z:q.z+Math.cos(q.ry)*1.5};return W.free(p.x,p.z)?p:q};
function going(o,dt,talk){const{f,t}=o;if(talk){show(f,dt,'chat',{look:h.hero()});return}
 if(war(t)||!on(t)||f.down>0||f.flee>0||f.lead||f.rout||f.enemy)return finish(o,true);o.s+=dt;
 if(o.st==='pick'){free(o.who);o.who=null;o.to=null;o.list=o.list.filter(q=>!q.gone&&town(q)===t&&!(q.dodge&&q.dodge.t===t));
  if(!o.list.length||h.hour()>LATE||h.hour()<FROM-1){o.st='home';return}
  const l=o.list.filter(q=>open(q,t)).sort((a,b)=>gap(a,f)-gap(b,f));if(!l.length){const d=!o.inn&&o.list.some(q=>within(q))&&porch(t);if(d){o.st='inn';o.at=d;o.c=0;o.in=0;return}show(f,dt,'stand');o.w=(o.w||0)+dt;if(o.w>25)o.st='home';return}o.w=0;o.who=l[0];o.st='go';o.c=0;return}
 // into the tavern, for everybody who is in there, and out again
 if(o.st==='inn'){o.c+=dt;if(!o.in){const w=walk(f,o,o.at,.4,dt,1.55);if(w<0||o.c>90){o.inn=1;o.st='pick'}else if(w>0){o.in=1;o.c=0;o.l=o.list.filter(within);f.path=[];f.hidden=true;f.m.root.visible=false}return}
  f.m.root.visible=false;if(o.c<Math.min(26,4+o.l.length*2.6))return;f.hidden=false;f.x=o.at.x;f.z=o.at.z;for(const q of o.l)if(within(q)&&due(q,t)>0)pays_(q,o);o.list=o.list.filter(q=>!o.l.includes(q));o.inn=1;o.st='pick';return}
 const q=o.who;
 if(o.st==='go'){o.c+=dt;if(!open(q,t)){o.st='pick';return}if(o.c>70){o.list.splice(o.list.indexOf(q),1);o.st='pick';return}
  const g=gap(f,q);
  // those who would sooner not be found have seen the ledger coming
  if(g<17&&q.kind!=='npc'&&unwilling(q,t)&&hides(q)){const home=h.nights.homeOf(q.id);if(home&&home.step){q.dodge={t,to:home.step,s:0,x:q.x,z:q.z};q.path=h.find(home.step.x,home.step.z,.3,q.x,q.z);o.seen++;o.no.push(q.id);o.list.splice(o.list.indexOf(q),1);if(hear(q))h.say2(q,any(['Not at home!','Oh no. The ledger.','You have not seen me.']));o.st='pick';return}}
  if(g<2.6&&q.kind!=='npc')hold(q,o);const p=spot(q),w=walk(f,o,p,p===q?1.2:.15,dt,1.55);if(w<0){free(q);o.list.splice(o.list.indexOf(q),1);o.st='pick'}else if(w>0){hold(q,o);f.path=[];o.st='pay';o.c=0;o.i=0}return}
 if(o.st==='pay'){if(q.down>0||q.flee>0||q.gone){o.st='pick';return}turn(f,q);o.c+=dt;show(f,dt,o.c>2.4&&o.c<4.2?'pick':'chat',{look:q});const m=n.sore[t]>=GO?2:n.sore[t]>=GRUMBLE?1:0;
  if(o.i===0){o.i=1;if(hear(f))h.say2(f,any(ASKS))}
  if(o.i===1&&o.c>2.6){o.i=2;const k=pays_(q,o);o.k=k;if(k===2){if(hear(f))h.say2(f,SPARED)}else if(hear(q))h.say2(q,any(k<0?NO:k?PAID[m]:FREE))}
  if(o.c>4.8){o.list.splice(o.list.indexOf(q),1);o.st='pick'}return}
 // and back with it: to the purse, or to where a guard of a taken town stands
 const j=t===2?own().purseAt():(()=>{const c=h.towns.TOWN[t].gate||h.towns.TOWN[t];return Array.isArray(c)?{x:c[0],z:c[1]}:c})();o.c=(o.c||0)+dt;if(o.st==='home'){o.st='back';o.c=0;o.to=null}if(walk(f,o,j,t===2?.4:2,dt,1.55)||o.c>140)finish(o)}
// called for each person in turn, by life.js. True: they are being looked after here
function visit(f,dt,talk){if(f.errand==='tax'){const o=round.find(o=>o&&o.f===f);if(!o){release(f);return false}going(o,dt,talk);return true}
 if(f.taxed){const o=f.taxed;if(round[o.t]!==o||o.who!==f){f.taxed=null;return false}turn(f,o.f);show(f,dt,o.st==='pay'&&o.i===2&&o.k===1?'pick':'chat',{look:o.f});return true}
 if(f.dodge){const a=f.dodge;a.s+=dt;if(!round[a.t]||talk||a.s>260){unhide(f);return false}if(a.in){f.m.root.visible=false;return true}
  if(f.path.length){h.life().walk(f,dt,2.9);show(f,dt,'');return true}if(gap(f,a.to)<1.6){a.in=1;a.x=f.x;a.z=f.z;f.hidden=true;f.m.root.visible=false}else show(f,dt,'stand');return true}
 return false}

// ---- how people feel about it
const limit=t=>t===2?GO:GO2,aim=t=>{const r=RATES[rate(t)];return Math.min(100,r.sore+(t!==2&&r.r?HELD:0))};
function drift(d){for(const t of T4){if(!on(t)){n.sore[t]=n.go[t]=0;continue}const a=aim(t),s=n.sore[t];n.sore[t]=s<a?Math.min(a,s+UP*d):Math.max(a,s-DOWN*d);
 // without a treasurer nobody comes round, and a tax nobody asks for makes nobody angry
 if(t===2&&!(own().treasury&&own().treasury.on))n.sore[t]=Math.max(0,s-DOWN*d);
 n.go[t]=n.sore[t]>=limit(t)?Math.min(3,n.go[t]+d*(n.rate[t]===4?1.6:.8)):Math.max(0,n.go[t]-d*3)}}
// newcomers.js asks these. pull: how much oftener people come. leave: 0 no, 1 somebody is thinking of leaving, 2 they go. left: one has gone
const charged=t=>on(t)&&(t!==2||!!(own().treasury&&own().treasury.on)),pull=t=>charged(t)?RATES[rate(t)].pull*(n.sore[t]>=GRUMBLE?.8:1):1,leave=t=>!on(t)||n.go[t]<1?0:n.go[t]<2?1:2,left=t=>{n.go[t]=.6};
// somebody at your door asks about it before they say yes. yes() lets them in, no() sends them off
function ask(f,yes,no){if(!charged(2))return yes();const r=RATES[rate(2)],k=rate(2),ok=k<3||hash(f.id)<(k===3?.5:.15);
 h.say('One more thing, before I put this basket down. What tax do people pay here?',[[k?`${r.a[0].toUpperCase()+r.a.slice(1)} of what they earn.`:'None.',()=>{if(ok){yes();if(k===0)h.say('None? Then I am home.',[END]);else if(k===3)h.say('That is a lot. But my feet hurt, and you told me straight. All right.',[END])}else{no();h.say(`${r.a[0].toUpperCase()+r.a.slice(1)}? No. I would be working for you, and not for me. Good day.`,[END])}}],['Never mind. Not today.',()=>{no();h.say('Then I will try the next town.',[END])}]])}
function remark(dt){if((said-=dt)>0)return;said=26+R()*30;if(h.talking()||!h.near())return;const t=T4.find(t=>on(t)&&n.sore[t]>=GRUMBLE&&n.rate[t]&&(t===2?near(own().LAND,45):near(h.towns.TOWN[t],55)));if(t===undefined)return;const l=payers(t).filter(f=>near(f,13)&&!f.hidden&&!f.bed&&!f.taxed);if(l.length)h.say2(any(l),any(GRUMBLES[n.sore[t]>=GO2?1:0]))}

// ---- by the clock
function update(dt){if(!econ())return;register();drift(dt/DAY);remark(dt);if((slow-=dt)>0)return;slow=1;income();const q=h.hour();
 for(const t of T4){if(!on(t)){if(round[t])finish(round[t],true);if(n.bag[t])hand0(t);for(const f of payers(t))delete n.mark[f.id];continue}for(const f of payers(t))gained(f);if(!rate(t)){if(!round[t])settleMarks(t);continue}
  if(!round[t]&&n.done[t]!==today()&&q>=FROM&&q<TO&&!war(t)&&!rain(t))begin(t)}}
const rain=t=>t===3?typeof Desert!=='undefined'&&Desert.storm.now>.35:((W.wx||{}).rain||0)>.6;
// what was in the bag when a town was lost belongs to that town
function hand0(t){const c=n.bag[t],e=h.econ();n.bag[t]=0;if(e&&e.credit)e.credit(t,c)}
// while there is no tax nothing builds up to be paid later
const settleMarks=t=>{for(const f of payers(t))n.mark[f.id]=score(f)};
// while you sleep the same round is walked, and added up. econ.pass has to come first, so that wages have been paid
function pass(sec){if(!econ())return;income();for(const t of T4)if(round[t])finish(round[t],true);const q=h.hour();drift(sec/DAY);
 for(const t of T4){if(!on(t))continue;if(!rate(t)){settleMarks(t);continue}let hit=0;for(let s=0;s<=sec;s+=HOUR/2){const k=((q-(sec-s)/HOUR)%24+24)%24;if(k>=FROM&&k<TO)hit=1}const d=q>=6&&q<FROM?today()-1:today();// the day that round belonged to
  if(!hit||n.done[t]>=d||t===2&&!who(2)||t!==2&&!h.life().folk.some(f=>f.watch&&town(f)===t))continue;
  n.done[t]=d;const o={t,got:0,seen:0,no:[],poor:0};for(const f of payers(t)){if(due(f,t)>0)pays_(f,o)}hand(t);page0(t,o.got,o.seen,o.no,o.poor)}}
// what people earn in a day, all together, so that a rate can be judged before it is set. seen_: what each had earned a moment ago
let seen_={},iday=null;function income(){const d=today();if(iday===null)iday=d;if(d!==iday){n.was=n.inc.map(v=>v/Math.max(1,d-iday));n.inc=[0,0,0,0];iday=d}
 for(const t of T4)if(on(t))for(const f of payers(t)){const v=score(f),o=seen_[f.id];if(o!==undefined&&v>o)n.inc[t]+=v-o;seen_[f.id]=v}}
const daily=(t,k)=>n.was[t]*RATES[k].r;
let known=null;function register(){const e=econ();if(e&&e.pot&&known!==e){known=e;e.pot('tax',()=>n.bag.reduce((a,b)=>a+b,0))}}

// ---- setting it
function set(t,k){if(!RATES[k]||!yours(t))return false;const was=n.rate[t];if(was===k)return true;if(!was)settleMarks(t);n.rate[t]=k;h.save();return true}
const mood=t=>MIND[n.sore[t]>=GO?3:n.sore[t]>=GRUMBLE?2:n.sore[t]>=18?1:0];
const names=l=>l.map(folk).filter(Boolean).map(first),and=l=>l.length>1?l.slice(0,-1).join(', ')+' and '+l[l.length-1]:l[0]||'';
function last(t){const b=n.book[t];if(!b)return'Nothing has been collected yet.';const w=names(b.who),x=b.no-w.length;return`The last round brought in ${P(b.got)}.${b.no?` ${w.length?and(x>0?[...w,`${x} more`]:w):`${b.no} people`} did not pay.`:''}${b.poor?` ${b.poor===1?'One person':`${b.poor} people`} had nothing to give.`:''}`}
const now=t=>{let c=0;if(!on(t)||!rate(t))return 0;for(const f of payers(t))c+=Math.min(due(f,t),econ().pocket(f));return Math.floor(c)};
function panel(t,back){const l=T4.filter(on);if(!l.length)return h.close();if(!l.includes(t))t=l[0];const lack=t===2&&!who(2),k=n.rate[t];
 h.panel(`Taxes in ${name(t)}`,`${lack?'You have nobody to collect a tax here. A treasurer would.':last(t)} People are ${mood(t)}.${now(t)?` About ${P(now(t))} would come in if it were collected now.`:''}`,[
  ...RATES.map((r,i)=>({icon:'coins',name:r.r?`${r.n}: ${r.a} of what people earn`:'None',info:r.r&&daily(t,i)>=.5?`${r.d} About ${P(Math.round(daily(t,i)))} a day.`:r.d,cost:i===k?'<em class="ok">now</em>':'',off:i===k||lack&&i>0,label:i===k?'Set':'Choose',go:()=>{set(t,i);panel(t,back)}})),
  ...l.filter(q=>q!==t).map(q=>({icon:'house',name:`Taxes in ${name(q)}`,info:`${RATES[n.rate[q]].n}. People are ${mood(q)}.`,cost:'',label:'Look',go:()=>panel(q,back)})),
  ...(h.sales?h.sales(t,()=>panel(t,back)):[]),
  {icon:'key',name:back?'Back to the book':'That will do',info:'',cost:'',label:back?'Back':'Close',go:back||(()=>h.close())}])}
// said to the treasurer, and to a guard of a town you have taken
function report(){const b=n.sore[2]>=GO?'If it stays like this, people will leave. I would lower it.':n.sore[2]>=HIDE?'Some of them go indoors when they see me coming. I would think about that.':n.sore[2]>=GRUMBLE?'They pay, and I get to hear about it.':'Nobody has thrown anything at me.';return rate(2)?`We take ${RATES[rate(2)].a} of what people earn. ${last(2)} ${b}`:'There is no tax here. I can collect one if you like. I walk round in the afternoon with the ledger, and everybody pays what they can.'}
const talk=again=>on(2)?[['What about taxes?',()=>h.say(report(),[['Let me change it.',()=>panel(2)],again,END])]]:[];
function offers(id){const f=folk(id);if(!f||!f.watch||f.hire||f.enemy||town(f)===2||!on(town(f)))return[];const t=town(f);return[['About the taxes here.',()=>h.say(`${rate(t)?`One of us goes round every afternoon and takes ${RATES[rate(t)].a} of what they earn. We keep it for you, up to ${P(KEEP)}.`:'You do not ask them for any.'} ${rate(t)?last(t):''} They are ${mood(t)}.`,[['Let me change it.',()=>panel(t)],END])]]}
const row=back=>on(2)?[{icon:'coins',name:'Taxes',info:`${RATES[rate(2)].n}${rate(2)?`: ${RATES[rate(2)].a} of what people earn`:''}. ${last(2)} People are ${mood(2)}.`,cost:'',label:'Change',go:()=>panel(2,back)}]:[];
const page=()=>{const l=T4.filter(on);return l.length?`<div class="town"><h3>Taxes</h3>${l.map(t=>`<p><b>${name(t)}</b>: ${RATES[n.rate[t]].n.toLowerCase()}${n.rate[t]?`, ${RATES[n.rate[t]].a} of what people earn`:''}. ${t===2&&!who(2)?'There is no treasurer to collect it.':n.rate[t]?last(t):''} People are ${mood(t)}.</p>`).join('')}</div>`:''};
// for the people you talk to
const seen=t=>on(t)&&(t!==2||who(2))?` The stranger rules this town and takes ${rate(t)?`${RATES[rate(t)].a} of what people earn in tax`:'no tax'}. People are ${mood(t)}.`:'';

const num=(v,a,b,d)=>Number.isFinite(+v)&&v!==null?clamp(+v,a,b):d;
return{RATES,on,rate,set,panel,offers,talk,row,page,seen,visit,update,pass,pull,leave,left,ask,payers,due,unwilling,round,begin,finish,mood,report,get n(){return n},
 save:()=>({rate:n.rate,sore:n.sore.map(v=>+v.toFixed(1)),go:n.go.map(v=>+v.toFixed(2)),done:n.done,bag:n.bag,mark:Object.fromEntries(Object.entries(n.mark).filter(([id])=>folk(id)).map(([id,v])=>[id,Math.round(v*10)/10])),book:n.book,was:n.was.map(v=>Math.round(v*10)/10)}),
 load(d){for(const t of T4)if(round[t]){const o=round[t];round[t]=null;free(o.who);release(o.f)}for(const f of everybody()){if(f.dodge)unhide(f);if(f.taxed)free(f)}slow=2;seen_={};iday=null;n=fresh();if(!d||typeof d!=='object')return;
  const l=(k,a,b,w)=>{if(Array.isArray(d[k]))n[k]=T4.map(t=>{const v=num(d[k][t],a,b,n[k][t]);return w?v|0:v})};l('rate',0,4,1);l('sore',0,100);l('go',0,3);l('done',-2,1e6,1);l('bag',0,1e6);l('was',0,1e6);
  for(const id in d.mark||{})if(d.mark[id]>=0)n.mark[id]=+d.mark[id];if(Array.isArray(d.book))n.book=T4.map(t=>{const b=d.book[t];return b&&typeof b==='object'?{day:b.day|0,got:num(b.got,0,1e6,0),seen:b.seen|0,no:b.no|0,who:(Array.isArray(b.who)?b.who:[]).filter(q=>typeof q==='string').slice(0,3),poor:b.poor|0}:null})},
 // a round broken off by saving and loading: what had been collected goes where it was going
 ready(){for(const t of T4)if(n.bag[t]&&!round[t]&&econ()){if(on(t))hand(t);else hand0(t)}}}}})();
