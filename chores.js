// More work, of more kinds, in every town. work.js still does the asking, the rhythm, the pay and what a town thinks of you. This file holds
// what there is to do, and shows it being done: weeds that go one by one, leaves that are swept up, washing that comes out of the basket.
// A task is one of these:
//   how      stroke by stroke at marked places, as in work.js. of 'site': beside whatever the builders are putting up
//   carry    things for people, a number of them or one by name
//   bring    [what, how many]: they need it, and you find it wherever you like
//   clear    'bush' or 'boulder', and how many: real ones just outside town, which are gone afterwards. You keep what comes of them
//   find     something lost near town. You are told roughly where, and have to look
//   stray    a sheep that has wandered off, and follows you home
// after: how many tasks you must have done for that person first. trust: how well the town must know you. kind: what they pay with when the town is out of coins
// Chores(W, h). h: work, clearing, towns, who, hero, hour, count, take, give, find, beast, cry, log, trees
const Chores=(()=>{
const T=THREE,{sin,cos,PI,random:R,min,max,floor,round,hypot}=Math,{Kit,bend,box,cyl,ball,lathe,shade,stoneG}=Models;
const CENTRE={0:[0,20],1:[34,430],3:[350,292]},REACH={0:[13,40],1:[12,36],3:[14,42]};
const CLEAR={bush:{act:'chop',tool:'axe',every:1.5,hit:.76,rate:.62,n:6,on:'Press E as the axe lands',good:'Right at the root.',sound:s=>s.chop(.5)},boulder:{act:'rock',tool:'pick',every:1.55,hit:.64,rate:1/.95,n:11,on:'Press E as the pick lands',good:'It cracks right across.',sound:s=>s.clang()}};
const TASKS={
edda:{
 sow:{how:'hoe',pay:11,verb:'Draw',thing:'the seed rows',ask:'The late rows want drawing before I can sow. Three of them, straight as you can. The turnips notice.',done:'Straight enough. Now it is up to the rain.',at:[[13.5,Field.row(0)+.71,PI],[17,Field.row(2)+.71,PI],[20,Field.row(4)+.71,PI]],n:6},
 poles:{bring:['stick',8],pay:9,ask:'My beans have nothing to climb. Bring me eight good pieces of kindling, would you? Long ones.',done:'Up they go. In a week you will not see the sticks.'},
 bushes:{clear:['bush',2],pay:13,ask:'There are bushes seeding all over my rows. Two of the worst are just outside town. Cut them out, and keep what you cut.',done:'Good. That is two fewer to argue with.'},
 trowel:{find:'tool',name:'Edda’s trowel',pay:9,ask:'I have put my good trowel down somewhere, and it has been down there for two days.',done:'That is the one! It was my mother’s. Thank you.'}},
maren:{
 logs:{bring:['log',3],pay:14,ask:'The fire eats like a carter. Three lengths of timber would see us through the evening.',done:'Lovely. Put them by the hearth, and mind the cat.',kind:['stew',2]},
 trout:{bring:['trout',2],pay:13,has:'rod',ask:'I promised somebody fish. Two trout, and I will not ask which part of the river.',done:'Still shining. You have saved my good name.',kind:['cooked',2]},
 suppers:{carry:3,pay:11,load:'a covered supper',ask:'Three suppers for three people who are too proud to come in and eat. Will you take them round?',done:'And they took them? Ha. I knew it.',kind:['stew',2]},
 key:{find:'key',name:'the cellar key',pay:10,ask:'The cellar key fell out of my apron on a walk. If you find it, there may still be beer tonight.',done:'Bless you. You have no idea how thirsty this town gets.',kind:['bread',3]}},
corin:{
 kindling:{bring:['stick',10],pay:10,ask:'Everybody wants logs and nobody thinks about kindling. Ten pieces, and I can stop hearing about it.',done:'Dry, too. That will do nicely.'},
 wedge:{find:'tool',name:'Corin’s splitting wedge',pay:9,ask:'I have lost an iron wedge. It is about as long as your hand, and it is no use to anybody but me.',done:'There it is. I owe you a clean split.'},
 brush:{clear:['bush',3],pay:17,ask:'Three bushes want clearing before I can get a cart through. Kindling is yours if you want it.',done:'I walked it myself. A cart could dance down there now.'},
 order:{bring:['log',12],pay:52,after:3,ask:'You are handy, so here is something bigger. I have an order for twelve lengths of timber and two arms. Fell them where you like.',done:'Twelve. And not a rotten one among them. Any time you want this sort of work, ask.'}},
wenna:{
 linen:{carry:3,pay:10,load:'a bundle of clean linen',ask:'These three bundles are dry and folded, and my feet have given up. Will you take them round?',done:'Clean sheets all over town, and it was us. Thank you.'},
 sheet:{find:'cloth',name:'a runaway sheet',pay:10,ask:'The wind has had one of my best sheets. It cannot have gone far. Sheets are lazy.',done:'Oh, well done. Hardly a leaf on it.'},
 copper:{bring:['stick',6],pay:7,ask:'I cannot boil a wash without a fire. Six bits of kindling?',done:'Now we will have some steam.'}},
marrick:{
 rock:{clear:['boulder',1],pay:16,ask:'There is a boulder out there that has broken two of my wheels. I would like you to break it back. Take a pick from the cart.',done:'I feel better already. So does the axle.'},
 ruts:{bring:['stone',6],pay:11,ask:'The ruts in the road are deep enough to plant. Six stones, and I will fill the worst of them.',done:'Smooth as butter. For a week.'},
 stray:{stray:1,pay:14,ask:'One of the sheep has gone for a walk, and the others are pretending not to know. Bring it back to me, and go gently.',done:'There you are, you woolly idiot. Not you. You I am grateful to.'},
 bolt:{find:'tool',name:'Marrick’s linchpin',pay:8,ask:'I am short of a linchpin. It is somewhere on the ground, and until I have it the cart is a bench.',done:'And now it is a cart again.'}},
petra:{
 oven:{bring:['log',3],pay:13,ask:'The oven is hungry before anybody else is. Three lengths of timber?',done:'That is tomorrow’s bread you have in your arms.',kind:['bread',4]},
 flour:{how:'sweep',pay:8,verb:'Sweep',thing:'the bakehouse step',ask:'Flour, husks and footprints. Sweep the step for me? Two patches.',done:'You could bake on that.',near:[[1.6,1.9],[-1.2,2.4]],n:6,kind:['bread',3]},
 basket:{find:'basket',name:'Petra’s bread basket',pay:8,ask:'I sent a basket out with somebody and it never came home. The somebody did.',done:'Not even any crumbs in it. Well. Birds, I hope.',kind:['bread',3]}},
brannoc:{
 stone:{bring:['stone',8],pay:14,trust:5,ask:'The forge wall wants mending. Eight stones, and not the crumbly sort.',done:'They will hold. Put them there.'},
 rivets:{how:'smith',pay:19,trust:20,verb:'Beat out',thing:'the rivets',ask:'Rivets. Smaller than nails and twice as fussy. You have been here before, so I will only say it once.',done:'I could sell those. I will sell those.',of:[[6.3,16.6,.95]],n:16},
 ore:{bring:['ore',4],pay:28,trust:15,has:'pick',ask:'Four lumps of ore, and I will not ask what the hill said about it.',done:'Good and heavy. That is somebody’s ploughshare.'}},
ysolde:{
 round:{carry:3,pay:11,load:'a parcel from Ysolde',ask:'I have sold three things, and the people who bought them have all gone home without them. Would you?',done:'And nobody wanted their money back? A good day.'},
 purse:{find:'basket',name:'Ysolde’s sample bag',pay:12,ask:'My bag of samples slipped off the pack somewhere. Buttons, mostly. I am fond of them.',done:'All there! Even the horn ones.'},
 pelt:{bring:['hide',1],pay:18,trust:10,ask:'I have a buyer for a deer hide, and no deer hide. Can you help with that?',done:'Beautiful. No holes where it matters.'}},
aldous:{
 stick:{find:'stick',name:'Old Aldous’s walking stick',pay:9,ask:'I had a stick when I went out and I had none when I came in. I would go and look, but, well. I have no stick.',done:'There is my third leg. Sit down a minute, you have earned it.'},
 fire:{bring:['stick',5],pay:7,ask:'My knees tell me it will be a cold one. Five bits of kindling would shut them up.',done:'You are a kind soul. My knees say the same.'},
 note:{carry:'oswin',pay:8,load:'a note from Old Aldous',ask:'Take this note to Oswin, would you? It says he is wrong. He will know what about.',done:''}},
oswin:{
 slates:{carry:3,pay:10,load:'a school slate',ask:'Three slates went out to be used, and I should like three people to use them. Would you hand them round?',done:'Splendid. Now all they need is something to write.'},
 book:{find:'book',name:'the schoolmaster’s book',pay:11,ask:'I was reading while I walked. I arrived, but the book did not.',done:'Page forty. I shall finally know how it ends.'}},
hesk:{
 reeds:{clear:['bush',2],pay:13,ask:'Bushes. They crowd out everything I cut. Two of them, and you will have my thanks and my coins.',done:'Now a reed can breathe.'},
 hook:{find:'tool',name:'Hesk’s reed hook',pay:9,ask:'My hook is lying out there with its feelings hurt. I said some things about it. Would you look?',done:'Ah. We will say no more about it, the hook and I.'}},
bettany:{
 stray:{stray:1,pay:14,ask:'There is a sheep on the loose. I can hear it but I cannot see it. Will you walk it home to me?',done:'In one piece, both of you. Good.'},
 wood:{bring:['log',2],pay:10,ask:'Two lengths of timber, for a shelf. I have been waiting for that shelf since spring.',done:'If Harl does not put it up tonight, I will.'}},
osric:{
 oil:{find:'basket',name:'Osric’s wick box',pay:10,ask:'I have lost my box of wicks, and a lamp without a wick is only an ornament.',done:'Dry as well! The town will have light tonight.'},
 torches:{bring:['stick',7],pay:9,ask:'I am making torches for the watch. Seven good pieces of kindling?',done:'Those will burn half the night.'}},
nan:{
 spindle:{find:'stick',name:'Nan’s spindle',pay:9,ask:'My spindle rolled away. I know how that sounds. They do.',done:'There you are, you rascal. I mean the spindle.'},
 cloth:{carry:2,pay:9,load:'a length of cloth',ask:'Two lengths of cloth, two people who have paid for them. Would you?',done:'Then I can start on the next.'}},
gil:{
 nails:{how:'nails',pay:12,verb:'Straighten',thing:'the bent nails',ask:'A sack of bent nails, and every one of them can be straight again. Shall we?',done:'Good as new. Better. They have a story now.',near:[[1.3,1.2]],n:12},
 pan:{find:'tool',name:'Gil’s tinning iron',pay:9,ask:'I have mislaid my tinning iron. Without it I am only a man with a lot of pans.',done:'Back in business.'}},
harl:{
 thatch:{bring:['stick',12],pay:12,ask:'Thatch needs pegs, and pegs are only kindling with ambition. A dozen pieces?',done:'That is one roof that will not go for a walk.'},
 ladder:{bring:['log',2],pay:10,ask:'My ladder has lost two rungs, and nearly me. Two lengths of timber?',done:'Come up and see the view some time.'}},
rolf:{
 site:{how:'nails',pay:15,site:1,verb:'Hammer on',thing:'the frame',ask:'We have everything we need, so it is all hammering now. Take a hammer and find a gap.',done:'That is an hour we will not have to work. My lot thank you.',n:14},
 timber:{bring:['log',4],pay:17,need:'log',ask:'We are waiting for timber. Four lengths, and we can go on.',done:'Straight onto the pile with it. Good.'},
 stone:{bring:['stone',6],pay:12,need:'stone',ask:'The footing is short of stone. Six would help.',done:'That is a corner of somebody’s house you were carrying.'}},
greta:{
 logs:{bring:['log',3],pay:14,ask:'Damp boats, damp people. I need three lengths of timber for the fire.',done:'They will steam like puddings. Thank you.',kind:['stew',2]},
 mug:{find:'key',name:'the storeroom key',pay:10,ask:'I have locked the storeroom and lost the key. In that order, luckily.',done:'You are an angel. Supper is saved.',kind:['cooked',2]}},
tilda:{
 basket:{find:'basket',name:'Tilda’s fish basket',pay:9,ask:'The cat has dragged off a basket. I do not want to know what is left in it.',done:'Nothing left in it. I said I did not want to know.'},
 fish:{bring:['trout',3],pay:17,has:'rod',ask:'The boats came home light. Three trout, and I will still have something to shout about.',done:'Beautiful! Fresh trout! Sorry. Habit.'}},
hamish:{
 planks:{bring:['log',4],pay:17,ask:'She wants four more lengths of timber before she will float.',done:'Good straight stuff. She will like that.'},
 mallet:{find:'tool',name:'Hamish’s caulking iron',pay:9,ask:'I have dropped my caulking iron somewhere between here and my dinner.',done:'I had checked the dinner.'}},
sunniva:{
 floats:{bring:['stick',8],pay:9,ask:'Nets need floats, and I need wood for them. Eight pieces of kindling will do.',done:'Those will bob nicely.'},
 net:{find:'cloth',name:'a lost net bag',pay:9,ask:'One of my net bags has blown off the line. It will be caught on something.',done:'Not even a knot out of place.'}},
odette:{
 bushes:{clear:['bush',2],pay:13,ask:'Two bushes are shading my flowers, and the bees have complained. Cut them down, please, and keep the wood.',done:'They say thank you. It is mostly buzzing, but I know the tone.'},
 veil:{find:'cloth',name:'Odette’s veil',pay:9,ask:'My veil has blown away, and I am not going near that hive without it.',done:'Wonderful. Now stand back.',kind:['honey',1]}},
bram:{
 smoke:{bring:['stick',9],pay:10,ask:'The smokehouse has gone out. Nine bits of kindling, and we can get it going again.',done:'Smell that? That is money.'},
 hook:{find:'tool',name:'Bram’s gutting knife',pay:9,ask:'My knife is lying about somewhere, and so are a lot of bare feet.',done:'Good. Nobody screamed, so I had hoped.'}},
rowan:{
 round:{carry:3,pay:10,load:'a bag of apples',ask:'Three bags of apples, all paid for. Will you take them round before I eat one?',done:'You are more honest than I am.',kind:['veg',4]},
 crate:{bring:['log',2],pay:10,ask:'I need two lengths of timber for crates. The apples are on the floor.',done:'Up off the floor they go.',kind:['veg',4]}},
una:{
 line:{find:'basket',name:'Una’s tackle basket',pay:9,ask:'My tackle has gone overboard, or over somewhere.',done:'Every hook still in it. Mind your fingers.'},
 fire:{bring:['stick',5],pay:7,ask:'Five bits of kindling, to dry my socks. I have been in the lake.',done:'My toes will remember you.'}},
colm:{
 pipe:{find:'stick',name:'Old Colm’s pipe',pay:8,ask:'I have lost my pipe. I have been chewing a twig, and it is not the same.',done:'Ah. There is my old friend.'},
 word:{carry:'greta',pay:7,load:'a word from Old Colm',ask:'Tell Greta I will be late for supper. Same as yesterday.',done:''}},
garrick:{
 stone:{bring:['stone',8],pay:14,trust:5,ask:'Eight stones for the hearth. It has cracked again.',done:'That will hold a proper fire.'}},
zahra:{
 fuel:{bring:['stick',8],pay:10,ask:'No fire, no tea. No tea, no town. Eight pieces of kindling?',done:'You have saved us all.',kind:['flatbread',3]},
 cup:{find:'key',name:'the tea-chest key',pay:10,ask:'The key of the tea chest is somewhere out there in the sand. I am trying to stay calm.',done:'Sit. Drink. You have earned it.',kind:['flatbread',3]}},
karima:{
 round:{carry:3,pay:11,load:'a brass bowl',ask:'Three bowls, three houses. They dent if you look at them, so do not look at them.',done:'And not a scratch.'},
 bag:{find:'basket',name:'Karima’s polishing bag',pay:10,ask:'My polishing bag has walked off, and the brass is going dull with worry.',done:'Look at it shine already.'}},
omar:{
 stones:{bring:['stone',7],pay:12,ask:'The water channel has a hole in it. Seven stones, and the melons will live.',done:'It holds! You have earned a melon, but I need them.',kind:['melon',2]},
 hoe:{find:'tool',name:'Omar’s sickle',pay:9,ask:'I left my sickle where I would be sure to remember it.',done:'Ah, there! I remember now.',kind:['melon',2]}},
farid:{
 net:{find:'cloth',name:'Farid’s sail patch',pay:9,ask:'The wind took a patch of sail out of my hand. It went inland, the coward.',done:'Now we can sail again.'}},
nura:{
 kiln:{bring:['stick',10],pay:12,ask:'The kiln wants kindling. Ten pieces, or the jars stay mud.',done:'By tonight they will ring like bells.'},
 jars:{carry:3,pay:11,load:'a new jar',ask:'Three jars for three houses. Walk softly.',done:'I heard nothing break. Thank you.'}},
musa:{
 stray:{stray:1,pay:14,ask:'One of mine has gone to see the world. Please bring it home before the world sees it.',done:'Home again, little traveller.'}},
layla:{
 thread:{find:'cloth',name:'Layla’s blue cloth',pay:10,ask:'A piece of blue cloth has blown from my loom. Blue, in all this sand. You cannot miss it.',done:'My blue! The whole pattern waited for it.'}}};

const make=(W,h)=>{
const scene=W.scene,all=id=>TASKS[id]||{},cache=new Map();
// the whole of a task, with what work.js wants to know about any
function def(id,k){const key=id+':'+k;if(cache.has(key))return cache.get(key);const d=all(id)[k];if(!d)return null;let o={...d,key:k};
 if(d.clear)o={...o,how:CLEAR[d.clear[0]],verb:d.clear[0]==='bush'?'Cut down':'Break up',thing:d.clear[0]==='bush'?d.clear[1]>1?'the bushes':'the bush':'the boulder',live:1};
 if(d.find)o={...o,how:{act:'pick',secs:1.6,n:1,tool:null,say:`You have found ${d.name}.`},verb:'Pick up',thing:d.name,live:1};
 if(d.stray)o={...o,how:{act:'pick',secs:1.6,n:1,tool:null,say:'It looks at you, chews, and decides to come along.'},verb:'Fetch',thing:'the stray sheep',live:1};
 if(d.site||d.near)o.live=1;if(d.bring){o.thing=`${d.bring[1]} × ${ITEMS[d.bring[0]].n.toLowerCase()}`;o.verb='Bring'}cache.set(key,o);return o}

// ---- can it be done just now, and where
const site=t=>{const s=h.towns().S[t],b=s&&s.now;return b&&!b.down&&!b.site&&b.x!==undefined?b:null};
const home=t=>CENTRE[t],door=t=>{const[x,z]=CENTRE[t];for(let r=0;r<9;r+=.6)for(let a=0;a<6.28;a+=.5)if(W.free(x+sin(a)*r,z+cos(a)*r))return[x+sin(a)*r,z+cos(a)*r];return[x,z]},
 // can it be walked to from the middle of town (whose middle may be a well, so from beside it)
 reach=(x,z)=>{const c=door(nearest(x,z)),l=h.find(x,z,1.6,c[0],c[1]);return l.length>0},nearest=(x,z)=>[0,1,3].sort((a,b)=>hypot(CENTRE[a][0]-x,CENTRE[a][1]-z)-hypot(CENTRE[b][0]-x,CENTRE[b][1]-z))[0];
function targets(t,kind){const c=home(t),l=[];if(kind==='bush'){const i0=floor((c[0]+70)/35),j0=floor((c[1]+70)/35);for(let i=i0-3;i<=i0+3;i++)for(let j=j0-3;j<=j0+3;j++)if(i>=0&&j>=0)for(const q of Wilds.shrubs(i,j))if(q.k==='bush'&&!q.off&&!q.clr&&!W.ways.bareAt(q.x,q.z))l.push(q)}
 else for(const q of Wilds.stones)if(q.s>.5&&q.s<1.25&&!q.off&&!q.clr)l.push(q);
 const own=q=>h.own(q);return l.map(q=>[hypot(q.x-c[0],q.z-c[1]),q]).filter(([d,q])=>d<105&&d>14&&W.free(q.x+q.s+.9,q.z)&&!own(q)).sort((a,b)=>a[0]-b[0]).slice(0,14).map(a=>a[1])}
const can=(id,d,t)=>!(d.near&&W.away(h.who(id).x))&&!(d.has&&!h.count(d.has))&&!(d.site&&(!site(t)||site(t).st<2||h.towns().lacks(site(t)).length))&&!(d.need&&!(site(t)&&h.towns().lacks(site(t)).some(([k])=>k===d.need)))&&!(d.clear&&targets(t,d.clear[0]).length<d.clear[1]);
// where to stand beside something, looking at it
function beside(q,r){for(let i=0;i<16;i++){const a=i*.393,x=q.x+sin(a)*r,z=q.z+cos(a)*r;if(W.free(x,z))return[+x.toFixed(2),+z.toFixed(2),+(a+PI).toFixed(3)]}return null}
function lost(t){const c=home(t),[a,b]=REACH[t];for(let i=0;i<60;i++){const u=R()*6.283,r=a+(b-a)*R(),x=c[0]+sin(u)*r,z=c[1]+cos(u)*r;if(!W.free(x,z)||!W.free(x+.7,z)||!W.free(x-.7,z)||!W.free(x,z+.7)||!W.free(x,z-.7)||W.pathDist(x,z)<1.6||W.rim(x,z)>-8||W.stream(x,z)<4||Field.inside&&Field.inside(x,z,1)||!reach(x,z))continue;return[+x.toFixed(2),+z.toFixed(2),+(R()*6).toFixed(2)]}return null}
// the places of a job that has just been taken: {at: [[x, z, face], …], ref: what is there}. null when there is nothing to be done after all
function lay(id,d,t){if(d.clear){const l=targets(t,d.clear[0]),at=[],ref=[],first=l[R()*min(4,l.length)|0],near=first?l.filter(q=>hypot(q.x-first.x,q.z-first.z)<34).sort((p,q)=>hypot(p.x-first.x,p.z-first.z)-hypot(q.x-first.x,q.z-first.z)):[];for(const q of[...near,...l]){if(at.length>=d.clear[1])break;const key=q.id||[round(q.x*10),round(q.z*10)].join();if(ref.includes(key))continue;const p=beside(q,d.clear[0]==='bush'?1.05:q.s*.75+.6);if(!p||!reach(p[0],p[1]))continue;at.push(p);ref.push(key)}return at.length?{at,ref}:null}
 if(d.find||d.stray){const p=lost(t);return p?{at:[p],ref:[]}:null}
 // near whoever asks, where they are now. They may walk off afterwards, and the places stay
 if(d.near){const b=h.who(id),f=b.ry||0,at=d.near.map(([x,z])=>{const X=b.x+cos(f)*x+sin(f)*z,Z=b.z-sin(f)*x+cos(f)*z;for(let r=0;r<4;r+=.4)for(let a=0;a<6.28;a+=.6)if(W.free(X+sin(a)*r,Z+cos(a)*r))return[+(X+sin(a)*r).toFixed(2),+(Z+cos(a)*r).toFixed(2),+(f+PI).toFixed(3)];return null}).filter(Boolean);return at.length?{at,ref:[]}:null}
 if(d.site){const b=site(t);if(!b)return null;const at=[];for(let i=0;i<24&&at.length<2;i++){const a=i*2.4,x=b.x+sin(a)*4.3,z=b.z+cos(a)*4.3;if(W.free(x,z)&&reach(x,z))at.push([+x.toFixed(2),+z.toFixed(2),+(a+PI).toFixed(3)])}return at.length?{at,ref:[]}:null}return{at:[],ref:[]}}
const thing=(d,ref)=>{if(!d.clear||!ref)return null;if(d.clear[0]==='bush'){const[i,j]=ref.split('.').map(Number);return Wilds.shrubs(i,j).find(q=>q.id===ref)}return Wilds.stones.find(q=>[round(q.x*10),round(q.z*10)].join()===ref)};
// where to look, in words
const COMPASS=['south','south-east','east','north-east','north','north-west','west','south-west'],PLACE={0:'the square',1:'the inn at Thornmere',3:'the middle of Saffra'};
function clue(p,t){const c=home(t),dx=p[0]-c[0],dz=p[1]-c[1],r=hypot(dx,dz);return`${r<22?'not far':r<31?'some way':'a good way'} ${COMPASS[round((Math.atan2(dx,dz)/PI*4)+8)%8]} of ${PLACE[t]}`}

// ---- what is done when one place, or the whole job, is finished
function done1(q,d,i){if(d.clear){const o=thing(d,(q.ref||[])[i]);if(o){const n=d.clear[0]==='bush'?round(2+2*o.s):min(8,round(1+5*o.s+o.s*o.s));h.clearing().remove(d.clear[0]==='bush'?'bush':'stone',o);h.give(d.clear[0]==='bush'?'stick':'stone',n)}}
 if(d.stray)q.led=1;if(d.site){const t=h.townOf(q.id),s=h.towns().S[t];if(site(t)&&!h.towns().lacks(s.now).length)s.work+=9}}
function finished(q,d,t){if(d.bring){h.take(d.bring[0],d.bring[1]);if(d.need&&site(t))h.towns().put(h.towns().S[t],d.need,d.bring[1])}}
// with coins short in town people pay with what they have
const KIND=t=>t===3?['flatbread',2]:['bread',2],inKind=(d,t)=>{const[k,n]=d&&d.kind||KIND(t);return{k,n,say:`${n} × ${ITEMS[k].n.toLowerCase()}`}};

// ---- the props: small things on the ground in front of you, that go or come with every stroke
const props=new Map(),M=new Map(),mesh=(key,f)=>{let m=M.get(key);if(!m){const k=new Kit(true);f(k);M.set(key,m=k.mesh())}const c=m.clone();c.castShadow=false;return c};
const PROP={
 hoe:{n:11,gone:1,make:i=>mesh('weed'+i%3,k=>{for(let j=0;j<6;j++){const a=j*1.05+i,l=.16+.05*(j%3);k.add(bend(new T.PlaneGeometry(.045,l,1,3),v=>{const t=v.y/l+.5;v.x*=1-t*.8;v.z+=t*t*.09}),shade([0x5f7f3a,0x6f8a42,0x567a4a][i%3],.8+j*.07),sin(a)*.03,l/2,cos(a)*.03,.25,a)}if(i%3===1)k.add(ball(.022,6,5),0xe0c050,0,.2,0)}),at:i=>[(i%6-2.5)*.27+(R()-.5)*.12,.72+floor(i/6)*.3+(R()-.5)*.14]},
 sweep:{n:20,gone:1,make:i=>mesh('leaf'+i%4,k=>k.add(bend(new T.PlaneGeometry(.12,.075,3,2).rotateX(-PI/2),v=>{v.y+=.02*sin(v.x*30)}),[0xb8763a,0xa8562f,0xc99a45,0x8a6a3a][i%4],0,.02,0)),at:()=>{const a=R()*6.28,r=Math.sqrt(R())*.75;return[sin(a)*r,1+cos(a)*r*.7]}},
 split:{n:12,gone:0,make:()=>mesh('billet',k=>k.add(bend(cyl(.085,.085,.44,7),v=>{if(v.x>0)v.x*=.2}),0xa37d58,0,.07,0,PI/2)),at:i=>[-.95-(i%4)*.14,.35+(i/4|0)*.03,floor(i/4)*.1]},
 fork:{n:9,gone:0,make:i=>mesh('hay'+i%3,k=>{for(let j=0;j<16;j++)k.add(cyl(.004,.004,.34,3),shade(0xc9ab62,.75+(j%5)*.1),(R()-.5)*.2,.03+R()*.12,(R()-.5)*.2,R()*3,R()*3,0)}),at:i=>[.75+(i%3)*.17,.35+floor(i/3)*.16,(i%2)*.05]},
 hang:{n:6,gone:1,make:i=>mesh('fold'+i%4,k=>k.add(bend(box(.34,.06,.24,6,2,4),v=>{v.y+=.012*sin(v.x*20)}),[0xd8cfc4,0x8a4a5c,0xb9c0d0,0xc9a45a][i%4],0,.03,0)),at:i=>[.62,.12,.05+i*.062],base:()=>mesh('washbasket',k=>k.add(lathe([[.03,0],[.24,.01],[.31,.22],[.29,.23]],18),0x9a7a4a))}};
// the lost things themselves
const LOST={key:k=>k.add(new T.TorusGeometry(.05,.013,6,14).rotateX(PI/2),0xc9a45a,0,.03,-.08).add(cyl(.011,.011,.17,6),0xc9a45a,0,.03,.05,PI/2).add(box(.05,.012,.02),0xc9a45a,.03,.03,.12).add(box(.04,.012,.02),0xc9a45a,.025,.03,.085),
 tool:k=>k.add(cyl(.018,.022,.24,8),0x8a5a34,0,.035,-.12,PI/2).add(bend(box(.09,.014,.2,4,1,6),v=>{v.x*=1-.7*max(0,v.z/.1)}),0xa8b0b8,0,.04,.1),
 basket:k=>k.add(lathe([[.02,0],[.17,.01],[.22,.17],[.2,.18]],16),0xa57c48,0,.02,0,.25).add(new T.TorusGeometry(.17,.012,5,16,PI),0x7a5a34,0,.2,0,.25),
 cloth:k=>k.add(bend(new T.PlaneGeometry(.95,.7,14,10).rotateX(-PI/2),v=>{v.y+=.07+.05*sin(v.x*9+v.z*4)+.04*sin(v.z*13)}),0xe4dccf,0,0,0),
 stick:k=>k.add(bend(cyl(.016,.022,1.05,8,8),v=>{v.x+=.03*sin(v.y*5)}),0x6a4428,0,.05,0,PI/2).add(ball(.034,9,7),0x8a5c38,0,.055,-.52),
 book:k=>k.add(box(.2,.05,.27),0x6a2f33,0,.05,0).add(box(.185,.038,.262),0xe8dcc0,.012,.05,0).add(box(.21,.01,.28),0x7a3a3c,0,.082,0,0,.1)};
let shown=null,old=[],loose=[],sheep=null,item=null,wash=0;
function wipe(g){scene.remove(g)}// the shapes are shared, so there is nothing to throw away
function group(e,H){const g=new T.Group(),s=sin(e.f),c=cos(e.f),y=W.ground(e.x,e.z);g.position.set(e.x,y,e.z);g.rotation.y=e.f;const put=(m,x,z,up=0,i=0)=>{const X=e.x+x*c+z*s,Z=e.z-x*s+z*c;m.position.set(x,W.ground(X,Z)-y+up,z);m.rotation.y=i*2.4;g.add(m)};if(H.base){const[x,z]=H.at(0);put(H.base(),x,z)}const l=[];for(let i=0;i<H.n;i++){const m=H.make(i),[x,z,up]=H.at(i);put(m,x,z,up,H===PROP.split||H===PROP.hang?0:i);l.push(m)}scene.add(g);return{g,l,H,x:e.x,z:e.z}}
const part=(p,u)=>p.l.forEach((m,i)=>{const a=(i+1)/p.l.length;m.visible=p.H.gone?a>u:a<=u});
// once a frame. q: the job, d: what it is, spots: the places left, k: how far the stroke at place i has come, 0 to 1
function update(dt,q,d,spots,k){const key=q?q.id+':'+(q.task||'')+':'+(q.born||0):'';if(key!==shown){for(const p of props.values())old.push({...p,t:240});props.clear();shown=key;if(item){wipe(item);item=null}if(sheep){loose.push(sheep);sheep=null}}
 if(loose.length)graze(dt);
 const H=q&&typeof d.how==='string'&&PROP[d.how];if(H)for(const e of spots){const u=k(e.i);let p=props.get(e.i);if(!p&&dist(e)<70)props.set(e.i,p=group(e,H));if(p&&p.u!==u){p.u=u;part(p,u)}}
 if(H)for(const[i,p]of props)if(!spots.some(e=>e.i===i)&&p.u!==1){p.u=1;part(p,1)}
 for(const p of old)p.t-=dt;for(const p of old.filter(p=>p.t<0||p.u===undefined||p.t<200&&dist(p)>60))wipe(p.g);old=old.filter(p=>p.t>=0&&p.u!==undefined&&!(p.t<200&&dist(p)>60));
 // the washing line itself fills as the basket empties
 const line=q&&q.id==='wenna'&&!q.task;if(line||wash){const n=W.linen.length,u=line?(spots.length?(2-spots.length+k(spots[0].i))/2:1):1;W.linen.forEach((m,i)=>m.visible=(i+1)/n<=u+.001);wash=line?1:0}
 if(q&&d.find){const e=spots[0];if(e&&!item){item=mesh('lost:'+d.find,LOST[d.find]);item.position.set(e.x,W.ground(e.x,e.z),e.z);item.rotation.y=e.f;scene.add(item)}else if(!e&&item){wipe(item);item=null}}
 if(q&&d.stray)herd(dt,q,spots[0])}
const dist=p=>{const o=h.hero();return hypot(p.x-o.x,p.z-o.z)};
function stow(){if(sheep){scene.remove(sheep.m.root);sheep=null}}
// one that has been brought home stays where it is and eats, until you are well away
function graze(dt){for(const s of loose){s.t+=dt;if(s.gone=dist(s)>65)scene.remove(s.m.root);else h.beast(s.m,s.x,s.z,s.face,dt,0,{turn:4,down:sin(s.t*.5)>-.3?1:0})}loose=loose.filter(s=>!s.gone)}
// it grazes until it is fetched. Then it follows, a few steps behind, and waits when you run too far ahead
function herd(dt,q,e){if(!sheep){const m=Models.sheep(.9,0xd9d0bf);scene.add(m.root);const p=q.pos||(e?[e.x,e.z]:[h.hero().x+1.5,h.hero().z]);sheep={m,x:p[0],z:p[1],face:R()*6,v:0,t:0,baa:3,path:[]}}
 const s=sheep,o=h.hero();s.t+=dt;let go=0;if(q.led){const d=hypot(o.x-s.x,o.z-s.z);if(d>2.1&&d<26){go=min(4.4,1+d*.55);if(!s.path.length||(s.look=(s.look||0)-dt)<0){s.look=.7;s.path=h.find(o.x,o.z,1.4,s.x,s.z)}}else s.path=[];
  while(go&&s.path.length){const p=s.path[0],a=hypot(p.x-s.x,p.z-s.z);if(a<.35){s.path.shift();continue}const v=min(a,go*dt),f=Math.atan2(p.x-s.x,p.z-s.z),t=Math.atan2(sin(f-s.face),cos(f-s.face));s.face+=t*min(1,dt*7);s.x+=sin(f)*v;s.z+=cos(f)*v;break}if(!s.path.length)go=0;q.pos=[+s.x.toFixed(1),+s.z.toFixed(1)]}
 const see=dist(s)<80;s.m.root.visible=see;if(see)h.beast(s.m,s.x,s.z,s.face,dt,0,{turn:4,down:!go&&sin(s.t*.5)>-.3?1:0});if((s.baa-=dt)<0){s.baa=5+R()*7;if(dist(s)<34)h.cry('baa',s.x,s.z,1.1)}}
const led=(q,boss)=>!!(q.led&&sheep&&boss&&hypot(sheep.x-boss.x,sheep.z-boss.z)<7),clear=()=>{stow();for(const s of loose)scene.remove(s.m.root);loose=[];for(const p of[...props.values(),...old])wipe(p.g);props.clear();old=[];if(item){wipe(item);item=null}shown=null;for(const m of W.linen)m.visible=true;wash=0};
return{TASKS,all,def,can,lay,clue,done1,finished,inKind,update,led,clear,thing,targets,get sheep(){return sheep},get item(){return item},get loose(){return loose},get props(){return props},get old(){return old}}};
return Object.assign(make,{TASKS})})();
