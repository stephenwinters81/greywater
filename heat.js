// The heat of the desert: how much water is left in you, a waterskin to carry more, and the storms that pick the sand up.
// It works as the meters in needs.js do. Going without makes you weaker, and at the very worst wears your health down to a third. In the valley
// nobody goes thirsty, and the meter puts itself away. Everything here is saved under one name, desert.
const Heat=(W,h)=>{ // h: hero, inside, riding, ran, eq, day, log, needs, things, has, sound, act, drain, snack, home, storming
const{clamp,smooth}=W,S=Sands,$=q=>document.querySelector(q),R=Math.random,PI=Math.PI,FULL=100,SIPS=4,SIP=30;
const JUICY={melon:30,fig:10,dates:4,potion:15};
let n,drip=0,look=0,told=0,shown='';const fresh=()=>({water:FULL,sips:0,next:360+R()*480,left:0});n=fresh();const out=()=>{const p=h.hero();return p.x>S.EDGE&&!W.away(p.x)};

// ---- the sun. 1 at noon on the bare sand with nothing on your head, and much less in the shade of the town or by night
const dress=q=>Object.values(h.eq()).reduce((a,k)=>a+(ITEMS[k]?q(ITEMS[k]):0),0),cool=()=>clamp(dress(i=>i.cool||0),0,60),iron=()=>dress(i=>i.arm>3&&!i.east?i.arm*4:0);
const sun=()=>{const p=h.hero();if(!out()||h.inside())return 0;const t=1-smooth(24,40,Math.hypot(p.x-S.TOWN.x,p.z-S.TOWN.z)),shade=Math.max(t*.5,S.green(p.x,p.z)*.3);return(.1+.9*h.day())*(1-shade)*(1-cool()/85)*(1+iron()/100)};
const masked=()=>Object.values(h.eq()).some(k=>(ITEMS[k]||{}).sand);
function use(v){n.water=Math.min(FULL,n.water+v)}

// ---- water to drink: the nearest edge of the river, an oasis or the pool in the square, while you want some
const spot={kind:'drink',name:'the river',x:0,z:-900,h:.2,r:1.1,on:false};
function edge(p){const l=[],b=S.bank(p.x,p.z);if(b<4.5&&b>-1.5){const s=p.x<S.nile(p.z)?-1:1;l.push({name:'the river',x:S.nile(p.z)+s*(S.half(p.z)-.2),z:p.z})}
 for(const o of S.OASES){const d=Math.hypot(p.x-o.x,p.z-o.z);if(d<o.r+8){const a=Math.atan2(p.x-o.x,p.z-o.z),e=o.r*(1+.13*Math.sin(a*3+o.x)+.07*Math.sin(a*5+o.z))-.1;l.push({name:o.name,x:o.x+Math.sin(a)*e,z:o.z+Math.cos(a)*e})}}
 const c=Math.hypot(p.x-Desert.x,p.z-Desert.z);if(c<5.5){const a=Math.atan2(p.x-Desert.x,p.z-Desert.z);l.push({name:'the pool',x:Desert.x+Math.sin(a)*1.7,z:Desert.z+Math.cos(a)*1.7})}
 return l.sort((a,b)=>Math.hypot(a.x-p.x,a.z-p.z)-Math.hypot(b.x-p.x,b.z-p.z)).find(q=>Math.hypot(q.x-p.x,q.z-p.z)<4)}
const wants=()=>n.water<96||h.has('waterskin')&&n.sips<SIPS;
function find(){const p=h.hero(),q=out()&&!h.inside()&&wants()&&edge(p),i=h.things.indexOf(spot);if(q){Object.assign(spot,q);if(i<0)h.things.push(spot)}else if(i>=0)h.things.splice(i,1)}
// kneeling at the water. game.js hands every frame of it to work() until it gives back true
function work(a,dt){const b=Math.floor(a.t/.8);a.t+=dt;if(Math.floor(a.t/.8)!==b){h.sound('drink');use(16)}if(a.t<3.3)return false;n.water=FULL;const skin=h.has('waterskin');if(skin)n.sips=SIPS;h.log(skin?'You drink your fill and top up your waterskin.':'You drink your fill.','b');find();draw();return true}
// a drink from the skin. quiet: it was F that asked, so say nothing when there is no need
function sip(){if(!h.has('waterskin'))return false;if(n.sips<=0){h.log('Your waterskin is empty. Fill it at the river, an oasis or the pool in the square.');return false}if(n.water>94){h.log('You are not thirsty.');return false}n.sips--;use(SIP);h.sound('drink');h.log(n.sips?`You drink from your waterskin. There ${n.sips>1?`are ${n.sips} drinks`:'is one drink'} left in it.`:'You drink the last of your water.','b');draw();return true}

// ---- sandstorms. The wind gets up, the far hills go, and then so does everything else for a minute or two
function storms(dt){const st=Desert.storm;if(!out()){st.want=0;n.left=0;if(n.next<90)n.next=90+R()*200}
 else if(n.left>0){n.left-=dt;if(n.left<=0){st.want=0;n.next=420+R()*540;h.log('The wind drops, and the sand comes down out of the air.')}}
 else if((n.next-=dt)<=0)blow();
 st.now=h.inside()?st.want*.0:clamp(st.now+clamp(st.want-st.now,-dt/9,dt/14),0,1)}
function blow(secs){n.left=secs||70+R()*45;Desert.storm.want=1;h.log(masked()?'A sandstorm is coming. You pull your scarf up over your face.':'A sandstorm is coming! Get indoors, or cover your face with a headscarf or a dust cloak.',masked()?'b':'r')}
// how much a storm gets in your eyes: 0 with your face covered or indoors
const grit=()=>h.inside()?0:Desert.storm.now*(masked()?0:1);

function update(dt){const o=out(),was=grade();storms(dt);
 if(!o)use(dt*1.4);else{const k=sun()*(h.ran()&&!h.riding()?1.7:h.riding()?.8:1)+grit()*.6;n.water=Math.max(0,n.water-dt*k*FULL/420)}
 if(o&&!told&&h.day()>.5&&n.water<93){told=1;h.log(cool()<20?'The sun is fierce out here. Light clothes and something on your head would help. Drink wherever you find water.':'The sun is fierce out here. Drink wherever you find water.','b')}
 if(n.water<=0){drip+=dt;if(drip>9){drip=0;h.drain()}}else drip=0;if((look-=dt)<=0){look=.4;find()}
 const g=grade();if(g>was)h.log(g===2?'Your mouth is as dry as the sand. You need water, and soon.':h.has('waterskin')&&n.sips?'You are getting thirsty. Press F to drink from your waterskin.':'You are getting thirsty. Look for the river or an oasis.',g===2?'r':'');draw()}
let level=0;function grade(){const v=n.water;return level=v<10||level===2&&v<16?2:v<32||level>=1&&v<38?1:0}

// ---- the four things the game asks of needs.js, with the heat counted in
const low=(at,least)=>n.water>=at?1:least+(1-least)*n.water/at,N=h.needs,{stamina,recover,heal,eat,choose,about,seen,slept,revive}=N;
N.stamina=()=>stamina()*low(30,.65);N.recover=()=>recover()*low(40,.5)*(1-.4*grit());N.heal=()=>n.water<=0?0:heal()*low(25,.4);
N.eat=(k,hurt)=>{const v=JUICY[k],dry=v&&n.water<97&&out();if(dry)use(v);return eat(k,hurt)||!!dry};N.about=k=>[about(k),ITEMS[k]&&ITEMS[k].cool?ITEMS[k].cool>19?'very cool in the sun':'cool in the sun':'',ITEMS[k]&&ITEMS[k].sand?'keeps the sand out':'',k==='waterskin'?`${n.sips} of ${SIPS} drinks left`:JUICY[k]>5&&k!=='potion'?'juicy':''].filter(Boolean).join(', ');
N.seen=()=>seen()+(n.water<30?' The stranger looks parched.':'');N.slept=(hours,...a)=>{if(out())n.water=Math.max(Math.min(n.water,35),n.water-hours*4);slept(hours,...a)};N.revive=()=>{revive();n.water=Math.max(n.water,80);n.left=0;Desert.storm.want=Desert.storm.now=0};
// thirst comes before hunger when F is pressed, if there is water to hand
const thirsty=()=>n.water<45&&n.sips>0&&h.has('waterskin');

// ---- the meter. It sits under food, and only shows itself where water matters
const css=document.createElement('style');css.textContent='#need-water{--c:#58b7d6}#life .need.water.off{display:none}#glare{position:fixed;inset:0;pointer-events:none;opacity:0;transition:opacity 2s;box-shadow:inset 0 0 160px 40px #ffcf86}';document.head.append(css);
const b=document.createElement('button');b.id='need-water';b.innerHTML='<svg viewBox="0 0 32 32" aria-hidden="true"><path d="M16 3q10 12 10 18a10 9 0 0 1-20 0q0-6 10-18z"/></svg><span></span><u><i></i></u>';$('#need-food').after(b);b.onclick=()=>thirsty()||n.sips>0&&h.has('waterskin')?sip():h.log('Drink at the river, at an oasis or from the pool in the square. A waterskin carries four long drinks.');
const glare=document.createElement('div');glare.id='glare';$('#hud').prepend(glare);
function draw(){const o=out(),v=Math.round(n.water),k=[v,o,level,n.sips,h.has('waterskin')].join();if(k===shown)return;shown=k;const g=grade();b.className='need water'+(g===2?' bad':g?' low':'')+(o||v<95?'':' off');b.style.setProperty('--v',v+'%');b.querySelector('span').textContent=g===2?'Parched':g?'Thirsty':'Water';b.title=(h.has('waterskin')?`Your waterskin holds ${n.sips} of ${SIPS} drinks. `:'')+'Drink at the river, an oasis or the pool in the square.';b.setAttribute('aria-label',`Water, ${v} out of 100. ${b.title}`);glare.style.opacity=o?g===2?.42:g?.16:0:0}
return{update,work,sip,thirsty,use,sun,blow,grit,masked,spot,pass(t){if(n.left>0)n.left=Math.max(.1,n.left-t);else n.next=Math.max(60,n.next-t)},get n(){return n},save:()=>({water:+n.water.toFixed(1),sips:n.sips,next:Math.round(n.next)}),
 load(d){n=fresh();drip=0;told=0;level=0;shown='';Desert.storm.want=Desert.storm.now=0;if(d&&typeof d==='object'){if(Number.isFinite(d.water))n.water=clamp(d.water,0,FULL);if(Number.isFinite(d.sips))n.sips=clamp(d.sips|0,0,SIPS);if(d.next>0)n.next=clamp(+d.next,30,1200)}grade();const i=h.things.indexOf(spot);if(i>=0)h.things.splice(i,1);draw()}}};
