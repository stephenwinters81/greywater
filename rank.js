// Your place in the valley: stranger, working hand, householder, one of the watch, and captain, who can take guards out to a bandit camp.
// Saved under s.rank. It leans on work.js for what the towns think of you, and on raids.js for the guards themselves.
const Rank=(W,h)=>{ // h: log, banner, say, give, work, roof, combat, camps, raids, hero, ui, save
const DAY=W.DAY,LAWMEN=Captains,TOWN=['Greywater','Thornmere','','Saffra'],END=['Goodbye.',0],best=()=>Math.max(...h.work().n.rep),dist=(a,b)=>Math.hypot(a.x-b.x,a.z-b.z);
const fresh=()=>({at:0,jobs:0,rounds:0,fights:0,pay:DAY,rest:0});let n=fresh(),party=[],goal=null,tick=0;
// tests: [what it takes, how far along you are, how far you need to be]
const RANKS=[
{n:'Stranger',gives:''},
{n:'Working hand',tests:()=>[['Jobs done',n.jobs,3],['Standing in a town',Math.max(0,best()),10]],gives:'Every job you do well raises your standing a little more.'},
{n:'Householder',tests:()=>[['A finished house, or a room by the week',h.roof()?1:0,1],['Standing in a town',Math.max(0,best()),30]],gives:'You get better prices in every town.'},
{n:'One of the watch',ask:1,tests:()=>[['Night rounds walked',n.rounds,2],['Raids or camps fought',n.fights,1],['Standing in a town',Math.max(0,best()),40]],gives:'You are paid 5 coins a day, and one guard will come with you to a camp.'},
{n:'Captain',ask:1,tests:()=>[['Raids or camps fought',n.fights,3],['Combat level',h.combat(),5],['Standing in a town',Math.max(0,best()),60]],gives:'You are paid 12 coins a day, and can lead every guard the town can spare.'}];
const n_=()=>h.work().n.rep.reduce((a,v,i,l)=>v>l[a]?i:a,0);// the town that thinks most of you is the one that pays
const met=i=>!!RANKS[i]&&RANKS[i].tests().every(([,a,b])=>a>=b),WAGE=[0,0,0,5,12],TAKE=[0,0,0,1,4];
function rise(){n.at++;const r=RANKS[n.at];h.banner(r.n,'Your place in the valley',3);h.log(`You are now: ${r.n.toLowerCase()}. ${r.gives}`,'g');h.ui();h.save()}
// the first two come by themselves. The watch has to be asked
function look(){const r=RANKS[n.at+1];if(r&&!r.ask&&met(n.at+1))rise()}
function did(what){if(what==='job'||what==='round')n.jobs++;if(what==='round')n.rounds++;if(what==='fight')n.fights++;look();h.ui()}

// ---- guards who come with you
function muster(t){const l=h.raids().watch.filter(f=>!(f.id in LAWMEN)&&townIn(f.town)===t&&!f.busy&&!f.lead&&!f.hire&&!f.keep&&!(f.down>0)&&(!f.hidden||f.bunk)).slice(0,TAKE[n.at]);if(!l.length)return false;party=l;l.forEach((f,i)=>{f.lead=i+1;f.path.length=0;f.way=null});n.rest=DAY*.5;const p=h.hero();goal=[...h.camps()].sort((a,b)=>dist(a,p)-dist(b,p))[0];h.save();return true}
// won: the camp is down. They see themselves home either way
function dismiss(won){if(!party.length)return;party=party.filter(f=>!f.slain);for(const f of party){f.lead=0;f.leave=14;f.way=null}if(won&&party.length)h.raids().say(party[0],['That is that. Well led.','Good work. Home, and supper.']);party=[];goal=null}
function cleared(){did('fight');if(!party.length)return;const c=n.at>3?30:15;h.give('coins',c);h.wage(n_(),c);h.log(`The town pays you ${c} coins for seeing the guards through it.`,'g');dismiss(true)}
function offers(id){if(!(id in LAWMEN))return[];const t=LAWMEN[id],o=[],up=RANKS[n.at+1];
 if(up&&up.ask&&n.at>=2)o.push([n.at===2?'I want to join the watch.':'I think I could lead.',()=>{if(!met(n.at+1)){const l=RANKS[n.at+1].tests().filter(([,a,b])=>a<b).map(([w,a,b])=>`${w.toLowerCase()}: ${Math.floor(a)} of ${b}`);return h.say(`Not yet. I would want to see more of you first. (${l.join('; ')})`,[END])}rise();h.say(n.at===3?'You have walked the rounds and stood your ground. That is all there is to it. Five coins a day, and somebody will come with you if you go looking for bandits.':'They listen to you. I have watched them do it. Captain, then. Take whoever I can spare, and bring them back.',[END])}]);
 if(n.at>2){if(party.length)o.push(['Send them home. We are done.',()=>{dismiss();h.say('Right. They will be glad of their suppers.',[END])}]);
  else o.push([n.at>3?'I need guards. I am going after a camp.':'Will somebody come with me to a camp?',()=>{if(!h.camps().length)return h.say('There is no camp out there that we know of. Enjoy it while it lasts.',[END]);if(n.rest>0)return h.say('They have only just got their boots off. Give them until later.',[END]);if(h.raids().raid&&!h.raids().raid.lair)return h.say('Not while there are bandits here in town.',[END]);if(h.work().n.rep[t]<10)return h.say('Not for somebody this town does not know.',[END]);
   if(!muster(t))return h.say('I have nobody to spare just now.',[END]);const names=party.map(f=>f.name.split(/[ ,]/)[0]);h.log(`${names.join(', ')} ${names.length>1?'are':'is'} with you. The camp is marked on your map in gold.`,'b');h.say(`${names.length>1?names.slice(0,-1).join(', ')+' and '+names.at(-1)+' will':names[0]+' will'} go with you. Keep together, and do not let them ring you.`,[END])}])}return o}

function update(dt){pass(dt);if((tick+=dt)<1)return;tick=0;look();if(party.length){if(goal&&!h.camps().includes(goal))goal=h.camps()[0]||null;if(!goal)dismiss()}}
function pass(t){n.rest=Math.max(0,n.rest-t);if(!WAGE[n.at])return;n.pay-=t;while(n.pay<=0){n.pay+=DAY;if(best()>=10){h.give('coins',WAGE[n.at]);h.wage(n_(),WAGE[n.at]);h.log(`Your day's pay from the watch: ${WAGE[n.at]} coins.`,'g')}}}
function page(){const r=RANKS[n.at],up=RANKS[n.at+1];return`<div class="town"><h3>${r.n}</h3>${r.gives?`<p>${r.gives}</p>`:''}${up?`<p>To become ${n.at===2?'one of the watch':'a '+up.n.toLowerCase()}${up.ask?`, ask ${(l=>l.length>1?l.slice(0,-1).join(', ')+' or '+l.at(-1):l[0]||'whoever leads the watch')(h.raids().watch.filter(f=>f.id in LAWMEN).map(f=>f.name.split(/[ ,]/)[0]))} once you have`:''}:</p>${up.tests().map(([w,a,b])=>`<p class="rk ${a>=b?'ok':''}">${a>=b?'✓':'○'} ${w}${b>1?`: ${Math.min(Math.floor(a),b)} of ${b}`:''}</p>`).join('')}`:''}</div>`}
const css=document.createElement('style');css.textContent='.town .rk{margin:0 0 3px;color:#b9c0ba}.town .rk.ok{color:#a5dba0}';document.head.append(css);
return{did,cleared,dismiss,offers,update,pass,page,muster,get n(){return n},get party(){return party},goals:()=>goal?[goal]:[],bonus:()=>n.at>0?1:0,edge:()=>n.at>1?16:0,
 seen:()=>n.at>1?` The stranger is ${['','','a householder here','one of the town watch','a captain of the town watch'][n.at]}.`:'',
 save:()=>({at:n.at,jobs:n.jobs,rounds:n.rounds,fights:n.fights,pay:Math.round(n.pay),rest:Math.round(n.rest)}),
 load(d){for(const f of party){f.lead=0;f.leave=.01}party=[];goal=null;n=fresh();if(d&&typeof d==='object'){n.at=W.clamp(d.at|0,0,RANKS.length-1);for(const k of['jobs','rounds','fights'])n[k]=Math.max(0,d[k]|0);if(d.pay>0)n.pay=Math.min(+d.pay,DAY);if(d.rest>0)n.rest=Math.min(+d.rest,DAY)}}}};
