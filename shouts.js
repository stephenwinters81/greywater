// What people shout when they fight. The recordings are in fight.js, which loads after the game has started; until then fights sound as they did before.
// A swing comes with a short shout that lands with the blow. A heavy blow and a run at the enemy come with a long yell. Being hurt and going down have their own.
// Townsfolk who are not fighters cry out when raiders come: see scream() below. Those recordings are in cries.js.
// Everybody keeps one voice. Shouts(h): h.ambient places a sound in the world, h.hero() says where you are.
const Shouts=h=>{
const R=Math.random,WOMEN='hild merrin freya signy amina ada runa marta brynn'.split(' '),M=['m1','m2','m3','m4','m5'],W3=['w1','w2','w3'],F4=['f1','f2','f3','f4'],H4=['h1','h2','h3','h4'],
 // the five bandits never share a voice. rate: a little deeper or lighter, so that two people with one recording do not sound alike
 KNOWN={hero:['m1',1],bandit1:['m4',.9],bandit2:['m1',.95],bandit3:['m2',.97],bandit4:['m5',.93],bandit5:['m3',1]};
const cast=new Map(),who=e=>{const id=e.hero?'hero':e.id||'';let v=cast.get(id);if(!v){let n=7;for(const c of id)n=n*31+c.charCodeAt(0)>>>0;const f=WOMEN.includes(id)||typeof CASTING==='object'&&/^.f/.test((CASTING[id]||[''])[0]),k=KNOWN[id]||[(f?W3:M)[n%(f?3:5)],.95+n%7*.016];v={f,v:k[0],rate:k[1],hurt:f?'woman.hurt':'m'+(1+(n>>3)%4)+'.hurt',fear:(f?F4:H4)[(n>>5)%4]+'.fear'};cast.set(id,v)}return v};

// ---- playing one recording. at: seconds from now. Never the same one twice running
const LOUD=.36; // all of it, against the birds, the steps and the music
let ctx=null,clips=new Map();const last={},ready=k=>typeof FIGHT==='object'&&FIGHT[k]||typeof CRIES==='object'&&CRIES[k];
function load(k,i){const c=ctx,key=k+i;if(!clips.has(key))clips.set(key,c.decodeAudioData(Uint8Array.from(atob(ready(k)[i]),q=>q.charCodeAt(0)).buffer).catch(()=>null));return clips.get(key)}
const context=()=>{const c=h.ambient.on();if(c&&c!==ctx){ctx=c;clips=new Map()}return c};
// vol and reach as in ambient.spot. Gives back something with stop(), or null when it is not heard
function play(k,x,z,{vol=.7,reach=36,rate=1,at=0,swell=0}={}){const l=ready(k),c=l&&context();if(!c)return null;const to=h.ambient.spot(x,z,vol*LOUD,reach,at+6);if(!to)return null;
 let i=R()*l.length|0;if(l.length>1&&i===last[k])i=(i+1)%l.length;last[k]=i;const o={k,i,off:false,stop(){if(o.off)return;o.off=true;if(o.s)try{o.g.gain.setTargetAtTime(0,c.currentTime,.02);o.s.stop(c.currentTime+.12)}catch{}}},t=c.currentTime+at;
 load(k,i).then(b=>{if(!b||o.off)return;const s=c.createBufferSource(),g=c.createGain(),n=Math.max(t,c.currentTime);s.buffer=b;s.playbackRate.value=rate*(.98+R()*.04);g.gain.value=1;if(swell){g.gain.setValueAtTime(1,n);g.gain.linearRampToValueAtTime(1+swell,n+b.duration)}s.connect(g);g.connect(to);s.start(n);o.s=s;o.g=g});if(log.push(k)>60)log.shift();return o}
const log=[];

// ---- who is making a noise. Nobody shouts over their own words, and at most five people are heard at once
let now=0,talk=new WeakMap(),mouths=new Map();
const speaking=e=>(talk.get(e)||0)>now,busy=()=>{let n=0;for(const[e,m]of mouths)m.till<now?mouths.delete(e):n++;return n};
function voice(e,k,o,len){const key=e.hero?'hero':e,m=mouths.get(key);if(m&&m.till>now)m.o.stop();else if(busy()>=5&&!o.must)return false;const p=play(k,e.x,e.z,{...o,rate:who(e).rate*(o.rate||1)});if(p)mouths.set(key,{o:p,till:now+(o.at||0)+len});return !!p}
// hit: seconds until the blow lands. Not every blow has a shout in it, or a long fight would wear you out
function swing(e,hit=.4,heavy=false){const v=who(e),m=mouths.get(e.hero?'hero':e);if(speaking(e)||m&&m.till>now)return;
 if(heavy)return voice(e,v.v==='m1'?'m1.big':v.f?'woman.yell':'man.yell',{vol:.95,reach:46,at:Math.max(0,hit-.45)},.9);
 if(R()<(e.hero?.6:.58))voice(e,v.v==='m1'&&R()<.15?'m1.big':v.v+'.swing',{vol:e.hero?.5:.8,reach:36,at:Math.max(0,hit-.13)},.45)}
function hurt(e,k=.2){const v=who(e);if(R()<.55+k)voice(e,v.hurt,{vol:e.hero?.55:.75,reach:34},.45)}
function fall(e){const v=who(e);voice(e,v.f?'woman.hurt':'man.fall',{vol:.85,reach:42,must:true,rate:v.f?.92:1},1.2)}
const yell=(e,at)=>{const v=who(e);return voice(e,v.v==='m1'?'m1.big':v.f?'woman.yell':'man.yell',{vol:.9,reach:62,at},1.4)};

// ---- running at each other. When two or more on one side are closing on somebody they all yell, a moment apart, and three or more have the roar of a crowd under them
const sides={raid:0,town:0},gather={raid:0,town:0},was=new WeakMap();
// l: those running. n: how many of them there are in the fight altogether
function charge(k,l,n){sides[k]=n>1?16:9;gather[k]=0;l.sort((a,b)=>a.gap-b.gap).slice(0,4).forEach(({f},i)=>{if(!speaking(f))yell(f,i*.17+R()*.16)});
 if(n>2){const x=l.reduce((s,q)=>s+q.f.x,0)/l.length,z=l.reduce((s,q)=>s+q.f.z,0)/l.length;play('war.'+k,x,z,{vol:.42+.07*Math.min(5,n),reach:78,at:.1,swell:.35})}}
function update(dt,gang,watch){now+=dt;heat*=Math.exp(-dt/9);quiet-=dt;bed-=dt;const p=h.hero();for(const k in sides)sides[k]=Math.max(0,sides[k]-dt);
 for(const[k,l]of[['raid',gang],['town',watch]]){const run=[];let n=0;for(const f of l){const o=was.get(f),v=o?Math.hypot(f.x-o.x,f.z-o.z)/Math.max(dt,.001):0;if(o){o.x=f.x;o.z=f.z;o.v+=(v-o.v)*Math.min(1,dt*5)}else was.set(f,{x:f.x,z:f.z,v:0});
   if(!f.foe||f.dead||f.gone||f.hidden||f.down>0||f.rest||f.mode==='flee'||f.foe.type==='wolf')continue;const t=f.foe.hero?p:f.foe,g=Math.hypot(t.x-f.x,t.z-f.z);if(g<19)n++;if(g>4.5&&g<19&&o&&o.v>2.6)run.push({f,gap:g})}
  // the first to start running gives the others a moment to come along
  if(sides[k]>0)continue;if(!run.length){gather[k]=Math.max(0,gather[k]-dt);continue}if((gather[k]+=dt)<.45)continue;if(n>1)charge(k,run,n);else if(R()<dt*.6)charge(k,run,1)}
 // get the recordings ready while the enemy is still far off, one at a time
 if(gang.length&&typeof FIGHT==='object'&&context()){if(typeof CRIES==='object'&&!more){more=true;queue=[...queue||all(FIGHT),...all(CRIES)]}queue??=all(FIGHT);if(queue.length&&!wait){wait=true;load(...queue.pop()).then(()=>{wait=false})}}}
let queue=null,wait=false,more=false;const all=o=>Object.keys(o).flatMap(k=>o[k].map((_,i)=>[k,i]));
// they are saying a line out loud: no yelling over it
const speaks=(e,l)=>{talk.set(e,now+.5+l.length*.065)};

// ---- townsfolk when raiders come. scream(f,why): why is 'sees' (has just noticed them), 'runs' (while running away), 'hit' (struck, still standing) or 'down' (knocked off their feet).
// Call it as often as you like: most calls make no sound. A crowd that screams without a break is neither frightening nor believable, so the more there has been lately, the rarer it gets
const seen=new WeakMap(),SOME={sees:.6,runs:.62,hit:.85,down:1},GAP={sees:9,runs:6.5,hit:1.4,down:3};let heat=0,quiet=0,bed=0,alarm=[];
function scream(f,why){if(!(why in SOME)||!ready('woman.gasp')||f.hidden)return false;const p=h.hero(),d=Math.hypot(f.x-p.x,f.z-p.z);if(d>70)return false;const v=who(f),top=why==='down',q=seen.get(f)||{};
 // many frightened people at once: a far, low noise of a crowd under the single voices. Now and then, not all the time
 if(!top){alarm=alarm.filter(a=>a.f!==f&&now-a.t<8);alarm.push({f,t:now,x:f.x,z:f.z});if(alarm.length>4&&bed<=0){bed=38+R()*14;const n=alarm.length;play('town.fear',alarm.reduce((s,a)=>s+a.x,0)/n,alarm.reduce((s,a)=>s+a.z,0)/n,{vol:.34,reach:70})}}
 if(now-(q.t??-99)<GAP[why]||!top&&(speaking(f)||quiet>0&&why!=='sees'))return false;let n=0;for(const m of mouths.values())if(m.fear&&m.till>now)n++;if(n>(top?3:2)||R()>SOME[why]/(top||why==='hit'?1:1+heat*.22))return false;
 // children are only ever heard to catch their breath
 const gasp=f.child||why==='sees'&&R()<.7,k=gasp?(v.f||f.child?'woman.gasp':'man.gasp'):top?(v.f?'woman.scream':'man.scream'):why==='hit'&&R()<.55?v.hurt:v.fear;
 if(!voice(f,k,{vol:gasp?.46:top?.85:why==='hit'?.76:.74,reach:gasp?17:top?48:40,rate:f.child?1.2/v.rate:1,must:top},gasp?.5:top?1.1:.75))return false;
 mouths.get(f).fear=true;seen.set(f,{t:now});quiet=.3+R()*.7;heat+=gasp?.3:1;return true}
// steel, a blade through the air, a blow landing. False when the recordings are not there yet, so that the made-up sound can stand in
const steel=(x,z)=>!!ready('steel')&&(play(R()<.6?'steel':'shield',x,z,{vol:.7,reach:40,rate:.92+R()*.12}),true),
 air=(x,z,k=1)=>!!ready('air')&&(play('air',x,z,{vol:.5*k,reach:14,rate:.9+R()*.2}),true),
 body=(x,z)=>!!ready('body')&&(play('body',x,z,{vol:.7,reach:28,rate:.9+R()*.15}),true);
return{swing,hurt,fall,scream,update,speaks,steel,air,body,play,who,log,sides}};
