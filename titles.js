// What people call you. In a town you hold you are its lord, with more than one town you are a king, and in Saffra the word is shah.
// People elsewhere have heard who holds what, but you are not their lord. A town that was taken by force needs time to get used to you,
// and in a town you have lost nobody calls you lord any more.
// Who holds each town is kept by realm.js. Without it only the town you founded yourself is yours. New lines here are text only: there are no recordings of them.
// Titles(W, h) gives titles. h: estate, seats(), folk, rep(town), like(id), hero, hour, say2, log, quiet()
const Titles=(()=>{
const any=l=>l[Math.random()*l.length|0],R=Math.random;
// $ is how they address you (my lord), and @ is the bare word (lord). Both get a capital at the start of a sentence
const GREET={
maren:'$. Come in, sit, and I will treat you exactly as before, only with a cleaner mug.',
brannoc:'$. Bad knees, so I do not bow. What needs mending?',
oswin:'Good day, $. I have told the children how to address you. Pip has asked whether it costs extra.',
tobin:'Hello, $! Soot can nearly say it. He says "bread", but he means you.',
ysolde:'$. The price is the same, but I will smile more.',
hesk:'$. Out here? Mind your boots.',
cinder:'$! I would light something in your honour, but Sella has asked me not to.',
rime:'$. You may stay, if you are quiet about it.',
nettle:'Ah, $. The trees have heard. They took it very calmly.',
edda:'Mind the seedlings, $. They do not know who you are.',
corin:'$. I would take my hat off, but there are chips in it.',
wenna:'$! Is that the shirt you go about in? Give it here on washday.',
aldous:'$, is it? I have sat by this fire through a good few of those. Pull up a stool.',
jory:'Shh, $. Sorry. They were nearly biting.',
wil:'$! Sit down. Nobody has told you about the pike properly.',
dunstan:'$. The bridge is still there. I checked.',
merrin:'$. Road is clear, and I saw you coming a long way off.',
joss:'$! All in order. The boots still leak, but that is not a complaint.',
freya:'$. You are standing well. Keep it up, people copy it.',
hild:'$. A quiet night, which is how I like to report it.',
petra:'$! Elbows in, the tray is hot whoever you are.',
linnet:'Good day, $. The round ones are mine. I mean, I made them. They are for everybody.',
marrick:'$. I would get up, but you have caught me sitting down.',
bettany:'$! I told everybody first, you know. I tell everybody everything first.',
osric:'Good evening, $. The lamps are all lit. I told them you might look.',
pip:'Are you really the @? Do you have to go to bed when people say?',
nell:'Hello, $. Are you going to be fair? It is the main thing.',
rafe:'Halt! Oh. $. You can pass. You can always pass.',
greta:'$! The good chair is yours. It is the one that does not rock.',
garrick:'$. If it holds a boat together, you have it by morning.',
tilda:'Trout for you, $? The big one was looking at you anyway.',
rowan:'$. Try the honey. One spoon, on the house. One.',
hamish:'$. Do not lean on her, please. She is still not finished.',
una:'Hm. $.',
bram:'$. Stand that side, or you will smell of smoke at supper.',
sunniva:'Hello, $! I cannot curtsey, I would drop forty knots.',
odette:'Slowly, $. The bees have not been told.',
colm:'$! I once rowed a man who said he was important. He was sick on my boots. Sit down.',
ivo:'$. The jetty is quiet, and everybody is keeping to the left.',
signy:'Good day, $. Lovely light on the water, and nothing under it to worry about.',
tor:'$! All well. Have you eaten? You ought to eat, with all that to look after.',
wren:'You are the @! Can you climb? I bet you are not allowed.',
teo:'I am a heron, $. Herons do not bow.',
zahra:'Welcome, $. Sit. Tea first, and the troubles of the town after.',
idris:'Peace to you, $. Show me the sword. A @ should not carry a dull one.',
samira:'$! For you the same good price as for everybody. I would not insult you with less.',
yusuf:'A fig, $? If you like it, tell people. If you do not, tell nobody.',
karima:'$. You have a waterskin with you? Good. I would hate to lose a @ to the sun.',
hakim:'$. Mind the chips. They do not know better.',
layla:'$! Come and choose a red. People will be wearing it by next week.',
omar:'The path, $, if you please. The beans are nearly ready.',
farid:'$! She would sail beautifully for you. She sails beautifully for anybody.',
nura:'$. I would offer my hand, but look at it.',
musa:'$. That one is chewing your cloak. She does it to everybody she likes.',
salah:'Keep to the side, $. The last one kicks, and he has no respect at all.',
bashir:'Sit, $, sit. You are in time for the well that moved.',
rashid:'$. The gate is quiet and the guard is awake.',
amina:'$. Nothing on the road but dust, and it is only a little dust.',
jamal:'All well, $! It is hot, but I am told you cannot change that.',
dunya:'Can a @ hop? All the way round? I will count.',
sami:'$, I am going to have a boat. You can come on it.',
tamsin:'$. Your own floor, and I have only just swept it.',
tilly:'$! Sit anywhere. It is all yours, so you cannot get it wrong.',
oda:'$. Tell me what, and tell me where. I will argue about the where.',
cass:'$. Oda has the plan. I have the axe.',
dunn:'Hm. $.',
evie:'$! Coming to carry something? No? Worth asking.',
sheriff:'$. All quiet, and all written down.',
godric:'$. Say the word, and I will find the men for it.'};
// people with no line of their own
const PLAIN=['Good day to you, $.','$. What can I do for you?','$! I did not see you there.','You have a moment for me, $? Good.'],
WATCH=['$. All quiet.','Nothing to report, $.','$. We are keeping our eyes open.'],
CHILD=['Are you the @? You do not look like a @. You look normal.','Hello, $! Did I say it right?','My mother says I have to say $. So, $.'];
const SORE=['$. That is what we have to say now, is it not?','What do you want? $, I should say.','They took the old flag down on a working day. What is it, $?','I will call you $. Do not ask me to like it yet.','$. I have work to do, if that is still allowed.'],
SOREWATCH=['$. I stand where I am told.','I wear your colours, $. Give me time with the rest.'],
SORECHILD=['Everybody was shouting when you came. I did not like it.','I am supposed to say $. I have said it now.'];
// a town that used to be yours
const LOST=['I nearly called you $. Old habit.','You stayed, then. You will find it is the same town from down here.','You used to be @ here. Now you can queue like the rest of us.','No titles today, I am afraid. There is somebody else for that now.'],
LOSTSORE=['Not so tall now, are you?','I do not have to call you anything any more.'],
OWN=['It is not your flag up there, but it is still your town to me. Quietly.','I know. I nearly said $ as well. Keep your head down.'],
LOSTCHILD=['Are you not the @ any more? Did you do it wrong?'],
EXILE=['You are not meant to be here. I have not seen you. Go.','Are you mad? If the watch sees you, we are both in trouble.','They sent you away, and here you are. Make it quick.'],
EXILEWATCH=['You were told to stay away. Turn round and walk.'];
// somewhere you do not rule. # is what they have heard about you
const HEARD=['You are the one who holds #, are you not? Well. Here you pay like anybody else.','I know who you are. They say # is yours now. Good day to you.','So that is what the @ of # looks like. I thought you would be taller.'],
HEARDFEAR=['You hold # now, people say. I hope you are only here to shop.','I know whose flag flies over #. You will forgive me if I keep an eye on you.'],
HEARDCHILD=['Is it true that you have a whole town? Where do you keep it?'],
PEER=['Ah, the @ of #. Sit, and tell me whether yours complain as much as mine.','You hold #, they tell me. I hold this. Let us both keep it that way.'],
// a ruler you have put out of their seat
FALLEN=['You have the high seat now. See that you look after them.','$. There, I have said it. It gets easier, they tell me.','I still live here, and I still have opinions. Nobody has to listen to them any more.'];
// said in passing, seen over their heads
const PASS={good:['$.','Good to see you, $.','Mind yourself, $.'],sore:['$.','Hm. $.'],lost:['There goes our old @.'],exile:['Is that not...? They were sent away.'],child:['Look! It is the @!']};
const TOWN=['Greywater','Thornmere','','Saffra'],SETTLE=6;// SETTLE: days until a town that was taken stops minding because of that
const cap=t=>t.replace(/(^|[.!?]["”]? +)([a-z])/g,(a,b,c)=>b+c.toUpperCase());

return(W,h)=>{
const DAY=W.DAY,T=[0,1,2,3],real=()=>typeof Realm!=='undefined';
let had=[0,0,0,0],sore=[0,0,0,0],last='',told=new Set(),wait=8,ready=false;const hush=new WeakMap();
const name=t=>t===2?h.estate.open()&&h.estate.E.name||'the new town':TOWN[t];
const town=e=>e.own?2:e.town||0,owner=t=>real()?Realm.owner(t):t;
const mine=t=>owner(t)===2&&(t!==2||h.estate.open()),held=()=>T.filter(mine);
const exiled=t=>real()&&typeof Realm.exiled==='function'&&!!Realm.exiled(t);
// how you stand in a town: 'ruler', 'exile', 'lost' (it was yours, and you may still walk about in it) or ''
const status=t=>mine(t)?'ruler':exiled(t)?'exile':had[t]&&(t!==2||h.estate.open())?'lost':'';
// the quartermaster serves you whether or not you hold anything, even after your town has fallen
const loyal=e=>e.id==='godric'&&had.some(Boolean),lordTo=e=>loyal(e)||status(town(e))==='ruler';
const word=t=>t===3?'shah':held().length>1?'king':'lord';
const call=t=>{const w=word(t);return w==='king'?'Your Majesty':'my '+w};
// how somebody in a town of yours takes it: they like you, they mind, or neither
function mood(e){if(loyal(e))return'good';const t=town(e),l=h.like(e.id)*8;if(t===2&&owner(2)===2)return l<-8?'sore':'good';const k=l+h.rep(t)-60*sore[t]/(SETTLE*DAY);return k<-10?'sore':'good'}
const list=l=>l.length>1?l.slice(0,-1).join(', ')+' and '+l.at(-1):l[0];
// what you are known for elsewhere: the towns you hold, and the word used for that here
const lands=()=>list(held().map(name)),fill=(l,t,v=call(t))=>cap(l.replace(/#/g,lands).replace(/@/g,word(t)).replace(/\$/g,v));
const watchman=e=>!!e.watch;

// what people say to somebody they do not know yet, which would be odd to hear from your own townspeople
const NEW=/somebody new|traveller|stranger|know your face|come from|came by|welcome to|over the mountains|who goes there|good person/i;
// ---- a whole greeting, or null when they say what they would have said anyway
function greeting(e,line){const t=town(e),s=lordTo(e)?'ruler':status(t),kid=e.child,pick=l=>fill(any(l),t);
 if(s==='ruler'){if(e.ruler)return pick(FALLEN);if(mood(e)==='sore')return pick(kid?SORECHILD:watchman(e)&&R()<.6?SOREWATCH:SORE);
  if(R()<.45&&!NEW.test(line))return null;return pick(GREET[e.id]?[GREET[e.id]]:kid?CHILD:watchman(e)?WATCH:PLAIN)}
 if(s==='exile')return pick(watchman(e)?EXILEWATCH:EXILE);
 if(s==='lost'){if(told.has(e.id)&&R()<.7)return null;told.add(e.id);return pick(kid?LOSTCHILD:t===2?OWN:h.rep(t)<0?LOSTSORE:LOST)}
 if(!held().length)return null;if(told.has(e.id)&&R()<.85)return null;told.add(e.id);
 return pick(e.ruler?PEER:kid?HEARDCHILD:held().some(q=>q!==2)?HEARDFEAR.concat(HEARD):HEARD)}
// puts the title into a line that was written without one, where a person would say it
const PET=/, (?:love|my dear|friend|my friend|traveller|stranger)(?=[.,!?])/;
function add(line,v){if(/^\W*$/.test(line)||/\b(my (lord|king|shah)|your majesty)\b/i.test(line)||line[0]==='(')return line;if(PET.test(line))return line.replace(PET,', '+v);
 const m=/^([^.?!"“:]{2,48})([.?!])(?=\s|$)/.exec(line);return m?m[1]+', '+v+line.slice(m[1].length):`${cap(v)}. ${line}`}
// every written line goes through here on its way to the screen. first: it opens the conversation
function say(line,e,first){if(!e||e.beast||typeof line!=='string')return line;const t=town(e),hello=first&&(line===last||line===(e.idle||[])[0]);last='';
 if(hello){const g=greeting(e,line);if(g)return g}
 // somebody with business of their own to talk about still knows that you were sent away
 if(first&&!loyal(e)&&status(t)==='exile')return'You should not be here. Be quick. '+line;
 if(!lordTo(e)||e.ruler)return line;
 return first||R()<(e.child?.2:mood(e)==='sore'?.15:.33)?add(line,call(t)):line}
// called when a conversation opens: remembers which greeting was given, so that other business (a request, a refusal) is never swapped for one
function meet(e){last='';const f=HELLO[e.id];if(!f||f.told)return;const g=()=>{const l=f();last=f.firm&&f.firm()?'':l;return l};g.told=1;HELLO[e.id]=g}

// ---- for free conversation
const ruler=t=>{const s=h.seats(),r=s&&s.ruler&&s.ruler(t);return r?r.name:''};
function facts(e){const t=town(e),s=status(t),v=call(t),w=word(t),o=[];
 for(const q of T){if(q===2&&!h.estate.open())continue;const r=ruler(q),a=owner(q);
  if(mine(q))o.push(q===2?`${name(q)} is ruled by the newcomer, who founded it.`:`${name(q)} is ruled by the newcomer, whose soldiers took it${r?` from ${r}, who still lives there without power`:''}.`);
  else if(a!==q)o.push(`${name(q)} was taken by soldiers from ${name(a)}, and is ruled from there${r?`, not by ${r} any more`:''}.`);else if(r)o.push(`${name(q)} is ruled by ${r}.`)}
 if(!o.length&&!s)return'';
 let you='';if(s==='ruler'){you=`The newcomer rules ${name(t)}, where you live, and is your ${w}. You know this well. Address them as "${v}", naturally and not in every sentence, and never as a stranger or a newcomer.`;
  if(e.ruler)you+=` You ruled here yourself until they took it from you. You say the title drily.`;
  else if(mood(e)==='sore')you+=` The town was taken by force ${sore[t]>0?'not long ago':'and you have not forgiven it'}, and you resent it. You use the title because you must, stiffly, and you may say what you think of it, without threats.`;
  else you+=` You are used to it. You are respectful in your own manner, and still say what you think. They are a neighbour with a title, not a hero.`;
  if(e.child)you+=' You are a child and find it interesting.'}
 else if(loyal(e))you=`The newcomer has lost ${name(2)}, but you still serve them as quartermaster, and to you they are the rightful ${w}. Address them as "${v}", naturally and not in every sentence.`;
 else if(s==='exile')you=`The newcomer used to rule ${name(t)}, where you live, lost it, and was sent away. They are not allowed here. Do not call them ${w}. You are uneasy about being seen with them.`;
 else if(s==='lost')you=`The newcomer used to rule ${name(t)}, where you live, but lost it, and still comes and goes here as an ordinary person. Do not call them ${w} or "${v}". You remember when people did.${t===2?' They founded the place, and the tavern and the land are still theirs.':''}`;
 else if(held().length)you=`The newcomer rules ${lands()}, and you have heard so. They do not rule ${name(t)}, where you live. They are not your ${w}, so do not call them "my lord" or "Your Majesty"; you may mention what they hold.${held().some(q=>q!==2)?' You know that they took a town by force, and wonder about your own.':''}`;
 else you='The newcomer rules nothing. Do not give them a title.';
 return`\n\nWHO RULES WHERE\n${o.join(' ')}\nThese are plain facts that everybody knows, and you may talk about them. "The newcomer" and "the stranger" in these notes are only names for the player.\n${you} If you spoke to them differently earlier in the conversation, things have changed since.`}
// the brief from people.js, with who you are put right
function brief(text,e){const t=town(e),s=status(t),is=s==='ruler'?`the ${word(t)} of ${name(t)}`:s?`who once ruled ${name(t)} and does not any more`:held().length?`the ruler of ${lands()}, visiting ${name(t)}`:'';
 return(is?text.replace(/The player is "the newcomer", [^\n]*?\. Reply only/,()=>`The player is called "the newcomer" in these notes, and is ${is}. Reply only`):text)+facts(e)}
// who is speaking, in the record of the conversation
const speaker=e=>lordTo(e)?`Your ${word(town(e))}`:'The stranger';

// ---- in passing
function pass(e){const t=town(e),s=lordTo(e)?'ruler':status(t),l=s==='ruler'?e.child?PASS.child:mood(e)==='sore'?PASS.sore:h.hour()<11&&h.hour()>4?[...PASS.good,'Good morning, $.']:h.hour()>17.5?[...PASS.good,'Good evening, $.']:PASS.good:PASS[s];return l?fill(any(l),t):''}
function update(dt){age(dt);if(h.estate.open()&&!had[2]){had[2]=1;if(ready&&mine(2))rise(2)}ready=true;
 if((wait-=dt)>0)return;wait=2;if(h.quiet()||!T.some(status))return;const p=h.hero();
 const f=h.folk().find(f=>!f.hidden&&!f.beast&&!f.ruler&&!f.busy&&!f.bed&&!f.enemy&&!(f.down>0)&&!(f.flee>0)&&f.m&&f.m.root.visible&&!(hush.get(f)>clock)&&Math.hypot(f.x-p.x,f.z-p.z)<4.2&&status(town(f)));if(!f)return;
 const l=pass(f);if(!l)return;hush.set(f,clock+150);wait=14+R()*12;h.say2(f,l)}
let clock=0;function age(dt){clock+=dt;for(const t of T)if(sore[t]>0)sore[t]=Math.max(0,sore[t]-dt)}
// ---- a town changes hands
function rise(t){const n=held().length,w=word(t);h.log(n===2?`You hold two towns now, so people have started to call you king.`:`The people of ${name(t)} will call you ${w} now.`,'b')}
if(real())Realm.on(({t,now,was,how})=>{if(how==='load')return;told.clear();if(was===2&&(t!==2||h.estate.open()))had[t]=1;if(now===2&&was!==2){if(t!==2)sore[t]=SETTLE*DAY;had[t]=1;rise(t)}});
return{say,meet,brief,facts,speaker,status,word,call,mood,held,greeting,add,update,pass:age,GREET,
 save:()=>({had:had.slice(),sore:sore.map(Math.round)}),
 load(d){told.clear();last='';wait=8;ready=false;const o=d&&typeof d==='object'?d:{},n=(l,i,m)=>Array.isArray(l)&&l[i]>0?Math.min(+l[i],m):0;had=T.map(t=>n(o.had,t,1)||(mine(t)&&t!==2?1:0));sore=T.map(t=>n(o.sore,t,SETTLE*DAY))}}}})();
