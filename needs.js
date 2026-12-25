// What the body asks for: food, sleep and warmth. Also a bed to rent, a hot supper, and cloaks to keep the weather off.
// Nothing here kills. Going without makes you weaker, and at the very worst wears your health down to a third.
// game.js asks for four multipliers, each 1 when all is well: stamina() how much breath you can hold, recover() how fast it comes back,
// swing() how fast your arm is, heal() how fast wounds close. It passes in what the rules need to know as h.
Object.assign(ITEMS,{
 stew:{n:'Bowl of stew',d:'Heals 8. Hot, thick, and a cloth tied over the bowl for carrying. Select to eat.',heal:8},
 cloak:{n:'Hooded cloak',d:'Oiled wool. It turns the rain.',slot:'cloak',warm:18,dry:.35},
 furcloak:{n:'Fur cloak',d:'Wolf outside, deer inside. You could sleep in snow in it.',slot:'cloak',warm:34,dry:.6}});
for(const[k,w]of Object.entries({buckskin:28,boarcoat:24,leather:12,cap:6}))ITEMS[k].warm=w;
RECIPES.bench.list.push({make:'furcloak',need:{pelt:3,hide:1},lv:1,xp:50});
Object.assign(TRADE.ysolde.sell,{cloak:24});Object.assign(TRADE.greta.sell,{cloak:26});TRADE.ysolde.buy.furcloak=38;

