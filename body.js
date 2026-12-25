// What a fight and a full pack do to you. Hurts that stay until somebody sees to them, blades that lose their edge, and the weight of what you carry.
// Everything is kept in s: hurts {gash, ankle, arm} from 0 to 1, and edge {sword: 0 blunt to 1 keen}. game.js asks for the multipliers and gets 1 when all is well.
Object.assign(ITEMS,{
 poultice:{n:'Herb poultice',d:'Moonpetals, crushed and bound on with a strip of cloth. Select it to treat your worst injury.',cure:1},
 whetstone:{n:'Whetstone',d:'Select it to sharpen the sword in your hand. One stone lasts for one good sharpening.',hone:1}});
RECIPES.bench.list.splice(1,0,{make:'poultice',need:{petal:2},lv:1,xp:10,all:1},{make:'whetstone',need:{stone:2},lv:1,xp:8,all:1});
const Body=(W,h)=>{const{T,Kit,lathe,bend,ball,cloth}=Models;const R=Math.random,clamp=(v,a,b)=>Math.max(a,Math.min(b,v)),$=q=>document.querySelector(q);
// in kilos. Anything not named here weighs next to nothing
const WEIGH={axe:1.6,pick:2.4,rod:.6,rusty:1.5,iron:1.7,steel:1.6,argent:1.5,short:1,falchion:1.9,long:1.9,folded:1.6,great:3.4,bow:1,arrow:.05,shield:3.5,targe:4.5,mail:9,plate:15,leather:3,buckskin:2.5,boarcoat:4,cap:.4,helm:1.8,greathelm:2.6,
 log:2,stick:.3,stone:1,ore:1.6,coal:.8,silver:1.6,ironbar:1.4,steelbar:1.4,silverbar:1.5,tent:4.5,roll:1.8,venison:.8,roast:.7,mutton:.8,roastmutton:.7,goat:.7,roastgoat:.6,chicken:.6,roastchicken:.5,pork:.8,chop:.7,trout:.5,cooked:.4,stew:.6,bread:.3,honey:.5,hide:1.2,bristle:1.6,pelt:.9,potion:.4,poultice:.1,whetstone:.5,flame:.3,frost:.3,ward:.3,petal:.02,cloak:2,towncloak:2,surcoat:1,furcloak:3.5,coins:.005};
const s=()=>h.s(),hurts=()=>s().hurts||(s().hurts={}),edges=()=>s().edge||(s().edge={});
// armour you have on hangs from the shoulders, so it counts for half
const weight=()=>s().bag.reduce((a,[k,n])=>a+(WEIGH[k]??.2)*n,0)-['body','head','cloak'].reduce((a,q)=>a+(s().eq[q]?(WEIGH[s().eq[q]]||0)/2:0),0);
const most=()=>38+2*(h.lvl('Vitality')-1)+Math.max(h.lvl('Woodcutting'),h.lvl('Mining'))-1+(h.lvl('Crafting')>=10?12:0);
// 0 up to what you can carry comfortably, 1 at half as much again
let over=0,said=0,drip=0,bleed=0;
const HURT={
 gash:{n:'a deep cut',short:'Deep cut',d:'It keeps opening, so you do not recover health.'},
 ankle:{n:'a twisted ankle',short:'Twisted ankle',d:'You run more slowly, and sprinting tires you sooner.'},
 arm:{n:'a bruised arm',short:'Bruised arm',d:'You swing more slowly, and your aim shakes.'}};
const has=k=>hurts()[k]>0,list=()=>Object.keys(HURT).filter(has);
function injure(k){const was=has(k);hurts()[k]=1;if(was)return;h.log(`You have ${HURT[k].n}. ${HURT[k].d} A herb poultice or a healer will put it right.`,'r');draw()}
// e: whoever landed the blow, n: how much it hurt, heavy: a boar's charge or a bandit leader's big swing
function struck(e,n,heavy){const small=(n<2?.4:1)*(h.lvl('Vitality')>=6?.5:1),pad=clamp(1-h.armour()*.05,.4,1),p=R();
 if(e.kind==='game'){if(p<.4*small)injure('ankle')}
 else if(e.type==='bandit'){if(heavy?p<.4:p<.05*small*pad)injure('arm');else if(R()<.09*small*pad)injure('gash')}
 else if(p<.13*small*pad)injure('gash')}
const worst=()=>['gash','arm','ankle'].find(has);
function heal(k){delete hurts()[k];draw()}
// how keen a blade is, and what that does to it. A blunt sword still hurts: it loses up to two fifths of its bite
const keen=k=>k&&ITEMS[k]&&ITEMS[k].pow&&!ITEMS[k].bow?edges()[k]??1:1,bite=k=>.6+.4*Math.min(1,keen(k)/.7);
const WORDS=[[.7,'keen'],[.4,'dull'],[-1,'blunt']],word=k=>WORDS.find(w=>keen(k)>w[0])[1];
function wear(k,hard=1){if(!k||!ITEMS[k]||!ITEMS[k].pow||ITEMS[k].bow)return;const a=word(k),tough=(ITEMS[k].pow>9?.7:1)*(h.lvl('Smithing')>=10?.5:1);edges()[k]=Math.max(0,keen(k)-.009*hard*tough);if(word(k)!==a){h.log(word(k)==='blunt'?`Your ${ITEMS[k].n.toLowerCase()} is blunt. Use a whetstone, or have a smith see to it.`:`Your ${ITEMS[k].n.toLowerCase()} is losing its edge.`,'r');h.ui();draw()}}
function hone(k){edges()[k]=1;h.ui();draw()}
// both of these take a moment, down on one knee
const spot=()=>{const p=h.hero();return{kind:'self',name:'',x:p.x+Math.sin(p.face)*.7,z:p.z+Math.cos(p.face)*.7,h:.4,r:.5}};
function use(k){const it=ITEMS[k];if(it.cure){const w=worst();if(!w)return h.log('You have no injuries to treat.'),true;h.act({k:'kneel',own:'mend',w,e:spot(),t:0,item:k});return true}
 if(it.hone){const w=s().eq.weapon;if(!w||ITEMS[w].bow)return h.log('Take the sword you want to sharpen in your hand first.'),true;if(keen(w)>.97)return h.log('It is as sharp as it will get.'),true;h.act({k:'kneel',own:'hone',w,e:spot(),t:0,item:k,n:0});return true}
 return false}
function work(a,dt){a.t+=dt;const beat=Math.floor(a.t/(a.own==='hone'?.42:.7));if(beat!==a.b){a.b=beat;a.own==='hone'?h.sfx.hiss('bandpass',2600+R()*900,5,.2,.24,{attack:.06,to:4600}):h.sfx.cloth()}
 if(a.t<(a.own==='hone'?3.4:2.6))return;h.stop();if(h.count(a.item)<1)return;h.take(a.item);if(a.own==='hone'){hone(a.w);h.xp('Smithing',4);h.log('The edge is keen again.','g')}else{heal(a.w);h.xp('Survival',10);h.log(`${HURT[a.w].short} treated.`,'g')}h.save()}
// what a healer or a smith can do for you, offered when you talk to them
const HEALERS={nettle:'Hold still. It will sting, and then it will not.',rowan:'Honey on it, a clean cloth over that, and no arguing.',samira:'Honey, a clean cloth, and a pinch of this. Yes, it stings. That is how you know.'},SMITHS={idris:'Curved or straight, an edge is an edge. There. Now it whispers.',brannoc:'Give it here. There. Try not to hit any rocks with it.',garrick:'A few turns of the wheel. That will shave you now.'},FEE=4;
function offers(id){const o=[],pay=(n,f,t)=>()=>{if(h.count('coins')<n)return h.say(`That is ${n} coins, and you are short.`,[['Goodbye.',0]]);h.take('coins',n);h.spent(id,n);f();h.save();h.say(t,[['Thank you.',0]])};
 if(HEALERS[id]){const l=list(),n=l.length*FEE;if(n)o.push([`Can you see to ${l.map(k=>HURT[k].n.replace(/^an? /,'this ')).join(' and ')}? (${n} coins)`,pay(n,()=>l.forEach(heal),HEALERS[id])]);if(h.count('poultice')<5)o.push(['Buy a herb poultice (6 coins)',()=>{if(h.count('coins')<6)return h.say('That is 6 coins, and you are short.',[['Goodbye.',0]]);if(!h.give('poultice'))return h.say('You have no room for it.',[['Goodbye.',0]]);h.take('coins',6);h.spent(id,6);h.say('Keep it dry until you need it.',[['Thank you.',0]])}])}
 if(SMITHS[id]){const w=s().eq.weapon;if(w&&keen(w)<.95)o.push([`Sharpen my ${ITEMS[w].n.toLowerCase()} (3 coins)`,pay(3,()=>hone(w),SMITHS[id])]);if(!h.has('whetstone'))o.push(['Buy a whetstone (4 coins)',()=>{if(h.count('coins')<4)return h.say('That is 4 coins, and you are short.',[['Goodbye.',0]]);if(!h.give('whetstone'))return h.say('You have no room for it.',[['Goodbye.',0]]);h.take('coins',4);h.spent(id,4);h.say('Little circles, and keep it wet.',[['Thank you.',0]])}])}
 return o}
// little marks under the stamina bar, there only while something is wrong
const ICON={gash:'<path d="M5 19 19 5" stroke="#ff8a78" stroke-width="3"/><path d="M8 11l4 4M12 7l4 4" stroke="#f1d9c8" stroke-width="1.6"/>',ankle:'<path d="M9 3v10l-1 4 3 3h9v-3l-6-3V3z" fill="#d8b48c"/><path d="M8 13h7M8 16h7" stroke="#ff8a78" stroke-width="2"/>',arm:'<path d="M4 6l8 2 3 6 5 4-2 3-7-4-3-6-5-1z" fill="#d8b48c"/><circle cx="11" cy="11" r="3" fill="#8a5a9a"/>',edge:'<path d="M20 3 9 15l-2-2L18 2z" fill="#8d979c"/><path d="M5 14l5 5M8 17l-4 4" stroke="#b8925a" stroke-width="2.4"/><path d="M13 7l2 2M10 10l2 2" stroke="#1d2224" stroke-width="1.6"/>',load:'<path d="M6 9h12l2 11H4z" fill="#b8925a"/><path d="M9 9V6q3-3 6 0v3" stroke="#d9c08a" stroke-width="1.8" fill="none"/>'};
let shown='';function draw(){const w=s().eq.weapon,l=list().map(k=>[k,`${HURT[k].short}. ${HURT[k].d}`]);if(w&&word(w)==='blunt')l.push(['edge','Blunt sword. It does less damage until you sharpen it.']);if(over>0)l.push(['load',over>=1?'Far too heavy. You can only walk.':'Heavy pack. You run more slowly and tire sooner.']);const key=l.map(q=>q.join()).join();if(key===shown)return;shown=key;let d=$('#ails');if(!d){d=document.createElement('div');d.id='ails';$('#life').append(d)}
 d.innerHTML=l.map(([k,t])=>`<span role="img" aria-label="${t}" title="${t}"><svg viewBox="0 0 24 24" fill="none">${ICON[k]}</svg></span>`).join('')}
// putting things down: they wait in a sack where you left them until you come back
const sacks=[];function sack(x,z,got){const k=new Kit(true);k.add(bend(lathe([[.02,0],[.3,.02],[.36,.16],[.27,.36],[.1,.46],[.15,.56],[.02,.55]],18),v=>{v.x*=1+.08*Math.sin(v.y*14+v.z*6);v.z*=.86}),(a,b)=>new T.Color(0x8a7454).multiplyScalar(.7+b*.6),0,0,0).add(new T.TorusGeometry(.105,.018,6,14).rotateX(Math.PI/2),0xc9b07a,0,.47,0);const m=k.mesh(cloth);m.position.set(x,W.ground(x,z)-.02,z);m.rotation.y=R()*6;W.scene.add(m);const o={kind:'sack',name:'your sack',x,z,h:.6,r:.7,m,got};sacks.push(o);return o}
function gone(o){W.scene.remove(o.m);o.m.geometry.dispose();sacks.splice(sacks.indexOf(o),1)}
function drop(k){const p=h.hero(),n=h.count(k);if(!n)return;if(h.afloat())return h.log('Wait until you are ashore.');if(h.away())return h.log('Use the chest in here.');if(k==='coins')return h.log('You had better hold on to those.');
 let o=sacks.find(o=>Math.hypot(o.x-p.x,o.z-p.z)<2.6);if(!o){if(sacks.length>=5)return h.log('You have five sacks lying about already. Empty one first.','r');let x=p.x+Math.sin(p.face)*.9,z=p.z+Math.cos(p.face)*.9;if(!W.free(x,z)){x=p.x;z=p.z}o=sack(x,z,{})}
 h.take(k,n);o.got[k]=(o.got[k]||0)+n;h.sfx.cloth();h.log(`You put down ${n>1?n+' × ':''}${ITEMS[k].n.toLowerCase()}.`);look=0;h.save()}
function lift(o){for(const k in o.got){if(!h.give(k,o.got[k]))break;delete o.got[k]}if(!Object.keys(o.got).length)gone(o);look=0;h.save()}
let look=0;function update(dt){look-=dt;if(look<0){look=.5;const was=over;over=h.riding()?0:clamp((weight()-most())/(most()*.5),0,1);if(over>0&&!was&&performance.now()-said>60000){said=performance.now();h.log('Your pack is heavy. You run more slowly, and tire sooner.','r')}if(over>=1&&was<1)h.log('You can hardly move under all this. Put something down, or let a horse carry you.','r');draw()}
 // a cut leaves the odd drop behind you, and costs a little health, but never the last of it
 if(has('gash')&&h.playing()){bleed+=dt;if(bleed>14){bleed=0;if(s().hp>Math.ceil(h.maxhp()*.4)){s().hp--;h.ui()}}}}
return{struck,injure,heal,use,work,offers,wear,hone,keen,bite,word,weight,most,list,update,draw,HURT,WEIGH,get over(){return over},
 // multipliers. pace: how fast you go, tire: how quickly sprinting wears you out, swing: how long a cut takes, shake: how much the bow wanders
 pace:()=>(has('ankle')?.82:1)*(1-.42*over),tire:()=>(has('ankle')?1.5:1)*(1+over),run:()=>over<1,swing:()=>has('arm')?1.3:1,shake:()=>has('arm')?1.5:1,mends:()=>!has('gash'),
 // what other people can see
 say(){const l=list().map(k=>HURT[k].n);return(l.length?`The newcomer has ${l.join(' and ')}. `:'')+(over>.3?'The newcomer is bent under a very heavy pack. ':'')},
 // carried home: somebody has bound up the cut
 rescued(){heal('gash')},
 load(d){const q=d.hurts||{},g=d.edge||{};s().hurts={};s().edge={};for(const k in HURT)if(q[k]>0)s().hurts[k]=1;for(const k in g)if(ITEMS[k]&&Number.isFinite(+g[k]))s().edge[k]=clamp(+g[k],0,1);for(const o of[...sacks])gone(o);for(const q of(Array.isArray(d.sacks)?d.sacks:[]).slice(0,5))if(Number.isFinite(q[0])&&Number.isFinite(q[1])&&q[2]){const got={};for(const k in q[2])if(ITEMS[k]&&q[2][k]>0)got[k]=q[2][k]|0;if(Object.keys(got).length)sack(q[0],q[1],got)}delete s().sacks;over=0;look=0;shown='-'},
 save:()=>sacks.map(o=>[+o.x.toFixed(1),+o.z.toFixed(1),o.got]),near:()=>sacks,drop,lift}};
