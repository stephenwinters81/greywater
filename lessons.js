// Learning to make things. You begin with four coins and no tools. Either smith will teach you, a stage at a time,
// once the town he lives in thinks well enough of you. h: rep(town), say, close, toil, log, banner, xp, sfx, npc(id), save, ui
const Lessons=(W,h)=>{
const SMITH={brannoc:{town:0,at:[6.3,16.6]},garrick:{town:1,at:[42.6,433.6]},idris:{town:3,at:[358.8,311.2]}},TOWN=['Greywater','Thornmere','','Saffra'];
// trust: how well the town must know you. makes: what you can make afterwards. blows: how many strokes the lesson takes
const LESSONS=[
{id:'tools',name:'Simple tools',trust:15,blows:5,makes:['axe','pick','rod','whetstone'],ask:'Stick, stone, and a lashing that holds. An axe, a pickaxe, a rod. Do it with me, and mind your thumbs.',done:'That will do. Take sticks and stones to a workbench and make your own.'},
{id:'camp',name:'Camp gear and the bow',trust:25,blows:6,makes:['bow','arrow','roll','tent','cap','leather','buckskin','boarcoat','furcloak','waterskin','quilted'],ask:'Nights are long out there. I will show you how to bend a bow, stitch a hide and pitch a roof.',done:'You will not freeze, then. Arrows are quick to make, so make plenty.'},
{id:'iron',name:'Working iron',trust:38,blows:7,makes:['ironbar','short','iron','helm','mail','shield','jambiya','scimitar','casque','scale','dhal'],ask:'Now the real work. Heat it, hit it, and do not stop because your arm says so.',done:'Good. Ore into the fire, bars onto the anvil. The rest is practice.'},
{id:'steel',name:'Steel and silver',trust:60,blows:9,makes:['steelbar','silverbar','steel','falchion','targe','greathelm','argent','long','plate','folded','great','shamshir','kilij','dhal2','crowned','moon','saif','mirror','watered','greatscim'],ask:'I do not show this to many. Watch the colour, not the hammer.',done:'There is nothing more I can teach you. Now go and get better than me.'}];
let know=[];
const of=k=>LESSONS.find(l=>l.makes.includes(k)),knows=k=>{const l=of(k);return!l||know.includes(l.id)},next=()=>LESSONS.find(l=>!know.includes(l.id));
// what a smith says when you ask to be taught
function offers(id){const s=SMITH[id],l=next();return s&&l?[['Will you teach me to make things?',()=>ask(id,s,l)]]:[]}
function ask(id,s,l){const r=h.rep(s.town);
 if(r<l.trust)return h.say(know.length?`You are not ready for that one, and ${TOWN[s.town]} is not ready to have me show you. Keep doing right by people.`:`I teach people this town can vouch for, and nobody here knows you yet. Ask around for work. Do it well, and come back.`,[['Goodbye.',0]]);
 h.say(l.ask,[['Show me.',()=>begin(id,s,l)],['Another time.',0]])}
// the lesson itself is work at his anvil, struck in time
function begin(id,s,l){h.close();const boss=h.npc(id);let at=null,far=-1;
 for(let i=0;i<24;i++){const a=i/24*6.283,x=s.at[0]+Math.sin(a)*.95,z=s.at[1]+Math.cos(a)*.95;if(!W.free(x,z))continue;const d=boss?Math.hypot(boss.x-x,boss.z-z):1;if(d>far){far=d;at={x,z,f:a+Math.PI}}}
 if(!at)return h.log('There is no room at the anvil just now.');
 h.toil({...at,n:l.blows},{act:'hammer',tool:'hammer',every:1.3,hit:.72,rate:1.05,on:'Press E as the hammer lands',good:'That is it.',sound:f=>f.clang()},0,done=>{if(done)learn(l)})}
function learn(l){if(know.includes(l.id))return;know.push(l.id);h.banner(l.name,'You have learned');h.log(`"${l.done}"`,'g');h.log(`You can now make: ${l.makes.filter(k=>!ITEMS[k].slot||!!ITEMS[k].east===(h.hero().x>176)||['bow','furcloak'].includes(k)).map(k=>ITEMS[k].n.toLowerCase()).join(', ')}.`,'g');h.xp('Smithing',12);h.ui();h.save()}
// for the Town tab: the next lesson and what it asks of you
function page(){const l=next();if(!l)return'<p>The smiths have taught you everything they know.</p>';const r=Math.max(h.rep(0),h.rep(1),h.rep(3)),open=r>=l.trust;
 return`<p><b>Next lesson: ${l.name.toLowerCase()}.</b> ${open?`A smith will teach you now. Ask ${h.rep(0)>=l.trust?'Brannoc':h.rep(1)>=l.trust?'Garrick':'Idris'}.`:`A smith teaches it once his town trusts you more: ${Math.max(0,Math.floor(r))} of ${l.trust}. Paid work earns trust.`}</p>`}
// a save from before there were lessons keeps everything it could already do
return{LESSONS,knows,offers,page,learn,next,load(d){know=Array.isArray(d)?LESSONS.map(l=>l.id).filter(i=>d.includes(i)):LESSONS.map(l=>l.id)},get know(){return know}}};
