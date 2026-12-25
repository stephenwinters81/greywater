// What your town earns and makes: the rows under the purse, the card at each farm and bakery of yours, and their lines on the Town tab.
// It only reads. The money comes from econ.ledger() (economy.js). Each farm and bakery carries its own count: b.made today, b.last all of yesterday.
// Any figure that nobody keeps is left out, never guessed.
const Ledger=(()=>{'use strict';const $=s=>document.querySelector(s),num=v=>Math.floor(v).toLocaleString('en-AU'),ok=Number.isFinite;
const GOOD={farm:['veg','vegetable','vegetables','farmer'],bakery:['bread','loaf','loaves','baker'],...Object.fromEntries(Workshops.LIST.map(k=>{const S=Workshops.SHOP[k];return[k,['',...S.good,S.job,S.what.replace(/^a /,'')]]}))},PICK=6;
return h=>{const estate=h.estate,E=()=>estate.E;
const css=document.createElement('style');css.textContent=`#ledger[hidden],#yield[hidden]{display:none!important}#life #ledger{display:block;height:auto;margin:0;background:none}#life #ledger div{display:grid;grid-template-columns:20px 1fr auto;gap:6px;align-items:center;height:auto;min-height:24px;margin:0;background:none;font-size:16px;line-height:1.1}#life #ledger div[hidden]{display:none}#ledger svg{width:20px;height:20px;display:block}#ledger b{font-size:17px;color:#e9e1cf}#ledger .till b,#ledger .box b{color:#f0c766}
#yield{position:fixed;translate:-50% -100%;padding:7px 12px 8px;pointer-events:none;white-space:nowrap;font-size:16px;line-height:1.3;z-index:1}#yield b{display:block;font:400 16px Metamorphous,Georgia,serif;color:#ffc58c}#yield span{display:block}#yield .big2{font-size:19px;color:#b9dda0}#yield .dim{color:var(--dim)}.talking #yield{display:none!important}
.yields{margin:0 0 11px}.yields div{display:grid;grid-template-columns:1fr auto;gap:0 8px;padding:4px 0;border-top:1px solid #333c3e}.yields em{font-style:normal;color:#b9dda0}.yields small{grid-column:1/3;font-size:15px;color:var(--dim)}
#ledger span{white-space:nowrap}@media(max-width:760px){#life #ledger div,#life #purse{font-size:15px;min-height:22px}#life:has(#ledger:not([hidden])){width:194px}}
@media(max-height:520px){#life .need{display:inline-grid!important;grid-template-columns:18px 1fr!important;width:31%!important;margin:5px 2% 0 0!important;min-height:18px!important}#life .need.off{display:none!important}#life .need span{display:none}#life #purse{min-height:22px;margin-top:4px;padding-top:4px}#life #ledger:not([hidden]){display:grid;grid-template-columns:1fr 1fr;gap:0 12px}#life #ledger div{grid-template-columns:20px 1fr;min-height:22px}#life #ledger span{display:none}#ledger b{text-align:right}#log{left:234px;width:min(400px,calc(100vw - 530px))}}
@media(max-height:520px) and (max-width:760px){#log{left:216px;width:calc(100vw - 356px)}}`;document.head.append(css);
const COIN='<circle cx="16" cy="16" r="10" fill="#e9b84a"/><circle cx="16" cy="16" r="6" fill="#ffe08a"/>',ICON={
 till:'<path d="M4 13h24v14H4z" fill="#8a5a34"/><path d="M4 13h24v4H4z" fill="#b07a48"/><circle cx="12" cy="9" r="5" fill="#ffe08a"/><circle cx="20" cy="8" r="5" fill="#e9b84a"/><path d="M13 20h6v3h-6z" fill="#e8c268"/>',
 box:'<path d="M4 12q0-6 6-6h12q6 0 6 6v14H4z" fill="#7d8890"/><path d="M4 14h24v3H4z" fill="#4c565c"/><path d="M13 13h6v8h-6z" fill="#e8c268"/>',
 food:'<path d="M9 29Q4 14 16 15q12-1 7 14z" fill="#d9803a"/><path d="M16 16Q8 10 10 4q5 3 6 8 1-6 6-9 2 8-6 13z" fill="#7fae52"/>',
 wage:'<circle cx="11" cy="8" r="5" fill="#d8b08a"/><path d="M3 27q0-12 8-12t8 12z" fill="#6f86a0"/><g transform="translate(13 11) scale(.62)">'+COIN+'</g>'};
const box=document.createElement('div');box.id='ledger';box.hidden=true;const cell={};
for(const[k,t]of[['till','At your tavern'],['box','In the strongbox'],['food','Food a day'],['wage','Each worker']]){const d=document.createElement('div');d.className=k;d.innerHTML=`<svg viewBox="0 0 32 32" aria-hidden="true">${ICON[k]}</svg><span>${t}</span><b></b>`;box.append(d);cell[k]=d}
$('#purse').after(box);
const card=document.createElement('div');card.id='yield';card.className='p';card.hidden=true;$('#hud').append(card);

const mine=()=>estate.open()?['farm','bakery',...Workshops.LIST].flatMap(k=>estate.built(k).map((b,i)=>({b,k,i}))):[];
// a full day if there has been one, or else what today has brought so far. A new building has no yesterday, and a saved game keeps that as 0
const counts=()=>!!(h.econ&&h.econ.ledger),day=b=>b.last>0?b.last:null,so=b=>ok(b.made)?b.made:counts()?0:null;
function facts({b,k,i}){const[,one,many,job,call]=GOOD[k],w=E().who.filter(q=>q[1]===job)[i],f=w&&h.folk().find(f=>f.id===w[0]),c=k==='farm'?E().crops[i]:null,n=v=>`${num(v)} ${Math.floor(v)===1?one:many}`,same=estate.built(k).length>1;
 const l=day(b),t=so(b),ready=c?c.filter(v=>v>=1).length*PICK:null;
 return{name:`Your ${call||k}${same?' '+(i+1):''}`,main:l!==null?`${n(l)} a day`:t===null?'':t?`${n(t)} so far today`:call?'Nothing made yet':'Nothing brought in yet',today:l!==null&&t!==null?`${num(t)} so far today`:'',ready:ready===null?'':ready?`${num(ready)} ready to pick`:'Nothing ripe yet',who:f?`${f.name.split(',')[0]} works here`:'Nobody works here yet'}}
function figures(){const own=estate.open(),q=h.econ&&h.econ.ledger?h.econ.ledger():null,o={};
 if(own)o.till=q&&ok(q.till)?q.till:E().purse;if(own&&estate.treasury&&estate.treasury.at==='hall')o.where='hall';
 const b=q&&ok(q.box)?q.box:0;if(b>0)o.box=b;
 if(own){const m=mine().filter(e=>e.k==='farm'||e.k==='bakery').map(e=>day(e.b)??so(e.b)).filter(v=>v!==null);if(m.length)o.food=m.reduce((a,v)=>a+v,0);if(q&&ok(q.wage)&&q.workers>0){o.wage=q.wage;o.workers=q.workers}}return o}
let drawn='',shown='';
function draw(){const o=figures(),key=JSON.stringify(o);if(key===drawn)return;drawn=key;let any=false;
 for(const k in cell){const v=o[k],d=cell[k];d.hidden=v===undefined;if(d.hidden)continue;any=true;d.lastChild.textContent=k==='wage'?`${Math.round(v*10)/10} a day`:num(v);
  if(k==='till')d.querySelector('span').textContent=o.where?'Town purse':'At your tavern';d.title={till:o.where?`${num(v)} coins in the town’s purse, at your meeting house.`:`${num(v)} coins in the till at your tavern. Tamsin hands them over when you ask.`,box:`${num(v)} coins in your strongbox at the inn.`,food:`Your farms and bakery bring ${num(v)} vegetables and loaves to your market in a day. The Town tab has each one.`,wage:`Your building crew: ${num(o.workers||0)} people at ${Math.round(v*10)/10} coins a day each, while something is going up.`}[k];d.setAttribute('role','img');d.setAttribute('aria-label',d.title)}
 box.hidden=!any;$('#purse span').textContent=any?'Coins on hand':'Coins'}
// the nearest of your farms and bakeries, while you stand by it. put() is the game's own way of pinning a label to a place
function sign(put,on){let e=null,d=1e9;if(on){const p=h.hero();for(const q of mine()){const r=Math.hypot(q.b.x-p.x,q.b.z-p.z);if(r<h.size(q.k)+3.2&&r<d){d=r;e=q}}}
 if(!e){if(shown){shown='';card.hidden=true}return}
 const f=facts(e),t=`<b>${f.name}</b>${f.main?`<span class="big2">${f.main}</span>`:''}${[f.today,f.ready].filter(Boolean).length?`<span>${[f.today,f.ready].filter(Boolean).join(', ')}</span>`:''}<span class="dim">${h.esc(f.who)}</span>`;
 if(t!==shown){shown=t;card.innerHTML=t;card.hidden=false}
 put(card,e.b.x,h.ground(e.b.x,e.b.z)+(e.k==='farm'?2.2:4.2),e.b.z);if(card.style.display==='none')return;
 // keep it whole, and clear of the windows along the top
 const w=card.offsetWidth/2+8,H=card.offsetHeight+8,L=$('#life').getBoundingClientRect(),x=parseFloat(card.style.left),y=parseFloat(card.style.top);
 if(x<-w||x>innerWidth+w||y<-H||y>innerHeight+H){card.style.display='none';return}
 const low=innerHeight<=520,narrow=innerWidth<=760,S=$('#side').getBoundingClientRect(),lo=low||!narrow?L.right+w:w,hi=low&&!narrow?S.left-w:innerWidth-w,X=Math.max(lo,Math.min(Math.max(lo,hi),x)),top=(low?104:narrow?Math.max(L.bottom+164,290):112)+H,end=X+w>S.left?S.top-4:innerHeight-70;
 // no room between the clock and an open pack: the pack wins
 if(end<top&&narrow){card.style.display='none';return}
 card.style.left=X+'px';card.style.top=Math.max(top,Math.min(end,y))+'px'}
const page=()=>{const l=mine();return l.length?`<div class="yields">${l.map(q=>{const f=facts(q);return`<div><span>${f.name}</span><em>${f.main}</em><small>${h.esc([f.today,f.ready,f.who].filter(Boolean).join('. '))}.</small></div>`}).join('')}</div>`:''};
// economy.js saves the counts but reads them back before the buildings stand, so they are put on again here, once they do
function load(l){if(Array.isArray(l))mine().forEach(({b},i)=>{const q=l[i];if(Array.isArray(q)){b.made=Math.min(999,Math.max(0,+q[0]||0));b.last=Math.min(999,Math.max(0,+q[1]||0))}})}
return{draw,sign,page,load,facts:()=>mine().map(facts),figures}}})();
