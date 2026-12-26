// The pause menu. While it is open the whole world stands still: nobody moves, no time passes, nothing gets hungry. The music plays on, softly.
// It is made before everything else so that its keys come first while it is open. game.js hands it what it needs with Pause.wire(h):
// playing(), before(), after(back), changed(), save(), place() (a line about where and when), saves, quit(), get(k), set(k, v) (k: sound, music, voice, eyes), try(v)
const Pause=(()=>{
let h=null,on=false,page='',since=0;const later=new Set();
const el=(t,o={},...kids)=>{const e=Object.assign(document.createElement(t),o);e.append(...kids);return e};
document.head.append(el('style',{textContent:`#pause{position:fixed;inset:0;z-index:8;display:grid;place-items:center;background:#0a0f14b8;padding:12px}#pause[hidden]{display:none}
#pause .p{position:relative;width:min(400px,100%);max-height:calc(100vh - 24px);max-height:calc(100dvh - 24px);display:flex;flex-direction:column;padding:22px 24px 24px}#pause.wide .p{width:min(620px,100%)}#pause h2{margin:0;font-size:30px;line-height:1.1;color:#ffd2a0}#pause .at{margin:5px 0 16px;color:var(--dim)}
#pause nav{display:grid;gap:8px}#pause .big{width:100%;min-height:48px;flex:none}#pause .in{overflow-y:auto;touch-action:pan-y;min-height:0}#pause .in:focus-visible{outline:2px solid var(--ember)}#pause .in+.big{margin-top:14px}#pause .saves{margin-bottom:14px}
#pause label{display:grid;grid-template-columns:1fr 3.2em;align-items:center;gap:2px 10px;padding:8px 0}#pause label output{text-align:right;color:var(--dim)}#pause input[type=range]{grid-column:1/3;width:100%;height:32px;margin:0;accent-color:var(--ember);touch-action:pan-x}
#pause .sw{display:flex;justify-content:space-between;align-items:center;gap:12px;width:100%;min-height:48px;padding:6px 0;background:none;border:0;border-top:1px solid #333c3e;text-align:left}#pause .sw i{font-style:normal;min-width:4em;text-align:center;border:1px solid var(--rim);background:var(--deep);padding:4px 10px}#pause .sw[aria-checked=true] i{background:#8c3d1b;border-color:#ffb27a}
#pause h3{margin:14px 0 4px;font:700 17px Alegreya,serif;color:#ffc58c}#pause h3:first-child{margin-top:0}#pause dl{display:grid;grid-template-columns:max-content 1fr;gap:5px 14px;margin:0;align-items:baseline}#pause dt{min-width:104px}#pause dd{margin:0}#pause kbd{display:inline-block;font:700 15px Alegreya,serif;background:var(--bone);color:#121618;min-width:24px;text-align:center;padding:1px 6px;margin-right:3px}
@media(max-height:520px){#pause .p{padding:12px 18px 14px}#pause h2{font-size:24px}#pause .at{margin:2px 0 8px}#pause:not(.wide) nav{grid-template-columns:1fr 1fr}#pause:not(.wide) .p{width:min(560px,100%)}}
@media(max-width:480px){#pause .p{padding:18px 16px}#pause dt{min-width:84px}#pause dl{gap:5px 10px}}`}));
const title=el('h2',{id:'pausehead',tabIndex:-1}),at=el('p',{className:'at'}),body=el('div'),card=el('div',{className:'p'},title,at,body),box=el('div',{id:'pause',hidden:true},card);
body.style.cssText='display:flex;flex-direction:column;min-height:0';title.style.outline='0';box.setAttribute('role','dialog');box.setAttribute('aria-modal','true');box.setAttribute('aria-labelledby','pausehead');document.body.append(box);
const big=(t,f,c='')=>el('button',{className:'big '+c,textContent:t,onclick:f});

// ---- the pages
const KEYS=[['Moving',[['W A S D','Walk'],['Shift','Sprint, while your stamina lasts'],['Space','Jump'],['Z','Creep, so animals do not hear you'],['← →','Turn the view, or drag with the mouse'],['V','Through your own eyes, or from behind']]],
 ['Doing things',[['E','Talk, chop, mine, fish, or use what is in front of you'],['R','Swing your sword. With a bow, hold to draw and let go to shoot'],['X','Change between sword and bow'],['F','Eat, or drink when thirsty'],['C','Camp or build'],['M','Open the map, or select the small one'],['K','How you stand with the other rulers'],['1 to 9','Choose a reply'],['T','Say something of your own']]],
 ['Riding',[['H','Whistle for your horse or camel'],['G','Ride to a place by itself'],['B','Saddlebags']]],
 ['The game',[['Esc','Stop what you are doing. If you are doing nothing, pause'],['P','Pause']]]];
const PAGES={
 main(){const b=big('Resume',()=>close(),'a');body.append(el('nav',{},b,big('Saved games',()=>show('saves')),big('Settings',()=>show('settings')),big('Controls',()=>show('keys')),big('Save and quit to title',()=>{const q=h.quit;close(true);q()})));return b},
 saves(){const l=el('div',{className:'in'});body.append(l);h.saves.first(l,()=>show('main'));return null},
 settings(){const slide=(k,name)=>{const o=el('output'),i=el('input',{type:'range',min:0,max:100,step:5,value:Math.round(h.get(k)*100)}),say=()=>{o.textContent=+i.value?i.value+'%':'Off'};i.oninput=()=>{say();h.set(k,i.value/100)};if(k==='sound')i.onchange=()=>h.try(i.value/100);say();return el('label',{},el('span',{textContent:name}),o,i)};
  const flip=(k,name)=>{const i=el('i'),b=el('button',{className:'sw',type:'button'},el('span',{textContent:name}),i),say=()=>{i.textContent=h.get(k)?'On':'Off';b.setAttribute('aria-checked',!!h.get(k))};b.setAttribute('role','switch');b.onclick=()=>{h.set(k,!h.get(k));say()};say();return b};
  body.append(el('div',{className:'in'},slide('music','Music'),slide('sound','Sound effects'),flip('voice','Spoken voices'),flip('eyes','First-person view')),big('Back',()=>show('main')));return null},
 keys(){const l=el('div',{className:'in',tabIndex:0});for(const[t,rows]of KEYS){const d=el('dl');for(const[k,w]of rows)d.append(el('dt',{},...(k==='1 to 9'?[k]:k.split(' ')).map(k=>el('kbd',{textContent:k}))),el('dd',{textContent:w}));l.append(el('h3',{textContent:t}),d)}
  l.append(el('h3',{textContent:'Mouse and touch'}),el('p',{textContent:'Select the ground to walk there, and select anything to use it. Scroll or pinch to zoom.',style:'margin:0'}));body.append(l,big('Back',()=>show('main')));return null}};
// pages that other files add with Pause.page(name, {head, cls, at(), build(body), key(e)}). They are opened by name, and Esc on one goes straight back to the game
const MORE={};const HEADS={main:'Paused',saves:'Saved games',settings:'Settings',keys:'Controls'};
function show(p){const was=page;page=p;const own=MORE[p];title.textContent=own?own.head:HEADS[p];at.textContent=own?own.at():p==='main'?h.place():'';at.hidden=p!=='main'&&!own;for(const k in MORE)box.classList.toggle(MORE[k].cls,k===p);title.style.marginBottom=p==='main'?'':'12px';box.classList.toggle('wide',p==='saves'||p==='keys');body.replaceChildren();const f=own?own.build(body):PAGES[p]();
 // coming back, the button you went in by is ready again
 const again=p==='main'&&was&&[...body.querySelectorAll('button')].find(b=>b.textContent===HEADS[was]);(again||f||title).focus({preventScroll:true})}

// ---- stopping and starting the world
const still=v=>{for(const c of document.body.children)if(c!==box&&c.tagName!=='SCRIPT')c.inert=v};
function open(p){if(on||!h||!h.playing())return;h.before();on=true;since=performance.now();page='';still(true);box.hidden=false;show(p);h.save();h.changed()}
// gone: another game is starting, or this one is being left
function close(gone){if(!on)return;on=false;box.hidden=true;body.replaceChildren();still(false);for(const o of later)o.go();h.changed();h.after(!gone)}
// these come before every other key while the menu is open
addEventListener('keydown',e=>{if(!on)return;e.stopImmediatePropagation();if(e.metaKey||e.ctrlKey||e.altKey)return;const typing=e.target.matches&&e.target.matches('input:not([type=range])');
 if(e.key==='Escape'||e.code==='KeyP'&&!typing){e.preventDefault();/* the Esc that let go of the mouse may arrive here as well */if(!e.repeat&&performance.now()-since>150)page==='main'||MORE[page]||e.code==='KeyP'?close():show('main');return}
 if(MORE[page]&&MORE[page].key(e)){e.preventDefault();return}
 // Tab goes round inside the menu, and the arrows walk its buttons
 if(e.key==='Tab'){const l=[...card.querySelectorAll('button,input,[tabindex="0"]')].filter(b=>!b.disabled&&b.offsetParent),i=l.indexOf(document.activeElement);if(l.length&&(e.shiftKey?i<=0:i===l.length-1)){e.preventDefault();l[e.shiftKey?l.length-1:0].focus()}}
 else if(page==='main'&&(e.key==='ArrowDown'||e.key==='ArrowUp')){e.preventDefault();const l=[...body.querySelectorAll('button')],i=l.indexOf(document.activeElement);l[(i+(e.key==='ArrowDown'?1:i<0?0:-1)+l.length)%l.length].focus()}},true);
// like setTimeout, but it waits while the game is paused
function after(f,ms){const o={left:ms,t:0,go(){o.t=performance.now();o.id=setTimeout(()=>{if(on){o.left=0;return}later.delete(o);f()},o.left)},hold(){clearTimeout(o.id);o.left=Math.max(0,o.left-(performance.now()-o.t))}};later.add(o);if(!on)o.go()}
const freeze=()=>{for(const o of later)o.hold()};
return{wire(x){h=x},page(n,o){MORE[n]=o},open(p='main'){const was=on;open(p);if(on&&!was)freeze()},close,after,get on(){return on},get at(){return page}}})();