const Needs=(W,h)=>{ // h: log, hero, inside, fires, tent, day, ran, busy, riding, eq, coins, pay, sleep, danger, hour, sound, snack, shown, drain
const{clamp}=W,$=q=>document.querySelector(q),DAY=W.DAY,FULL=100;
// food: how much each thing fills you. lift: how far a good meal raises your stamina, and for how many seconds
const FILL={dates:14,fig:10,melon:18,flatbread:20,bread:20,veg:14,honey:16,cooked:34,stew:40,chop:48,roast:55,roastmutton:50,roastgoat:46,roastchicken:40},LIFT={cooked:[1.1,300],chop:[1.2,480],roast:[1.2,480],roastmutton:[1.2,480],roastgoat:[1.2,480],roastchicken:[1.15,400]},SUPPER=[1.2,600];
const fresh=()=>({food:80,rest:90,warm:90,soak:0,lift:1,fed:0,stay:{}});
let n=fresh(),pend=null,drip=0,redraw=0;

// ---- food
const better=l=>!!l&&(l[0]>n.lift||l[0]===n.lift&&n.fed<l[1]*.5||!(n.fed>0));
function fill(v,l){n.food=Math.min(FULL,n.food+v*(h.lvl('Cooking')>=6?1.25:1));if(l&&better(l)){n.lift=l[0];n.fed=l[1]*(h.lvl('Cooking')>=10?2:1)}}
// true when it did some good. A hurt person may eat on a full stomach, because food heals as well
function eat(k,hurt){if(!FILL[k])return false;const use=n.food<94||better(LIFT[k]);if(use||hurt)fill(FILL[k],LIFT[k]);return use}
// what F reaches for: something small, unless you are properly hungry. Medicine only when hurt and there is nothing else
function choose(l,hurt){const f=l.filter(k=>FILL[k]).sort((a,b)=>FILL[a]-FILL[b]);return n.food<35?f[f.length-1]||(hurt?l[0]:undefined):f[0]||(hurt?l[0]:undefined)}

// ---- warmth. It drifts towards whatever the place, the weather and your clothes add up to
const clothes=()=>Object.values(h.eq()).reduce((a,k)=>a+(ITEMS[k]&&ITEMS[k].warm||0),0),dryness=()=>(ITEMS[h.eq().cloak]||{}).dry||1;
const fireside=p=>{let k=0;for(const f of h.fires())k=Math.max(k,1-clamp((Math.hypot(f.x-p.x,f.z-p.z)-3)/5,0,1));return k};
const covered=p=>{const t=h.tent();return!!t&&Math.hypot(t.x-p.x,t.z-p.z)<1.9};
// out in the woods the wind goes straight through thin clothes. 0 in the towns or well wrapped up, 1 deep in the forest in a shirt
const bite=p=>{if(W.away(p.x)||!W.far||p.x>176)return 0;const out=Math.min(W.far(p.x,p.z),W.smooth(44,74,Math.hypot(p.x-38,p.z-430)));return out<=0?0:out*(.5+.5*W.wild(p.x,p.z).wood)*clamp(1-clothes()/34,0,1)};
function outlook(){if(h.inside())return{to:FULL,fire:1,cover:true,bite:0};const p=h.hero(),w=W.wx,cover=covered(p),fire=fireside(p),fall=cover?.35:1,thin=bite(p)*(cover?.4:1)*(1-fire);
 const cold=(1-h.day())*(28+(p.x>176?30:0))+w.rain*28*fall+w.snow*42*fall+w.white*14+w.fog*8+n.soak*30+thin*50;return{to:clamp(FULL+4-cold+clothes()+fire*70+(h.ran()?8:0),0,FULL),fire,cover,bite:thin}}
function weather(dt){const o=outlook(),w=W.wx;const wet=o.cover?0:Math.max(w.rain,w.snow*.3)*dryness();
 n.soak=clamp(n.soak+(wet>.05&&wet>n.soak?dt/70*wet:-dt/(o.fire>.4?35:240)),0,1);
 const d=o.to-n.warm;n.warm=clamp(n.warm+(d>0?Math.min(d,dt*(o.fire>.4?5:1.6)):Math.max(d,-dt*clamp(-d/70,.12,1)*(h.lvl('Survival')>=10?.37:.75)*(1+.4*o.bite))),0,FULL);
 if(o.bite>.55&&n.warm<82&&!n.told){n.told=1;h.log('It is colder out here among the trees. Without warm clothes you will need a fire.','b')}}

// ---- the hours go by
function update(dt){if(pend){const f=pend;pend=null;f();return}
 const hard=h.ran()&&!h.riding()?1.7:h.busy()?1.35:1;n.food=Math.max(0,n.food-dt*FULL/(DAY*1.5)*hard);n.rest=Math.max(0,n.rest-dt*FULL/(DAY*1.05)*(hard>1?1.15:1));
 if(n.fed>0&&(n.fed-=dt)<=0){n.fed=0;n.lift=1}for(const t in n.stay)if((n.stay[t]-=dt)<=0)lapse(t);weather(dt);
 const bad=(n.food<=0)+(n.warm<8);if(bad){drip+=dt*bad;if(drip>9){drip=0;h.drain()}}else drip=0;if((redraw+=dt)>3){redraw=0;h.shown()}notice()}
// a week is up: the room is yours for another if you have kept it on
function lapse(t){if(h.rent(t))n.stay[t]+=DAY*7;else delete n.stay[t]}
// after a sleep. rest: how good the bed was, 0 to 1. where: 'inn', 'home' or 'camp'
function slept(hours,rest,where){if(where==='camp'&&h.lvl('Survival')>=6)rest=Math.min(1,rest+.2);const open=where==='camp'&&!covered(h.hero()),foul=open&&Math.max(W.wx.rain,W.wx.snow)>.3,q=clamp(rest-(foul?.25:0),.1,1);
 n.rest=Math.max(n.rest-hours*2,Math.min(q>=1?FULL:40+60*q,n.rest+hours*13*(.4+.6*q)));if(n.food>10)n.food=Math.max(10,n.food-hours*FULL/36*.5);
 n.fed=Math.max(0,n.fed-hours*DAY/24);if(!n.fed)n.lift=1;for(const t in n.stay)if((n.stay[t]-=hours*DAY/24)<=0)lapse(t);
 n.warm=where==='camp'?clamp(18+72*q+clothes()*.6-(foul?15:0),12,FULL):FULL;n.soak=foul?.6:0;draw(true)}
// carried home after a fall
function revive(){n.food=Math.max(n.food,40);n.rest=Math.max(n.rest,45);n.warm=Math.max(n.warm,85);n.soak=0;for(const k in was)was[k]=grade(k)}

// ---- what it does to you
const low=(v,at,least)=>v>=at?1:least+(1-least)*v/at;
const stamina=()=>n.lift*low(n.rest,35,.6)*low(n.food,20,.75),recover=()=>low(n.warm,35,.45)*low(n.food,35,.6),swing=()=>low(n.rest,30,.76),heal=()=>n.food<=0||n.warm<8?0:low(n.food,30,.4)*low(n.warm,30,.4)*(n.fed>0?1.4:1);

// ---- signs of it. A small icon beside the health bar, only while something wants seeing to, and one line when it starts or gets worse
const KIND={food:{at:[35,12],word:['Hungry','Starving'],icon:'<path d="M5 15h22q-1 11-8 12h-6q-7-1-8-12z"/><path d="M12 11q-3-3 0-6m5 6q-3-3 0-6m5 6q-3-3 0-6" fill="none" stroke="currentColor" stroke-width="2"/>',
  told:['You are getting hungry. Press F to eat.','You are weak with hunger. Your wounds will not close until you eat.'],tip:'Eat something with F, or buy a hot supper from an innkeeper.'},
 rest:{at:[30,8],word:['Tired','Exhausted'],icon:'<path d="M20 4A12 12 0 1 0 28 21 10 10 0 0 1 20 4z"/>',
  told:['You are getting tired. Your arm is slower and your breath is shorter.','You can hardly keep your eyes open. Find somewhere to sleep.'],tip:'Sleep in your own bed, at your camp, or rent a bed at an inn or the tea house.'},
 warm:{at:[35,12],word:['Cold','Freezing'],icon:'<path d="M16 3v26M5 9.500l22 13M27 9.500l-22 13M12 5l4 4 4-4M12 27l4-4 4 4M5 15l5-2-1-5M27 17l-5 2 1 5M27 15l-5-2 1-5M5 17l5 2-1 5" fill="none" stroke="currentColor" stroke-width="2.200"/>',
  told:['You are getting cold. A fire, a roof or a warmer coat would help.','You are freezing. Get to a fire or indoors.'],tip:'Stand by a fire, get under cover, or wear a hide coat and a cloak.'}};
const was={food:0,rest:0,warm:0};
// 0 well, 1 wants seeing to, 2 badly. It has to climb a little way back before it counts as over
const grade=k=>{const[a,b]=KIND[k].at,v=n[k],g=was[k];return v<b||g===2&&v<b+6?2:v<a||g>=1&&v<a+6?1:0};
function notice(){for(const k in KIND){const g=grade(k);if(g>was[k])h.log(KIND[k].told[g-1],g===2?'r':'');was[k]=g}draw()}
const css=document.createElement('style');css.textContent=`#life .need{display:grid;grid-template-columns:20px 74px 1fr;gap:6px;align-items:center;width:100%;min-height:24px;padding:0;margin:0;background:none;border:0;text-align:left;font-size:16px;line-height:1.1}#life .need.first{margin-top:7px}#life .need svg{width:18px;height:18px;fill:var(--c)}#life .need u{display:block;height:8px;background:#0b0e10;text-decoration:none}#life .need i{height:100%;width:var(--v);background:var(--c)}#life .need.fed span{color:#b9dda0}#need-food{--c:#d9a04a}#need-rest{--c:#a99be0}#need-warm{--c:#7fd0ee}#life .need.low span{color:#ffd08a}#life .need.bad{--c:#ff7a62}#life .need.bad span{color:#ffb9a8}#chill{position:fixed;inset:0;pointer-events:none;opacity:0;transition:opacity 1.5s;box-shadow:inset 0 0 140px 30px #a9d8f2}@media(max-width:760px){#life .need{grid-template-columns:18px 64px 1fr;font-size:15px}}`;document.head.append(css);
for(const[k,o]of Object.entries(KIND)){const b=document.createElement('button');b.id='need-'+k;b.className='need';b.innerHTML=`<svg viewBox="0 0 32 32" aria-hidden="true">${o.icon}</svg><span></span><u><i></i></u>`;$('#life').append(b)}
const chill=document.createElement('div');chill.id='chill';$('#hud').prepend(chill);
for(const k in KIND)$('#need-'+k).onclick=()=>k==='food'?h.snack():h.log(KIND[k].tip);
const NAME={food:'Food',rest:'Rest',warm:'Warmth'};let drawn='';function draw(force){const key=Object.keys(KIND).map(k=>Math.round(n[k])).join()+'|'+Object.values(was)+(n.fed>0);if(key===drawn&&!force)return;drawn=key;for(const k in KIND){const b=$('#need-'+k),g=was[k]=grade(k),fed=k==='food'&&!g&&n.fed>0,w=g?KIND[k].word[g-1]:fed?'Well fed':NAME[k];b.className='need'+(k==='food'?' first':'')+(g===2?' bad':g?' low':fed?' fed':'');b.style.setProperty('--v',Math.round(n[k])+'%');b.querySelector('span').textContent=w;b.title=KIND[k].tip+(fed?` Your last meal gives you ${Math.round((n.lift-1)*100)}% more stamina.`:'');b.setAttribute('aria-label',`${NAME[k]}, ${Math.round(n[k])} out of 100. ${b.title}`)}chill.style.opacity=was.warm===2?.5:was.warm?.2:0}
// for the Skills tab, where all three can be seen at any time
// a few words on what an item does, for the hint line and the workbench
const about=k=>{const i=ITEMS[k]||{};return[FILL[k]?FILL[k]>45?'very filling':FILL[k]>30?'filling':'a light bite':'',LIFT[k]?`${Math.round((LIFT[k][0]-1)*100)}% more stamina for a while`:'',i.warm?i.warm>30?'very warm':i.warm>15?'warm':'a little warm':'',i.dry?'keeps off the rain':''].filter(Boolean).join(', ')};
// for the people you talk to
const seen=()=>{const l=[n.food<20&&'half starved',n.rest<20&&'worn out',n.warm<30&&'chilled to the bone',n.soak>.5&&'soaking wet'].filter(Boolean);return l.length?` The stranger looks ${l.join(' and ')}.`:''};

// ---- a bed at the inn. Maren keeps one in Greywater and Greta in Thornmere: by the night, or yours for a week
const BED=5,WEEK=25,MEAL=4,INN={maren:{hi:'I can do you a bed or a supper. The bed is dry, and the supper is not trying to be.',stay:'Your room is as you left it. I moved the spider.',eat:'Get that down you. There is more if you are quick.',paid:'A week it is. Second door, and mind the low beam.'},greta:{hi:'A bunk, or a bowl of chowder? The bunk rocks a little. That is only in your head.',stay:'Your bunk is made up, and nobody has slept in it but the cat.',eat:'There! That will put the lake back in you.',paid:'Yours for the week! Hang your coat on the oar.'},zahra:{hi:'A room on the roof side, or a dish of lamb and rice? The tea comes with both. The tea comes with everything.',stay:'Your room is swept, and there is water by the bed.',eat:'Slowly! Food like that wants to be talked to.',paid:'The week is yours. Up the steps, blue door, and shoes off.'}};
// a bowl of stew to carry away, the same small price in every tavern, whatever else is dear that day
const STEW=1,POT={maren:'There. Whatever was in the garden, and most of a sheep.',dilly:'One stew! Mind, the bowl is hot.',greta:'Lake fish and barley. Do not ask which fish.',zahra:'Lentils, lamb, and a little too much pepper. That is how you know it is mine.',tamsin:'Out of your own pot, and still one coin. The till does not do favours.',tilly:'Fresh off the fire! Nearly fresh.'};
function stew(id){if(!POT[id])return[];const buy=()=>{const again=[['Another bowl, please.',buy],['Thank you.',0]];if(h.coins()<STEW)return say('It is one coin, and you have not got it. Find a coin and I will find a bowl.',[['I will come back.',0]]);if(!h.give('stew'))return say('You have no room for it in that pack.',[['Goodbye.',0]]);h.pay(STEW,id);say(POT[id],again)};return[[`A bowl of stew (${STEW} coin)`,buy]]}
// where there is a room to walk up to, and not only a night's sleep
const ROOMS={maren:1,zahra:1};
const night=()=>{const q=h.hour();return(6-q+24)%24||24};
function innkeeper(id){const[bedC,weekC,mealC]=[h.deal(id,BED),h.deal(id,WEEK),h.food(id)];const I=INN[id],end=['Goodbye.',0],back=()=>innkeeper(id),short=()=>say('You are a little short, I am afraid. People here pay for logs, trout and pelts.',[['I see.',back],end]);
 const pay=(c,f)=>()=>h.coins()<c?h.trusts(id,c)?say('You are short tonight. I know you are good for it.',[['Put it on my slate.',()=>{h.owe(id,c,'board');f()}],['I will come back.',back],end]):short():(h.pay(c,id),f());const bed=()=>{const why=h.danger();if(why){return say('Not now! There is trouble outside. Come back when it is quiet.',[end])}const hrs=night();pend=ROOMS[id]?()=>h.lodge(id):()=>{h.sound('door');h.sleep(hrs,1,'You wake in a clean bed, with the smell of bread coming up the stairs.',true)}};
 const o=[];if(n.stay[id]>0)o.push(['Go up to bed.',bed]);else o.push([`A bed for the night (${bedC} coins)`,()=>h.danger()?bed():pay(bedC,()=>{if(ROOMS[id])n.stay[id]=DAY;bed()})()],[`Rent a room by the week (${weekC} coins)`,pay(weekC,()=>{n.stay[id]=DAY*7;h.keep(id);say(I.paid,[['Go up to bed.',bed],['Something else.',back],end])})]);
 o.push([`A hot supper (${mealC} coins)`,()=>n.food>94&&!better(SUPPER)?say('You could not fit it in. Come back when you are hungry.',[['Something else.',back],end]):pay(mealC,()=>{fill(60,SUPPER);n.warm=Math.min(FULL,n.warm+30);h.sound('eat');say(I.eat,[['Something else.',back],end])})()]);
 if(id==='maren')o.push([`A mug of ale (${h.mug(id)} coin${h.mug(id)===1?'':'s'})`,pay(h.mug(id),()=>{fill(4);n.warm=Math.min(FULL,n.warm+15);h.sound('drink');h.ale();say('Straight from the good barrel. Take a seat with it.',[['Something else.',back],end])})]);if(id==='zahra')o.push(['A glass of mint tea (1 coin)',pay(1,()=>{fill(3);h.sound('drink');h.ale(id);say('From up here it cools on the way down. Find a cushion, and drink it slowly.',[['Something else.',back],end])})]);const left=n.stay[id]>0?Math.ceil(n.stay[id]/DAY):0;say(left?`${I.stay} ${left>1?`It is yours for ${left} more days.`:'It is yours until tomorrow.'}`:I.hi,[...o,end])}
for(const id in INN){const more=EXTRA[id];EXTRA[id]=()=>[[n.stay[id]>0?'About my room.':'I need a bed, or a hot supper.',()=>innkeeper(id)],...(more?more():[])]}

return{update,eat,choose,stew,slept,revive,stamina,recover,swing,heal,about,seen,outlook,get n(){return n},KIND,DAY,
 save:()=>({food:+n.food.toFixed(1),rest:+n.rest.toFixed(1),warm:+n.warm.toFixed(1),soak:+n.soak.toFixed(2),lift:n.lift,fed:Math.round(n.fed),stay:Object.fromEntries(Object.entries(n.stay).map(([k,v])=>[k,Math.round(v)]))}),
 load(d){n=fresh();pend=null;drip=0;if(d&&typeof d==='object'){for(const[k,a,b]of[['food',0,FULL],['rest',0,FULL],['warm',0,FULL],['soak',0,1],['lift',1,1.2],['fed',0,600]])if(Number.isFinite(d[k]))n[k]=clamp(d[k],a,b);for(const t in INN)if(d.stay&&d.stay[t]>0)n.stay[t]=Math.min(+d.stay[t],DAY*7)}for(const k in was)was[k]=0;for(const k in was)was[k]=grade(k);draw(true)}}};
Needs.icons=(P=>({cloak:P('M16 3q7 0 7 8l5 17H4l5-17q0-8 7-8z','#4f6152')+P('M16 6q4 0 4 6l-4 4-4-4q0-6 4-6z','#1d2224')+P('M15 16h2v12h-2z','#36443a'),furcloak:P('M16 3q7 0 7 8l5 17H4l5-17q0-8 7-8z','#5b5f66')+P('M16 6q4 0 4 6l-4 4-4-4q0-6 4-6z','#1d2224')+P('M7 14q9 7 18 0l1 5q-10 6-20 0z','#a7a39c')+P('M4 28l3-4 3 4 3-4 3 4 3-4 3 4 3-4 3 4z','#a7a39c')}))((d,f)=>`<path d="${d}" fill="${f}"/>`);
