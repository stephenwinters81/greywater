// Every coin in the world belongs to somebody, and there is a fixed number of them. This file keeps the villagers' pockets, the coins
// in the lands outside the valley, those that bandits hold, and the count of them all.
// Whoever keeps coins somewhere else (a purse, a chest, a trader on the road) registers a pot, so that the count includes it.
// Twice a second everything is added up. If coins have gone without anybody saying where, whoever is nearest to that pot gets
// them, and if some have turned up from nowhere, they are taken from somebody who has them. So nothing else in the game can make or lose a coin.
// Coins(W, h). h: folk, place (the town the player is in, or -1), credit, debit
const Coins=(W,h)=>{
const WORLD=20000,OUTSIDE=8000,EPS=1e-6;
let out=0,wild=0,pk={},earned={},total=0,ready=false,kept=null,loose={};
const pots=new Map(),last=new Map(),sum=o=>{let n=0;for(const k in o)n+=o[k];return n},val=p=>{const v=+p.get();return v>0?v:0};
// name, how many coins are in it now, and where coins go that leave it unannounced (to) or come from when they appear in it (from)
const pot=(name,get,o={})=>{pots.set(name,{get,...o});if(ready)last.set(name,0)};
const held=()=>{let n=out+wild+sum(pk);for(const p of pots.values())n+=val(p);return n};
const id=f=>typeof f==='string'?f:f&&f.id;
const has=f=>pk[id(f)]||0,give=(f,n)=>{if(n>0)pk[id(f)]=has(f)+n;return n},take=(f,n)=>{const q=Math.min(Math.max(0,n),has(f));if(q)pk[id(f)]-=q;return q};
// out: the lands outside. wild: whoever lives off the roads
const abroad=n=>{const q=Math.min(Math.max(0,n),out);out-=q;return q},send=n=>{if(n>0)out+=n},lose=n=>{if(n>0)wild+=n},loot=n=>{const q=Math.min(Math.max(0,n),wild);wild-=q;return q};
// somebody has to give up n coins: the outside first, then the outlaws, the towns, and last the villagers
function find(n){let q=abroad(n);q+=loot(n-q);for(const t of[0,1,3])if(q<n-EPS)q+=h.debit(t,n-q);if(q<n-EPS)for(const k in pk){q+=take(k,n-q);if(q>=n-EPS)break}return q}
const mark=()=>{for(const[k,p]of pots)last.set(k,val(p))};
function settle(){if(!ready)return begin();const d=held()-total;if(Math.abs(d)>EPS){let best=null,m=0,name='';for(const[k,p]of pots){const c=(val(p)-(last.get(k)||0))*Math.sign(d);if(c>m){m=c;best=p;name=k}}
  const n=Math.abs(d);loose[name+(d>0?'+':'-')]=(loose[name+(d>0?'+':'-')]||0)+n;
  if(d<0){if(best&&best.to)best.to(n);const r=total-held();if(r>EPS){const t=name==='you'?h.place():-1;if(t>=0)h.credit(t,r);else if(name==='you')lose(r);else out+=r}const e=total-held();if(e>0)out+=e}
  else{let q=best&&best.from?best.from(n)||0:0;if(q<n-EPS&&name==='you'){const t=h.place();if(t>=0&&t!==2)q+=h.debit(t,n-q)}if(q<n-EPS)q+=find(n-q);if(q<n-EPS)total+=n-q}}
 mark()}
// the first count, once everything else has been loaded. A game from before there was a count gets one that fits what is already in it
function begin(){ready=true;const d=kept;kept=null;if(d){out=d.out;wild=d.wild;total=d.total}
 for(const f of h.folk())if(!f.child&&!f.kid&&pk[f.id]===undefined)pk[f.id]=d?0:12;
 if(!d){wild=150;out=0;const n=held();total=Math.max(WORLD,Math.ceil((n+OUTSIDE)/1000)*1000);out=total-n}else{const e=total-held();if(e>0)out+=e;else if(e<0){const q=find(-e);if(q<-e-EPS)total+=-e-q}}
 mark()}
// people who have left take what they have with them, and somebody new brings a little
function census(){const l=new Set();for(const f of h.folk()){if(f.child)continue;l.add(f.id);if(pk[f.id]===undefined)pk[f.id]=abroad(10)}for(const k in pk)if(!l.has(k)){out+=pk[k];delete pk[k]}for(const k in earned)if(!l.has(k))delete earned[k]}
const num=v=>Number.isFinite(+v)&&+v>0?+v:0,r2=v=>Math.round(v*100)/100,tidy=o=>{const q={};for(const k in o)if(o[k]>=0)q[k]=r2(o[k]);return q};
return{WORLD,pot,has,give,take,abroad,send,lose,loot,find,settle,census,held,
 wage(f,n){give(f,n);earned[id(f)]=(earned[id(f)]||0)+n},earned:f=>earned[id(f)]||0,
 // how freely the lands outside can pay: 1 when they have their usual share of the coins, less when they are poor
 trade:()=>W.clamp(Math.sqrt(out/(total*.6||1)),.3,1.15),
 get out(){return out},get wild(){return wild},get total(){return total},get pk(){return pk},get ready(){return ready},loose,
 save:()=>ready?{out:r2(out),wild:r2(wild),total,pk:tidy(pk),earned:tidy(earned)}:kept?{...kept,pk:tidy(pk),earned:tidy(earned)}:0,
 load(d){ready=false;kept=null;pk={};earned={};out=wild=total=0;for(const k in loose)delete loose[k];if(d&&typeof d==='object'&&num(d.total)>=1000){kept={out:num(d.out),wild:num(d.wild),total:num(d.total)};for(const k in d.pk||{})pk[k]=num(d.pk[k]);for(const k in d.earned||{})earned[k]=num(d.earned[k])}}}};
