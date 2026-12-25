// What armour and blades are made of, and what that is worth in a fight. One table for you, the guards, raiders and bandits.
// Every fighter has an armour bar beside their health. While any of it is left, armour takes a share of each blow, and the bar goes down instead of health.
// f.kit: what somebody was given {head, body, shield, weapon}, each a material. Without it, what they are drawn wearing decides. f.guard: how much of the bar is left, 0 to 1.
const Arms=(()=>{
// soak: the share of a blow it takes. bite: extra damage in the hands of a guard or a raider. pierce: how much of the other side's armour a blade ignores
const MAT={cloth:{n:'cloth',soak:.15,css:'#a89878'},leather:{n:'leather',soak:.3,css:'#b07c46'},bronze:{n:'bronze',soak:.5,css:'#c89a50'},iron:{n:'iron',soak:.5,css:'#96a0a8',bite:0,pierce:0},steel:{n:'steel',soak:.7,css:'#d4e4f2',bite:2,pierce:.15},silver:{n:'silver',soak:.5,css:'#eef4fa',bite:2,pierce:.2}};
// armour points for each piece. The bar is three times as long as the points
const POINTS={body:{cloth:1,leather:2,iron:4,steel:7},head:{cloth:0,leather:1,iron:2,steel:3},shield:{leather:1,bronze:2,iron:2,steel:4}},BAR=3,RANK=['cloth','leather','bronze','iron','steel'];
// what each thing in the pack is made of
const MADE={};for(const[m,l]of Object.entries({cloth:'desertrobe turban',leather:'leather cap buckskin boarcoat quilted',bronze:'dhal',iron:'rusty iron short scimitar jambiya mail helm shield scale casque',steel:'steel falchion long folded great shamshir kilij saif watered greatscim plate mirror greathelm crowned targe dhal2',silver:'argent moon'}))for(const k of l.split(' '))MADE[k]=m;
const madeOf=k=>MADE[k]||null;
let clock=0,h=null;const REST=8,MEND=.1;// seconds of peace before straps are pulled straight again, and how much of the bar comes back each second after that
const hero={hero:true,get guard(){return h.s().guard??1},set guard(v){h.s().guard=Math.round(v*1000)/1000}};
// what somebody is wearing: [[points, material], …], and the blade in their hand
function look(f){const l=f.look||{},body=l.mirror?'steel':l.mail||l.plate||l.scales||f.boss&&f.enemy?'iron':'leather',d={body,head:l.helm||l.casque?'iron':null,shield:f.shield||f.off?'iron':null,weapon:f.boss?'steel':'iron'},k=f.kit||{};for(const s in d)if(k[s])d[s]=k[s];return d}
const fighter=f=>f.hero||f.watch||f.type==='bandit';
function pieces(f){if(f.hero){const l=h.worn().filter(k=>h.items[k].arm).map(k=>[h.items[k].arm,MADE[k]||h.items[k].mat||'leather']),w=h.ward();if(w)l.push([w,'iron']);return l}if(!fighter(f))return[];const g=look(f);return['body','head','shield'].filter(s=>g[s]).map(s=>[POINTS[s][g[s]]||0,g[s]])}
const blade=f=>f.hero?MADE[h.weapon()]||null:f.watch||f.type==='bandit'?look(f).weapon:null;
const bite=f=>{const b=!f.hero&&blade(f);return b?MAT[b].bite||0:0};
const points=f=>pieces(f).reduce((a,p)=>a+p[0],0),most=f=>points(f)*BAR;
const soak=f=>{const l=pieces(f),n=l.reduce((a,p)=>a+p[0],0);return n?l.reduce((a,[p,m])=>a+p*MAT[m].soak,0)/n:0};
// the material most of it is made of, for the colour of the bar
const chief=f=>{const t={};for(const[p,m]of pieces(f))t[m]=(t[m]||0)+p;return Object.keys(t).sort((a,b)=>t[b]-t[a]||RANK.indexOf(b)-RANK.indexOf(a))[0]||null};
// the bar comes back by itself once nobody has hit them for a while. Worked out only when somebody asks
const since=new WeakMap(),left=f=>{const g=f.guard??1;return g>=1?1:Math.min(1,g+Math.max(0,clock-(since.get(f)??-1e9)-REST)*MEND)};
const now=f=>left(f)*most(f);
// a blow of n lands on t. Gives back what is left of it for their health
function take(t,n,from){if(!(n>0))return n;const b=from&&blade(from),m=b&&MAT[b];if(m&&!from.hero)n+=m.bite||0;const max=most(t);if(!max)return n;const have=left(t)*max;let a=0;
 if(have>0){const k=n*soak(t)*(1-(m&&m.pierce||0));a=Math.min(n,Math.ceil(have),Math.floor(k+Math.random()))}
 const was=have>0,rest=Math.max(0,have-a);t.guard=rest/max;since.set(t,clock);if(t.hero&&was&&rest<=0)h.log('Your armour is battered and no longer helps. Get clear of the fight for a moment and it will hold again.','r');return n-a}
// kit: materials by slot. A slot left out stays as it was, and null means whatever they are drawn wearing
function equip(f,kit){f.kit={...f.kit,...kit};f.guard=1;return f}
// ---- on the screen
const about=(k,i)=>{const m=MADE[k]||i.mat;return!m?'':i.pow&&!i.bow?`${MAT[m].n}${MAT[m].pierce?', cuts through armour better':''}`:i.arm?`${MAT[m].n}, takes ${Math.round(MAT[m].soak*100)}% of a blow`:''};
// the second, thinner bar under somebody's health
function under(f){const b=f.bar,max=most(f);let u=b.querySelector('u');if(!max){if(u)u.remove();return}if(!u){u=document.createElement('u');u.append(document.createElement('s'));b.append(u)}const s=u.firstChild,w=Math.round(left(f)*100)+'%';if(s.style.width!==w)s.style.width=w;const c=MAT[chief(f)].css;if(u.c!==c){u.c=c;s.style.background=c}}
let drawn='';function draw(){const max=most(hero),n=Math.ceil(now(hero)-.01),c=chief(hero),key=[max,n,c].join();if(key===drawn)return;drawn=key;const q=id=>document.getElementById(id);q('arn').textContent=max?`${n} / ${max}`:'None';q('arb').style.width=max?n/max*100+'%':0;if(c)q('arb').style.background=MAT[c].css;const m=q('arm');m.setAttribute('aria-valuemax',max||1);m.setAttribute('aria-valuenow',n);m.setAttribute('aria-valuetext',max?`${n} of ${max}, mostly ${MAT[c].n}`:'None');m.parentNode.querySelector('.ar').title=max?`Mostly ${MAT[c].n}. It takes about ${Math.round(soak(hero)*100)}% of each blow until the bar is empty, and mends itself after a fight.`:'Put on a helmet, a shield or something over your chest.'}
return{MAT,POINTS,MADE,madeOf,link:o=>{h=o},update(dt){clock+=dt;if(h)draw()},take,equip,bite,points,most,soak,left,now,blade,chief,about,under,hurt:f=>fighter(f)&&left(f)<1&&most(f)>0,hero,look}})();
